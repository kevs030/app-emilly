/** Huella corta y estable de un texto (FNV-1a de 32 bits, en base 36). Identifica cada texto inglés
 *  del contenido en los archivos de traducción `src/content/i18n/<idioma>.json`. */
export function contentKey(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(36);
}
