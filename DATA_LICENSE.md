# Data licensing

OpenWeer's source code is released under the [MIT License](./LICENSE).

The **weather data** displayed and served by OpenWeer is provided by the **Royal Netherlands Meteorological Institute (KNMI)** through its [Open Data Platform](https://dataplatform.knmi.nl/) and, for the radar, the forecast model and the weather stations in Germany, by the **Deutscher Wetterdienst (DWD)** through its [Open Data Server](https://opendata.dwd.de/). Both are licensed under [Creative Commons Attribution 4.0 (CC-BY-4.0)](https://creativecommons.org/licenses/by/4.0/).

The radar images and the hourly rain forecast of the **United Kingdom** come from the **Met Office** (© Crown copyright), through its [open data on AWS](https://registry.opendata.aws/collab/met-office/), under [Creative Commons Attribution-ShareAlike 4.0 (CC-BY-SA-4.0)](https://creativecommons.org/licenses/by-sa/4.0/). What OpenWeer makes of them, such as the radar tiles and the rain amounts for places west of 2.4° east, is under that same licence. The measurements of the Met Office's weather stations come through [MeteoGate](https://meteogate.eu/) (CC-BY-4.0).

The climate figures of the **Belgian cities**, and the weather of earlier years next to **Belgian events**, are worked out from the open data of the **Royal Meteorological Institute of Belgium (RMI/KMI/IRM)**, from its [open data platform](https://opendata.meteo.be), under CC-BY-4.0.

The climate figures of the **German cities** come from the open data of the **Deutscher Wetterdienst (DWD)**, from its [Climate Data Center](https://opendata.dwd.de/climate_environment/CDC/), under CC-BY-4.0. The averages are DWD's own; the records, and the weather of earlier years next to German events, are worked out by OpenWeer from DWD's daily values.

The climate figures of the **British cities** come from the **Met Office**, from its [averages per location](https://www.metoffice.gov.uk/research/climate/maps-and-data/location-specific-long-term-averages). Contains public sector information (© Crown copyright, Met Office) licensed under the [Open Government Licence v3.0](https://www.nationalarchives.gov.uk/doc/open-government-licence/version/3/). The average temperature is worked out by OpenWeer from the average highs and lows.

If you reuse OpenWeer's outputs (radar tiles, forecast values, observation data) you **must**:

1. Attribute KNMI and DWD as the sources, and the Met Office for the United Kingdom. The recommended attribution string is:
   > Weather data © KNMI and © Deutscher Wetterdienst (DWD), processed by OpenWeer, [CC-BY-4.0](https://creativecommons.org/licenses/by/4.0/).
   > Weather data for the United Kingdom © Crown copyright, Met Office, processed by OpenWeer, [CC-BY-SA-4.0](https://creativecommons.org/licenses/by-sa/4.0/).
2. Indicate if you made changes to the data.
3. Not apply legal terms or technological measures that legally restrict others from doing anything the licence permits.
4. For the United Kingdom: share your own adaptations under CC-BY-SA-4.0 as well.

OpenWeer code does not relicense the upstream data; it merely processes it.
