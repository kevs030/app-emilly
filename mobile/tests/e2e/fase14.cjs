/* Fase 14 — Novedades: lista con fuente oficial, traducción, tarjeta del inicio y acceso desde Avisos.
   Uso: npm run build && npm run preview & ; node tests/e2e/fase14.cjs */
const { chromium } = require("playwright");
const { makeApp } = require("./mock.cjs");
const ORIGIN = process.env.APP_ORIGIN || "http://localhost:4173";
const PREFIX = process.env.APP_PREFIX || "";
const SUPA = "https://emuyxcrtkfqizavslwfj.supabase.co";
const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "*" };
const ago = (d) => new Date(Date.now() - d * 86400000).toISOString();
const NEWS = [
  { id: 7, title: "Decreto Flussi: nuevas fechas", body: "El Ministerio ha publicado las fechas para presentar las solicitudes.", source_name: "Ministero dell'Interno", source_url: "https://www.interno.gov.it/it/notizie/flussi", video_url: "https://www.tiktok.com/@apostoapp/video/1", translations: { en: { title: "Decreto Flussi: new dates", body: "The Ministry has published the dates to apply." } }, published_at: ago(1) },
  { id: 3, title: "Bonus: plazo de diciembre", body: "Recuerda presentar la solicitud antes del 31 de diciembre.", source_name: "INPS", source_url: "https://www.inps.it/it/it.html", video_url: null, translations: {}, published_at: ago(5) },
];
async function withNews(app, state) {
  await app.p.route(`${SUPA}/rest/v1/news*`, (r) => {
    if (r.request().method() === "OPTIONS") return r.fulfill({ status: 204, headers: cors });
    state.calls.push(r.request().url());
    if (state.mode === "error") return r.fulfill({ status: 500, headers: { ...cors, "content-type": "application/json" }, body: "{}" });
    const lim = Number(new URL(r.request().url()).searchParams.get("limit") || 30);
    return r.fulfill({ status: 200, headers: { ...cors, "content-type": "application/json" }, body: JSON.stringify(state.mode === "empty" ? [] : NEWS.slice(0, lim)) });
  });
}
(async () => {
  const br = await chromium.launch(); const res = []; const errs = [];
  const check = (n, ok, x = "") => res.push(`${ok ? "OK   " : "FALLA"} ${n}${x ? " — " + x : ""}`);
  // Sin cuenta
  const g = await makeApp(br, errs, {}); const gs = { mode: "ok", calls: [] }; await withNews(g, gs);
  await g.p.goto(ORIGIN + PREFIX + "/news"); await g.p.waitForSelector('[data-testid="news-item"]');
  check("sin cuenta: se abre y muestra 2 novedades, la más reciente primero", (await g.p.locator('[data-testid="news-item"]').count()) === 2 && (await g.p.locator('[data-testid="news-item"] h2').first().innerText()).includes("Decreto Flussi"));
  check("solo pide las publicadas", gs.calls.every((u) => u.includes("published=eq.true")));
  check("cada novedad enlaza su fuente oficial fuera de la app", (await g.p.locator('[data-testid="news-source"]').first().getAttribute("href")) === "https://www.interno.gov.it/it/notizie/flussi" && (await g.p.locator('[data-testid="news-source"]').first().getAttribute("target")) === "_blank");
  check("enlace al vídeo cuando lo hay (y solo entonces)", (await g.p.locator('[data-testid="news-video"]').count()) === 1);
  check("aviso «Resumen orientativo»", (await g.p.locator("text=Resumen orientativo").count()) === 1);
  check("sin publicidad", (await g.p.locator('aside[aria-label="Publicidad"]').count()) === 0);
  const overflow = await g.p.evaluate(() => document.documentElement.scrollWidth > window.innerWidth);
  check("sin desbordamiento horizontal", !overflow);
  gs.mode = "empty"; await g.p.goto(ORIGIN + PREFIX + "/news"); await g.p.waitForSelector('[data-testid="news-empty"]');
  check("sin novedades: mensaje claro", (await g.p.locator('[data-testid="news-empty"]').count()) === 1);
  gs.mode = "error"; await g.p.goto(ORIGIN + PREFIX + "/news"); await g.p.waitForSelector('[data-testid="news-error"]');
  check("error de conexión: aviso y «reintentar»", (await g.p.locator('[data-testid="news-error"] button').count()) === 1);
  // En inglés: traducción si la hay; si no, aviso de «solo en español»
  gs.mode = "ok"; await g.p.evaluate(() => localStorage.setItem("aposto:lang", "en"));
  await g.p.goto(ORIGIN + PREFIX + "/news"); await g.p.waitForSelector('[data-testid="news-item"]');
  const en = await g.p.locator('[data-testid="news-item"]').allInnerTexts();
  check("en inglés: la traducida sale en inglés y la otra avisa que está solo en español", en[0].includes("Decreto Flussi: new dates") && en[1].includes("only available in Spanish"), en.map((x) => x.slice(0, 40)).join(" | "));
  await g.p.context().close();

  // Con cuenta: tarjeta en el inicio y acceso desde Avisos
  const a = await makeApp(br, errs, {}); const as = { mode: "ok", calls: [] }; await withNews(a, as);
  await a.login(); await a.p.waitForSelector('[data-testid="home-news"]');
  check("inicio: tarjeta «Nuevo» con la última novedad", (await a.p.locator('[data-testid="home-news"]').innerText()).includes("Decreto Flussi: nuevas fechas"));
  await a.p.click('[data-testid="home-news"]'); await a.p.waitForSelector('[data-testid="news-item"]');
  await a.p.goto(ORIGIN + PREFIX + "/"); await a.p.waitForSelector('nav[aria-label="Accesos"]'); await a.p.waitForTimeout(700);
  check("después de verla, la tarjeta desaparece", (await a.p.locator('[data-testid="home-news"]').count()) === 0);
  await a.p.goto(ORIGIN + PREFIX + "/notifications"); await a.p.waitForSelector('[data-testid="notif-news"]');
  await a.p.click('[data-testid="notif-news"]'); await a.p.waitForSelector('[data-testid="news-item"]');
  check("Avisos lleva siempre a Novedades", new URL(a.p.url()).pathname.endsWith("/news"));
  check("sin errores de JavaScript", errs.length === 0, errs.join(" | "));
  console.log(res.join("\n")); await br.close();
  if (res.some((r) => r.startsWith("FALLA"))) process.exit(1);
})();
