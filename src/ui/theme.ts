// Terminal default colors plus one hard-set accent: white (truecolor), ALTERED's monochrome palette, same as the web and iOS apps.
const ACCENT = "38;2;255;255;255";
const code = (n: number | string) => `\x1b[${n}m`;

export const RESET = code(0);
export const style = {
  accent: code(ACCENT),
  bold: code(1),
  dim: code(2),
  inverse: code(7),
  accentBold: code(`1;${ACCENT}`),
  none: "",
};
export type Style = keyof typeof style;
