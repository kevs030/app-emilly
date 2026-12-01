import { supabase } from "./supabase";
import { safeHttps, type News } from "./news";

/** Novedades publicadas, la más reciente primero. null si no se pudieron cargar. */
export async function loadNews(limit = 30): Promise<News[] | null> {
  const { data, error } = await supabase
    .from("news")
    .select("id, title, body, source_name, source_url, video_url, translations, published_at")
    .eq("published", true)
    .order("published_at", { ascending: false })
    .limit(limit);
  if (error || !data) return null;
  return (data as News[]).filter((n) => safeHttps(n.source_url) && n.published_at).map((n) => ({ ...n, video_url: safeHttps(n.video_url) ? n.video_url : null }));
}
