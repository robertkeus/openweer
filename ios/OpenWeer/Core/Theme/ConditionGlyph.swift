import SwiftUI

/// Weather as a line drawing in ink. Colour is kept for rain amounts.
struct ConditionGlyph: View {
    let kind: ConditionKind
    /// Side of the square the glyph sits in; wide glyphs may take more.
    @ScaledMetric var size: CGFloat

    init(kind: ConditionKind, size: CGFloat) {
        self.kind = kind
        _size = ScaledMetric(wrappedValue: size, relativeTo: .title2)
    }

    var body: some View {
        Image(systemName: kind.symbol)
            .font(.system(size: size * 0.85)) // one font size keeps the clouds alike; resizing would not
            .foregroundStyle(Color.owInk)
            .frame(minWidth: size, minHeight: size)
            .accessibilityHidden(true)
    }
}

extension ConditionKind {
    var symbol: String {
        switch self {
        case .clear:        return "sun.max"
        case .partlyCloudy: return "cloud.sun"
        case .cloudy:       return "cloud"
        case .fog:          return "cloud.fog"
        case .drizzle:      return "cloud.drizzle"
        case .rain:         return "cloud.rain"
        case .thunder:      return "cloud.bolt"
        case .snow:         return "cloud.snow"
        case .unknown:      return "questionmark"
        }
    }

    var name: String {
        switch self {
        case .clear:        return L("Helder")
        case .partlyCloudy: return L("Half bewolkt")
        case .cloudy:       return L("Bewolkt")
        case .fog:          return L("Mist")
        case .drizzle:      return L("Motregen")
        case .rain:         return L("Regen")
        case .thunder:      return L("Onweer")
        case .snow:         return L("Sneeuw")
        case .unknown:      return L("Onbekend")
        }
    }

    /// Maps WMO weather codes (Open-Meteo) to a condition.
    init(wmoCode code: Int?) {
        switch code {
        case nil:                       self = .unknown
        case 0, 1:                      self = .clear
        case 2:                         self = .partlyCloudy
        case 3:                         self = .cloudy
        case 45, 48:                    self = .fog
        case 51, 53, 55, 56, 57:        self = .drizzle
        case 61, 63, 65, 66, 67, 80, 81, 82: self = .rain
        case 71, 73, 75, 77, 85, 86:    self = .snow
        case 95, 96, 99:                self = .thunder
        default:                        self = .cloudy
        }
    }
}

extension CurrentWeather {
    /// "ZW 4 Bft"; nil when the station reports no wind.
    var wind: String? {
        guard let force = windSpeedBft else { return nil }
        let from = windDirectionDeg.map(Fmt.compass(degrees:)) ?? windDirectionCompass
        return [from, "\(force) Bft"].compactMap { $0 }.joined(separator: " ")
    }
}
