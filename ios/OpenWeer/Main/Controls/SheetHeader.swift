import SwiftUI

/// The square header of every sheet: a title, one action in words, a rule below.
struct SheetHeader: View {
    let title: String
    let action: String
    var actionDisabled = false
    var actionIdentifier = "sheet.done"
    /// Set to show a cross on the left, for sheets that can be left without saving.
    var onClose: (() -> Void)?
    let onAction: () -> Void

    var body: some View {
        VStack(spacing: 0) {
            HStack(spacing: 0) {
                if let onClose {
                    Button(action: onClose) {
                        Image(systemName: "xmark").copy(18).frame(width: 44, height: 44)
                    }
                    .padding(.leading, -12)
                    .accessibilityLabel(L("Annuleer"))
                }
                Text(title)
                    .display(20)
                    .lineLimit(1)
                    .minimumScaleFactor(0.6)
                    .accessibilityAddTraits(.isHeader)
                Spacer(minLength: 12)
                Button(action: onAction) {
                    Text(action).copy(16, .medium).frame(minWidth: 44, minHeight: 44, alignment: .trailing)
                }
                .disabled(actionDisabled)
                .opacity(actionDisabled ? 0.4 : 1)
                .accessibilityIdentifier(actionIdentifier)
            }
            .foregroundStyle(Color.owInk)
            .padding(.horizontal, 20)
            .frame(minHeight: 47)
            Rule()
        }
        .buttonStyle(.plain)
    }
}

extension View {
    /// Native sheet, square corners, paper all the way.
    func squareSheet() -> some View {
        self
            .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .top)
            .background(Color.owPaper.ignoresSafeArea())
            .presentationDetents([.large])
            .presentationDragIndicator(.hidden)
            .presentationCornerRadius(0)
            .presentationBackground(Color.owPaper)
    }
}
