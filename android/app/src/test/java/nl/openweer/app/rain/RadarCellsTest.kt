package nl.openweer.app.rain

import org.junit.Assert.assertEquals
import org.junit.Assert.assertTrue
import org.junit.Test

class RadarCellsTest {
    private fun tile(colour: (x: Int, y: Int) -> Int) = IntArray(RadarCells.TILE * RadarCells.TILE) { colour(it % RadarCells.TILE, it / RadarCells.TILE) }

    @Test fun `every palette colour maps to its class`() {
        val palette = listOf(0x9BC3F1, 0x5C8EE8, 0x1F5DD0, 0xF5D52D, 0xF59F2D, 0xE6353D, 0xA3151F, 0xC026D3)
        assertEquals(listOf(1, 2, 3, 4, 5, 6, 6, 6), palette.map { RadarCells.classify(it or (0xBE shl 24)) })
    }

    @Test fun `a slightly different colour still finds its class`() = assertEquals(3, RadarCells.classify(0xBE205CCE.toInt()))

    @Test fun `clear pixels are dry`() = assertEquals(0, RadarCells.classify(0x00FF0000))

    @Test fun `a cell is the mean of its pixels`() {
        // The left half of the first cell is class 4, the right half is dry: together class 2.
        val levels = RadarCells.levels(tile { x, y -> if (x < 4 && y < 8) 0xBEF5D52D.toInt() else 0 })
        assertEquals(2, levels[0].toInt())
        assertTrue(levels.drop(1).all { it.toInt() == 0 })
    }

    @Test fun `cells run row by row`() {
        val levels = RadarCells.levels(tile { x, y -> if (x / 8 == 5 && y / 8 == 2) 0xBE9BC3F1.toInt() else 0 })
        assertEquals(listOf(2 * RadarCells.PER_SIDE + 5), levels.indices.filter { levels[it] > 0 })
    }
}
