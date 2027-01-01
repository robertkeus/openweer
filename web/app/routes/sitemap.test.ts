import { afterEach, expect, it, vi } from "vitest";
import { api } from "~/lib/api";
import { loader } from "./sitemap[.]xml";

afterEach(() => vi.restoreAllMocks());

async function addressesOn(host: string): Promise<string[]> {
  vi.spyOn(api, "events").mockRejectedValue(new Error("offline"));
  const request = new Request(`http://${host}/sitemap.xml`);
  const reply = await loader({ request } as Parameters<typeof loader>[0]);
  const xml = await reply.text();
  return [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map(([, url]) => url);
}

it("lists on each site only the pages that live there, and misses none", async () => {
  const nl = await addressesOn("openweer.nl");
  const be = await addressesOn("openweer.be");
  const copy = await addressesOn("localhost");

  expect(nl.every((url) => url.startsWith("https://openweer.nl/"))).toBe(true);
  expect(be.every((url) => url.startsWith("https://openweer.be/"))).toBe(true);
  expect(nl).toContain("https://openweer.nl/en/locatie/gent");
  expect(nl).not.toContain("https://openweer.nl/locatie/gent");
  expect(be).toContain("https://openweer.be/locatie/gent");
  expect(be).toContain("https://openweer.be/fr/kennis");
  // A copy has one Dutch radar page, the two sites have one each.
  expect(new Set([...nl, ...be])).toEqual(
    new Set([...copy, "https://openweer.be/"]),
  );
  expect(nl.length + be.length).toBe(copy.length + 1);
});
