import { describe, expect, it } from "vitest";
import { getSubjectColorPalette } from "./subject-colors";

function luminance(hex: string) {
  const channels = hex.match(/[a-f\d]{2}/gi)!.map((channel) => Number.parseInt(channel, 16) / 255);
  const linear = channels.map((channel) => channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4);
  return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}

function contrast(first: string, second: string) {
  const values = [luminance(first), luminance(second)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}

describe("getSubjectColorPalette", () => {
  it("normalizes RGB colors and derives distinct shades", () => {
    const palette = getSubjectColorPalette("rgb(92, 83, 229)");

    expect(palette?.color).toBe("#5c53e5");
    expect(palette?.light).not.toBe(palette?.color);
    expect(palette?.dark).not.toBe(palette?.color);
  });

  it("composites translucent RGB colors against the dark interface surface", () => {
    expect(getSubjectColorPalette("rgba(92, 83, 229, 50%)")?.color).toBe("#39378a");
    expect(getSubjectColorPalette("rgb(100% 0% 50%)")?.color).toBe("#ff0080");
  });

  it("chooses foreground colors with WCAG AA contrast on the subject color", () => {
    for (const value of ["#fff", "#000", "rgb(92, 83, 229)", "rgba(255, 170, 15, 0.7)"]) {
      const palette = getSubjectColorPalette(value);
      expect(palette).not.toBeNull();
      expect(contrast(palette!.onColor, palette!.color)).toBeGreaterThanOrEqual(4.5);
      expect(contrast(palette!.light, "#151a2e")).toBeGreaterThanOrEqual(3);
    }
  });

  it("rejects malformed or unsupported color values", () => {
    expect(getSubjectColorPalette("rgb(20, invalid, 30)")).toBeNull();
    expect(getSubjectColorPalette("not-a-color")).toBeNull();
    expect(getSubjectColorPalette(null)).toBeNull();
  });
});
