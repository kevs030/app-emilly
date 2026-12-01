import { ExternalLink, Newspaper, PlayCircle, RefreshCw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { NW } from "~/content/modules/news";
import { markNewsSeen, newsText, type News as Item } from "~/lib/news";
import { loadNews } from "~/lib/newsApi";
import { Screen } from "~/ui/kit";
import { useT9 } from "~/ui/modules/ModuleBlocks";

/** «Novedades»: noticias con fuente oficial que el administrador aprueba en /admin. Sin cuenta. */
export function News() {
  const { x, lang } = useT9();
  const [items, setItems] = useState<Item[] | null | undefined>(undefined);
  const load = useCallback(() => {
    setItems(undefined);
    let alive = true;
    void loadNews().then((r) => {
      if (!alive) return;
      setItems(r);
      if (r?.[0]) markNewsSeen(r[0].id);
    });
    return () => {
      alive = false;
    };
  }, []);
  useEffect(load, [load]);

  return (
    <Screen title={x(NW.title)} back>
      <div className="space-y-4">
        <p className="flex items-start gap-3 text-[15px]">
          <Newspaper size={22} className="mt-0.5 shrink-0 text-terracotta" aria-hidden /> {x(NW.intro)}
        </p>
        {items === undefined && <p className="hint" role="status">…</p>}
        {items === null && (
          <div className="alert alert-error space-y-2" role="alert" data-testid="news-error">
            <p>{x(NW.loadError)}</p>
            <button type="button" className="btn btn-secondary" onClick={load}>
              <RefreshCw size={16} aria-hidden /> ↻
            </button>
          </div>
        )}
        {items?.length === 0 && <p className="alert alert-info" data-testid="news-empty">{x(NW.empty)}</p>}
        {items?.map((n) => {
          const t = newsText(n, lang);
          return (
            <article key={n.id} className="card space-y-2" data-testid="news-item">
              <p className="text-[13px] text-ink-soft">{new Date(n.published_at).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" })}</p>
              <h2 className="text-[18px] font-bold leading-snug" lang={t.translated ? lang : "es"}>
                {t.title}
              </h2>
              <p className="whitespace-pre-line text-[15px]" lang={t.translated ? lang : "es"}>
                {t.body}
              </p>
              {!t.translated && <p className="hint">{x(NW.onlyEs)}</p>}
              <div className="flex flex-wrap gap-x-4">
                <a href={n.source_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-terracotta-deep" data-testid="news-source">
                  {x(NW.source)}: {n.source_name} <ExternalLink size={14} aria-hidden />
                </a>
                {n.video_url && (
                  <a href={n.video_url} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center gap-1 font-semibold text-terracotta-deep" data-testid="news-video">
                    <PlayCircle size={16} aria-hidden /> {x(NW.watch)}
                  </a>
                )}
              </div>
            </article>
          );
        })}
        {items && items.length > 0 && <p className="hint">{x(NW.disclaimer)}</p>}
      </div>
    </Screen>
  );
}
