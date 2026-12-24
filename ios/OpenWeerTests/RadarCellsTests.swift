import MapLibre
import XCTest
@testable import OpenWeer

final class RadarCellsTests: XCTestCase {
    private static let side = RadarCells.tileSide

    /// Old server palette, straight alpha, with the class each colour must become.
    private static let palette: [(rgba: (UInt8, UInt8, UInt8, UInt8), level: UInt8)] = [
        ((155, 195, 241, 130), 1), ((92, 142, 232, 180), 2), ((31, 93, 208, 220), 3), ((245, 213, 45, 240), 4),
        ((245, 159, 45, 250), 5), ((230, 53, 61, 255), 6), ((163, 21, 31, 255), 6), ((192, 38, 211, 255), 6)
    ]

    /// A PNG tile as the server makes it: straight alpha, `pick` gives the palette entry per pixel.
    private func tile(_ pick: (_ x: Int, _ y: Int) -> Int?) throws -> Data {
        var bytes = [UInt8](repeating: 0, count: Self.side * Self.side * 4)
        for y in 0..<Self.side {
            for x in 0..<Self.side {
                guard let entry = pick(x, y) else { continue }
                let c = Self.palette[entry].rgba
                bytes.replaceSubrange((y * Self.side + x) * 4..<(y * Self.side + x) * 4 + 4, with: [c.0, c.1, c.2, c.3])
            }
        }
        let provider = try XCTUnwrap(CGDataProvider(data: Data(bytes) as CFData))
        let image = try XCTUnwrap(CGImage(
            width: Self.side, height: Self.side, bitsPerComponent: 8, bitsPerPixel: 32, bytesPerRow: Self.side * 4,
            space: CGColorSpace(name: CGColorSpace.sRGB)!, bitmapInfo: CGBitmapInfo(rawValue: CGImageAlphaInfo.last.rawValue),
            provider: provider, decode: nil, shouldInterpolate: false, intent: .defaultIntent))
        return try XCTUnwrap(UIImage(cgImage: image).pngData())
    }

    func test_everyPaletteColourFindsItsClass() throws {
        // One palette entry per column of cells, through a real PNG and premultiplied alpha.
        let levels = try XCTUnwrap(RadarCells.levels(png: tile { x, _ in x / 8 < 8 ? x / 8 : nil }))
        XCTAssertEqual(levels.count, 1024)
        XCTAssertEqual(Array(levels[0..<10]), Self.palette.map(\.level) + [0, 0])
        XCTAssertEqual(Array(levels[31 * 32..<31 * 32 + 10]), Self.palette.map(\.level) + [0, 0])
    }

    /// Mean of the 64 pixels, dry counting as 0, rounded; under a half is dry.
    func test_cellIsTheRoundedMeanOfItsPixels() throws {
        let levels = try XCTUnwrap(RadarCells.levels(png: tile { x, y in
            guard y < 8 else { return nil }
            switch x / 8 {
            case 0: return y * 8 + x % 8 < 31 ? 0 : nil     // 31/64 = 0.48 -> dry
            case 1: return y * 8 + x % 8 < 32 ? 0 : nil     // 32/64 = 0.5  -> 1
            case 2: return x % 2 == 0 ? 4 : 1               // (5 + 2) / 2 = 3.5 -> 4
            case 3: return y == 0 ? 7 : nil                 // 6 * 8 / 64 = 0.75 -> 1
            default: return nil
            }
        }))
        XCTAssertEqual(Array(levels[0..<5]), [0, 1, 4, 1, 0])
        XCTAssertEqual(levels[32...].max(), 0)
    }

    func test_notATile() {
        XCTAssertNil(RadarCells.levels(png: Data("<html>".utf8)))
        XCTAssertNil(RadarCells.levels(png: UIGraphicsImageRenderer(size: .init(width: 9, height: 9)).pngData { _ in }))
    }

