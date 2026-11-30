// ALTERED's monochrome text tiers (D19, D20), as truecolor greys: foreground
// at 64/64, 48/64, 32/64 and 16/64 over the #101010 background. No colour.
//   strong  100% bold  what matters most: NOW, the playing name, PLAYING/PAUSED
//   bright  100%       highlights that aren't text: progress, cursor, heart
//   label   75% bold   headings that shouldn't shout (the profile label)
//   none    75%        body text: up-next names, enabled toggles, values
//   mid     50%        secondary: played names, disabled toggles, up-next tags
//   faint   25%        ultra-dim: played tags, rules, empty progress
// The same tiers are --hi/--fg/--mid/--dim in web/src/style.css and
// Term.hi/fg/mid/dim in ios/Hum/UI/Terminal/Terminal.swift.
const grey = (v: number) => `38;2;${v};${v};${v}`;
const HI = grey(255);
const FG = grey(195);
const MID = grey(136);
const FAINT = grey(76);
const code = (n: number | string) => `\x1b[${n}m`;

export const RESET = code(0);
export const style = {
  strong: code(`1;${HI}`),
  bright: code(HI),
  label: code(`1;${FG}`),
  none: code(FG),
  mid: code(MID),
  faint: code(FAINT),
  inverse: code(7),
};
export type Style = keyof typeof style;
