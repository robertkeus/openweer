import CoreLocation

struct RainSample: Codable, Hashable, Sendable {
    let minutesAhead: Int
    let mmPerHour: Double
    let validAt: Date

    enum CodingKeys: String, CodingKey {
        case minutesAhead = "minutes_ahead"
        case mmPerHour = "mm_per_h"
        case validAt = "valid_at"
    }
}

struct RainResponse: Codable, Hashable, Sendable {
    let lat: Double
    let lon: Double
    let analysisAt: Date
    let samples: [RainSample]

    enum CodingKeys: String, CodingKey {
        case lat, lon, samples
        case analysisAt = "analysis_at"
    }

    var timeZone: TimeZone { CLLocationCoordinate2D(latitude: lat, longitude: lon).timeZone }

    /// Will any sample exceed `threshold` mm/h within the next `withinMinutes`?
    func willRain(withinMinutes: Int = 30, threshold: Double = 0.5) -> Bool {
        samples.contains {
            $0.minutesAhead > 0 &&
            $0.minutesAhead <= withinMinutes &&
            $0.mmPerHour >= threshold
        }
    }

    /// The newest sample that is not in the future: "now" on the radar's own clock.
    func anchor(_ date: Date) -> Date {
        samples.last { $0.validAt <= date }?.validAt ?? samples.first?.validAt ?? date
    }

    /// The next two hours, `start` included.
    func ahead(from start: Date) -> [RainSample] {
        let end = start.addingTimeInterval(2 * 3600)
        return samples.filter { $0.validAt >= start && $0.validAt <= end }
    }

    /// What the next two hours bring. `RainAnswer` puts it into words.
    enum Outlook: Equatable {
        case rainingNow
        case startsSoon(at: Date)
        case stopsSoon(at: Date)
        case dry
    }

    func outlook(now: Date = Date(),
                 withinMinutes: Int = 120,
                 threshold: Double = RainClass.thresholds[0]) -> Outlook {
        let nowSample = samples.min(by: {
            abs($0.validAt.timeIntervalSince(now)) < abs($1.validAt.timeIntervalSince(now))
        })
        let raining = (nowSample?.mmPerHour ?? 0) >= threshold

        let horizon = now.addingTimeInterval(TimeInterval(withinMinutes * 60))
        let upcoming = samples.filter { $0.validAt > now && $0.validAt <= horizon }

        if raining {
            if let stops = upcoming.first(where: { $0.mmPerHour < threshold }) {
                return .stopsSoon(at: stops.validAt)
            }
            return .rainingNow
        } else {
            if let starts = upcoming.first(where: { $0.mmPerHour >= threshold }) {
                return .startsSoon(at: starts.validAt)
            }
            return .dry
        }
    }
}
