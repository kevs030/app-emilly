import { BriefcaseBusiness, Landmark, Newspaper, ArrowRight, Bell, BellRing, Calculator, CalendarDays, FolderLock, IdCard, ScanText, CircleCheckBig, Clock, HandCoins, MapPin, Scale, Search, Sparkles, Sprout } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, Navigate } from "react-router-dom";
import { getGuide, guides } from "@/content/guides";
import { useAuth } from "~/auth/AuthProvider";
import { useLang } from "~/lib/lang";
import { usePersonal, type Procedure } from "~/lib/personal";
import type { StringKey } from "~/lib/strings";
import { Alert, Field, Screen } from "~/ui/kit";
import { AddReminder, ReminderRow } from "~/ui/Reminders";
import { Landscape } from "~/ui/Illustration";
import { GuidePhoto } from "~/ui/GuidePhoto";
import { startDone } from "./Start";
import { tourSeen } from "./Tour";
import { SponsorBanner } from "~/ui/SponsorBanner";
import { AvatarCircle } from "~/ui/profile/AvatarPicker";
import { IosInstallHint } from "~/ui/IosInstallHint";
import { StatsConsent } from "~/ui/StatsConsent";
import { IntegrationGuide } from "~/ui/home/IntegrationGuide";
import { CommunityCard } from "~/ui/home/CommunityCard";
import { ConsulateCard, DailyQuote, WorkCard } from "~/ui/home/HomeCards";
import { HeartHandshake } from "lucide-react";
import { PS } from "~/content/modules/permitStatus";
import { SP } from "~/content/modules/support";
import { useT9 } from "~/ui/modules/ModuleBlocks";
import { JB } from "~/content/modules/jobs";
import { chosenCity, matchCity } from "~/lib/jobs";
import { countToday } from "~/lib/jobsApi";
import { NW } from "~/content/modules/news";
import { homeNews, lastSeenNews, newsText, type News as NewsItem } from "~/lib/news";
import { loadNews } from "~/lib/newsApi";
import { ShareApp } from "~/ui/ShareApp";

function ProgressBar({ percent, label }: { percent: number; label: string }) {
  return (
    <div className="progress" role="progressbar" aria-valuenow={percent} aria-valuemin={0} aria-valuemax={100} aria-label={label}>
      <span style={{ width: `${percent}%` }} />
    </div>
  );
}

function ProcedureCard({ p }: { p: Procedure }) {
  const { t, c } = useLang();
  const { progressOf } = usePersonal();
  const pr = progressOf(p);
  if (!pr) return null;
  return (
    <Link to={`/guides/${p.guide_slug}`} className="card block">
      <span className="flex items-start gap-3">
        <GuidePhoto slug={p.guide_slug} className="h-16 w-16 shrink-0 rounded-xl" />
        <span className="min-w-0 flex-1 font-semibold">{c(pr.guide.title)}</span>
        <ArrowRight size={20} className="rtl:rotate-180 mt-0.5 shrink-0 text-terracotta" aria-hidden />
      </span>
      <span className="mt-3 block">
        <ProgressBar percent={pr.percent} label={c(pr.guide.title)} />
      </span>
      <span className="mt-2 block text-[14px] text-ink-soft">
        {pr.stepsDone} {t("of")} {pr.stepsTotal} {t("stepsWord")} · {pr.docsDone} {t("of")} {pr.docsTotal} {t("docsWord")}
      </span>
    </Link>
  );
}

type Shortcut = { icon: typeof Search; label: StringKey; to: string };

/** «Nuevo: …»: la última novedad publicada que aún no has visto (últimos 14 días). */
function NewsCard() {
  const { x: x9, lang } = useT9();
  const [n, setN] = useState<NewsItem | null>(null);
  useEffect(() => {
    let alive = true;
    void loadNews(1).then((r) => alive && r && setN(homeNews(r, lastSeenNews())));
    return () => {
      alive = false;
    };
  }, []);
  if (!n) return null;
  return (
    <Link to="/news" className="card flex items-center gap-3 border-gold/60" data-testid="home-news">
      <span className="icon-tile shrink-0">
        <Newspaper size={22} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[12px] font-bold uppercase tracking-wider text-terracotta-deep">{x9(NW.isNew)}</span>
        <span className="block font-semibold">{newsText(n, lang).title}</span>
      </span>
      <ArrowRight size={20} className="shrink-0 text-terracotta rtl:rotate-180" aria-hidden />
    </Link>
  );
}

