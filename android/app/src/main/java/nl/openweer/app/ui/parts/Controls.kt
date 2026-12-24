package nl.openweer.app.ui.parts

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.defaultMinSize
import androidx.compose.foundation.layout.fillMaxHeight
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.selection.toggleable
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import nl.openweer.app.theme.palette

/** The one frame controls have: solid ink, or paper with an ink line. */
@Composable
fun Modifier.inkBox(filled: Boolean = false): Modifier =
    background(if (filled) palette.ink else palette.paper).border(1.dp, palette.ink)

/** Full-width action: words on the left, a glyph on the right. */
@Composable
fun WideButton(
    title: String,
    @DrawableRes icon: Int? = null,
    solid: Boolean = true,
    enabled: Boolean = true,
    onClick: () -> Unit,
) {
    val color = if (solid) palette.onInk else palette.ink
    Row(
        Modifier.fillMaxWidth().alpha(if (enabled) 1f else 0.4f).inkBox(solid)
            .clickable(enabled, role = Role.Button, onClick = onClick)
            .heightIn(min = 56.dp).padding(horizontal = 20.dp, vertical = 8.dp),
        Arrangement.spacedBy(16.dp),
        Alignment.CenterVertically,
    ) {
        Copy(title, Modifier.weight(1f), medium = true, color = color)
        if (icon != null) Glyph(icon, 18.dp, color = color)
    }
}

/** A glyph you can press, at least 48dp in both directions. */
@Composable
fun GlyphButton(
    @DrawableRes icon: Int,
    label: String,
    modifier: Modifier = Modifier,
    size: Dp = 20.dp,
    color: Color = palette.ink,
    enabled: Boolean = true,
    onClick: () -> Unit,
) = Box(
    modifier.clickable(enabled, role = Role.Button, onClick = onClick).semantics { contentDescription = label }
        .defaultMinSize(48.dp, 48.dp),
    Alignment.Center,
) { Glyph(icon, size, color = color) }

/** A row with a square switch. The knob carries the state too, so colour is never the only cue. */
@Composable
fun SwitchRow(title: String, on: Boolean, onChange: (Boolean) -> Unit) = Row(
    Modifier.fillMaxWidth().toggleable(on, role = Role.Switch, onValueChange = onChange).heightIn(min = 56.dp),
    Arrangement.spacedBy(12.dp),
    Alignment.CenterVertically,
) {
    Copy(title, Modifier.weight(1f))
    Box(Modifier.size(52.dp, 30.dp).inkBox(on)) {
        Spacer(
            Modifier.offset(x = if (on) 25.dp else 3.dp, y = 3.dp).size(24.dp)
                .background(if (on) palette.onInk else palette.ink),
        )
    }
}

/** One choice out of a few, as adjoining squares. */
@Composable
fun <T> SegmentRow(
    values: List<T>,
    selected: T,
    onSelect: (T) -> Unit,
    minHeight: Dp = 48.dp,
    content: @Composable BoxScope.(value: T, color: Color) -> Unit,
) = Row(Modifier.fillMaxWidth().height(IntrinsicSize.Min).inkBox()) {
    values.forEach { value ->
        val chosen = value == selected
        Box(
            Modifier.weight(1f).fillMaxHeight().background(if (chosen) palette.ink else Color.Transparent)
                .selectable(chosen, role = Role.RadioButton) { onSelect(value) }
                .heightIn(min = minHeight).padding(vertical = 6.dp),
            Alignment.Center,
        ) { content(value, if (chosen) palette.onInk else palette.ink) }
    }
}

/** A list row: words, an optional note below them, a value and a glyph on the right. */
@Composable
fun ValueRow(
    title: String,
    modifier: Modifier = Modifier,
    note: String? = null,
    value: String? = null,
    @DrawableRes icon: Int? = null,
) = Row(
    modifier.fillMaxWidth().heightIn(min = 56.dp).padding(vertical = 8.dp),
    Arrangement.spacedBy(8.dp),
    Alignment.CenterVertically,
) {
    Column(Modifier.weight(1f)) {
        Copy(title)
        if (note != null) Copy(note, size = 14, color = palette.muted)
    }
    if (value != null) Copy(value, medium = true)
    if (icon != null) Glyph(icon, 16.dp, color = palette.muted)
}
