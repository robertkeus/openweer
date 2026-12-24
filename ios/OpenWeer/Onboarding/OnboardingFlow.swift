import SwiftUI

struct OnboardingFlow: View {
    let onComplete: () -> Void

    @State private var page = 0

    var body: some View {
        TabView(selection: $page) {
            WelcomeScreen(onContinue: { page = 1 }).tag(0)
            LocationPermissionScreen(onContinue: { page = 2 }).tag(1)
            NotificationsScreen(onContinue: onComplete).tag(2)
        }
        .tabViewStyle(.page(indexDisplayMode: .never))
        .background(Color.owPaper.ignoresSafeArea())
    }
}

/// A picture that gives way to the words: headline, one sentence, one or two buttons.
struct OnboardingPage<Art: View, Actions: View>: View {
    let title: String
    let text: String
    /// Keeps the headline in place on pages whose text differs by a line.
    var textHeight: CGFloat = 72
    @ViewBuilder let art: Art
    @ViewBuilder let actions: Actions
    @Environment(\.dynamicTypeSize) private var typeSize

    var body: some View {
        VStack(alignment: .leading, spacing: 0) {
            if typeSize.isAccessibilitySize {
                ScrollView { words.padding(.vertical, 24) }
            } else {
                art.frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .topLeading).clipped()
                words
            }
            VStack(spacing: 8) { actions }
                .padding(.horizontal, 20)
                .padding(.top, 34)
                .padding(.bottom, 4)
        }
        .frame(maxWidth: .infinity, maxHeight: .infinity, alignment: .leading)
        .background(Color.owPaper.ignoresSafeArea())
    }

    private var words: some View {
        VStack(alignment: .leading, spacing: 10) {
            Headline(title, size: 54)
            Text(text)
                .copy(16)
                .lineSpacing(4)
                .foregroundStyle(Color.owMuted)
                .frame(maxWidth: 350, minHeight: textHeight, alignment: .topLeading)
        }
        .padding(.horizontal, 20)
    }
}
