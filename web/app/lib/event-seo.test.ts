import { describe, expect, it } from "vitest";
import type { WeatherEvent } from "./api";
import {
  eventJsonLd,
  eventMeta,
  formatEventDates,
  formatEventRange,
} from "./event-seo";

const EVENT: WeatherEvent = {
  slug: "pinkpop-2026",
  name: "Pinkpop 2026",
  kind: "festival",
  start_date: "2026-06-19",
  end_date: "2026-06-21",
  lat: 50.95,
  lon: 5.89,
  venue_name: "Megaland",
  municipality: "Landgraaf",
  website: "https://www.pinkpop.nl",
  description_nl: "Het oudste popfestival van Nederland.",
  faq: [{ question: "Regent het vaak?", answer: "Soms." }],
  wikidata_id: "Q1",
  updated_at: "2026-07-06T08:00:00Z",
};

describe("formatEventDates", () => {
  it("collapses same-month ranges", () => {
    expect(formatEventDates("2026-06-19", "2026-06-21")).toBe(
      "19 – 21 juni 2026",
    );
  });

  it("formats a single day", () => {
    expect(formatEventDates("2026-06-19", "2026-06-19")).toBe("19 juni 2026");
  });

  it("spells out cross-month ranges", () => {
    expect(formatEventDates("2026-06-30", "2026-07-02")).toBe(
      "30 juni 2026 – 2 juli 2026",
    );
  });
});

describe("eventMeta", () => {
  it("builds title, description, and canonical", () => {
    const meta = eventMeta(EVENT);
    expect(meta[0]).toEqual({
      title: "Weer Pinkpop 2026 — verwachting & regenradar | OpenWeer",
    });
    const description = meta.find((m) => m.name === "description");
    expect(description?.content).toContain("Pinkpop 2026");
    expect(description?.content).toContain("Megaland");
    const canonical = meta.find((m) => m.rel === "canonical");
    expect(canonical?.href).toBe("https://openweer.nl/evenement/pinkpop-2026");
  });
});

describe("eventJsonLd", () => {
  it("emits a Festival with geo coordinates", () => {
    const [event] = eventJsonLd(EVENT) as Record<string, any>[];
    expect(event["@type"]).toBe("Festival");
    expect(event.location.geo.latitude).toBe(50.95);
    expect(event.startDate).toBe("2026-06-19");
    expect(event.sameAs).toEqual(["https://www.pinkpop.nl"]);
  });

  it("uses SportsEvent for sport", () => {
    const [event] = eventJsonLd({ ...EVENT, kind: "sport" }) as Record<
      string,
      any
    >[];
    expect(event["@type"]).toBe("SportsEvent");
  });

  it("adds a FAQPage only when FAQ items exist", () => {
    expect(eventJsonLd(EVENT)).toHaveLength(2);
    expect(eventJsonLd({ ...EVENT, faq: [] })).toHaveLength(1);
    const faqPage = eventJsonLd(EVENT)[1] as Record<string, any>;
    expect(faqPage["@type"]).toBe("FAQPage");
    expect(faqPage.mainEntity[0].name).toBe("Regent het vaak?");
  });
});

describe("formatEventRange", () => {
  it("is short enough for a list, and names both months only when needed", () => {
    expect(formatEventRange("2027-07-20", "2027-07-23")).toMatch(
      /^20 t\/m 23 jul/,
    );
    expect(formatEventRange("2027-07-31", "2027-08-08")).toMatch(
      /^31 jul.* t\/m 8 aug/,
    );
    expect(formatEventRange("2027-09-19", "2027-09-19")).toMatch(/^19 sep/);
  });
});
