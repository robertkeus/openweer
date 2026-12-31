import SwiftUI

/// The hero control: one column per radar frame at your place, stacked by rain
/// class, so the axis doubles as the legend. Drag to scrub; it snaps to columns.
struct TimelineChart: View {
    let columns: [TimelineColumn]
    let nowIndex: Int
    /// The clock of the place the columns are about.
    let zone: TimeZone
    @Binding var selected: Int
    let onScrub: () -> Void

    // The design's measures, in points.
    private static let gutter: CGFloat = 28
    private static let gap: CGFloat = 2
    private static let cellsTop: CGFloat = 26
    private static let cellsHeight: CGFloat = 64
    private static let row: CGFloat = 11
    private static let tagHeight: CGFloat = 22
    private static let lineHeight: CGFloat = 96
    /// The dry line that waits where the columns will be.
    private static let empty = [Int?](repeating: 0, count: 31)

    private var scrubbing: Bool { selected != nowIndex }

    var body: some View {
        GeometryReader { geo in
            let pitch = (geo.size.width - Self.gutter + Self.gap) / CGFloat(max(columns.count, 1))
            let nowX = Self.gutter + CGFloat(nowIndex) * pitch - 2
            let cursorX = Self.gutter + (CGFloat(selected) + 0.5) * pitch - 1
            ZStack(alignment: .topLeading) {
                axis(width: geo.size.width)
                RainColumns(levels: columns.isEmpty ? Self.empty : columns.map(\.level), gap: Self.gap)
                    .frame(width: geo.size.width - Self.gutter, height: Self.cellsHeight)
                    .offset(x: Self.gutter, y: Self.cellsTop)
                ticks(pitch: pitch)
                if !columns.isEmpty {
                    nowMarker(x: nowX, cursorX: cursorX)
                    if scrubbing { cursor(x: cursorX, width: geo.size.width) }
                }
            }
            .frame(width: geo.size.width, height: geo.size.height, alignment: .topLeading)
            .contentShape(Rectangle())
            .gesture(scrub(pitch: pitch))
        }
        .frame(height: 116)
        .dynamicTypeSize(...DynamicTypeSize.xLarge) // the clock above grows without limit
        .sensoryFeedback(trigger: selected) { _, new in
            new == nowIndex ? .impact(weight: .medium) : .selection
        }
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(L("Tijdlijn"))
        .accessibilityValue(accessibilityValue)
        .accessibilityAdjustableAction { direction in
            onScrub()
            select(direction == .increment ? selected + 1 : selected - 1)
        }
        .accessibilityIdentifier("timeline")
    }

    // MARK: Parts

    private func axis(width: CGFloat) -> some View {
        ForEach([(step: 1, name: 0.1), (3, 1), (5, 5)], id: \.step) { step, threshold in
            let top = Self.cellsTop + (RainColumns.rows - CGFloat(step)) * Self.row
            Text(threshold < 1 ? Fmt.decimal(threshold) : "\(Int(threshold))")
                .label()
                .foregroundStyle(Color.owMuted)
                .frame(width: 34, height: Self.row - Self.gap, alignment: .trailing)
                .offset(x: -12, y: top)
            if step > 1 {
                Rule.hairline
                    .frame(width: width - Self.gutter)
                    .offset(x: Self.gutter, y: top + Self.row - 1.5)
            }
        }
    }

    private func ticks(pitch: CGFloat) -> some View {
        ForEach(TimelineColumn.ticks(columns, pitch: pitch), id: \.self) { i in
            Text(Fmt.time(columns[i].date, in: zone))
                .label()
                .foregroundStyle(Color.owMuted)
                .fixedSize()
                .frame(width: 50)
                .offset(x: Self.gutter + (CGFloat(i) + 0.5) * pitch - 1 - 25, y: 98)
        }
    }

    @ViewBuilder
    private func nowMarker(x: CGFloat, cursorX: CGFloat) -> some View {
        // Room for the word, and no cursor tag on top of it.
        if x > 60, !scrubbing || cursorX - 25 > x - 8 || cursorX + 25 < x - 60 {
            Text(L("Gemeten"))
                .label()
                .foregroundStyle(Color.owMuted)
                .fixedSize()
                .frame(width: 100, height: Self.tagHeight, alignment: .trailing)
                .offset(x: x - 108)
        }
        Color.owNow.frame(width: 2, height: Self.lineHeight).offset(x: x)
        if !scrubbing {
            HStack(spacing: 17) {
                Text(L("Nu"))
                    .label(medium: true)
                    .foregroundStyle(Color.owOnNow)
                    .padding(.horizontal, 8)
                    .frame(height: Self.tagHeight)
                    .background(Color.owNow)
                Text(L("Verwacht")).label().foregroundStyle(Color.owMuted)
            }
            .fixedSize()
            .offset(x: x)
        }
    }

    private func cursor(x: CGFloat, width: CGFloat) -> some View {
        Group {
            Color.owInk.frame(width: 2, height: Self.lineHeight).offset(x: x - 1)
            Text(columns.indices.contains(selected) ? Fmt.time(columns[selected].date, in: zone) : "")
                .label(medium: true)
                .foregroundStyle(Color.owOnInk)
                .frame(width: 50, height: Self.tagHeight)
                .background(Color.owInk)
                .offset(x: min(max(x - 25, 0), width - 50))
        }
    }

    // MARK: Input

    private func scrub(pitch: CGFloat) -> some Gesture {
        DragGesture(minimumDistance: 0)
            .onChanged { value in
                onScrub()
                select(Int(((value.location.x - Self.gutter) / pitch).rounded(.down)))
            }
    }

    private func select(_ index: Int) {
        guard !columns.isEmpty else { return }
        let next = min(max(index, 0), columns.count - 1)
        if next != selected { selected = next }
    }

    private var accessibilityValue: String {
        guard columns.indices.contains(selected) else { return L("Geen regenbeeld") }
        return "\(Fmt.time(columns[selected].date, in: zone)), \(columns[selected].kind.name)"
    }
}
