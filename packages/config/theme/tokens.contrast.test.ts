import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

interface RGBA {
  r: number;
  g: number;
  b: number;
  a: number;
}

function hslToRgb(h: number, s: number, l: number): [number, number, number] {
  const sNorm = s / 100;
  const lNorm = l / 100;
  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = lNorm - c / 2;

  let rPrime = 0;
  let gPrime = 0;
  let bPrime = 0;

  if (h < 60) {
    [rPrime, gPrime, bPrime] = [c, x, 0];
  } else if (h < 120) {
    [rPrime, gPrime, bPrime] = [x, c, 0];
  } else if (h < 180) {
    [rPrime, gPrime, bPrime] = [0, c, x];
  } else if (h < 240) {
    [rPrime, gPrime, bPrime] = [0, x, c];
  } else if (h < 300) {
    [rPrime, gPrime, bPrime] = [x, 0, c];
  } else {
    [rPrime, gPrime, bPrime] = [c, 0, x];
  }

  return [Math.round((rPrime + m) * 255), Math.round((gPrime + m) * 255), Math.round((bPrime + m) * 255)];
}

function parseColor(raw: string): RGBA {
  const color = raw.trim().toLowerCase();

  if (color === "white") return { r: 255, g: 255, b: 255, a: 1 };
  if (color === "black") return { r: 0, g: 0, b: 0, a: 1 };

  const hex3 = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(color);
  if (hex3) {
    return {
      r: parseInt(hex3[1] + hex3[1], 16),
      g: parseInt(hex3[2] + hex3[2], 16),
      b: parseInt(hex3[3] + hex3[3], 16),
      a: 1,
    };
  }

  const hex6 = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/.exec(color);
  if (hex6) {
    return {
      r: parseInt(hex6[1], 16),
      g: parseInt(hex6[2], 16),
      b: parseInt(hex6[3], 16),
      a: 1,
    };
  }

  const rgbMatch = /^rgba?\(\s*([\d.]+)\s*,\s*([\d.]+)\s*,\s*([\d.]+)(?:\s*,\s*([\d.]+))?\s*\)$/.exec(color);
  if (rgbMatch) {
    return {
      r: Number(rgbMatch[1]),
      g: Number(rgbMatch[2]),
      b: Number(rgbMatch[3]),
      a: rgbMatch[4] !== undefined ? Number(rgbMatch[4]) : 1,
    };
  }

  const hslMatch = /^hsla?\(\s*([\d.]+)\s*,\s*([\d.]+)%\s*,\s*([\d.]+)%(?:\s*,\s*([\d.]+))?\s*\)$/.exec(
    color
  );
  if (hslMatch) {
    const [r, g, b] = hslToRgb(Number(hslMatch[1]) % 360, Number(hslMatch[2]), Number(hslMatch[3]));
    return {
      r,
      g,
      b,
      a: hslMatch[4] !== undefined ? Number(hslMatch[4]) : 1,
    };
  }

  throw new Error(`Unsupported color format: ${raw}`);
}

function compositeOver(fg: RGBA, bg: RGBA): RGBA {
  if (fg.a >= 1) return fg;
  return {
    r: fg.r * fg.a + bg.r * (1 - fg.a),
    g: fg.g * fg.a + bg.g * (1 - fg.a),
    b: fg.b * fg.a + bg.b * (1 - fg.a),
    a: 1,
  };
}

