package nl.openweer.app.ui.favorites

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.padding
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.unit.dp
import nl.openweer.app.R
import nl.openweer.app.favorites.Favorite
import nl.openweer.app.settings.Prefs
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette
import nl.openweer.app.ui.parts.AnswerLine
import nl.openweer.app.ui.parts.ClosingIn
import nl.openweer.app.ui.parts.Copy
import nl.openweer.app.ui.parts.Display
import nl.openweer.app.ui.parts.Glyph
import nl.openweer.app.ui.parts.Headline
import nl.openweer.app.ui.parts.Label
import nl.openweer.app.ui.parts.Page
import nl.openweer.app.ui.parts.RainStrip
import nl.openweer.app.ui.parts.Rule
import nl.openweer.app.ui.parts.Skeleton
import nl.openweer.app.ui.parts.SubScreen
import nl.openweer.app.ui.parts.WideButton
import nl.openweer.app.ui.search.PlaceAnswers

/** Saved places: their answer, their next two hours, and when they warn you. */
@Composable
fun FavoritesScreen(onAdd: () -> Unit, onEdit: (Favorite) -> Unit, onBack: () -> Unit) {
    val favorites = Prefs.favorites
    SubScreen(tr("Favorieten", "Favorites"), onBack) {
        if (favorites.isEmpty()) {
            Column(Modifier.padding(20.dp), Arrangement.spacedBy(10.dp)) {
                Headline(tr("Nog geen\nfavorieten.", "No favorites\nyet."))
                Copy(
                    tr("Voeg een plek toe om een melding te krijgen voordat het daar gaat regenen.", "Add a place to be warned before it rains there."),
                    color = palette.muted,
                )
            }
            Rule()
            ClosingIn(Modifier.weight(1f))
        } else {
            Page {
                Label(period(favorites), Modifier.padding(vertical = 10.dp), palette.muted)
                favorites.forEach { FavoriteRow(it, onEdit) }
                Rule()
            }
        }
        Column(Modifier.padding(horizontal = 20.dp, vertical = 12.dp), Arrangement.spacedBy(10.dp)) {
            WideButton(tr("Plek toevoegen", "Add a place"), R.drawable.ic_add, enabled = favorites.size < Favorite.MAX, onClick = onAdd)
            Label(tr("Maximaal %d favorieten per apparaat.", "At most %d favorites per device.", Favorite.MAX), color = palette.muted)
        }
    }
}

/** "Regen, nu tot 16:20", from the first place that has an answer. One time cannot stand above places with different clocks. */
private fun period(favorites: List<Favorite>): String =
    favorites.takeIf { all -> all.distinctBy { it.place.at.zone }.size == 1 }
        ?.firstNotNullOfOrNull { PlaceAnswers[it.place.at]?.answer }
        ?.let { tr("Regen, nu tot %s", "Rain, now until %s", Fmt.time(it.horizon, it.zone)) }
        ?: tr("Regen, komende twee uur", "Rain, next two hours")

@Composable
private fun FavoriteRow(favorite: Favorite, onEdit: (Favorite) -> Unit) {
    LaunchedEffect(favorite.place.at) { PlaceAnswers.load(favorite.place.at) }
    val known = PlaceAnswers[favorite.place.at]
    Rule(soft = true)
    Column(
        Modifier.clickable(role = Role.Button, onClickLabel = tr("Bewerken", "Edit")) { onEdit(favorite) }.padding(top = 12.dp, bottom = 20.dp),
        Arrangement.spacedBy(14.dp),
    ) {
        Row(Modifier.fillMaxWidth().heightIn(min = 82.dp), verticalAlignment = Alignment.CenterVertically) {
            Column(Modifier.weight(1f), Arrangement.spacedBy(3.dp)) {
                Display(favorite.place.name, 24)
                if (known == null) Skeleton(140.dp, 14.dp, Modifier.padding(vertical = 5.dp)) else AnswerLine(known.answer, 16, palette.ink)
                Copy(favorite.summary, size = 14, color = palette.muted)
            }
            Glyph(R.drawable.ic_chevron_right, 16.dp, color = palette.muted)
        }
        RainStrip(known?.answer?.levels ?: List(25) { 0 })
    }
}
