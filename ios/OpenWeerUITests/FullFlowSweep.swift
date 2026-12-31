import XCTest

/// Walks every screen, checks that it does its job, and attaches a screenshot
/// of each. Set `TEST_RUNNER_THEME=dark` to sweep the dark theme.
@MainActor
final class FullFlowSweep: XCTestCase {
    private let app = XCUIApplication()

    override func setUp() async throws {
        continueAfterFailure = false
    }

    /// Every test starts from the same settings, whatever the one before it chose.
    private func launch(onboarded: Bool) {
        let theme = ProcessInfo.processInfo.environment["THEME"] ?? "light"
        app.launchArguments = ["-AppleLanguages", "(nl)", "-AppleLocale", "nl_NL", "-theme", theme,
                               "-language", "nl", "-forecastHorizon", "2",
                               "-hasOnboarded", onboarded ? "YES" : "NO"]
        app.launch()
    }

    func test_onboarding() {
        launch(onboarded: false)
        XCTAssertTrue(app.buttons["welcome.cta"].waitForExistence(timeout: 8))
        attach("welcome")
        app.buttons["welcome.cta"].tap()
        XCTAssertTrue(app.buttons["location.skip"].waitForExistence(timeout: 5))
        attach("location")
        app.buttons["location.skip"].tap()
        XCTAssertTrue(app.buttons["push.skip"].waitForExistence(timeout: 5))
        attach("push")
    }

    func test_radar_scrubAndDays() {
        launch(onboarded: true)
        let answer = app.descendants(matching: .any)["answer"].firstMatch
        XCTAssertTrue(answer.waitForExistence(timeout: 15), "No answer on the radar")
        sleep(6) // tiles
        attach("main")
        let recenter = app.buttons["location.recenter"].frame
        XCTAssertLessThanOrEqual(recenter.maxX, app.frame.maxX, "The location button runs off the screen")
        let now = answer.label

        // 40 minutes ahead: column 14 of 31, after the axis.
        let timeline = app.descendants(matching: .any)["timeline"].firstMatch
        let start = timeline.coordinate(withNormalizedOffset: CGVector(dx: 0.26, dy: 0.6))
        start.press(forDuration: 0.1, thenDragTo: timeline.coordinate(withNormalizedOffset: CGVector(dx: 0.511, dy: 0.6)))
        XCTAssertNotEqual(answer.label, now, "The headline must follow the cursor")
        sleep(2)
        attach("scrub")

        let drawer = app.buttons["days.toggle"]
        if drawer.exists { sweepDrawer(drawer) } // where there is room, the days stand next to the radar

        app.buttons.matching(NSPredicate(format: "label BEGINSWITH 'Vandaag'")).firstMatch.tap()
        XCTAssertTrue(app.staticTexts["Vochtigheid"].firstMatch.waitForExistence(timeout: 8)
                      || app.staticTexts.matching(NSPredicate(format: "label BEGINSWITH 'Vochtigheid'")).count > 0)
        sleep(1)
        attach("day")
        app.buttons["sheet.done"].tap()
    }

