package nl.openweer.app.weather

import nl.openweer.app.Speaks
import nl.openweer.app.inAmsterdam
import nl.openweer.app.inLondon
import nl.openweer.app.minutes
import nl.openweer.app.now
import nl.openweer.app.rain
import nl.openweer.app.rain.Rain
import nl.openweer.app.rain.RainAnswer
import nl.openweer.app.rain.RainSample
import nl.openweer.app.shower
import nl.openweer.app.text.Fmt
import nl.openweer.app.ui.days.DayFact
import nl.openweer.app.ui.main.TimelineColumn
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Assert.assertTrue
import org.junit.Rule
import org.junit.Test
import java.time.LocalDate

class TimelineTest {
    @get:Rule val dutch = Speaks()

    private val frames = (-60..120 step 5).map { Frame("r$it", minutes(it), if (it <= 0) FrameKind.OBSERVED else FrameKind.NOWCAST) } +
        (160..1440 step 60).map { Frame("h$it", minutes(it), FrameKind.HOURLY) }

    @Test fun `two hours is half an hour back and the radar ahead`() {
        val shown = Timeline.playable(frames, 2)
        assertEquals(listOf("r-30", "r120"), listOf(shown.first().id, shown.last().id))
        assertEquals("r0", shown[Timeline.nowIndex(shown, now)].id)
    }

    @Test fun `more hours add the model`() {
        assertEquals(1, Timeline.playable(frames, 3).count { it.kind == FrameKind.HOURLY })
        assertTrue(Timeline.playable(emptyList(), 24).isEmpty())
    }

    @Test fun `an old image says nothing about now`() {
        assertNull(Timeline.staleSince(frames, minutes(134)))
        assertEquals(minutes(120), Timeline.staleSince(frames, minutes(136)))
    }

    @Test fun `columns take the rain of their frame`() {
        val columns = TimelineColumn.of(Timeline.playable(frames, 2), shower.samples)
        assertEquals(5, columns.maxOf { it.level ?: 0 })
        assertEquals(9, columns.count { (it.level ?: 0) > 0 })
    }

    @Test fun `a frame without a sample is unknown, not dry`() {
        val columns = TimelineColumn.of(Timeline.playable(frames, 2), emptyList())
        assertTrue(columns.isNotEmpty() && columns.all { it.level == null })
    }

    @Test fun `an image every quarter of an hour leaves no holes`() {
        // As the server answers for the United Kingdom: rain from three quarters of an hour ago until ten minutes ahead.
        val history = (-120..-15 step 15).map { RainSample(it, mapOf(-45 to 0.4, -30 to 2.0, -15 to 6.0)[it] ?: 0.0, minutes(it)) }
        val rain = Rain(history + rain(0 to 1.2, 5 to 0.3, from = 0).samples)
        val levels = TimelineColumn.of(Timeline.playable(frames, 2), rain.samples).map { it.level }
        assertEquals(31, levels.size)
        assertEquals(listOf(4, 4, 5, 5, 5, 3, 3, 1, 0), levels.take(9))
        val answer = RainAnswer.of(rain, inLondon, now)!!
        assertEquals(now to 25, answer.now to answer.levels.size)
        assertEquals("Regen tot\n13:30.", answer.headline)
        assertEquals("De hardste regen is voorbij.", answer.detail)
    }

    @Test fun `half hours get a time, as many as fit`() {
        val columns = TimelineColumn.of(Timeline.playable(frames, 2), shower.samples)
        assertEquals(listOf("14:00", "14:30", "15:00", "15:30", "16:00"), TimelineColumn.ticks(columns, 11f).map { Fmt.time(columns[it].at, inAmsterdam) })
        assertEquals(listOf("14:00", "15:00", "16:00"), TimelineColumn.ticks(columns, 5f).map { Fmt.time(columns[it].at, inAmsterdam) })
    }

    @Test fun `north is the mean of its neighbours`() {
        assertEquals(0.0, DayFact.meanDirection(listOf(350.0, 10.0))!!, 0.001)
        assertNull(DayFact.meanDirection(emptyList()))
    }

    @Test fun `facts without data are left out`() {
        val day = DailyForecast(LocalDate.of(2027, 7, 20), windMax = 24.0, windDirection = 230.0, sunrise = "2027-07-20T05:43", sunset = "2027-07-20T21:51")
        assertEquals(listOf(DayFact("Wind", "24 km/u", "ZW"), DayFact("Zon", "05:43", "Onder 21:51")), DayFact.of(day, emptyList()))
    }
}
