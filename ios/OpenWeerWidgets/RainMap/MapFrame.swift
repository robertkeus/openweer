import CoreLocation
import SwiftUI
import WidgetKit

/// Which part of the map a widget shows.
struct MapFrame: Sendable {
    let family: WidgetFamily
    let size: CGSize

    /// Small and medium follow you; large shows your country, or a large
    /// part of it in Germany and the United Kingdom.
    func window(place: CLLocationCoordinate2D) -> OutlineMap.Window {
        switch family {
        case .systemLarge:
            return .init(center: OutlineProjection.point(Self.countryCentre(for: place)),
                         scale: 1.24 * size.width / 364, anchor: UnitPoint(x: 0.45, y: 0.5))
        case .systemMedium:
            return .init(center: OutlineProjection.point(place), scale: 1.5, anchor: UnitPoint(x: 0.36, y: 0.45))
        default:
            return .init(center: OutlineProjection.point(place), scale: 1.5, anchor: UnitPoint(x: 0.58, y: 0.5))
        }
    }

    /// The middle of the Netherlands, or of Belgium for a place there. Germany and the
    /// United Kingdom are too large for one widget, so there the map stays around the place. By
    /// rough lines: right on the border either country will do.
    static func countryCentre(for place: CLLocationCoordinate2D) -> CLLocationCoordinate2D {
        let inGermany = place.longitude > 7.1 || place.latitude > 53.55
            || (place.latitude < 51.8 && place.longitude > 6.4)
        if inGermany || place.isInUnitedKingdom { return place }
        let inBelgium = place.latitude < 50.75 || place.longitude < 3.3
            || (place.latitude < 51.2 && place.longitude < 5.6)
            || (place.latitude < 51.42 && (4.2...5.15).contains(place.longitude)) // Antwerp and Turnhout
        return inBelgium ? .init(latitude: 50.6, longitude: 4.25) : .init(latitude: 52.1, longitude: 5)
    }

    /// Keeps a cell about as large as in the app, and a widget to a dozen tiles.
    var zoom: Int { family == .systemLarge ? 7 : 8 }
}