    private func sweepDrawer(_ drawer: XCUIElement) {
        drawer.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5))
            .press(forDuration: 0.1, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.5, dy: 0.5)))
        sleep(2)
        attach("days-half")
        XCTAssertLessThan(drawer.frame.minY, app.frame.height * 0.7)
        drawer.tap() // half to peek
        sleep(1)
        drawer.tap() // peek to full
        sleep(1)
        attach("days")
    }

    func test_radar_playHorizonAndPan() {
        launch(onboarded: true)
        let answer = app.descendants(matching: .any)["answer"].firstMatch
        XCTAssertTrue(answer.waitForExistence(timeout: 15))

        // Playback moves the cursor and stops where it is.
        app.buttons["Afspelen"].tap()
        sleep(2)
        app.buttons["Pauze"].tap()
        let timeline = app.descendants(matching: .any)["timeline"].firstMatch
        XCTAssertFalse((timeline.value as? String ?? "").contains("Radarmeting"), "Playback did not leave now")

        // A longer horizon adds the hourly model at the end.
        app.buttons["timeline.horizon"].tap()
        app.buttons["24 uur vooruit"].tap()
        timeline.coordinate(withNormalizedOffset: CGVector(dx: 0.97, dy: 0.6)).tap()
        XCTAssertTrue((timeline.value as? String ?? "").contains("per uur"), "No hourly frames at the end")
        sleep(3)
        attach("horizon-24")

        // Panning the map picks another place.
        XCTAssertTrue(app.staticTexts["Amsterdam"].exists)
        let map = app.coordinate(withNormalizedOffset: CGVector(dx: 0.25, dy: 0.4))
        map.press(forDuration: 0.05, thenDragTo: app.coordinate(withNormalizedOffset: CGVector(dx: 0.05, dy: 0.4)))
        let left = expectation(for: NSPredicate(format: "exists == false"), evaluatedWith: app.staticTexts["Amsterdam"])
        wait(for: [left], timeout: 10)
        XCTAssertTrue(answer.waitForExistence(timeout: 10))
        sleep(2)
        attach("panned")
    }

    func test_languageSwitchesAtOnce() {
        launch(onboarded: true)
        XCTAssertTrue(app.buttons["settings.open"].waitForExistence(timeout: 12))
        app.buttons["settings.open"].tap()
        app.buttons["settings.language"].tap()
        app.buttons["English"].tap()
        XCTAssertTrue(app.staticTexts["Settings"].waitForExistence(timeout: 5))
        attach("settings-english")
        app.buttons["sheet.done"].tap()
        sleep(1)
        attach("main-english")
        app.buttons["settings.open"].tap()
        app.buttons["settings.language"].tap()
        app.buttons["Dutch"].tap()
        XCTAssertTrue(app.staticTexts["Instellingen"].waitForExistence(timeout: 5))
    }

    func test_ask() {
        launch(onboarded: true)
        XCTAssertTrue(app.buttons["chat.open"].waitForExistence(timeout: 12))
        app.buttons["chat.open"].tap()
        let starter = app.buttons["Kan ik nu fietsen?"]
        XCTAssertTrue(starter.waitForExistence(timeout: 5))
        attach("ask-empty")
        starter.tap()
        XCTAssertTrue(app.staticTexts["Ook handig"].waitForExistence(timeout: 30), "The answer never finished")
        sleep(1)
        attach("ask")

        let field = app.descendants(matching: .any)["chat.input"].firstMatch
        field.tap()
        field.typeText("Blijft het droog?")
        sleep(1)
        XCTAssertTrue(app.buttons["chat.send"].isHittable, "The keyboard covers the field")
        attach("ask-keyboard")
    }

    func test_searchFavoritesSettings() {
        launch(onboarded: true)
        XCTAssertTrue(app.buttons["location.search.open"].waitForExistence(timeout: 12))
        app.buttons["location.search.open"].tap()
        XCTAssertTrue(app.buttons["location.preset.rotterdam"].waitForExistence(timeout: 5))
        sleep(2)
        attach("search")
        app.buttons["sheet.done"].tap()

        app.buttons["favorites.open"].tap()
        for (slug, name) in [("amsterdam", "Thuis"), ("utrecht", "Werk"), ("arnhem", "Oma")] {
            addFavorite(slug: slug, name: name)
        }
        sleep(2)
        attach("favorites")

        app.buttons.matching(NSPredicate(format: "label CONTAINS 'Thuis'")).firstMatch.tap()
        let quiet = app.switches["Niet storen"].exists ? app.switches["Niet storen"] : app.buttons["Niet storen"]
        XCTAssertTrue(quiet.waitForExistence(timeout: 5))
        quiet.tap()
        sleep(1)
        attach("favorite-edit")
        app.buttons["favorite.edit.save"].tap()

        for name in ["Thuis", "Werk", "Oma"] { deleteFavorite(name) }
        XCTAssertFalse(app.buttons["favorites.row"].exists)
        attach("favorites-empty")
        app.buttons["sheet.done"].firstMatch.tap()

        app.buttons["settings.open"].tap()
        XCTAssertTrue(app.buttons["settings.theme"].waitForExistence(timeout: 5))
        sleep(1)
        attach("settings")
    }

    // MARK: Steps

    private func addFavorite(slug: String, name: String) {
        app.buttons["favorites.add"].tap()
        let place = app.buttons["location.preset.\(slug)"]
        XCTAssertTrue(place.waitForExistence(timeout: 5))
        if !place.isHittable { app.swipeUp() }
        place.tap()
        let row = app.buttons.matching(identifier: "favorites.row")
            .matching(NSPredicate(format: "label CONTAINS[c] %@", slug)).firstMatch
        XCTAssertTrue(row.waitForExistence(timeout: 5))
        sleep(1)
        row.tap()
        let label = app.textFields["favorite.edit.label"]
        XCTAssertTrue(label.waitForExistence(timeout: 5))
        label.tap()
        label.typeText(String(repeating: XCUIKeyboardKey.delete.rawValue, count: 14) + name)
        app.buttons["favorite.edit.save"].tap()
        sleep(1)
    }

    private func deleteFavorite(_ name: String) {
        app.buttons.matching(NSPredicate(format: "label CONTAINS %@", name)).firstMatch.tap()
        XCTAssertTrue(app.buttons["favorite.edit.delete"].waitForExistence(timeout: 5))
        app.buttons["favorite.edit.delete"].tap()
        let confirm = app.buttons.matching(NSPredicate(format: "label == 'Verwijder favoriet'"))
        XCTAssertTrue(confirm.element(boundBy: 1).waitForExistence(timeout: 5))
        confirm.element(boundBy: 1).tap()
        sleep(1)
    }

    private func attach(_ name: String) {
        let attachment = XCTAttachment(screenshot: XCUIScreen.main.screenshot())
        attachment.name = name
        attachment.lifetime = .keepAlways
        add(attachment)
    }
}
