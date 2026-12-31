import SwiftUI
import WidgetKit

/// The radar edge to edge, your place in red, the time of the image in the corner.
struct RainMapView: View {
    let entry: WidgetEntry
    let family: WidgetFamily
    @Environment(\.widgetRenderingMode) private var renderingMode

    var body: some View {
        GeometryReader { geo in
            let window = MapFrame(family: family, size: geo.size).window(place: entry.location.coordinate)
            let pin = OutlineProjection.point(entry.location.coordinate).applying(window.transform(in: geo.size))
            ZStack(alignment: .topLeading) {
                OutlineMap(cells: entry.radar?.cells ?? [], window: window,
                           showsAllCountries: true, monochrome: !fullColor)
                Dot(color: .owNow, side: 16)
                    .padding(2)
                    .background(fullColor ? Color.owPaper : Color.clear)
                    .overlay(alignment: pin.x > geo.size.width * 0.6 ? .trailing : .leading) {
                        if family != .systemSmall {
                            answer.offset(x: pin.x > geo.size.width * 0.6 ? -26 : 26)
                        }
                    }
                    .position(pin)
                Text(entry.radar.map { Fmt.time($0.at, in: entry.timeZone) } ?? entry.fallback)
                    .label(medium: true)
                    .foregroundStyle(Color.owInk)
                    .padding(.leading, 16)
                    .padding(.trailing, 12)
                    .frame(height: 30)
                    .background(fullColor ? Color.owPaper : Color.clear)
                    .frame(maxHeight: .infinity, alignment: .bottom)
            }
        }
        .dynamicTypeSize(...DynamicTypeSize.xLarge)
        .accessibilityElement(children: .ignore)
        .accessibilityLabel([entry.location.name, entry.answer?.status].compactMap { $0 }.joined(separator: ", "))
    }

    private var fullColor: Bool { renderingMode == .fullColor }

    private var answer: some View {
        Text(entry.answer?.status ?? entry.location.name)
            .copy(12, .medium)
            .foregroundStyle(fullColor ? Color.owOnInk : Color.owInk)
            .padding(.horizontal, 9)
            .frame(height: 28)
            .background(fullColor ? Color.owInk : Color.clear)
            .fixedSize()
    }
}
