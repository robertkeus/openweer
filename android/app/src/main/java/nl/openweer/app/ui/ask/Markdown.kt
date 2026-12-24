package nl.openweer.app.ui.ask

import androidx.compose.ui.text.AnnotatedString
import androidx.compose.ui.text.SpanStyle
import androidx.compose.ui.text.buildAnnotatedString
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.withStyle

private val bold = Regex("""\*\*(.+?)\*\*""")
private val bullet = Regex("""(?m)^\s*[*-]\s+""")

/** The model writes light markdown. Bold is kept and list marks become bullets; the rest is plain text. */
fun boldMarkdown(text: String): AnnotatedString = buildAnnotatedString {
    val lines = text.replace(bullet, "• ")
    var at = 0
    for (match in bold.findAll(lines)) {
        append(lines, at, match.range.first)
        withStyle(SpanStyle(fontWeight = FontWeight.SemiBold)) { append(match.groupValues[1]) }
        at = match.range.last + 1
    }
    append(lines, at, lines.length)
}
