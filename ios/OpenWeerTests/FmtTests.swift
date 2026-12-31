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

    func test_absurdNumbers_doNotStopTheApp() {
        XCTAssertEqual(Fmt.temperature(1e19), "99999°")
        XCTAssertEqual(Fmt.percent(-1e300), "-99999%")
    }

    func test_days() {
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-20", in: .amsterdam, now: now), "Vandaag")
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-21", in: .amsterdam, now: now), "Morgen")
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-22", in: .amsterdam, now: now), "Donderdag")
        XCTAssertEqual(Fmt.shortDay(iso: "2027-07-21"), "wo")
        XCTAssertEqual(Fmt.dayName(iso: "geen datum", in: .amsterdam, now: now), "geen datum")
    }

    func test_clock() {
        XCTAssertEqual(Fmt.clock(iso: "2027-07-20T05:43"), "05:43")
        XCTAssertNil(Fmt.clock(iso: "2027-07-20"))
        XCTAssertNil(Fmt.clock(iso: nil))
        XCTAssertEqual(Fmt.timeOrDay(now, now: now, in: .amsterdam), "14:20")
        XCTAssertEqual(Fmt.timeOrDay(now.addingTimeInterval(-86_400), now: now, in: .amsterdam), "ma 14:20")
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
