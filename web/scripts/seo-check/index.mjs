#!/usr/bin/env node
/**
 * Checks every page of a running site for search engines and AI assistants.
 *
 *   npm run seo-check                          the build on http://localhost:3000
 *   npm run seo-check -- https://openweer.nl   the live site
 *   npm run seo-check -- http://be.localhost:3000   the Belgian site
 *   npm run seo-check -- http://de.localhost:3000   the German site
 *   npm run seo-check -- http://en.localhost:3000   the English site
 *   npm run seo-check -- --buiten              also open the links to other sites
 *
 * Exit code 1 when something of high or medium weight is wrong. It doesn't
 * measure speed or rankings.
 */

import { crawl } from "./crawl.mjs";
import { checkPage } from "./page.mjs";
import { checkMarkdown } from "./markdown.mjs";
import {
  checkDoubles,
  checkFiles,
  checkLinks,
  checkOutside,
  checkSitemap,
  checkUnique,
} from "./site.mjs";

const args = process.argv.slice(2);
const base = args.find((a) => a.startsWith("http")) ?? "http://localhost:3000";

const pages = await crawl(base.replace(/\/$/, ""));
const { found: copies, shares } = checkUnique(pages, base);
const found = [
  ...[...pages].flatMap(([path, page]) =>
    checkPage(path, page, base).map(([weight, text]) => [weight, path, text]),
  ),
  ...checkLinks(pages),
  ...checkDoubles(pages),
  ...copies,
  ...(await checkSitemap(base, pages)),
  ...(await checkFiles(base)),
  ...(await checkMarkdown(base, pages)),
  ...(args.includes("--buiten") ? await checkOutside(pages) : []),
];

for (const weight of ["high", "medium", "low"])
  for (const [, path, text] of found.filter(([w]) => w === weight))
    console.log(`${weight.toUpperCase().padEnd(6)} ${path}  ${text}`);

const depth = Math.max(...[...pages.values()].map((p) => p.depth));
console.log(`\n${pages.size} pages on ${base}, at most ${depth} clicks deep`);
for (const [family, line] of Object.entries(shares))
  console.log(`${family}  ${line}`);
const count = (w) => found.filter(([weight]) => weight === w).length;
console.log(
  `${count("high")} high, ${count("medium")} medium, ${count("low")} low`,
);
process.exit(count("high") + count("medium") > 0 ? 1 : 0);
