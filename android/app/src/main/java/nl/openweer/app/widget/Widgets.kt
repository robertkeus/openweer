package nl.openweer.app.widget

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.content.res.Configuration
import android.graphics.drawable.Icon
import android.os.Build
import android.os.Bundle
import android.widget.RemoteViews
import nl.openweer.app.MainActivity
import nl.openweer.app.R
import nl.openweer.app.background.Refresh
import nl.openweer.app.background.background
import nl.openweer.app.draw.Sheet
import nl.openweer.app.theme.Palette

/** The four widgets. Android wants a class for each; they only differ in what they draw. */
enum class Face(val provider: Class<out WidgetProvider>) {
    RAIN(RainWidget::class.java), NOW(NowWidget::class.java), DAYS(DaysWidget::class.java), MAP(MapWidget::class.java)
}

class RainWidget : WidgetProvider()
class NowWidget : WidgetProvider()
class DaysWidget : WidgetProvider()
class MapWidget : WidgetProvider()

abstract class WidgetProvider : AppWidgetProvider() {
    override fun onEnabled(context: Context) = Refresh.schedule(context)

    override fun onDisabled(context: Context) = Refresh.schedule(context)

    override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) = background { Widgets.refresh(context) }

    override fun onAppWidgetOptionsChanged(context: Context, manager: AppWidgetManager, id: Int, options: Bundle) =
        background { Widgets.draw(context, WidgetData.saved(context)) }
}

object Widgets {
    private fun placed(context: Context): Map<Face, IntArray> {
        val manager = AppWidgetManager.getInstance(context) ?: return emptyMap() // not every device has widgets
        return Face.entries.associateWith { manager.getAppWidgetIds(ComponentName(context, it.provider)) }.filterValues { it.isNotEmpty() }
    }

    fun anyPlaced(context: Context) = placed(context).isNotEmpty()

    suspend fun refresh(context: Context) {
        val faces = placed(context).keys.ifEmpty { return }
        draw(context, WidgetData.load(context, faces))
    }

    fun draw(context: Context, data: WidgetData) {
        val manager = AppWidgetManager.getInstance(context) ?: return
        placed(context).forEach { (face, ids) ->
            ids.forEach { id -> manager.updateAppWidget(id, views(context, face, data, size(context, manager.getAppWidgetOptions(id)))) }
        }
    }

    /** Width and height in dp, as the home screen shows it now. */
    private fun size(context: Context, options: Bundle): Pair<Float, Float> {
        val portrait = context.resources.configuration.orientation == Configuration.ORIENTATION_PORTRAIT
        val width = options.getInt(if (portrait) AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH else AppWidgetManager.OPTION_APPWIDGET_MAX_WIDTH)
        val height = options.getInt(if (portrait) AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT else AppWidgetManager.OPTION_APPWIDGET_MIN_HEIGHT)
        return (if (width > 0) width.toFloat() else 164f) to (if (height > 0) height.toFloat() else 160f)
    }

    private fun views(context: Context, face: Face, data: WidgetData, size: Pair<Float, Float>): RemoteViews {
        val (width, height) = size
        val density = context.resources.displayMetrics.density
        val radius = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            context.resources.getDimension(android.R.dimen.system_app_widget_background_radius) / density
        } else {
            16f
        }
        fun picture(palette: Palette) = Sheet.bitmap(context, width, height, palette, radius) { drawFace(context, face, data) }
        return RemoteViews(context.packageName, R.layout.widget).apply {
            if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                // Both at once, so the widget follows the phone into the dark without us.
                setIcon(
                    android.R.id.background, "setImageIcon",
                    Icon.createWithBitmap(picture(Palette.Light)), Icon.createWithBitmap(picture(Palette.Dark)),
                )
            } else {
                setImageViewBitmap(android.R.id.background, picture(Palette.system(context)))
            }
            setContentDescription(android.R.id.background, describe(face, data))
            val open = Intent(context, MainActivity::class.java)
            setOnClickPendingIntent(android.R.id.background, PendingIntent.getActivity(context, 0, open, PendingIntent.FLAG_IMMUTABLE))
        }
    }
}
