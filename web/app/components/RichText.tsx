import { Link } from "react-router";
import type { Block } from "~/content/kennis.server/article";
import { parseRichText } from "~/lib/rich-text";

/** Our own text with bold words and links. */
export function RichText({ text }: { text: string }) {
  return parseRichText(text).map((piece, i) => {
    if (piece.kind === "strong") return <strong key={i}>{piece.text}</strong>;
    if (piece.kind === "link") {
      return (
        <Link key={i} to={piece.href}>
          {piece.text}
        </Link>
      );
    }
    return piece.text;
  });
}

/** A paragraph, a list or a table of an article. */
export function ArticleBlock({ block }: { block: Block }) {
  if (typeof block === "string") {
    return (
      <p>
        <RichText text={block} />
      </p>
    );
  }
  if ("list" in block) {
    return (
      <ul>
        {block.list.map((item) => (
          <li key={item}>
            <RichText text={item} />
          </li>
        ))}
      </ul>
    );
  }
  return <DataTable {...block.table} />;
}

interface TableProps {
  caption: string;
  head: readonly string[];
  rows: readonly (readonly string[])[];
  rainColumn?: number;
}

/** Scrolls sideways inside itself on a phone, so the page never does. */
export function DataTable({ caption, head, rows, rainColumn }: TableProps) {
  const wettest = Math.max(
    ...rows.map((row) => rainAmount(row[rainColumn ?? -1])),
    1,
  );
  return (
    <div
      role="region"
      aria-label={caption}
      // eslint-disable-next-line jsx-a11y/no-noninteractive-tabindex -- a scroll area must be reachable by keyboard
      tabIndex={0}
      className="overflow-x-auto"
    >
      <table className="w-full border-collapse text-left text-sm tabular-nums">
        <caption className="label caption-bottom pt-3 text-left text-muted">
          {caption}
        </caption>
        <thead>
          <tr className="border-b border-ink">
            {head.map((name) => (
              <th
                key={name}
                scope="col"
                className="label py-2 pr-4 font-normal last:pr-0"
              >
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]} className="border-b border-line align-top">
              {row.map((cell, i) =>
                i === 0 ? (
                  <th
                    key={i}
                    scope="row"
                    className="py-2.5 pr-4 font-medium last:pr-0"
                  >
                    {cell}
                  </th>
                ) : (
                  <td key={i} className="py-2.5 pr-4 last:pr-0">
                    {cell}
                    {i === rainColumn ? (
                      <span
                        aria-hidden="true"
                        className="mt-1.5 block h-1.5 bg-rain-3"
                        style={{
                          width: `${(100 * rainAmount(cell)) / wettest}%`,
                        }}
                      />
                    ) : null}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** "71 mm" and "10,5 mm" as a number; 0 for anything else. */
function rainAmount(cell: string | undefined): number {
  return Number.parseFloat((cell ?? "").replace(",", ".")) || 0;
}
