import Foundation
import ActivityKit
import UIKit
import os

/// Manages the lifecycle of the rain Live Activity. The main app calls
/// `ensure(rain:location:)` after every successful rain fetch; this
/// type decides whether to start, update, or end the activity. While the app
/// sleeps the server does the same through push; see `RainActivityFollower`.
@MainActor
final class RainLiveActivityController {
    static let shared = RainLiveActivityController()

    private let log = Logger(subsystem: "nl.openweer.app", category: "liveactivity")
    private let follower = RainActivityFollower()
    private var current: Activity<RainActivityAttributes>?
    private var tokens: Task<Void, Never>?

    /// mm/h threshold above which we consider "it's raining".
    private let rainThreshold: Double = 0.1
    /// Horizon we communicate to users (matches the nowcast endpoint).
    private let horizonMinutes: Int = 120

    private init() {
        // Re-attach to any activity already running from a previous launch.
        current = Activity<RainActivityAttributes>.activities.first
        if let current { watchToken(of: current) }
    }

    /// Public entry point. Idempotent — safe to call after every rain poll.
    /// iOS only lets an app start an activity while it is in the foreground;
    /// from the background, pass `mayStart: false` to update or end what runs.
    func ensure(rain: RainResponse,
                location: String,
                mayStart: Bool = true) async {
        guard ActivityAuthorizationInfo().areActivitiesEnabled else {
            log.debug("activities disabled by user")
            return
        }

        let plan = RainActivityPlan.from(rain: rain,
                                         thresholdMmPerHour: rainThreshold,
                                         horizonMinutes: horizonMinutes)
        letGoOfFinished()

        switch plan.action {
        case .start:
            await start(plan: plan, as: .init(locationName: location, timeZone: rain.timeZone), mayStart: mayStart)
        case .update:
            await update(plan: plan)
        case .end:
            await end()
        case .noop:
            break
        }
        if let current, current.isShown {
            await inBackgroundToo { await self.follower.use(latitude: rain.lat, longitude: rain.lon) }
        }
    }

    private func start(plan: RainActivityPlan, as attributes: RainActivityAttributes, mayStart: Bool) async {
        if let current {
            // The name of the place and its clock are fixed for the life of an activity.
            if current.attributes.locationName == attributes.locationName,
               current.attributes.timeZone == attributes.timeZone { return await update(plan: plan) }
            await end()
        }
        // Someone else may have started one while the old one was ending.
        guard mayStart, current == nil else { return }
        let content = content(plan.state, in: attributes.timeZone)
        do {
            let activity = try Activity.request(attributes: attributes, content: content, pushType: .token)
            current = activity
            watchToken(of: activity)
            log.info("started rain live activity")
        } catch {
            log.error("could not start activity: \(String(describing: error))")
        }
    }

    private func update(plan: RainActivityPlan) async {
        guard let activity = current, activity.isShown else { return }
        await activity.update(content(plan.state, in: activity.attributes.timeZone))
    }

    /// The system draws the activity again when it goes stale, even when the app
    /// sleeps. That is the one moment to say that the shower is over.
    private func content(_ state: RainActivityAttributes.ContentState, in zone: TimeZone)
        -> ActivityContent<RainActivityAttributes.ContentState> {
        ActivityContent(state: state, staleDate: RainActivityStory(state, in: zone).staleAt)
    }

    private func end() async {
        let running = Activity<RainActivityAttributes>.activities
        current = nil
        tokens?.cancel()
        follower.stop(ending: running.compactMap(\.pushToken))
        guard !running.isEmpty else { return }
        // At once: what is left on the lock screen would still say that it rains.
        for activity in running { await activity.end(nil, dismissalPolicy: .immediate) }
        log.info("ended rain live activity")
    }

    /// The server may have removed the activity while the app slept; the next shower
    /// then needs a new one. Someone who swiped it away is left alone until that
    /// shower is over.
    private func letGoOfFinished() {
        guard let activity = current, !activity.isShown else { return }
        let isOver = RainActivityStory(activity.content.state, in: activity.attributes.timeZone).lastsUntil <= Date()
        guard isOver || activity.activityState == .ended else { return }
        current = nil
        tokens?.cancel()
        follower.stop()
    }

    private func watchToken(of activity: Activity<RainActivityAttributes>) {
        tokens?.cancel()
        tokens = Task { [weak self] in
            if let token = activity.pushToken { await self?.send(token) }
            for await token in activity.pushTokenUpdates {
                if Task.isCancelled { return }
                await self?.send(token)
            }
        }
    }

    private func send(_ token: Data) async {
        await inBackgroundToo { await self.follower.use(token: token) }
    }

    /// People open the app, look, and leave: the server must still hear about it.
    private func inBackgroundToo(_ work: () async -> Void) async {
        let task = UIApplication.shared.beginBackgroundTask(withName: "live-activity")
        await work()
        if task != .invalid { UIApplication.shared.endBackgroundTask(task) }
    }
}

private extension Activity {
    /// Still on the lock screen, so an update can reach it.
    var isShown: Bool { activityState == .active || activityState == .stale }
}
