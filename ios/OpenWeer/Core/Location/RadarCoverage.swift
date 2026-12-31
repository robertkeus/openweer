import CoreLocation

/// Where the server answers: one box around the Netherlands, Belgium and Germany,
/// and one around the United Kingdom.
enum RadarCoverage {
    private struct Box {
        let latitudes: ClosedRange<Double>
        let longitudes: ClosedRange<Double>

        func contains(_ c: CLLocationCoordinate2D) -> Bool {
            latitudes.contains(c.latitude) && longitudes.contains(c.longitude)
        }
    }

    private static let mainland = Box(latitudes: 47.2...55.1, longitudes: 2.4...15.1)
    private static let britain = Box(latitudes: 49.8...60.9, longitudes: -8.7...2.4)

    static func contains(_ c: CLLocationCoordinate2D) -> Bool {
        mainland.contains(c) || britain.contains(c)
    }

    /// The edge the two boxes share belongs to the mainland.
    fileprivate static func isBritish(_ c: CLLocationCoordinate2D) -> Bool {
        britain.contains(c) && !mainland.contains(c)
    }
}

extension CLLocationCoordinate2D {
    /// In the box around the United Kingdom.
    var isInUnitedKingdom: Bool { RadarCoverage.isBritish(self) }

    /// The clock on the wall there: every time the app prints about a place is in this zone.
    var timeZone: TimeZone { isInUnitedKingdom ? .london : .amsterdam }
}

extension TimeZone {
    static let amsterdam = TimeZone(identifier: "Europe/Amsterdam")!
    static let london = TimeZone(identifier: "Europe/London")!
}
