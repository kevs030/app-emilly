const { chromium } = require("playwright"); const fs = require("fs");
const D = process.argv[2];
const LOGO = `<svg viewBox="0 0 64 64" width="64" height="64"><path d="M10 30 32 12l22 18v20a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z" fill="#A65337" stroke="#A65337" stroke-width="3" stroke-linejoin="round"/><path d="M22 35.5l7 7 13.5-14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const QR = `data:image/png;base64,${fs.readFileSync(`${D}/qr-aposto.png`).toString("base64")}`;
const css = `*{margin:0;box-sizing:border-box}body{width:1080px;height:1920px;font-family:Inter,sans-serif;color:#302B27;background:radial-gradient(60% 40% at 85% 10%,rgba(166,83,55,.16),transparent 70%),radial-gradient(60% 40% at 0% 100%,rgba(217,166,94,.22),transparent 70%),#FFFDF9;position:relative;overflow:hidden}
.top{position:absolute;top:120px;left:90px;right:90px;display:flex;justify-content:space-between;align-items:center}.b{display:flex;align-items:center;gap:16px;font-weight:800;font-size:44px}.tag{background:#A3392B;color:#fff;font-weight:800;font-size:30px;letter-spacing:.12em;padding:12px 22px;border-radius:999px}
.mid{position:absolute;left:90px;right:90px;top:520px}.k{font-size:38px;font-weight:800;letter-spacing:.14em;text-transform:uppercase;color:#A65337}h1{margin-top:24px;font-size:104px;line-height:1.02;letter-spacing:-3px;font-weight:900}p{margin-top:36px;font-size:52px;line-height:1.25;color:#4f4741;font-weight:600}.big{display:inline-block;margin-top:34px;background:#A65337;color:#fff;border-radius:32px;padding:26px 36px;font-size:76px;font-weight:900;letter-spacing:-1px}
ul{margin-top:36px;list-style:none;display:grid;gap:22px}li{font-size:46px;font-weight:700;background:#fff;border:3px solid #E8DED1;border-radius:28px;padding:22px 28px}li b{color:#A65337}
.src{position:absolute;bottom:150px;left:90px;right:90px;font-size:32px;color:#665c53;font-weight:600}.warn{background:#F8E4DF;color:#7a2a20;border-radius:36px;padding:44px}`;
const page = (body, src = "Fuente: Ministero dell'Interno · interno.gov.it") => `<style>${css}</style><div class="top"><div class="b">${LOGO}A Posto</div><div class="tag">NOVEDAD</div></div><div class="mid">${body}</div><div class="src">${src}</div>`;
const S = [
  page(`<div class="k">Decreto Flussi 2027</div><h1>¿Te quieren contratar desde el extranjero?</h1><p>Hay una fecha que no puedes dejar pasar 👇</p>`),
  page(`<div class="k">Último día</div><h1>La precompilación termina</h1><div class="big">Lunes 7 de diciembre · 20:00</div>`),
  page(`<div class="k">¿Quién la hace?</div><h1>El empleador</h1><ul><li>En el <b>Portal ALI</b> del Ministerio del Interior</li><li>Con <b>SPID</b> o <b>carta de identidad electrónica</b></li></ul>`),
  page(`<div class="k">Del 9 al 13 de diciembre</div><h1>Solo se completan las ya empezadas</h1><p>No se podrán crear solicitudes nuevas.</p>`),
  page(`<div class="k">Click day 2027 · desde las 9:00</div><ul><li><b>12 enero</b> · temporada agrícola</li><li><b>9 febrero</b> · temporada turística</li><li><b>16 febrero</b> · no estacionales</li><li><b>18 febrero</b> · asistencia familiar</li></ul>`),
  page(`<div class="warn"><div class="k" style="color:#7a2a20">Cuidado con las estafas</div><h1 style="font-size:92px">Nadie puede venderte un puesto en el Decreto Flussi</h1></div>`),
  page(`<div class="k">Más información</div><h1>Toda la info y la fuente oficial, en A Posto</h1><div style="margin-top:50px;display:flex;gap:40px;align-items:center"><img src="${QR}" style="width:300px;height:300px;background:#fff;border-radius:24px;padding:14px"><p style="margin:0;font-size:56px;font-weight:900;color:#302B27">apostoapp.app<br><span style="font-size:40px;font-weight:600;color:#665c53">Gratis · Android y iPhone</span></p></div>`, "Fuente: Ministero dell'Interno · Circolare 1/10/2026"),
];
(async () => { const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  for (const [i, h] of S.entries()) { await p.setContent(h); await p.waitForTimeout(150); await p.screenshot({ path: `${D}/s${i}.png` }); }
  await b.close(); console.log(S.length); })();
