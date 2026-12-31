import Foundation

/// One column of the timeline: a radar frame with the rain at your place.
struct TimelineColumn: Equatable {
    let date: Date
    let kind: FrameKind
    /// nil where nothing is known, which is not the same as dry.
    let level: Int?

    static func make(frames: [Frame], samples: [RainSample]) -> [TimelineColumn] {
        frames.map { frame in
            let sample = samples.nearest(to: frame.ts)
            return TimelineColumn(date: frame.ts, kind: frame.kind, level: sample.map { RainClass.level(mmPerHour: $0.mmPerHour) })
        }
    }

    /// Columns that get a time below them: whole and half hours, as many as fit.
    static func ticks(_ columns: [TimelineColumn], pitch: Double, minimumGap: Double = 52) -> [Int] {
        var last = -Double.infinity
        return columns.indices.filter { i in
            let minute = Fmt.calendar.component(.minute, from: columns[i].date)
            let x = (Double(i) + 0.5) * pitch
            // A label is centred on its column and must stay inside the chart.
            guard minute % 30 == 0, x - last >= minimumGap,
                  x >= 0, x <= Double(columns.count) * pitch - 18 else { return false }
            last = x
            return true
        }
    }
}

extension FrameKind {
    var name: String {
        switch self {
        case .observed: return L("Radarmeting")
        case .nowcast:  return L("Verwachting")
        case .hourly:   return L("Verwachting per uur")
        }
    }
}
