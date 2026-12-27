package nl.openweer.app.ui.parts

import androidx.annotation.DrawableRes
import androidx.compose.foundation.background
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.ColumnScope
import androidx.compose.foundation.layout.IntrinsicSize
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.WindowInsetsSides
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.heightIn
import androidx.compose.foundation.layout.only
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.layout.widthIn
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.selection.selectable
import androidx.compose.foundation.verticalScroll
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.Role
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.semantics.semantics
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.IntRect
import androidx.compose.ui.unit.IntSize
import androidx.compose.ui.unit.LayoutDirection
import androidx.compose.ui.unit.dp
import androidx.compose.ui.window.Dialog
import androidx.compose.ui.window.DialogProperties
import androidx.compose.ui.window.Popup
import androidx.compose.ui.window.PopupPositionProvider
import androidx.compose.ui.window.PopupProperties
import nl.openweer.app.R
import nl.openweer.app.text.tr
import nl.openweer.app.theme.palette

/** On a tablet a sub-screen stays a readable column. */
private val column = 640.dp

/** A full screen on top of the radar: a way back, a title, and sometimes one action in words. */
@Composable
fun SubScreen(
    title: String,
    onBack: () -> Unit,
    @DrawableRes icon: Int = R.drawable.ic_arrow_left,
    backLabel: String = tr("Terug", "Back"),
    action: String? = null,
    actionEnabled: Boolean = true,
    onAction: () -> Unit = {},
    content: @Composable ColumnScope.() -> Unit,
) = Column(
    Modifier.fillMaxSize().background(palette.paper).windowInsetsPadding(WindowInsets.safeDrawing),
    horizontalAlignment = Alignment.CenterHorizontally,
) {
    // The arrow and the cross have different edges; both start on the margin, and the title where the radar has the place.
    val inset = if (icon == R.drawable.ic_close) 1.dp else 4.dp
    Row(
        Modifier.widthIn(max = column).fillMaxWidth().heightIn(min = 56.dp).padding(start = inset, end = 8.dp),
        verticalAlignment = Alignment.CenterVertically,
    ) {
        GlyphButton(icon, backLabel, onClick = onBack)
        Display(title, 20, Modifier.weight(1f).padding(start = 8.dp - inset).semantics { heading() })
        if (action != null) {
            Box(
                Modifier.alpha(if (actionEnabled) 1f else 0.4f)
                    .clickable(actionEnabled, role = Role.Button, onClick = onAction)
                    .heightIn(min = 48.dp).padding(horizontal = 12.dp),
                Alignment.Center,
            ) { Copy(action, medium = true) }
        }
    }
    Rule()
    Column(Modifier.widthIn(max = column).fillMaxWidth().weight(1f), content = content)
}

/** A scrolling column of words with the margins every screen has. */
@Composable
fun ColumnScope.Page(spacing: Int = 0, content: @Composable ColumnScope.() -> Unit) = Column(
    Modifier.fillMaxWidth().weight(1f).verticalScroll(rememberScrollState()).padding(horizontal = 20.dp).padding(bottom = 24.dp),
    Arrangement.spacedBy(spacing.dp),
    content = content,
)

/** Right-aligned with what was pressed, or left-aligned when that does not fit: below it, or above it when there is no room below. */
private class NextToAnchor(private val gap: Int) : PopupPositionProvider {
    override fun calculatePosition(anchorBounds: IntRect, windowSize: IntSize, layoutDirection: LayoutDirection, popupContentSize: IntSize): IntOffset {
        val below = anchorBounds.bottom + gap
        val fits = below + popupContentSize.height <= windowSize.height
        val y = if (fits) below else (anchorBounds.top - gap - popupContentSize.height).coerceAtLeast(0)
        val right = anchorBounds.right - popupContentSize.width
        return IntOffset(if (right >= 0) right else anchorBounds.left, y)
    }
}

/** A square menu. The chosen row is filled, like every chosen thing in the app. */
@Composable
fun <T> ChoiceMenu(
    open: Boolean,
    onClose: () -> Unit,
    values: List<T>,
    selected: T,
    name: (T) -> String,
    onSelect: (T) -> Unit,
) {
    if (!open) return
    val position = with(LocalDensity.current) { remember(this) { NextToAnchor(4.dp.roundToPx()) } }
    // A long list opens at the chosen row, and shows half a row to say there is more.
    val scroll = rememberScrollState(with(LocalDensity.current) { (48.dp * (values.indexOf(selected) - 3).coerceAtLeast(0)).roundToPx() })
    Popup(position, onDismissRequest = onClose, properties = PopupProperties(focusable = true)) {
        Column(Modifier.width(IntrinsicSize.Max).widthIn(min = 184.dp).heightIn(max = 360.dp).inkBox().verticalScroll(scroll)) {
            values.forEach { value ->
                val chosen = value == selected
                Box(
                    Modifier.fillMaxWidth().background(if (chosen) palette.ink else Color.Transparent)
                        .selectable(chosen, role = Role.RadioButton) { onSelect(value); onClose() }
                        .heightIn(min = 48.dp).padding(horizontal = 16.dp),
                    Alignment.CenterStart,
                ) { Copy(name(value), size = 16, medium = true, color = if (chosen) palette.onInk else palette.ink) }
            }
        }
    }
}

/** Asks before something that cannot be undone, or explains why something did not work. */
@Composable
fun Question(
    title: String,
    text: String?,
    confirm: String,
    onConfirm: () -> Unit,
    @DrawableRes icon: Int? = null,
    onClose: () -> Unit,
) = Dialog(onClose, DialogProperties(usePlatformDefaultWidth = false)) {
    Column(Modifier.padding(horizontal = 20.dp).widthIn(max = 372.dp).inkBox().padding(20.dp)) {
        Display(title, 24, Modifier.semantics { heading() }, maxLines = 4)
        if (text != null) Copy(text, Modifier.padding(top = 10.dp), color = palette.muted)
        Spacer(Modifier.padding(top = 24.dp))
        WideButton(confirm, icon) { onClose(); onConfirm() }
        Spacer(Modifier.padding(top = 8.dp))
        WideButton(tr("Annuleer", "Cancel"), solid = false, onClick = onClose)
    }
}
