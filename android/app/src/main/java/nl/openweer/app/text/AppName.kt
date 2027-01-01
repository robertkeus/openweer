package nl.openweer.app.text

import androidx.compose.runtime.Composable
import androidx.compose.ui.res.stringResource
import nl.openweer.app.R

/**
 * What the app is called under its icon: OpenWeer, OpenRainRadar or OpenRegenradar.
 * Android picks it by the language of the phone, not by the one chosen in the app.
 */
@Composable
fun appName(): String = stringResource(R.string.app_name)
