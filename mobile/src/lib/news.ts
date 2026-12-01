import type { UiLang } from "./strings";

/** Novedad publicada (tabla `news`, supabase/migrations/0011_novedades.sql). */
export type News = {
  id: number;
  title: string;
  body: string;
  source_name: string;
  source_url: string;
  video_url: string | null;
  translations: Partial<Record<UiLang, { title?: string; body?: string }>> | null;
  published_at: string;
};

/** Título y texto en el idioma de la persona, si hay traducción; si no, el original (español). */
export function newsText(n: News, lang: UiLang): { title: string; body: string; translated: boolean } {
  const t = lang === "es" ? null : n.translations?.[lang];
  if (t?.title?.trim() && t?.body?.trim()) return { title: t.title.trim(), body: t.body.trim(), translated: true };
  return { title: n.title, body: n.body, translated: lang === "es" };
}

const SEEN_KEY = "aposto:news:seen";
/** Última novedad vista en este teléfono (id). */
export function lastSeenNews(): number {
  try {
    const v = Number(localStorage.getItem(SEEN_KEY));
    return Number.isFinite(v) && v > 0 ? v : 0;
  } catch {
    return 0;
  }
}
export function markNewsSeen(id: number) {
  try {
    if (id > lastSeenNews()) localStorage.setItem(SEEN_KEY, String(id));
  } catch {
    /* sin almacenamiento */
  }
}

/** La novedad que merece tarjeta en el inicio: la más reciente, sin ver y de los últimos 14 días. */
export function homeNews(list: News[], seen: number, now = Date.now()): News | null {
  const n = list[0];
  if (!n || n.id <= seen) return null;
  return now - Date.parse(n.published_at) <= 14 * 86_400_000 ? n : null;
}

export const safeHttps = (u: string | null | undefined): u is string => typeof u === "string" && /^https:\/\/[^\s]+$/.test(u);
