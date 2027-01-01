import CoreLocation
import XCTest
@testable import OpenWeer

/// What differs across the North Sea: a box of its own, London's clock, and a
/// radar image per quarter of an hour.
final class UnitedKingdomTests: LanguageTestCase {
    private typealias F = RainFixtures

    private func at(_ latitude: Double, _ longitude: Double) -> CLLocationCoordinate2D {
        .init(latitude: latitude, longitude: longitude)
    }

    // MARK: Coverage and clock

    func test_britishPlaces_areCoveredAndRunOnLondon() {
        for (name, place) in ["London": at(51.51, -0.13), "Belfast": at(54.60, -5.93), "Lerwick": at(60.15, -1.15),
                              "Plymouth": at(50.37, -4.14), "Lowestoft": at(52.48, 1.75)] {
            XCTAssertTrue(RadarCoverage.contains(place), name)
            XCTAssertEqual(place.timeZone.identifier, "Europe/London", name)
        }
    }

    func test_theMainland_isCoveredAndRunsOnAmsterdam() {
        for (name, place) in ["Amsterdam": at(52.37, 4.90), "Arlon": at(49.68, 5.81), "De Panne": at(51.09, 2.59),
                              "Berlin": at(52.52, 13.40), "München": at(48.14, 11.58), "Flensburg": at(54.78, 9.44),
                              "Görlitz": at(51.15, 14.97), "Lindau": at(47.55, 9.69), "the shared edge": at(51, 2.4)] {
            XCTAssertTrue(RadarCoverage.contains(place), name)
            XCTAssertEqual(place.timeZone.identifier, "Europe/Amsterdam", name)
        }
    }

    func test_beyondBothBoxes() {
        for (name, place) in ["Paris": at(48.85, 2.35), "Oslo": at(59.91, 10.75), "Tórshavn": at(62.01, -6.77),
                              "Galway": at(53.27, -9.05), "north of Denmark": at(56, 4)] {
            XCTAssertFalse(RadarCoverage.contains(place), name)
        }
    }

    // MARK: Days

    /// 22:30 UTC in July: half past eleven in London, half past twelve the next day in Amsterdam.
    func test_midnightComesAnHourLaterInLondon() {
        let late = ISO8601DateFormatter().date(from: "2027-07-20T22:30:00Z")!
        XCTAssertEqual(Fmt.time(late, in: .london), "23:30")
        XCTAssertEqual(Fmt.time(late, in: .amsterdam), "00:30")
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-20", in: .london, now: late), "Vandaag")
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-21", in: .london, now: late), "Morgen")
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-21", in: .amsterdam, now: late), "Vandaag")
        XCTAssertEqual(Fmt.dayName(iso: "2027-07-22", in: .amsterdam, now: late), "Morgen")
        XCTAssertEqual(Fmt.timeOrDay(late.addingTimeInterval(3600), now: late, in: .london), "wo 00:30")
        XCTAssertEqual(Fmt.timeOrDay(late.addingTimeInterval(3600), now: late, in: .amsterdam), "01:30")
    }

    /// The nights the clock changes last 23 and 25 hours.
    func test_tomorrow_whenTheClockChanges() {
        let autumn = ISO8601DateFormatter().date(from: "2027-10-30T23:30:00Z")! // Sunday 00:30 in London
        XCTAssertEqual(Fmt.dayName(iso: "2027-10-31", in: .london, now: autumn), "Vandaag")
        XCTAssertEqual(Fmt.dayName(iso: "2027-11-01", in: .london, now: autumn), "Morgen")
    }

