import CoreGraphics
import UIKit

/// Redraws a radar tile as square rain cells. The server still paints tiles in
/// its old palette, because released apps read them; this maps each palette
/// colour back to its class and draws one cell per block of 8x8 pixels. The web
/// app follows the same rule, so both maps look alike.
enum RadarCells {
    static let tileSide = 256
    /// Cells per side of a tile.
    static let perSide = 32
    private static let block = tileSide / perSide
    private static let cell = 16

    /// The server's palette without alpha, with the class each colour stands for.
    private static let palette: [(r: Int, g: Int, b: Int, level: UInt8)] = [
        (155, 195, 241, 1), (92, 142, 232, 2), (31, 93, 208, 3), (245, 213, 45, 4),
        (245, 159, 45, 5), (230, 53, 61, 6), (163, 21, 31, 6), (192, 38, 211, 6)
    ]

    // MARK: Tile to classes

    /// Classes of the 32x32 cells of a tile, row by row; nil when `png` is no 256 px tile.
    static func levels(png: Data) -> [UInt8]? {
        guard let image = UIImage(data: png)?.cgImage,
              image.width == tileSide, image.height == tileSide else { return nil }
        var pixels = [UInt32](repeating: 0, count: tileSide * tileSide)
        let drawn = pixels.withUnsafeMutableBytes { buffer -> Bool in
            // The image's own colour space, so the palette bytes come through untouched.
            guard let context = CGContext(data: buffer.baseAddress, width: tileSide, height: tileSide,
                                          bitsPerComponent: 8, bytesPerRow: tileSide * 4,
                                          space: rgbSpace(of: image), bitmapInfo: rgba) else { return false }
            context.setBlendMode(.copy)
            context.draw(image, in: CGRect(x: 0, y: 0, width: tileSide, height: tileSide))
            return true
        }
        return drawn ? levels(premultiplied: pixels) : nil
    }

    /// A cell's class is the mean of its pixels' classes, dry counting as 0, rounded.
    static func levels(premultiplied pixels: [UInt32]) -> [UInt8] {
        var sums = [Int](repeating: 0, count: perSide * perSide)
        // A tile holds a handful of colours, mostly in runs.
        var known: [UInt32: UInt8] = [0: 0]
        var last: (pixel: UInt32, level: UInt8) = (0, 0)
        for (i, pixel) in pixels.enumerated() {
            if pixel != last.pixel {
                let level = known[pixel] ?? classify(premultiplied: pixel)
                known[pixel] = level
                last = (pixel, level)
            }
            if last.level > 0 {
                sums[(i / tileSide / block) * perSide + (i % tileSide) / block] += Int(last.level)
            }
        }
        let area = Double(block * block)
        return sums.map { UInt8((Double($0) / area).rounded()) }
    }

    /// Undoes premultiplied alpha and takes the class of the nearest palette colour.
    static func classify(premultiplied pixel: UInt32) -> UInt8 {
        let bytes = withUnsafeBytes(of: pixel) { $0.map(Int.init) } // r, g, b, a in memory
        let alpha = bytes[3]
        guard alpha > 0 else { return 0 }
        let (r, g, b) = (bytes[0] * 255 / alpha, bytes[1] * 255 / alpha, bytes[2] * 255 / alpha)
        func distance(_ c: (r: Int, g: Int, b: Int, level: UInt8)) -> Int {
            (c.r - r) * (c.r - r) + (c.g - g) * (c.g - g) + (c.b - b) * (c.b - b)
        }
        return palette.min { distance($0) < distance($1) }!.level
    }

    // MARK: Classes to tile

    /// A 512 px PNG with 15x15 cells on a 16 px grid, in the colours of `style`.
    static func png(levels: [UInt8], style: UIUserInterfaceStyle) -> Data? {
        let side = perSide * cell
        guard let context = CGContext(data: nil, width: side, height: side, bitsPerComponent: 8,
                                      bytesPerRow: side * 4, space: CGColorSpace(name: CGColorSpace.sRGB)!,
                                      bitmapInfo: rgba) else { return nil }
        let traits = UITraitCollection(userInterfaceStyle: style)
        for level in RainClass.levels {
            let cells = levels.indices.filter { levels[$0] == level }.map { i in
                // Core Graphics counts rows from the bottom; the gap stays right of and below a cell.
                CGRect(x: i % perSide * cell, y: side - (i / perSide + 1) * cell + 1,
                       width: cell - 1, height: cell - 1)
            }
            guard !cells.isEmpty, let color = UIColor(named: "Rain\(level)", in: .main, compatibleWith: traits)
            else { continue }
            context.setFillColor(color.resolvedColor(with: traits).cgColor)
            context.fill(cells)
        }
        return context.makeImage().flatMap { UIImage(cgImage: $0).pngData() }
    }

    // MARK: Private

    private static let rgba = CGImageAlphaInfo.premultipliedLast.rawValue

    private static func rgbSpace(of image: CGImage) -> CGColorSpace {
        if let space = image.colorSpace, space.model == .rgb { return space }
        return CGColorSpace(name: CGColorSpace.sRGB)!
    }
}
