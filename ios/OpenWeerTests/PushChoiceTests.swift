import XCTest
@testable import OpenWeer

final class PushChoiceTests: XCTestCase {
    private let suite = "PushChoiceTests"
    private lazy var choice = PushChoice(defaults: UserDefaults(suiteName: suite)!)

    override func setUp() { UserDefaults().removePersistentDomain(forName: suite) }
    override func tearDown() { UserDefaults().removePersistentDomain(forName: suite) }

    func test_onUntilTurnedOff() {
        XCTAssertEqual(choice.next, .register)
    }

    /// Off has to stay off after a restart, and reach the server even if it failed at first.
    func test_offStaysOff() {
        choice.turnOff()
        XCTAssertFalse(choice.isOn)
        XCTAssertEqual(choice.next, .forget)
        choice.markForgotten()
        XCTAssertEqual(choice.next, .nothing)
    }

    func test_onAgain() {
        choice.turnOff()
        choice.markForgotten()
        choice.turnOn()
        XCTAssertEqual(choice.next, .register)
        choice.turnOff()
        XCTAssertEqual(choice.next, .forget)
    }
}

final class ChatMarkdownTests: XCTestCase {
    /// The words of a link could name one address and open another.
    @MainActor func test_linksAreOnlyWords() {
        let text = ChatTurn.markdown("**Droog**, zegt [KNMI](https://evil.example)")
        XCTAssertEqual(String(text.characters), "Droog, zegt KNMI")
        XCTAssertTrue(text.runs.allSatisfy { $0.link == nil })
    }
}
