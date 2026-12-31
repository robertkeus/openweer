/** The MCP server: lets AI apps read the weather. Endpoint: api/mcp_server.py. */

import { useState } from "react";
import { useTexts } from "~/i18n/LanguageContext";
import { Link } from "~/i18n/Link";
import { homeTexts } from "~/i18n/texts/home";
import { SITE_URL } from "~/lib/seo";
import { SectionHead } from "./parts";

export const MCP_URL = `${SITE_URL}/api/mcp`;

export function McpSection({ index }: { index: string }) {
  const t = useTexts(homeTexts).mcp;
  return (
    <section aria-labelledby="mcp-kop" className="wrap pb-12 lg:pb-[120px]">
      <SectionHead id="mcp-kop" index={index} title="MCP" aside={t.aside} />
      <div className="grid gap-6 pt-8 lg:grid-cols-[432px_1fr] lg:gap-x-[138px] lg:pt-12">
        <p className="display text-[46px] lg:text-[56px]">
          {t.headline[0]}
          <br />
          {t.headline[1]}
        </p>
        <div className="grid content-start gap-6">
          <p className="max-w-[600px] lg:text-lg">{t.text}</p>
          <McpAddress />
          <Link
            to="/docs"
            className="link flex min-h-11 w-fit items-center text-sm font-medium"
          >
            {t.how}
          </Link>
        </div>
      </div>
    </section>
  );
}

/** The address to paste into an AI app. */
export function McpAddress() {
  const t = useTexts(homeTexts).mcp;
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(MCP_URL);
      setCopied(true);
    } catch {
      setCopied(false); // Not allowed here: the address can still be selected.
    }
  };
  return (
    <div className="flex max-w-[600px] border border-ink">
      <code className="flex min-h-[52px] min-w-0 flex-1 select-all items-center px-4 font-mono text-sm [overflow-wrap:anywhere]">
        {MCP_URL}
      </code>
      <button
        type="button"
        onClick={() => void copy()}
        className="w-[104px] flex-none cursor-pointer bg-ink text-sm font-medium text-on-ink"
      >
        <span aria-live="polite">{copied ? t.copied : t.copy}</span>
      </button>
    </div>
  );
}