/** «12 nuevas ofertas hoy en Milano»: solo si hay ciudad y ofertas de hoy. */
function JobsTodayCard({ profileCity }: { profileCity?: string | null }) {
  const { x: x9 } = useT9();
  const city = chosenCity() ?? matchCity(profileCity);
  const [n, setN] = useState(0);
  useEffect(() => {
    if (!city) return;
    let alive = true;
    void countToday(city).then((c) => alive && setN(c));
    return () => {
      alive = false;
    };
  }, [city]);
  if (!city || n <= 0) return null;
  return (
    <Link to="/jobs" className="card flex items-center gap-3" data-testid="home-jobs">
      <span className="icon-tile shrink-0">
        <BriefcaseBusiness size={22} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-semibold">{x9(JB.homeCard).replace("{n}", String(n)).replace("{city}", city)}</span>
        <span className="block text-[14px] text-ink-soft">{x9(JB.homeCardSub)}</span>
      </span>
      <ArrowRight size={20} className="shrink-0 text-terracotta rtl:rotate-180" aria-hidden />
    </Link>
  );
}

/** Accesos del inicio. Cada uno abre una pantalla que existe y funciona. */
const SHORTCUTS: Shortcut[] = [
  { to: "/benefits", icon: HandCoins, label: "benefits" },
  { to: "/map", icon: MapPin, label: "offices" },
  { to: "/appointments", icon: CalendarDays, label: "appointments" },
  { to: "/documents", icon: FolderLock, label: "myDocuments" },
  { to: "/scan", icon: ScanText, label: "translator" },
  { to: "/file", icon: IdCard, label: "myFile" },
  { to: "/simulator", icon: Calculator, label: "simulator" },
  { to: "/jobs", icon: BriefcaseBusiness, label: "jobs" },
  { to: "/consulates", icon: Landmark, label: "myConsulate" },
];

