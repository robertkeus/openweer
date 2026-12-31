package nl.openweer.app.ui.main

import nl.openweer.app.rain.RainSample
import nl.openweer.app.rain.nearest
import nl.openweer.app.text.Fmt
import nl.openweer.app.weather.Frame
import nl.openweer.app.weather.FrameKind
import java.time.Instant

/** One column of the timeline: a radar frame with the rain at your place. [level] is null where nothing is known, which is not the same as dry. */
data class TimelineColumn(val at: Instant, val kind: FrameKind, val level: Int?) {
    companion object {
        fun of(frames: List<Frame>, samples: List<RainSample>) =
            frames.map { TimelineColumn(it.at, it.kind, samples.nearest(it.at)?.level) }

        /** Columns that get a time below them: whole and half hours, as many as fit. Widths in dp. */
        fun ticks(columns: List<TimelineColumn>, pitch: Float, minimumGap: Float = 52f): List<Int> {
            var last = Float.NEGATIVE_INFINITY
            return columns.indices.filter { i ->
                val x = (i + 0.5f) * pitch
                // A label is centred on its column and must stay inside the chart.
                val fits = columns[i].at.atZone(Fmt.zone).minute % 30 == 0 &&
                    x - last >= minimumGap && x <= columns.size * pitch - 18
                if (fits) last = x
                fits
            }
        }
    }
}
