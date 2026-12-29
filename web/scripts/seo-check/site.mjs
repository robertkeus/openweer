/** Checks across pages and on the files next to them. */

import { get, inBatches, open } from "./crawl.mjs";
import { descriptionOf, titleOf, visibleText } from "./page.mjs";

const SITE = "https://openweer.nl";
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
    const path = entry.match(/<loc>(.*?)<\/loc>/)[1].replace(SITE, "");
    const date = entry.match(/<lastmod>(.*?)<\/lastmod>/)?.[1];
    listed.add(path);
    if (date > today) found.push(["medium", path, `changed on ${date}?`]);
    if (!pages.has(path)) {
      const { status } = await open(base, path);
      found.push(["high", path, `in the sitemap, linked nowhere (${status})`]);
    }
  }
  for (const [path, page] of pages)
    if (page.status === 200 && !listed.has(path))
      found.push(["high", path, "isn't in the sitemap"]);
  return found;
}

export async function checkFiles(base) {
  const found = [];
  const robots = await (await get(`${base}/robots.txt`)).text();
  for (const bot of BOTS)
    if (!robots.includes(bot))
      found.push(["medium", "/robots.txt", `doesn't name ${bot}`]);
  if (/^Disallow: *\S/m.test(robots))
    found.push(["high", "/robots.txt", "keeps someone out"]);
  if (!robots.includes(`Sitemap: ${SITE}/sitemap.xml`))
    found.push(["high", "/robots.txt", "doesn't name the sitemap"]);
  for (const [path, wanted] of [
    ["/llms.txt", 200],
    ["/llms-full.txt", 200],
    ["/og.png", 200],
    ["/kennis/", 301],
    ["/deze-pagina-bestaat-niet", 404],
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
export function checkUnique(pages) {
  const found = [];
  const shares = {};
  for (const family of ["/evenement/", "/locatie/", "/kennis/"]) {
    const members = [...pages]
      .filter(([path, p]) => path.startsWith(family) && p.status === 200)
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
    shares[family] =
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
