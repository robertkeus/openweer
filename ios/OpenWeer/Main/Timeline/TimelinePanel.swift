import SwiftUI

/// Play, the clock, how far ahead, and the chart.
struct TimelinePanel: View {
    @Environment(AppState.self) private var appState
    let model: MainModel

    var body: some View {
        @Bindable var state = appState
        let frames = model.failure == nil ? state.playableFrames : []
        let live = state.rain != nil && !frames.isEmpty
        VStack(spacing: 0) {
            HStack(alignment: .top, spacing: 14) {
                Button(action: model.togglePlay) {
                    Image(systemName: model.clock.isPlaying ? "pause.fill" : "play.fill")
                        .copy(18)
                        .foregroundStyle(live ? Color.owOnInk : Color.owMuted)
                        .frame(width: 44, height: 44)
                        .background(live ? Color.owInk : RainClass.color(0))
                }
                .disabled(!live)
                .accessibilityLabel(model.clock.isPlaying ? L("Pauze") : L("Afspelen"))
                VStack(alignment: .leading, spacing: 0) {
                    Text(clockText(live: live)).display(28).monospacedDigit()
                        .foregroundStyle(live ? Color.owInk : Color.owMuted)
                        .frame(minHeight: 28)
                    Text(kindText(live: live)).label().foregroundStyle(Color.owMuted)
                }
                .lineLimit(1)
                .minimumScaleFactor(0.6)
                .accessibilityElement(children: .combine)
                Spacer(minLength: 0)
                HorizonMenu(value: $state.forecastHorizon).disabled(!live)
            }
            .buttonStyle(.plain)
            .padding(.top, 16)
            .padding(.bottom, 16)
            TimelineChart(columns: live ? TimelineColumn.make(frames: frames, samples: state.rain?.samples ?? []) : [],
                          nowIndex: state.nowIndex,
                          selected: $state.selectedIndex,
                          onScrub: model.clock.stop)
                .disabled(!live)
        }
        .padding(.horizontal, 20)
        .padding(.bottom, 12)
        .fixedSize(horizontal: false, vertical: true)
        .background(Color.owPaper)
        .overlay(alignment: .top) { Rule() }
    }

    private func clockText(live: Bool) -> String {
        if live, let frame = appState.currentFrame { return Fmt.time(frame.ts) }
        if case .silent(let since?) = model.failure { return Fmt.time(since) }
        return model.failure == nil ? "00:00" : "--:--"
    }

    private func kindText(live: Bool) -> String {
        if live, let frame = appState.currentFrame { return frame.kind.name }
        switch model.failure {
        case .silent(.some): return L("Laatste beeld")
        case .some:          return L("Geen beeld")
        case nil:            return L("Radar laden")
        }
    }
}

/// "2 uur vooruit": the radar nowcast; longer horizons add the hourly model.
private struct HorizonMenu: View {
    @Binding var value: ForecastHorizon

    var body: some View {
        Menu {
            Picker(L("Uren vooruit"), selection: $value) {
                ForEach(ForecastHorizon.allCases) { Text(L("\($0.hours) uur vooruit")).tag($0) }
            }
        } label: {
            HStack(spacing: 6) {
                Text(L("\(value.hours) uur vooruit")).copy(14, .medium).lineLimit(1).minimumScaleFactor(0.7)
                Image(systemName: "chevron.down").copy(12)
            }
            .foregroundStyle(Color.owInk)
            .padding(.horizontal, 12)
            .frame(minWidth: 132, minHeight: 44)
            .inkBox()
        }
        .accessibilityLabel(L("Uren vooruit"))
        .accessibilityValue(L("\(value.hours) uur vooruit"))
        .accessibilityIdentifier("timeline.horizon")
    }
}
