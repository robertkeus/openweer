import XCTest
@testable import OpenWeer

final class FmtTests: LanguageTestCase {
    private let now = RainFixtures.now

    func test_numbers() {
        XCTAssertEqual(Fmt.millimetres(1.72), "1,7 mm")
        XCTAssertEqual(Fmt.rainAmount(0.04), "Droog")
        XCTAssertEqual(Fmt.temperature(19.2), "19°")
        XCTAssertEqual(Fmt.temperature(-3.6), "−4°")
        XCTAssertEqual(Fmt.temperature(-0.3), "0°")
        AppLanguage.shared.current = .en
        XCTAssertEqual(Fmt.rate(5.2), "5.2 mm/h")
    }

    func test_days() {
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-20", now: now), "Vandaag")
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-21", now: now), "Morgen")
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-22", now: now), "Donderdag")
        XCTAssertEqual(Fmt.shortDay(iso: "2027-07-21"), "wo")
        XCTAssertEqual(Fmt.dayName(iso: "geen datum", now: now), "geen datum")
    }

    func test_clock() {
        XCTAssertEqual(Fmt.clock(iso: "2027-07-20T05:43"), "05:43")
        XCTAssertNil(Fmt.clock(iso: "2027-07-20"))
        XCTAssertNil(Fmt.clock(iso: nil))
        XCTAssertEqual(Fmt.timeOrDay(now, now: now), "14:20")
        XCTAssertEqual(Fmt.timeOrDay(now.addingTimeInterval(-86_400), now: now), "ma 14:20")
    }

    func test_compass() {
        XCTAssertEqual(Fmt.compass(degrees: 225), "ZW")
        XCTAssertEqual(Fmt.compass(degrees: 350), "N")
        XCTAssertEqual(Fmt.compass(degrees: -90), "W")
        AppLanguage.shared.current = .en
        XCTAssertEqual(Fmt.compass(degrees: 225), "SW")
        // 350° and 10° average to north, not south.
        XCTAssertEqual(DayFacts.meanDirection([350, 10]).map(Fmt.compass(degrees:)), "N")
        XCTAssertNil(DayFacts.meanDirection([]))
    }
}

final class RainActivityStoryTests: LanguageTestCase {
    private func story(_ values: [Double], stale: Bool = false) -> RainActivityStory {
        let plan = RainActivityPlan.from(rain: RainFixtures.rain(values),
                                         thresholdMmPerHour: 0.1, horizonMinutes: 120)
        return RainActivityStory(plan.state, isStale: stale, now: RainFixtures.now)
    }

    func test_beforeTheShower() {
        let s = story(RainFixtures.shower)
        XCTAssertEqual(s.headline, "Regen over 25 min")
        XCTAssertEqual(s.short, "25 min")
        XCTAssertEqual(s.shower, "Zware bui om 14:45")
        XCTAssertEqual(s.end, "Droog vanaf 15:30")
    }

    /// Nobody updates the activity while the app sleeps; a countdown would freeze, a clock time holds.
    func test_stale_usesClockTimes() {
        let s = story(RainFixtures.shower, stale: true)
        XCTAssertEqual(s.headline, "Regen om 14:45")
        XCTAssertEqual(s.short, "14:45")
    }

    func test_inTheShower() {
        let s = story([2, 6, 1] + [Double](repeating: 0, count: 22))
        XCTAssertEqual(s.headline, "Regen tot 14:35")
        XCTAssertEqual(s.short, "15 min")
        XCTAssertEqual(s.shower, "Zware bui")
        let endless = story([Double](repeating: 2, count: 25))
        XCTAssertEqual(endless.headline, "Het blijft regenen")
        XCTAssertEqual(endless.end, "Zeker tot 16:20")
    }
}
