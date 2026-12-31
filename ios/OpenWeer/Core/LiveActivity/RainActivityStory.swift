import Foundation

/// The words of the Live Activity. While the app sleeps nobody updates them, so
/// they only use clock times: a countdown would freeze, "Regen tot 15:30" holds.
/// The system draws them once more at `staleAt`, when the shower should be over.
struct RainActivityStory {
    let values: [Double]
    private let zone: TimeZone
    private let now: Date
    private let analysisAt: Date
    private let showers: [Shower]
    private let coveredUntil: Date

    private struct Shower {
        let start: Date
        /// `nil` when it still rains at the end of the forecast.
        let stop: Date?
    }

    init(_ state: RainActivityAttributes.ContentState, in zone: TimeZone, now: Date = Date()) {
        self.zone = zone
        self.now = now
        self.values = state.intensities
        self.analysisAt = state.analysisAt
        let start = Self.firstSample(of: state)
        self.showers = Self.showers(in: state, from: start)
        self.coveredUntil = start.addingTimeInterval(Double(max(state.intensities.count - 1, 0)) * Self.step)
    }

    /// For the system's own redraw at `staleAt`, which may come a moment early.
    init(_ state: RainActivityAttributes.ContentState, in zone: TimeZone, isStale: Bool, at now: Date = Date()) {
        self.init(state, in: zone, now: isStale ? now.addingTimeInterval(60) : now)
    }

    /// When the words stop being true: the end of the shower, or of the forecast.
    var staleAt: Date {
        showers.first { ($0.stop ?? .distantFuture) > now }?.stop ?? coveredUntil
    }

    /// When the last shower it knows of is over.
    var lastsUntil: Date { showers.last?.stop ?? coveredUntil }

    /// "Regen om 14:45", "Regen tot 15:30", and "Droog vanaf 15:30" once that has passed.
    var headline: String {
        switch phase {
        case .before(let shower): return L("Regen om \(clock(shower.start))")
        case .during(let shower): return shower.stop.map { L("Regen tot \(clock($0))") } ?? L("Het blijft regenen")
        case .over(let since):    return since.map { L("Droog vanaf \(clock($0))") } ?? L("Droog")
        case .outdated:           return L("Radar verouderd")
        }
    }

    /// Fits next to the camera, and still says which time it is: "om 14:45", "tot 15:30".
    var short: String {
        switch phase {
        case .before(let shower): return L("om \(clock(shower.start))")
        case .during(let shower): return shower.stop.map { L("tot \(clock($0))") } ?? L("Regen")
        case .over:               return L("Droog")
        case .outdated:           return L("Verouderd")
        }
    }

    /// "Zware bui om 14:45"
    var shower: String {
        switch phase {
        case .before(let shower): return L("\(kind(of: shower)) om \(clock(shower.start))")
        case .during(let shower): return kind(of: shower)
        case .over, .outdated:    return radar
        }
    }

    /// "Droog vanaf 15:30"
    var end: String {
        switch phase {
        case .before(let shower), .during(let shower):
            return shower.stop.map { L("Droog vanaf \(clock($0))") } ?? L("Zeker tot \(clock(coveredUntil))")
        case .over, .outdated: return ""
        }
    }

    /// The one line under the headline where there is no room for two, as on Apple Watch.
    var detail: String {
        if case .before = phase { return end }
        return shower
    }

    /// "Radar 14:20"
    var radar: String { L("Radar \(clock(analysisAt))") }

    // MARK: Private

    private func clock(_ date: Date) -> String { Fmt.time(date, in: zone) }

    private enum Phase {
        case before(Shower), during(Shower), over(since: Date?), outdated
    }

    private static let step: TimeInterval = 5 * 60

    private var phase: Phase {
        if let next = showers.first(where: { ($0.stop ?? .distantFuture) > now }) {
            if next.start > now { return .before(next) }
            return next.stop == nil && now >= coveredUntil ? .outdated : .during(next)
        }
        return .over(since: showers.last?.stop)
    }

    private func kind(of shower: Shower) -> String {
        let origin = coveredUntil.addingTimeInterval(-Double(max(values.count - 1, 0)) * Self.step)
        let wet = values.enumerated().filter { index, _ in
            let at = origin.addingTimeInterval(Double(index) * Self.step)
            return at >= shower.start && at < (shower.stop ?? .distantFuture)
        }
        return RainClass.shower(mmPerHour: wet.map(\.element).max() ?? 0)
    }

    private static func isWet(_ value: Double) -> Bool { value >= RainClass.thresholds[0] }

    /// The samples carry no times of their own; the first wet one is at `startsAt`.
    private static func firstSample(of state: RainActivityAttributes.ContentState) -> Date {
        guard let startsAt = state.startsAt, let index = state.intensities.firstIndex(where: isWet) else {
            return state.analysisAt
        }
        return startsAt.addingTimeInterval(-Double(index) * step)
    }

    private static func showers(in state: RainActivityAttributes.ContentState, from first: Date) -> [Shower] {
        var found: [Shower] = []
        var start: Date?
        for (index, value) in state.intensities.enumerated() {
            let at = first.addingTimeInterval(Double(index) * step)
            if isWet(value) {
                start = start ?? at
            } else if let began = start {
                found.append(Shower(start: began, stop: at))
                start = nil
            }
        }
        if let start { found.append(Shower(start: start, stop: nil)) }
        return found
    }
}
