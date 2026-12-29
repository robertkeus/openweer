import { type RouteConfig, index, route } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("locatie/:slug", "routes/locatie.tsx"),
  route("evenementen", "routes/evenementen.tsx"),
  route("evenement/:slug", "routes/evenement.tsx"),
  route("kennis", "routes/kennis.tsx"),
  route("kennis/begrippen", "routes/kennis.begrippen.tsx"),
  route("kennis/:slug", "routes/kennis.artikel.tsx"),
  route("sitemap.xml", "routes/sitemap[.]xml.ts"),
  route("llms.txt", "routes/llms[.]txt.ts"),
  route("llms-full.txt", "routes/llms-full[.]txt.ts"),
  route("docs", "routes/docs.tsx"),
  route("privacy", "routes/privacy.tsx"),
  route("terms", "routes/terms.tsx"),
] satisfies RouteConfig;
