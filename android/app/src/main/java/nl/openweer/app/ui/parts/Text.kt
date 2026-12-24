package nl.openweer.app.ui.parts

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.text.BasicText
import androidx.compose.foundation.text.TextAutoSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.layout
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.compose.ui.semantics.contentDescription
import androidx.compose.ui.semantics.heading
import androidx.compose.ui.text.TextStyle
import androidx.compose.ui.text.font.Font
import androidx.compose.ui.text.font.FontFamily
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.LineHeightStyle
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.em
import androidx.compose.ui.unit.sp
import nl.openweer.app.R
import nl.openweer.app.theme.palette

private val archivo = FontFamily(Font(R.font.archivo_semibold, FontWeight.SemiBold))
private val geistMono = FontFamily(Font(R.font.geist_mono_regular), Font(R.font.geist_mono_medium, FontWeight.Medium))

/** Keeps a line as tall as the design says, above the first line and below the last too. */
private val fullLines = LineHeightStyle(LineHeightStyle.Alignment.Center, LineHeightStyle.Trim.None)

/** Archivo SemiBold: the answer. Large sizes are tracked tighter than small ones. */
fun displayStyle(size: Int) = TextStyle(
    fontFamily = archivo, fontWeight = FontWeight.SemiBold, fontSize = size.sp, lineHeight = (if (size >= 28) 1.0 else 1.2).em,
    letterSpacing = (if (size >= 28) -0.045 else -0.01).em, lineHeightStyle = fullLines, fontFeatureSettings = "tnum",
)

/** Text so large that rows have to become columns. */
val isLargeText: Boolean @Composable get() = LocalDensity.current.fontScale > 1.3f

/** Geist Mono: small labels. */
fun labelStyle(size: Int = 12, medium: Boolean = false) = TextStyle(
    fontFamily = geistMono, fontWeight = if (medium) FontWeight.Medium else FontWeight.Normal,
    fontSize = size.sp, lineHeight = 1.35.em, lineHeightStyle = fullLines,
)

/** The phone's own font: running text. */
fun copyStyle(size: Int = 16, medium: Boolean = false) = TextStyle(
    fontWeight = if (medium) FontWeight.Medium else FontWeight.Normal,
    fontSize = size.sp, lineHeight = 1.5.em, lineHeightStyle = fullLines, fontFeatureSettings = "tnum",
)

@Composable
fun Display(text: String, size: Int, modifier: Modifier = Modifier, color: Color = palette.ink, maxLines: Int = 1) =
    BasicText(
        text, if (size >= 28) modifier.solid(size) else modifier, displayStyle(size).copy(color = color),
        overflow = TextOverflow.Ellipsis, maxLines = maxLines,
    )

/** Sets a line as tall as its type size. Compose itself never goes below the height of the font; the design does. */
private fun Modifier.solid(size: Int) = layout { measurable, constraints ->
    val line = measurable.measure(constraints.copy(minHeight = 0))
    val height = size.sp.roundToPx()
    layout(line.width, height) { line.place(0, (height - line.height) / 2) }
}

@Composable
fun Label(text: String, modifier: Modifier = Modifier, color: Color = palette.ink, size: Int = 12, medium: Boolean = false) =
    BasicText(text, modifier, labelStyle(size, medium).copy(color = color))

@Composable
fun Copy(
    text: String,
    modifier: Modifier = Modifier,
    size: Int = 16,
    medium: Boolean = false,
    color: Color = palette.ink,
    maxLines: Int = Int.MAX_VALUE,
) = BasicText(text, modifier, copyStyle(size, medium).copy(color = color), overflow = TextOverflow.Ellipsis, maxLines = maxLines)

/** The answer, one line per line of [text]. A line that is too wide shrinks instead of breaking inside a word. */
@Composable
fun Headline(text: String, modifier: Modifier = Modifier, size: Int = 46) {
    Column(
        modifier.clearAndSetSemantics {
            contentDescription = text.replace("-\n", "").replace("\n", " ")
            heading()
        },
        Arrangement.Top,
    ) {
        text.split("\n").forEach { line ->
            BasicText(
                line,
                Modifier.solid(size),
                style = displayStyle(size).copy(color = palette.ink),
                maxLines = 1,
                softWrap = false,
                autoSize = TextAutoSize.StepBased(minFontSize = 16.sp, maxFontSize = size.sp, stepSize = 1.sp),
            )
        }
    }
}
