import Foundation

/// The server follows the rain for a running Live Activity and pushes what changes.
extension APIClient {
    func followLiveActivity(_ registration: RainActivityRegistration) async throws {
        struct Body: Encodable {
            let latitude: Double
            let longitude: Double
        }
        try await putInternal("/api/live-activities/\(registration.token)",
                              body: Body(latitude: registration.latitude, longitude: registration.longitude))
    }

    func unfollowLiveActivity(token: String) async throws {
        try await deleteInternal("/api/live-activities/\(token)")
    }
}
