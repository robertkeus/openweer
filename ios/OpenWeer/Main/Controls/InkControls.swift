import SwiftUI

/// Full-width action: words on the left, a glyph on the right.
struct WideButton: View {
    enum Kind { case solid, ghost }

    let title: String
    var symbol: String?
    var kind: Kind = .solid
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 16) {
                Text(title).copy(16, .medium).multilineTextAlignment(.leading)
                Spacer(minLength: 0)
                if let symbol { Image(systemName: symbol).copy(16) }
            }
            .foregroundStyle(kind == .solid ? Color.owOnInk : Color.owInk)
            .padding(.horizontal, 20)
            .padding(.vertical, 8)
            .frame(maxWidth: .infinity, minHeight: 56)
            .inkBox(filled: kind == .solid)
        }
        .buttonStyle(.plain)
    }
}

extension View {
    /// The one frame controls have: solid ink, or paper with an ink line.
    func inkBox(filled: Bool = false) -> some View {
        background(filled ? Color.owInk : Color.owPaper)
            .overlay { Rectangle().strokeBorder(Color.owInk, lineWidth: 1) }
            .contentShape(Rectangle())
    }
}

/// Square switch, ink when on. The knob carries the state too, so colour is never the only cue.
struct SquareToggleStyle: ToggleStyle {
    func makeBody(configuration: Configuration) -> some View {
        Button {
            configuration.isOn.toggle()
        } label: {
            HStack(spacing: 12) {
                configuration.label
                Spacer(minLength: 0)
                Rectangle()
                    .fill(configuration.isOn ? Color.owInk : Color.owPaper)
                    .strokeBorder(Color.owInk, lineWidth: 1)
                    .overlay(alignment: configuration.isOn ? .trailing : .leading) {
                        Rectangle()
                            .fill(configuration.isOn ? Color.owOnInk : Color.owInk)
                            .frame(width: 24, height: 24)
                            .padding(3)
                    }
                    .frame(width: 52, height: 30)
            }
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .sensoryFeedback(.selection, trigger: configuration.isOn)
    }
}

/// One choice out of a few, as adjoining squares.
struct SegmentRow<Value: Hashable, Label: View>: View {
    let values: [Value]
    @Binding var selection: Value
    var height: CGFloat = 48
    /// Builds a segment; the flag says whether it is the chosen one.
    @ViewBuilder let label: (Value, Bool) -> Label

    var body: some View {
        HStack(spacing: 0) {
            ForEach(values, id: \.self) { value in
                let chosen = value == selection
                Button { selection = value } label: {
                    label(value, chosen)
                        .foregroundStyle(chosen ? Color.owOnInk : Color.owInk)
                        .padding(.vertical, 6)
                        .frame(maxWidth: .infinity, minHeight: height)
                        .background(chosen ? Color.owInk : Color.clear)
                        .contentShape(Rectangle())
                }
                .buttonStyle(.plain)
                .accessibilityAddTraits(chosen ? .isSelected : [])
            }
        }
        .fixedSize(horizontal: false, vertical: true)
        .inkBox()
        .sensoryFeedback(.selection, trigger: selection)
    }
}

/// A place's answer in one line: how wet it is now as a dot, then the words.
struct AnswerLine: View {
    let answer: RainAnswer?
    var size: CGFloat = 14
    var mutedWhenDry = true

    var body: some View {
        HStack(spacing: 8) {
            Dot(color: RainClass.color(answer?.levelNow ?? 0))
            Text(answer?.status ?? L("Geen regenbeeld"))
                .copy(size)
                .foregroundStyle(answer?.isRaining == true || !mutedWhenDry ? Color.owInk : Color.owMuted)
        }
    }
}

/// Flat blocks that hold the place of text while it loads.
struct Skeleton: View {
    let width: CGFloat
    let height: CGFloat

    var body: some View {
        RainClass.color(0).frame(maxWidth: width).frame(height: height).accessibilityHidden(true)
    }
}