function relativeLuminance(rgb: RGBA): number {
  const [rs, gs, bs] = [rgb.r, rgb.g, rgb.b].map((c) => {
    const srgb = c / 255;
    return srgb <= 0.03928 ? srgb / 12.92 : ((srgb + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * rs + 0.7152 * gs + 0.0722 * bs;
}

function contrastRatio(fgRaw: string, bgRaw: string): number {
  const bg = parseColor(bgRaw);
  const fg = compositeOver(parseColor(fgRaw), bg);
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function parseTokenBlock(css: string, selectorRegex: RegExp): Record<string, string> {
  const match = selectorRegex.exec(css);
  if (!match) {
    throw new Error(`Could not find CSS block matching ${selectorRegex}`);
  }
  const block = match[1];
  const tokens: Record<string, string> = {};
  const propRegex = /(--[\w-]+)\s*:\s*([^;]+);/g;
  let propMatch: RegExpExecArray | null = propRegex.exec(block);
  while (propMatch !== null) {
    tokens[propMatch[1]] = propMatch[2].trim();
    propMatch = propRegex.exec(block);
  }
  return tokens;
}

const tokensCss = readFileSync(resolve(__dirname, "./tokens.css"), "utf8");
const lightTokens = parseTokenBlock(tokensCss, /:root,\s*\n:host\s*\{([\s\S]*?)\n\}/);
const darkTokens = parseTokenBlock(tokensCss, /\.dark\s*\{([\s\S]*?)\n\}/);

const NORMAL_TEXT_AA = 4.5;
const NON_TEXT_UI_AA = 3.0;

describe("Theme tokens WCAG 2.1 AA contrast", () => {
  for (const [modeName, tokens] of [
    ["light", lightTokens],
    ["dark", darkTokens],
  ] as const) {
    describe(`${modeName} theme`, () => {
      const normalTextPairs: Array<[string, string]> = [
        ["--cal-text-emphasis", "--cal-bg"],
        ["--cal-text", "--cal-bg"],
        ["--cal-text-subtle", "--cal-bg"],
        ["--cal-text-muted", "--cal-bg"],
        ["--cal-text-emphasis", "--cal-bg-muted"],
        ["--cal-text", "--cal-bg-muted"],
        ["--cal-text-subtle", "--cal-bg-muted"],
        ["--cal-text-emphasis", "--cal-bg-subtle"],
        ["--cal-text", "--cal-bg-subtle"],
        ["--cal-text-inverted", "--cal-bg-inverted"],
        ["--cal-brand-text", "--cal-brand"],
        ["--cal-brand-text", "--cal-brand-emphasis"],
        ["--cal-text-semantic-info", "--cal-bg"],
        ["--cal-text-semantic-info", "--cal-bg-semantic-info-subtle"],
        ["--cal-text-semantic-success", "--cal-bg"],
        ["--cal-text-semantic-success", "--cal-bg-semantic-success-subtle"],
        ["--cal-text-semantic-attention", "--cal-bg"],
        ["--cal-text-semantic-attention", "--cal-bg-semantic-attention-subtle"],
        ["--cal-text-semantic-error", "--cal-bg"],
        ["--cal-text-semantic-error", "--cal-bg-semantic-error-subtle"],
        ["--cal-text-info", "--cal-bg-info"],
        ["--cal-text-success", "--cal-bg-success"],
        ["--cal-text-attention", "--cal-bg-attention"],
        ["--cal-text-error", "--cal-bg-error"],
      ];

      for (const [fgToken, bgToken] of normalTextPairs) {
        it(`${fgToken} on ${bgToken} meets WCAG AA normal text (>= 4.5:1)`, () => {
          const ratio = contrastRatio(tokens[fgToken], tokens[bgToken]);
          expect(
            ratio,
            `${modeName}: ${fgToken} (${tokens[fgToken]}) on ${bgToken} (${tokens[bgToken]}) has ratio ${ratio.toFixed(2)}:1`
          ).toBeGreaterThanOrEqual(NORMAL_TEXT_AA);
        });
      }

      const nonTextUiPairs: Array<[string, string]> = [
        ["--cal-bg-semantic-info-emphasis", "--cal-bg"],
        ["--cal-bg-semantic-success-emphasis", "--cal-bg"],
        ["--cal-bg-semantic-attention-emphasis", "--cal-bg"],
        ["--cal-bg-semantic-error-emphasis", "--cal-bg"],
        ["--cal-border-emphasis", "--cal-bg"],
      ];

      for (const [fgToken, bgToken] of nonTextUiPairs) {
        it(`${fgToken} on ${bgToken} meets WCAG AA non-text UI (>= 3.0:1)`, () => {
          const ratio = contrastRatio(tokens[fgToken], tokens[bgToken]);
          expect(
            ratio,
            `${modeName}: ${fgToken} (${tokens[fgToken]}) on ${bgToken} (${tokens[bgToken]}) has ratio ${ratio.toFixed(2)}:1`
          ).toBeGreaterThanOrEqual(NON_TEXT_UI_AA);
        });
      }
    });
  }
});
