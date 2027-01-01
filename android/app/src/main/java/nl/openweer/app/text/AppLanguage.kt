package nl.openweer.app.text

import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.setValue
import java.util.Locale

enum class Language(val tag: String, val locale: Locale, /** For the pages the app links to. */ val website: String) {
    NL("nl", Locale.forLanguageTag("nl-NL"), "https://openweer.nl"),

    /** British English: 24-hour clock and day before month, as in Dutch. */
    EN("en", Locale.UK, "https://openrainradar.com");

    companion object {
        /** The language with this tag, or else the one the phone speaks. */
        fun of(tag: String?): Language =
            entries.firstOrNull { it.tag == tag } ?: if (Locale.getDefault().language == "nl") NL else EN
    }
}

/** The language the app speaks. Snapshot state, so every text redraws when it changes. */
object AppLanguage {
    var current by mutableStateOf(Language.of(null))
}

/** Text in the app's own language. Both versions sit side by side, so neither can be forgotten. */
fun tr(nl: String, en: String, vararg args: Any): String {
    val language = AppLanguage.current
    val text = if (language == Language.NL) nl else en
    return if (args.isEmpty()) text else text.format(language.locale, *args)
}
