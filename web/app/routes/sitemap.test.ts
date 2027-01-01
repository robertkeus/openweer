import { afterEach, expect, it, vi } from "vitest";
import {
  api,
  type EventCountry,
  EventSchema,
  type WeatherEvent,
} from "~/lib/api";
import { loader } from "./sitemap[.]xml";

afterEach(() => vi.restoreAllMocks());

const event = (slug: string, country: EventCountry) =>
  EventSchema.parse({
    slug,
    country,
    name: slug,
    kind: "festival",
    start_date: "2027-07-01",
    end_date: "2027-07-04",
    lat: 51,
    lon: 5,
    venue_name: null,
    municipality: null,
    website: null,
    description_nl: null,
    faq: [],
    wikidata_id: null,
    updated_at: "2027-01-01T12:00:00Z",
  });

async function addressesOn(
  host: string,
  events: WeatherEvent[] = [],
): Promise<string[]> {
  vi.spyOn(api, "events").mockResolvedValue({ events });
  const request = new Request(`http://${host}/sitemap.xml`);
  const reply = await loader({ request } as Parameters<typeof loader>[0]);
  const xml = await reply.text();
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
}

it("lists on each site only the pages that live there, and misses none", async () => {
  const nl = await addressesOn("openweer.nl");
  const be = await addressesOn("openweer.be");
  const de = await addressesOn("openregenradar.de");
  const en = await addressesOn("openrainradar.com");
  const copy = await addressesOn("localhost");

  expect(nl.every((url) => url.startsWith("https://openweer.nl/"))).toBe(true);
  expect(be.every((url) => url.startsWith("https://openweer.be/"))).toBe(true);
  expect(de.every((url) => url.startsWith("https://openregenradar.de/"))).toBe(
    true,
  );
  expect(de).toContain("https://openregenradar.de/locatie/berlin");
  expect(en.every((url) => url.startsWith("https://openrainradar.com/"))).toBe(
    true,
  );
  expect(en).toContain("https://openrainradar.com/locatie/london");
  expect(nl).toContain("https://openweer.nl/locatie/london");
  expect(nl).not.toContain("https://openweer.nl/locatie/gent");
  expect(be).toContain("https://openweer.be/locatie/gent");
  expect(be).toContain("https://openweer.be/fr/kennis");
  // A copy has one Dutch radar page; openweer.nl and openweer.be have one each.
  // The same goes for the list of events.
  const twice = ["https://openweer.be/", "https://openweer.be/evenementen"];
  const all = [...nl, ...be, ...de, ...en];
  expect(new Set(all)).toEqual(new Set([...copy, ...twice]));
  expect(all).toHaveLength(copy.length + twice.length);
});

it("puts the Dutch page of an event on the site of its country", async () => {
  const events = [
    event("werchter", "be"),
    event("pinkpop", "nl"),
    event("wacken", "de"),
  ];
  const nl = await addressesOn("openweer.nl", events);
  const be = await addressesOn("openweer.be", events);
  expect(be).toContain("https://openweer.be/evenement/werchter");
  expect(be).toContain("https://openweer.be/fr/evenement/pinkpop");
  expect(be).not.toContain("https://openweer.be/evenement/pinkpop");
  expect(nl).not.toContain("https://openweer.nl/evenement/werchter");
  expect(nl).toContain("https://openweer.nl/evenement/wacken");
  const de = await addressesOn("openregenradar.de", events);
  expect(de).toContain("https://openregenradar.de/evenement/wacken");
});
