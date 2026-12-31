import SwiftUI

/// Rain over time as stacked cells: a column is as tall as its class and every
/// cell wears its own class colour, so height and colour say the same thing.
struct RainColumns: View {
    enum Palette {
        /// The class colours, on paper.
        case paper
        /// One step lighter: on pure black the lightest class would disappear.
        case onBlack
        /// One ink with rising opacity, for places that take no colour (lock screen, tinted widgets).
        case mono
    }

    /// Rain class (0...6) per column; nil leaves it empty.
    let levels: [Int?]
    let gap: CGFloat
    let palette: Palette

    static let rows = CGFloat(RainClass.levels.count)

    init(levels: [Int?], gap: CGFloat = 2, palette: Palette = .paper) {
        self.levels = levels
        self.gap = gap
        self.palette = palette
    }

    init(mmPerHour values: [Double], palette: Palette = .paper) {
        self.init(levels: values.map(RainClass.level(mmPerHour:)), palette: palette)
    }

    /// Half as many columns, each the wetter of two, for narrow places.
    static func halved(_ values: [Double]) -> [Double] {
        stride(from: 0, to: values.count, by: 2).map { values[$0..<min($0 + 2, values.count)].max() ?? 0 }
    }

    var body: some View {
        Canvas { context, size in
            guard !levels.isEmpty else { return }
            let column = (size.width + gap) / CGFloat(levels.count)
            let row = (size.height + gap) / Self.rows
            for (i, known) in levels.enumerated() {
                guard let level = known else { continue }
                let x = CGFloat(i) * column
                if level == 0 {
                    let dash = CGRect(x: x, y: size.height - 2, width: column - gap, height: 2)
                    context.fill(Path(dash), with: .color(color(0)))
                }
                for step in 1..<(level + 1) {
                    let cell = CGRect(x: x, y: size.height + gap - CGFloat(step) * row,
                                      width: column - gap, height: row - gap)
                    context.fill(Path(cell), with: .color(color(step)))
                }
            }
        }
    }

    private func color(_ level: Int) -> Color {
        switch palette {
        case .paper:   return RainClass.color(level)
        case .onBlack: return level == 0 ? RainClass.color(0) : level == 6 ? .white : RainClass.color(level + 1)
        case .mono:    return .primary.opacity([0.33, 0.4, 0.5, 0.6, 0.8, 1, 1][level])
        }
    }
}

/// The next two hours laid flat: 25 square cells, one per five minutes.
struct RainStrip: View {
    let levels: [Int]
    static let count = 25
    private static let gap: CGFloat = 2

    var body: some View {
        Canvas { context, size in
            let side = (size.width - CGFloat(Self.count - 1) * Self.gap) / CGFloat(Self.count)
            for (i, level) in levels.prefix(Self.count).enumerated() {
                let cell = CGRect(x: CGFloat(i) * (side + Self.gap), y: 0, width: side, height: side)
                context.fill(Path(cell), with: .color(RainClass.color(level)))
            }
        }
        .aspectRatio(362 / 12.56, contentMode: .fit)
        .accessibilityHidden(true)
    }

    /// Classes for the two hours that start at the newest sample before `date`.
    static func levels(rain: RainResponse, at date: Date) -> [Int] {
        rain.ahead(from: rain.anchor(date)).prefix(count).map { RainClass.level(mmPerHour: $0.mmPerHour) }
    }
}
