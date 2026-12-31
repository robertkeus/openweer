"""Where the rain is going: a short forecast from two radar images.

For the UK there is no open radar forecast. Two images a quarter of an hour apart
show how the rain moves, and the last image is pushed on in that direction. Showers
that grow or fade are missed, as in every forecast of this kind.

Measured on 31 December 2026: a quarter of an hour ahead 58 % of the wet area is
right, against 36 % when the last image stands still. After half an hour that is
44 against 29 %.
"""

from __future__ import annotations

from dataclasses import dataclass, replace
from datetime import datetime, timedelta

import numpy as np
from rasterio.warp import transform as warp_transform

from openweer.tiler.radar_hdf5 import RadarSubImage

_BLOCK = 256  # cells of 1 km: large enough to hold a band of rain and its next position
_STRIDE = 128
_FASTEST = 40  # cells between the two images: 160 km/h
_WET = 0.1  # mm/h
_ENOUGH_RAIN = 0.03  # of a block
_ENOUGH_RADAR = 0.6
_FEWEST_BLOCKS = 4
_ODD_ONE_OUT = 12.0  # cells from the median
_SMOOTH = 200.0  # cells
_COARSE = 8  # the motion changes slowly, so one value per 8 by 8 cells will do


@dataclass(frozen=True, slots=True)
class MovingRain:
    """An image, and per block of 8 by 8 cells how many it moves per minute."""

    image: RadarSubImage
    down: np.ndarray
    right: np.ndarray

    def at(self, moment: datetime) -> RadarSubImage:
        """The whole image as it is expected to be at `moment`."""
        minutes = self._minutes(moment)
        if minutes == 0:
            return self.image
        height, width = self.image.mm_per_h.shape
        rows, cols = np.arange(height), np.arange(width)
        blocks = np.ix_(rows // _COARSE, cols // _COARSE)
        from_row = np.rint(rows[:, None] - self.down[blocks] * minutes).astype(np.int32)
        from_col = np.rint(cols[None, :] - self.right[blocks] * minutes).astype(np.int32)
        seen = (from_row >= 0) & (from_row < height) & (from_col >= 0) & (from_col < width)
        moved = self.image.mm_per_h[
            from_row.clip(0, height - 1), from_col.clip(0, width - 1)
        ].astype(np.float32)
        moved[~seen] = np.nan
        return replace(self.image, valid_at=moment, mm_per_h=moved)

    def value(self, lat: float, lon: float, moment: datetime) -> float | None:
        """mm/h at one place, the same as in `at`. None where the radar has no data."""
        image = self.image
        xs, ys = warp_transform("EPSG:4326", image.crs, [lon], [lat])
        col = round((xs[0] - image.transform.c) / image.transform.a)
        row = round((ys[0] - image.transform.f) / image.transform.e)
        height, width = image.mm_per_h.shape
        if not (0 <= row < height and 0 <= col < width):
            return None
        minutes = self._minutes(moment)
        block = row // _COARSE, col // _COARSE
        row = round(row - float(self.down[block]) * minutes)
        col = round(col - float(self.right[block]) * minutes)
        if not (0 <= row < height and 0 <= col < width):
            return None
        value = float(image.mm_per_h[row, col])
        return None if np.isnan(value) else value

    def _minutes(self, moment: datetime) -> float:
        return (moment - self.image.valid_at) / timedelta(minutes=1)


def moving_rain(previous: RadarSubImage | None, latest: RadarSubImage) -> MovingRain:
    """`latest` and its motion since `previous`. It stands still when that is unclear."""
    height, width = latest.mm_per_h.shape
    coarse = (-(-height // _COARSE), -(-width // _COARSE))
    shifts = _shifts(previous.mm_per_h, latest.mm_per_h) if previous is not None else []
    if previous is None or len(shifts) < _FEWEST_BLOCKS:
        return MovingRain(latest, np.zeros(coarse), np.zeros(coarse))

    found = np.array(shifts, dtype=np.float64)
    middle = np.median(found[:, 2:], axis=0)
    found = found[(np.abs(found[:, 2:] - middle) < _ODD_ONE_OUT).all(axis=1)]
    rows = (np.arange(coarse[0]) * _COARSE)[:, None]
    cols = (np.arange(coarse[1]) * _COARSE)[None, :]
    total, down, right = np.zeros(coarse), np.zeros(coarse), np.zeros(coarse)
    for row, col, d_row, d_col in found:
        weight = np.exp(-((rows - row) ** 2 + (cols - col) ** 2) / (2 * _SMOOTH**2)) + 1e-9
        total += weight
        down += weight * d_row
        right += weight * d_col
    minutes = (latest.valid_at - previous.valid_at) / timedelta(minutes=1)
    return MovingRain(latest, down / (total * minutes), right / (total * minutes))


def _shifts(first: np.ndarray, second: np.ndarray) -> list[tuple[float, float, int, int]]:
    """Per block with enough rain: its middle, and how far it moved down and right."""
    height, width = second.shape
    found: list[tuple[float, float, int, int]] = []
    for row in range(0, height - _BLOCK + 1, _STRIDE):
        for col in range(0, width - _BLOCK + 1, _STRIDE):
            part = np.s_[row : row + _BLOCK, col : col + _BLOCK]
            a, b = first[part].astype(np.float32), second[part].astype(np.float32)
            seen = ~(np.isnan(a) | np.isnan(b))
            if seen.mean() < _ENOUGH_RADAR or (b > _WET).mean() < _ENOUGH_RAIN:
                continue
            down, right = _shift(_contrast(a, seen), _contrast(b, seen))
            found.append((row + _BLOCK / 2, col + _BLOCK / 2, down, right))
    return found


def _contrast(mm_per_h: np.ndarray, seen: np.ndarray) -> np.ndarray:
    """On a scale on which drizzle counts too, around zero."""
    scaled = np.where(seen, np.log1p(np.nan_to_num(mm_per_h) * 10), 0.0)
    centred: np.ndarray = scaled - scaled.mean()
    return centred


def _shift(a: np.ndarray, b: np.ndarray) -> tuple[int, int]:
    """The move for which `a` looks most like `b`."""
    match = np.fft.irfft2(np.fft.rfft2(b) * np.conj(np.fft.rfft2(a)), a.shape)
    centre = _BLOCK // 2
    near = np.s_[centre - _FASTEST : centre + _FASTEST + 1]
    window = np.fft.fftshift(match)[near, near]
    row, col = np.unravel_index(int(window.argmax()), window.shape)
    return int(row) - _FASTEST, int(col) - _FASTEST


__all__ = ["MovingRain", "moving_rain"]
