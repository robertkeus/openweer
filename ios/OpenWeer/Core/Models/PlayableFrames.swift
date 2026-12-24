import Foundation

/// User-selectable forecast horizon. +2h is the radar-only nowcast horizon;
/// longer values bring in HARMONIE-AROME hourly forecast frames.
enum ForecastHorizon: Int, CaseIterable, Identifiable, Codable {
    case h2 = 2, h3 = 3, h6 = 6, h8 = 8, h12 = 12, h24 = 24
    var id: Int { rawValue }
    var hours: Int { rawValue }

    static let `default`: ForecastHorizon = .h2
}

/// Anchors on the latest observed frame, keeps half an hour of history, and
/// accepts forecast frames within the user's chosen horizon. Hourly HARMONIE frames are clipped to fall in that
/// window so picking +2 h shows radar nowcast only.
enum PlayableFrames {
    /// Past observations retained on the slider, in seconds.
    private static let historyWindow: TimeInterval = 30 * 60

    static func filter(
        _ frames: [Frame],
        horizon: ForecastHorizon
    ) -> [Frame] {
        guard !frames.isEmpty else { return [] }
        let observed = frames.filter { $0.kind == .observed }
        let all = frames.sorted { $0.ts < $1.ts }
        let anchorTs: Date = observed.last?.ts ?? all.last!.ts
        let minTs = anchorTs.addingTimeInterval(-historyWindow)
        let maxTs = anchorTs.addingTimeInterval(TimeInterval(horizon.hours) * 3600)
        return all.filter { $0.ts >= minTs && $0.ts <= maxTs }
    }

    /// Index of "now": the newest frame that is not in the future.
    static func currentIndex(in playable: [Frame], now: Date = Date()) -> Int {
        playable.lastIndex { $0.ts <= now } ?? 0
    }

    /// The newest radar image or nowcast, when it is too old to say anything about now.
    static func staleSince(_ frames: [Frame], now: Date = Date()) -> Date? {
        guard let newest = frames.filter({ $0.kind != .hourly }).map(\.ts).max(),
              now.timeIntervalSince(newest) > 15 * 60 else { return nil }
        return newest
    }
}
