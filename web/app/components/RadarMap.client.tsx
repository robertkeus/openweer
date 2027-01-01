/**
 * The radar map, client-only. Pure rendering: the slider state lives in
 * `useRadarTimeline`, this only needs the frames and which one is visible.
 * Every frame is its own raster layer; scrubbing fades between them.
 */

import { useEffect, useRef, useState } from "react";
import type { GeoJSONSource, Map as MapLibreMap, Marker } from "maplibre-gl";
import { useLanguage, useTexts } from "~/i18n/LanguageContext";
import { radarTexts } from "~/i18n/texts/radar";
import type { Frame } from "~/lib/api";
import { COVERAGE } from "~/lib/geolocation";
import {
  mapScale,
  type MapScale,
  type RadarTheme,
  radarTileUrl,
  registerRadarProtocol,
} from "~/lib/radar-tiles";
import {
  DOT_IMAGE,
  dotImage,
  mapStyle,
  MODEL_GAP,
  MODEL_GAP_LABEL,
  PIN_SPACE,
  pinSpace,
  PLACE_LAYERS,
  placeLabel,
  RADAR_BEFORE,
} from "~/lib/map-style";
import type { Country } from "~/lib/locations";
import { listenForPicks, type PickedPlace } from "~/lib/use-map-pick";

export interface RadarMapProps {
  frames: readonly Frame[];
  currentIndex: number;
  /** The visitor's place, pinned in red. */
  place?: PickedPlace | null;
  /** "country" fits the country, "region" shows about 100 km around the
   *  place, "auto" picks by the width of the map. */
  view: "country" | "region" | "auto";
  country: Country;
  onPlacePick?: (place: PickedPlace) => void;
  onScale?: (scale: MapScale) => void;
  /** Receives zoom controls once the map is ready. */
  onControls?: (controls: { zoomIn: () => void; zoomOut: () => void }) => void;
}

/** Where there are radar tiles. */
const TILE_BOUNDS: [number, number, number, number] = [
  COVERAGE.minLon,
  COVERAGE.minLat,
  COVERAGE.maxLon,
  COVERAGE.maxLat,
];
const COUNTRY_VIEW: Record<Country, [number, number, number, number]> = {
  nl: [3.3, 50.8, 7.2, 53.5],
  be: [2.5, 49.5, 6.4, 51.5],
  de: [5.9, 47.2, 15.1, 55.1],
  gb: [-8.2, 49.9, 1.8, 58.7],
};
const REGION_ZOOM = 7.4;
const NARROW_PX = 640;
/** Fast enough for scrubbing and playback to read as one movement. */
const FADE_MS = 80;
/** Radar and weather model show different rain fields; hand over slowly. */
const MODEL_FADE_MS = 500;
/** Neighbours load at once, the rest when the page has settled. */
const EAGER_FRAMES = 4;
const LAZY_DELAY_MS = 1200;

const isModel = (frame: Frame | undefined) => frame?.kind === "hourly";
const layerId = (frame: Frame) => `radar-${frame.id}`;
const reducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const showsRegion = (view: RadarMapProps["view"], el: HTMLElement) =>
  view === "region" || (view === "auto" && el.clientWidth < NARROW_PX);
const pageTheme = (): RadarTheme =>
  document.documentElement.classList.contains("dark") ? "dark" : "light";

