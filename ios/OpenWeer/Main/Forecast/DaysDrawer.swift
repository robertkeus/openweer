import SwiftUI

/// The panel at the bottom of the radar, flush with the edges. iOS insets a
/// native sheet that is not full height and rounds it, which this design does
/// not have; so this one is ours. It rests at three heights: drag or tap the
/// header.
struct DaysDrawer<Content: View>: View {
    @Binding var stop: DaysStop
    /// The answer, for when the drawer covers it.
    let status: String
    let onAsk: () -> Void
    let height: (DaysStop) -> CGFloat
    @ViewBuilder let content: Content

    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @GestureState private var drag: CGFloat = 0

    private var current: CGFloat { min(max(height(stop) - drag, height(.peek)), height(.full)) }
    /// Halfway to its first stop the header stops inviting and starts answering.
    private var isOpen: Bool { current > (height(.peek) + height(.half)) / 2 }

    var body: some View {
        VStack(spacing: 0) {
            Rule()
            header
                .highPriorityGesture(dragging)
            if isOpen { Rule() }
            content
                .accessibilityHidden(stop == .peek)
        }
        .frame(height: current, alignment: .top)
        .clipped()
        .background(Color.owPaper.ignoresSafeArea(edges: .bottom))
        .sensoryFeedback(.selection, trigger: stop)
    }

    private var header: some View {
        HStack(spacing: 0) {
            toggle
            if !isOpen {
                AskButton(action: onAsk)
                    .foregroundStyle(Color.owInk)
                    .padding(.top, 11)
                    .padding(.trailing, 20)
            }
        }
        .frame(height: 56)
        .overlay(alignment: .top) {
            if !isOpen { Color.owFaint.frame(width: 40, height: 4).padding(.top, 7) }
        }
        .dynamicTypeSize(...DynamicTypeSize.xxxLarge)
    }

    private var toggle: some View {
        Button { settle(at: stop == .peek ? .full : .peek) } label: {
            HStack(spacing: 10) {
                if isOpen {
                    Dot(color: .owNow, side: 10)
                    Text(status).display(20)
                } else {
                    Text(L("Komende dagen")).copy(14, .medium)
                }
                if isOpen { Spacer(minLength: 0) }
                Image(systemName: isOpen ? "chevron.down" : "chevron.up").copy(14)
                if !isOpen { Spacer(minLength: 0) }
            }
            .lineLimit(1)
            .minimumScaleFactor(0.6)
            .foregroundStyle(Color.owInk)
            .padding(.horizontal, 20)
            .padding(.top, isOpen ? 0 : 11)
            .frame(height: 56)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityHint(isOpen ? L("Terug naar de radar") : "")
        .accessibilityIdentifier("days.toggle")
    }

    private var dragging: some Gesture {
        DragGesture(minimumDistance: 6, coordinateSpace: .global)
            .updating($drag) { value, state, _ in state = value.translation.height }
            .onEnded { value in
                let target = height(stop) - value.predictedEndTranslation.height
                settle(at: DaysStop.allCases.min { abs(height($0) - target) < abs(height($1) - target) } ?? stop)
            }
    }

    private func settle(at next: DaysStop) {
        withAnimation(reduceMotion ? nil : .snappy) { stop = next }
    }
}
