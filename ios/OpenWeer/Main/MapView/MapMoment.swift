import SwiftUI

/// Hangs from the top left corner of the map: the moment the picture shows, and where it comes from.
struct MapMoment: View {
    @Environment(AppState.self) private var appState
    let failure: LoadFailure?

    var body: some View {
        let live = failure == nil && appState.rain != nil
        let atNow = !live || appState.selectedIndex == appState.nowIndex
        HStack(spacing: 10) {
            Dot(color: atNow ? .owNow : .owInk, side: 10)
            Text(words(atNow: atNow)).label().foregroundStyle(Color.owInk)
            if live, let frame = appState.currentFrame {
                Text(frame.kind.name).label().foregroundStyle(Color.owMuted)
            }
        }
        .lineLimit(1)
        .minimumScaleFactor(0.6)
        .padding(.leading, 20)
        .padding(.trailing, 10)
        .frame(minHeight: 28)
        .background(Color.owPaper)
        .dynamicTypeSize(...DynamicTypeSize.accessibility1)
        .accessibilityElement(children: .combine)
    }

    private func words(atNow: Bool) -> String {
        if let failure { return failure.moment(in: appState.coordinate.timeZone) }
        guard let answer = appState.rain.flatMap({ RainAnswer(rain: $0) }) else { return L("Radar laden") }
        return answer.moment(at: atNow ? answer.now : appState.currentFrame?.ts ?? answer.now)
    }
}

private extension LoadFailure {
    func moment(in zone: TimeZone) -> String {
        switch self {
        case .silent(let since?):
            return L("Geen nieuw radarbeeld sinds \(Fmt.timeOrDay(since, now: Date(), in: zone))")
        case .silent(nil): return L("Geen radarbeeld")
        case .offline:     return L("Geen internet")
        case .outsideRadar:   return L("Buiten bereik")
        }
    }
}
