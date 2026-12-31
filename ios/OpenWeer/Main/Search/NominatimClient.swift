import Foundation
import CoreLocation

struct NominatimResult: Identifiable, Hashable, Sendable {
    let id: String
    let displayName: String
    let shortName: String
    let coordinate: CLLocationCoordinate2D

    /// The two administrative parts after the name: "Stichtse Vecht, Utrecht".
    var region: String? {
        let parts = displayName.split(separator: ",").dropFirst()
            .map { $0.trimmingCharacters(in: .whitespaces) }
            .filter { !$0.lowercased().contains("nederland") }
        return parts.isEmpty ? nil : parts.prefix(2).joined(separator: ", ")
    }

    func hash(into hasher: inout Hasher) {
        hasher.combine(id)
    }
    static func == (lhs: NominatimResult, rhs: NominatimResult) -> Bool { lhs.id == rhs.id }
}

/// Tiny client for the Nominatim /search endpoint, restricted to the Netherlands, Belgium and Germany.
/// Same contract the web app uses (per CLAUDE.md SSRF allowlist).
struct NominatimClient {
    static let host = "https://nominatim.openstreetmap.org"

    func search(_ query: String) async throws -> [NominatimResult] {
        let trimmed = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard trimmed.count >= 2 else { return [] }
        var components = URLComponents(string: "\(Self.host)/search")!
        components.queryItems = [
            URLQueryItem(name: "q", value: trimmed),
            URLQueryItem(name: "format", value: "jsonv2"),
            URLQueryItem(name: "addressdetails", value: "1"),
            URLQueryItem(name: "limit", value: "8"),
            URLQueryItem(name: "countrycodes", value: "nl,be,de"),
            URLQueryItem(name: "accept-language", value: "nl"),
        ]
        guard let url = components.url else { return [] }

        var req = URLRequest(url: url)
        req.setValue("OpenWeer iOS (mail@openweer.nl)", forHTTPHeaderField: "User-Agent")
        req.setValue("application/json", forHTTPHeaderField: "Accept")

        let (data, response) = try await URLSession.shared.data(for: req)
        guard let http = response as? HTTPURLResponse, (200..<300).contains(http.statusCode) else {
            return []
        }
        return Self.places(from: data)
    }

    /// The places in an answer that lie within the radar, each once.
    static func places(from data: Data) -> [NominatimResult] {
        let raw = (try? JSONSerialization.jsonObject(with: data) as? [[String: Any]]) ?? []
        let found = raw.compactMap { dict -> NominatimResult? in
            guard let osmId = dict["place_id"].flatMap({ "\($0)" }),
                  let latStr = dict["lat"] as? String, let lat = Double(latStr),
                  let lonStr = dict["lon"] as? String, let lon = Double(lonStr) else {
                return nil
            }
            let coord = CLLocationCoordinate2D(latitude: lat, longitude: lon)
            guard RadarCoverage.contains(coord) else { return nil }
            let display = dict["display_name"] as? String ?? "—"
            let short = (dict["name"] as? String)
                ?? shortenDisplayName(display)
            return NominatimResult(id: osmId, displayName: display,
                                    shortName: short, coordinate: coord)
        }
        return found.reduce(into: []) { kept, place in
            if !kept.contains(where: { isSamePlace($0, place) }) { kept.append(place) }
        }
    }

    /// OpenStreetMap lists a town, its district and its municipality apart.
    /// A namesake more than about 10 km away is another place.
    private static func isSamePlace(_ a: NominatimResult, _ b: NominatimResult) -> Bool {
        a.shortName.lowercased() == b.shortName.lowercased()
            && abs(a.coordinate.latitude - b.coordinate.latitude) < 0.1
            && abs(a.coordinate.longitude - b.coordinate.longitude) < 0.1
    }

    private static func shortenDisplayName(_ s: String) -> String {
        s.split(separator: ",", maxSplits: 1).first.map(String.init) ?? s
    }
}
