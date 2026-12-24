import CoreLocation
import Foundation
import os

private let log = Logger(subsystem: "nl.openweer.app.widgets", category: "rainmap")

/// Fetches the radar tiles a map widget shows and reduces them to rain cells.
enum RainMapLoader {
    static func fetch(_ frame: MapFrame, place: CLLocationCoordinate2D) async throws -> RadarSnapshot {
        let frames = try await APIClient.shared.frames().frames
        guard let latest = frames.filter({ $0.kind == .observed }).max(by: { $0.ts < $1.ts }),
              PlayableFrames.staleSince(frames) == nil else {
            log.error("no current radar image")
            throw WidgetLoaderError.noRadar
        }
        let corners = frame.window(place: place).corners(in: frame.size)
        let coords = TileMath.tiles(northWest: corners.northWest, southEast: corners.southEast, zoom: frame.zoom)

        let tiles = try await withThrowingTaskGroup(of: RadarSnapshot.Tile?.self) { group in
            for coord in coords {
                group.addTask { try await tile(coord, frame: latest.id) }
            }
            return try await group.reduce(into: [RadarSnapshot.Tile]()) { found, tile in
                if let tile { found.append(tile) }
            }
        }
        return RadarSnapshot(at: latest.ts, tiles: tiles)
    }

    /// nil for a tile without rain; the server has no file for those.
    private static func tile(_ coord: TileCoord, frame id: String) async throws -> RadarSnapshot.Tile? {
        let url = await APIClient.shared.tileURL(frameId: id, z: coord.z, x: coord.x, y: coord.y)
        let (data, response) = try await URLSession.shared.data(from: url)
        let status = (response as? HTTPURLResponse)?.statusCode
        if status == 404 { return nil }
        guard status == 200, let levels = RadarCells.levels(png: data) else { throw WidgetLoaderError.noRadar }
        return .init(coord: coord, levels: Data(levels))
    }
}
