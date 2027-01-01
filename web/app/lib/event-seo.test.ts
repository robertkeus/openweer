import { describe, expect, it } from "vitest";
import { LANGUAGES } from "~/i18n/languages";
import type { WeatherEvent } from "./api";
import {
  articlesFor,
  eventMeta,
  eventNodes,
  formatEventDates,
  formatEventRange,
  eventUrl,
  historyQuestion,
  textOf,
  withoutYear,
} from "./event-seo";

const EVENT: WeatherEvent = {
  slug: "pinkpop-2026",
  name: "Pinkpop 2026",
  name_lang: "nl",
  country: "nl",
  kind: "festival",
  start_date: "2026-06-19",
  end_date: "2026-06-21",
  lat: 50.95,
  lon: 5.89,
  venue_name: "Megaland",
  municipality: "Landgraaf",
  website: "https://www.pinkpop.nl",
  description_nl: "Het oudste popfestival van Nederland.",
  faq: [{ question: "Regent het vaak?", answer: "Soms." }],
  translations: {},
  wikidata_id: "Q1",
  updated_at: "2026-07-06T08:00:00Z",
};

describe("formatEventDates", () => {
  it("collapses same-month ranges", () => {
    expect(formatEventDates("2026-06-19", "2026-06-21", "nl")).toBe(
      "19 – 21 juni 2026",
    );
  });

  it("formats a single day", () => {
    expect(formatEventDates("2026-06-19", "2026-06-19", "nl")).toBe(
      "19 juni 2026",
    );
  });

  it("spells out cross-month ranges", () => {
    expect(formatEventDates("2026-06-30", "2026-07-02", "nl")).toBe(
      "30 juni 2026 – 2 juli 2026",
    );
  });
});

describe("events in other languages", () => {
  it.each([
    ["en", "19 – 21 June 2026"],
    ["fr", "19 – 21 juin 2026"],
    ["de", "19. – 21. Juni 2026"],
  ] as const)("writes the dates the way %s does", (lang, dates) => {
    expect(formatEventDates("2026-06-19", "2026-06-21", lang)).toBe(dates);
  });

  it.each(LANGUAGES)("fits in a search result in %s", (lang) => {
    for (const kind of ["festival", "national"] as const) {
      const meta = eventMeta({ ...EVENT, kind }, lang);
      const description = meta.find((m) => m.name === "description")?.content;
      expect(meta[0].title.length).toBeLessThanOrEqual(60);
      expect(description?.length).toBeGreaterThanOrEqual(90);
      expect(description?.length).toBeLessThanOrEqual(160);
    }
  });
});

describe("eventMeta", () => {
  it("builds title, description, and canonical", () => {
    const meta = eventMeta(EVENT, "nl");
    expect(meta[0]).toEqual({
      title: "Weer Pinkpop 2026: verwachting en regenradar | OpenWeer",
    });
    const description = meta.find((m) => m.name === "description");
    expect(description?.content).toContain("Pinkpop 2026 is op 19 – 21 juni");
    expect(description?.content).toContain("Landgraaf");
    const canonical = meta.find((m) => m.rel === "canonical");
    expect(canonical?.href).toBe("https://openweer.nl/evenement/pinkpop-2026");
  });

  it("gives a national day no place", () => {
    const meta = eventMeta({ ...EVENT, kind: "national" }, "nl");
    const description = meta.find((m) => m.name === "description");
    expect(description?.content).not.toContain("Landgraaf");
  });

  it("keeps the title and description of a long name within bounds", () => {
    const meta = eventMeta(
      {
        ...EVENT,
        name: "Into The Great Wide Open op Vlieland 2027",
        municipality: "Een gemeente met een bijzonder lange naam aan zee",
      },
      "nl",
    );
    expect(meta[0].title.length).toBeLessThanOrEqual(60);
    const description = meta.find((m) => m.name === "description");
    expect(description?.content.length).toBeLessThanOrEqual(160);
  });
});

describe("an event in Belgium", () => {
  const belgian: WeatherEvent = {
    ...EVENT,
    country: "be",
    translations: { fr: { description: "Un festival.", faq: [] } },
  };

  it("has its Dutch page on openweer.be, and every version says so", () => {
    for (const lang of LANGUAGES) {
      const meta = eventMeta(belgian, lang);
      const dutch = meta.find((m) => m.hrefLang === "nl");
      expect(dutch?.href).toBe("https://openweer.be/evenement/pinkpop-2026");
      const canonical = meta.find((m) => m.rel === "canonical");
      expect(canonical?.href).toBe(eventUrl(belgian, lang));
    }
    expect(eventUrl(belgian, "en")).toBe(
      "https://openrainradar.com/evenement/pinkpop-2026",
    );
  });

  it("speaks the language of the page, or Dutch", () => {
    expect(textOf(belgian, "fr")).toMatchObject({
      lang: "fr",
      description: "Un festival.",
    });
    expect(textOf(belgian, "de")).toEqual({
      lang: "nl",
      description: EVENT.description_nl,
      faq: EVENT.faq,
    });
  });
});

