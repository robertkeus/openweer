import XCTest
@testable import OpenWeer

final class TimelineTests: LanguageTestCase {
    private typealias F = RainFixtures

    /// An hour of radar, two hours of nowcast, then the hourly model.
    private var frames: [Frame] {
        stride(from: -60, through: 120, by: 5).map { frame($0, $0 <= 0 ? .observed : .nowcast, 5) }
            + (3...24).map { frame($0 * 60, .hourly, 60) }
    }

    private func frame(_ minutes: Int, _ kind: FrameKind, _ cadence: Int) -> Frame {
        Frame(id: "f\(minutes)", ts: F.at(minutes), kind: kind, cadenceMinutes: cadence, maxZoom: 10)
    }

    func test_window_halfAnHourBackAndTheHorizonAhead() {
        let two = PlayableFrames.filter(frames, horizon: .h2)
        XCTAssertEqual(two.first?.ts, F.at(-30))
        XCTAssertEqual(two.last?.ts, F.at(120))
        XCTAssertEqual(two.count, 31)
        XCTAssertEqual(PlayableFrames.filter(frames, horizon: .h6).last?.ts, F.at(360))
        XCTAssertEqual(PlayableFrames.filter(frames, horizon: .h24).last?.ts, F.at(1440))
        XCTAssertTrue(PlayableFrames.filter([], horizon: .h2).isEmpty)
    }

    func test_nowIsNeverAFutureFrame() {
        let two = PlayableFrames.filter(frames, horizon: .h2)
        XCTAssertEqual(PlayableFrames.currentIndex(in: two, now: F.now), 6)
        XCTAssertEqual(PlayableFrames.currentIndex(in: two, now: F.now.addingTimeInterval(299)), 6)
        XCTAssertEqual(PlayableFrames.currentIndex(in: two, now: F.now.addingTimeInterval(300)), 7)
        XCTAssertEqual(PlayableFrames.currentIndex(in: two, now: .distantPast), 0)
    }

    func test_staleRadar() {
        let radar = frames.filter { $0.kind == .observed }
        XCTAssertNil(PlayableFrames.staleSince(radar, now: F.at(15)))
        XCTAssertEqual(PlayableFrames.staleSince(radar, now: F.at(16)), F.now)
        // The hourly model does not count: it says nothing about the radar.
        XCTAssertEqual(PlayableFrames.staleSince(frames, now: F.at(200)), F.at(120))
        XCTAssertNil(PlayableFrames.staleSince([], now: F.now))
    }

    func test_columns() {
        let columns = TimelineColumn.make(frames: PlayableFrames.filter(frames, horizon: .h2),
                                          samples: F.rain(F.shower).samples)
        XCTAssertEqual(columns.count, 31)
        XCTAssertEqual(columns[6...20].map(\.level), [0, 0, 0, 0, 0, 1, 3, 4, 5, 4, 4, 3, 2, 1, 0])
        XCTAssertNil(columns[0].level, "No sample that long ago is not the same as dry")
    }

    func test_ticks_asInTheDesign() {
        let columns = TimelineColumn.make(frames: PlayableFrames.filter(frames, horizon: .h2), samples: [])
        let ticks = TimelineColumn.ticks(columns, pitch: 10.839).map { Fmt.time(columns[$0].date, in: .amsterdam) }
        XCTAssertEqual(ticks, ["14:00", "14:30", "15:00", "15:30", "16:00"])
    }

    func test_ticks_neverCrowd() {
        for horizon in ForecastHorizon.allCases {
            let columns = TimelineColumn.make(frames: PlayableFrames.filter(frames, horizon: horizon), samples: [])
            let pitch = 336 / Double(columns.count)
            let ticks = TimelineColumn.ticks(columns, pitch: pitch)
            for (a, b) in zip(ticks, ticks.dropFirst()) {
                XCTAssertGreaterThanOrEqual(Double(b - a) * pitch, 52, "\(horizon)")
            }
        }
    }

    // MARK: Cursor

    func test_cursorFollowsNowUntilMoved() {
        let state = AppState()
        let start = Date()
        state.forecastHorizon = .h2
        state.frames = stride(from: -30, through: 120, by: 5).map {
            Frame(id: "g\($0)", ts: start.addingTimeInterval(Double($0 * 60) - 1),
                  kind: $0 <= 0 ? .observed : .nowcast, cadenceMinutes: 5, maxZoom: 10)
        }
        XCTAssertEqual(state.selectedIndex, state.nowIndex)
        state.selectedIndex = state.nowIndex + 8
        XCTAssertEqual(state.currentFrame?.id, "g40")
        // New frames arrive: the cursor stays on its moment.
        state.frames.removeFirst(2)
        XCTAssertEqual(state.currentFrame?.id, "g40")
        // That moment is gone: back to now.
        state.frames.removeAll { $0.id == "g40" }
        XCTAssertEqual(state.selectedIndex, state.nowIndex)
        state.selectedIndex = state.nowIndex
        XCTAssertNil(state.cursorFrameId)
    }

    // MARK: Failures

    func test_failures() {
        XCTAssertEqual(LoadFailure(URLError(.notConnectedToInternet), since: nil), .offline)
        XCTAssertEqual(LoadFailure(APIError.outOfBounds(lat: 48, lon: 2), since: nil), .outsideRadar)
        XCTAssertEqual(LoadFailure(APIError.http(status: 503, path: "/api/rain", body: nil), since: F.now),
                       .silent(since: F.now))
    }
}
