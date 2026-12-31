import SwiftUI

/// The chart under the map. Its player floats on the map: see `PlayerControls`.
struct TimelinePanel: View {
    @Environment(AppState.self) private var appState
    let model: MainModel

    var body: some View {
        @Bindable var state = appState
        let frames = model.failure == nil ? state.playableFrames : []
        let live = state.rain != nil && !frames.isEmpty
        TimelineChart(columns: live ? TimelineColumn.make(frames: frames, samples: state.rain?.samples ?? []) : [],
                      nowIndex: state.nowIndex,
                      zone: state.coordinate.timeZone,
                      selected: $state.selectedIndex,
                      onScrub: model.clock.stop)
            .disabled(!live)
            .padding(.horizontal, 20)
            .padding(.top, 13)
            .padding(.bottom, 7)
            .background(Color.owPaper)
            .overlay(alignment: .top) { Rule() }
    }
}
