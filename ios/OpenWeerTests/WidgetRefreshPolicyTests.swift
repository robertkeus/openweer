import XCTest
@testable import OpenWeer

final class WidgetRefreshPolicyTests: XCTestCase {
    func test_rainCadence() {
        let now = Date(timeIntervalSince1970: 1_700_000_000)
        let next = WidgetRefreshPolicy.nextReload(now: now, kind: .rain)
        XCTAssertEqual(next.timeIntervalSince(now), 10 * 60, accuracy: 0.1)
    }

    func test_currentCadence() {
        let now = Date(timeIntervalSince1970: 1_700_000_000)
        let next = WidgetRefreshPolicy.nextReload(now: now, kind: .current)
        XCTAssertEqual(next.timeIntervalSince(now), 20 * 60, accuracy: 0.1)
    }

    func test_forecastCadence() {
        let now = Date(timeIntervalSince1970: 1_700_000_000)
        let next = WidgetRefreshPolicy.nextReload(now: now, kind: .forecast)
        XCTAssertEqual(next.timeIntervalSince(now), 60 * 60, accuracy: 0.1)
    }
}
