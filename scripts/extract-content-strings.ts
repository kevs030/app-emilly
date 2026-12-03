/* Lista los textos (versión inglesa) de guías, ayudas y documentos que necesitan traducción.
 * Uso: npx tsx scripts/extract-content-strings.ts [lang]  → con lang, solo los que faltan en ese idioma. */
import { readFileSync, existsSync } from "node:fs";
import { guides } from "../src/content/guides";
import { bonuses } from "../src/content/bonuses";
import { documents } from "../src/content/documents";
import { contentKey } from "../src/lib/contentKey";

const out = new Set<string>();
const walk = (v: unknown): void => {
  if (Array.isArray(v)) return v.forEach(walk);
  if (v && typeof v === "object") {
    const o = v as Record<string, unknown>;
    if (typeof o.es === "string" && typeof o.en === "string") { out.add(o.en); return; }
    Object.values(o).forEach(walk);
  }
};
walk([guides, bonuses, documents]);
const lang = process.argv[2];
let list = [...out];
if (lang) {
  const f = `src/content/i18n/${lang}.json`;
  const have: Record<string, string> = existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : {};
  list = list.filter((s) => !have[contentKey(s)]);
}
process.stdout.write(JSON.stringify(list, null, 1));
