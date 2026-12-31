import CoreLocation
import MapLibre
import SwiftUI

/// The radar. Every frame is its own raster layer below the coastline; a swap
/// only animates opacity, so scrubbing and playback never flash an empty map.
struct RadarMapView: UIViewRepresentable {
    let coordinate: CLLocationCoordinate2D
    let placeName: String
    let frames: [Frame]
    let frame: Frame?
    let basemap: BasemapStyle
    let tileBaseURL: URL
    /// Edges covered by controls or the sheet; the place is centred in what is left.
    let insets: UIEdgeInsets
    let animated: Bool
    /// Fires when the user has panned and the map comes to rest. Programmatic
    /// moves are filtered out by their change reason.
    let onUserCenterChanged: (CLLocationCoordinate2D) -> Void

    private static let startZoom = 7.3

    func makeCoordinator() -> RadarMapCoordinator { RadarMapCoordinator() }

    func makeUIView(context: Context) -> MLNMapView {
        let map = MLNMapView(frame: .zero, styleJSON: basemap.json)
        // Credits are printed on the map in words; see `MapPanel`.
        map.logoView.isHidden = true
        map.attributionButton.isHidden = true
        map.compassView.isHidden = true
        map.allowsRotating = false
        map.allowsTilting = false
        map.automaticallyAdjustsContentInset = false
        map.contentInset = insets
        map.minimumZoomLevel = 6
        map.maximumZoomLevel = 11
        map.setCenter(coordinate, zoomLevel: Self.startZoom, animated: false)
        map.delegate = context.coordinator
        map.isAccessibilityElement = false
        map.accessibilityElementsHidden = true
        context.coordinator.map = map
        context.coordinator.basemap = basemap
        return map
    }

    func updateUIView(_ map: MLNMapView, context: Context) {
        let coordinator = context.coordinator
        coordinator.onUserCenter = onUserCenterChanged
        coordinator.show(.init(frames: frames, currentId: frame?.id, place: coordinate, placeName: placeName,
                               baseURL: tileBaseURL, animated: animated))
        if coordinator.basemap != basemap {
            coordinator.basemap = basemap
            map.styleJSON = basemap.json // `didFinishLoading` puts the radar back
        }
        if map.contentInset != insets {
            map.contentInset = insets
            map.setCenter(coordinate, animated: animated)
        } else if !map.centerCoordinate.isClose(to: coordinate) {
            map.setCenter(coordinate, animated: animated)
        }
    }
}

@MainActor
final class RadarMapCoordinator: NSObject, @preconcurrency MLNMapViewDelegate {
    struct Content {
        var frames: [Frame]
        var currentId: String?
        var place: CLLocationCoordinate2D
        var placeName: String
        var baseURL: URL
        var animated: Bool
    }

    private static let fade: TimeInterval = 0.08
    /// Radar and hourly model show different rain; a slower dissolve makes the
    /// handoff read as one, not as a glitch.
    private static let sourceFade: TimeInterval = 0.7

    weak var map: MLNMapView?
    var basemap = BasemapStyle(.light, language: .nl)
    var onUserCenter: ((CLLocationCoordinate2D) -> Void)?

    private var content: Content?
    private var added: Set<String> = []
    private var active: Frame?
    private var reservedName: String?

    func show(_ content: Content) {
        self.content = content
        if let style = map?.style { apply(to: style) }
    }

    // MARK: Layers

    private func apply(to style: MLNStyle) {
        guard let content else { return }
        for id in added.subtracting(content.frames.map(\.id)) { remove(id, from: style) }
        for frame in content.frames where !added.contains(frame.id) { add(frame, to: style, base: content.baseURL) }
        fade(to: content.frames.first { $0.id == content.currentId }, in: style, animated: content.animated)
        reserve(content.place, content.placeName, in: style)
    }

    private func remove(_ id: String, from style: MLNStyle) {
        if let layer = style.layer(withIdentifier: Self.layer(id)) { style.removeLayer(layer) }
        if let source = style.source(withIdentifier: Self.source(id)) { style.removeSource(source) }
        added.remove(id)
    }

    /// Added invisible, so its tiles are there before the cursor reaches it.
    private func add(_ frame: Frame, to style: MLNStyle, base: URL) {
        let template = RadarTileRecolorer.template(base: base, frame: frame.id, style: basemap.interfaceStyle)
        let source = MLNRasterTileSource(identifier: Self.source(frame.id), tileURLTemplates: [template], options: [
            .minimumZoomLevel: 6, .maximumZoomLevel: NSNumber(value: min(max(frame.maxZoom, 6), 22)), .tileSize: 256
        ])
        style.addSource(source)
        let layer = MLNRasterStyleLayer(identifier: Self.layer(frame.id), source: source)
        layer.rasterOpacity = NSExpression(forConstantValue: 0)
        layer.rasterFadeDuration = NSExpression(forConstantValue: 0)
        if let coast = style.layer(withIdentifier: "coast") {
            style.insertLayer(layer, below: coast)
        } else {
            style.addLayer(layer)
        }
        added.insert(frame.id)
    }

