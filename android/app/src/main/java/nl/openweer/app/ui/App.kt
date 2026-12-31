package nl.openweer.app.ui

import android.Manifest.permission.ACCESS_COARSE_LOCATION
import android.content.Intent
import android.net.Uri
import android.provider.Settings
import androidx.activity.compose.LocalActivity
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts.RequestPermission
import androidx.compose.foundation.LocalIndication
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.CompositionLocalProvider
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.semantics.clearAndSetSemantics
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.compose.LifecycleResumeEffect
import androidx.lifecycle.compose.LocalLifecycleOwner
import androidx.lifecycle.repeatOnLifecycle
import androidx.lifecycle.viewmodel.compose.viewModel
import kotlinx.coroutines.delay
import nl.openweer.app.favorites.Favorite
import nl.openweer.app.place.Locator
import nl.openweer.app.place.Place
import nl.openweer.app.settings.Prefs
import nl.openweer.app.settings.ThemeChoice
import nl.openweer.app.text.tr
import nl.openweer.app.theme.LocalPalette
import nl.openweer.app.theme.Palette
import nl.openweer.app.ui.ask.AskScreen
import nl.openweer.app.ui.days.DayScreen
import nl.openweer.app.ui.favorites.FavoriteEditScreen
import nl.openweer.app.ui.favorites.FavoritesScreen
import nl.openweer.app.ui.main.MainModel
import nl.openweer.app.ui.main.MainScreen
import nl.openweer.app.ui.onboarding.Onboarding
import nl.openweer.app.ui.parts.InkIndication
import nl.openweer.app.ui.parts.Question
import nl.openweer.app.ui.search.SearchScreen
import nl.openweer.app.ui.settings.AboutScreen
import nl.openweer.app.ui.settings.SettingsScreen

/** @param dark tells the activity which system bar icons to use */
@Composable
fun App(model: MainModel = viewModel(), dark: @Composable (Boolean) -> Unit) {
    val isDark = when (Prefs.theme) {
        ThemeChoice.SYSTEM -> isSystemInDarkTheme()
        ThemeChoice.LIGHT -> false
        ThemeChoice.DARK -> true
    }
    dark(isDark)
    val alerts = rememberAlertSwitch()
    CompositionLocalProvider(LocalPalette provides Palette.of(isDark), LocalIndication provides InkIndication) {
        if (Prefs.onboarded) Home(model, alerts) else Welcome(model, alerts)
        alerts.Explanation()
    }
}

@Composable
private fun Welcome(model: MainModel, alerts: AlertSwitch) {
    var then by remember { mutableStateOf({}) }
    var here by remember { mutableStateOf<Place?>(null) }
    val context = LocalContext.current
    val location = rememberLauncherForActivityResult(RequestPermission()) { then() }
    // Once allowed, find the place while the next page is being read.
    var asked by remember { mutableStateOf(false) }
    LaunchedEffect(asked) {
        if (asked) here = Locator(context).here()?.also(model::goTo)
    }
    Onboarding(
        askLocation = { next ->
            then = { asked = true; next() }
            location.launch(ACCESS_COARSE_LOCATION)
        },
        askAlerts = { next ->
            alerts.turnOn {
                // "Before it rains where you are" only works for a place we watch.
                val place = here
                if (Prefs.alertsOn && place != null && Prefs.favorites.isEmpty()) Prefs.favorites = listOf(Favorite.of(place))
                next()
            }
        },
        onDone = { Prefs.onboarded = true },
    )
}

@Composable
private fun Home(model: MainModel, alerts: AlertSwitch) {
    val context = LocalContext.current
    val activity = LocalActivity.current
    val screens = model.screens
    var lost by remember { mutableStateOf(false) }
    var refused by remember { mutableStateOf(false) }
    val location = rememberLauncherForActivityResult(RequestPermission()) { granted ->
        if (granted) model.recenter { lost = true } else refused = activity.isBlocked(ACCESS_COARSE_LOCATION)
    }
    fun recenter() {
        if (Locator(context).allowed) model.recenter { lost = true } else location.launch(ACCESS_COARSE_LOCATION)
    }

    LaunchedEffect(Unit) { model.start() }
    LifecycleResumeEffect(Unit) {
        model.resume()
        onPauseOrDispose { model.pause() }
    }
    val lifecycle = LocalLifecycleOwner.current.lifecycle
    LaunchedEffect(lifecycle) {
        lifecycle.repeatOnLifecycle(Lifecycle.State.RESUMED) {
            while (true) {
                delay(60_000)
                model.tick()
            }
        }
    }

    Box(Modifier.fillMaxSize()) {
        Box(if (screens.top == null) Modifier else Modifier.clearAndSetSemantics {}) { MainScreen(model, ::recenter, screens::open) }
        ScreenStack(screens) { route -> Screen(route, model, screens, alerts, ::recenter) }
    }
    if (refused) {
        Question(
            tr("Locatie staat uit", "Location is off"),
            tr("Sta locatie toe voor OpenWeer in de Android-instellingen, of kies zelf een plek.", "Allow location for OpenWeer in Android's settings, or choose a place yourself."),
            tr("Open instellingen", "Open settings"),
            { context.startActivity(Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", context.packageName, null))) },
        ) { refused = false }
    }
    if (lost) {
        Question(
            tr("Geen locatie gevonden", "No location found"),
            tr("Staat locatie aan op je toestel, en ben je in Nederland, België, Duitsland of het Verenigd Koninkrijk? Je kunt ook zelf een plek kiezen.", "Is location on, and are you in the Netherlands, Belgium, Germany or the United Kingdom? You can also choose a place yourself."),
            tr("Kies een plek", "Choose a place"),
            { screens.backToRadar(); screens.open(Route.Search) },
        ) { lost = false }
    }
}

@Composable
private fun Screen(route: Route, model: MainModel, screens: Screens, alerts: AlertSwitch, recenter: () -> Unit) {
    val back = screens::back
    when (route) {
        Route.Search -> SearchScreen(model::goTo, recenter, back)
        Route.Ask -> AskScreen(model, back)
        Route.Favorites -> FavoritesScreen({ screens.open(Route.AddFavorite) }, { screens.open(Route.EditFavorite(it)) }, back)
        Route.AddFavorite -> AddFavorite(alerts, back)
        is Route.EditFavorite -> FavoriteEditScreen(
            route.favorite,
            onSave = { saved -> alerts.setFavorites(Prefs.favorites.map { if (it.id == saved.id) saved else it }); back() },
            onDelete = { alerts.setFavorites(Prefs.favorites.filter { it.id != route.favorite.id }); back() },
            onBack = back,
        )
        Route.Settings -> SettingsScreen(alerts.isOn, alerts::set, { screens.open(Route.Favorites) }, { screens.open(Route.About) }, back)
        Route.About -> AboutScreen(back)
        is Route.Day -> DayScreen(model, route.day, back)
    }
}

/** The same search, but the place becomes a favourite. */
@Composable
private fun AddFavorite(alerts: AlertSwitch, onBack: () -> Unit) {
    val context = LocalContext.current
    var locating by remember { mutableStateOf(false) }
    fun add(place: Place) {
        if (Prefs.favorites.size < Favorite.MAX) alerts.setFavorites(Prefs.favorites + Favorite.of(place))
        onBack()
    }
    val location = rememberLauncherForActivityResult(RequestPermission()) { locating = it }
    LaunchedEffect(locating) {
        if (locating) Locator(context).here()?.let(::add)
        locating = false
    }
    SearchScreen(::add, { if (Locator(context).allowed) locating = true else location.launch(ACCESS_COARSE_LOCATION) }, onBack)
}
