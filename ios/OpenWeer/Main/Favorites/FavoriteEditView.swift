import SwiftUI

/// Edit a favorite's name and when it warns you. Its place is fixed: to move
/// it, delete it and add the new place.
struct FavoriteEditView: View {
    @Environment(\.dismiss) private var dismiss
    @State private var draft: Favorite
    @State private var confirmingDelete = false

    let onSave: (Favorite) -> Void
    let onDelete: () -> Void

    init(favorite: Favorite, onSave: @escaping (Favorite) -> Void, onDelete: @escaping () -> Void) {
        _draft = State(initialValue: favorite)
        self.onSave = onSave
        self.onDelete = onDelete
    }

    var body: some View {
        VStack(spacing: 0) {
            SheetHeader(title: L("Bewerken"), action: L("Bewaar"),
                        actionDisabled: draft.label.trimmingCharacters(in: .whitespaces).isEmpty,
                        actionIdentifier: "favorite.edit.save",
                        onClose: { dismiss() }) {
                onSave(draft)
                dismiss()
            }
            ScrollView {
                VStack(alignment: .leading, spacing: 40) {
                    name
                    leadTime
                    threshold
                    quietHours
                }
                .padding(.horizontal, 20)
                .padding(.vertical, 24)
            }
            .scrollDismissesKeyboard(.interactively)
            deleteButton
        }
        .foregroundStyle(Color.owInk)
        .squareSheet()
    }

    // MARK: Sections

    private var name: some View {
        VStack(alignment: .leading, spacing: 4) {
            Text(L("Naam")).label().accessibilityHidden(true)
            TextField("", text: $draft.label)
                .display(46)
                .textInputAutocapitalization(.words)
                .autocorrectionDisabled()
                .submitLabel(.done)
                .tint(Color.owInk)
                .accessibilityLabel(L("Naam"))
                .accessibilityIdentifier("favorite.edit.label")
            Rule()
        }
    }

    private var leadTime: some View {
        section(L("Wanneer waarschuwen")) {
            SegmentRow(values: FavoriteLeadTime.allCases, selection: $draft.alertPrefs.leadTime) { value, _ in
                Text(L("\(value.minutes) min")).copy(14, .medium)
            }
        }
    }

    private var threshold: some View {
        section(L("Drempel")) {
            SegmentRow(values: FavoriteIntensity.allCases, selection: $draft.alertPrefs.threshold, height: 64) { value, _ in
                VStack(spacing: 7) {
                    HStack(spacing: 2) {
                        ForEach(1...value.cells, id: \.self) { Dot(color: RainClass.color($0), side: 8) }
                    }
                    Text(value.name).copy(14, .medium)
                }
            }
        }
    }

    private var quietHours: some View {
        VStack(alignment: .leading, spacing: 0) {
            Text(L("Stille uren")).label().frame(minHeight: 26).accessibilityAddTraits(.isHeader)
            Rule.hairline
            Toggle(isOn: quiet) { Text(L("Niet storen")).copy(16) }
                .toggleStyle(SquareToggleStyle())
                .frame(minHeight: 55)
            if quiet.wrappedValue {
                Rule.hairline
                hour(L("Van"), $draft.alertPrefs.quietHoursStart)
                Rule.hairline
                hour(L("Tot"), $draft.alertPrefs.quietHoursEnd)
            }
            Rule.hairline
        }
    }

    private var deleteButton: some View {
        Button { confirmingDelete = true } label: {
            HStack(spacing: 10) {
                Image(systemName: "trash").copy(17)
                Text(L("Verwijder favoriet")).copy(16, .medium)
            }
            .frame(maxWidth: .infinity, minHeight: 44, alignment: .leading)
            .contentShape(Rectangle())
        }
        .buttonStyle(.plain)
        .padding(.horizontal, 20)
        .padding(.vertical, 8)
        .accessibilityIdentifier("favorite.edit.delete")
        .confirmationDialog(L("\(draft.label) verwijderen?"), isPresented: $confirmingDelete, titleVisibility: .visible) {
            Button(L("Verwijder favoriet"), role: .destructive) {
                onDelete()
                dismiss()
            }
            Button(L("Annuleer"), role: .cancel) {}
        }
    }

    // MARK: Pieces

    private func section(_ title: String, @ViewBuilder content: () -> some View) -> some View {
        VStack(alignment: .leading, spacing: 12) {
            Text(title).label().accessibilityAddTraits(.isHeader)
            content()
        }
    }

    private func hour(_ title: String, _ value: Binding<Int?>) -> some View {
        Menu {
            Picker(title, selection: value) {
                ForEach(0..<24) { Text(verbatim: Self.clock($0)).tag(Int?.some($0)) }
            }
        } label: {
            HStack {
                Text(title).copy(16)
                Spacer()
                Text(verbatim: Self.clock(value.wrappedValue ?? 0)).copy(16, .medium).monospacedDigit()
            }
            .foregroundStyle(Color.owInk)
            .frame(minHeight: 55)
            .contentShape(Rectangle())
        }
        .accessibilityLabel(title)
        .accessibilityValue(Self.clock(value.wrappedValue ?? 0))
    }

    private static func clock(_ hour: Int) -> String { String(format: "%02d:00", hour) }

    /// Start and end are set together or not at all.
    private var quiet: Binding<Bool> {
        Binding(
            get: { draft.alertPrefs.quietHoursStart != nil && draft.alertPrefs.quietHoursEnd != nil },
            set: { on in
                draft.alertPrefs.quietHoursStart = on ? 22 : nil
                draft.alertPrefs.quietHoursEnd = on ? 7 : nil
            }
        )
    }
}

private extension FavoriteIntensity {
    var name: String {
        switch self {
        case .light:    return L("Licht")
        case .moderate: return L("Matig")
        case .heavy:    return L("Zwaar")
        }
    }

    /// The rain class this threshold starts at, drawn as that many cells.
    var cells: Int {
        switch self {
        case .light:    return 1
        case .moderate: return 3
        case .heavy:    return 5
        }
    }
}
