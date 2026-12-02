type RGB = { red: number; green: number; blue: number };

export type SubjectColorPalette = {
  color: string;
  light: string;
  dark: string;
  soft: string;
  border: string;
  glow: string;
  onColor: string;
};

const darkSurface: RGB = { red: 21, green: 26, blue: 46 };
const foregroundDark = "#090c16";
const foregroundLight = "#f8f9ff";

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function parseChannel(value: string) {
  const isPercent = value.endsWith("%");
  const numeric = Number(isPercent ? value.slice(0, -1) : value);
  if (!Number.isFinite(numeric)) return null;
  return Math.round(clamp(isPercent ? numeric * 255 / 100 : numeric, 0, 255));
}

function parseAlpha(value: string) {
  const isPercent = value.endsWith("%");
  const numeric = Number(isPercent ? value.slice(0, -1) : value);
  if (!Number.isFinite(numeric)) return null;
  return clamp(isPercent ? numeric / 100 : numeric, 0, 1);
}

function parseColor(value: unknown): { color: RGB; alpha: number } | null {
  if (typeof value !== "string") return null;
  const input = value.trim();
  const hex = input.match(/^#([0-9a-f]{3,8})$/i);

  if (hex) {
    let digits = hex[1];
    if (digits.length === 3 || digits.length === 4) {
      digits = [...digits].map((digit) => `${digit}${digit}`).join("");
    }
    if (digits.length !== 6 && digits.length !== 8) return null;
    const color = {
      red: Number.parseInt(digits.slice(0, 2), 16),
      green: Number.parseInt(digits.slice(2, 4), 16),
      blue: Number.parseInt(digits.slice(4, 6), 16),
    };
    const alpha = digits.length === 8 ? Number.parseInt(digits.slice(6, 8), 16) / 255 : 1;
    return { color, alpha };
  }

  const functionMatch = input.match(/^rgba?\((.*)\)$/i);
  if (!functionMatch) return null;
  const channels = functionMatch[1].replace(/\s*\/\s*/, " ").replace(/,/g, " ").trim().split(/\s+/);
  if (channels.length !== 3 && channels.length !== 4) return null;
  const [red, green, blue] = channels.slice(0, 3).map(parseChannel);
  const alpha = channels.length === 4 ? parseAlpha(channels[3]) : 1;
  if (red === null || green === null || blue === null || alpha === null) return null;
  return { color: { red, green, blue }, alpha };
}

function toHex({ red, green, blue }: RGB) {
  return `#${[red, green, blue].map((channel) => Math.round(channel).toString(16).padStart(2, "0")).join("")}`;
}

function toRgba({ red, green, blue }: RGB, alpha: number) {
  return `rgba(${red}, ${green}, ${blue}, ${alpha})`;
}

function composite(color: RGB, alpha: number, background: RGB): RGB {
  return {
    red: Math.round(color.red * alpha + background.red * (1 - alpha)),
    green: Math.round(color.green * alpha + background.green * (1 - alpha)),
    blue: Math.round(color.blue * alpha + background.blue * (1 - alpha)),
  };
}

function mix(color: RGB, target: RGB, amount: number): RGB {
  return {
    red: Math.round(color.red + (target.red - color.red) * amount),
    green: Math.round(color.green + (target.green - color.green) * amount),
    blue: Math.round(color.blue + (target.blue - color.blue) * amount),
  };
}

function luminance(color: RGB) {
  const channels = [color.red, color.green, color.blue].map((channel) => {
    const normalized = channel / 255;
    return normalized <= 0.04045 ? normalized / 12.92 : ((normalized + 0.055) / 1.055) ** 2.4;
  });
  return channels[0] * 0.2126 + channels[1] * 0.7152 + channels[2] * 0.0722;
}

function contrastRatio(first: RGB, second: RGB) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

export function getSubjectColorPalette(value: unknown): SubjectColorPalette | null {
  const parsed = parseColor(value);
  if (!parsed) return null;

  const color = composite(parsed.color, parsed.alpha, darkSurface);
  const lightForeground: RGB = { red: 248, green: 249, blue: 255 };
  const darkForeground: RGB = { red: 9, green: 12, blue: 22 };
  const onColor = contrastRatio(color, lightForeground) >= contrastRatio(color, darkForeground)
    ? foregroundLight
    : foregroundDark;

  let lightAmount = 0.24;
  let light = mix(color, lightForeground, lightAmount);
  while (contrastRatio(light, darkSurface) < 3 && lightAmount < 1) {
    lightAmount = Math.min(1, lightAmount + 0.08);
    light = mix(color, lightForeground, lightAmount);
  }

  return {
    color: toHex(color),
    light: toHex(light),
    dark: toHex(mix(color, { red: 0, green: 0, blue: 0 }, 0.32)),
    soft: toRgba(color, 0.14),
    border: toRgba(color, 0.55),
    glow: toRgba(color, 0.24),
    onColor,
  };
}
