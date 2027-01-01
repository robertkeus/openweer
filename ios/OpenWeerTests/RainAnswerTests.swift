import XCTest
@testable import OpenWeer

final class RainAnswerTests: LanguageTestCase {
    private typealias F = RainFixtures

    private func answer(_ values: [Double], from start: Int = 0, hourly: [Double] = []) -> RainAnswer {
        RainAnswer(rain: F.rain(values, from: start, hourly: hourly), at: F.now)!
    }

    // MARK: Now

    func test_dryThenShower() {
        let a = answer(F.shower)
        XCTAssertEqual(a.headline, "Droog tot\n14:45.")
        XCTAssertEqual(a.detail, "Een bui van drie kwartier, weer droog vanaf 15:30.")
        XCTAssertEqual(a.status, "Droog tot 14:45")
        XCTAssertEqual(a.title, "Droog tot\n14:45")
        XCTAssertEqual(a.moment(at: a.now), "Nu, 14:20")
        XCTAssertEqual(a.change?.at, F.at(25))
        XCTAssertEqual(a.change?.toRain, true)
        XCTAssertEqual(a.levelNow, 0)
        XCTAssertEqual(a.peakLevel, 5)
    }

    func test_dryForTwoHours() {
        let a = answer([Double](repeating: 0, count: 25))
        XCTAssertEqual(a.headline, "Droog.")
        XCTAssertEqual(a.detail, "De komende twee uur valt er geen regen.")
        XCTAssertEqual(a.status, "Zeker tot 16:20 droog")
        XCTAssertNil(a.change)
    }

    func test_raining_untilItStops() {
        let a = answer([0.6, 1.2, 5.2, 0.4] + [Double](repeating: 0, count: 21))
        XCTAssertEqual(a.headline, "Regen tot\n14:40.")
        XCTAssertEqual(a.detail, "Het hardst om 14:30.")
        XCTAssertEqual(a.status, "Regen tot 14:40")
        XCTAssertEqual(a.change?.toRain, false)
        XCTAssertEqual(a.levelNow, 2)
    }

    /// It was heavier an hour ago, but the line under "Regen tot" looks ahead.
    func test_raining_namesTheHardestMomentStillToCome() {
        let past = [6.0] + [Double](repeating: 1, count: 11)
        let a = answer(past + [0.6, 1.2, 2.4, 0.4] + [Double](repeating: 0, count: 21), from: -60)
        XCTAssertEqual(a.headline, "Regen tot\n14:40.")
        XCTAssertEqual(a.detail, "Het hardst om 14:30.")
        XCTAssertEqual(a.detail(at: F.at(5)), "Het hardst om 14:30. Om 14:40 is het droog.")
        XCTAssertEqual(a.detail(at: F.at(10)), "Dit is het hardste moment. Om 14:40 is het droog.")
        // Who slides back does get the whole shower.
        XCTAssertEqual(a.detail(at: F.at(-5)), "Het hardst om 13:20. Om 14:40 is het droog.")
    }

    func test_raining_theHardestIsOver() {
        let a = answer([2, 6] + [Double](repeating: 1, count: 25), from: -10)
        XCTAssertEqual(a.headline, "Regen tot\nna 16:20.")
        XCTAssertEqual(a.detail, "De hardste regen is voorbij.")
        AppLanguage.shared.current = .en
        XCTAssertEqual(a.detail, "The heaviest rain is over.")
    }

    func test_raining_withoutEnd() {
        let a = answer([Double](repeating: 2.5, count: 25))
        XCTAssertEqual(a.headline, "Regen tot\nna 16:20.")
        XCTAssertEqual(a.status, "Zeker tot 16:20 regen")
        XCTAssertEqual(a.detail, "Dit is het hardste moment.")
    }

    func test_showerThatOutlastsTheRadar() {
        let a = answer([Double](repeating: 0, count: 20) + [Double](repeating: 1, count: 5))
        XCTAssertEqual(a.headline, "Droog tot\n16:00.")
        XCTAssertEqual(a.detail, "Daarna regen, zeker tot 16:20.")
        // Also when the hourly model has a dry hour later on: that is no end time.
        let b = answer([Double](repeating: 0, count: 20) + [Double](repeating: 1, count: 5), hourly: [0, 0])
        XCTAssertEqual(b.detail, "Daarna regen, zeker tot 16:20.")
    }

    /// 0.1 mm/h is the first class; anything less is not rain to anyone.
    func test_traceIsDry() {
        XCTAssertEqual(answer([Double](repeating: 0.09, count: 25)).headline, "Droog.")
        XCTAssertEqual(answer([Double](repeating: 0.1, count: 25)).headline, "Regen tot\nna 16:20.")
    }

