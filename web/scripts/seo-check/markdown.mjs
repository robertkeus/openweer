/** Check what a reader actually receives through each public Markdown URL. */
import { get, inBatches } from "./crawl.mjs";
import { barePath, langOf } from "./language.mjs";

export async function checkMarkdown(base, pages) {
  const full = await (await get(base + "/llms-full.txt")).text();
  const entries = [...pages].filter(([path]) =>
    barePath(path).startsWith("/kennis/"),
  );
  const checks = await inBatches(entries, async ([path, { document }]) => {
    const canonical = document.querySelector('link[rel="canonical"]')?.href;
    const alternate = document.querySelector(
      'link[rel="alternate"][type="text/markdown"]',
    );
    const issues = [];
    if (!canonical || alternate?.href !== canonical + ".md")
      issues.push(["medium", path, "missing or incorrect Markdown alternate"]);

    const file = await get(base + path + ".md");
    const negotiated = await get(base + path, {
      headers: {
        "User-Agent": "openweer-seo-check/1.0",
        Accept: "text/markdown",
      },
    });
    for (const response of [file, negotiated]) {
      if (
        response.status !== 200 ||
        !response.headers.get("content-type")?.startsWith("text/markdown")
      )
        issues.push(["medium", path, "no Markdown at " + response.url]);
    }
    if (
      !negotiated.headers
        .get("vary")
        ?.split(",")
        .some((v) => v.trim().toLowerCase() === "accept")
    )
      issues.push(["medium", path, "doesn't vary by Accept"]);
    const text = await file.text();
    if (
      !text.trim() ||
      text !== (await negotiated.text()) ||
      // llms-full.txt is Dutch.
      (langOf(path, base) === "nl" && !full.includes(text.trim()))
    )
      issues.push([
        "medium",
        path,
        "Markdown differs between responses and llms-full.txt",
      ]);
    return issues;
  });
  return checks.flat();
}
