import Foundation

enum LanguagePreference: String, CaseIterable, Identifiable, Sendable {
    case nl, en
    var id: String { rawValue }

    static var systemDefault: LanguagePreference {
        Locale.current.language.languageCode?.identifier == "nl" ? .nl : .en
    }

    /// `en_GB` for English: 24-hour clock and day before month, as in Dutch.
    var locale: Locale { Locale(identifier: self == .nl ? "nl_NL" : "en_GB") }

    var bundle: Bundle {
        Bundle.main.path(forResource: rawValue, ofType: "lproj").flatMap(Bundle.init(path:)) ?? .main
    }
}

/// The language the interface speaks. Observable, so every view that prints a
/// string through `L` redraws when the user picks another language.
@Observable
final class AppLanguage: @unchecked Sendable {
    static let shared = AppLanguage()
    static let storageKey = "language"

    var current: LanguagePreference

    private init() { current = Self.stored() }

    /// Widget processes outlive a change in the app; call before building a timeline.
    func reload() { current = Self.stored() }

    private static func stored() -> LanguagePreference {
        AppGroup.userDefaults.string(forKey: storageKey).flatMap(LanguagePreference.init) ?? .systemDefault
    }
}

/// Localised text in the app's own language. Dutch text is the key.
func L(_ key: String.LocalizationValue) -> String {
    let language = AppLanguage.shared.current
    return String(localized: key, bundle: language.bundle, locale: language.locale)
}