export function Home() {
  const { x: x9 } = useT9();
  const { t, c, lang } = useLang();
  const { user, profile, saveProfile } = useAuth();
  const { available, loading, procedures, reminders, facts, activity, progressOf, setInterest } = usePersonal();
  const [name, setName] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(false);

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(false);
    const ok = await saveProfile({ display_name: name.trim() });
    setBusy(false);
    if (!ok) setError(true);
  }

  const active = procedures.filter((p) => p.status === "active");
  const finished = procedures.filter((p) => p.status === "done");
  const last = active[0]; // la lista viene ordenada por última actualización
  const lastProgress = last ? progressOf(last) : null;
  const pendingReminders = reminders.filter((r) => !r.done).slice(0, 5);
  const interests = facts.filter((f) => f.key === "interest").map((f) => f.value);
  const started = new Set(procedures.map((p) => p.guide_slug));
  const recommended = interests.filter((s) => !started.has(s) && getGuide(s)).slice(0, 3);
  const recent = activity.filter((a) => a.type !== "item_undone").slice(0, 5);

  // Primera vez con esta cuenta en este dispositivo: se abre la guía de uso.
  if (!tourSeen(user?.id)) return <Navigate to="/tour" replace />;

  return (
    <Screen>
      <div className="rise space-y-6">
        <header className="flex items-center gap-3 pt-2">
          <Link to="/profile" aria-label={t("tabProfile")} className="shrink-0 rounded-full">
            <AvatarCircle size={48} initial={profile?.display_name?.trim()[0]} />
          </Link>
          <h1 className="min-w-0 flex-1 text-[26px] font-bold leading-tight tracking-tight">{profile?.display_name ? `${t("hello")}, ${profile.display_name}` : t("helloNoName")}</h1>
          <Link to="/notifications" aria-label={t("notifications")} className="-me-2 flex h-12 w-12 shrink-0 items-center justify-center rounded-full text-terracotta-deep">
            <BellRing size={24} aria-hidden />
          </Link>
        </header>

        <IosInstallHint />
        <DailyQuote />
        <StatsConsent />

        {/* Muy visibles: el estado del permiso (lo que más angustia) y el apoyo emocional. */}
        <div className="grid gap-3 sm:grid-cols-2">
          <Link to="/permit-status" className="card flex items-center gap-3 border-terracotta/40" data-testid="home-permit">
            <span className="icon-tile shrink-0">
              <IdCard size={22} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{x9(PS.title)}</span>
              <span className="block text-[14px] text-ink-soft">{x9(PS.cardBody)}</span>
            </span>
            <ArrowRight size={20} className="shrink-0 text-terracotta rtl:rotate-180" aria-hidden />
          </Link>
          <Link to="/support" className="card flex items-center gap-3 !bg-sage-soft" data-testid="home-support">
            <span className="icon-tile shrink-0" style={{ background: "var(--white)" }}>
              <HeartHandshake size={22} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{x9(SP.cardTitle)}</span>
              <span className="block text-[14px] text-ink-soft">{x9(SP.cardBody)}</span>
            </span>
            <ArrowRight size={20} className="shrink-0 text-terracotta rtl:rotate-180" aria-hidden />
          </Link>
        </div>

        <NewsCard />
        <JobsTodayCard profileCity={profile?.city} />

        {/* Perfil gradual: solo pedimos el nombre, y solo si falta. */}
        {profile && !profile.display_name && (
          <form onSubmit={saveName} className="card space-y-3">
            <Field label={t("askName")} hint={t("askNameHint")} minLength={2} maxLength={40} required autoComplete="given-name" value={name} onChange={(e) => setName(e.target.value)} />
            {error && <Alert kind="error">{t("generic")}</Alert>}
            <button className="btn" disabled={busy || name.trim().length < 2}>
              {t("save")}
            </button>
          </form>
        )}

        {/* Cuestionario inicial pendiente: se ofrece, nunca se impone. */}
        {!startDone(user?.id) && (
          <Link to="/start" className="card flex items-center gap-3 border-gold/60 bg-gold-soft">
            <span className="icon-tile" style={{ background: "var(--white)" }}>
              <Scale size={22} aria-hidden />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold">{t("startCard")}</span>
              <span className="block text-[14px] text-ink-soft">{t("startCardHint")}</span>
            </span>
            <ArrowRight size={20} className="rtl:rotate-180 shrink-0 text-terracotta" aria-hidden />
          </Link>
        )}

        {/* Buscador y accesos: cada uno lleva a una pantalla que existe y funciona. */}
        <Link to="/search" className="input flex items-center gap-3 text-ink-soft" aria-label={t("searchPlaceholder")}>
          <Search size={20} className="shrink-0" aria-hidden /> <span className="min-w-0 flex-1 truncate">{t("searchPlaceholder")}</span>
        </Link>

        <nav aria-label={t("quickAccess")}>
          <ul className="grid grid-cols-3 gap-3">
            {SHORTCUTS.map((s) => {
              const inner = (
                <>
                  <span className="duo">
                    <s.icon size={34} strokeWidth={1.75} aria-hidden />
                  </span>
                  <span className="text-[13px] font-medium leading-tight">{t(s.label)}</span>
                </>
              );
              const cls = "card flex h-full min-h-24 flex-col items-center justify-center gap-2 px-2 py-3 text-center";
              return (
                <li key={s.label}>
                  <Link to={s.to} className={cls}>
                    {inner}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* Comunidad bien visible: respuestas a tus preguntas, últimas preguntas y «Sin respuesta: ayuda». */}
        <CommunityCard />

        {/* Trámites con foto: personas haciendo cada trámite. Se desliza de lado. */}
        <section aria-labelledby="popular-title">
          <h2 id="popular-title" className="mb-3 text-lg font-bold">
            {t("popularGuides")}
          </h2>
          <ul className="-mx-5 flex snap-x snap-mandatory gap-3 overflow-x-auto px-5 pb-2">
            {guides.map((g) => (
              <li key={g.slug} className="w-64 shrink-0 snap-start">
                <Link to={`/guides/${g.slug}`} className="card flex h-full flex-col overflow-hidden !p-0">
                  <GuidePhoto slug={g.slug} className="aspect-[16/9]" />
                  <span className="flex flex-1 items-start gap-2 p-3">
                    <span className="min-w-0 flex-1 text-[15px] font-semibold leading-snug">{c(g.title)}</span>
                    <ArrowRight size={18} className="rtl:rotate-180 mt-0.5 shrink-0 text-terracotta" aria-hidden />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <IntegrationGuide />
        <ConsulateCard />
        <WorkCard />

        {!available && <p className="card text-ink-soft">{t("notReady")}</p>}

        <SponsorBanner placement="home" />

        {/* Continuar donde lo dejaste: todo sale de datos guardados, nada es una estimación. */}
        {available && last && lastProgress && (
          <section className="card bg-sage-soft">
            <p className="flex items-center gap-2 text-[14px] font-semibold text-sage-dark">
              <Sprout size={18} aria-hidden /> {t("welcomeBack")}
            </p>
            <p className="mt-2">
              {t("resumeLead")} <strong>«{c(lastProgress.guide.title)}»</strong>. {t("resumeDone")} {lastProgress.stepsDone} {t("of")} {lastProgress.stepsTotal} {t("stepsWord")}.
            </p>
            <p className="mt-2 text-[15px]">
              {lastProgress.nextStep === null ? (
                t("allStepsDone")
              ) : (
                <>
                  {t("nextIs")} <strong>{c(lastProgress.guide.steps[lastProgress.nextStep].title)}</strong>
                </>
              )}
            </p>
            <Link to={`/guides/${last.guide_slug}`} className="btn mt-4">
              {t("continue")}
            </Link>
          </section>
        )}

        {available && !loading && (
          <section>
            <h2 className="mb-3 text-lg font-bold">{t("myProcedures")}</h2>
            {active.length === 0 ? (
              <p className="card text-ink-soft">{t("noProcedures")}</p>
            ) : (
              <ul className="space-y-3">
                {active.map((p) => (
                  <li key={p.id}>
                    <ProcedureCard p={p} />
                  </li>
                ))}
              </ul>
            )}
            {finished.length > 0 && (
              <ul className="mt-3 space-y-2">
                {finished.map((p) => {
                  const g = getGuide(p.guide_slug);
                  return g ? (
                    <li key={p.id}>
                      <Link to={`/guides/${p.guide_slug}`} className="flex items-center gap-3 rounded-2xl bg-white/60 p-3 text-[15px]">
                        <CircleCheckBig size={20} className="shrink-0 text-sage" aria-hidden />
                        <span className="min-w-0 flex-1">{c(g.title)}</span>
                        <span className="text-[13px] text-ink-soft">{t("finished")}</span>
                      </Link>
                    </li>
                  ) : null;
                })}
              </ul>
            )}
          </section>
        )}

        {available && !loading && (
          <section className="card space-y-3">
            <h2 className="flex items-center gap-2 text-lg font-bold">
              <Bell size={20} className="text-terracotta" aria-hidden /> {t("reminders")}
            </h2>
            {pendingReminders.length === 0 ? (
              <p className="text-[15px] text-ink-soft">{t("noReminders")}</p>
            ) : (
              <ul className="space-y-3">
                {pendingReminders.map((r) => (
                  <ReminderRow key={r.id} r={r} />
                ))}
              </ul>
            )}
            <AddReminder />
          </section>
        )}

        {/* Intereses: los elige la persona. No se deducen de su comportamiento. */}
        {available && !loading && (
          <section className="card">
            <h2 className="text-lg font-bold">{t("whatNeed")}</h2>
            <p className="mt-1 text-[15px] text-ink-soft">{t("whatNeedHint")}</p>
            <div className="mt-3 flex flex-wrap gap-2">
              {guides.map((g) => {
                const on = interests.includes(g.slug);
                return (
                  <button
                    key={g.slug}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setInterest(g.slug, !on)}
                    className={`min-h-11 rounded-2xl px-4 py-2 text-left text-[14px] font-medium ${on ? "bg-terracotta-deep text-white" : "bg-beige text-ink"}`}
                  >
                    {c(g.title).split(/[:(]/)[0].trim()}
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {available && recommended.length > 0 && (
          <section>
            <h2 className="mb-1 flex items-center gap-2 text-lg font-bold">
              <Sparkles size={20} className="text-terracotta" aria-hidden /> {t("forYou")}
            </h2>
            <p className="mb-3 text-[14px] text-ink-soft">{t("forYouWhy")}</p>
            <ul className="space-y-3">
              {recommended.map((slug) => (
                <li key={slug}>
                  <Link to={`/guides/${slug}`} className="card flex items-center gap-3">
                    <GuidePhoto slug={slug} className="h-16 w-16 shrink-0 rounded-xl" />
                    <span className="min-w-0 flex-1 font-semibold">{c(getGuide(slug)!.title)}</span>
                    <ArrowRight size={20} className="rtl:rotate-180 shrink-0 text-terracotta" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        {available && recent.length > 0 && (
          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold">
              <Clock size={20} className="text-terracotta" aria-hidden /> {t("recent")}
            </h2>
            <ul className="space-y-2 text-[15px]">
              {recent.map((a) => {
                const g = a.ref ? getGuide(a.ref) : undefined;
                return (
                  <li key={a.id} className="flex gap-2">
                    <span className="min-w-0 flex-1">
                      {t(`act_${a.type}` as StringKey)}
                      {g && <> «{c(g.title).split(/[:(]/)[0].trim()}»</>}
                    </span>
                    <span className="shrink-0 text-[13px] text-ink-soft">{new Date(a.created_at).toLocaleDateString(lang, { day: "numeric", month: "short" })}</span>
                  </li>
                );
              })}
            </ul>
          </section>
        )}

        {(!available || (!loading && active.length === 0)) && (
          <section>
            <h2 className="mb-3 text-lg font-bold">{t("popular")}</h2>
            <ul className="space-y-3">
              {guides.slice(0, 4).map((g) => (
                <li key={g.slug}>
                  <Link to={`/guides/${g.slug}`} className="card flex items-center gap-3">
                    <span className="min-w-0 flex-1 font-semibold">{c(g.title)}</span>
                    <ArrowRight size={20} className="rtl:rotate-180 shrink-0 text-terracotta" aria-hidden />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
        <ShareApp />
        {/* Paisaje italiano al final del inicio: decorativo */}
        <Landscape className="-mx-5 -mb-6 w-[calc(100%+2.5rem)] max-w-none" />
      </div>
    </Screen>
  );
}
