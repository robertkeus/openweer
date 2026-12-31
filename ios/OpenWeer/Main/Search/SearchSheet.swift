import CoreLocation
import SwiftUI

/// Pick a place: your own location, a known city, or anything Nominatim finds.
struct SearchSheet: View {
    @Environment(\.dismiss) private var dismiss
    let onPick: (CLLocationCoordinate2D, String) -> Void
    let onUseMyLocation: () -> Void

    @State private var query = ""
    @State private var results: [NominatimResult] = []
    @State private var searching = false
    @State private var searchTask: Task<Void, Never>?
    @FocusState private var focused: Bool

    var body: some View {
        VStack(spacing: 0) {
            SheetHeader(title: L("Kies een plek"), action: L("Sluit")) { dismiss() }
            VStack(spacing: 0) {
                field
                Rule()
            }
            .padding(.horizontal, 20)
            ScrollView {
                LazyVStack(alignment: .leading, spacing: 0) {
                    if query.isEmpty {
                        myLocation
                        heading(L("Plaatsen"))
                        ForEach(KnownLocations.all) { place in
                            row(name: place.name, region: nil, place.coordinate)
                                .accessibilityIdentifier("location.preset.\(place.slug)")
                        }
                    } else {
                        found
                    }
                }
                .padding(.horizontal, 20)
                .padding(.bottom, 24)
            }
            .scrollDismissesKeyboard(.immediately)
        }
        .buttonStyle(.plain)
        .foregroundStyle(Color.owInk)
        .squareSheet()
    }

    // MARK: Parts

    private var field: some View {
        HStack(spacing: 14) {
            Image(systemName: "magnifyingglass").copy(19).accessibilityHidden(true)
            TextField("", text: $query, prompt: Text(L("Zoek een plaats")).foregroundStyle(Color.owMuted))
                .display(20)
                .textInputAutocapitalization(.words)
                .autocorrectionDisabled()
                .submitLabel(.search)
                .focused($focused)
                .tint(Color.owInk)
                .accessibilityLabel(L("Zoek een plaats"))
                .accessibilityIdentifier("location.search.field")
                .onChange(of: query) { search() }
                .onSubmit { search(immediately: true) }
            if !query.isEmpty {
                Button { query = "" } label: {
                    Image(systemName: "xmark").copy(16).frame(width: 44, height: 44)
                }
                .accessibilityLabel(L("Wis"))
            }
        }
        .frame(minHeight: 63)
        .contentShape(Rectangle())
        .onTapGesture { focused = true }
    }

    private var myLocation: some View {
        Button { onUseMyLocation(); dismiss() } label: {
            HStack(spacing: 14) {
                Image(systemName: "location.fill").copy(19).frame(minWidth: 21)
                Text(L("Mijn locatie")).copy(16, .medium)
            }
            .frame(maxWidth: .infinity, minHeight: 63, alignment: .leading)
            .contentShape(Rectangle())
        }
        .accessibilityIdentifier("location.use_mine")
    }

    private func heading(_ text: String) -> some View {
        Text(text).label().foregroundStyle(Color.owMuted)
            .frame(minHeight: 34)
            .accessibilityAddTraits(.isHeader)
    }

    private func row(name: String, region: String?, _ coordinate: CLLocationCoordinate2D) -> some View {
        Button { onPick(coordinate, name); dismiss() } label: {
            PlaceRow(name: name, region: region, coordinate: coordinate)
        }
    }

    @ViewBuilder
    private var found: some View {
        if !results.isEmpty {
            heading(L("Resultaten"))
            ForEach(results) { result in
                row(name: result.shortName, region: result.region, result.coordinate)
                    .accessibilityIdentifier("location.search.result")
            }
        } else if searching {
            heading(L("Zoeken"))
        } else if query.trimmingCharacters(in: .whitespaces).count >= 2 {
            Headline(L("Niets\ngevonden.")).padding(.top, 20)
            Text(L("Probeer een andere zoekopdracht in Nederland, België, Duitsland of het Verenigd Koninkrijk.")).copy(16).padding(.top, 8)
        }
    }

    // MARK: Search

    private func search(immediately: Bool = false) {
        searchTask?.cancel()
        let text = query.trimmingCharacters(in: .whitespacesAndNewlines)
        guard text.count >= 2 else {
            results = []
            searching = false
            return
        }
        searching = true
        searchTask = Task {
            if !immediately { try? await Task.sleep(for: .milliseconds(280)) }
            if Task.isCancelled { return }
            let hits = (try? await NominatimClient().search(text)) ?? []
            if Task.isCancelled { return }
            results = hits
            searching = false
        }
    }
}

/// A place in a list, with its answer and temperature.
private struct PlaceRow: View {
    let name: String
    let region: String?
    let coordinate: CLLocationCoordinate2D
    @State private var conditions = PlaceConditions.shared

    var body: some View {
        let entry = conditions[coordinate]
        VStack(spacing: 0) {
            Rule.hairline
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 4) {
                    Text(name).display(20)
                    if let region { Text(region).copy(14).foregroundStyle(Color.owMuted) }
                    if let entry {
                        AnswerLine(answer: entry.rain.flatMap { RainAnswer(rain: $0) })
                    } else {
                        Skeleton(width: 120, height: 12).padding(.vertical, 3)
                    }
                }
                Spacer(minLength: 0)
                if let temperature = entry?.temperature {
                    Text(Fmt.temperature(temperature)).display(28).monospacedDigit()
                }
            }
            .lineLimit(1)
            .minimumScaleFactor(0.7)
            .padding(.vertical, 10)
            .frame(minHeight: 71)
        }
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
        .task { await conditions.load(coordinate, temperature: true) }
    }
}
