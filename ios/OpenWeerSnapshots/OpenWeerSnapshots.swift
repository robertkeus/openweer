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
        // Optional: APP_LANGUAGE and APP_THEME steer a run without fastlane.
        let env = ProcessInfo.processInfo.environment
        if let language = env["APP_LANGUAGE"] {
            app.launchArguments += ["-AppleLanguages", "(\(language))", "-language", language, "-hasOnboarded", "YES"]
        }
        if let theme = env["APP_THEME"] { app.launchArguments += ["-theme", theme] }
        // The store artwork shows the iPad in landscape, where the days sit beside the radar.
        if UIDevice.current.userInterfaceIdiom == .pad { XCUIDevice.shared.orientation = .landscapeLeft }
        app.launch()
    }

    /// Saves for fastlane, and in the test result for runs without it.
    private func capture(_ name: String) {
        snapshot(name)
        let shot = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        shot.name = name
        shot.lifetime = .keepAlways
        add(shot)
    }

    func test_capture_app_store_screenshots() throws {
        let app = XCUIApplication()

        // ---- 1. WELCOME ----
        let welcomeCTA = app.buttons["welcome.cta"]
        if welcomeCTA.waitForExistence(timeout: 6) {
            capture("01_welcome")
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
        capture("02_radar")

        // ---- 3. LOOK AHEAD: DRAG TO THE HEAVIEST MOMENT ----
        let now = answer.label
        let timeline = app.descendants(matching: .any)["timeline"].firstMatch
        let peak = UIDevice.current.userInterfaceIdiom == .pad ? 0.485 : 0.511
        timeline.coordinate(withNormalizedOffset: CGVector(dx: 0.26, dy: 0.6))
            .press(forDuration: 0.1, thenDragTo: timeline.coordinate(withNormalizedOffset: CGVector(dx: peak, dy: 0.6)))
        XCTAssertNotEqual(answer.label, now, "The headline must follow the cursor")
        sleep(2)
        capture("03_look_ahead")

        // ---- 4. EIGHT DAYS ----
        let days = app.buttons["days.toggle"]
        let hasDrawer = days.waitForExistence(timeout: 3) // absent on iPad, where the days are always in view
        if hasDrawer {
            days.tap()
            sleep(1)
            capture("04_eight_days")
        }

        // ---- 5. ONE DAY, HOUR BY HOUR ----
        let today = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Vandaag' OR label BEGINSWITH 'Today'")).firstMatch
        XCTAssertTrue(today.waitForExistence(timeout: 5))
        today.tap()
        sleep(2)
        capture("05_hours")
        app.buttons["sheet.done"].tap()
        if hasDrawer { days.tap() }

        // ---- 6. ASK ----
        let ask = app.buttons["chat.open"]
        XCTAssertTrue(ask.waitForExistence(timeout: 5))
        ask.tap()
        let starter = app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Kan ik nu' OR label BEGINSWITH 'Can I cycle'")).firstMatch
        XCTAssertTrue(starter.waitForExistence(timeout: 5))
        starter.tap()
        // Let some tokens stream so the answer has visible content.
        sleep(4)
        capture("06_ask")
    }
}
