import Foundation
import os

/// What the server needs to keep one Live Activity true.
struct RainActivityRegistration: Equatable, Sendable {
    let token: String
    let latitude: Double
    let longitude: Double
}

/// Makes sure the server knows the running Live Activity: iOS never wakes the app
/// for it, so without the server its words would stay as they were. A request that
/// fails is made again at the next rain poll.
@MainActor
final class RainActivityFollower {
    typealias Follow = @Sendable (RainActivityRegistration) async throws -> Void
    typealias Unfollow = @Sendable (String) async throws -> Void

    private let log = Logger(subsystem: "nl.openweer.app", category: "liveactivity")
    private let follow: Follow
    private let unfollow: Unfollow
    private var token: String?
    private var place: (latitude: Double, longitude: Double)?
    private var known: RainActivityRegistration?

    init(follow: @escaping Follow = { try await APIClient.shared.followLiveActivity($0) },
         unfollow: @escaping Unfollow = { try await APIClient.shared.unfollowLiveActivity(token: $0) }) {
        self.follow = follow
        self.unfollow = unfollow
    }

    /// iOS hands over the token a moment after the start, and may replace it later.
    func use(token data: Data) async {
        token = Self.hex(data)
        await sync()
    }

    /// About a kilometre, like every place that leaves the phone.
    func use(latitude: Double, longitude: Double) async {
        place = (Self.rounded(latitude), Self.rounded(longitude))
        await sync()
    }

    /// Forgets the activity at once; the server hears it whenever that works out.
    /// Right after a launch `use(token:)` has not been called yet, so the caller
    /// passes the tokens of what it ends.
    @discardableResult
    func stop(ending tokens: [Data] = []) -> Task<Void, Never>? {
        let old = Set(tokens.map(Self.hex) + [known?.token, token].compactMap { $0 })
        token = nil
        place = nil
        known = nil
        guard !old.isEmpty else { return nil }
        return Task { [log, unfollow] in
            for token in old {
                do {
                    try await unfollow(token)
                } catch {
                    // The server finds out by itself: Apple refuses the token of an ended activity.
                    log.info("could not unfollow the live activity: \(error.localizedDescription)")
                }
            }
        }
    }

    private func sync() async {
        guard let token, let place else { return }
        let wanted = RainActivityRegistration(token: token, latitude: place.latitude, longitude: place.longitude)
        guard wanted != known else { return }
        let before = known
        known = wanted // a second call while this one is under way must not send it again
        do {
            try await follow(wanted)
        } catch {
            if known == wanted { known = before }
            log.error("could not follow the live activity: \(error.localizedDescription)")
        }
    }

    private static func hex(_ data: Data) -> String { data.map { String(format: "%02x", $0) }.joined() }

    private static func rounded(_ degrees: Double) -> Double { (degrees * 100).rounded() / 100 }
}
