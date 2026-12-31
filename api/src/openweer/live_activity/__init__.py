"""Keeps the rain Live Activity on iPhones true while the app sleeps.

iOS never runs an app just to refresh a Live Activity, so the app hands us the
activity's push token and its place. The loop in `worker` follows the radar for
that place, pushes what changed, and removes the activity once it stays dry.
"""
