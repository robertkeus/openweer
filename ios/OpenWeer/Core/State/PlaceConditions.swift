import CoreLocation
import Foundation

/// Rain and temperature for places in lists, so every row carries its answer.
/// Rows ask for themselves when they appear; answers are kept for five minutes.
@MainActor
@Observable
final class PlaceConditions {
    static let shared = PlaceConditions()

    struct Entry {
        var rain: RainResponse?
        var temperature: Double?
        var loadedAt: Date
    }

    private var entries: [String: Entry] = [:]
    private static let freshness: TimeInterval = 5 * 60

    /// nil while loading; an entry without rain means the radar has no answer.
    subscript(place: CLLocationCoordinate2D) -> Entry? { entries[Self.key(place)] }

    func load(_ place: CLLocationCoordinate2D, temperature: Bool) async {
        if let known = self[place], Date().timeIntervalSince(known.loadedAt) < Self.freshness,
           !temperature || known.temperature != nil { return }
        async let rain = try? APIClient.shared.rain(at: place)
        async let weather = temperature ? (try? APIClient.shared.weather(at: place)) : nil
        let entry = await Entry(rain: rain, temperature: weather?.current.temperatureC, loadedAt: Date())
        if !Task.isCancelled { entries[Self.key(place)] = entry }
    }

    private static func key(_ c: CLLocationCoordinate2D) -> String {
        String(format: "%.2f,%.2f", c.latitude, c.longitude)
    }
}
