import XCTest
@testable import OpenWeer

/// Nobody updates the activity while the app sleeps, so its words must hold at
/// every moment until it goes stale, and be right once more at that moment.
final class RainActivityStoryTests: LanguageTestCase {
    private func state(_ values: [Double]) -> RainActivityAttributes.ContentState {
        RainActivityPlan.from(rain: RainFixtures.rain(values), thresholdMmPerHour: 0.1,
                              horizonMinutes: 120, now: RainFixtures.now).state
    }

    private func story(_ values: [Double], after minutes: Int = 0) -> RainActivityStory {
        RainActivityStory(state(values), in: .amsterdam, now: RainFixtures.at(minutes))
    }

    func test_beforeTheShower() {
        let s = story(RainFixtures.shower)
        XCTAssertEqual(s.headline, "Regen om 14:45")
        XCTAssertEqual(s.short, "om 14:45")
        XCTAssertEqual(s.shower, "Zware bui om 14:45")
        XCTAssertEqual(s.end, "Droog vanaf 15:30")
        XCTAssertEqual(s.detail, "Droog vanaf 15:30")
        XCTAssertEqual(s.radar, "Radar 14:20")
    }

    func test_inTheShower() {
        let s = story(RainFixtures.shower, after: 30)
        XCTAssertEqual(s.headline, "Regen tot 15:30")
        XCTAssertEqual(s.short, "tot 15:30")
        XCTAssertEqual(s.detail, "Zware bui")
    }

    /// Issue 60: "Regen tot 15:30" was still there long after 15:30.
    func test_whenTheShowerIsOver_itNoLongerRains() {
        XCTAssertEqual(story(RainFixtures.shower).staleAt, RainFixtures.at(70))
        for minutes in [70, 200] {
            let s = story(RainFixtures.shower, after: minutes)
            XCTAssertEqual(s.headline, "Droog vanaf 15:30")
            XCTAssertEqual(s.short, "Droog")
            XCTAssertEqual(s.detail, "Radar 14:20")
            XCTAssertEqual(s.end, "")
        }
    }

    func test_aRedrawThatComesAMomentEarly_alreadyKnows() {
        let early = RainFixtures.at(70).addingTimeInterval(-5)
        XCTAssertEqual(RainActivityStory(state(RainFixtures.shower), in: .amsterdam, isStale: true, at: early).headline, "Droog vanaf 15:30")
        XCTAssertEqual(RainActivityStory(state(RainFixtures.shower), in: .amsterdam, isStale: false, at: early).headline, "Regen tot 15:30")
    }

    func test_aSecondShower_isNotCalledDry() {
        let two: [Double] = [2, 2, 0, 0, 0, 0.3, 0.3] + [Double](repeating: 0, count: 18)
        XCTAssertEqual(story(two).staleAt, RainFixtures.at(10))
        XCTAssertEqual(story(two).lastsUntil, RainFixtures.at(35))
        let between = story(two, after: 10)
        XCTAssertEqual(between.headline, "Regen om 14:45")
        XCTAssertEqual(between.shower, "Lichte bui om 14:45")
        XCTAssertEqual(between.end, "Droog vanaf 14:55")
    }

    func test_rainPastTheForecast_growsOld() {
        let endless = [Double](repeating: 2, count: 25)
        XCTAssertEqual(story(endless).headline, "Het blijft regenen")
        XCTAssertEqual(story(endless).end, "Zeker tot 16:20")
        XCTAssertEqual(story(endless).staleAt, RainFixtures.at(120))
        XCTAssertEqual(story(endless, after: 120).headline, "Radar verouderd")
    }

    func test_english() {
        AppLanguage.shared.current = .en
        XCTAssertEqual(story(RainFixtures.shower).short, "at 14:45")
        XCTAssertEqual(story(RainFixtures.shower, after: 30).short, "until 15:30")
        XCTAssertEqual(story([Double](repeating: 2, count: 25), after: 120).headline, "Radar out of date")
    }

    /// A radar image that is some minutes old may hold a shower that has already passed.
    func test_aShowerThatPassedBeforeTheAnswerCame_startsNothing() {
        let rain = RainFixtures.rain([2, 2] + [Double](repeating: 0, count: 23))
        func plan(_ minutes: Int) -> RainActivityPlan {
            .from(rain: rain, thresholdMmPerHour: 0.1, horizonMinutes: 120, now: RainFixtures.at(minutes))
        }
        XCTAssertEqual(plan(4).action, .start)
        XCTAssertEqual(plan(12).action, .end)
    }
}
