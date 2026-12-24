import SwiftUI

/// One hour: time, sky, temperature, and the rain cells lying sideways.
struct HourRow: View {
    let slot: HourlySlot
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        HStack(spacing: 0) {
            Text(Fmt.time(slot.time))
                .label(13, medium: isNow)
                .foregroundStyle(isNow ? Color.owOnNow : Color.owInk)
                .padding(.horizontal, isNow ? 6 : 0)
                .padding(.vertical, 2)
                .background(isNow ? Color.owNow : Color.clear)
                .fixedSize()
                .frame(minWidth: 58, alignment: .leading)
            ConditionGlyph(kind: ConditionKind(wmoCode: slot.weatherCode), size: 20)
                .padding(.leading, 8)
            Text(slot.temperatureC.map(Fmt.temperature) ?? "–")
                .copy(16, .medium)
                .monospacedDigit()
                .frame(minWidth: 64, alignment: .trailing)
            if !typeSize.isAccessibilitySize { cells.padding(.leading, 28) }
            Spacer(minLength: 8)
            if let rainText {
                Text(rainText).copy(14).foregroundStyle(level == 0 ? Color.owMuted : Color.owInk)
            }
        }
        .lineLimit(1)
        .minimumScaleFactor(0.6)
        .foregroundStyle(Color.owInk)
        .frame(minHeight: 41)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel(spoken)
    }

    /// One cell per class reached, light to heavy; a dash when dry.
    private var cells: some View {
        HStack(spacing: 2) {
            if level == 0 {
                RainClass.color(0).frame(width: 18, height: 2)
            }
            ForEach(Array(1..<(level + 1)), id: \.self) { step in
                RainClass.color(step).frame(width: 18, height: 12)
            }
        }
    }

    private var level: Int { RainClass.level(mmPerHour: slot.precipitationMm ?? 0) }
    private var rainText: String? { slot.precipitationMm.map(Fmt.rainAmount) }

    private var isNow: Bool {
        Fmt.calendar.isDate(slot.time, equalTo: Date(), toGranularity: .hour)
    }

    private var spoken: String {
        [isNow ? L("Nu") : nil, Fmt.time(slot.time), ConditionKind(wmoCode: slot.weatherCode).name,
         slot.temperatureC.map(Fmt.temperature), rainText]
            .compactMap { $0 }.joined(separator: ", ")
    }
}
