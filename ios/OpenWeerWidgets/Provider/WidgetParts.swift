import SwiftUI
import WidgetKit

/// The line at the top of a widget: a red square when it is about now, then the place.
struct WidgetHead: View {
    let text: String
    var marksNow = true

    var body: some View {
        HStack(spacing: 7) {
            if marksNow { Dot(color: .owNow) }
            Text(text).copy(13, .medium).lineLimit(1)
        }
        .foregroundStyle(Color.owInk)
        .unredacted()
    }
}

/// Rain columns that lose their colour where the system asks for one tint.
struct WidgetRain: View {
    let values: [Double]
    @Environment(\.widgetRenderingMode) private var renderingMode

    var body: some View {
        RainColumns(mmPerHour: values, palette: renderingMode == .fullColor ? .paper : .mono)
            .widgetAccentable()
            .accessibilityHidden(true)
    }
}

extension WidgetEntry {
    /// "Amsterdam, droog tot 14:45"
    var placeAndAnswer: String {
        [location.name, answer?.status.firstLowercased].compactMap { $0 }.joined(separator: ", ")
    }

    /// What to say without an answer.
    var fallback: String { isLoading ? L("Radar laden") : L("Geen regenbeeld") }

    var temperature: String { weather?.current.temperatureC.map(Fmt.temperature) ?? "–" }
}
