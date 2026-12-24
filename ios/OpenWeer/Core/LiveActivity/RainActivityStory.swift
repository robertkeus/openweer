import Foundation

/// The words of the Live Activity. A countdown is only shown while it is
/// fresh; after that the clock time takes over, because that stays true.
struct RainActivityStory {
    /// When these words were written; every "over 25 min" counts from here.
    let now: Date
    let values: [Double]
    private let analysisAt: Date
    private let startsAt: Date?
    private let stopsAt: Date?
    private let isStale: Bool

    init(_ state: RainActivityAttributes.ContentState, isStale: Bool, now: Date = Date()) {
        self.now = now
        self.analysisAt = state.analysisAt
        self.values = state.intensities
        self.startsAt = state.startsAt
        self.stopsAt = state.stopsAt
        self.isStale = isStale
    }

    private var isRaining: Bool { startsAt.map { $0 <= now } ?? false }

    /// "Regen over 25 min", "Regen tot 15:30"
    var headline: String {
        guard let startsAt else { return L("Droog") }
        if isRaining {
            return stopsAt.map { L("Regen tot \(Fmt.time($0))") } ?? L("Het blijft regenen")
        }
        return isStale ? L("Regen om \(Fmt.time(startsAt))") : L("Regen over \(minutes(to: startsAt)) min")
    }

    /// Fits next to the camera: "25 min", or the clock time once stale.
    var short: String {
        guard let next = isRaining ? stopsAt : startsAt else { return isRaining ? L("Regen") : L("Droog") }
        return isStale ? Fmt.time(next) : L("\(minutes(to: next)) min")
    }

    /// "Zware bui om 14:45"
    var shower: String {
        let kind = RainClass.shower(mmPerHour: values.max() ?? 0)
        guard let startsAt, !isRaining else { return kind }
        return L("\(kind) om \(Fmt.time(startsAt))")
    }

    /// "Droog vanaf 15:30"
    var end: String {
        if let stopsAt { return L("Droog vanaf \(Fmt.time(stopsAt))") }
        return L("Zeker tot \(Fmt.time(analysisAt.addingTimeInterval(Double(max(values.count - 1, 0)) * 300)))")
    }

    private func minutes(to date: Date) -> Int {
        max(0, Int((date.timeIntervalSince(now) / 60).rounded()))
    }
}
