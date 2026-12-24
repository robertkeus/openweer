import SwiftUI

/// The mark: rain closing in on your spot. Blue cells are the shower, the red one is you.
struct Mark: View {
    let side: CGFloat
    /// Lighter blues for use on black, where the darkest class would disappear.
    var onBlack = false

    var body: some View {
        Canvas { context, size in
            let cell = size.width / 3
            let far = onBlack ? 2 : 1
            let cells: [(x: Int, y: Int, color: Color)] = [
                (0, 0, RainClass.color(4)), (1, 0, RainClass.color(3)), (2, 0, RainClass.color(far)),
                (0, 1, RainClass.color(3)), (1, 1, .owNow), (0, 2, RainClass.color(far))
            ]
            for c in cells {
                let rect = CGRect(x: CGFloat(c.x) * cell, y: CGFloat(c.y) * cell, width: cell, height: cell)
                context.fill(Path(rect), with: .color(c.color), style: FillStyle(antialiased: false))
            }
        }
        .frame(width: side, height: side)
        .accessibilityHidden(true)
    }
}

/// Black rule between sections, or a hairline between rows.
struct Rule: View {
    var color: Color = .owInk

    static let hairline = Rule(color: .owLine)

    var body: some View {
        color.frame(height: 1).accessibilityHidden(true)
    }
}

/// A small filled square: red for now, a rain class for how wet a place is.
struct Dot: View {
    let color: Color
    var side: CGFloat = 9

    var body: some View {
        color.frame(width: side, height: side).accessibilityHidden(true)
    }
}
