import XCTest

/// Drives the app to capture App Store screenshots via fastlane's `snapshot`.
/// Run via:  bundle exec fastlane ios screenshots
///
/// Order matters: indices in the filename (01_, 02_, …) determine the order
/// shown on the App Store listing.
///
/// `@MainActor` is required because fastlane's `setupSnapshot`/`snapshot`
/// helpers are main-actor-isolated, and the project ships with
/// `SWIFT_STRICT_CONCURRENCY=complete`.
@MainActor
final class OpenWeerSnapshots: XCTestCase {

    override func setUp() {
        continueAfterFailure = false
        let app = XCUIApplication()
        setupSnapshot(app)
        app.launch()
    }

    func test_capture_app_store_screenshots() throws {
        let app = XCUIApplication()

        // ---- 1. WELCOME ----
        let welcomeCTA = app.buttons["welcome.cta"]
        if welcomeCTA.waitForExistence(timeout: 6) {
            snapshot("01_welcome")
            welcomeCTA.tap()
        }

        // ---- LOCATION PERMISSION ----
        let locationSkip = app.buttons["location.skip"]
        if locationSkip.waitForExistence(timeout: 5) {
            locationSkip.tap()
        }

        // ---- PUSH PERMISSION ----
        let pushSkip = app.buttons["push.skip"]
        if pushSkip.waitForExistence(timeout: 5) {
            pushSkip.tap()
        }

        // ---- 2. MAIN: ANSWER, RADAR, TIMELINE ----
        let answer = app.descendants(matching: .any)["answer"].firstMatch
        XCTAssertTrue(answer.waitForExistence(timeout: 15), "Main view did not render an answer")
        // Let the radar tiles finish loading so the hero shot looks polished.
        sleep(5)
        snapshot("02_radar")

        // ---- 3. EIGHT DAYS ----
        let days = app.buttons["days.toggle"]
        if days.waitForExistence(timeout: 5) { // absent on iPad, where the days are always in view
            days.tap()
            sleep(1)
            snapshot("03_eight_day_forecast")
            days.tap()
        }

        // ---- 4. ASK ----
        let ask = app.buttons["chat.open"]
        XCTAssertTrue(ask.waitForExistence(timeout: 5))
        ask.tap()
        let starter = app.buttons["chat.starter"].firstMatch
        XCTAssertTrue(starter.waitForExistence(timeout: 5))
        starter.tap()
        // Let some tokens stream so the answer has visible content.
        sleep(6)
        snapshot("04_ask")
    }
}
