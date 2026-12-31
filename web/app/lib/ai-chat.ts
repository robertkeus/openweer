import type { Lang } from "~/i18n/languages";
import type { Frame, RainResponse } from "./api";

export interface ChatTurn {
  role: "user" | "assistant";
  content: string;
  /** Short text to show instead of `content`, for the ready-made questions. */
  label?: string;
}

export interface ChatContext {
  location_name: string;
  lat: number;
  lon: number;
  cursor_at: string | null;
  samples: Array<{
    minutes_ahead: number;
    mm_per_h: number;
    valid_at: string;
  }>;
  /** The API answers in Dutch and English; see `answerIn` in the texts. */
  language: Lang;
  theme: "light" | "dark";
}

export interface ChatRequestBody {
  messages: ChatTurn[];
  context: ChatContext;
}

export function buildContext(opts: {
  location: { name: string; lat: number; lon: number };
  rain: RainResponse | null;
  cursorFrame: Frame | undefined;
  language: Lang;
  theme?: "light" | "dark";
}): ChatContext {
  return {
    location_name: opts.location.name,
    // Round to 2 decimals on the wire for privacy (CLAUDE.md A09 nudge).
    lat: Math.round(opts.location.lat * 100) / 100,
    lon: Math.round(opts.location.lon * 100) / 100,
    cursor_at: opts.cursorFrame?.ts ?? null,
    samples: (opts.rain?.samples ?? []).map((s) => ({
      minutes_ahead: s.minutes_ahead,
      mm_per_h: s.mm_per_h,
      valid_at: s.valid_at,
    })),
    language: opts.language,
    theme: opts.theme ?? "light",
  };
}
