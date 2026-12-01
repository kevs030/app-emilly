/**
 * Vídeo vertical de una novedad (1080x1920, TikTok / Reels / Shorts) con el estilo de A Posto.
 * Uso: node scripts/news-video.cjs <guion.json> <voz.mp3> <salida.mp4>
 *
 * guion.json:
 * {
 *   "source": "Fuente: Ministero dell'Interno · interno.gov.it",
 *   "slides": [                       // UNA diapositiva por frase de la locución, en el mismo orden;
 *                                     // "say" (recomendado) = la frase que dice la voz en esa diapositiva
 *     { "kicker": "Decreto Flussi 2027", "title": "¿Te quieren contratar…?", "text": "…" },
 *     { "kicker": "Último día", "title": "La precompilación termina", "big": "Lunes 7 de diciembre · 20:00" },
 *     { "kicker": "Click day", "list": ["<b>12 enero</b> · temporada agrícola", "…"] },
 *     { "kicker": "Cuidado con las estafas", "title": "Nadie puede venderte un puesto", "warn": true },
 *     { "kicker": "Más información", "title": "Toda la info y la fuente oficial, en A Posto", "qr": true }
 *   ]
 * }
 * El corte entre diapositivas se toma de las pausas de la voz (ffmpeg silencedetect): las N-1 pausas más largas.
 * Necesita: ffmpeg, Playwright (Chromium) y la fuente Inter. El QR está en public/web/qr-aposto.png.
 */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const os = require("os");
const { execFileSync, spawnSync } = require("child_process");

