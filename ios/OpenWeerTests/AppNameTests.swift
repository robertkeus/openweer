import XCTest
@testable import OpenWeer

/// The name under the icon is the one of the website in that language.
final class AppNameTests: XCTestCase {
    private func infoStrings(_ language: String, in bundle: Bundle = .main) throws -> [String: String] {
        let url = try XCTUnwrap(bundle.url(forResource: "InfoPlist", withExtension: "strings",
                                           subdirectory: nil, localization: language))
        return try XCTUnwrap(NSDictionary(contentsOf: url) as? [String: String])
    }

    private func widgets() throws -> Bundle {
        let url = try XCTUnwrap(Bundle.main.builtInPlugInsURL).appendingPathComponent("OpenWeerWidgets.appex")
        return try XCTUnwrap(Bundle(url: url))
    }

    func test_each_language_has_its_own_name() throws {
        for (language, name) in ["nl": "OpenWeer", "en": "OpenRainRadar", "de": "OpenRegenradar"] {
            for bundle in [Bundle.main, try widgets()] {
                let strings = try infoStrings(language, in: bundle)
                XCTAssertEqual(strings["CFBundleDisplayName"], name)
                XCTAssertEqual(strings["NSLocationWhenInUseUsageDescription"]?.hasPrefix(name), true)
            }
        }
    }

    func test_texts_use_the_name_under_the_icon() {
        XCTAssertTrue(L("settings.section.about \(appName)").hasSuffix(appName))
    }

    func test_legal_pages_open_in_the_language_of_the_app() {
        XCTAssertEqual(LanguagePreference.nl.website, "https://openweer.nl")
        XCTAssertEqual(LanguagePreference.en.website, "https://openrainradar.com")
    }
}
