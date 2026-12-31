import XCTest
import CoreLocation
import WidgetKit
@testable import OpenWeer

final class TileMathTests: XCTestCase {

    /// Amsterdam at zoom 9 falls in the well-known tile (262, 168) — the
    /// reference values come from the standard slippy-map formulas.
    func test_tileForAmsterdamAtZoom9() {
        let amsterdam = CLLocationCoordinate2D(latitude: 52.3676, longitude: 4.9041)
        let tile = TileMath.tile(for: amsterdam, zoom: 9)
        XCTAssertEqual(tile.z, 9)
        XCTAssertEqual(tile.x, 262)
        XCTAssertEqual(tile.y, 168)
    }

    /// Whatever a map widget shows, every corner of it must lie on a tile that is fetched.
    func test_tilesCoverEveryWidget() {
        let places: [CLLocationCoordinate2D] = [
            .init(latitude: 52.3676, longitude: 4.9041), // Amsterdam
            .init(latitude: 51.9244, longitude: 4.4777), // Rotterdam
            .init(latitude: 53.2194, longitude: 6.5665), // Groningen
            .init(latitude: 50.8514, longitude: 5.6910), // Maastricht
            .init(latitude: 52.5200, longitude: 13.4050), // Berlin
            .init(latitude: 47.5500, longitude: 9.6900), // Lindau
            RainFixtures.london,
            .init(latitude: 60.1500, longitude: -1.1500)  // Lerwick
        ]
        let frames = [
            MapFrame(family: .systemSmall, size: CGSize(width: 170, height: 170)),
            MapFrame(family: .systemMedium, size: CGSize(width: 364, height: 170)),
            MapFrame(family: .systemLarge, size: CGSize(width: 364, height: 382))
        ]
        for frame in frames {
            for place in places {
                let corners = frame.window(place: place).corners(in: frame.size)
                let tiles = TileMath.tiles(northWest: corners.northWest, southEast: corners.southEast, zoom: frame.zoom)
                XCTAssertTrue(tiles.contains(TileMath.tile(for: corners.northWest, zoom: frame.zoom)))
                XCTAssertTrue(tiles.contains(TileMath.tile(for: corners.southEast, zoom: frame.zoom)))
                XCTAssertTrue(tiles.contains(TileMath.tile(for: place, zoom: frame.zoom)))
                XCTAssertLessThanOrEqual(tiles.count, 15, "Too many downloads for a widget")
                XCTAssertEqual(Set(tiles).count, tiles.count)
            }
        }
    }

    func test_smallAndMediumWidgetKeepThePlaceInView() {
        let place = CLLocationCoordinate2D(latitude: 50.8514, longitude: 5.6910)
        for family in [WidgetFamily.systemSmall, .systemMedium] {
            let size = CGSize(width: 170, height: 170)
            let window = MapFrame(family: family, size: size).window(place: place)
            let pin = OutlineProjection.point(place).applying(window.transform(in: size))
            // Inner half, as before: rain can be seen coming from every side.
            XCTAssertTrue((42.5...127.5).contains(pin.x) && (42.5...127.5).contains(pin.y), "\(family): \(pin)")
        }
    }

    func test_projectionRoundTripsAndMatchesTheTileGrid() {
        let amsterdam = CLLocationCoordinate2D(latitude: 52.3676, longitude: 4.9041)
        let point = OutlineProjection.point(amsterdam)
        let back = OutlineProjection.coordinate(point)
        XCTAssertEqual(back.latitude, amsterdam.latitude, accuracy: 1e-6)
        XCTAssertEqual(back.longitude, amsterdam.longitude, accuracy: 1e-6)
        let tile = TileMath.tile(for: amsterdam, zoom: 9)
        let rect = OutlineProjection.rect(z: 9, x: Double(tile.x), y: Double(tile.y), side: 1)
        XCTAssertTrue(rect.contains(point))
    }
}
