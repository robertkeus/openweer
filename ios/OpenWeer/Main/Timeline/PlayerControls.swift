import SwiftUI

/// Play, and how many hours to play: one control in two cells, on the map it plays.
struct PlayerControls: View {
    @Environment(AppState.self) private var appState
    let model: MainModel

    var body: some View {
        @Bindable var state = appState
        let live = model.failure == nil && state.rain != nil && !state.playableFrames.isEmpty
        HStack(spacing: 0) {
            Button(action: model.togglePlay) {
                Image(systemName: model.clock.isPlaying ? "pause.fill" : "play.fill")
                    .copy(18)
                    .foregroundStyle(live ? Color.owOnInk : Color.owMuted)
                    .frame(width: 48)
                    .frame(minHeight: 48, maxHeight: .infinity)
                    .background(live ? Color.owInk : RainClass.color(0))
            }
            .accessibilityLabel(model.clock.isPlaying ? L("Pauze") : L("Afspelen"))
            HorizonMenu(value: $state.forecastHorizon, color: live ? .owInk : .owMuted)
        }
        .fixedSize()
        .background(Color.owPaper)
        .overlay { Rectangle().strokeBorder(live ? Color.owInk : RainClass.color(0), lineWidth: 1).allowsHitTesting(false) }
        .disabled(!live)
    }
}

/// "2 uur": the radar nowcast; longer horizons add the hourly model.
private struct HorizonMenu: View {
    @Binding var value: ForecastHorizon
    let color: Color

    var body: some View {
        Menu {
            Picker(L("Uren vooruit"), selection: $value) {
                ForEach(ForecastHorizon.allCases) { Text(L("\($0.hours) uur vooruit")).tag($0) }
            }
        } label: {
            HStack(spacing: 6) {
                Text(L("\(value.hours) uur")).copy(14, .medium)
                Image(systemName: "chevron.down").copy(12)
            }
            .foregroundStyle(color)
            .padding(.leading, 14)
            .padding(.trailing, 12)
            .frame(minHeight: 48)
            .contentShape(Rectangle())
        }
        .accessibilityLabel(L("Uren vooruit"))
        .accessibilityValue(L("\(value.hours) uur vooruit"))
        .accessibilityIdentifier("timeline.horizon")
    }
}
