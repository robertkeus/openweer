import SwiftUI

/// "Hoe is dit gebouwd": where the data comes from, the stack, and the source.
struct AboutBuildView: View {
    @Environment(\.dismiss) private var dismiss

    var body: some View {
        VStack(spacing: 0) {
            SheetHeader(title: L("about_build.title"), action: L("Sluit")) { dismiss() }
            ScrollView {
                VStack(alignment: .leading, spacing: 20) {
                    Text(L("about_build.intro \(appName)")).copy(16)
                    section(L("about_build.data_heading"), L("about_build.data_body \(appName)"))
                    section(L("Kaart en letters"), L("about_build.credits_body"))
                    section(L("about_build.stack_heading"), L("about_build.stack_body"))
                    section(L("about_build.opensource_heading"), L("about_build.opensource_body \(appName)"))
                }
                .frame(maxWidth: .infinity, alignment: .leading)
                .padding(20)
            }
        }
        .foregroundStyle(Color.owInk)
        .squareSheet()
    }

    private func section(_ title: String, _ text: String) -> some View {
        VStack(alignment: .leading, spacing: 10) {
            Rule.hairline
            Text(title).display(20).accessibilityAddTraits(.isHeader)
            Text(text).copy(16).lineSpacing(4)
        }
    }
}