describe("withoutYear", () => {
  it("drops the year at the end only", () => {
    expect(withoutYear("Pinkpop 2027")).toBe("Pinkpop");
    expect(withoutYear("Oud en nieuw 2026-2027")).toBe("Oud en nieuw");
    expect(withoutYear("4 Mijl van Groningen")).toBe("4 Mijl van Groningen");
  });
});

const HISTORY = {
  station: "Maastricht",
  source: "KNMI" as const,
  basis: "date" as const,
  avg_max_c: 26.5,
  dry_days_pct: 67,
  years: [{ year: 2026, max_c: 33.6, rain_mm: 39.7 }],
};

describe("historyQuestion", () => {
  it("says what was measured, and that it isn't a forecast", () => {
    const past = historyQuestion({ ...EVENT, history: HISTORY }, "nl");
    expect(past?.question).toContain("Pinkpop?");
    expect(past?.answer).toContain("gemiddeld 26,5 graden");
    expect(past?.answer).toContain("geen verwachting");
  });

  it("names the calendar dates used for each historical year", () => {
    const event = { ...EVENT, history: HISTORY };
    const past = historyQuestion(event, "nl");
    expect(past?.answer).toMatch(
      /Voor Pinkpop vergelijken we elk jaar de metingen van 19 t\/m 21 jun/,
    );
    const oneDay = historyQuestion(
      { ...event, end_date: event.start_date },
      "nl",
    );
    expect(oneDay?.answer).toMatch(/van 19 jun.*?\. In Maastricht/);
    expect(oneDay?.answer).not.toContain("..");
    expect(oneDay?.answer).not.toContain("t/m");
  });

  it("explains that the days move with Easter", () => {
    const history = { ...HISTORY, basis: "easter" as const };
    expect(historyQuestion({ ...EVENT, history }, "nl")?.answer).toContain(
      "Pasen",
    );
    expect(historyQuestion({ ...EVENT, history }, "nl")?.answer).not.toContain(
      "19 t/m 21",
    );
  });

  it("is null without measurements", () => {
    expect(historyQuestion(EVENT, "nl")).toBeNull();
  });
});

describe("eventNodes", () => {
  const nodeOf = (event: WeatherEvent, type: string) =>
    (eventNodes(event, "nl") as Record<string, any>[]).find(
      (n) => n["@type"] === type,
    );

  it("emits a Festival with geo coordinates", () => {
    const node = nodeOf(EVENT, "Festival");
    expect(node?.location.geo.latitude).toBe(50.95);
    expect(node?.startDate).toBe("2026-06-19");
    expect(node?.sameAs).toEqual(["https://www.pinkpop.nl"]);
  });

  it("uses SportsEvent for sport and no event for a public holiday", () => {
    expect(nodeOf({ ...EVENT, kind: "sport" }, "SportsEvent")).toBeDefined();
    const types = eventNodes({ ...EVENT, kind: "national" }, "nl").map(
      (n) => (n as Record<string, any>)["@type"],
    );
    expect(types).toEqual([
      "Organization",
      "WebSite",
      "BreadcrumbList",
      "FAQPage",
    ]);
  });

  it("adds a FAQPage only when there are questions", () => {
    const page = nodeOf({ ...EVENT, history: HISTORY }, "FAQPage");
    expect(page?.mainEntity).toHaveLength(2);
    expect(page?.mainEntity[0].name).toBe("Regent het vaak?");
    expect(nodeOf({ ...EVENT, faq: [] }, "FAQPage")).toBeUndefined();
  });
});

describe("articlesFor", () => {
  it("fits the season", () => {
    const paths = (start_date: string, country = EVENT.country) =>
      articlesFor({ start_date, country }, "nl").map((a) => a.path);
    expect(paths("2027-06-18")).toContain("/kennis/hittegolf");
    expect(paths("2027-01-24")).toContain("/kennis/ijzel");
    expect(paths("2027-04-27")).toContain("/kennis/klimaat-nederland");
    expect(paths("2027-04-27", "de")).not.toContain(
      "/kennis/klimaat-nederland",
    );
  });
});

describe("formatEventRange", () => {
  it("is short enough for a list, and names both months only when needed", () => {
    expect(formatEventRange("2027-07-20", "2027-07-23", "nl")).toMatch(
      /^20 t\/m 23 jul/,
    );
    expect(formatEventRange("2027-07-31", "2027-08-08", "nl")).toMatch(
      /^31 jul.* t\/m 8 aug/,
    );
    expect(formatEventRange("2027-09-19", "2027-09-19", "nl")).toMatch(
      /^19 sep/,
    );
  });
});
