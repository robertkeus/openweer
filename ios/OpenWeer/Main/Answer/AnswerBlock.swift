import SwiftUI

/// The first thing you read: one sentence about rain at your place. It
/// describes now, or the moment under the timeline cursor.
struct AnswerBlock: View {
    @Environment(AppState.self) private var appState
    let failure: LoadFailure?
    let onRetry: () -> Void
    let onShowDays: () -> Void

    var body: some View {
        Group {
            if let failure {
                FailureBlock(failure: failure, onRetry: onRetry, onShowDays: onShowDays)
            } else if let answer = appState.rain.flatMap({ RainAnswer(rain: $0) }) {
                sentence(answer)
            } else {
                loading
            }
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 16)
        .frame(maxWidth: .infinity, alignment: .leading)
        .fixedSize(horizontal: false, vertical: true) // the map gives way, not the words
        .background(Color.owPaper)
    }

    private func sentence(_ answer: RainAnswer) -> some View {
        let atNow = appState.selectedIndex == appState.nowIndex
        let cursor = atNow ? answer.now : appState.currentFrame?.ts ?? answer.now
        // "Droog." is one line; the block keeps the height of two, so the map never jumps.
        return ZStack(alignment: .topLeading) {
            sentence("X", "X\nX", "X", .clear).hidden()
            sentence(answer.moment(at: cursor), answer.headline(at: cursor), answer.detail(at: cursor),
                     atNow ? .owNow : .owInk)
        }
    }

    private func sentence(_ moment: String, _ headline: String, _ detail: String, _ color: Color) -> some View {
        VStack(alignment: .leading, spacing: 8) {
            Moment(text: moment, color: color)
            Headline(headline).accessibilityIdentifier("answer")
            Text(detail)
                .copy(14)
                .foregroundStyle(Color.owInk)
                .fixedSize(horizontal: false, vertical: true)
                .frame(minHeight: 21)
        }
    }

    private var loading: some View {
        VStack(alignment: .leading, spacing: 8) {
            Skeleton(width: 210, height: 16)
            Skeleton(width: 250, height: 43)
            Skeleton(width: 180, height: 43)
            Skeleton(width: 320, height: 19)
        }
        .accessibilityElement()
        .accessibilityLabel(L("Radar laden"))
    }
}

/// A coloured square and a small label: when the answer is about.
private struct Moment: View {
    let text: String
    let color: Color

    var body: some View {
        HStack(spacing: 10) {
            Dot(color: color, side: 10)
            Text(text).label().foregroundStyle(Color.owInk).fixedSize(horizontal: false, vertical: true)
        }
        .accessibilityElement(children: .combine)
    }
}

/// Says what is wrong, what still works, and what happens next.
private struct FailureBlock: View {
    let failure: LoadFailure
    let onRetry: () -> Void
    let onShowDays: () -> Void

    var body: some View {
        VStack(alignment: .leading, spacing: 8) {
            Moment(text: moment, color: .owNow)
            Headline(title)
            Text(explanation)
                .copy(14)
                .foregroundStyle(Color.owInk)
                .fixedSize(horizontal: false, vertical: true)
            if failure != .outsideNL {
                VStack(spacing: 8) {
                    WideButton(title: L("Nu opnieuw proberen"), symbol: "arrow.clockwise", action: onRetry)
                        .accessibilityIdentifier("answer.retry")
                    if failure != .offline {
                        WideButton(title: L("Bekijk de komende dagen"), symbol: "arrow.right", kind: .ghost,
                                   action: onShowDays)
                    }
                }
                .padding(.top, 8)
            }
        }
    }

    private var moment: String {
        switch failure {
        case .silent(let since?):
            return L("Geen nieuw radarbeeld sinds \(Fmt.timeOrDay(since, now: Date()))")
        case .silent(nil): return L("Geen radarbeeld")
        case .offline:     return L("Geen internet")
        case .outsideNL:   return L("Buiten Nederland")
        }
    }

    private var title: String {
        switch failure {
        case .silent:    return L("De radar\nligt stil.")
        case .offline:   return L("Geen\nverbinding.")
        case .outsideNL: return L("Buiten\nbeeld.")
        }
    }

    private var explanation: String {
        switch failure {
        case .silent:
            return L("Het KNMI levert even geen beelden. We proberen het elke minuut opnieuw. De verwachting voor de komende dagen werkt nog wel.")
        case .offline:
            return L("Zonder internet kunnen we de radar niet ophalen. We proberen het elke minuut opnieuw.")
        case .outsideNL:
            return L("De radar dekt alleen Nederland. Schuif de kaart terug of kies een plek.")
        }
    }
}
