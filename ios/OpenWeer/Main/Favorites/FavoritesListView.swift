import SwiftUI

/// Saved places: their answer, their next two hours, and when they warn you.
struct FavoritesListView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var store = FavoritesStore.shared
    @State private var conditions = PlaceConditions.shared
    @State private var editing: Favorite?
    @State private var adding = false

    var body: some View {
        VStack(spacing: 0) {
            SheetHeader(title: L("Favorieten"), action: L("Klaar")) { dismiss() }
            if store.favorites.isEmpty { empty } else { list }
            footer
        }
        .foregroundStyle(Color.owInk)
        .squareSheet()
        .sheet(isPresented: $adding) {
            AddFavoriteFromSearch { favorite in
                store.add(favorite)
                FavoritesSync.shared.schedule()
            }
        }
        .sheet(item: $editing) { favorite in
            FavoriteEditView(favorite: favorite) { updated in
                store.update(updated)
                FavoritesSync.shared.schedule()
            } onDelete: {
                remove(favorite.id)
            }
        }
    }

    // MARK: Parts

    private var empty: some View {
        ScrollView {
            VStack(alignment: .leading, spacing: 12) {
                Headline(L("Nog geen\nfavorieten."))
                Text(L("Voeg een plek toe om een melding te krijgen voordat het daar gaat regenen."))
                    .copy(16)
                    .foregroundStyle(Color.owMuted)
            }
            .frame(maxWidth: .infinity, alignment: .leading)
            .padding(20)
        }
    }

    /// A `List` for its long-press reordering and swipe to delete.
    private var list: some View {
        List {
            Text(period)
                .label()
                .foregroundStyle(Color.owMuted)
                .frame(minHeight: 36)
                .plainRow()
            ForEach(store.favorites) { favorite in
                Button { editing = favorite } label: {
                    FavoriteRow(favorite: favorite, rain: conditions[favorite.coordinate]?.rain,
                                loaded: conditions[favorite.coordinate] != nil)
                }
                .buttonStyle(.plain)
                .accessibilityIdentifier("favorites.row")
                .task { await conditions.load(favorite.coordinate, temperature: false) }
                .plainRow()
            }
            .onDelete { offsets in offsets.map { store.favorites[$0].id }.forEach(remove) }
            .onMove { from, to in
                store.move(fromOffsets: from, toOffset: to)
                FavoritesSync.shared.schedule()
            }
            Rule().plainRow()
        }
        .listStyle(.plain)
        .environment(\.defaultMinListRowHeight, 0)
        .scrollContentBackground(.hidden)
    }

    /// "Regen, nu tot 16:20", from the first place that has an answer. One time
    /// cannot stand above places with different clocks.
    private var period: String {
        let shareClock = Set(store.favorites.map(\.coordinate.timeZone)).count == 1
        let answer = !shareClock ? nil : store.favorites.lazy
            .compactMap { conditions[$0.coordinate]?.rain }
            .compactMap { RainAnswer(rain: $0) }.first
        return answer.map { L("Regen, nu tot \(Fmt.time($0.horizon, in: $0.zone))") } ?? L("Regen, komende twee uur")
    }

    private var footer: some View {
        VStack(alignment: .leading, spacing: 10) {
            WideButton(title: L("Plek toevoegen"), symbol: "plus") { adding = true }
                .disabled(!store.canAdd)
                .opacity(store.canAdd ? 1 : 0.4)
                .accessibilityIdentifier("favorites.add")
            Text(L("Maximaal \(FavoritesStore.maxCount) favorieten per apparaat."))
                .label()
                .foregroundStyle(Color.owMuted)
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 12)
    }

    private func remove(_ id: UUID) {
        store.remove(id: id)
        FavoritesSync.shared.schedule()
    }
}

private extension View {
    func plainRow() -> some View {
        listRowInsets(EdgeInsets(top: 0, leading: 20, bottom: 0, trailing: 20))
            .listRowSeparator(.hidden)
            .listRowBackground(Color.owPaper)
    }
}

private struct FavoriteRow: View {
    let favorite: Favorite
    let rain: RainResponse?
    let loaded: Bool

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            Rule.hairline
            HStack(spacing: 12) {
                VStack(alignment: .leading, spacing: 5) {
                    Text(favorite.label).display(24).lineLimit(1)
                    if loaded {
                        AnswerLine(answer: rain.flatMap { RainAnswer(rain: $0) }, size: 16, mutedWhenDry: false)
                    } else {
                        Skeleton(width: 140, height: 14).padding(.vertical, 3)
                    }
                    Text(favorite.alertPrefs.summary).copy(14).foregroundStyle(Color.owMuted)
                }
                Spacer(minLength: 0)
                Image(systemName: "chevron.right").copy(14).foregroundStyle(Color.owMuted)
            }
            .padding(.vertical, 12)
            .frame(minHeight: 108)
            RainStrip(levels: rain.map { RainStrip.levels(rain: $0, at: Date()) }
                      ?? [Int](repeating: 0, count: RainStrip.count))
                .padding(.bottom, 20)
        }
        .contentShape(Rectangle())
        .accessibilityElement(children: .combine)
        .accessibilityHint(L("Bewerken"))
    }
}

extension FavoriteAlertPrefs {
    /// "Matige regen, 30 min vooraf"
    var summary: String {
        switch threshold {
        case .light:    return L("Lichte regen, \(leadTime.minutes) min vooraf")
        case .moderate: return L("Matige regen, \(leadTime.minutes) min vooraf")
        case .heavy:    return L("Zware regen, \(leadTime.minutes) min vooraf")
        }
    }
}