export function RadarMap({
  frames,
  currentIndex,
  place,
  view,
  country,
  onPlacePick,
  onScale,
  onControls,
}: RadarMapProps) {
  const lang = useLanguage();
  const t = useTexts(radarTexts);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<Marker | null>(null);
  const [map, setMap] = useState<MapLibreMap | null>(null);
  const [theme, setTheme] = useState<RadarTheme>(pageTheme);
  const [loadAll, setLoadAll] = useState(false);

  // Handlers registered once at mount must still see the latest props.
  const latest = useRef({
    onPlacePick,
    onScale,
    onControls,
    place,
    view,
    country,
  });
  useEffect(() => {
    latest.current = {
      onPlacePick,
      onScale,
      onControls,
      place,
      view,
      country,
    };
  });

  // ---- 1) Create the map; again when the theme changes ----
  useEffect(() => {
    let cancelled = false;
    let stopPicking: (() => void) | undefined;

    void (async () => {
      const maplibre = await import("maplibre-gl");
      await import("maplibre-gl/dist/maplibre-gl.css");
      if (cancelled || !containerRef.current) return;
      registerRadarProtocol(maplibre);

      const previous = mapRef.current;
      const { place: at, view: v } = latest.current;
      const camera = previous
        ? { center: previous.getCenter(), zoom: previous.getZoom() }
        : at && showsRegion(v, containerRef.current)
          ? { center: [at.lon, at.lat] as [number, number], zoom: REGION_ZOOM }
          : { bounds: COUNTRY_VIEW[latest.current.country] };
      previous?.remove();
      markerRef.current = null;

      const m = new maplibre.Map({
        container: containerRef.current,
        style: mapStyle(theme, lang),
        ...camera,
        minZoom: 5.2,
        maxZoom: 10,
        attributionControl: false,
        dragRotate: false,
        pitchWithRotate: false,
      });
      mapRef.current = m;
      m.touchZoomRotate.disableRotation();
      m.doubleClickZoom.disable();
      m.on("styleimagemissing", ({ id }) => {
        if (id === DOT_IMAGE && !m.hasImage(DOT_IMAGE))
          m.addImage(DOT_IMAGE, dotImage(theme), { pixelRatio: 2 });
      });
      const reportScale = () =>
        latest.current.onScale?.(mapScale(m.getZoom(), m.getCenter().lat));
      m.on("zoom", reportScale);
      reportScale();
      stopPicking = listenForPicks(m, lang, (p) =>
        latest.current.onPlacePick?.(p),
      );
      latest.current.onControls?.({
        zoomIn: () => m.zoomIn(),
        zoomOut: () => m.zoomOut(),
      });

      // `style.load`, not `load`: `load` waits for a rendered frame, which never
      // comes while the tab is hidden.
      const ready = () => !cancelled && setMap(m);
      if (m.isStyleLoaded()) ready();
      else m.once("style.load", ready);
    })();

    return () => {
      cancelled = true;
      stopPicking?.();
      setMap(null);
    };
  }, [theme, lang]);

  useEffect(() => () => mapRef.current?.remove(), []);

  useEffect(() => {
    const observer = new MutationObserver(() => setTheme(pageTheme()));
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!map) return;
    const id = window.setTimeout(() => setLoadAll(true), LAZY_DELAY_MS);
    return () => window.clearTimeout(id);
  }, [map]);

  // ---- 2) One raster layer per frame; drop layers whose frame is gone ----
  useEffect(() => {
    if (!map) return;
    const wanted = new Set(frames.map(layerId));
    for (const { id } of map.getStyle().layers) {
      if (!id.startsWith("radar-") || wanted.has(id)) continue;
      map.removeLayer(id);
      map.removeSource(id);
    }
    frames.forEach((frame, i) => {
      const id = layerId(frame);
      const near = i >= currentIndex && i < currentIndex + EAGER_FRAMES;
      if (map.getSource(id) || !(near || loadAll)) return;
      map.addSource(id, {
        type: "raster",
        tiles: [radarTileUrl(frame.id, theme)],
        tileSize: 256,
        bounds: TILE_BOUNDS,
        minzoom: 6,
        maxzoom: 10,
      });
      map.addLayer(
        {
          id,
          type: "raster",
          source: id,
          paint: {
            "raster-opacity": 0,
            "raster-fade-duration": 0,
            "raster-resampling": "nearest",
          },
        },
        RADAR_BEFORE,
      );
    });
  }, [map, frames, currentIndex, loadAll, theme]);

  // ---- 3) Show the current frame ----
  const shownRef = useRef<Frame | undefined>(undefined);
  useEffect(() => {
    if (!map) return;
    const next = frames[currentIndex];
    const handover =
      shownRef.current && isModel(shownRef.current) !== isModel(next);
    const duration = reducedMotion() ? 0 : handover ? MODEL_FADE_MS : FADE_MS;
    for (const frame of frames) {
      const id = layerId(frame);
      if (!map.getLayer(id)) continue;
      map.setPaintProperty(id, "raster-opacity-transition", { duration });
      map.setPaintProperty(id, "raster-opacity", frame === next ? 1 : 0);
    }
    map.setPaintProperty(MODEL_GAP, "fill-opacity", next?.gap ? 0.8 : 0);
    map.setPaintProperty(MODEL_GAP_LABEL, "text-opacity", next?.gap ? 1 : 0);
    shownRef.current = next;
  }, [map, frames, currentIndex, loadAll]);

  // ---- 4) Pin the place, and bring it into view when it changes ----
  const lat = place?.lat;
  const lon = place?.lon;
  const name = place?.name;
  useEffect(() => {
    if (!map || lat === undefined || lon === undefined) return;
    let cancelled = false;
    map
      .getSource<GeoJSONSource>(PIN_SPACE)
      ?.setData(pinSpace({ lat, lon, name: name ?? "" }));
    // The pin has its own label; drop the map's label for the same city.
    for (const layer of PLACE_LAYERS) {
      map.setFilter(layer, [
        "all",
        ["==", ["get", "class"], layer],
        ["!=", placeLabel(lang), name ?? ""],
      ]);
    }
    void import("maplibre-gl").then((maplibre) => {
      if (cancelled) return;
      markerRef.current?.remove();
      const pin = document.createElement("div");
      pin.className = "radar-pin";
      const label = document.createElement("span");
      label.textContent = name ?? "";
      pin.append(label);
      markerRef.current = new maplibre.Marker({ element: pin })
        .setLngLat([lon, lat])
        .addTo(map);
      // MapLibre names every marker "Map marker".
      pin.setAttribute("aria-label", name ?? t.yourPlace);
    });
    if (
      showsRegion(latest.current.view, map.getContainer()) ||
      !map.getBounds().contains([lon, lat])
    ) {
      const camera = {
        center: [lon, lat] as [number, number],
        zoom: Math.max(map.getZoom(), REGION_ZOOM),
      };
      if (reducedMotion()) map.jumpTo(camera);
      else map.easeTo({ ...camera, duration: 600 });
    }
    return () => {
      cancelled = true;
    };
  }, [map, lat, lon, name, lang, t]);

  return (
    <div
      ref={containerRef}
      className="size-full"
      role="region"
      aria-label={t.mapLabel}
    />
  );
}
