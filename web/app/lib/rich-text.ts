/** `**vet**` and `[label](/pad)` in our own texts, as pieces to render. */

export type Piece =
  | { kind: "text"; text: string }
  | { kind: "strong"; text: string }
  | { kind: "link"; text: string; href: string };

const MARK = /\*\*(.+?)\*\*|\[([^\]]+)\]\(([^)\s]+)\)/g;

export function parseRichText(input: string): Piece[] {
  const pieces: Piece[] = [];
  let end = 0;
  for (const match of input.matchAll(MARK)) {
    if (match.index > end) {
      pieces.push({ kind: "text", text: input.slice(end, match.index) });
    }
    const [whole, strong, label, href] = match;
    pieces.push(
      strong === undefined
        ? { kind: "link", text: label, href }
        : { kind: "strong", text: strong },
    );
    end = match.index + whole.length;
  }
  if (end < input.length) pieces.push({ kind: "text", text: input.slice(end) });
  return pieces;
}
