import SwiftUI

/// Mark, place, and the three ways out of the radar.
struct MainBar: View {
    @Environment(AppState.self) private var appState
    let open: (MainRoute) -> Void

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 14) {
                Mark(side: 22)
                Text(appState.locationName)
                    .display(20)
                    .lineLimit(1)
                    .minimumScaleFactor(0.7)
                    .accessibilityAddTraits(.isHeader)
                    .onTapGesture { open(.search) }
                Spacer(minLength: 0)
                HStack(spacing: 2) {
                    button("magnifyingglass", L("Zoek een plaats"), "location.search.open", .search)
                    button("star.fill", L("Favorieten"), "favorites.open", .favorites)
                    button("gearshape", L("Instellingen"), "settings.open", .settings)
                }
                .padding(.trailing, -11)
                .dynamicTypeSize(...DynamicTypeSize.accessibility1)
            }
            .foregroundStyle(Color.owInk)
            .padding(.horizontal, 20)
            .frame(minHeight: 47)
            Rule()
        }
        .background(Color.owPaper)
    }

    private func button(_ symbol: String, _ label: String, _ identifier: String, _ route: MainRoute) -> some View {
        Button { open(route) } label: {
            Image(systemName: symbol).copy(19).frame(width: 44, height: 44).contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .accessibilityLabel(label)
        .accessibilityIdentifier(identifier)
    }
}
