import SwiftUI

/// Ask about the weather. Questions and answers read as one text, not as bubbles.
struct ChatSheet: View {
    @Environment(AppState.self) private var appState
    @Environment(\.colorScheme) private var colorScheme
    @Environment(\.accessibilityReduceMotion) private var reduceMotion
    @Environment(\.dismiss) private var dismiss

    @State private var messages: [ChatMessage] = []
    @State private var draft = ""
    @State private var streaming: Task<Void, Never>?
    @State private var failed = false

    private static let end = "end"

    var body: some View {
        VStack(spacing: 0) {
            SheetHeader(title: L("Vraag het"), action: L("Sluit")) { dismiss() }
            ScrollViewReader { proxy in
                ScrollView {
                    VStack(alignment: .leading, spacing: 0) {
                        Headline(L("Stel een\nweervraag.")).padding(.vertical, 20)
                        if !messages.isEmpty { conversation }
                        starters
                        Color.clear.frame(height: 1).id(Self.end)
                    }
                    .padding(.horizontal, 20)
                }
                .scrollDismissesKeyboard(.interactively)
                .onChange(of: messages.last?.content) {
                    withAnimation(reduceMotion ? nil : .easeOut(duration: 0.2)) {
                        proxy.scrollTo(messages.last?.id, anchor: .bottom)
                    }
                }
            }
            field
        }
        .buttonStyle(.plain)
        .foregroundStyle(Color.owInk)
        .squareSheet()
        .onDisappear { streaming?.cancel() }
    }

    // MARK: Parts

    private var conversation: some View {
        VStack(alignment: .leading, spacing: 0) {
            Rule()
            ForEach(messages) { message in
                ChatTurn(message: message).id(message.id)
                Rule.hairline
            }
            if failed {
                Text(L("Het antwoord kwam niet door. Probeer het nog eens."))
                    .copy(16)
                    .padding(.vertical, 16)
                    .accessibilityIdentifier("chat.error")
            }
        }
        .padding(.bottom, 28)
    }

    /// The questions that have not been asked yet.
    @ViewBuilder
    private var starters: some View {
        let asked = Set(messages.compactMap(\.title))
        let open = ChatStarter.all.filter { !asked.contains($0.label) }
        if streaming == nil, !open.isEmpty {
            if messages.isEmpty {
                Rule()
            } else {
                Text(L("Ook handig")).label().foregroundStyle(Color.owMuted).frame(minHeight: 31)
                Rule.hairline
            }
            ForEach(open) { starter in
                Button { send(starter.prompt, title: starter.label) } label: {
                    HStack {
                        Text(starter.label).copy(16).multilineTextAlignment(.leading)
                        Spacer(minLength: 12)
                        Image(systemName: "arrow.right").copy(16)
                    }
                    .padding(.vertical, 8)
                    .frame(minHeight: 51)
                    .contentShape(Rectangle())
                }
                .accessibilityIdentifier("chat.starter")
                Rule.hairline
            }
        }
    }

    private var field: some View {
        HStack(alignment: .bottom, spacing: 0) {
            TextField("", text: $draft, prompt: Text(L("Stel een vraag")).foregroundStyle(Color.owMuted), axis: .vertical)
                .copy(16)
                .lineLimit(1...5)
                .tint(Color.owInk)
                .padding(.horizontal, 16)
                .padding(.vertical, 12)
                .frame(minHeight: 52)
                .accessibilityLabel(L("Stel een vraag"))
                .accessibilityIdentifier("chat.input")
            Button(action: sendOrStop) {
                Image(systemName: streaming == nil ? "arrow.up" : "stop.fill")
                    .copy(18)
                    .foregroundStyle(Color.owOnInk)
                    .frame(width: 52)
                    .frame(minHeight: 52, maxHeight: .infinity)
                    .background(Color.owInk)
            }
            .accessibilityLabel(streaming == nil ? L("Verstuur") : L("Stop"))
            .accessibilityIdentifier("chat.send")
        }
        .fixedSize(horizontal: false, vertical: true)
        .inkBox()
        .padding(.horizontal, 20)
        .padding(.vertical, 8)
    }

    // MARK: Sending

    private func sendOrStop() {
        if let streaming {
            streaming.cancel()
            self.streaming = nil
            messages.removeAll { $0.role == .assistant && $0.content.isEmpty }
        } else {
            send(draft)
        }
    }

    private func send(_ text: String, title: String? = nil) {
        let question = text.trimmingCharacters(in: .whitespacesAndNewlines)
        guard !question.isEmpty, streaming == nil else { return }
        draft = ""
        failed = false
        messages.append(ChatMessage(role: .user, content: question, title: title))
        let conversation = messages
        let reply = ChatMessage(role: .assistant, content: "")
        messages.append(reply)
        let context = ChatContext(
            locationName: appState.locationName,
            coordinate: appState.coordinate,
            cursorFrame: appState.currentFrame,
            rain: appState.rain,
            language: appState.language,
            isDark: colorScheme == .dark
        )
        streaming = Task {
            do {
                try await ChatStreamClient().stream(messages: conversation, context: context) { delta in
                    if let i = messages.firstIndex(where: { $0.id == reply.id }) { messages[i].content += delta }
                }
            } catch {
                failed = !Task.isCancelled
            }
            if Task.isCancelled { return }
            messages.removeAll { $0.id == reply.id && $0.content.isEmpty }
            streaming = nil
        }
    }
}

/// One turn: who speaks, then what they say.
struct ChatTurn: View {
    let message: ChatMessage

    var body: some View {
        VStack(alignment: .leading, spacing: 6) {
            Text(message.role == .user ? L("Jij") : "OpenWeer").label().foregroundStyle(Color.owMuted)
            if message.role == .user {
                Text(message.title ?? message.content).display(20).fixedSize(horizontal: false, vertical: true)
            } else if message.content.isEmpty {
                VStack(alignment: .leading, spacing: 8) {
                    Skeleton(width: 300, height: 16)
                    Skeleton(width: 220, height: 16)
                }
                .padding(.vertical, 4)
                .accessibilityElement()
                .accessibilityLabel(L("Antwoord laden"))
            } else {
                Text(Self.markdown(message.content)).copy(16).lineSpacing(5).textSelection(.enabled)
            }
        }
        .padding(.top, 14)
        .padding(.bottom, 18)
        .frame(maxWidth: .infinity, alignment: .leading)
    }

    /// The model writes light markdown; bold and line breaks are kept. A link is
    /// only its words: they could name one address and open another.
    static func markdown(_ text: String) -> AttributedString {
        var styled = (try? AttributedString(markdown: text, options: .init(interpretedSyntax: .inlineOnlyPreservingWhitespace)))
            ?? AttributedString(text)
        styled.link = nil
        return styled
    }
}