const [specFile, voice, out] = process.argv.slice(2);
if (!specFile || !voice || !out) throw new Error("Uso: node scripts/news-video.cjs <guion.json> <voz.mp3> <salida.mp4>");
const spec = JSON.parse(fs.readFileSync(specFile, "utf8"));
const N = spec.slides.length;
if (N < 2 || N > 10) throw new Error("Entre 2 y 10 diapositivas");
const esc = (s) => String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/&lt;(\/?)b&gt;/g, "<$1b>");
const QRF = path.join(__dirname, "..", "public", "web", "qr-aposto.png");
const QR = fs.existsSync(QRF) ? `data:image/png;base64,${fs.readFileSync(QRF).toString("base64")}` : null;
const LOGO = `<svg viewBox="0 0 64 64" width="64" height="64"><path d="M10 30 32 12l22 18v20a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z" fill="#A65337" stroke="#A65337" stroke-width="3" stroke-linejoin="round"/><path d="M22 35.5l7 7 13.5-14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const css = `*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;font-family:Inter,sans-serif;color:#302B27;background:radial-gradient(60% 40% at 85% 10%,rgba(166,83,55,.16),transparent 70%),radial-gradient(60% 40% at 0% 100%,rgba(217,166,94,.22),transparent 70%),#FFFDF9;position:relative;overflow:hidden}
.top{position:absolute;top:120px;left:90px;right:90px;display:flex;justify-content:space-between;align-items:center}.b{display:flex;align-items:center;gap:16px;font-weight:800;font-size:44px}.tag{background:#A3392B;color:#fff;font-weight:800;font-size:30px;letter-spacing:.12em;padding:12px 22px;border-radius:999px}
.mid{position:absolute;left:90px;right:90px;top:520px}.k{font-size:38px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#A65337}h1{margin-top:24px;font-size:100px;line-height:1.03;letter-spacing:-3px;font-weight:900}p{margin-top:36px;font-size:52px;line-height:1.25;color:#4f4741;font-weight:600}.big{display:inline-block;margin-top:34px;background:#A65337;color:#fff;border-radius:32px;padding:26px 36px;font-size:72px;font-weight:900;letter-spacing:-1px}
ul{margin-top:36px;list-style:none;display:grid;gap:22px}li{font-size:46px;font-weight:700;background:#fff;border:3px solid #E8DED1;border-radius:28px;padding:22px 28px}li b{color:#A65337}
.src{position:absolute;bottom:150px;left:90px;right:90px;font-size:32px;color:#665c53;font-weight:600}.warn{background:#F8E4DF;color:#7a2a20;border-radius:36px;padding:44px}.warn .k{color:#7a2a20}`;
const slideHtml = (s) => {
  let body = `<div class="k">${esc(s.kicker)}</div>`;
  if (s.title) body += `<h1>${esc(s.title)}</h1>`;
  if (s.big) body += `<div class="big">${esc(s.big)}</div>`;
  if (s.text) body += `<p>${esc(s.text)}</p>`;
  if (s.list) body += `<ul>${s.list.map((l) => `<li>${esc(l)}</li>`).join("")}</ul>`;
  if (s.qr && QR) body += `<div style="margin-top:50px;display:flex;gap:40px;align-items:center"><img src="${QR}" style="width:300px;height:300px;background:#fff;border-radius:24px;padding:14px"><p style="margin:0;font-size:56px;font-weight:900;color:#302B27">apostoapp.app<br><span style="font-size:40px;font-weight:600;color:#665c53">Gratis · Android y iPhone</span></p></div>`;
  if (s.warn) body = `<div class="warn">${body}</div>`;
  return `<style>${css}</style><div class="top"><div class="b">${LOGO}A Posto</div><div class="tag">${esc(spec.tag || "NOVEDAD")}</div></div><div class="mid">${body}</div><div class="src">${esc(spec.source)}</div>`;
};

(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "news-"));
  const br = await chromium.launch(); const p = await br.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, s] of spec.slides.entries()) { await p.setContent(slideHtml(s)); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: `${tmp}/s${i}.png` }); }
  await br.close();
  const dur = Number(execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", voice]).toString());
  const all = String(spawnSync("ffmpeg", ["-v", "info", "-i", voice, "-af", "silencedetect=noise=-35dB:d=0.22", "-f", "null", "-"], { encoding: "utf8" }).stderr || "");
  const starts = [...all.matchAll(/silence_start: ([\d.]+)/g)].map((m) => +m[1]);
  const ends = [...all.matchAll(/silence_end: ([\d.]+) \| silence_duration: ([\d.]+)/g)].map((m) => ({ end: +m[1], d: +m[2] }));
  const pauses = ends.map((e, i) => ({ t: (starts[i] + e.end) / 2, d: e.d })).filter((x) => x.t > 0.8 && x.t < dur - 0.5);
  let cuts = [];
  if (spec.slides.every((x) => x.say)) {
    // Con el texto de cada frase («say»): se estima dónde acaba cada una por su longitud y se ajusta a la pausa más cercana.
    const len = spec.slides.map((x) => x.say.replace(/\[[^\]]*\]/g, "").trim().length);
    const totalLen = len.reduce((a, b) => a + b, 0);
    let acc = 0;
    for (let i = 0; i < N - 1; i++) {
      acc += len[i];
      const guess = (acc / totalLen) * dur;
      const near = pauses.filter((x) => !cuts.includes(x.t) && Math.abs(x.t - guess) < 3.5).sort((a, b) => Math.abs(a.t - guess) - Math.abs(b.t - guess) - (b.d - a.d) * 2)[0];
      cuts.push(near ? near.t : guess);
    }
  } else {
    // Sin texto: las pausas más largas, separadas al menos 2,5 s entre sí.
    for (const x of [...pauses].sort((a, b) => b.d - a.d)) {
      if (cuts.length >= N - 1) break;
      if (cuts.every((c) => Math.abs(c - x.t) >= 2.5)) cuts.push(x.t);
    }
  }
  if (cuts.length < N - 1) for (let i = cuts.length; i < N - 1; i++) cuts.push((dur * (i + 1)) / N);
  cuts.sort((a, b) => a - b);
  const total = dur + 2.6; const bounds = [0, ...cuts.map((c) => c + 0.2), total];
  const X = 0.3; const durs = bounds.slice(1).map((b, i) => b - bounds[i]);
  const args = ["-v", "error", "-y"];
  durs.forEach((d, i) => args.push("-loop", "1", "-framerate", "30", "-t", (d + X).toFixed(2), "-i", `${tmp}/s${i}.png`));
  args.push("-i", voice);
  const f = durs.map((d, i) => `[${i}:v]scale=1080:1920,setsar=1,format=yuv420p,scale=w='1080*(1+0.035*t/${(d + X).toFixed(2)})':h=-2:eval=frame,crop=1080:1920,setpts=PTS-STARTPTS[v${i}]`);
  let last = "v0", off = 0;
  for (let i = 1; i < N; i++) { off += durs[i - 1]; f.push(`[${last}][v${i}]xfade=transition=fade:duration=${X}:offset=${(off - X / 2).toFixed(2)}[x${i}]`); last = `x${i}`; }
  f.push(`[${N}:a]adelay=200|200,apad,atrim=duration=${total.toFixed(2)},loudnorm=I=-16:TP=-1.5:LRA=11[a]`);
  args.push("-filter_complex", f.join(";"), "-map", `[${last}]`, "-map", "[a]", "-t", total.toFixed(2), "-r", "30", "-c:v", "libx264", "-preset", "medium", "-crf", "23", "-c:a", "aac", "-b:a", "128k", "-movflags", "+faststart", out);
  execFileSync("ffmpeg", args, { stdio: "inherit" });
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(JSON.stringify({ out, seconds: +total.toFixed(1), cuts: cuts.map((c) => +c.toFixed(2)) }));
})();
