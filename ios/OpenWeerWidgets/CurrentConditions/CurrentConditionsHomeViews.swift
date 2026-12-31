import SwiftUI

struct CurrentConditionsSmall: View {
    let entry: WidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            CurrentHead(entry: entry)
            Spacer(minLength: 4)
            RainNote(entry: entry)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }
}

struct CurrentConditionsMedium: View {
    let entry: WidgetEntry

    var body: some View {
        HStack(alignment: .top, spacing: 28) {
            VStack(alignment: .leading, spacing: 4) {
                CurrentHead(entry: entry)
                if let feels = entry.weather?.current.feelsLikeC {
                    Text(L("Voelt als \(Fmt.temperature(feels))")).copy(13).foregroundStyle(Color.owMuted)
                }
            }
            .frame(width: 138)
            VStack(spacing: 0) {
                if let answer = entry.answer { row(L("Regen"), rain(answer)) }
                if let wind = entry.weather?.current.wind { row(L("Wind"), wind) }
                if let humidity = entry.weather?.current.humidityPct { row(L("Vochtigheid"), Fmt.percent(humidity)) }
                if let total = entry.weather?.current.rainfall24hMm { row(L("Regen 24 u"), Fmt.millimetres(total)) }
            }
            .padding(.top, 2)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }

    private func rain(_ answer: RainAnswer) -> String {
        guard let change = answer.change else { return answer.isRaining ? L("Nu") : L("Droog") }
        return change.toRain ? L("Om \(Fmt.time(change.at, in: answer.zone))") : L("Tot \(Fmt.time(change.at, in: answer.zone))")
    }

    private func row(_ name: String, _ value: String) -> some View {
        VStack(spacing: 0) {
            Rule.hairline
            HStack {
                Text(name).copy(13).foregroundStyle(Color.owMuted)
                Spacer(minLength: 4)
                Text(value).copy(13, .medium).foregroundStyle(Color.owInk)
            }
            .lineLimit(1)
            .frame(height: 33)
        }
        .accessibilityElement(children: .combine)
    }
}

/// Place, sky and temperature.
private struct CurrentHead: View {
    let entry: WidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack(alignment: .top) {
                WidgetHead(text: entry.location.name, marksNow: false)
                Spacer(minLength: 0)
                if let condition = entry.weather?.current.condition { ConditionGlyph(kind: condition, size: 28) }
            }
            .frame(height: 28, alignment: .top)
            Text(entry.temperature).display(60).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
                .frame(height: 62)
                .opacity(entry.weather?.current.temperatureC == nil ? 0 : 1)
            Text(entry.weather?.current.condition.name ?? L("Geen meting")).copy(13).lineLimit(1)
        }
        .foregroundStyle(Color.owInk)
    }
}

/// The next change in one line, with a cell that says how hard it will rain.
private struct RainNote: View {
    let entry: WidgetEntry

    var body: some View {
        if let answer = entry.answer {
            HStack(spacing: 7) {
                Dot(color: RainClass.color(answer.change?.toRain == true ? answer.peakLevel : answer.levelNow))
                Text(text(answer)).copy(13, .medium).lineLimit(1).minimumScaleFactor(0.7)
            }
            .foregroundStyle(Color.owInk)
        }
    }

    private func text(_ answer: RainAnswer) -> String {
        guard let change = answer.change else { return answer.status }
        return change.toRain ? L("Regen om \(Fmt.time(change.at, in: answer.zone))") : L("Droog vanaf \(Fmt.time(change.at, in: answer.zone))")
    }
}
