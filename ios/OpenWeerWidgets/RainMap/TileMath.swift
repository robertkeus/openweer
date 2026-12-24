import Foundation
import CoreLocation

/// Web Mercator tile addressing. Pure functions, no side effects, so the
/// math can be unit-tested without WidgetKit.
struct TileCoord: Codable, Hashable, Sendable {
    let z: Int
    let x: Int
    let y: Int
}

enum TileMath {
    /// Standard slippy-map tile size.
    static let tileSize: Int = 256

    /// Pixel coordinates (at the given zoom) for a lat/lon.
    static func pixel(for coord: CLLocationCoordinate2D, zoom: Int) -> (x: Double, y: Double) {
        let n = pow(2.0, Double(zoom))
        let latRad = coord.latitude * .pi / 180
        let x = (coord.longitude + 180) / 360 * n * Double(tileSize)
        let y = (1 - log(tan(latRad) + 1 / cos(latRad)) / .pi) / 2 * n * Double(tileSize)
        return (x, y)
    }

    /// Tile that contains the given coordinate.
    static func tile(for coord: CLLocationCoordinate2D, zoom: Int) -> TileCoord {
        let p = pixel(for: coord, zoom: zoom)
        return TileCoord(z: zoom,
                         x: Int(floor(p.x / Double(tileSize))),
                         y: Int(floor(p.y / Double(tileSize))))
    }

    /// Every tile that touches the area between two corners, row by row.
    static func tiles(northWest: CLLocationCoordinate2D, southEast: CLLocationCoordinate2D, zoom: Int) -> [TileCoord] {
        let first = tile(for: northWest, zoom: zoom)
        let last = tile(for: southEast, zoom: zoom)
        guard first.x <= last.x, first.y <= last.y else { return [] }
        return (first.y...last.y).flatMap { y in
            (first.x...last.x).map { TileCoord(z: zoom, x: $0, y: y) }
        }
    }
}
