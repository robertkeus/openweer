import Foundation
import WidgetKit

/// Single payload type used by every OpenWeer widget kind. Individual widgets
/// look at only the slices they need; the rest stay `nil`.
struct WidgetEntry: TimelineEntry {
    let date: Date
    let location: SharedLocation
    let weather: WeatherResponse?
    let rain: RainResponse?
    let forecast: ForecastResponse?
    /// Radar cells for the RainMap widget.
    let radar: RadarSnapshot?
    /// Set when the entry came from the offline cache instead of a fresh
    /// network call. Widgets can dim or mark the timestamp.
    let isStale: Bool
}

extension WidgetEntry {
    /// The answer at the moment this entry is shown; nil without usable radar.
    var answer: RainAnswer? { rain.flatMap { RainAnswer(rain: $0, at: date) } }

    /// The clock of the place the widget is about.
    var timeZone: TimeZone { location.coordinate.timeZone }

    /// Nothing loaded yet, as opposed to loaded without an answer.
    var isLoading: Bool { weather == nil && rain == nil && forecast == nil && !isStale }

    static func placeholder(now: Date = Date()) -> WidgetEntry {
        WidgetEntry(date: now,
                    location: .amsterdamFallback,
                    weather: nil,
                    rain: nil,
                    forecast: nil,
                    radar: nil,
                    isStale: false)
    }
}
