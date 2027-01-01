/** Checks across pages and on the files next to them. */

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { get, inBatches, open } from "./crawl.mjs";
import {
  barePath,
  langOf,
  ORIGINS,
  siteOf,
  TRANSLATIONS,
} from "./language.mjs";
import { canonicalOf, descriptionOf, titleOf, visibleText } from "./page.mjs";

const isLive = (base) => ORIGINS.includes(base.replace(/\/$/, ""));
/** A plain localhost serves every page itself. */
const isCopy = (base) =>
  !isLive(base) && !/^https?:\/\/(be|de|en)\.localhost/.test(base);
const MAX_DEPTH = 3;
/** At least this share of a page's text must not be on its closest sibling. */
const MIN_UNIQUE = 0.6;
const BOTS = [
  "OAI-SearchBot",
  "ChatGPT-User",
  "GPTBot",
  "Claude-SearchBot",
  "Claude-User",
  "ClaudeBot",
  "PerplexityBot",
  "Google-Extended",
];

export function checkLinks(pages) {
  const found = [];
  for (const [path, page] of pages) {
    if (page.depth > MAX_DEPTH)
      found.push([
        "medium",
        path,
        `is ${page.depth} clicks from the home page`,
      ]);
    for (const link of page.links) {
      const target = pages.get(link.path);
      if (target && target.status !== 200)
        found.push(["high", path, `links to ${link.path} (${target.status})`]);
      else if (link.hash && !target?.document.getElementById(link.hash))
        found.push(["medium", path, `${link.path}#${link.hash} doesn't exist`]);
    }
  }
  return found;
}

export function checkDoubles(pages) {
  const found = [];
  for (const [name, read] of [
    ["title", titleOf],
    ["description", descriptionOf],
  ]) {
    const seen = new Map();
    for (const [path, page] of pages) {
      const value = read(page.document);
      if (seen.has(value))
        found.push(["high", path, `same ${name} as ${seen.get(value)}`]);
      seen.set(value, path);
    }
  }
  return found;
}

export async function checkSitemap(base, pages) {
  const found = [];
  const xml = await (await get(`${base}/sitemap.xml`)).text();
  const listed = new Set();
  const today = new Date().toISOString().slice(0, 10);
  for (const [, entry] of xml.matchAll(/<url>(.*?)<\/url>/gs)) {
    const url = new URL(entry.match(/<loc>(.*?)<\/loc>/)[1]);
    // Some sites have a language without a prefix; a copy has it under /de.
    const own = langOf("/", url.origin);
    const path =
      isCopy(base) && own !== "nl"
        ? `/${own}${url.pathname === "/" ? "" : url.pathname}`
        : url.pathname;
    const date = entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1];
    listed.add(path);
    if (date > today) found.push(["medium", path, `changed on ${date}?`]);
    if (!pages.has(path)) {
      const { status } = await open(base, path);
      found.push(["high", path, `in the sitemap, linked nowhere (${status})`]);
    }
  }
  // Each site lists the pages that live there; a local copy lists them all.
  const home = siteOf(base);
  const livesElsewhere = (page) =>
    !isCopy(base) && !canonicalOf(page.document).startsWith(home);
  for (const [path, page] of pages)
    if (page.status === 200 && !listed.has(path) && !livesElsewhere(page))
      found.push(["high", path, "isn't in the sitemap"]);
  return found;
}

const origin = readFileSync(
  join(import.meta.dirname, "../../public/robots.txt"),
  "utf8",
);
const managed = readFileSync(
  join(import.meta.dirname, "./cloudflare-robots.txt"),
  "utf8",
);

// Cloudflare prepends a policy on the live domain only. Compare every directive
// (including group boundaries) and both markers, ignoring only explanatory prose.
function policy(text) {
  return text
    .replace(/\r\n?/g, "\n")
    .split("\n")
    .filter(
      (line) => !line.startsWith("#") || /^# (BEGIN|END) Cloudflare/.test(line),
    )
    .join("\n")
    .trim();
}

