import SwiftUI
import WidgetKit

struct RainMapWidget: Widget {
    static let kind = "nl.openweer.widget.map"

    var body: some WidgetConfiguration {
        StaticConfiguration(kind: Self.kind, provider: MapProvider()) { entry in
            RainMapRouter(entry: entry).containerBackground(Color.owSea, for: .widget)
        }
        .configurationDisplayName(L("Regenkaart"))
        .description(L("De radar rond jouw plek."))
        .supportedFamilies([.systemSmall, .systemMedium, .systemLarge])
        .contentMarginsDisabled()
    }
}

private struct RainMapRouter: View {
    @Environment(\.widgetFamily) private var family
    let entry: WidgetEntry

    var body: some View { RainMapView(entry: entry, family: family) }
}

private struct MapProvider: TimelineProvider {
    func placeholder(in context: Context) -> WidgetEntry { WidgetDataLoader.placeholder() }

    func getSnapshot(in context: Context, completion: @escaping (WidgetEntry) -> Void) {
        // The app never caches a map, so the gallery would show an empty one: fetch it.
        let cached = WidgetDataLoader.snapshot(for: .map)
        guard cached.radar == nil else { return completion(cached) }
        getTimeline(in: context) { completion($0.entries.first ?? cached) }
    }

    func getTimeline(in context: Context, completion: @escaping (Timeline<WidgetEntry>) -> Void) {
        let map = MapFrame(family: context.family, size: context.displaySize)
        Task { completion(await WidgetDataLoader.timeline(for: .map, map: map)) }
    }
}
