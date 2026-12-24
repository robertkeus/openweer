import Foundation

enum ChatRole: String, Codable, Sendable {
    case user
    case assistant
}

struct ChatMessage: Identifiable, Hashable, Sendable {
    let id: UUID
    var role: ChatRole
    var content: String
    /// What the conversation shows when it is shorter than what the model gets.
    var title: String?

    init(id: UUID = UUID(), role: ChatRole, content: String, title: String? = nil) {
        self.id = id
        self.role = role
        self.content = content
        self.title = title
    }
}

/// A ready-made question: the row shows `label`, the model gets the longer
/// `prompt`. Same four as `web/app/lib/ai-chat.ts`.
struct ChatStarter: Identifiable, Hashable, Sendable {
    let label: String
    let prompt: String
    var id: String { label }

    static var all: [ChatStarter] {
        [
            ChatStarter(label: L("Wanneer kan ik droog naar buiten?"),
                        prompt: L("Op basis van de huidige neerslagverwachting voor mijn locatie, wanneer is het komende 2 uur het meest droog?")),
            ChatStarter(label: L("Kan ik nu fietsen?"),
                        prompt: L("Is het verstandig om de komende 30 minuten te fietsen op mijn locatie? Houd rekening met regen en intensiteit.")),
            ChatStarter(label: L("Leg het weer uit"),
                        prompt: L("Leg het huidige weerbeeld op mijn locatie in begrijpelijke taal uit. Geef ook tips voor de komende 2 uur.")),
            ChatStarter(label: L("Vergelijk met steden in de buurt"),
                        prompt: L("Vergelijk de regen op mijn locatie met andere grote steden in Nederland. Waar is het droger?"))
        ]
    }
}
