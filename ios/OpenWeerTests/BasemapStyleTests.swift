@testable import OpenWeer
import SwiftUI
import XCTest

final class BasemapStyleTests: XCTestCase {
    func test_dutchAppShowsDutchNames() {
        XCTAssertTrue(BasemapStyle(.light, language: .nl).json.contains("\"name:nl\""))
    }

    func test_englishAppShowsLocalNames() {
        for scheme in [ColorScheme.light, .dark] {
            let json = BasemapStyle(scheme, language: .en).json
            XCTAssertFalse(json.contains("\"name:nl\""))
            XCTAssertNoThrow(try JSONSerialization.jsonObject(with: Data(json.utf8)))
        }
    }
}
