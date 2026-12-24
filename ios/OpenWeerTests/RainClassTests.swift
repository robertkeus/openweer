import XCTest
@testable import OpenWeer

final class RainClassTests: LanguageTestCase {
    func test_classStartsAtItsLowerBound() {
        let expected: [(Double, Int)] = [
            (0, 0), (0.09, 0), (0.1, 1), (0.49, 1), (0.5, 2), (0.99, 2), (1, 3), (1.99, 3),
            (2, 4), (4.99, 4), (5, 5), (9.99, 5), (10, 6), (80, 6)
        ]
        for (mm, level) in expected { XCTAssertEqual(RainClass.level(mmPerHour: mm), level, "\(mm) mm/h") }
    }

    /// The totals and colours in the approved design.
    func test_dayTotals() {
        let expected: [(Double, Int)] = [(0, 0), (0.05, 0), (0.4, 2), (1.7, 3), (4.6, 4), (11.2, 5)]
        for (mm, level) in expected { XCTAssertEqual(RainClass.level(dayTotalMm: mm), level, "\(mm) mm") }
    }

    func test_words() {
        XCTAssertEqual(RainClass.shower(mmPerHour: 0.9), "Lichte bui")
        XCTAssertEqual(RainClass.shower(mmPerHour: 1), "Matige bui")
        XCTAssertEqual(RainClass.shower(mmPerHour: 4.9), "Matige bui")
        XCTAssertEqual(RainClass.shower(mmPerHour: 5), "Zware bui")
    }

    /// A missing colour set would draw nothing at all.
    func test_everyClassHasItsColour() {
        for level in 0...6 {
            for style in [UIUserInterfaceStyle.light, .dark] {
                XCTAssertNotNil(UIColor(named: "Rain\(level)", in: .main,
                                        compatibleWith: UITraitCollection(userInterfaceStyle: style)))
            }
        }
    }

    func test_halvedColumnsKeepTheWetterOfTwo() {
        XCTAssertEqual(RainColumns.halved([0, 1, 5, 2, 3]), [1, 5, 3])
        XCTAssertEqual(RainColumns.halved([]), [])
    }

    func test_stripIsTwoHoursFromNow() {
        let rain = RainFixtures.rain([9, 9] + RainFixtures.shower, from: -10, hourly: [9])
        let strip = RainStrip.levels(rain: rain, at: RainFixtures.now)
        XCTAssertEqual(strip.count, RainStrip.count)
        XCTAssertEqual(Array(strip.prefix(15)), [0, 0, 0, 0, 0, 1, 3, 4, 5, 4, 4, 3, 2, 1, 0])
        XCTAssertEqual(strip.dropFirst(14).max(), 0)
    }
}
