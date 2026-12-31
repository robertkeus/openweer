import SwiftUI

/// One day, hour by hour. The head comes from the daily forecast, so the sheet
/// is never blank while the hours load.
struct DayDetailSheet: View {
    let day: DailyForecast
    @Environment(AppState.self) private var appState
    @Environment(\.dismiss) private var dismiss
    @State private var failed = false

    /// The server keeps the hourly forecast for 15 minutes; stay under that.
    private static let freshness: TimeInterval = 10 * 60

    var body: some View {
        VStack(spacing: 0) {
            SheetHeader(title: Fmt.dayName(iso: day.date, in: zone), action: L("Sluit")) { dismiss() }
            ScrollView {
                VStack(alignment: .leading, spacing: 0) {
                    head
                    hours
                    DayFacts(day: day, slots: slots).padding(.top, 34)
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 24)
            }
        }
        .foregroundStyle(Color.owInk)
        .squareSheet()
        .task { await load() }
    }

    private var head: some View {
        SkyHeadline(kind: ConditionKind(wmoCode: day.weatherCode), temperature: day.temperatureMaxC,
                    spacing: 16, note: summary)
            .frame(minHeight: 88)
            .padding(.vertical, 3)
    }

    private var summary: String? {
        let rain = day.precipitationSumMm.map {
            $0 >= 0.1 ? L("\(Fmt.decimal($0)) mm verwacht") : L("Geen regen verwacht")
        }
        let low = day.temperatureMinC.map { L("min. \(Fmt.temperature($0))") }
        let parts = [rain, low].compactMap { $0 }
        return parts.isEmpty ? nil : parts.joined(separator: ", ")
    }

    // MARK: Hours

    private var zone: TimeZone { appState.coordinate.timeZone }

    private var slots: [HourlySlot] { appState.hourlyForecast?.slots(forDate: day.date) ?? [] }

    /// Today starts at the current hour; what has been is no forecast.
    private var upcoming: [HourlySlot] {
        slots.filter { $0.time > Date().addingTimeInterval(-3600) }
    }

    @ViewBuilder
    private var hours: some View {
        if !upcoming.isEmpty {
            ForEach(upcoming) { slot in
                Rule.hairline
                HourRow(slot: slot, zone: zone)
            }
            Rule()
        } else if failed {
            Rule.hairline
            Text(L("De uren laden niet.")).copy(16).padding(.vertical, 20)
            WideButton(title: L("Nu opnieuw proberen"), symbol: "arrow.clockwise") { Task { await load() } }
        } else if appState.hourlyForecast == nil {
            ForEach(0..<9, id: \.self) { _ in
                Rule.hairline
                HStack {
                    Skeleton(width: 42, height: 12)
                    Spacer()
                    Skeleton(width: 50, height: 12)
                }
                .frame(height: 41)
            }
            Rule()
        }
    }

    private func load() async {
        if appState.hourlyForecast != nil, let at = appState.hourlyForecastLoadedAt,
           Date().timeIntervalSince(at) < Self.freshness { return }
        failed = false
        do {
            let hourly = try await APIClient.shared.hourlyForecast(at: appState.coordinate)
            appState.hourlyForecast = hourly
            appState.hourlyForecastLoadedAt = Date()
        } catch {
            failed = !Task.isCancelled
        }
    }
}
