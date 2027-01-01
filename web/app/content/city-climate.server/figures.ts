/**
 * What is normal weather in each Dutch city we have a page for.
 *
 * Averages are over 1991-2020 and records over 1991 up to 28 December 2026,
 * both worked out from KNMI's daily values of the station named here:
 * https://www.knmi.nl/nederland-nu/klimatologie/daggegevens
 */

interface Month {
  /** 1 is January. */
  month: number;
  mm: number;
}

interface Extreme {
  value: number;
  /** yyyy-MM-dd */
  date: string;
}

export interface CityFigures {
  station: string;
  meanC: number;
  /** Left out when a station misses too many readings. */
  rainMm?: number;
  /** Days with at least 1 mm. */
  rainDays?: number;
  sunHours?: number;
  summerDays?: number;
  tropicalDays?: number;
  frostDays?: number;
  wettest?: Month;
  driest?: Month;
  hottest?: Extreme;
  coldest?: Extreme;
  wettestDay?: Extreme;
}

export const FIGURES = {
  amsterdam: {
    station: "Schiphol",
    meanC: 10.6,
    rainMm: 850,
    sunHours: 1780,
    summerDays: 22,
    tropicalDays: 4,
    frostDays: 43,
    wettest: { month: 8, mm: 99 },
    driest: { month: 4, mm: 40 },
    hottest: { value: 36.4, date: "2019-07-26" },
    coldest: { value: -18.8, date: "2012-02-04" },
    wettestDay: { value: 67.2, date: "2017-09-08" },
  },
  rotterdam: {
    station: "Rotterdam Airport",
    meanC: 10.7,
    rainMm: 882,
    sunHours: 1752,
    summerDays: 24,
    tropicalDays: 4,
    frostDays: 47,
    wettest: { month: 8, mm: 92 },
    driest: { month: 4, mm: 42 },
    hottest: { value: 37.2, date: "2019-07-25" },
    coldest: { value: -16.5, date: "2012-02-04" },
    wettestDay: { value: 75.3, date: "2011-07-14" },
  },
  "den-haag": {
    station: "Hoek van Holland",
    meanC: 11.0,
    rainMm: 872,
    sunHours: 1886,
    summerDays: 17,
    tropicalDays: 4,
    frostDays: 29,
    wettest: { month: 8, mm: 101 },
    driest: { month: 4, mm: 38 },
    hottest: { value: 38.9, date: "2019-07-25" },
    coldest: { value: -13.0, date: "1997-01-02" },
    wettestDay: { value: 107.7, date: "2001-09-19" },
  },
  utrecht: {
    station: "De Bilt",
    meanC: 10.5,
    rainMm: 855,
    sunHours: 1715,
    summerDays: 28,
    tropicalDays: 5,
    frostDays: 53,
    wettest: { month: 7, mm: 85 },
    driest: { month: 4, mm: 42 },
    hottest: { value: 37.5, date: "2019-07-25" },
    coldest: { value: -18.9, date: "2012-02-04" },
    wettestDay: { value: 63.9, date: "2013-10-13" },
  },
  eindhoven: {
    station: "Eindhoven Airport",
    meanC: 10.7,
    rainMm: 749,
    sunHours: 1732,
    summerDays: 37,
    tropicalDays: 8,
    frostDays: 58,
    wettest: { month: 7, mm: 76 },
    driest: { month: 4, mm: 41 },
    hottest: { value: 40.4, date: "2019-07-25" },
    coldest: { value: -19.7, date: "2012-02-04" },
    wettestDay: { value: 48.3, date: "2022-06-05" },
  },
  groningen: {
    station: "Eelde",
    meanC: 9.8,
    rainMm: 805,
    sunHours: 1683,
    summerDays: 24,
    tropicalDays: 5,
    frostDays: 63,
    wettest: { month: 7, mm: 85 },
    driest: { month: 4, mm: 41 },
    hottest: { value: 36.9, date: "2019-07-25" },
    coldest: { value: -19.6, date: "1997-01-02" },
    wettestDay: { value: 51.3, date: "2005-08-20" },
  },
  maastricht: {
    station: "Maastricht Airport",
    meanC: 10.7,
    rainMm: 757,
    sunHours: 1696,
    summerDays: 36,
    tropicalDays: 8,
    frostDays: 51,
    wettest: { month: 8, mm: 83 },
    driest: { month: 4, mm: 41 },
    hottest: { value: 39.6, date: "2019-07-25" },
    coldest: { value: -18.5, date: "1997-01-02" },
    wettestDay: { value: 87.2, date: "2021-06-29" },
  },
  arnhem: {
    station: "Deelen",
    meanC: 10.1,
    rainMm: 868,
    sunHours: 1644,
    summerDays: 32,
    tropicalDays: 6,
    frostDays: 65,
    wettest: { month: 12, mm: 91 },
    driest: { month: 4, mm: 44 },
    hottest: { value: 39.2, date: "2019-07-25" },
    coldest: { value: -20.2, date: "2012-02-04" },
    wettestDay: { value: 131.6, date: "2014-07-28" },
  },
  tilburg: {
    station: "Gilze-Rijen",
    meanC: 10.6,
    rainMm: 799,
    sunHours: 1731,
    summerDays: 35,
    tropicalDays: 7,
    frostDays: 58,
    wettest: { month: 12, mm: 82 },
    driest: { month: 4, mm: 43 },
    hottest: { value: 40.7, date: "2019-07-25" },
    coldest: { value: -18.1, date: "2009-01-07" },
    wettestDay: { value: 58.6, date: "2016-05-30" },
  },
  leeuwarden: {
    station: "Leeuwarden",
    meanC: 9.9,
    rainMm: 829,
    sunHours: 1789,
    summerDays: 15,
    tropicalDays: 2,
    frostDays: 51,
    wettest: { month: 8, mm: 94 },
    driest: { month: 4, mm: 39 },
    hottest: { value: 35.2, date: "2026-06-26" },
    coldest: { value: -16.8, date: "1997-01-02" },
    wettestDay: { value: 69.7, date: "1997-06-29" },
  },
  middelburg: {
    station: "Vlissingen",
    meanC: 11.2,
    rainMm: 759,
    sunHours: 1887,
    summerDays: 17,
    tropicalDays: 2,
    frostDays: 20,
    wettest: { month: 8, mm: 82 },
    driest: { month: 4, mm: 35 },
    hottest: { value: 37.3, date: "2019-07-25" },
    coldest: { value: -12.1, date: "1997-01-02" },
    wettestDay: { value: 80.9, date: "2005-07-04" },
  },
  enschede: {
    station: "Twente",
    meanC: 10.1,
    rainMm: 784,
    sunHours: 1685,
    summerDays: 32,
    tropicalDays: 7,
    frostDays: 67,
    wettest: { month: 8, mm: 79 },
    driest: { month: 4, mm: 44 },
    hottest: { value: 40.2, date: "2019-07-25" },
    coldest: { value: -21.0, date: "1996-02-09" },
    wettestDay: { value: 106.4, date: "2010-08-26" },
  },
} satisfies Record<string, CityFigures>;

export type City = keyof typeof FIGURES;