    /// Rain from before now, and rain beyond two hours, must not leak into the answer.
    func test_ignoresPastAndHourlyModel() {
        let a = answer([3, 3, 3] + [Double](repeating: 0, count: 25), from: -15, hourly: [4])
        XCTAssertEqual(a.headline, "Droog.")
        XCTAssertEqual(a.values.count, 25)
    }

    func test_nowIsTheNewestSampleThatIsNotInTheFuture() {
        let a = RainAnswer(rain: F.rain(F.shower), at: F.now.addingTimeInterval(4 * 60 + 50))
        XCTAssertEqual(a?.now, F.now)
    }

    func test_noSamples_noAnswer() {
        XCTAssertNil(RainAnswer(rain: F.rain([]), at: F.now))
    }

    // MARK: Under the cursor

    func test_scrubToThePeak() {
        let a = answer(F.shower)
        XCTAssertEqual(a.headline(at: F.at(40)), "Zware bui,\n5,2 mm/u.")
        XCTAssertEqual(a.detail(at: F.at(40)), "Dit is het hardste moment. Om 15:30 is het droog.")
        XCTAssertEqual(a.moment(at: F.at(40)), "Over 40 minuten, 15:00")
    }

    func test_scrubBesideThePeak() {
        let a = answer(F.shower)
        XCTAssertEqual(a.headline(at: F.at(25)), "Lichte bui,\n0,4 mm/u.")
        XCTAssertEqual(a.headline(at: F.at(30)), "Matige bui,\n1,6 mm/u.")
        XCTAssertEqual(a.detail(at: F.at(30)), "Het hardst om 15:00. Om 15:30 is het droog.")
    }

    func test_scrubToDryMoments() {
        let a = answer(F.shower)
        XCTAssertEqual(a.headline(at: F.at(10)), "Droog.")
        XCTAssertEqual(a.detail(at: F.at(10)), "Om 14:45 begint het te regenen.")
        // Never more certain than the last sample.
        XCTAssertEqual(a.detail(at: F.at(90)), "Zeker tot 16:20 droog.")
        XCTAssertEqual(answer(F.shower, hourly: [0, 0]).detail(at: F.at(90)), "Daarna blijft het droog.")
    }

    func test_scrubIntoThePast() {
        let a = answer([0, 0.7, 0, 0] + F.shower, from: -20)
        XCTAssertEqual(a.moment(at: F.at(-15)), "15 minuten geleden, 14:05")
        XCTAssertEqual(a.detail(at: F.at(-15)), "Dit is het hardste moment. Om 14:10 werd het droog.")
        XCTAssertEqual(a.detail(at: F.at(-20)), "Om 14:05 begon het te regenen.")
    }

    func test_scrubToTheHourlyModel() {
        let a = answer(F.shower, hourly: [0, 0.6] + [Double](repeating: 0, count: 10))
        XCTAssertEqual(a.moment(at: F.at(240)), "Over 4 uur, 18:20")
        XCTAssertEqual(a.headline(at: F.at(240)), "Lichte bui,\n0,6 mm/u.")
        XCTAssertEqual(a.moment(at: F.at(660)), "Over 11 uur, wo 01:20")
    }

    func test_momentWithoutASample() {
        let a = answer([0, 0] + F.shower, from: -10)
        XCTAssertEqual(a.headline(at: F.at(-60)), "Geen\nregenbeeld.")
        XCTAssertEqual(a.detail(at: F.at(-60)), "Voor dit moment is er geen meting.")
    }

    /// South and east Germany: radar for two hours, no weather model after that.
    func test_pastTheRadarWithoutTheHourlyModel() {
        let a = answer(F.shower)
        XCTAssertEqual(a.headline(at: F.at(400)), "Hier nog\nonbekend.")
        XCTAssertEqual(a.detail(at: F.at(400)),
                       "De kaart kijkt hier twee uur vooruit. De verwachting per uur staat bij Komende dagen.")
    }

    // MARK: English

    func test_english() {
        AppLanguage.shared.current = .en
        let a = answer(F.shower)
        XCTAssertEqual(a.headline, "Dry until\n14:45.")
        XCTAssertEqual(a.detail, "A shower of three quarters of an hour, dry again from 15:30.")
        XCTAssertEqual(a.headline(at: F.at(40)), "Heavy shower,\n5.2 mm/h.")
        XCTAssertEqual(a.moment(at: a.now), "Now, 14:20")
    }
}
