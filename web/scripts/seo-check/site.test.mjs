import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { checkRobots } from "./site.mjs";

const origin = readFileSync(
  join(import.meta.dirname, "../../public/robots.txt"),
  "utf8",
);
const managed = readFileSync(
  join(import.meta.dirname, "./cloudflare-robots.txt"),
  "utf8",
);
const site = "https://openweer.nl";
const local = "http://localhost:3000";
const live = "# Cloudflare content signals\n\n" + managed + "\n" + origin;

describe("robots.txt", () => {
  it("checks the origin and live policies separately", () => {
    expect(checkRobots(local, origin)).toEqual([]);
    expect(checkRobots(site, live)).toEqual([]);
    expect(checkRobots(site + "/", live.replaceAll("\n", "\r\n"))).toEqual([]);
    expect(checkRobots(local, live)).toContainEqual([
      "high",
      "/robots.txt",
      expect.any(String),
    ]);
  });

  it.each([
    ["no managed policy", origin],
    ["policy duplicated", managed + live],
    ["directive before policy", "Disallow: /\n" + live],
    ["changed rights", live.replace("ai-train=no", "ai-train=yes")],
    ["search disabled", live.replace("search=yes", "search=no")],
    ["wildcard denial", live.replace("Allow: /", "Disallow: /")],
    ["assistant blocked", live.replace("Amazonbot", "ChatGPT-User")],
    ["search bot blocked", live.replace("Amazonbot", "OAI-SearchBot")],
    ["missing denial", live.replace("Disallow: /", "")],
    [
      "changed group",
      live.replace(
        "User-agent: AwarioRssBot",
        "Allow: /\nUser-agent: AwarioRssBot",
      ),
    ],
    ["missing end", live.replace("# END Cloudflare Managed Content", "")],
    ["missing origin", managed],
    ["missing sitemap", live.split("Sitemap:")[0]],
    ["denial after a bare CR", live + "# comment\rDisallow: /\n"],
    ["origin denial", live + "\n  disallow: /evenement/"],
  ])("rejects %s", (_, body) => {
    expect(checkRobots(site, body)).toContainEqual([
      "high",
      "/robots.txt",
      expect.any(String),
    ]);
  });
});
