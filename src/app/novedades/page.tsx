import type { Metadata } from "next";
import Link from "next/link";
import { getLang } from "@/lib/lang";
import { newsIn, publishedNews } from "@/lib/news";

// Se vuelve a generar como mucho cada 10 minutos (y al publicar desde /admin).
export const revalidate = 600;

const T = {
  es: { title: "Novedades", intro: "Cambios y avisos importantes para personas extranjeras en Italia. Cada novedad lleva su fuente oficial.", source: "Fuente oficial", video: "Ver el vídeo", empty: "Todavía no hay novedades. Cuando haya un cambio importante, aparecerá aquí.", note: "Resumen orientativo. Lee siempre la fuente oficial o consulta un Patronato antes de decidir.", app: "Recibe las novedades en la app gratuita A Posto", dl: "Descargar la app" },
  en: { title: "News", intro: "Important changes and notices for foreigners in Italy. Each item links to its official source.", source: "Official source", video: "Watch the video", empty: "No news yet. When there is an important change, it will appear here.", note: "Summary for guidance only. Always read the official source or ask a Patronato before deciding.", app: "Get the news in the free A Posto app", dl: "Download the app" },
  it: { title: "Novità", intro: "Cambiamenti e avvisi importanti per le persone straniere in Italia. Ogni novità ha la sua fonte ufficiale.", source: "Fonte ufficiale", video: "Guarda il video", empty: "Ancora nessuna novità. Quando ci sarà un cambiamento importante, apparirà qui.", note: "Sintesi orientativa. Leggi sempre la fonte ufficiale o chiedi a un Patronato prima di decidere.", app: "Ricevi le novità nell'app gratuita A Posto", dl: "Scarica l'app" },
} as const;

export const metadata: Metadata = {
  title: "Novedades para extranjeros en Italia",
  description: "Decreto Flussi, permisos, ayudas y plazos: novedades útiles para personas extranjeras en Italia, siempre con la fuente oficial.",
  alternates: { canonical: "/novedades" },
};

export default async function NovedadesPage() {
  const lang = await getLang();
  const t = T[lang as keyof typeof T] ?? T.es;
  const items = await publishedNews();
  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <header className="space-y-2">
        <h1 className="text-3xl font-bold tracking-tight">{t.title}</h1>
        <p className="text-muted">{t.intro}</p>
      </header>
      {items.length === 0 && <p className="card" data-testid="web-news-empty">{t.empty}</p>}
      {items.map((n) => {
        const x = newsIn(n, lang);
        return (
          <article key={n.id} id={`n${n.id}`} className="card space-y-2" data-testid="web-news-item">
            <p className="text-sm text-muted">
              <time dateTime={n.published_at}>{new Date(n.published_at).toLocaleDateString(lang, { day: "numeric", month: "long", year: "numeric" })}</time>
            </p>
            <h2 className="text-xl font-semibold" lang={x.lang}>
              {x.title}
            </h2>
            <p className="whitespace-pre-line" lang={x.lang}>
              {x.body}
            </p>
            <p className="flex flex-wrap gap-x-4 text-sm">
              <a href={n.source_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
                {t.source}: {n.source_name}
              </a>
              {n.video_url && (
                <a href={n.video_url} target="_blank" rel="noopener noreferrer" className="font-semibold text-brand underline">
                  {t.video}
                </a>
              )}
            </p>
          </article>
        );
      })}
      {items.length > 0 && <p className="text-sm text-muted">{t.note}</p>}
      <div className="card flex flex-col items-start gap-3 sm:flex-row sm:items-center">
        <p className="flex-1 font-semibold">{t.app}</p>
        <Link href="/descargar" className="btn !w-auto">
          {t.dl}
        </Link>
      </div>
    </div>
  );
}
