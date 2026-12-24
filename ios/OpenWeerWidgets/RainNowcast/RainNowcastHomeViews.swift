import SwiftUI

struct RainNowcastSmall: View {
    let entry: WidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            WidgetHead(text: entry.location.name)
            Headline(entry.answer?.title ?? entry.fallback, size: 24).padding(.top, 6)
            Spacer(minLength: 6)
            WidgetRain(values: RainColumns.halved(entry.answer?.values ?? [])).frame(height: 42)
            HStack {
                Text(L("Nu"))
                Spacer()
                Text(L("+2 u"))
            }
            .label(11)
            .foregroundStyle(Color.owMuted)
            .padding(.top, 5)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }
}

struct RainNowcastMedium: View {
    let entry: WidgetEntry

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            HStack {
                WidgetHead(text: entry.location.name)
                Spacer()
                if let at = entry.rain?.analysisAt {
                    Text(L("Radar \(Fmt.time(at))")).label(11).foregroundStyle(Color.owMuted)
                }
            }
            Headline((entry.answer?.title ?? entry.fallback).replacingOccurrences(of: "\n", with: " "), size: 34)
                .padding(.top, 5)
            Spacer(minLength: 4)
            WidgetRain(values: entry.answer?.values ?? []).frame(height: 55)
            axis.padding(.top, 5)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading)
        .dynamicTypeSize(...DynamicTypeSize.large)
    }

    /// "Nu", the half hours that fit, and the end.
    private var axis: some View {
        GeometryReader { geo in
            if let answer = entry.answer {
                let dates = answer.values.indices.map { answer.now.addingTimeInterval(Double($0) * 300) }
                let pitch = geo.size.width / CGFloat(dates.count)
                Text(L("Nu"))
                Text(Fmt.time(answer.horizon)).frame(maxWidth: .infinity, alignment: .trailing)
                ForEach(dates.indices.filter { isHalfHour(dates[$0]) }, id: \.self) { i in
                    let x = (CGFloat(i) + 0.5) * pitch
                    if x > 45, x < geo.size.width - 60 {
                        Text(Fmt.time(dates[i])).fixedSize().position(x: x, y: geo.size.height / 2)
                    }
                }
            }
        }
        .label(11)
        .foregroundStyle(Color.owMuted)
        .frame(height: 14)
    }

    private func isHalfHour(_ date: Date) -> Bool {
        Fmt.calendar.component(.minute, from: date) % 30 == 0
    }
}
