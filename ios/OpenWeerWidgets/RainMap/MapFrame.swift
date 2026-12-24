import CoreLocation
import SwiftUI
import WidgetKit

/// Which part of the map a widget shows.
struct MapFrame: Sendable {
    let family: WidgetFamily
    let size: CGSize

    /// Small and medium follow you; large shows the whole country with you in it.
    func window(place: CLLocationCoordinate2D) -> OutlineMap.Window {
        switch family {
        case .systemLarge:
            return .init(center: OutlineProjection.point(.init(latitude: 52.1, longitude: 5)),
                         scale: 1.24 * size.width / 364, anchor: UnitPoint(x: 0.45, y: 0.5))
        case .systemMedium:
            return .init(center: OutlineProjection.point(place), scale: 1.5, anchor: UnitPoint(x: 0.36, y: 0.45))
        default:
            return .init(center: OutlineProjection.point(place), scale: 1.5, anchor: UnitPoint(x: 0.58, y: 0.5))
        }
    }

    /// Keeps a cell about as large as in the app, and a widget to a dozen tiles.
    var zoom: Int { family == .systemLarge ? 7 : 8 }
}
