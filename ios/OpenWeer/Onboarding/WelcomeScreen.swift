import SwiftUI

struct WelcomeScreen: View {
    let onContinue: () -> Void

    var body: some View {
        OnboardingPage(title: L("welcome.title"), text: L("welcome.subtitle"), textHeight: 48) {
            VStack(alignment: .leading, spacing: 0) {
                Rule()
                GeometryReader { geo in
                    // On an iPad, large enough that the outlines still reach every edge.
                    let scale = max(2.05, geo.size.width / 470, geo.size.height / 440)
                    OutlineMap(cells: OutlineMap.sampleShower,
                               window: .init(center: CGPoint(x: 235.4, y: 220.4), scale: scale))
                }
                Rule()
                Mark(side: 36).padding(.leading, 20).padding(.top, 25).padding(.bottom, 16)
            }
        } actions: {
            WideButton(title: L("welcome.cta"), symbol: "arrow.right", action: onContinue)
                .accessibilityIdentifier("welcome.cta")
        }
    }
}
