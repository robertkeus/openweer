package nl.openweer.app.ui

import nl.openweer.app.favorites.Favorite
import nl.openweer.app.weather.DailyForecast

/** What can open on top of the radar. */
sealed interface Route {
    data object Search : Route
    data object Ask : Route
    data object Favorites : Route
    data object AddFavorite : Route
    data class EditFavorite(val favorite: Favorite) : Route
    data object Settings : Route
    data object About : Route
    data class Day(val day: DailyForecast) : Route
}
