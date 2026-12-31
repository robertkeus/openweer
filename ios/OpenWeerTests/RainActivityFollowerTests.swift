import XCTest
@testable import OpenWeer

@MainActor
final class RainActivityFollowerTests: XCTestCase {
    private final class Server: @unchecked Sendable {
        var followed: [RainActivityRegistration] = []
        var unfollowed: [String] = []
        var isDown = false
    }

    private let server = Server()
    private let token = Data([0x0a, 0xff])

    private func makeFollower() -> RainActivityFollower {
        RainActivityFollower(
            follow: { [server] registration in
                if server.isDown { throw URLError(.notConnectedToInternet) }
                server.followed.append(registration)
            },
            unfollow: { [server] in server.unfollowed.append($0) }
        )
    }

    func test_waitsForBothTokenAndPlace_andSendsThemOnce() async {
        let follower = makeFollower()
        await follower.use(latitude: 52.3676, longitude: 4.9041)
        XCTAssertEqual(server.followed, [])
        await follower.use(token: token)
        await follower.use(latitude: 52.3676, longitude: 4.9041)
        XCTAssertEqual(server.followed, [.init(token: "0aff", latitude: 52.37, longitude: 4.9)])
    }

    func test_aNewTokenOrPlace_isSentAgain() async {
        let follower = makeFollower()
        await follower.use(token: token)
        await follower.use(latitude: 52.37, longitude: 4.9)
        await follower.use(token: Data([0x01]))
        await follower.use(latitude: 51.92, longitude: 4.48)
        XCTAssertEqual(server.followed.map(\.token), ["0aff", "01", "01"])
        XCTAssertEqual(server.followed.last?.latitude, 51.92)
    }

    func test_withoutAConnection_itTriesAgainAtTheNextPoll() async {
        let follower = makeFollower()
        server.isDown = true
        await follower.use(token: token)
        await follower.use(latitude: 52.37, longitude: 4.9)
        server.isDown = false
        await follower.use(latitude: 52.37, longitude: 4.9)
        XCTAssertEqual(server.followed.count, 1)
    }

    func test_stop_takesTheTokenBack() async {
        let follower = makeFollower()
        await follower.stop()?.value
        XCTAssertEqual(server.unfollowed, [])
        await follower.use(token: token)
        await follower.use(latitude: 52.37, longitude: 4.9)
        await follower.stop()?.value
        XCTAssertEqual(server.unfollowed, ["0aff"])
        await follower.use(latitude: 52.37, longitude: 4.9)
        XCTAssertEqual(server.followed.count, 1)
    }

    func test_stopRightAfterALaunch_takesBackTheTokenItIsGiven() async {
        await makeFollower().stop(ending: [token])?.value
        XCTAssertEqual(server.unfollowed, ["0aff"])
    }

    /// What the server sends (api/tests/live_activity/test_content.py), read the way
    /// ActivityKit reads it: with a plain JSONDecoder. iOS drops a push it cannot read.
    func test_theServersContentState_isReadable() throws {
        let json = #"{"intensities": [1.5, 0.0], "startsAt": 820330500.0, "stopsAt": null, "analysisAt": 820330500.0}"#
        let state = try JSONDecoder().decode(RainActivityAttributes.ContentState.self, from: Data(json.utf8))
        XCTAssertEqual(state.startsAt, ISO8601DateFormatter().date(from: "2026-12-30T13:35:00Z"))
        XCTAssertNil(state.stopsAt)
        XCTAssertEqual(state.intensities, [1.5, 0])
    }

    /// The state in the push that removes the activity.
    func test_theServersLastState_isReadable() throws {
        let json = #"{"intensities": [], "startsAt": null, "stopsAt": null, "analysisAt": 820330500.0}"#
        let state = try JSONDecoder().decode(RainActivityAttributes.ContentState.self, from: Data(json.utf8))
        XCTAssertEqual(RainActivityStory(state, in: .amsterdam).lastsUntil, state.analysisAt)
    }
}
