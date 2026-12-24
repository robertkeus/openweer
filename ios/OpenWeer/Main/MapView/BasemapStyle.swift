import SwiftUI

/// The bundled basemap: paper, ink coastline, cities as squares. One file per theme.
enum BasemapStyle: String {
    case light, dark

    init(_ scheme: ColorScheme) { self = scheme == .dark ? .dark : .light }

    var url: URL { Bundle.main.url(forResource: "basemap-\(rawValue)", withExtension: "json")! }
    var interfaceStyle: UIUserInterfaceStyle { self == .dark ? .dark : .light }
}
