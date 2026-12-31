import SwiftUI

/// The bundled basemap: paper, ink coastline, cities as squares. One file per theme.
struct BasemapStyle: Equatable {
    enum Theme: String { case light, dark }

    let theme: Theme
    let language: LanguagePreference

    init(_ scheme: ColorScheme, language: LanguagePreference) {
        theme = scheme == .dark ? .dark : .light
        self.language = language
    }

    /// Dutch names in the Dutch app. Otherwise the names used in the place itself: "Mons", not "Bergen".
    var json: String {
        let url = Bundle.main.url(forResource: "basemap-\(theme.rawValue)", withExtension: "json")!
        let dutch = try! String(contentsOf: url, encoding: .utf8)
        return language == .nl ? dutch : dutch.replacingOccurrences(of: "\"name:nl\"", with: "\"name\"")
    }

    var interfaceStyle: UIUserInterfaceStyle { theme == .dark ? .dark : .light }
}
