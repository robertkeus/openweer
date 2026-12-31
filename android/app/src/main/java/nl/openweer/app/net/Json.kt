package nl.openweer.app.net

import kotlinx.serialization.KSerializer
import kotlinx.serialization.Serializable
import kotlinx.serialization.SerializationException
import kotlinx.serialization.descriptors.PrimitiveKind
import kotlinx.serialization.descriptors.PrimitiveSerialDescriptor
import kotlinx.serialization.encoding.Decoder
import kotlinx.serialization.encoding.Encoder
import kotlinx.serialization.json.Json
import java.time.DateTimeException
import java.time.Instant
import java.time.LocalDate
import java.time.OffsetDateTime

/** New fields and missing optional ones must never break an app that is already installed. */
val AppJson = Json {
    ignoreUnknownKeys = true
    explicitNulls = false
    coerceInputValues = true
}

/** A moment as the server writes it: with "Z" or with an offset. */
typealias Moment = @Serializable(InstantSerializer::class) Instant

typealias Day = @Serializable(DaySerializer::class) LocalDate

/** A date that cannot be read is a broken answer like any other. */
private inline fun <T> parsed(read: () -> T): T = try {
    read()
} catch (e: DateTimeException) {
    throw SerializationException("Unreadable date", e)
}

object InstantSerializer : KSerializer<Instant> {
    override val descriptor = PrimitiveSerialDescriptor("Instant", PrimitiveKind.STRING)
    override fun serialize(encoder: Encoder, value: Instant) = encoder.encodeString(value.toString())
    override fun deserialize(decoder: Decoder): Instant = parsed { OffsetDateTime.parse(decoder.decodeString()).toInstant() }
}

object DaySerializer : KSerializer<LocalDate> {
    override val descriptor = PrimitiveSerialDescriptor("LocalDate", PrimitiveKind.STRING)
    override fun serialize(encoder: Encoder, value: LocalDate) = encoder.encodeString(value.toString())
    override fun deserialize(decoder: Decoder): LocalDate = parsed { LocalDate.parse(decoder.decodeString()) }
}
