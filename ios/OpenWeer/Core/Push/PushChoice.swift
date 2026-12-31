import Foundation

/// Whether this phone wants alerts, and whether the server knows. Turning them
/// off can fail without a connection, so it counts only once the server has
/// confirmed it; until then every launch tries again.
struct PushChoice {
    enum Step: Equatable { case register, forget, nothing }

    private static let enabledKey = "pushEnabled"
    private static let forgottenKey = "pushForgotten"
    private let defaults: UserDefaults

    init(defaults: UserDefaults = .standard) { self.defaults = defaults }

    /// On until someone turns it off; without permission from iOS nothing is sent anyway.
    var isOn: Bool { defaults.object(forKey: Self.enabledKey) == nil || defaults.bool(forKey: Self.enabledKey) }

    /// What to do with this phone's token.
    var next: Step {
        if isOn { return .register }
        return defaults.bool(forKey: Self.forgottenKey) ? .nothing : .forget
    }

    func turnOn() {
        defaults.set(true, forKey: Self.enabledKey)
        defaults.removeObject(forKey: Self.forgottenKey)
    }

    func turnOff() {
        defaults.set(false, forKey: Self.enabledKey)
        defaults.removeObject(forKey: Self.forgottenKey)
    }

    /// The server no longer knows this phone.
    func markForgotten() { defaults.set(true, forKey: Self.forgottenKey) }
}
