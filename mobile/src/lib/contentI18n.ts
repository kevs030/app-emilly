import { contentKey } from "@/lib/contentKey";
import type { UiLang } from "./strings";

/**
 * Traducciones del contenido verificado (guías, ayudas, documentos) a los idiomas que no tienen
 * versión propia en `src/content` (fr, ar, ro, sq, uk, bn).
 *
 * Cada archivo `src/content/i18n/<idioma>.json` relaciona la huella del texto INGLÉS original
 * (`contentKey`) con su traducción.
 * Si el texto inglés cambia (por ejemplo, al actualizar un requisito), la traducción antigua deja de
 * coincidir y se muestra el texto nuevo en inglés/italiano: nunca una traducción desfasada.
 * Para ver qué falta: `npx tsx scripts/extract-content-strings.ts <idioma>`.
 */
export type ContentDict = Record<string, string>;

const files = import.meta.glob<ContentDict>("../../../src/content/i18n/*.json", { import: "default" });
const loaded = new Map<string, ContentDict>();

/** Carga (una vez) el diccionario de ese idioma. null si no existe. Se descarga solo al elegir ese idioma. */
export async function loadContentDict(lang: UiLang): Promise<ContentDict | null> {
  if (loaded.has(lang)) return loaded.get(lang)!;
  const load = files[`../../../src/content/i18n/${lang}.json`];
  if (!load) return null;
  try {
    const dict = await load();
    loaded.set(lang, dict);
    return dict;
  } catch {
    return null;
  }
}

const keys = new Map<string, string>();
/** Traducción de un texto inglés del contenido, o undefined si no la hay. */
export function lookup(dict: ContentDict | null | undefined, en: string): string | undefined {
  if (!dict) return undefined;
  let k = keys.get(en);
  if (k === undefined) keys.set(en, (k = contentKey(en)));
  return dict[k];
}
