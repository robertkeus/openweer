import { describe, expect, it } from "vitest";
import { loader as full } from "./llms-full[.]txt";
import { loader as llms } from "./llms[.]txt";
import { loader as manifest } from "./manifest[.]webmanifest";

type Loader = typeof llms | typeof full | typeof manifest;

const read = (loader: Loader, url: string) =>
  loader({ request: new Request(url) } as never).text();

describe("llms.txt", () => {
  it.each([
    ["https://openweer.nl/llms.txt", "# OpenWeer", "https://openweer.nl/"],
    ["https://openweer.be/llms.txt", "# OpenWeer", "https://openweer.be/"],
    ["https://openweer.be/fr/llms.txt", "# OpenWeer", "https://openweer.be/fr"],
    [
      "https://openregenradar.de/llms.txt",
      "# OpenRegenradar",
      "https://openregenradar.de/",
    ],
    [
      "https://openrainradar.com/llms.txt",
      "# OpenRainRadar",
      "https://openrainradar.com/",
    ],
  ])("%s has the name and the address of its site", async (url, name, home) => {
    const text = await read(llms, url);
    expect(text.startsWith(`${name}\n`)).toBe(true);
    expect(text).toContain(`[Radar](${home})`);
  });

  it("names the other languages", async () => {
    const text = await read(llms, "https://openrainradar.com/llms.txt");
    expect(text).toContain(
      "[Deutsch: OpenRegenradar](https://openregenradar.de",
    );
    expect(text).toContain("[Nederlands: OpenWeer](https://openweer.nl");
    expect(text).not.toContain("English:");
  });
});

describe("llms.txt, for what people ask assistants", () => {
  it("names the app in both stores", async () => {
    const text = await read(llms, "https://openrainradar.com/llms.txt");
    expect(text).toContain("https://apps.apple.com/app/id6769989014");
    expect(text).toContain("id=nl.openweer.app");
  });

  it.each([
    ["https://openweer.nl/llms.txt", "https://openweer.nl/locatie/utrecht"],
    ["https://openweer.be/llms.txt", "https://openweer.be/locatie/gent"],
    ["https://openweer.be/fr/llms.txt", "https://openweer.be/fr/locatie/gent"],
    ["https://openrainradar.com/llms.txt", "[London](https://openrainradar"],
  ])("%s lists the cities of its own country", async (url, city) => {
    expect(await read(llms, url)).toContain(city);
  });
});

describe("llms-full.txt", () => {
  it("holds the articles in the language of the site", async () => {
    const text = await read(full, "https://openregenradar.de/llms-full.txt");
    expect(text).toContain("https://openregenradar.de/kennis/regenradar");
    expect(text).not.toContain("https://openweer.nl/kennis");
  });
});

describe("manifest.webmanifest", () => {
  it("has the name and the language of the site", async () => {
    const text = await read(
      manifest,
      "https://openrainradar.com/manifest.webmanifest",
    );
    expect(JSON.parse(text)).toMatchObject({
      name: "OpenRainRadar",
      lang: "en",
    });
  });
});
