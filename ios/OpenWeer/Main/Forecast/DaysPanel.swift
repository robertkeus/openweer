import SwiftUI

/// The weather now and the next eight days.
struct DaysPanel: View {
    @Environment(AppState.self) private var appState
    let forecastFailed: Bool
    let onRetry: () -> Void
    let onSelect: (DailyForecast) -> Void

    var body: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 0) {
                if let weather = appState.weather { CurrentConditions(weather: weather.current) }
                days
            }
            .padding(.horizontal, 20)
            .padding(.bottom, 24)
        }
        .background(Color.owPaper)
    }

    @ViewBuilder
    private var days: some View {
        VStack(spacing: 0) {
            Rule()
            HStack {
                Text(L("Komende dagen")).foregroundStyle(Color.owInk).accessibilityAddTraits(.isHeader)
                Spacer()
                Text(L("Max. en min.")).foregroundStyle(Color.owMuted)
            }
            .label()
            .lineLimit(1)
            .minimumScaleFactor(0.6)
            .frame(minHeight: 41)
            if let forecast = appState.forecast {
                ForEach(forecast.days) { day in
                    Rule.hairline
                    Button { onSelect(day) } label: { DayRow(day: day, zone: appState.coordinate.timeZone) }
                        .buttonStyle(.plain)
                        .accessibilityHint(L("Toont deze dag per uur"))
                }
            } else if forecastFailed {
                Rule.hairline
                Text(L("De verwachting laadt niet."))
                    .copy(16)
                    .foregroundStyle(Color.owInk)
                    .frame(maxWidth: .infinity, alignment: .leading)
                    .padding(.vertical, 20)
                WideButton(title: L("Nu opnieuw proberen"), symbol: "arrow.clockwise", action: onRetry)
            } else {
                ForEach(0..<8, id: \.self) { _ in
                    Rule.hairline
                    HStack {
                        Skeleton(width: 84, height: 14)
                        Spacer()
                        Skeleton(width: 60, height: 14)
                    }
                    .frame(height: 54)
                }
            }
        }
        .padding(.top, appState.weather == nil ? 20 : 44)
    }
}

/// The station's report: sky, temperature, and up to three facts.
private struct CurrentConditions: View {
    let weather: CurrentWeather
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            SkyHeadline(kind: weather.condition, temperature: weather.temperatureC, spacing: 14,
                        note: weather.feelsLikeC.map { L("Voelt als \(Fmt.temperature($0))") })
                .frame(minHeight: 92)
            let layout = typeSize.isAccessibilitySize
                ? AnyLayout(VStackLayout(alignment: .leading, spacing: 12))
                : AnyLayout(HStackLayout(alignment: .top, spacing: 12))
            layout {
                if let wind = weather.wind { fact(L("Wind"), wind) }
                if let humidity = weather.humidityPct { fact(L("Vochtigheid"), Fmt.percent(humidity)) }
                if let rain = weather.rainfall24hMm { fact(L("Regen 24 u"), Fmt.millimetres(rain)) }
            }
        }
        .foregroundStyle(Color.owInk)
        .padding(.top, 4)
    }

    private func fact(_ name: String, _ value: String) -> some View {
        VStack(alignment: .leading, spacing: 0) {
            Rule.hairline
            Text(name).copy(14).foregroundStyle(Color.owMuted).padding(.top, 7)
            Text(value).copy(16, .medium).padding(.top, 5)
        }
        .lineLimit(1)
        .minimumScaleFactor(0.7)
        .frame(maxWidth: .infinity, alignment: .leading)
        .accessibilityElement(children: .combine)
    }
}

/// Glyph, large temperature, and two lines of words. Large text puts the words below.
struct SkyHeadline: View {
    let kind: ConditionKind
    let temperature: Double?
    let spacing: CGFloat
    let note: String?
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        let layout = typeSize.isAccessibilitySize
            ? AnyLayout(VStackLayout(alignment: .leading, spacing: 8))
            : AnyLayout(HStackLayout(spacing: spacing))
        layout {
            HStack(spacing: spacing) {
                ConditionGlyph(kind: kind, size: 40)
                if let temperature { Text(Fmt.temperature(temperature)).display(56).monospacedDigit().fixedSize() }
            }
            VStack(alignment: .leading, spacing: 2) {
                Text(kind.name).copy(14, .medium)
                if let note { Text(note).copy(14).foregroundStyle(Color.owMuted) }
            }
        }
        .accessibilityElement(children: .combine)
    }
}
