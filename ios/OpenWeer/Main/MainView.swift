import SwiftUI

/// What can open on top of the radar.
enum MainRoute: Identifiable, Hashable {
    case search, favorites, settings, chat
    case day(DailyForecast)

    var id: Self { self }
}

/// Answer, map, timeline, and a drawer with the coming days. In that order,
/// because the answer comes first, the map proves it, the timeline checks it.
struct MainView: View {
    @Environment(AppState.self) private var appState
    @Environment(\.scenePhase) private var scenePhase
    @Environment(\.dynamicTypeSize) private var typeSize
    @Environment(\.horizontalSizeClass) private var widthClass
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @State private var model: MainModel
    @State private var stop: DaysStop = .peek
    @State private var route: MainRoute?

    init(appState: AppState) {
        _model = State(initialValue: MainModel(state: appState))
    }

    var body: some View {
        GeometryReader { geo in
            if widthClass == .regular {
                HStack(spacing: 0) {
                    radar(in: geo)
                    Color.owInk.frame(width: 1)
                    days.frame(width: 402)
                }
            } else {
                radar(in: geo).overlay(alignment: .bottom) {
                    DaysDrawer(stop: $stop, status: status, height: { $0.height(in: geo) }) { days }
                }
            }
        }
        .background(Color.owPaper.ignoresSafeArea())
        .sheet(item: $route, content: sheet)
        .task { await model.start() }
        .onChange(of: appState.forecastHorizon) { model.clock.stop() }
        .onChange(of: scenePhase) { old, new in
            if old != .active, new == .active { model.resume() }
        }
    }

    // MARK: Radar

    private func radar(in geo: GeometryProxy) -> some View {
        VStack(spacing: 0) {
            MainBar { route = $0 }
            Group {
                if typeSize.isAccessibilitySize || model.failure != nil && geo.size.height < 700 {
                    ScrollView { column(in: geo, mapHeight: 320) }
                } else {
                    column(in: geo, mapHeight: nil)
                }
            }
            .accessibilityHidden(stop == .full && widthClass != .regular)
        }
        .padding(.bottom, widthClass == .regular ? 0 : DaysStop.peekHeight)
    }

    private func column(in geo: GeometryProxy, mapHeight: CGFloat?) -> some View {
        VStack(spacing: 0) {
            AnswerBlock(failure: model.failure, onRetry: model.retry, onShowDays: showDays)
            Rule()
            GeometryReader { map in
                MapPanel(showsRadar: model.failure == nil,
                         covered: covered(map.frame(in: .global), in: geo),
                         onPan: model.mapPanned,
                         onAsk: { route = .chat },
                         onRecenter: { Task { await model.recenter() } })
            }
            .frame(height: mapHeight)
            .frame(minHeight: 100)
            TimelinePanel(model: model)
        }
    }

    /// The part of the map under the drawer, so the place stays in the visible part.
    private func covered(_ map: CGRect, in geo: GeometryProxy) -> CGFloat {
        guard widthClass != .regular, stop != .peek else { return 0 }
        let drawerTop = geo.frame(in: .global).maxY - stop.height(in: geo)
        return min(max(0, map.maxY - drawerTop), map.height)
    }

    // MARK: Days and sheets

    private var days: some View {
        DaysPanel(forecastFailed: model.forecastFailed, onRetry: model.retry) { route = .day($0) }
    }

    private func showDays() {
        withAnimation(reduceMotion ? nil : .snappy) { stop = .full }
    }

    /// What the drawer says when it covers the answer.
    private var status: String {
        appState.rain.flatMap { RainAnswer(rain: $0)?.status } ?? appState.locationName
    }

    private func sheet(_ route: MainRoute) -> some View {
        Group {
            switch route {
            case .search:
                SearchSheet(onPick: { model.switchTo($0, name: $1) },
                            onUseMyLocation: { Task { await model.recenter() } })
            case .favorites:    FavoritesListView()
            case .settings:     SettingsView()
            case .chat:         ChatSheet()
            case .day(let day): DayDetailSheet(day: day)
            }
        }
        .environment(appState)
        .preferredColorScheme(appState.theme.colorScheme)
    }
}

/// Where the days drawer can rest.
enum DaysStop: CaseIterable {
    case peek, half, full

    static let peekHeight: CGFloat = 44

    /// Height above the home indicator, for a screen whose safe area is `geo`.
    func height(in geo: GeometryProxy) -> CGFloat {
        switch self {
        case .peek: return Self.peekHeight
        case .half: return (geo.size.height * 0.55).rounded()
        case .full: return geo.size.height - 47 // its own rule lands on the one under the place name
        }
    }
}
