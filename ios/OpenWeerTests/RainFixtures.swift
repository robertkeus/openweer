import CoreLocation
import XCTest
@testable import OpenWeer

/// The design's sample moment: Tuesday 20 July 2027, 14:20 in Amsterdam.
enum RainFixtures {
    static let now = ISO8601DateFormatter().date(from: "2027-07-20T12:20:00Z")!

    /// Rain at Amsterdam, five minutes apart from 14:20: dry, a shower from
    /// 14:45 that peaks at 15:00 with 5.2 mm/h, dry again at 15:30.
    static let shower: [Double] = [0, 0, 0, 0, 0, 0.4, 1.6, 3.1, 5.2, 4.4, 3.0, 1.9, 0.8, 0.3]
        + [Double](repeating: 0, count: 11)

    static func at(_ minutes: Int) -> Date { now.addingTimeInterval(TimeInterval(minutes * 60)) }

    static let london = CLLocationCoordinate2D(latitude: 51.51, longitude: -0.13)

    static func rain(_ values: [Double], from start: Int = 0, hourly: [Double] = [],
                     at place: CLLocationCoordinate2D = .init(latitude: 52.37, longitude: 4.9)) -> RainResponse {
        let radar = values.enumerated().map { sample(start + $0.offset * 5, $0.element) }
        let model = hourly.enumerated().map { sample(180 + $0.offset * 60, $0.element) }
        return RainResponse(lat: place.latitude, lon: place.longitude, analysisAt: now, samples: radar + model)
    }

    /// As the server answers for the United Kingdom: an image per quarter of an hour until now.
    static func britishRain(history: [Double], ahead: [Double]) -> RainResponse {
        let past = history.enumerated().map { sample(($0.offset - history.count) * 15, $0.element) }
        let radar = ahead.enumerated().map { sample($0.offset * 5, $0.element) }
        return RainResponse(lat: london.latitude, lon: london.longitude, analysisAt: now, samples: past + radar)
    }

    private static func sample(_ minutes: Int, _ mm: Double) -> RainSample {
        RainSample(minutesAhead: minutes, mmPerHour: mm, validAt: at(minutes))
    }
}

/// Sentences are checked in one language, whatever the simulator speaks.
class LanguageTestCase: XCTestCase {
    private var previous = AppLanguage.shared.current

    override func setUp() {
        previous = AppLanguage.shared.current
        AppLanguage.shared.current = .nl
    }

    override func tearDown() { AppLanguage.shared.current = previous }
}
