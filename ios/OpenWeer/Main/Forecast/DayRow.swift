import SwiftUI

/// One day: name, sky, rain, warmest and coldest.
struct DayRow: View {
    let day: DailyForecast
    let zone: TimeZone
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        Group {
            if typeSize.isAccessibilitySize {
                VStack(alignment: .leading, spacing: 8) {
                    HStack { name; Spacer(); high; low }
                    HStack(spacing: 16) { glyph; rain }
                }
                .padding(.vertical, 12)
            } else {
                HStack(spacing: 0) {
                    name.frame(width: 104, alignment: .leading)
                    glyph.frame(width: 44, alignment: .leading)
                    rain.frame(maxWidth: .infinity, alignment: .leading)
                    high.frame(width: 50, alignment: .trailing)
                    low.frame(width: 44, alignment: .trailing)
                }
            }
        }
        .lineLimit(1)
        .minimumScaleFactor(0.6)
        .foregroundStyle(Color.owInk)
        .frame(maxWidth: .infinity, minHeight: 54)
        .contentShape(Rectangle())
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(spoken)
        .accessibilityAddTraits(.isButton)
    }

    private var kind: ConditionKind { ConditionKind(wmoCode: day.weatherCode) }
    private var name: some View { Text(Fmt.dayName(iso: day.date, in: zone)).copy(16, .medium) }
    private var glyph: some View { ConditionGlyph(kind: kind, size: 24) }

    private var rain: some View {
        HStack(spacing: 8) {
            if let mm = day.precipitationSumMm {
                Dot(color: RainClass.color(RainClass.level(dayTotalMm: mm)))
                Text(Fmt.rainAmount(mm)).copy(14)
                    .foregroundStyle(RainClass.level(dayTotalMm: mm) == 0 ? Color.owMuted : Color.owInk)
            }
        }
    }

    private var high: some View {
        Text(day.temperatureMaxC.map(Fmt.temperature) ?? "–").display(20).monospacedDigit()
    }

    private var low: some View {
        Text(day.temperatureMinC.map(Fmt.temperature) ?? "–").copy(16).monospacedDigit()
            .foregroundStyle(Color.owMuted)
    }

    private var spoken: String {
        [Fmt.dayName(iso: day.date, in: zone), kind.name, day.precipitationSumMm.map(Fmt.rainAmount),
         day.temperatureMaxC.map { L("maximaal \(Fmt.temperature($0))") },
         day.temperatureMinC.map { L("minimaal \(Fmt.temperature($0))") }]
            .compactMap { $0 }.joined(separator: ", ")
    }
}
