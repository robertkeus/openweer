package nl.openweer.app.ui.parts

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.unit.dp
import nl.openweer.app.theme.palette

private const val YOU = 9
private val closingIn = listOf(
    listOf(5, 5, 4, 3, 2, 1),
    listOf(5, 6, 5, 4, 3, 1),
    listOf(4, 5, 4, 3, 1),
    listOf(3, 4, 3, YOU),
    listOf(2, 3, 1),
    listOf(1, 1),
)

/** Rain cells closing in on one red cell: you. */
@Composable
fun ClosingIn(modifier: Modifier = Modifier) {
    val colors = palette
    Canvas(modifier.fillMaxSize()) {
        val pitch = minOf(size.width / 6.93f, size.height / 6)
        val side = pitch - 3.dp.toPx()
        closingIn.forEachIndexed { y, row ->
            row.forEachIndexed { x, level ->
                drawRect(if (level == YOU) colors.now else colors.rain[level], Offset(x * pitch, y * pitch), Size(side, side))
            }
        }
    }
}
