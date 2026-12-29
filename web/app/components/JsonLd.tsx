import { jsonLdGraph, serializeJsonLd } from "~/lib/seo";

/** Structured data for search engines, in the server's HTML. */
export function JsonLd({ nodes }: { nodes: readonly object[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: serializeJsonLd(jsonLdGraph(nodes)) }}
    />
  );
}
