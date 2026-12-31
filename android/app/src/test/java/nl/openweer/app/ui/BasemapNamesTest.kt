package nl.openweer.app.ui

import nl.openweer.app.text.Language
import nl.openweer.app.ui.map.basemapNames
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertTrue
import org.junit.Test
import java.io.File

class BasemapNamesTest {
    private val style = File("src/main/assets/basemap-light.json").readText()

    @Test fun `the Dutch app shows Dutch names`() {
        assertTrue("\"name:nl\"" in style)
        assertEquals(style, basemapNames(style, Language.NL))
    }

    @Test fun `the English app shows the names used in the place itself`() {
        assertFalse("name:nl" in basemapNames(style, Language.EN))
    }
}
