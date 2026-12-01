import { createClient } from "@supabase/supabase-js";
import { SUPABASE_PUBLIC_KEY, SUPABASE_URL } from "@/lib/supabase/config";

/** Novedad publicada (tabla `news`). Solo se leen las publicadas: lo garantiza RLS. */
export type NewsItem = {
  id: number;
  title: string;
  body: string;
  source_name: string;
  source_url: string;
  video_url: string | null;
  translations: Record<string, { title?: string; body?: string }> | null;
  published_at: string;
};

const https = (u: string | null | undefined): u is string => typeof u === "string" && /^https:\/\/\S+$/.test(u);

export async function publishedNews(limit = 30): Promise<NewsItem[]> {
  try {
    const db = createClient(SUPABASE_URL, SUPABASE_PUBLIC_KEY, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data, error } = await db.from("news").select("id, title, body, source_name, source_url, video_url, translations, published_at").eq("published", true).order("published_at", { ascending: false }).limit(limit);
    if (error || !data) return [];
    return (data as NewsItem[]).filter((n) => https(n.source_url) && n.published_at).map((n) => ({ ...n, video_url: https(n.video_url) ? n.video_url : null }));
  } catch {
    return [];
  }
}

export function newsIn(n: NewsItem, lang: string): { title: string; body: string; lang: string } {
  const t = lang === "es" ? null : n.translations?.[lang];
  return t?.title?.trim() && t?.body?.trim() ? { title: t.title.trim(), body: t.body.trim(), lang } : { title: n.title, body: n.body, lang: "es" };
}
