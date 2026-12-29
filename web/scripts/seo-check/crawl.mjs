/** Opens every page a visitor can reach by links, without running JavaScript. */

import { JSDOM } from "jsdom";

const AT_ONCE = 6;

/** Several tries: the live site limits how often one address may ask. */
export async function get(url, options = {}) {
  for (let attempt = 1; ; attempt += 1) {
    const reply = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(20_000),
      headers: { "User-Agent": "openweer-seo-check/1.0" },
      ...options,
    });
    if (reply.status !== 429 || attempt === 4) return reply;
    await new Promise((done) => setTimeout(done, attempt * 5_000));
  }
}

export async function inBatches(items, work) {
  const queue = [...items];
  const results = [];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      while (queue.length) results.push(await work(queue.shift()));
    }),
  );
  return results;
}

/** Map of path → { status, depth, document, links: [{ path, hash, text }] }. */
export async function crawl(base) {
  const pages = new Map();
  let level = ["/"];
  for (let depth = 0; level.length; depth += 1) {
    const found = new Set();
    await inBatches(level, async (path) => {
      const page = { ...(await open(base, path)), depth };
      pages.set(path, page);
      for (const link of page.links) found.add(link.path);
    });
    level = [...found].filter((path) => !pages.has(path));
  }
  return pages;
}

export async function open(base, path) {
  const reply = await get(base + path);
  const html = await reply.text();
  const { document } = new JSDOM(html).window;
  return {
    status: reply.status,
    robots: reply.headers.get("x-robots-tag") ?? "",
    document,
    links: internalLinks(document, base, path),
    external: externalLinks(document),
  };
}

function internalLinks(document, base, from) {
  return [...document.querySelectorAll("a[href]")].flatMap((a) => {
    const url = new URL(a.getAttribute("href"), base + from);
    if (url.origin !== new URL(base).origin) return [];
    if (url.pathname.startsWith("/api/")) return [];
    // The radar with a place filled in is the same page as the radar.
    const text = (a.textContent.trim() || a.getAttribute("aria-label")) ?? "";
    return [{ path: url.pathname, hash: url.hash.slice(1), text }];
  });
}

function externalLinks(document) {
  return [...document.querySelectorAll('a[href^="http"]')].map((a) => a.href);
}