export function checkRobots(base, body) {
  const found = [];
  const live = isLive(base);
  let robots = policy(body);
  if (live) {
    const prefix = policy(managed) + "\n\n";
    if (!robots.startsWith(prefix))
      found.push(["high", "/robots.txt", "Cloudflare policy changed"]);
    else robots = robots.slice(prefix.length);
  }

  // Check the served origin separately so a managed group can never satisfy
  // a missing bot name. Any new origin directive also needs review.
  if (robots !== policy(origin))
    found.push(["high", "/robots.txt", "differs from public/robots.txt"]);
  for (const bot of BOTS)
    if (!robots.includes(bot))
      found.push(["medium", "/robots.txt", `doesn't name ${bot}`]);
  if (/^[ \t]*Disallow[ \t]*:[ \t]*\S/im.test(robots))
    found.push(["high", "/robots.txt", "keeps someone out"]);
  for (const origin of ORIGINS)
    if (!robots.includes(`Sitemap: ${origin}/sitemap.xml`))
      found.push([
        "high",
        "/robots.txt",
        `doesn't name the sitemap of ${origin}`,
      ]);
  return found;
}

export async function checkFiles(base) {
  const reply = await get(`${base}/robots.txt`);
  const found = checkRobots(base, await reply.text());
  if (reply.status !== 200)
    found.push(["high", "/robots.txt", `status ${reply.status}`]);
  if (isLive(base) && !found.length)
    console.log(
      "/robots.txt  Cloudflare policy verified (search=yes, ai-train=no, use=reference), site rules match",
    );
  for (const [path, wanted] of [
    ["/llms.txt", 200],
    ["/llms-full.txt", 200],
    ["/og-nl.png", 200],
    ["/og-en.png", 200],
    ["/og-fr.png", 200],
    ["/og-de.png", 200],
    ["/kennis/", 301],
    ["/deze-pagina-bestaat-niet", 404],
    ["/es", 404],
    ["/de/deze-pagina-bestaat-niet", 404],
    ["/fr/kennis/", 301],
    ["/kennis/bestaat-niet", 404],
    ["/evenement/bestaat-niet", 404],
  ]) {
    const { status } = await get(base + path);
    if (status !== wanted)
      found.push(["high", path, `status ${status}, not ${wanted}`]);
  }
  return found;
}

/** Pages made from one template must still each have something of their own. */
export function checkUnique(pages, base) {
  const found = [];
  const shares = {};
  const families = ["nl", ...TRANSLATIONS].flatMap((lang) =>
    ["/evenement/", "/locatie/", "/kennis/"].map((family) => [lang, family]),
  );
  for (const [lang, family] of families) {
    const members = [...pages]
      .filter(
        ([path, p]) =>
          langOf(path, base) === lang &&
          barePath(path).startsWith(family) &&
          p.status === 200,
      )
      .map(([path, p]) => [path, shingles(visibleText(p.document, "main"))]);
    let lowest = 1;
    for (const [path, own] of members) {
      let share = 1;
      let closest = "";
      for (const [other, theirs] of members) {
        if (other === path) continue;
        const unique = [...own].filter((s) => !theirs.has(s)).length / own.size;
        if (unique < share) [share, closest] = [unique, other];
      }
      lowest = Math.min(lowest, share);
      if (share < MIN_UNIQUE)
        found.push([
          "medium",
          path,
          `only ${Math.round(share * 100)}% differs from ${closest}`,
        ]);
    }
    shares[`${lang} ${family}`] =
      `${members.length} pages, at least ${Math.round(lowest * 100)}% unique`;
  }
  return { found, shares };
}

function shingles(text) {
  const words = text.toLowerCase().split(" ");
  return new Set(words.map((_, i) => words.slice(i, i + 5).join(" ")));
}

/** Sites often refuse scripts, so a refusal is only worth a look by hand. */
export async function checkOutside(pages) {
  const from = new Map();
  for (const [path, page] of pages)
    for (const url of page.external) if (!from.has(url)) from.set(url, path);
  const found = await inBatches(from, async ([url, path]) => {
    try {
      const reply = await get(url, { redirect: "follow" });
      if (reply.ok) return [];
      const gone = reply.status === 404 || reply.status === 410;
      return [[gone ? "medium" : "low", path, `${url} (${reply.status})`]];
    } catch (error) {
      return [["low", path, `${url} (${error.name})`]];
    }
  });
  return found.flat();
}
