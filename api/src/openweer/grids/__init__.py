"""Weather files turned around: ordered by place, so one place is one small read.

A radar file or a model run holds one image per moment. For the rain at one place all of
those had to be in memory, hundreds of megabytes. Here each of them becomes one file on
disk with, per cell, the rain at every moment. `python -m openweer.grids` makes them.
"""
