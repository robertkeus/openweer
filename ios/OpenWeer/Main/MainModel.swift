import CoreLocation
import Foundation

/// Why there is no answer to show.
enum LoadFailure: Equatable {
    case silent(since: Date?)
    case offline
    case outsideRadar

    init(_ error: any Error, since: Date?) {
        switch error {
        case is URLError:                self = .offline
        case APIError.outOfBounds:       self = .outsideRadar
        default:                         self = .silent(since: since)
        }
    }
}

/// Loads the weather for the active place and plays the timeline.
@MainActor
@Observable
final class MainModel {
    private(set) var failure: LoadFailure?
    private(set) var forecastFailed = false
    let clock = FrameClock()

    @ObservationIgnored private let state: AppState
    @ObservationIgnored private let location = LocationService.shared
    @ObservationIgnored private var panTask: Task<Void, Never>?
    @ObservationIgnored private var loadTask: Task<Void, Never>?
    @ObservationIgnored private var loadedAt = Date.distantPast
    /// Radar comes every five minutes; after a failure we try every minute.
    private static let refreshInterval: TimeInterval = 5 * 60

    init(state: AppState) { self.state = state }

    // MARK: Lifecycle

    func start() async {
        await loadFrames()
        await useKnownLocation()
        state.mirrorLocationToAppGroup()
        startLoad()
        while !Task.isCancelled {
            try? await Task.sleep(for: .seconds(60))
            guard !Task.isCancelled else { return }
            let due = failure != nil || Date().timeIntervalSince(loadedAt) >= Self.refreshInterval
            if due, !clock.isPlaying { retry() }
        }
    }

    /// Back from the background: never return to a stale cursor.
    func resume() {
        clock.stop()
        state.cursorFrameId = nil
        retry()
    }

    func retry() {
        startLoad(refreshingFrames: true)
    }

    // MARK: Timeline

    func togglePlay() {
        guard !clock.isPlaying else { return clock.stop() }
        let count = state.playableFrames.count
        clock.start(framesCount: count) { [state] in
            state.selectedIndex = (state.selectedIndex + 1) % max(count, 1)
        }
    }

    // MARK: Place

    /// Jump to an explicit place: search result, preset, favourite.
    func switchTo(_ coordinate: CLLocationCoordinate2D, name: String) {
        panTask?.cancel()
        state.coordinate = coordinate
        state.locationName = name
        state.clearWeather()
        state.isNamingPlace = false
        startLoad()
    }

    /// The map came to rest somewhere else: that is now the place. Debounced,
    /// so one long gesture is one request.
    func mapPanned(to coordinate: CLLocationCoordinate2D) {
        panTask?.cancel()
        panTask = Task {
            try? await Task.sleep(for: .milliseconds(350))
            if Task.isCancelled { return }
            state.coordinate = coordinate
            state.locationName = L("Locatie zoeken")
            state.clearWeather()
            state.isNamingPlace = true
            startLoad()
            let name = await location.resolvePlaceName(for: coordinate)
            if Task.isCancelled { return }
            state.locationName = name ?? String(format: "%.2f, %.2f", coordinate.latitude, coordinate.longitude)
            state.isNamingPlace = false
        }
    }

    /// Asks for permission if needed; falls back to Amsterdam without a fix.
    func recenter() async {
        panTask?.cancel()
        if location.authorizationStatus == .notDetermined { location.requestPermission() }
        if let here = await location.resolveCurrentLocation() {
            switchTo(here, name: location.lastPlaceName ?? L("Mijn locatie"))
        } else {
            let amsterdam = KnownLocations.all[0]
            switchTo(amsterdam.coordinate, name: amsterdam.name)
        }
    }

    private func useKnownLocation() async {
        guard [.authorizedWhenInUse, .authorizedAlways].contains(location.authorizationStatus),
              let here = await location.resolveCurrentLocation() else { return }
        state.coordinate = here
        state.locationName = location.lastPlaceName ?? L("Mijn locatie")
    }

    // MARK: Loading

    /// Every endpoint commits its own slice as soon as it lands, so the answer
    /// does not wait for the slowest call.
    private func startLoad(refreshingFrames: Bool = false) {
        loadTask?.cancel()
        loadTask = Task {
            if refreshingFrames { await loadFrames() }
            let place = state.coordinate
            async let rain: Void = loadRain(place)
            async let weather: Void = loadWeather(place)
            async let forecast: Void = loadForecast(place)
            _ = await (rain, weather, forecast)
        }
    }

    private func loadFrames() async {
        guard let response = try? await APIClient.shared.frames() else { return }
        state.frames = response.frames
    }

    private func loadRain(_ place: CLLocationCoordinate2D) async {
        do {
            let rain = try await APIClient.shared.rain(at: place)
            if Task.isCancelled { return }
            loadedAt = Date()
            let since = PlayableFrames.staleSince(state.frames)
            let answers = Date().timeIntervalSince(rain.samples.last?.validAt ?? .distantPast) < 0
            if since != nil || state.frames.isEmpty || !answers {
                state.rain = nil
                failure = .silent(since: since)
            } else {
                state.rain = rain
                failure = nil
            }
        } catch {
            if Task.isCancelled || Self.isCancellation(error) { return }
            // Keep an answer that still holds; say so only when there is none.
            if let rain = state.rain, rain.ahead(from: Date()).count > 6 { return }
            state.rain = nil
            failure = LoadFailure(error, since: PlayableFrames.staleSince(state.frames))
        }
    }

    private func loadWeather(_ place: CLLocationCoordinate2D) async {
        guard let weather = try? await APIClient.shared.weather(at: place), !Task.isCancelled else { return }
        state.weather = weather
    }

    private func loadForecast(_ place: CLLocationCoordinate2D) async {
        do {
            let forecast = try await APIClient.shared.forecast(at: place)
            if Task.isCancelled { return }
            state.forecast = forecast
            forecastFailed = false
        } catch {
            if Task.isCancelled || Self.isCancellation(error) { return }
            forecastFailed = true
        }
    }

    /// `loadTask?.cancel()` surfaces as either of these; neither is a failure.
    private static func isCancellation(_ error: any Error) -> Bool {
        error is CancellationError || (error as? URLError)?.code == .cancelled
    }
}