    func test_hoursBelongToTheDayAtThePlace() throws {
        func hours(_ place: CLLocationCoordinate2D, _ zone: String, _ times: [String]) throws -> [String] {
            let slots = times.map { #"{"time":"\#($0)"}"# }.joined(separator: ",")
            let json = #"{"lat":\#(place.latitude),"lon":\#(place.longitude),"source":"x","timezone":"\#(zone)","hours":[\#(slots)]}"#
            let decoder = JSONDecoder()
            decoder.dateDecodingStrategy = .iso8601
            return try decoder.decode(HourlyForecastResponse.self, from: Data(json.utf8))
                .slots(forDate: "2027-07-20").map { Fmt.time($0.time, in: place.timeZone) }
        }
        let british = ["2027-07-19T23:00:00+01:00", "2027-07-20T00:00:00+01:00", "2027-07-20T23:00:00+01:00", "2027-07-21T00:00:00+01:00"]
        XCTAssertEqual(try hours(F.london, "Europe/London", british), ["00:00", "23:00"])
        let dutch = ["2027-07-19T23:00:00+02:00", "2027-07-20T00:00:00+02:00", "2027-07-20T23:00:00+02:00", "2027-07-21T00:00:00+02:00"]
        XCTAssertEqual(try hours(at(52.37, 4.9), "Europe/Amsterdam", dutch), ["00:00", "23:00"])
    }

    // MARK: Rain

    func test_theAnswerSpeaksInLocalTime() {
        let london = RainAnswer(rain: F.rain(F.shower, at: F.london), at: F.now)
        XCTAssertEqual(london?.headline, "Droog tot\n13:45.")
        XCTAssertEqual(london?.detail, "Een bui van drie kwartier, weer droog vanaf 14:30.")
        XCTAssertEqual(london?.moment(at: F.at(40)), "Over 40 minuten, 14:00")
        // Two answers beside each other, as in favourites, each keep their own clock.
        XCTAssertEqual(RainAnswer(rain: F.rain(F.shower), at: F.now)?.headline, "Droog tot\n14:45.")
        XCTAssertEqual(london?.status, "Droog tot 13:45")
    }

    func test_aQuarterOfAnHourBetweenImages_leavesNoHoles() {
        // Dry two hours ago, rain from 45 minutes ago, dry from ten minutes ahead.
        let rain = F.britishRain(history: [0, 0, 0, 0, 0, 0.4, 2, 6], ahead: [1.2, 0.3] + [Double](repeating: 0, count: 23))
        let frames = stride(from: -30, through: 120, by: 5).map {
            Frame(id: "f\($0)", ts: F.at($0), kind: $0 <= 0 ? .observed : .nowcast, cadenceMinutes: 5, maxZoom: 10)
        }
        let levels = TimelineColumn.make(frames: frames, samples: rain.samples).map(\.level)
        XCTAssertEqual(levels.count, 31)
        XCTAssertFalse(levels.contains(nil), "An image every quarter speaks for the five minutes on both sides")
        XCTAssertEqual(Array(levels[0...8]), [4, 4, 5, 5, 5, 3, 3, 1, 0])
        let answer = RainAnswer(rain: rain, at: F.now)
        XCTAssertEqual(answer?.now, F.now)
        XCTAssertEqual(answer?.headline, "Regen tot\n13:30.")
        XCTAssertEqual(answer?.detail, "De hardste regen is voorbij.")
        XCTAssertEqual(answer?.values.count, 25)
        XCTAssertEqual(answer?.headline(at: F.at(-20)), "\(RainClass.shower(mmPerHour: 6)),\n6,0 mm/u.")
    }

    // MARK: Live Activity

    func test_theLiveActivityKeepsTheClockOfItsPlace() throws {
        let rain = F.rain(F.shower, at: F.london)
        let state = RainActivityPlan.from(rain: rain, thresholdMmPerHour: 0.1, horizonMinutes: 120, now: F.now).state
        let sent = try JSONEncoder().encode(RainActivityAttributes(locationName: "Londen", timeZone: rain.timeZone))
        let attributes = try JSONDecoder().decode(RainActivityAttributes.self, from: sent)
        XCTAssertEqual(RainActivityStory(state, in: attributes.timeZone, now: F.now).headline, "Regen om 13:45")
    }

    /// An activity that already runs while the app is updated.
    func test_aLiveActivityFromAnOlderVersion_isDutchTime() throws {
        let old = try JSONDecoder().decode(RainActivityAttributes.self, from: Data(#"{"locationName":"Utrecht"}"#.utf8))
        XCTAssertEqual(old.timeZone, .amsterdam)
    }
}
