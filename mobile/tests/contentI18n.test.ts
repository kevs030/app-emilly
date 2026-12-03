import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { bonuses } from "@/content/bonuses";
import { documents } from "@/content/documents";
import { guides } from "@/content/guides";
import { contentKey } from "@/lib/contentKey";
import { search } from "../src/lib/search";

/** Todos los textos ingleses del contenido verificado (guías, ayudas, documentos). */
function englishTexts(): string[] {
  const out = new Set<string>();
  const walk = (v: unknown): void => {
    if (Array.isArray(v)) return v.forEach(walk);
    if (v && typeof v === "object") {
      const o = v as Record<string, unknown>;
      if (typeof o.es === "string" && typeof o.en === "string") return void out.add(o.en);
      Object.values(o).forEach(walk);
    }
  };
  walk([guides, bonuses, documents]);
  return [...out];
}
const dict = (l: string): Record<string, string> => JSON.parse(readFileSync(new URL(`../../src/content/i18n/${l}.json`, import.meta.url), "utf8"));
const LANGS = ["fr", "ro", "sq", "uk", "ar", "bn"];

describe("traducciones del contenido (fr, ro, sq, uk, ar, bn)", () => {
  const texts = englishTexts();
  for (const l of LANGS) {
    it(`${l}: están todos los textos (si cambias una guía, ejecuta scripts/extract-content-strings.ts ${l})`, () => {
      const d = dict(l);
      const missing = texts.filter((t) => !d[contentKey(t)]);
      expect(missing).toEqual([]);
    });
    it(`${l}: cada cifra del original (importes, fechas, artículos) está en la traducción`, () => {
      const d = dict(l);
      const num = /\d+(?:[.,]\d+)*/g;
      const norm = (s: string) => s.replace(/[.,]/g, "");
      const bad: string[] = [];
      for (const en of texts) {
        const tr = (d[contentKey(en)] ?? "").replace(/(?<=\d)[\s  ](?=\d{3}\b)/g, "");
        const have = new Set((tr.match(num) ?? []).map(norm));
        for (const n of en.match(num) ?? []) if (n !== "1" && !have.has(norm(n))) bad.push(`${n} → ${tr.slice(0, 60)}`);
      }
      expect(bad).toEqual([]);
    });
  }
  it("el buscador encuentra las guías en árabe y en ucraniano", () => {
    expect(search("الضريبي", "en", 20, { lang: "ar", dict: dict("ar") }).some((r) => r.id === "codice-fiscale")).toBe(true);
    expect(search("податковий код", "en", 20, { lang: "uk", dict: dict("uk") }).some((r) => r.id === "codice-fiscale")).toBe(true);
    // y sigue encontrando por el nombre italiano
    expect(search("codice fiscale", "en", 20, { lang: "ar", dict: dict("ar") }).some((r) => r.id === "codice-fiscale")).toBe(true);
  });
});
