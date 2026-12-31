import SwiftUI

struct ForecastMedium: View {
    let entry: WidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            WidgetHead(text: entry.placeAndAnswer)
            Spacer(minLength: 8)
            HStack(alignment: .top, spacing: 10) {
                ForEach(Array((entry.forecast?.days ?? []).prefix(5).enumerated()), id: \.element.id) { i, day in
                    ForecastDayColumn(day: day, zone: entry.timeZone, isFirst: i == 0)
                }
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }
}

struct ForecastLarge: View {
    let entry: WidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            WidgetHead(text: entry.placeAndAnswer)
            VStack(spacing: 0) {
                ForEach(Array((entry.forecast?.days ?? []).prefix(8).enumerated()), id: \.element.id) { i, day in
                    Rule(color: i == 0 ? .owInk : .owLine)
                    ForecastDayRow(day: day, zone: entry.timeZone)
                }
            }
            .padding(.top, 16)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }
}

/// Today is marked with a heavy line, like a tab.
private struct ForecastDayColumn: View {
    let day: DailyForecast
    let zone: TimeZone
    let isFirst: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            (isFirst ? Color.owInk : Color.owLine).frame(height: isFirst ? 4 : 1).frame(height: 4, alignment: .top)
            Text(isFirst ? Fmt.dayName(iso: day.date, in: zone) : Fmt.shortDay(iso: day.date))
                .copy(13, .medium)
                .minimumScaleFactor(0.7)
                .padding(.top, 5)
            ConditionGlyph(kind: ConditionKind(wmoCode: day.weatherCode), size: 22).padding(.top, 5)
            Text(day.temperatureMaxC.map(Fmt.temperature) ?? "–").display(26).monospacedDigit().padding(.top, 4)
            RainAmount(day: day, size: 12, dot: 8, gap: 5).padding(.top, 4)
        }
        .lineLimit(1)
        .foregroundStyle(Color.owInk)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

private struct ForecastDayRow: View {
    let day: DailyForecast
    let zone: TimeZone

    var body: some View {
        HStack(spacing: 0) {
            Text(Fmt.dayName(iso: day.date, in: zone)).copy(14, .medium).frame(width: 100, alignment: .leading)
            ConditionGlyph(kind: ConditionKind(wmoCode: day.weatherCode), size: 21).frame(width: 44, alignment: .leading)
            RainAmount(day: day, size: 14, dot: 8, gap: 7).frame(maxWidth: .infinity, alignment: .leading)
            Text(day.temperatureMaxC.map(Fmt.temperature) ?? "–").copy(16, .medium).frame(width: 46, alignment: .trailing)
            Text(day.temperatureMinC.map(Fmt.temperature) ?? "–").copy(14).foregroundStyle(Color.owMuted)
                .frame(width: 42, alignment: .trailing)
        }
        .monospacedDigit()
        .lineLimit(1)
        .minimumScaleFactor(0.7)
        .foregroundStyle(Color.owInk)
        .frame(maxHeight: 37)
        .accessibilityElement(children: .combine)
    }
}

private struct RainAmount: View {
    let day: DailyForecast
    let size: CGFloat
    let dot: CGFloat
    let gap: CGFloat

    var body: some View {
        if let mm = day.precipitationSumMm {
            let level = RainClass.level(dayTotalMm: mm)
            HStack(spacing: gap) {
                Dot(color: RainClass.color(level), side: dot)
                Text(Fmt.rainAmount(mm)).copy(size).minimumScaleFactor(0.7)
                    .foregroundStyle(level == 0 ? Color.owMuted : Color.owInk)
            }
        }
    }
}
