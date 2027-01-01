import SwiftUI

/// Notifications, appearance, about and legal: four short groups.
struct SettingsView: View {
    @Environment(\.dismiss) private var dismiss
    @Environment(AppState.self) private var appState
    @State private var showingFavorites = false
    @State private var showingAbout = false
    @State private var link: WebLink?
    @State private var showDeniedAlert = false
    @State private var pushBusy = false

    var body: some View {
        VStack(spacing: 0) {
            SheetHeader(title: L("settings.title"), action: L("settings.done")) { dismiss() }
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    notifications
                    appearance
                    about
                    legal
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 24)
            }
        }
        .buttonStyle(.plain)
        .foregroundStyle(Color.owInk)
        .squareSheet()
        .sheet(isPresented: $showingFavorites) { FavoritesListView() }
        .sheet(isPresented: $showingAbout) { AboutBuildView() }
        .sheet(item: $link) { SafariView(url: $0.url).ignoresSafeArea() }
        .alert(L("settings.push.alert_denied_title"), isPresented: $showDeniedAlert) {
            Button(L("settings.push.alert_open_settings")) {
                if let url = URL(string: UIApplication.openSettingsURLString) { UIApplication.shared.open(url) }
            }
            Button(L("settings.push.cancel"), role: .cancel) {}
        } message: {
            Text(L("settings.push.alert_denied_body \(appName)"))
        }
    }

    // MARK: Groups

    private var notifications: some View {
        group(L("settings.section.notifications"), first: true) {
            Toggle(isOn: push) { Text(L("settings.push.toggle")).copy(16) }
                .toggleStyle(SquareToggleStyle())
                .frame(minHeight: 55)
                .disabled(pushBusy)
                .accessibilityIdentifier("settings.push.toggle")
            if appState.pushEnabled && FavoritesStore.shared.favorites.isEmpty {
                Text(L("settings.push.hint_no_favorites"))
                    .copy(14)
                    .foregroundStyle(Color.owMuted)
                    .padding(.bottom, 14)
            }
            Rule.hairline
            Button { showingFavorites = true } label: {
                row(L("settings.favorites"), value: "\(FavoritesStore.shared.favorites.count)", symbol: "chevron.right")
            }
            .accessibilityIdentifier("settings.favorites")
        }
    }

    private var appearance: some View {
        @Bindable var state = appState
        return group(L("settings.section.appearance")) {
            Menu {
                Picker(L("settings.appearance.theme"), selection: $state.theme) {
                    ForEach(ThemePreference.allCases) { Text($0.name).tag($0) }
                }
            } label: {
                row(L("settings.appearance.theme"), value: appState.theme.name)
            }
            .accessibilityIdentifier("settings.theme")
            Rule.hairline
            Menu {
                Picker(L("settings.appearance.language"), selection: $state.language) {
                    ForEach(LanguagePreference.allCases) { Text($0.name).tag($0) }
                }
            } label: {
                row(L("settings.appearance.language"), value: appState.language.name)
            }
            .accessibilityIdentifier("settings.language")
        }
    }

    private var about: some View {
        group(L("settings.section.about \(appName)")) {
            Button { showingAbout = true } label: { row(L("settings.about.how_built"), symbol: "chevron.right") }
            Rule.hairline
            Button { link = WebLink("https://www.linkedin.com/in/robertkeus/") } label: {
                row(L("settings.about.author"), note: L("settings.about.author_subtitle"), symbol: "arrow.up.right")
            }
            Rule.hairline
            row(L("settings.about.version"), value: Self.version).accessibilityElement(children: .combine)
        }
    }

    private var legal: some View {
        group(L("settings.section.legal")) {
            Button { link = WebLink("\(AppLanguage.shared.current.website)/privacy") } label: {
                row(L("settings.legal.privacy"), symbol: "arrow.up.right")
            }
            Rule.hairline
            Button { link = WebLink("\(AppLanguage.shared.current.website)/terms") } label: {
                row(L("settings.legal.terms"), symbol: "arrow.up.right")
            }
        }
    }

    // MARK: Pieces

    private func group(_ title: String, first: Bool = false, @ViewBuilder rows: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            if !first { Rule() }
            Text(title).label().frame(minHeight: 36).accessibilityAddTraits(.isHeader)
            Rule.hairline
            rows()
        }
    }

    private func row(_ title: String, note: String? = nil, value: String? = nil, symbol: String? = nil) -> some View {
        HStack(spacing: 8) {
            VStack(alignment: .leading, spacing: 0) {
                Text(title).copy(16)
                if let note { Text(note).copy(14).foregroundStyle(Color.owMuted) }
            }
            Spacer(minLength: 8)
            if let value { Text(value).copy(16, .medium).monospacedDigit() }
            if let symbol { Image(systemName: symbol).copy(14).foregroundStyle(Color.owMuted) }
        }
        .foregroundStyle(Color.owInk)
        .padding(.vertical, 8)
        .frame(minHeight: note == nil ? 55 : 63)
        .contentShape(Rectangle())
    }

    private static var version: String {
        let info = Bundle.main.infoDictionary
        return "\(info?["CFBundleShortVersionString"] as? String ?? "–") (\(info?["CFBundleVersion"] as? String ?? "–"))"
    }

    /// Turning push on asks the system and may be refused; turning it off also
    /// tells the backend to stop sending to this device.
    private var push: Binding<Bool> {
        Binding(
            get: { appState.pushEnabled },
            set: { on in
                guard on else {
                    appState.pushEnabled = false
                    Task { await PushService.shared.unsubscribe() }
                    return
                }
                pushBusy = true
                Task {
                    let result = await PushService.shared.enableFromSettings()
                    appState.pushEnabled = result == .enabled
                    showDeniedAlert = result == .needsSystemSettings
                    pushBusy = false
                }
            }
        )
    }
}

/// Identifiable wrapper so `.sheet(item:)` can be driven by an address.
private struct WebLink: Identifiable {
    let url: URL
    var id: URL { url }

    init?(_ address: String) {
        guard let url = URL(string: address) else { return nil }
        self.url = url
    }
}

private extension ThemePreference {
    var name: String {
        switch self {
        case .system: return L("settings.theme.system")
        case .light:  return L("settings.theme.light")
        case .dark:   return L("settings.theme.dark")
        }
    }
}

private extension LanguagePreference {
    var name: String { self == .nl ? L("settings.language.dutch") : L("settings.language.english") }
}
