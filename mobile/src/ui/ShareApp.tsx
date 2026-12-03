import { Check, Copy, Share2 } from "lucide-react";
import { useState } from "react";
import type { T9 } from "~/content/modules/types";
import { useT9 } from "~/ui/modules/ModuleBlocks";

/** Página pública para descargar la app (Android, iPhone y web). */
export const SHARE_URL = "https://www.apostoapp.app/descargar";

const I: Record<string, T9> = {
  title: { es: "Comparte A Posto", it: "Condividi A Posto", en: "Share A Posto", fr: "Partagez A Posto", ar: "شارك A Posto", ro: "Distribuie A Posto", sq: "Ndani A Posto", uk: "Поділіться A Posto", bn: "A Posto শেয়ার করুন" },
  body: {
    es: "¿Conoces a alguien que acaba de llegar a Italia? Envíale la app: es gratis y está en su idioma.",
    it: "Conosci qualcuno appena arrivato in Italia? Mandagli l'app: è gratis e nella sua lingua.",
    en: "Know someone who just arrived in Italy? Send them the app: it's free and in their language.",
    fr: "Vous connaissez quelqu'un qui vient d'arriver en Italie ? Envoyez-lui l'application : elle est gratuite et dans sa langue.",
    ar: "هل تعرف شخصًا وصل إلى إيطاليا حديثًا؟ أرسل له التطبيق: إنه مجاني وبلغته.",
    ro: "Cunoști pe cineva care tocmai a ajuns în Italia? Trimite-i aplicația: e gratuită și în limba lui.",
    sq: "Njihni dikë që sapo ka ardhur në Itali? Dërgojini aplikacionin: është falas dhe në gjuhën e tij.",
    uk: "Знаєте когось, хто щойно приїхав до Італії? Надішліть йому застосунок: він безкоштовний і його мовою.",
    bn: "এমন কাউকে চেনেন যিনি সবে ইতালিতে এসেছেন? তাকে অ্যাপটি পাঠান: এটি বিনামূল্যে এবং তার ভাষায়।",
  },
  msg: {
    es: "Te recomiendo A Posto: una app gratis que explica paso a paso los trámites en Italia (permiso de residencia, codice fiscale, sanidad…), en 9 idiomas.",
    it: "Ti consiglio A Posto: un'app gratuita che spiega passo dopo passo le pratiche in Italia (permesso di soggiorno, codice fiscale, sanità…), in 9 lingue.",
    en: "I recommend A Posto: a free app that explains paperwork in Italy step by step (residence permit, codice fiscale, healthcare…), in 9 languages.",
    fr: "Je vous recommande A Posto : une application gratuite qui explique pas à pas les démarches en Italie (titre de séjour, codice fiscale, santé…), en 9 langues.",
    ar: "أنصحك بتطبيق A Posto: تطبيق مجاني يشرح خطوة بخطوة المعاملات في إيطاليا (تصريح الإقامة، codice fiscale، الصحة…) بـ9 لغات.",
    ro: "Îți recomand A Posto: o aplicație gratuită care explică pas cu pas demersurile din Italia (permis de ședere, codice fiscale, sănătate…), în 9 limbi.",
    sq: "Ju rekomandoj A Posto: një aplikacion falas që shpjegon hap pas hapi procedurat në Itali (leja e qëndrimit, codice fiscale, shëndetësia…), në 9 gjuhë.",
    uk: "Раджу A Posto: безкоштовний застосунок, який крок за кроком пояснює процедури в Італії (дозвіл на проживання, codice fiscale, медицина…), 9 мовами.",
    bn: "আমি A Posto সুপারিশ করছি: একটি বিনামূল্যের অ্যাপ যা ইতালির কাগজপত্রের কাজ ধাপে ধাপে বুঝিয়ে দেয় (রেসিডেন্স পারমিট, codice fiscale, স্বাস্থ্যসেবা…), ৯টি ভাষায়।",
  },
  share: { es: "Compartir", it: "Condividi", en: "Share", fr: "Partager", ar: "مشاركة", ro: "Distribuie", sq: "Ndaj", uk: "Поділитися", bn: "শেয়ার করুন" },
  copy: { es: "Copiar enlace", it: "Copia link", en: "Copy link", fr: "Copier le lien", ar: "نسخ الرابط", ro: "Copiază linkul", sq: "Kopjo lidhjen", uk: "Копіювати посилання", bn: "লিংক কপি করুন" },
  copied: { es: "Enlace copiado", it: "Link copiato", en: "Link copied", fr: "Lien copié", ar: "تم نسخ الرابط", ro: "Link copiat", sq: "Lidhja u kopjua", uk: "Посилання скопійовано", bn: "লিংক কপি হয়েছে" },
};

function WhatsAppIcon() {
  return (
    <svg viewBox="0 0 24 24" width={18} height={18} fill="currentColor" aria-hidden>
      <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2Zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2l-.4-.3Z" />
    </svg>
  );
}

/** Tarjeta para recomendar la app: WhatsApp, menú de compartir del teléfono (si existe) y copiar enlace. */
export function ShareApp({ className = "" }: { className?: string }) {
  const { x } = useT9();
  const [copied, setCopied] = useState(false);
  const text = x(I.msg);
  const canShare = typeof navigator !== "undefined" && typeof navigator.share === "function";

  const share = async () => {
    try {
      await navigator.share({ title: "A Posto", text, url: SHARE_URL });
    } catch {
      /* la persona cerró el menú */
    }
  };
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(`${text} ${SHARE_URL}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section className={`card space-y-3 ${className}`} aria-labelledby="share-title" data-testid="share-app">
      <h2 id="share-title" className="flex items-center gap-2 text-lg font-bold">
        <Share2 size={20} className="text-terracotta" aria-hidden /> {x(I.title)}
      </h2>
      <p className="text-[15px] text-ink-soft">{x(I.body)}</p>
      <div className="grid gap-2">
        <a href={`https://wa.me/?text=${encodeURIComponent(`${text} ${SHARE_URL}`)}`} target="_blank" rel="noopener noreferrer" className="btn" data-testid="share-whatsapp">
          <WhatsAppIcon /> WhatsApp
        </a>
        {canShare && (
          <button type="button" className="btn btn-secondary" onClick={share} data-testid="share-native">
            <Share2 size={18} aria-hidden /> {x(I.share)}
          </button>
        )}
        <button type="button" className="btn btn-secondary" onClick={copy} data-testid="share-copy" aria-live="polite">
          {copied ? <Check size={18} aria-hidden /> : <Copy size={18} aria-hidden />} {copied ? x(I.copied) : x(I.copy)}
        </button>
      </div>
    </section>
  );
}
