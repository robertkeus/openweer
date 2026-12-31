import Foundation

/// Every number, time and date the app prints. Times are always Dutch local time.
enum Fmt {
    static let timeZone = TimeZone(identifier: "Europe/Amsterdam")!

    static let calendar: Calendar = {
        var c = Calendar(identifier: .gregorian)
        c.timeZone = timeZone
        return c
    }()

    // MARK: Time

    static func time(_ date: Date) -> String { string(date, "HH:mm") }

    /// "Dinsdag 20 juli" for a `yyyy-MM-dd` date.
    static func fullDay(iso: String) -> String { day(iso, "EEEE d MMMM") }

    /// "Vandaag", "Morgen", "Donderdag" for a `yyyy-MM-dd` date.
    static func dayName(iso: String, now: Date = Date()) -> String {
        if iso == isoDay(now) { return L("Vandaag") }
        if iso == isoDay(calendar.date(byAdding: .day, value: 1, to: now) ?? now) { return L("Morgen") }
        return day(iso, "EEEE")
    }

    /// "wo"
    static func shortDay(iso: String) -> String {
        parse(iso).map { string($0, "EEE") } ?? iso
    }

    static func isoDay(_ date: Date) -> String { string(date, "yyyy-MM-dd", Locale(identifier: "en_US_POSIX")) }

    /// The `HH:mm` of an Open-Meteo local timestamp such as `2027-07-20T05:43`.
    static func clock(iso: String?) -> String? {
        guard let iso, let t = iso.firstIndex(of: "T") else { return nil }
        return String(iso[iso.index(after: t)...].prefix(5))
    }

    /// The time, with the weekday in front when it is not the same day as `now`.
    static func timeOrDay(_ date: Date, now: Date) -> String {
        calendar.isDate(date, inSameDayAs: now) ? time(date) : string(date, "EEE HH:mm")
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

    private static func string(_ date: Date, _ pattern: String,
                               _ locale: Locale = AppLanguage.shared.current.locale) -> String {
        let f = DateFormatter()
        f.locale = locale
        f.timeZone = timeZone
        f.dateFormat = pattern
        return f.string(from: date)
    }

    private static func parse(_ iso: String) -> Date? {
        let f = DateFormatter()
        f.locale = Locale(identifier: "en_US_POSIX")
        f.timeZone = timeZone
        f.dateFormat = "yyyy-MM-dd"
        return f.date(from: iso)
    }

    private static func day(_ iso: String, _ pattern: String) -> String {
        parse(iso).map { string($0, pattern).firstUppercased } ?? iso
    }
}

extension String {
    var firstUppercased: String { prefix(1).uppercased() + dropFirst() }
    var firstLowercased: String { prefix(1).lowercased() + dropFirst() }
}
