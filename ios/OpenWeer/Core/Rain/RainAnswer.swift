import Foundation

/// Turns rain samples into the sentences the app opens with: the headline is
/// the answer ("Droog tot 14:45."), the detail explains it. Pure.
struct RainAnswer {
    private let samples: [RainSample]
    private let ahead: [RainSample]
    private let outlook: RainResponse.Outlook
    /// The moment the answer is about: the newest sample that is not in the future.
    let now: Date
    /// The clock of the place the answer is about.
    let zone: TimeZone

    init?(rain: RainResponse, at date: Date = Date()) {
        let now = rain.anchor(date)
        let ahead = rain.ahead(from: now)
        guard !ahead.isEmpty else { return nil }
        self.samples = rain.samples
        self.ahead = ahead
        self.now = now
        self.zone = rain.timeZone
        self.outlook = rain.outlook(now: now)
    }

    // MARK: Now

    /// "Droog tot\n14:45."
    var headline: String {
        switch outlook {
        case .dry:                return L("Droog.")
        case .startsSoon(let at): return L("Droog tot\n\(clock(at)).")
        case .stopsSoon(let at):  return L("Regen tot\n\(clock(at)).")
        case .rainingNow:         return L("Regen tot\nna \(clock(horizon)).")
        }
    }

    /// The headline without its full stop, for widgets.
    var title: String { String(headline.dropLast()) }

    /// One line for lists: "Droog tot 14:45", "Zeker tot 16:20 droog".
    var status: String {
        switch outlook {
        case .dry:                return L("Zeker tot \(clock(horizon)) droog")
        case .startsSoon(let at): return L("Droog tot \(clock(at))")
        case .stopsSoon(let at):  return L("Regen tot \(clock(at))")
        case .rainingNow:         return L("Zeker tot \(clock(horizon)) regen")
        }
    }

    var detail: String {
        switch outlook {
        case .dry:
            return L("De komende twee uur valt er geen regen.")
        case .startsSoon(let start):
            // Past the radar the next sample is an hour away: too coarse to promise an end.
            guard let end = spell(at: start)?.end, end <= horizon else {
                return L("Daarna regen, zeker tot \(clock(horizon)).")
            }
            let length = Fmt.duration(minutes: Int((end.timeIntervalSince(start) / 60).rounded()))
            return L("Een bui van \(length), weer droog vanaf \(clock(end)).")
        case .stopsSoon, .rainingNow:
            return peakSentence(at: now) ?? ""
        }
    }

    /// The next moment dry turns to rain or rain to dry, if there is one in the next two hours.
    var change: (at: Date, toRain: Bool)? {
        switch outlook {
        case .startsSoon(let at): return (at, true)
        case .stopsSoon(let at):  return (at, false)
        case .dry, .rainingNow:   return nil
        }
    }

    var isRaining: Bool { levelNow > 0 }
    var levelNow: Int { RainClass.level(mmPerHour: ahead[0].mmPerHour) }
    var peakLevel: Int { RainClass.level(mmPerHour: ahead.map(\.mmPerHour).max() ?? 0) }
    var horizon: Date { ahead[ahead.count - 1].validAt }

    /// Rain in mm/h for the next two hours, one value per five minutes.
    var values: [Double] { ahead.map(\.mmPerHour) }

    // MARK: Under the cursor

    func headline(at cursor: Date) -> String {
        guard cursor != now else { return headline }
        guard let sample = sample(at: cursor) else {
            return cursor > horizon ? L("Hier nog\nonbekend.") : L("Geen\nregenbeeld.")
        }
        guard RainClass.level(mmPerHour: sample.mmPerHour) > 0 else { return L("Droog.") }
        return "\(RainClass.shower(mmPerHour: sample.mmPerHour)),\n\(Fmt.rate(sample.mmPerHour))."
    }

