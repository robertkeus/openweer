import Foundation
import CoreLocation
import SwiftUI
import WidgetKit

enum ThemePreference: String, CaseIterable, Identifiable {
    case system, light, dark
    var id: String { rawValue }

    var colorScheme: SwiftUI.ColorScheme? {
        switch self {
        case .system: return nil
        case .light:  return .light
        case .dark:   return .dark
        }
    }
}

@Observable
final class AppState {
    var theme: ThemePreference {
        didSet { UserDefaults.standard.set(theme.rawValue, forKey: "theme") }
    }
    /// Lives in `AppLanguage`, so text outside the view tree and the widgets follow it too.
    var language: LanguagePreference {
        get { AppLanguage.shared.current }
        set {
            AppLanguage.shared.current = newValue
            UserDefaults.standard.set(newValue.rawValue, forKey: AppLanguage.storageKey)
            AppGroup.userDefaults.set(newValue.rawValue, forKey: AppLanguage.storageKey)
            WidgetCenter.shared.reloadAllTimelines()
        }
    }
    /// User-facing toggle for rain push notifications. Mirrors but is
    /// independent of the iOS system permission — turning this off triggers
    /// `PushService.unsubscribe()` so the backend stops pushing for this
    /// device, even while the system permission stays granted.
    var pushEnabled: Bool {
        didSet { UserDefaults.standard.set(pushEnabled, forKey: "pushEnabled") }
    }

    var coordinate: CLLocationCoordinate2D {
        didSet {
            mirrorLocationToAppGroup()
            // Hourly is keyed to the current coordinate; drop it so the
            // day-detail sheet refetches when the user moves the map.
            hourlyForecast = nil
            hourlyForecastLoadedAt = nil
        }
    }
    var locationName: String {
        didSet { mirrorLocationToAppGroup() }
    }

    /// True while the map has moved and its new place has no name yet. A Live
    /// Activity keeps its name for life, so it waits.
    var isNamingPlace = false {
        didSet { if oldValue, !isNamingPlace { onRainUpdated() } }
    }

    var frames: [Frame] = []
    /// The frame under the timeline cursor; nil follows now.
    var cursorFrameId: String?
    var forecastHorizon: ForecastHorizon {
        didSet { UserDefaults.standard.set(forecastHorizon.rawValue, forKey: "forecastHorizon") }
    }

    /// Frames on the timeline for the chosen horizon.
    var playableFrames: [Frame] { PlayableFrames.filter(frames, horizon: forecastHorizon) }

    var nowIndex: Int { PlayableFrames.currentIndex(in: playableFrames) }

    /// The cursor as an index into `playableFrames`. A frame that is no longer there means now.
    var selectedIndex: Int {
        get {
            guard let cursorFrameId else { return nowIndex }
            return playableFrames.firstIndex { $0.id == cursorFrameId } ?? nowIndex
        }
        set {
            let frames = playableFrames
            cursorFrameId = newValue == nowIndex || !frames.indices.contains(newValue) ? nil : frames[newValue].id
        }
    }

    var currentFrame: Frame? {
        let frames = playableFrames
        return frames.isEmpty ? nil : frames[selectedIndex]
    }

    var rain: RainResponse? {
        didSet {
            guard rain != nil else { return }
            cacheSnapshot(.rain)
            onRainUpdated()
            WidgetCenter.shared.reloadTimelines(ofKind: "nl.openweer.widget.rain")
        }
    }
    var weather: WeatherResponse? {
        didSet {
            guard weather != nil else { return }
            cacheSnapshot(.current)
            WidgetCenter.shared.reloadTimelines(ofKind: "nl.openweer.widget.current")
        }
    }
    var forecast: ForecastResponse? {
        didSet {
            guard forecast != nil else { return }
            cacheSnapshot(.forecast)
            WidgetCenter.shared.reloadTimelines(ofKind: "nl.openweer.widget.forecast")
        }
    }
    /// Per-hour forecast fetched lazily on first day-detail tap. Invalidated
    /// when the user changes location; no widget consumes this data, so no
    /// snapshot/timeline reload here.
    var hourlyForecast: HourlyForecastResponse?
    var hourlyForecastLoadedAt: Date?

    init() {
        let storedTheme = UserDefaults.standard.string(forKey: "theme").flatMap(ThemePreference.init(rawValue:))
        self.theme = storedTheme ?? .system

        // Versions before 2.0 kept the language in the app's own defaults only.
        if let stored = UserDefaults.standard.string(forKey: AppLanguage.storageKey)
            .flatMap(LanguagePreference.init(rawValue:)) {
            AppLanguage.shared.current = stored
            AppGroup.userDefaults.set(stored.rawValue, forKey: AppLanguage.storageKey)
        }

        let storedHorizon = ForecastHorizon(rawValue: UserDefaults.standard.integer(forKey: "forecastHorizon"))
        self.forecastHorizon = storedHorizon ?? .default

        // Default to true on first launch — the onboarding flow asks for
        // permission explicitly; if the user denied there, the system
        // permission gate keeps pushes off anyway.
        if UserDefaults.standard.object(forKey: "pushEnabled") == nil {
            self.pushEnabled = true
        } else {
            self.pushEnabled = UserDefaults.standard.bool(forKey: "pushEnabled")
        }

        let amsterdam = KnownLocations.all.first { $0.slug == "amsterdam" }!
        self.coordinate = amsterdam.coordinate
        self.locationName = amsterdam.name

        // Seed the app-group bridge so widgets have a coord on first launch
        // even before LocationService resolves. Only then: iOS also starts the
        // app in the background, and that must not move the widgets to Amsterdam.
        if SharedLocation.load() == nil { mirrorLocationToAppGroup() }
    }

    /// The place on screen is also the place of the widgets and the Live Activity.
    func mirrorLocationToAppGroup() {
        SharedLocation.save(coordinate: coordinate, name: locationName)
    }

    /// Writes the latest slice into the shared snapshot for the matching
    /// widget kind. The current-conditions widget pulls both weather + rain,
    /// so we keep its weather snapshot's rain field in sync too.
    private func cacheSnapshot(_ kind: SharedSnapshot.Kind) {
        let location = SharedLocation.load() ?? .amsterdamFallback
        let snap = SharedSnapshot(
            location: location,
            weather: kind == .current ? weather : nil,
            rain: (kind == .rain || kind == .current) ? rain : nil,
            forecast: kind == .forecast ? forecast : nil,
            cachedAt: Date()
        )
        SharedSnapshot.save(snap, as: kind)
    }

    /// Forget the weather of the previous place: an answer must never be about somewhere else.
    func clearWeather() {
        rain = nil
        weather = nil
        forecast = nil
    }

    private func onRainUpdated() {
        guard let rain, !isNamingPlace else { return }
        Task { @MainActor in
            await RainLiveActivityController.shared.ensure(
                rain: rain,
                location: locationName
            )
        }
    }
}
