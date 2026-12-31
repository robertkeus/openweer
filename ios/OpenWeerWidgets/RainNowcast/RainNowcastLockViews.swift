import SwiftUI
import WidgetKit

struct RainAccessoryRectangular: View {
    let entry: WidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(entry.answer?.status ?? entry.fallback).display(17).lineLimit(1).minimumScaleFactor(0.6)
            if let answer = entry.answer {
                RainColumns(mmPerHour: RainColumns.halved(answer.values), palette: .mono).widgetAccentable()
                Text(L("Nu tot \(Fmt.time(answer.horizon, in: answer.zone))")).label(11)
            }
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }
}

/// Minutes until dry turns to rain, or rain to dry.
struct RainAccessoryCircular: View {
    let entry: WidgetEntry

    var body: some View {
        ZStack {
            AccessoryWidgetBackground()
            VStack(spacing: 0) {
                Text(number).display(28).monospacedDigit()
                Text(unit).copy(12)
            }
            .lineLimit(1)
            .minimumScaleFactor(0.5)
            .padding(6)
        }
        .dynamicTypeSize(...DynamicTypeSize.large)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(entry.answer?.status ?? entry.fallback)
    }

    private var minutes: Int? {
        entry.answer?.change.map { max(0, Int(($0.at.timeIntervalSince(entry.date) / 60).rounded())) }
    }

    private var number: String {
        if let minutes { return "\(minutes)" }
        return entry.answer == nil ? "–" : ">2"
    }

    private var unit: String {
        guard let answer = entry.answer else { return L("Regen").lowercased() }
        if answer.isRaining { return L("tot droog") }
        return minutes == nil ? L("uur droog") : L("min")
    }
}

struct RainAccessoryInline: View {
    let entry: WidgetEntry

    var body: some View { Text(entry.answer?.status ?? entry.fallback) }
}
