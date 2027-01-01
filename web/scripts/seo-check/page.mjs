/** Checks on one page. Each returns [severity, message] pairs. */

import {
  addressOf,
  barePath,
  hasBelgianVersion,
  langOf,
  TRANSLATIONS,
} from "./language.mjs";

export function checkPage(path, page, base) {
  const { document: doc, status, robots } = page;
  if (status !== 200) return [["high", `answers with status ${status}`]];
  const text = visibleText(doc);
  return [
    ...checkHead(doc, path, robots, base),
    ...checkHeadings(doc),
    ...checkImages(doc),
    ...checkJsonLd(doc, text),
    ...page.links
      .filter((l) => !l.text)
      .map((l) => ["medium", `link to ${l.path} has no text`]),
  ];
}

export const titleOf = (doc) => doc.querySelector("title")?.textContent ?? "";
export const descriptionOf = (doc) => metaOf(doc, "name", "description");

function metaOf(doc, key, name) {
  return doc.querySelector(`meta[${key}="${name}"]`)?.content ?? "";
}

export const canonicalOf = (doc) =>
  doc.querySelector('link[rel="canonical"]')?.getAttribute("href") ?? "";

/**
 * Which cities are Belgian is up to the site; the rest has to agree with it. An
 * event names its country itself, except a national day: that is no event to
 * search engines.
 */
function isBelgian(doc, page) {
  const country = [
    ...doc.querySelectorAll('script[type="application/ld+json"]'),
  ]
    .map((block) => /"addressCountry":"(\w+)"/.exec(block.textContent)?.[1])
    .find(Boolean);
  if (page.startsWith("/evenement/") && country) return country === "BE";
  const dutch = doc.querySelector('link[rel="alternate"][hreflang="nl"]');
  return /^https:\/\/openweer\.be\/(locatie|evenement)\//.test(
    dutch?.getAttribute("href") ?? "",
  );
}

function checkHead(doc, path, robots, base) {
  const found = [];
  const title = titleOf(doc);
  const description = descriptionOf(doc);
  if (!title) found.push(["high", "no title"]);
  else if (title.length < 30 || title.length > 60)
    found.push(["medium", `title has ${title.length} characters: ${title}`]);
  if (!description) found.push(["high", "no description"]);
  else if (description.length < 110 || description.length > 160)
    found.push(["medium", `description has ${description.length} characters`]);
  const canonicals = [...doc.querySelectorAll('link[rel="canonical"]')];
  if (canonicals.length !== 1)
    found.push(["high", `${canonicals.length} canonical addresses`]);
  else if (
    canonicalOf(doc) !==
    addressOf(
      langOf(path, base),
      barePath(path),
      base,
      isBelgian(doc, barePath(path)),
    )
  )
    found.push(["high", `canonical is ${canonicalOf(doc)}`]);
  for (const name of ["title", "description", "url", "image", "type"])
    if (!metaOf(doc, "property", `og:${name}`))
      found.push(["medium", `no og:${name}`]);
  if (/noindex/.test(metaOf(doc, "name", "robots") + robots))
    found.push(["high", "is noindex"]);
  const lang = langOf(path, base);
  if (doc.documentElement.lang !== lang)
    found.push(["medium", `no lang=${lang}`]);
  return [...found, ...checkTranslations(doc, barePath(path))];
}

/** Every page names itself and its translations, and Dutch for all others. */
function checkTranslations(doc, page) {
  const belgian = isBelgian(doc, page);
  const on = (lang, base = "https://openweer.nl") =>
    addressOf(lang, page, base, belgian);
  const wanted = {
    nl: on("nl"),
    ...Object.fromEntries(TRANSLATIONS.map((lang) => [lang, on(lang)])),
    ...(hasBelgianVersion(page)
      ? { "nl-BE": on("nl", "https://openweer.be") }
      : {}),
    "x-default": on("nl"),
  };
  return Object.entries(wanted).flatMap(([lang, address]) => {
    const link = doc.querySelector(`link[rel="alternate"][hreflang="${lang}"]`);
    const href = link?.getAttribute("href");
    return href === address ? [] : [["high", `hreflang ${lang} is ${href}`]];
  });
}

function checkHeadings(doc) {
  const found = [];
  // Closed dialogs (menu, search) aren't part of the page's outline.
  const headings = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].filter(
    (h) => !h.closest("dialog:not([open])"),
  );
  const levels = headings.map((h) => Number(h.tagName[1]));
  const h1 = levels.filter((l) => l === 1).length;
  if (h1 !== 1) found.push(["high", `${h1} h1 headings`]);
  levels.forEach((level, i) => {
    if (i > 0 && level > levels[i - 1] + 1)
      found.push([
        "medium",
        `heading "${headings[i].textContent}" skips a level`,
      ]);
  });
  return found;
}

function checkImages(doc) {
  return [...doc.querySelectorAll("img")].flatMap((img) => {
    const src = img.getAttribute("src");
    const found = [];
    if (!img.hasAttribute("alt")) found.push(["medium", `${src} has no alt`]);
    if (!img.hasAttribute("width") || !img.hasAttribute("height"))
      found.push(["medium", `${src} has no width and height`]);
    return found;
  });
}

function checkJsonLd(doc, text) {
  const found = [];
  const blocks = [
    ...doc.querySelectorAll('script[type="application/ld+json"]'),
  ];
  const nodes = blocks.flatMap((block) => {
    try {
      const data = JSON.parse(block.textContent);
      return data["@graph"] ?? [data];
    } catch {
      found.push(["high", "JSON-LD doesn't parse"]);
      return [];
    }
  });
  const ids = new Set(nodes.map((n) => n["@id"]).filter(Boolean));
  const visible = (value) => text.includes(squash(value));
  for (const node of nodes) {
    for (const key of ["publisher", "author", "isPartOf"])
      if (node[key]?.["@id"] && !ids.has(node[key]["@id"]))
        found.push(["high", `JSON-LD ${key} points at nothing`]);
    const claims = {
      FAQPage: () =>
        node.mainEntity.flatMap((q) => [q.name, q.acceptedAnswer.text]),
      Article: () => [node.headline, node.description],
      DefinedTermSet: () =>
        node.hasDefinedTerm.flatMap((t) => [t.name, t.description]),
      BreadcrumbList: () => node.itemListElement.map((i) => i.name),
    }[node["@type"]];
    for (const claim of claims?.() ?? [])
      if (!visible(claim))
        found.push(["high", `JSON-LD says what the page doesn't: ${claim}`]);
  }
  return found;
}

export function squash(value) {
  return value.replace(/\s+/g, " ").trim();
}

export function visibleText(doc, selector = "body") {
  const copy = doc.querySelector(selector)?.cloneNode(true);
  if (!copy) return "";
  copy.querySelectorAll("script,style").forEach((el) => el.remove());
  // Keep words of neighbouring blocks apart.
  copy
    .querySelectorAll("p,li,dt,dd,td,th,h1,h2,h3,div")
    .forEach((el) => el.append(" "));
  return squash(copy.textContent);
}
