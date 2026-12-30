import { renderToStaticMarkup } from "react-dom/server";
import { MemoryRouter } from "react-router";
import { expect, it } from "vitest";
import { STORES } from "~/lib/app-link";
import { RadarGuide } from "./RadarGuide";

it("explains the radar and links to the sources and apps without JavaScript", () => {
  const html = renderToStaticMarkup(
    <MemoryRouter>
      <RadarGuide index="01" />
    </MemoryRouter>,
  );
  expect(html).toContain("Regenradar zonder reclame");
  expect(html).toContain("6 mm/u");
  expect(html).toContain("0,5 mm");
  for (const href of [
    "/kennis/regenradar",
    "/privacy",
    ...STORES.map((store) => store.href),
  ]) {
    expect(html).toContain(`href="${href}"`);
  }
});