    private func fade(to next: Frame?, in style: MLNStyle, animated: Bool) {
        let crosses = active.map { ($0.kind == .hourly) != (next?.kind == .hourly) } ?? false
        let transition = MLNTransition(duration: animated ? (crosses ? Self.sourceFade : Self.fade) : 0, delay: 0)
        for id in added {
            guard let layer = style.layer(withIdentifier: Self.layer(id)) as? MLNRasterStyleLayer else { continue }
            layer.rasterOpacityTransition = transition
            layer.rasterOpacity = NSExpression(forConstantValue: id == next?.id ? 1 : 0)
        }
        showModelGap(next?.gap == true, in: style, transition)
        active = next
    }

    /// Greys out what the hourly model does not know, so it does not look dry.
    private func showModelGap(_ shown: Bool, in style: MLNStyle, _ transition: MLNTransition) {
        if let area = style.layer(withIdentifier: "model-gap") as? MLNFillStyleLayer {
            area.fillOpacityTransition = transition
            area.fillOpacity = NSExpression(forConstantValue: shown ? 0.8 : 0)
        }
        if let label = style.layer(withIdentifier: "model-gap-label") as? MLNSymbolStyleLayer {
            label.text = NSExpression(forConstantValue: L("Geen gegevens"))
            label.textOpacityTransition = transition
            label.textOpacity = NSExpression(forConstantValue: shown ? 1 : 0)
        }
    }

    /// Your pin and its label float above the map. An invisible symbol of the
    /// same size makes the city names on the map step aside for them.
    private func reserve(_ place: CLLocationCoordinate2D, _ name: String, in style: MLNStyle) {
        let point = MLNPointAnnotation()
        point.coordinate = place
        if name != reservedName || style.image(forName: Self.pin) == nil {
            reservedName = name
            let label = (String(name.prefix(80)) as NSString).size(withAttributes: [.font: UIFont.systemFont(ofSize: 14, weight: .medium)])
            let size = CGSize(width: label.width + 56, height: 36)
            style.setImage(UIGraphicsImageRenderer(size: size).image { _ in }, forName: Self.pin)
        }
        if let source = style.source(withIdentifier: Self.pin) as? MLNShapeSource {
            source.shape = point
            return
        }
        let source = MLNShapeSource(identifier: Self.pin, shape: point, options: nil)
        style.addSource(source)
        let layer = MLNSymbolStyleLayer(identifier: Self.pin, source: source)
        layer.iconImageName = NSExpression(forConstantValue: Self.pin)
        layer.iconAnchor = NSExpression(forConstantValue: "left")
        layer.iconOffset = NSExpression(forConstantValue: CGVector(dx: -12, dy: 0))
        layer.iconAllowsOverlap = NSExpression(forConstantValue: true)
        style.addLayer(layer)
    }

    private static let pin = "pin"
    private static func source(_ id: String) -> String { "radar-\(id)" }
    private static func layer(_ id: String) -> String { "radar-\(id)-layer" }

    // MARK: MLNMapViewDelegate

    /// Only a pan picks a new place. Zooming keeps you where you are.
    func mapView(_ mapView: MLNMapView, regionDidChangeWith reason: MLNCameraChangeReason, animated: Bool) {
        guard reason.contains(.gesturePan) else { return }
        onUserCenter?(mapView.centerCoordinate)
    }

    func mapView(_ mapView: MLNMapView, didFinishLoading style: MLNStyle) {
        added.removeAll() // a new style starts without our layers
        style.setImage(Self.cityDot(ink: basemap.theme == .dark ? .white : UIColor(white: 11 / 255, alpha: 1)), forName: "dot")
        apply(to: style)
    }

    private static func cityDot(ink: UIColor) -> UIImage {
        let size = CGSize(width: 5, height: 5)
        return UIGraphicsImageRenderer(size: size).image { context in
            ink.setFill()
            context.fill(CGRect(origin: .zero, size: size))
        }
    }
}

private extension CLLocationCoordinate2D {
    func isClose(to other: CLLocationCoordinate2D) -> Bool {
        abs(latitude - other.latitude) < 0.001 && abs(longitude - other.longitude) < 0.001
    }
}