    /// 15x15 in the class colour, then a gap of one; first row on top.
    func test_drawnTile() throws {
        var levels = [UInt8](repeating: 0, count: 1024)
        levels[1] = 5
        for (style, colour) in [(UIUserInterfaceStyle.light, [18, 52, 144]), (.dark, [180, 207, 255])] {
            let pixels = try pixels(of: XCTUnwrap(RadarCells.png(levels: levels, style: style)))
            XCTAssertEqual(pixels(16, 0), colour + [255])
            XCTAssertEqual(pixels(30, 14), colour + [255])
            XCTAssertEqual(pixels(31, 0), [0, 0, 0, 0])
            XCTAssertEqual(pixels(16, 15), [0, 0, 0, 0])
            XCTAssertEqual(pixels(15, 0), [0, 0, 0, 0])
        }
    }

    private func pixels(of png: Data) throws -> (Int, Int) -> [Int] {
        let image = try XCTUnwrap(UIImage(data: png)?.cgImage)
        XCTAssertEqual(image.width, 512)
        XCTAssertEqual(image.height, 512)
        var bytes = [UInt8](repeating: 0, count: 512 * 512 * 4)
        let context = CGContext(data: &bytes, width: 512, height: 512, bitsPerComponent: 8, bytesPerRow: 2048,
                                space: CGColorSpace(name: CGColorSpace.sRGB)!,
                                bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue)
        context?.draw(image, in: CGRect(x: 0, y: 0, width: 512, height: 512))
        return { x, y in (0..<4).map { Int(bytes[(y * 512 + x) * 4 + $0]) } }
    }

    // MARK: The hook in MapLibre's network layer

    private func respond(_ address: String, _ status: Int, _ data: Data?) throws -> MLNNetworkResponse {
        let url = try XCTUnwrap(URL(string: address))
        let http = try XCTUnwrap(HTTPURLResponse(url: url, statusCode: status, httpVersion: nil,
                                                 headerFields: ["Cache-Control": "public, max-age=300"]))
        let response = MLNNetworkResponse()
        response.data = data
        response.response = http
        return RadarTileRecolorer.shared.didReceive(response)
    }

    private let address = "https://openweer.nl/tiles/20270720T1220Z/8/131/84.png"

    func test_hook_recoloursRadarTiles() throws {
        let original = try tile { _, _ in 2 }
        let light = try respond(address + "?theme=light", 200, original).data
        let dark = try respond(address + "?theme=dark", 200, original).data
        XCTAssertEqual(try pixels(of: XCTUnwrap(light))(0, 0), [47, 107, 242, 255])
        XCTAssertEqual(try pixels(of: XCTUnwrap(dark))(0, 0), [75, 134, 250, 255])
    }

    func test_hook_missingTileMeansDry() throws {
        let response = try respond(address + "?theme=light", 404, Data("{}".utf8))
        XCTAssertEqual((response.response as? HTTPURLResponse)?.statusCode, 200)
        let image = try XCTUnwrap(response.data.flatMap(UIImage.init(data:))?.cgImage)
        XCTAssertEqual(image.alphaInfo == .none, false)
        XCTAssertLessThanOrEqual(image.width, 4, "Dry tiles must stay small in memory")
    }

    func test_hook_leavesOtherTrafficAlone() throws {
        let body = Data("untouched".utf8)
        for (url, status) in [("https://tiles.openfreemap.org/planet/8/131/84.pbf", 200),
                              ("https://tiles.openfreemap.org/planet/8/131/84.pbf", 404),
                              (address, 200), (address + "?theme=light", 304), (address + "?theme=light", 500)] {
            let response = try respond(url, status, body)
            XCTAssertEqual(response.data, body)
            XCTAssertEqual((response.response as? HTTPURLResponse)?.statusCode, status)
        }
    }

    func test_template_keepsPlaceholders() throws {
        let base = try XCTUnwrap(URL(string: "https://openweer.nl/"))
        XCTAssertEqual(RadarTileRecolorer.template(base: base, frame: "F", style: .dark),
                       "https://openweer.nl/tiles/F/{z}/{x}/{y}.png?theme=dark")
    }
}
