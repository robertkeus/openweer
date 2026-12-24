package nl.openweer.app.settings

import android.content.Context
import android.content.SharedPreferences
import androidx.compose.runtime.MutableState
import androidx.compose.runtime.mutableStateOf
import androidx.core.content.edit
import kotlinx.serialization.KSerializer
import kotlinx.serialization.builtins.ListSerializer
import kotlinx.serialization.builtins.MapSerializer
import kotlinx.serialization.builtins.serializer
import nl.openweer.app.favorites.Favorite
import nl.openweer.app.net.AppJson
import nl.openweer.app.net.InstantSerializer
import nl.openweer.app.place.Place
import nl.openweer.app.text.AppLanguage
import nl.openweer.app.text.Language
import nl.openweer.app.text.tr
import java.time.Instant
import kotlin.properties.ReadWriteProperty
import kotlin.reflect.KProperty

enum class ThemeChoice {
    SYSTEM, LIGHT, DARK;

    val title: String
        get() = when (this) {
            SYSTEM -> tr("Systeem", "System")
            LIGHT -> tr("Licht", "Light")
            DARK -> tr("Donker", "Dark")
        }
}

/**
 * Everything the app remembers, kept on the phone only. Values are snapshot
 * state: read them in a composable and it follows every change.
 */
object Prefs {
    private lateinit var store: SharedPreferences
    private val loaders = mutableListOf<() -> Unit>() // before the properties: they add themselves

    var onboarded by value(false, { getBoolean(it, false) }, { key, v -> putBoolean(key, v) })
    var alertsOn by value(false, { getBoolean(it, false) }, { key, v -> putBoolean(key, v) })
    var hoursAhead by value(2, { getInt(it, 2) }, { key, v -> putInt(key, v) })
    var theme by value(
        ThemeChoice.SYSTEM,
        { key -> ThemeChoice.entries.firstOrNull { it.name == getString(key, null) } ?: ThemeChoice.SYSTEM },
        { key, v -> putString(key, v.name) },
    )

    /** The place on screen. Widgets show the same one. */
    var place by json(Place.amsterdam, Place.serializer())
    var favorites by json(emptyList(), ListSerializer(Favorite.serializer()))

    /** Until when each favourite has been warned, so that one shower gives one alert. */
    var warnedUntil by json(emptyMap(), MapSerializer(String.serializer(), InstantSerializer))

    var language: Language
        get() = AppLanguage.current
        set(value) {
            AppLanguage.current = value
            store.edit { putString("language", value.tag) }
        }

    fun load(context: Context) {
        store = context.getSharedPreferences("openweer", Context.MODE_PRIVATE)
        AppLanguage.current = Language.of(store.getString("language", null))
        loaders.forEach { it() }
    }

    private fun <T> json(default: T, serializer: KSerializer<T>) = value(
        default,
        { key -> getString(key, null)?.let { runCatching { AppJson.decodeFromString(serializer, it) }.getOrNull() } ?: default },
        { key, v -> putString(key, AppJson.encodeToString(serializer, v)) },
    )

    private fun <T> value(
        default: T,
        read: SharedPreferences.(String) -> T,
        write: SharedPreferences.Editor.(String, T) -> Unit,
    ) = Stored(default, read, write)

    private class Stored<T>(
        default: T,
        private val read: SharedPreferences.(String) -> T,
        private val write: SharedPreferences.Editor.(String, T) -> Unit,
    ) : ReadWriteProperty<Prefs, T> {
        private val state: MutableState<T> = mutableStateOf(default)

        operator fun provideDelegate(thisRef: Prefs, property: KProperty<*>): Stored<T> = apply {
            Prefs.loaders += { state.value = store.read(property.name) }
        }

        override fun getValue(thisRef: Prefs, property: KProperty<*>): T = state.value

        override fun setValue(thisRef: Prefs, property: KProperty<*>, value: T) {
            state.value = value
            store.edit { write(property.name, value) }
        }
    }
}
