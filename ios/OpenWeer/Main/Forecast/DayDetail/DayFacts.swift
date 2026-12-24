import SwiftUI

/// Wind, humidity, UV and sun. A fact without data is left out.
struct DayFacts: View {
    let day: DailyForecast
    let slots: [HourlySlot]
    @Environment(\.dynamicTypeSize) private var typeSize

    private struct Fact: Identifiable {
        let name: String
        let value: String
        let note: String?
        var id: String { name }
    }

    var body: some View {
        let columns = Array(repeating: GridItem(.flexible(), spacing: 16, alignment: .top),
                            count: typeSize.isAccessibilitySize ? 1 : 2)
        LazyVGrid(columns: columns, alignment: .leading, spacing: 18) {
            ForEach([wind, humidity, uv, sun].compactMap { $0 }) { fact in
                VStack(alignment: .leading, spacing: 3) {
                    Rule.hairline
                    Text(fact.name).copy(14).foregroundStyle(Color.owMuted).padding(.top, 5)
                    Text(fact.value).display(24).monospacedDigit()
                    if let note = fact.note { Text(note).copy(14).foregroundStyle(Color.owMuted) }
                }
                .accessibilityElement(children: .combine)
            }
        }
        .foregroundStyle(Color.owInk)
    }

    private var wind: Fact? {
        guard let peak = slots.compactMap(\.windSpeedKph).max() ?? day.windMaxKph else { return nil }
        let from = (Self.meanDirection(slots.compactMap(\.windDirectionDeg)) ?? day.windDirectionDeg.map(Double.init))
            .map(Fmt.compass(degrees:))
        let gusts = slots.compactMap(\.windGustsKph).max().flatMap { $0 > 0 ? L("stoten \(Int($0.rounded()))") : nil }
        let note = [from, gusts].compactMap { $0 }.joined(separator: ", ")
        return Fact(name: L("Wind"), value: L("\(Int(peak.rounded())) km/u"), note: note.isEmpty ? nil : note)
    }

    private var humidity: Fact? {
        let values = slots.compactMap(\.relativeHumidityPct).map(Double.init)
        guard let low = values.min(), let high = values.max() else { return nil }
        let mean = values.reduce(0, +) / Double(values.count)
        return Fact(name: L("Vochtigheid"), value: Fmt.percent(mean),
                    note: L("\(Fmt.percent(low)) tot \(Fmt.percent(high))"))
    }

    private var uv: Fact? {
        guard let peak = slots.compactMap(\.uvIndex).max() else { return nil }
        let word: String
        switch peak {
        case ..<3:  word = L("Laag")
        case ..<6:  word = L("Matig")
        case ..<8:  word = L("Hoog")
        case ..<11: word = L("Zeer hoog")
        default:    word = L("Extreem")
        }
        return Fact(name: L("UV-index"), value: "\(Int(peak.rounded()))", note: word)
    }

    private var sun: Fact? {
        guard let up = Fmt.clock(iso: day.sunrise) else { return nil }
        return Fact(name: L("Zon"), value: up, note: Fmt.clock(iso: day.sunset).map { L("Onder \($0)") })
    }

    /// Circular mean: 350° and 10° average to north, not south.
    static func meanDirection(_ degrees: [Int]) -> Double? {
        guard !degrees.isEmpty else { return nil }
        let radians = degrees.map { Double($0) * .pi / 180 }
        return atan2(radians.map(sin).reduce(0, +), radians.map(cos).reduce(0, +)) * 180 / .pi
    }
}
