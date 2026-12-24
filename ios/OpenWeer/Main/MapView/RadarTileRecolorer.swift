import Foundation
import MapLibre
import UIKit

/// Hooks into MapLibre's network layer and turns every radar tile into rain
/// cells before the map sees it. The theme is part of the tile address, so
/// MapLibre's own cache keeps one finished copy per theme.
final class RadarTileRecolorer: NSObject, MLNNetworkConfigurationDelegate, @unchecked Sendable {
    static let shared = RadarTileRecolorer()
    private static let themeKey = "theme"

    /// Call before the first map exists.
    func install() {
        MLNNetworkConfiguration.sharedManager.delegate = self
    }

    static func template(base: URL, frame: String, style: UIUserInterfaceStyle) -> String {
        // Interpolated: `appendingPathComponent` would escape MapLibre's `{z}`.
        let root = base.absoluteString.trimmingCharacters(in: CharacterSet(charactersIn: "/"))
        return "\(root)/tiles/\(frame)/{z}/{x}/{y}.png?\(themeKey)=\(style == .dark ? "dark" : "light")"
    }

    func didReceive(_ received: MLNNetworkResponse) -> MLNNetworkResponse {
        guard let http = received.response as? HTTPURLResponse, let url = http.url,
              let style = Self.style(of: url) else { return received }
        switch http.statusCode {
        case 200:
            guard let levels = received.data.flatMap(RadarCells.levels(png:)) else { return received }
            received.data = levels.contains { $0 > 0 } ? RadarCells.png(levels: levels, style: style) : Self.dryTile
        case 404: // no tile means no rain
            received.data = Self.dryTile
            received.response = HTTPURLResponse(url: url, statusCode: 200, httpVersion: nil,
                                                headerFields: ["Content-Type": "image/png",
                                                               "Cache-Control": "public, max-age=300"])
        default:
            break
        }
        return received
    }

    private static func style(of url: URL) -> UIUserInterfaceStyle? {
        guard url.path.contains("/tiles/") else { return nil }
        switch URLComponents(url: url, resolvingAgainstBaseURL: false)?.queryItems?.first(where: { $0.name == themeKey })?.value {
        case "dark":  return .dark
        case "light": return .light
        default:      return nil
        }
    }

    /// One clear pixel: most tiles are dry, and a full-size one costs a megabyte of memory.
    private static let dryTile = UIGraphicsImageRenderer(size: CGSize(width: 1, height: 1)).pngData { _ in }
}
