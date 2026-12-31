package nl.openweer.app.alerts

import android.annotation.SuppressLint
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.RectF
import androidx.core.app.NotificationCompat
import androidx.core.app.NotificationManagerCompat
import nl.openweer.app.MainActivity
import nl.openweer.app.R
import nl.openweer.app.draw.Sheet
import nl.openweer.app.rain.RainAnswer
import nl.openweer.app.text.Fmt
import nl.openweer.app.text.tr
import nl.openweer.app.theme.Palette
import java.time.Duration

/** Shows rain alerts as ordinary Android notifications, with the next two hours when you open them up. */
object Notifier {
    const val EXTRA_FAVORITE = "favorite"
    private const val CHANNEL = "rain"

    /** Android lets us show them, and nobody switched off this kind. */
    fun allowed(context: Context): Boolean {
        val manager = NotificationManagerCompat.from(context)
        return manager.areNotificationsEnabled() &&
            manager.getNotificationChannel(CHANNEL)?.importance != NotificationManager.IMPORTANCE_NONE
    }

    @SuppressLint("MissingPermission") // only called when `allowed`
    fun show(context: Context, alert: RainAlert) {
        val channel = NotificationChannel(CHANNEL, tr("Regenmeldingen", "Rain notifications"), NotificationManager.IMPORTANCE_HIGH)
        context.getSystemService(NotificationManager::class.java).createNotificationChannel(channel)
        val id = alert.favorite.id
        val open = Intent(context, MainActivity::class.java).putExtra(EXTRA_FAVORITE, id)
            .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        val tap = PendingIntent.getActivity(context, id.hashCode(), open, PendingIntent.FLAG_IMMUTABLE or PendingIntent.FLAG_UPDATE_CURRENT)
        val notification = NotificationCompat.Builder(context, CHANNEL)
            .setSmallIcon(R.drawable.ic_mark)
            .setContentTitle(alert.title)
            .setContentText(alert.text)
            .setStyle(NotificationCompat.BigPictureStyle().bigPicture(picture(context, alert)).setSummaryText(alert.text))
            .setCategory(NotificationCompat.CATEGORY_REMINDER)
            .setPriority(NotificationCompat.PRIORITY_HIGH)
            .setContentIntent(tap)
            .setAutoCancel(true)
            // Once the shower is over, the warning is no longer true.
            .setTimeoutAfter(Duration.ofHours(2).toMillis())
            .build()
        NotificationManagerCompat.from(context).notify(id.hashCode(), notification)
    }

    /** The next two hours as rain columns, with the time below both ends. */
    private fun picture(context: Context, alert: RainAlert): Bitmap = Sheet.bitmap(context, 360f, 150f, Palette.system(context)) {
        fill(palette.surface)
        val answer = RainAnswer.of(alert.rain, alert.favorite.place.at.zone) ?: return@bitmap
        columns(answer.levels, RectF(16f, 16f, width - 16, 116f))
        label(Fmt.time(answer.now, answer.zone), 16f, 126f, palette.muted)
        label(Fmt.time(answer.horizon, answer.zone), width - 16, 126f, palette.muted, right = true)
    }
}
