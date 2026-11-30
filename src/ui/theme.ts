// Monochrome, three text levels with hard steps between them (D19, D21):
// foreground at 64/64, 40/64 and 16/64 of the way from the #101010 background
// to white. Fewer, wider steps than ALTERED's four, for brutal contrast.
//   strong  64/64 bold  what matters most: NOW row, title, PLAYING/PAUSED
//   bright  64/64       the rest of the now row, enabled toggles, progress
//   label   40/64 bold  the profile label, help keys, top-level folders
//   none    40/64       body: up next (name and tags alike), the playing
//                       song's tags at the top, values, the time
//   faint   16/64       played (name and tags alike), disabled toggles,
//                       indicators (FILTER, ↑ PLAYED, ↓ NEXT, 5 / 12, ? KEYS), rules
// The same levels are --hi/--fg/--dim in web/src/style.css and Term.hi/fg/dim
// in ios/Hum/UI/Terminal/Terminal.swift.
const level = (n: number) => Math.round(16 + ((255 - 16) * n) / 64);
const grey = (n: number) => `38;2;${level(n)};${level(n)};${level(n)}`;
const HI = grey(64);
const FG = grey(40);
const FAINT = grey(16);
const code = (n: number | string) => `\x1b[${n}m`;

export const RESET = code(0);
export const style = {
  strong: code(`1;${HI}`),
  bright: code(HI),
  label: code(`1;${FG}`),
  none: code(FG),
  faint: code(FAINT),
  inverse: code(7),
};
export type Style = keyof typeof style;
