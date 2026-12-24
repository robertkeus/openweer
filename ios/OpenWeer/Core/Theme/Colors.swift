import SwiftUI

/// Red, white and blue. Blue (`RainClass.color`) is rain and nothing else, red
/// is now and your place in it, the rest is ink on paper. Values live in
/// `Assets.xcassets/Colors`, light and dark, straight from `design/tokens`.
extension Color {
    static let owPaper     = Color("Paper")
    static let owSurface   = Color("Surface")
    static let owInk       = Color("Ink")
    static let owOnInk     = Color("OnInk")
    static let owMuted     = Color("Muted")
    static let owFaint     = Color("Faint")
    static let owLine      = Color("Line")
    static let owNow       = Color("Now")
    static let owOnNow     = Color("OnNow")
    static let owSea       = Color("Sea")
    static let owLand      = Color("Land")
    static let owAbroad    = Color("Abroad")
    static let owCoast     = Color("Coast")
    static let owRiver     = Color("River")
    static let owGraticule = Color("Graticule")
}
