import SwiftUI

/// The first thing you read: one line about rain at your place. It describes
/// now, or the moment under the timeline cursor. The map says which: `MapMoment`.
struct AnswerBlock: View {
    @Environment(AppState.self) private var appState
    let failure: LoadFailure?
    let onRetry: () -> Void

    var body: some View {
        Group {
            if let failure {
                FailureBlock(failure: failure, onRetry: onRetry)
            } else if let answer = appState.rain.flatMap({ RainAnswer(rain: $0) }) {
                sentence(answer)
            } else {
                loading
            }
        }
        .padding(.horizontal, 20)
        .padding(.top, 7)
        .padding(.bottom, 14)
        .frame(maxWidth: .infinity, alignment: .leading)
        .fixedSize(horizontal: false, vertical: true) // the map gives way, not the words
        .background(Color.owPaper)
    }

    private func sentence(_ answer: RainAnswer) -> some View {
        let atNow = appState.selectedIndex == appState.nowIndex
        let cursor = atNow ? answer.now : appState.currentFrame?.ts ?? answer.now
        return VStack(alignment: .leading, spacing: 6) {
            LineHeadline(answer.headline(at: cursor)).accessibilityIdentifier("answer")
            Text(answer.detail(at: cursor))
                .copy(14)
                .foregroundStyle(Color.owInk)
                .fixedSize(horizontal: false, vertical: true)
                .frame(minHeight: 21)
        }
    }

    private var loading: some View {
        VStack(alignment: .leading, spacing: 8) {
            Skeleton(width: 290, height: 38)
            Skeleton(width: 320, height: 21)
        }
        .accessibilityElement()
        .accessibilityLabel(L("Radar laden"))
    }
}

/// The headline on one line, so the map gets the room. The largest text sizes keep two.
private struct LineHeadline: View {
    @Environment(\.dynamicTypeSize) private var typeSize
    let text: String

    init(_ text: String) { self.text = text }

    var body: some View {
        let large = typeSize.isAccessibilitySize
        // A long line shrinks to fit; the hidden one keeps its height, so the map never jumps.
        ZStack(alignment: .leading) {
            Headline(large ? "X\nX" : "X", size: 40).hidden()
            Headline(large ? text : text.replacingOccurrences(of: "\n", with: " "), size: 40)
        }
    }
}

/// Says what is wrong, what still works, and what happens next.
private struct FailureBlock: View {
    let failure: LoadFailure
    let onRetry: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            LineHeadline(title)
            Text(explanation)
                .copy(14)
                .foregroundStyle(Color.owInk)
                .fixedSize(horizontal: false, vertical: true)
            if failure != .outsideRadar {
                WideButton(title: L("Nu opnieuw proberen"), symbol: "arrow.clockwise", action: onRetry)
                    .accessibilityIdentifier("answer.retry")
                    .padding(.top, 8)
            }
        }
    }

    private var title: String {
        switch failure {
        case .silent:    return L("De radar\nligt stil.")
        case .offline:   return L("Geen\nverbinding.")
        case .outsideRadar: return L("Buiten\nbeeld.")
        }
    }

    private var explanation: String {
        switch failure {
        case .silent:
            return L("Er komen even geen radarbeelden binnen. We proberen het elke minuut opnieuw. De verwachting voor de komende dagen werkt nog wel.")
        case .offline:
            return L("Zonder internet kunnen we de radar niet ophalen. We proberen het elke minuut opnieuw.")
        case .outsideRadar:
            return L("De radar dekt alleen Nederland, België, Duitsland en het Verenigd Koninkrijk. Schuif de kaart terug of kies een plek.")
        }
    }
}
