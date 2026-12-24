import SwiftUI

struct RootView: View {
    @AppStorage("hasOnboarded") private var hasOnboarded = false
    @Environment(AppState.self) private var appState

    var body: some View {
        if hasOnboarded {
            MainView(appState: appState)
        } else {
            OnboardingFlow(onComplete: {
                hasOnboarded = true
            })
        }
    }
}
