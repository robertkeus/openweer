import Foundation

/// Every number, time and date the app prints. Times are local to the place they
/// are about, so whoever asks for one says in which zone; see `CLLocationCoordinate2D.timeZone`.
enum Fmt {
    // MARK: Time

    static func time(_ date: Date, in zone: TimeZone) -> String { string(date, "HH:mm", zone) }

    /// "Vandaag", "Morgen", "Donderdag" for a `yyyy-MM-dd` date.
    static func dayName(iso: String, in zone: TimeZone, now: Date = Date()) -> String {
        if iso == isoDay(now, in: zone) { return L("Vandaag") }
        var calendar = Calendar(identifier: .gregorian)
        calendar.timeZone = zone
        if iso == isoDay(calendar.date(byAdding: .day, value: 1, to: now) ?? now, in: zone) { return L("Morgen") }
        return parse(iso).map { string($0, "EEEE", .gmt).firstUppercased } ?? iso
    }

    /// "wo"
    static func shortDay(iso: String) -> String {
        parse(iso).map { string($0, "EEE", .gmt) } ?? iso
    }

    static func isoDay(_ date: Date, in zone: TimeZone) -> String {
        string(date, "yyyy-MM-dd", zone, Locale(identifier: "en_US_POSIX"))
    }

    /// The `HH:mm` of an Open-Meteo local timestamp such as `2027-07-20T05:43`.
    static func clock(iso: String?) -> String? {
        guard let iso, let t = iso.firstIndex(of: "T") else { return nil }
        return String(iso[iso.index(after: t)...].prefix(5))
    }

    /// The time, with the weekday in front when it is not the same day as `now`.
    static func timeOrDay(_ date: Date, now: Date, in zone: TimeZone) -> String {
        isoDay(date, in: zone) == isoDay(now, in: zone) ? time(date, in: zone) : string(date, "EEE HH:mm", zone)
    }

    // MARK: Numbers

    /// One decimal with a decimal comma: "5,2".
    static func decimal(_ value: Double) -> String {
        String(format: "%.1f", locale: AppLanguage.shared.current.locale, value)
    }

    static func millimetres(_ value: Double) -> String { L("\(decimal(value)) mm") }

    /// "1,7 mm" or "Droog"
    static func rainAmount(_ mm: Double) -> String { mm >= 0.1 ? millimetres(mm) : L("Droog") }

    static func rate(_ value: Double) -> String { L("\(decimal(value)) mm/u") }

    /// "19°" with a true minus sign, never "−0°".
    static func temperature(_ value: Double) -> String {
        let whole = Self.whole(value)
        return (whole < 0 ? "−" : "") + "\(abs(whole))°"
    }

    static func percent(_ value: Double) -> String { "\(whole(value))%" }

    /// A rounded number. `Int(_:)` stops the app when a faulty answer holds a number too big for it.
    static func whole(_ value: Double) -> Int { Int(min(max(value.rounded(), -99_999), 99_999)) }

    static func compass(degrees: Double) -> String {
        let points = [L("N"), L("NO"), L("O"), L("ZO"), L("Z"), L("ZW"), L("W"), L("NW")]
        let turned = (degrees.truncatingRemainder(dividingBy: 360) + 360).truncatingRemainder(dividingBy: 360)
        return points[Int((turned / 45).rounded()) % 8]
    }

    /// "drie kwartier", "25 minuten"
    static func duration(minutes: Int) -> String {
        switch minutes {
        case 15: return L("een kwartier")
        case 30: return L("een half uur")
        case 45: return L("drie kwartier")
        case 60: return L("een uur")
        case 75: return L("vijf kwartier")
        case 90: return L("anderhalf uur")
        case 120: return L("twee uur")
        default: return L("\(minutes) minuten")
        }
    }

    // MARK: Private

    private static func string(_ date: Date, _ pattern: String, _ zone: TimeZone,
                               _ locale: Locale = AppLanguage.shared.current.locale) -> String {
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = zone
        f.dateFormat = pattern
        return f.string(from: date)
    }

    /// A calendar day has no zone. Read and written in GMT it stays the same day.
    private static func parse(_ iso: String) -> Date? {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = .gmt
        f.dateFormat = "yyyy-MM-dd"
        return f.date(from: iso)
    }
}

extension String {
    var firstUppercased: String { prefix(1).uppercased() + dropFirst() }
    var firstLowercased: String { prefix(1).lowercased() + dropFirst() }
}

extension Date {
    /// On the hour or half past. The same on every clock the app shows: their zones differ by whole hours.
    var isHalfHour: Bool { Int(timeIntervalSince1970) / 60 % 30 == 0 }

    func isSameHour(as other: Date) -> Bool {
        Int(timeIntervalSince1970) / 3600 == Int(other.timeIntervalSince1970) / 3600
    }
}
