import Foundation

/// Pure mapping from a `RainResponse` to a decision about the Live Activity.
/// Extracted from the controller so it can be unit-tested without ActivityKit.
struct RainActivityPlan: Sendable {
    enum Action: Sendable { case start, update, end, noop }

    let action: Action
    let state: RainActivityAttributes.ContentState

    static func from(rain: RainResponse,
                     thresholdMmPerHour: Double,
                     horizonMinutes: Int,
                     now: Date = Date()) -> RainActivityPlan {
        // Forward-only window. Since the /api/rain payload now includes
        // ~120 min of past observations (so the slider can render history),
        // we must drop minutesAhead < 0 here — otherwise the "first sample
        // above threshold" picks the *earliest historical* rainy moment and
        // the activity locks its headline to a time hours in the past
        // ("Regen om 05:05" at 08:14 with a permanent "0 min" countdown).
        // The radar image itself is also some minutes old, so samples whose five
        // minutes have passed go too: a shower that is over must not start anything.
        let withinHorizon = rain.samples.filter {
            $0.minutesAhead >= 0 && $0.minutesAhead <= horizonMinutes
                && $0.validAt.addingTimeInterval(5 * 60) > now
        }
        let startsAt = withinHorizon.first { $0.mmPerHour >= thresholdMmPerHour }?.validAt
        let stopsAt: Date?
        if let startsAt {
            stopsAt = withinHorizon
                .first { $0.validAt > startsAt && $0.mmPerHour < thresholdMmPerHour }?
                .validAt
        } else {
            stopsAt = nil
        }

        let intensities = withinHorizon.prefix(25).map { min($0.mmPerHour, 50) }

        let state = RainActivityAttributes.ContentState(
            intensities: Array(intensities),
            startsAt: startsAt,
            stopsAt: stopsAt,
            analysisAt: rain.analysisAt
        )

        let willRain = startsAt != nil
        let action: Action
        if willRain {
            action = .start  // controller upgrades to .update if already running
        } else {
            action = .end    // controller no-ops if nothing is running
        }
        return RainActivityPlan(action: action, state: state)
    }
}
