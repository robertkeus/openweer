import SwiftUI
import WidgetKit

struct CurrentAccessoryCircular: View {
    let entry: WidgetEntry

    var body: some View {
        ZStack {
            AccessoryWidgetBackground()
            VStack(spacing: 0) {
                Image(systemName: (entry.weather?.current.condition ?? .unknown).symbol).copy(14)
                Text(entry.temperature).display(20).monospacedDigit().lineLimit(1).minimumScaleFactor(0.6)
            }
        }
        .dynamicTypeSize(...DynamicTypeSize.large)
    }
}

struct CurrentAccessoryRectangular: View {
    let entry: WidgetEntry

    var body: some View {
        HStack(spacing: 10) {
            Image(systemName: (entry.weather?.current.condition ?? .unknown).symbol).copy(24)
            VStack(alignment: .leading, spacing: 2) {
                Text("\(entry.temperature) \(entry.weather?.current.condition.name ?? "")").display(17)
                Text(entry.answer?.status ?? entry.fallback).copy(13)
            }
            .lineLimit(1)
            .minimumScaleFactor(0.6)
        }
        .frame(maxWidth: .infinity, alignment: .leading)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }
}

/// "Amsterdam 19°, droog tot 14:45"
struct CurrentAccessoryInline: View {
    let entry: WidgetEntry

    var body: some View {
        let place = "\(entry.location.name) \(entry.temperature)"
        Text([place, entry.answer?.status.firstLowercased].compactMap { $0 }.joined(separator: ", "))
    }
}
