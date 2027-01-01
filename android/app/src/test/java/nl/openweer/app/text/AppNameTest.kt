package nl.openweer.app.text

import java.io.File
import org.junit.Assert.assertEquals
import org.junit.Test

/** The name under the icon is the one of the website in that language. */
class AppNameTest {
    private fun nameIn(folder: String): String? =
        Regex("""<string name="app_name">([^<]+)</string>""").find(File("src/main/res/$folder/strings.xml").readText())?.groupValues?.get(1)

    @Test
    fun `each language has its own name`() {
        assertEquals("OpenRainRadar", nameIn("values"))
        assertEquals("OpenWeer", nameIn("values-nl"))
        assertEquals("OpenWeer", nameIn("values-fr"))
        assertEquals("OpenRegenradar", nameIn("values-de"))
    }

    @Test
    fun `legal pages open in the language of the app`() {
        assertEquals("https://openweer.nl", Language.NL.website)
        assertEquals("https://openrainradar.com", Language.EN.website)
    }
}