    func detail(at cursor: Date) -> String {
        guard cursor != now else { return detail }
        guard let sample = sample(at: cursor) else {
            // Past the radar, in the parts of Germany the weather model does not reach.
            return cursor > horizon ? L("De kaart kijkt hier twee uur vooruit. De verwachting per uur staat bij Komende dagen.")
                                    : L("Voor dit moment is er geen meting.")
        }
        if RainClass.level(mmPerHour: sample.mmPerHour) > 0 {
            let end = spell(at: sample.validAt)?.end.map { end in
                end > now ? L("Om \(clock(end)) is het droog.") : L("Om \(clock(end)) werd het droog.")
            }
            return [peakSentence(at: sample.validAt), end].compactMap { $0 }.joined(separator: " ")
        }
        guard let next = samples.first(where: { $0.validAt > sample.validAt && $0.isWet })?.validAt else {
            // Without the hourly model nothing is known past the radar.
            let last = samples[samples.count - 1].validAt
            return last > horizon ? L("Daarna blijft het droog.") : L("Zeker tot \(clock(horizon)) droog") + "."
        }
        return next > now ? L("Om \(clock(next)) begint het te regenen.")
                          : L("Om \(clock(next)) begon het te regenen.")
    }

    /// "Nu, 14:20", "Over 40 minuten, 15:00"
    func moment(at cursor: Date) -> String {
        guard cursor != now else { return L("Nu, \(clock(now))") }
        let minutes = Int((cursor.timeIntervalSince(now) / 60).rounded())
        let when = Fmt.timeOrDay(cursor, now: now, in: zone)
        if minutes < 0 { return L("\(-minutes) minuten geleden, \(when)") }
        if minutes <= 120 { return L("Over \(minutes) minuten, \(when)") }
        return L("Over \(Int((Double(minutes) / 60).rounded())) uur, \(when)")
    }

    // MARK: Private

    private func clock(_ date: Date) -> String { Fmt.time(date, in: zone) }

    /// The sample that speaks for `date`, if there is one close enough.
    private func sample(at date: Date) -> RainSample? { samples.nearest(to: date) }

    /// The unbroken run of rain around `date`, and when it ends, if it does.
    private func spell(at date: Date) -> (run: ArraySlice<RainSample>, end: Date?)? {
        guard let i = samples.firstIndex(where: { $0.validAt == date }), samples[i].isWet else { return nil }
        let first = samples[..<i].lastIndex { !$0.isWet }.map { $0 + 1 } ?? 0
        let end = samples[i...].firstIndex { !$0.isWet }
        return (samples[first..<(end ?? samples.count)], end.map { samples[$0].validAt })
    }

    /// The hardest moment of the rain around `date`. From now on that is the hardest still to come:
    /// a time that has passed is of no use to someone who looks ahead.
    private func peakSentence(at date: Date) -> String? {
        guard let run = spell(at: date)?.run,
              let peak = run.filter({ date < now || $0.validAt >= now }).max(by: { $0.mmPerHour < $1.mmPerHour })
        else { return nil }
        if peak.validAt != date { return L("Het hardst om \(clock(peak.validAt)).") }
        let wasHarder = date == now && run.contains { $0.mmPerHour > peak.mmPerHour }
        return wasHarder ? L("De hardste regen is voorbij.") : L("Dit is het hardste moment.")
    }
}

extension RainSample {
    var isWet: Bool { RainClass.level(mmPerHour: mmPerHour) > 0 }
}

extension [RainSample] {
    /// The sample that covers `date`: within 5 minutes on the radar, within the half hour on the hourly model.
    func nearest(to date: Date) -> RainSample? {
        guard let hit = self.min(by: {
            abs($0.validAt.timeIntervalSince(date)) < abs($1.validAt.timeIntervalSince(date))
        }) else { return nil }
        let reach: TimeInterval = hit.minutesAhead > 120 ? 30 * 60 : 5 * 60
        return abs(hit.validAt.timeIntervalSince(date)) <= reach ? hit : nil
    }
}
