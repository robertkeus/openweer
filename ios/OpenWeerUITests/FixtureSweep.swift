import XCTest

/// What the app says when the weather, or the server, changes. Needs the app
/// built for android/fixtures/server.py and `TEST_RUNNER_FIXTURES=http://localhost:8099`.
/// It switches that server to another mode, so nothing else may use it meanwhile.
@MainActor
final class FixtureSweep: XCTestCase {
    private let app = XCUIApplication()
    private let springboard = XCUIApplication(bundleIdentifier: "com.apple.springboard")

    override func setUp() async throws {
        continueAfterFailure = false
        try XCTSkipIf(server == nil, "Set TEST_RUNNER_FIXTURES to the address of the fixture server")
        use("shower")
    }

    /// Rain on its way is on the lock screen with a clock time, and leaves it when it stays dry.
    func test_liveActivityComesAndGoes() {
        launch()
        XCTAssertTrue(answer.waitForExistence(timeout: 15))
        sleep(4)
        openLockScreen()
        let rain = springboard.descendants(matching: .any)
            .matching(NSPredicate(format: "label CONTAINS 'Regen om' OR label CONTAINS 'Regen tot'")).firstMatch
        let shown = rain.waitForExistence(timeout: 10)
        sleep(2) // it fades in
        attach("live-activity")
        XCTAssertTrue(shown, "No Live Activity on the lock screen")
        let followed = followedActivities()
        XCTAssertGreaterThan(followed, 0, "The server was not asked to keep the Live Activity up to date")

        use("dry")
        launch()
        XCTAssertTrue(answer.waitForExistence(timeout: 15))
        sleep(4)
        openLockScreen()
        sleep(2)
        attach("live-activity-over")
        XCTAssertFalse(rain.exists, "It stays dry, and the lock screen still says rain")
        XCTAssertEqual(followedActivities(), followed - 1, "The server still follows a Live Activity that is gone")
        use("shower")
    }

    func test_everyMode() {
        for mode in ["dry", "slow", "silent", "broken"] {
            use(mode)
            launch()
            if mode == "slow" { sleep(2); attach("slow-loading") }
            // Either an answer, or why there is none and a way to try again.
            let expected = mode == "silent" || mode == "broken" ? app.buttons["answer.retry"] : answer
            XCTAssertTrue(expected.waitForExistence(timeout: 30), "Nothing to read in mode \(mode)")
            sleep(3)
            attach(mode)
        }
        use("shower")
    }

    func test_darkAndLargeText() {
        launch(["-theme", "dark", "-UIPreferredContentSizeCategoryName", "UICTContentSizeCategoryAccessibilityL"])
        XCTAssertTrue(answer.waitForExistence(timeout: 15))
        sleep(5)
        attach("dark-large")
    }

    // MARK: Steps

    private var answer: XCUIElement { app.descendants(matching: .any)["answer"].firstMatch }

    private func launch(_ more: [String] = []) {
        app.launchArguments = ["-AppleLanguages", "(nl)", "-AppleLocale", "nl_NL", "-theme", "light", "-language", "nl",
                               "-forecastHorizon", "2", "-hasOnboarded", "YES"] + more
        app.launch()
        // Right after an install the simulator sometimes starts the app without these arguments.
        if app.buttons["welcome.cta"].waitForExistence(timeout: 1) { app.launch() }
    }

    private var server: URL? { ProcessInfo.processInfo.environment["FIXTURES"].flatMap(URL.init(string:)) }

    private func use(_ mode: String) {
        guard let url = server?.appendingPathComponent("mode/\(mode)") else { return }
        let switched = expectation(description: "The server is in mode \(mode)")
        URLSession.shared.dataTask(with: url) { _, _, error in if error == nil { switched.fulfill() } }.resume()
        wait(for: [switched], timeout: 10)
    }

    /// How many Live Activities the app has asked the server to keep up to date.
    private func followedActivities() -> Int {
        guard let url = server?.appendingPathComponent("live-activities") else { return 0 }
        var count = 0
        let answered = expectation(description: "The server lists its Live Activities")
        URLSession.shared.dataTask(with: url) { data, _, _ in
            count = data.flatMap { try? JSONSerialization.jsonObject(with: $0) as? [String: Any] }?.count ?? 0
            answered.fulfill()
        }.resume()
        wait(for: [answered], timeout: 10)
        return count
    }

    private func openLockScreen() {
        XCUIDevice.shared.press(.home)
        springboard.coordinate(withNormalizedOffset: CGVector(dx: 0.2, dy: 0.001))
            .press(forDuration: 0.1, thenDragTo: springboard.coordinate(withNormalizedOffset: CGVector(dx: 0.2, dy: 0.8)))
    }

    private func attach(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
