import Foundation
import UIKit
import UserNotifications
import os

@MainActor
final class PushService: NSObject, UNUserNotificationCenterDelegate {
    static let shared = PushService()

    private let log = Logger(subsystem: "nl.openweer.app", category: "push")
    private let choice = PushChoice()
    private(set) var deviceToken: String?

    private override init() { super.init() }

    func requestAuthorizationAndRegister() async -> Bool {
        do {
            let granted = try await UNUserNotificationCenter.current()
                .requestAuthorization(options: [.alert, .sound, .badge])
            if granted {
                choice.turnOn()
                UIApplication.shared.registerForRemoteNotifications()
            }
            return granted
        } catch {
            log.error("notification authorization failed: \(error.localizedDescription)")
            return false
        }
    }

    /// At launch: APNs may have rotated the token, or an earlier opt-out may
    /// not have reached the server yet. Both need the current token.
    func refreshAtLaunch() async {
        switch choice.next {
        case .register:
            guard await currentAuthorizationStatus() == .authorized else { return }
            UIApplication.shared.registerForRemoteNotifications()
        case .forget:
            UIApplication.shared.registerForRemoteNotifications()
        case .nothing:
            break
        }
    }

    /// Called from `AppDelegate` once APNs hands us a token. Registers the
    /// device with the backend and triggers an immediate favorites sync so
    /// the server has the latest set the moment a token exists.
    func handleRegistered(token: String) async {
        guard choice.isOn else { return await forget(token) }
        deviceToken = token
        log.debug("registered APNs token len=\(token.count)")
        let appVersion = Bundle.main.infoDictionary?["CFBundleShortVersionString"] as? String
        do {
            _ = try await APIClient.shared.registerDevice(
                token: token,
                language: AppLanguage.shared.current,
                appVersion: appVersion
            )
            // Turned off in the meantime: this answer may have come after the opt-out.
            guard choice.isOn else { return await forget(token) }
            await FavoritesSync.shared.syncNow()
        } catch {
            log.error("device registration failed: \(error.localizedDescription)")
        }
    }

    func handleRegistrationFailure(_ error: Error) {
        // The iOS Simulator stubs out APNs and `registerForRemoteNotifications`
        // always fails on it with `com.apple.push-error` code 7 / errno 6
        // ("no such device or address") — it's noise, not a real fault.
        // Push works on a real device. Downgrade the log level on simulator so
        // it doesn't clutter Xcode's console.
#if targetEnvironment(simulator)
        log.debug("APNs registration unavailable in simulator: \(error.localizedDescription, privacy: .public)")
#else
        log.error("APNs registration failed: \(error.localizedDescription, privacy: .public)")
#endif
    }

    /// Current iOS notification authorization status for the app.
    func currentAuthorizationStatus() async -> UNAuthorizationStatus {
        await UNUserNotificationCenter.current().notificationSettings().authorizationStatus
    }

    enum EnableResult {
        /// Permission granted and `registerForRemoteNotifications` was kicked off.
        case enabled
        /// User declined the system prompt this run.
        case denied
        /// Previously denied — caller must guide the user to iOS Settings.
        case needsSystemSettings
    }

    /// Turning the in-app toggle ON. Handles the three states (not yet asked,
    /// granted, previously denied) so the UI can show the right affordance.
    func enableFromSettings() async -> EnableResult {
        let status = await currentAuthorizationStatus()
        switch status {
        case .notDetermined:
            let granted = await requestAuthorizationAndRegister()
            return granted ? .enabled : .denied
        case .denied:
            return .needsSystemSettings
        case .authorized, .provisional, .ephemeral:
            choice.turnOn()
            UIApplication.shared.registerForRemoteNotifications()
            return .enabled
        @unknown default:
            return .denied
        }
    }

    /// Called when the user turns alerts off. When the server cannot be reached,
    /// `refreshAtLaunch` tries again.
    func unsubscribe() async {
        choice.turnOff()
        guard let token = deviceToken else { return UIApplication.shared.registerForRemoteNotifications() }
        await forget(token)
    }

    private func forget(_ token: String) async {
        deviceToken = nil
        FavoritesStore.shared.markUnsynced() // the server forgets them along with the phone
        do {
            try await APIClient.shared.deleteDevice(token: token)
            confirmForgotten()
        } catch APIError.http(status: 404, path: _, body: _) {
            confirmForgotten()
        } catch {
            log.error("unsubscribe failed: \(error.localizedDescription)")
        }
    }

    /// Someone may have turned alerts back on while the request was under way.
    private func confirmForgotten() {
        if choice.isOn {
            UIApplication.shared.registerForRemoteNotifications()
        } else {
            choice.markForgotten()
        }
    }

    // MARK: - UNUserNotificationCenterDelegate

    nonisolated func userNotificationCenter(
        _ center: UNUserNotificationCenter,
        willPresent notification: UNNotification
    ) async -> UNNotificationPresentationOptions {
        [.banner, .sound]
    }
}
