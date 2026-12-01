const { chromium } = require("playwright");
const fs = require("fs");
const K = process.argv[2];
const b64 = (f, t) => `data:${t};base64,${fs.readFileSync(`${K}/${f}`).toString("base64")}`;
const LOGO = `<svg viewBox="0 0 64 64" width="46" height="46"><path d="M10 30 32 12l22 18v20a5 5 0 0 1-5 5H15a5 5 0 0 1-5-5z" fill="#A65337" stroke="#A65337" stroke-width="3" stroke-linejoin="round"/><path d="M22 35.5l7 7 13.5-14" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const F = process.argv[3];
const ff = (fam, file, w) => `@font-face{font-family:"${fam}";font-weight:${w};src:url(data:font/woff2;base64,${fs.readFileSync(`${F}/${file}`).toString("base64")}) format("woff2")}`;
const FONTS = [400, 700, 800, 900].map((w) => ff("Noto Sans Arabic", `fontsource-noto-sans-arabic-5.1.1/package/files/noto-sans-arabic-arabic-${w}-normal.woff2`, w) + ff("Noto Sans Bengali", `fontsource-noto-sans-bengali-5.1.1/package/files/noto-sans-bengali-bengali-${w}-normal.woff2`, w)).join("");
const LANGS = "Español · Italiano · English · Français · العربية · Română · Shqip · Українська · বাংলা";
const T = {
  es: { kicker: "App gratuita · En 9 idiomas", title: "Tus trámites en Italia, en regla.", sub: "Permiso de residencia, código fiscal, tarjeta sanitaria, ayudas y más: paso a paso, con fuentes oficiales.", pts: ["Qué hacer, qué documentos llevar y adónde ir", "Recordatorios para no perder ninguna cita", "Una comunidad que se ayuda, en tu idioma"], scan: "Escanea y descárgala gratis", or: "o entra en", phones: "Android e iPhone", free: "Gratis · Sin suscripción · Tus documentos solo en tu teléfono", langs: "Español · Italiano · English · Français · العربية · Română · Shqip · Українська · বাংলা" },
  it: { kicker: "App gratuita · In 9 lingue", title: "Le tue pratiche in Italia, in regola.", sub: "Permesso di soggiorno, codice fiscale, tessera sanitaria, bonus e altro: passo dopo passo, con fonti ufficiali.", pts: ["Cosa fare, quali documenti portare e dove andare", "Promemoria per non perdere nessun appuntamento", "Una comunità che si aiuta, nella tua lingua"], scan: "Inquadra e scaricala gratis", or: "oppure vai su", phones: "Android e iPhone", free: "Gratis · Senza abbonamento · I tuoi documenti solo sul telefono", langs: "Español · Italiano · English · Français · العربية · Română · Shqip · Українська · বাংলা" },
  en: { kicker: "Free app · In 9 languages", title: "Your paperwork in Italy, sorted.", sub: "Residence permit, codice fiscale (tax code), health card, benefits and more: step by step, with official sources.", pts: ["What to do, which documents to bring and where to go", "Reminders so you never miss an appointment", "A community that helps each other, in your language"], scan: "Scan and download it free", or: "or visit", phones: "Android and iPhone", free: "Free · No subscription · Your documents stay only on your phone", langs: LANGS },
  ar: { dir: "rtl", h1: 50, kicker: "تطبيق مجاني · بـ 9 لغات", title: "معاملاتك في إيطاليا بلا تعقيد.", sub: "تصريح الإقامة، الرمز الضريبي (codice fiscale)، البطاقة الصحية، المساعدات وغيرها: خطوة بخطوة ومن مصادر رسمية.", pts: ["ماذا تفعل، وما الوثائق التي تحملها، وإلى أين تذهب", "تذكيرات حتى لا يفوتك أي موعد", "مجتمع يساعد بعضه بعضًا، بلغتك"], scan: "امسح الرمز وحمّله مجانًا", or: "أو ادخل إلى", phones: "أندرويد وآيفون", free: "مجاني · بلا اشتراك · وثائقك تبقى في هاتفك فقط", langs: LANGS },
  bn: { h1: 44, kicker: "বিনামূল্যের অ্যাপ · ৯টি ভাষায়", title: "ইতালিতে আপনার কাগজপত্র, সব ঠিকঠাক।", sub: "রেসিডেন্স পারমিট, কোডিচে ফিসকালে, স্বাস্থ্য কার্ড, সরকারি সহায়তা ও আরও অনেক কিছু: ধাপে ধাপে, সরকারি সূত্রসহ।", pts: ["কী করতে হবে, কোন কাগজ নিতে হবে আর কোথায় যেতে হবে", "রিমাইন্ডার, যাতে কোনো অ্যাপয়েন্টমেন্ট মিস না হয়", "একটি কমিউনিটি যারা একে অপরকে সাহায্য করে, আপনার ভাষায়"], scan: "স্ক্যান করে বিনামূল্যে ডাউনলোড করুন", or: "অথবা যান", phones: "অ্যান্ড্রয়েড ও আইফোন", free: "বিনামূল্যে · কোনো সাবস্ক্রিপশন নেই · আপনার কাগজপত্র শুধু আপনার ফোনে", langs: LANGS },
};
const html = (t, lang) => `<!doctype html><html lang="${lang}" dir="${t.dir || "ltr"}"><head><meta charset="utf-8"><style>${FONTS}
@page{size:A4;margin:0} *{box-sizing:border-box;margin:0;padding:0}
body{width:794px;height:1123px;font-family:"Inter","Noto Sans Arabic","Noto Sans Bengali","Helvetica Neue",Arial,sans-serif;color:#1f1b18;background:#FFFDF9;position:relative;overflow:hidden}
.photo{height:400px;background:url(${b64("comunidad-1600.webp", "image/webp")}) center 30%/cover;position:relative}
.photo:after{content:"";position:absolute;inset:0;background:linear-gradient(180deg,rgba(20,16,13,.05) 40%,rgba(20,16,13,.75))}
.brand{position:absolute;top:28px;inset-inline-start:44px;direction:ltr;z-index:2;display:flex;align-items:center;gap:12px;background:rgba(255,253,249,.95);padding:8px 18px 8px 10px;border-radius:999px;font-weight:800;font-size:26px}
.kicker{position:absolute;bottom:26px;inset-inline-start:44px;z-index:2;color:#fff;font-weight:800;letter-spacing:${t.h1 ? 0 : ".14em"};text-transform:uppercase;font-size:${t.h1 ? 17 : 15}px}
.body{padding:34px 44px 0}
h1{font-size:${t.h1 || 54}px;line-height:${t.h1 ? 1.25 : 1.03};letter-spacing:${t.h1 ? 0 : -1.5}px;font-weight:900}
.sub{margin-top:14px;font-size:20px;line-height:1.4;color:#5e554c}
ul{margin-top:22px;list-style:none;display:grid;gap:10px}
li{font-size:19px;font-weight:600;display:flex;gap:12px;align-items:center}
li:before{content:"✓";flex:none;width:30px;height:30px;border-radius:50%;background:#e8ede3;color:#586747;display:flex;align-items:center;justify-content:center;font-weight:900}
.cta{position:absolute;left:44px;right:44px;bottom:92px;display:flex;gap:26px;align-items:center;background:#A65337;color:#fff;border-radius:28px;padding:22px 26px}
.cta img{width:190px;height:190px;background:#fff;border-radius:16px;padding:6px}
.cta b{display:block;font-size:31px;line-height:1.1}
.cta .or{margin-top:12px;font-size:17px;opacity:.9}
.cta .url{font-size:30px;font-weight:900;letter-spacing:-.5px;direction:ltr;unicode-bidi:isolate}
.cta .ph{margin-top:8px;font-size:16px;opacity:.9}
.foot{position:absolute;left:44px;right:44px;bottom:28px;text-align:center;font-size:14px;color:#5e554c;line-height:1.5}
</style></head><body>
<div class="photo"><div class="brand">${LOGO} A Posto</div><div class="kicker">${t.kicker}</div></div>
<div class="body"><h1>${t.title}</h1><p class="sub">${t.sub}</p><ul>${t.pts.map((p) => `<li>${p}</li>`).join("")}</ul></div>
<div class="cta"><img src="${b64("qr-aposto.png", "image/png")}" alt=""><div><b>${t.scan}</b><p class="or">${t.or}</p><p class="url">apostoapp.app</p><p class="ph">${t.phones}</p></div></div>
<div class="foot">${t.free}<br>${t.langs}</div>
</body></html>`;
(async () => {
  const br = await chromium.launch();
  for (const lang of process.argv.slice(4).length ? process.argv.slice(4) : ["es", "it"]) {
    const p = await br.newPage({ viewport: { width: 794, height: 1123 }, deviceScaleFactor: 3 });
    await p.setContent(html(T[lang], lang), { waitUntil: "load" });
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(300);
    await p.pdf({ path: `${K}/cartel-a-posto-${lang}.pdf`, format: "A4", printBackground: true, pageRanges: "1" });
    await p.screenshot({ path: `${K}/cartel-a-posto-${lang}.png` });
    await p.close();
  }
  await br.close(); console.log("ok");
})();
