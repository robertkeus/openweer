package nl.openweer.app.ui.settings

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalUriHandler
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.dp
import nl.openweer.app.BuildConfig
import nl.openweer.app.R
import nl.openweer.app.settings.Prefs
import nl.openweer.app.settings.ThemeChoice
import nl.openweer.app.text.Language
import nl.openweer.app.text.appName
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.ChoiceMenu
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.Page
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.SubScreen
import nl.openweer.app.ui.parts.SwitchRow
import nl.openweer.app.ui.parts.ValueRow

/** Notifications, appearance, about and legal: four short groups. */
@Composable
fun SettingsScreen(alertsOn: Boolean, onAlerts: (Boolean) -> Unit, onFavorites: () -> Unit, onAbout: () -> Unit, onBack: () -> Unit) {
    val browser = LocalUriHandler.current
    SubScreen(tr("Instellingen", "Settings"), onBack) {
        Page(spacing = 20) {
            Group(tr("Meldingen", "Notifications"), first = true) {
                SwitchRow(tr("Regenmeldingen", "Rain notifications"), alertsOn, onAlerts)
                if (alertsOn && Prefs.favorites.isEmpty()) {
                    Copy(
                        tr("Voeg favoriete locaties toe om regenmeldingen te ontvangen.", "Add favorite locations to receive rain alerts."),
                        Modifier.padding(bottom = 14.dp), size = 14, color = palette.muted,
                    )
                }
                Rule(soft = true)
                ValueRow(tr("Favorieten", "Favorites"), Modifier.button(onFavorites), value = "${Prefs.favorites.size}", icon = R.drawable.ic_chevron_right)
            }
            Group(tr("Weergave", "Appearance")) {
                ChoiceRow(tr("Thema", "Theme"), ThemeChoice.entries, Prefs.theme, { it.title }) { Prefs.theme = it }
                Rule(soft = true)
                ChoiceRow(tr("Taal", "Language"), Language.entries, Prefs.language, { if (it == Language.NL) "Nederlands" else "English" }) {
                    Prefs.language = it
                }
            }
            Group(tr("Over", "About") + " " + appName()) {
                ValueRow(tr("Hoe is dit gebouwd", "How it's built"), Modifier.button(onAbout), icon = R.drawable.ic_chevron_right)
                Rule(soft = true)
                ValueRow(
                    "Robert Keus", Modifier.button { browser.openUri("https://www.linkedin.com/in/robertkeus/") },
                    note = tr("Persoonlijk project", "Personal project"), icon = R.drawable.ic_arrow_up_right,
                )
                Rule(soft = true)
                ValueRow(tr("Versie", "Version"), Modifier.semantics(mergeDescendants = true) {}, value = BuildConfig.VERSION_NAME)
            }
            Group(tr("Juridisch", "Legal")) {
                ValueRow(tr("Privacy", "Privacy"), Modifier.button { browser.openUri("${Prefs.language.website}/privacy") }, icon = R.drawable.ic_arrow_up_right)
                Rule(soft = true)
                ValueRow(tr("Voorwaarden", "Terms"), Modifier.button { browser.openUri("${Prefs.language.website}/terms") }, icon = R.drawable.ic_arrow_up_right)
            }
        }
    }
}

private fun Modifier.button(onClick: () -> Unit) = clickable(role = Role.Button, onClick = onClick)

@Composable
private fun Group(title: String, first: Boolean = false, rows: @Composable ColumnScope.() -> Unit) = Column {
    if (!first) Rule()
    Label(title, Modifier.padding(vertical = 10.dp).semantics { heading() })
    Rule(soft = true)
    rows()
}

@Composable
private fun <T> ChoiceRow(title: String, values: List<T>, selected: T, name: (T) -> String, onSelect: (T) -> Unit) {
    var open by remember { mutableStateOf(false) }
    Box {
        ValueRow(title, Modifier.clickable(role = Role.DropdownList) { open = true }, value = name(selected))
        ChoiceMenu(open, { open = false }, values, selected, name, onSelect)
    }
}
