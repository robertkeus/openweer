package nl.openweer.app.background

import android.annotation.SuppressLint
import android.app.AlarmManager
import android.app.PendingIntent
import android.app.job.JobInfo
import android.app.job.JobParameters
import android.app.job.JobScheduler
import android.app.job.JobService
import android.content.BroadcastReceiver
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.util.Log
import java.time.Instant
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.async
import kotlinx.coroutines.awaitAll
import kotlinx.coroutines.cancel
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.launch
import kotlinx.coroutines.withTimeoutOrNull
import nl.openweer.app.alerts.Notifier
import nl.openweer.app.alerts.RainWatch
import nl.openweer.app.net.Api
import nl.openweer.app.net.orNull
import nl.openweer.app.settings.Prefs
import nl.openweer.app.widget.Widgets

/**
 * Keeps rain alerts and widgets up to date while the app is closed, with one
 * alarm at a time: every run plans the next. An alarm rather than a scheduled
 * job, because Android holds jobs back for hours when a phone lies still, and
 * a rain alert is worth nothing when it is late.
 */
object Refresh {
    /** Plan the next run, or none when there is nothing to keep up to date. */
    fun schedule(context: Context, at: Instant = RainWatch.next(Instant.now(), emptyList())) {
        val alarms = context.getSystemService(AlarmManager::class.java)
        val run = PendingIntent.getBroadcast(
            context, 0, Intent(context, RefreshReceiver::class.java), PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT,
        )
        when {
            watches(context) -> alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, at.toEpochMilli(), run)
            Widgets.anyPlaced(context) -> alarms.set(AlarmManager.RTC, at.toEpochMilli(), run) // nobody looks at a sleeping screen
            else -> alarms.cancel(run)
        }
    }

    suspend fun run(context: Context) {
        val due = if (watches(context)) checkFavorites(context) else emptyList()
        schedule(context, RainWatch.next(Instant.now(), due))
        Widgets.refresh(context)
    }

    private fun watches(context: Context) = Prefs.alertsOn && Prefs.favorites.isNotEmpty() && Notifier.allowed(context)

    /** Shows what has to be shown, and returns when the next alerts are expected. */
    private suspend fun checkFavorites(context: Context): List<Instant> = coroutineScope {
        val now = Instant.now()
        val checks = Prefs.favorites.map { favorite ->
            async {
                orNull { Api.shared.rain(favorite.place.at) }
                    ?.let { favorite to RainWatch.check(favorite, it, now, Prefs.warnedUntil[favorite.id]) }
            }
        }.awaitAll().filterNotNull()
        val seen = checks.mapNotNull { (favorite, check) -> check.warnedUntil?.let { favorite.id to it } }
        Prefs.warnedUntil = (Prefs.warnedUntil + seen).filterValues { it > now.minusSeconds(3600) }
        checks.forEach { (_, check) -> check.alert?.let { Notifier.show(context, it) } }
        Log.i("OpenWeer", "Checked ${checks.size} of ${Prefs.favorites.size} favourites, ${checks.count { it.second.alert != null }} alerts")
        checks.mapNotNull { (_, check) -> check.dueAt }
    }
}

/** The alarm, a restart of the phone, and an update of the app: each picks up the work again. */
class RefreshReceiver : BroadcastReceiver() {
    @SuppressLint("UnsafeProtectedBroadcastReceiver") // not exported: only Android and this app can reach it
    override fun onReceive(context: Context, intent: Intent) {
        Refresh.schedule(context) // first, so that a run that never gets its turn is not the last one
        if (!RefreshJob.start(context)) background { Refresh.run(context) }
    }
}

/**
 * Does the work of the alarm. When a phone lies still long enough, Android
 * closes the network, also for the app its alarm has just woken. An expedited
 * job is the exception. Before Android 12 there were none, but there the alarm
 * itself still had network.
 */
class RefreshJob : JobService() {
    private val scope = CoroutineScope(Dispatchers.Default)

    override fun onStartJob(params: JobParameters): Boolean {
        scope.launch {
            Refresh.run(applicationContext)
            jobFinished(params, false)
        }
        return true
    }

    override fun onStopJob(params: JobParameters): Boolean {
        scope.cancel()
        return false // the next alarm is already set
    }

    companion object {
        fun start(context: Context): Boolean {
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return false
            val job = JobInfo.Builder(1, ComponentName(context, RefreshJob::class.java))
                .setExpedited(true).setRequiredNetworkType(JobInfo.NETWORK_TYPE_ANY).build()
            return context.getSystemService(JobScheduler::class.java).schedule(job) == JobScheduler.RESULT_SUCCESS
        }
    }
}

/** Runs [work] after the receiver has returned. Android allows about ten seconds. */
fun BroadcastReceiver.background(work: suspend () -> Unit) {
    val result = goAsync()
    CoroutineScope(Dispatchers.Default).launch {
        try {
            withTimeoutOrNull(9_000) { work() }
        } finally {
            result.finish()
        }
    }
}
