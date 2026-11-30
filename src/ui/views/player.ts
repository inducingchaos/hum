// Player view (default): now playing, progress, modes, filter (answer 8a: minimal),
// then one rolling list (turn 7): recently played above, the pointer on the
// current song, the queue below. It's the queue view (2) in miniature.
import type { CacheMark } from "../../cache/prefetch.ts";
import type { Player } from "../../core/player.ts";
import { albumOf, folderOf } from "@hum/core/model";
import { fmtTime, plural } from "../../util.ts";
import type { Style } from "../theme.ts";
import { blank, pad, row, truncate, width, type Span } from "../text.ts";

export const MARK: Record<CacheMark, string> = { cached: "●", downloading: "◐", missing: "○" };

// The play-state icon is quieter than its word.
export function statusLabel(p: Player): Span[] {
  switch (p.status) {
    case "playing": return [["▶ ", "none"], ["PLAYING", "strong"]];
    case "buffering": return [["▶ ", "none"], ["BUFFERING", "bright"]];
    case "paused": return [["❚❚ ", "none"], ["PAUSED", "strong"]];
    case "ended": return [["■ ", "none"], ["END OF QUEUE", "strong"]];
    default: return [["■ STOPPED", "faint"]];
  }
}

// Toggles: on is full white like the state, off is body grey.
const toggle = (on: boolean): Style => (on ? "bright" : "none");

// A song name padded to `w` columns, with the heart right after it for favourites.
export function nameCell(name: string, fav: boolean, w: number, st: Style = "none"): Span[] {
  const t = truncate(name, fav ? w - 2 : w);
  const used = width(t) + (fav ? 2 : 0);
  return [[t, st], [fav ? " ♥" : "", st === "faint" ? "faint" : "none"], [" ".repeat(Math.max(0, w - used))]];
}

export function modeSpans(p: Player): Span[] {
  const q = p.queue;
  return [
    ["SHUF", toggle(q.shuffle)],
    ["   "],
    [`RPT:${q.repeat.toUpperCase()}`, toggle(q.repeat !== "off")],
    ["   "],
    ["DEDUP", toggle(p.dedupe)],
    ["   "],
    [`VOL ${p.volume}`, toggle(p.volume > 0)],
  ];
}

export function playerView(p: Player, w: number, h: number): string[] {
  const t = p.current;
  const inner = w - 2;
  const lines: string[] = [blank(w)];
  if (!t) {
    lines.push(row(w, [[" NOTHING QUEUED", "strong"]]), row(w, [[" press / to pick a filter", "faint"]]));
  } else {
    lines.push(row(w, [[" "], [t.name.toUpperCase(), "strong"], [p.isFav(t.id) ? "  ♥" : "", "none"]]));
    lines.push(row(w, [[` ${albumOf(t)}`, "faint"]]));
    lines.push(blank(w));
    const time = `${fmtTime(p.pos)} / ${fmtTime(p.dur)}`;
    const barW = Math.max(4, inner - width(time) - 2);
    const filled = p.dur > 0 ? Math.round((Math.min(p.pos, p.dur) / p.dur) * barW) : 0;
    lines.push(row(w, [[" "], ["█".repeat(filled), "bright"], ["░".repeat(barW - filled), "faint"], ["  "], [time, "none"]]));
  }
  lines.push(blank(w));
  const q = p.queue;
  const where: Span[] = q.order.length ? [[`${(q.cursor + 1).toLocaleString()} / ${q.order.length.toLocaleString()} `, "faint"]] : [];
  lines.push(row(w, [[" "], ...statusLabel(p), ["   "], ...modeSpans(p)], where));
  const f = p.filterText;
  lines.push(row(w, [[" FILTER  ", "faint"], [f || "everything"], [` · ${plural(p.pool.length, "song")}`, "faint"]]));
  lines.push(blank(w));

  // The last row stays empty: breathing room, and the filter prompt draws there.
  if (t) lines.push(...rolling(p, t.id, w, h - lines.length - 1));
  while (lines.length < h) lines.push(blank(w));
  return lines.slice(0, h);
}

// Played (oldest at the top) → the current song → up next. The current row
// sits at a fixed height so the list doesn't jump as history fills up.
function rolling(p: Player, curId: string, w: number, rows: number): string[] {
  if (rows < 3) return [];
  const nameW = Math.min(36, Math.floor((w - 14) * 0.55));
  // Each row reads as one band: name and tags share a level. Played: faint. Now: white. Next: body.
  // Labels sit flush left, like every other column.
  const line = (label: string, labelSt: Style, mark: Span, id: string | undefined, nameSt: Style, tagSt: Style, text?: string) => {
    const n = id ? p.track(id) : undefined;
    const left: Span[] = [[` ${pad(label, 9)} `, labelSt], mark, [" "]];
    if (!n) return row(w, [...left, [text ?? "", "faint"]]);
    return row(w, [...left, ...nameCell(n.name, p.isFav(n.id), nameW, nameSt), ["  "], [folderOf(n), tagSt]]);
  };

  const above = Math.min(6, Math.floor((rows - 1) / 2)); // tall terminals give the extra rows to up next
  const below = rows - 1 - above;
  const hist = p.history.at(-1) === curId ? p.history.slice(0, -1) : p.history;
  const played = hist.slice(-above);
  const next = p.queue.upcoming(below);

  const out: string[] = Array.from({ length: above - Math.max(1, played.length) }, () => blank(w));
  if (!played.length) out.push(line("↑ PLAYED", "faint", [" "], undefined, "faint", "faint", "— nothing yet"));
  played.forEach((id, i) => out.push(line(i === 0 ? "↑ PLAYED" : "", "faint", [" "], id, "faint", "faint")));
  out.push(line("NOW", "label", ["▶", "label"], curId, "strong", "bright"));
  if (!next.length) out.push(line("↓ NEXT", "faint", [" "], undefined, "faint", "faint", "— end of queue"));
  next.forEach((id, i) => {
    const mark = p.mark(id);
    out.push(line(i === next.length - 1 ? "↓ NEXT" : "", "faint", [MARK[mark], "faint"], id, "none", "none"));
  });
  return out;
}
