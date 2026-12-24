import CoreLocation
import SwiftUI

struct LocationPermissionScreen: View {
    let onContinue: () -> Void
    @Environment(AppState.self) private var appState
    @State private var locationService = LocationService.shared

    var body: some View {
        OnboardingPage(title: L("location.title"), text: L("location.body")) {
            ClosingIn()
        } actions: {
            WideButton(title: L("location.allow"), symbol: "arrow.right") {
                locationService.requestPermission()
                Task {
                    if let coord = await locationService.resolveCurrentLocation() {
                        appState.coordinate = coord
                        appState.locationName = locationService.lastPlaceName ?? L("Mijn locatie")
                    }
                    onContinue()
                }
            }
            .accessibilityIdentifier("location.allow")
            WideButton(title: L("location.skip"), kind: .ghost, action: onContinue)
                .accessibilityIdentifier("location.skip")
        }
    }
}

/// Rain cells closing in on one red cell: you.
private struct ClosingIn: View {
    private static let you = 9
    private static let cells = [
        [5, 5, 4, 3, 2, 1],
        [5, 6, 5, 4, 3, 1],
        [4, 5, 4, 3, 1],
        [3, 4, 3, you],
        [2, 3, 1],
        [1, 1]
    ]

    var body: some View {
        Canvas { context, size in
            let pitch = min(size.width / 6.93, size.height / 6)
            for (y, row) in Self.cells.enumerated() {
                for (x, level) in row.enumerated() {
                    let cell = CGRect(x: CGFloat(x) * pitch, y: CGFloat(y) * pitch, width: pitch - 3, height: pitch - 3)
                    context.fill(Path(cell), with: .color(level == Self.you ? .owNow : RainClass.color(level)))
                }
            }
        }
        .accessibilityHidden(true)
    }
}
