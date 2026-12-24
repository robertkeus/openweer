import CoreGraphics
import Foundation

/// One radar image as rain classes, small enough to cache for a widget.
struct RadarSnapshot: Codable, Sendable {
    struct Tile: Codable, Sendable {
        let coord: TileCoord
        /// 32x32 classes, row by row; see `RadarCells`.
        let levels: Data
    }

    let at: Date
    let tiles: [Tile]

    /// The wet cells, placed on the outline map with the same gap as in the app.
    var cells: [OutlineMap.Cell] {
        let side = 1 / Double(RadarCells.perSide)
        return tiles.flatMap { tile in
            tile.levels.enumerated().compactMap { i, level in
                guard level > 0 else { return nil }
                let rect = OutlineProjection.rect(
                    z: tile.coord.z,
                    x: Double(tile.coord.x) + Double(i % RadarCells.perSide) * side,
                    y: Double(tile.coord.y) + Double(i / RadarCells.perSide) * side,
                    side: side * 15 / 16
                )
                return OutlineMap.Cell(rect: rect, level: Int(level))
            }
        }
    }
}
