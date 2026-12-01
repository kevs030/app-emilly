/**
 * Recorta el historial que manda la app (auditoría F-03): como máximo los últimos MAX_TURNS mensajes
 * y MAX_CHARS caracteres en total, empezando siempre por un mensaje de la persona. Así cada crédito
 * tiene un coste acotado aunque alguien envíe conversaciones enormes.
 */
const MAX_TURNS = 10;
const MAX_CHARS = 12_000;
export function trimHistory<T extends { role: "user" | "assistant"; content: string }>(all: T[]): T[] {
  const out: T[] = [];
  let chars = 0;
  for (let i = all.length - 1; i >= 0 && out.length < MAX_TURNS; i--) {
    const m = all[i];
    if (out.length > 0 && chars + m.content.length > MAX_CHARS) break;
    out.unshift(m);
    chars += m.content.length;
  }
  while (out.length > 1 && out[0].role !== "user") out.shift();
  return out;
}
