// Monochrome grey levels with hard steps (D19, D22): each is a 64th fraction of
// the way from the #101010 background to white.
//   strong  64/64 bold  what matters most: the playing name and tags, PLAYING/PAUSED
//   bright  64/64       the rest of the now row, enabled toggles, progress
//   label   32/64 bold  NOW and ▶ on the now row, help keys, top-level folders
//   none    32/64       body: up next (name and tags alike), values, the time,
//                       hearts, the play-state icon, disabled toggles
//   brand   16/64 bold  the profile label, top left
//   faint   16/64       played (name and tags alike), the playing song's tags at
//                       the top, cache marks, indicators (FILTER, ↑ PLAYED, ↓ NEXT,
//                       5 / 12, ? KEYS), empty progress
//   ghost    8/64       experimental: the header and footer rules
// The same levels are --hi/--fg/--dim in web/src/style.css and Term.hi/fg/dim
// in ios/Hum/UI/Terminal/Terminal.swift.
const level = (n: number) => Math.round(16 + ((255 - 16) * n) / 64);
const grey = (n: number) => `38;2;${level(n)};${level(n)};${level(n)}`;
const HI = grey(64);
const FG = grey(32);
const FAINT = grey(16);
const GHOST = grey(8);
const code = (n: number | string) => `\x1b[${n}m`;

export const RESET = code(0);
export const style = {
  strong: code(`1;${HI}`),
  bright: code(HI),
  label: code(`1;${FG}`),
  none: code(FG),
  brand: code(`1;${FAINT}`),
  faint: code(FAINT),
  ghost: code(GHOST),
  inverse: code(7),
};
export type Style = keyof typeof style;
