package nl.openweer.app.ui.parts

import androidx.compose.foundation.IndicationNodeFactory
import androidx.compose.foundation.interaction.FocusInteraction
import androidx.compose.foundation.interaction.InteractionSource
import androidx.compose.foundation.interaction.PressInteraction
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.drawscope.ContentDrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.node.CompositionLocalConsumerModifierNode
import androidx.compose.ui.node.DelegatableNode
import androidx.compose.ui.node.DrawModifierNode
import androidx.compose.ui.node.currentValueOf
import androidx.compose.ui.node.invalidateDraw
import androidx.compose.ui.unit.dp
import kotlinx.coroutines.launch
import nl.openweer.app.theme.LocalPalette

/**
 * How the app answers a touch: a grey veil while pressed. With a keyboard, a
 * ring of ink and paper shows where you are, visible on both.
 */
object InkIndication : IndicationNodeFactory {
    override fun create(interactionSource: InteractionSource): DelegatableNode = Node(interactionSource)

    override fun equals(other: Any?) = other === this
    override fun hashCode() = 1

    private class Node(private val source: InteractionSource) :
        Modifier.Node(), DrawModifierNode, CompositionLocalConsumerModifierNode {
        private var pressed = false
        private var focused = false

        override fun onAttach() {
            coroutineScope.launch {
                source.interactions.collect {
                    when (it) {
                        is PressInteraction.Press -> pressed = true
                        is PressInteraction.Release, is PressInteraction.Cancel -> pressed = false
                        is FocusInteraction.Focus -> focused = true
                        is FocusInteraction.Unfocus -> focused = false
                    }
                    invalidateDraw()
                }
            }
        }

        override fun ContentDrawScope.draw() {
            drawContent()
            if (pressed) drawRect(Color.Gray, alpha = 0.22f)
            if (focused) {
                ring(currentValueOf(LocalPalette).ink, 0f)
                ring(currentValueOf(LocalPalette).paper, 2.dp.toPx())
            }
        }

        private fun ContentDrawScope.ring(color: Color, inset: Float) {
            val width = 2.dp.toPx()
            val at = inset + width / 2
            drawRect(color, Offset(at, at), Size(size.width - 2 * at, size.height - 2 * at), style = Stroke(width))
        }
    }
}
