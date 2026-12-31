import CoreLocation
import SwiftUI

/// The map with everything that floats on it: your pin, the moment, the player, and the credit.
struct MapPanel: View {
    @Environment(AppState.self) private var appState
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion

    let model: MainModel
    /// How much of the bottom the sheet covers.
    let covered: CGFloat
    /// nil where the drawer already holds the question.
    let onAsk: (() -> Void)?

    /// Room on the left, so the label right of the pin stays in the picture.
    private static let leading: CGFloat = 40
    private static let buttons: CGFloat = 80

    var body: some View {
        let showsRadar = model.failure == nil
        GeometryReader { geo in
            let bottom = min(covered + Self.buttons, geo.size.height * 0.8)
            RadarMapView(
                coordinate: appState.coordinate,
                placeName: appState.locationName,
                frames: showsRadar ? appState.playableFrames : [],
                frame: showsRadar ? appState.currentFrame : nil,
                basemap: BasemapStyle(colorScheme, language: AppLanguage.shared.current),
                tileBaseURL: APIClient.resolveBaseURL(),
                insets: UIEdgeInsets(top: 0, left: Self.leading, bottom: bottom, right: 0),
                animated: !reduceMotion,
                onUserCenterChanged: model.mapPanned
            )
            PlacePin(name: appState.locationName)
                .position(x: (geo.size.width + Self.leading) / 2, y: (geo.size.height - bottom) / 2)
                .allowsHitTesting(false)
        }
        .overlay(alignment: .bottom) {
            VStack(alignment: .leading, spacing: 10) {
                HStack(spacing: 8) {
                    PlayerControls(model: model)
                    Spacer(minLength: 0)
                    if let onAsk {
                        AskButton(action: onAsk)
                            .padding(.horizontal, 14)
                            .frame(minHeight: 48)
                            .inkBox()
                    }
                    Button { Task { await model.recenter() } } label: {
                        Image(systemName: "location.fill").copy(17).frame(width: 48).frame(maxHeight: .infinity)
                            .inkBox()
                    }
                    .accessibilityLabel(L("Mijn locatie"))
                    .accessibilityIdentifier("location.recenter")
                }
                .fixedSize(horizontal: false, vertical: true)
                .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                .padding(.horizontal, 20)
                MapCredit()
            }
            .buttonStyle(.plain)
            .foregroundStyle(Color.owInk)
            .padding(.bottom, covered)
        }
        .overlay(alignment: .topLeading) { MapMoment(failure: model.failure) }
        .clipped()
        .background(Color.owSea)
    }
}

/// "Vraag het": in the drawer on a phone, on the map where there is no drawer.
struct AskButton: View {
    let action: () -> Void

    var body: some View {
        Button(action: action) {
            HStack(spacing: 8) {
                Image(systemName: "text.bubble").copy(17)
                Text(L("Vraag het")).copy(14, .medium)
            }
            .frame(minHeight: 44)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityIdentifier("chat.open")
    }
}

/// Your place: a red cell with a paper edge, one step larger than a radar cell.
private struct PlacePin: View {
    let name: String

    var body: some View {
        Dot(color: .owNow, side: 16)
            .padding(2)
            .background(Color.owPaper)
            .overlay(alignment: .leading) {
                Text(name)
                    .copy(14, .medium)
                    .lineLimit(1)
                    .foregroundStyle(Color.owOnInk)
                    .padding(.horizontal, 9)
                    .frame(minHeight: 28)
                    .background(Color.owInk)
                    .fixedSize()
                    .dynamicTypeSize(...DynamicTypeSize.accessibility1)
                    .offset(x: 26)
            }
            .accessibilityHidden(true)
    }
}

/// Its own line: beside the buttons it is too wide for a phone. A credit is only
/// a credit when all of it is there, so on the narrowest phones it takes two.
private struct MapCredit: View {
    private static let weather = "© KNMI, DWD, Met Office,"
    private static let map = "OpenMapTiles, OpenStreetMap"

    var body: some View {
        ViewThatFits(in: .horizontal) {
            Text(verbatim: "\(Self.weather) \(Self.map)").fixedSize()
            Text(verbatim: "\(Self.weather)\n\(Self.map)").fixedSize()
        }
        .label(11)
        .foregroundStyle(Color.owMuted)
        .dynamicTypeSize(...DynamicTypeSize.large)
        .padding(.horizontal, 7)
        .frame(minHeight: 22)
        .background(Color.owPaper)
    }
}
