"use client";

import { ShieldCheck } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Mode = { kind: "loading" } | { kind: "verify"; factorId: string } | { kind: "enroll" } | { kind: "scan"; factorId: string; qr: string; secret: string };

/**
 * Doble verificación del panel (auditoría F-05): además de la contraseña, un código de 6 cifras de una app
 * de autenticación (Google Authenticator, Microsoft Authenticator, 1Password…). La primera vez se configura
 * escaneando un código QR; después solo se pide el código.
 */
export function AdminMfa() {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>({ kind: "loading" });
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    void (async () => {
      const { data } = await createClient().auth.mfa.listFactors();
      const ok = data?.totp?.find((f) => f.status === "verified");
      setMode(ok ? { kind: "verify", factorId: ok.id } : { kind: "enroll" });
    })();
  }, []);

  async function enroll() {
    setBusy(true);
    setError("");
    const supabase = createClient();
    // Restos de un intento anterior sin terminar.
    const { data: list } = await supabase.auth.mfa.listFactors();
    for (const f of list?.all ?? []) if (f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
    const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: "A Posto admin" });
    setBusy(false);
    if (error || !data) return setError("No se pudo empezar la configuración. Inténtalo de nuevo.");
    setMode({ kind: "scan", factorId: data.id, qr: data.totp.qr_code, secret: data.totp.secret });
  }

  async function verify(e: React.FormEvent) {
    e.preventDefault();
    if (mode.kind !== "verify" && mode.kind !== "scan") return;
    setBusy(true);
    setError("");
    const { error } = await createClient().auth.mfa.challengeAndVerify({ factorId: mode.factorId, code: code.trim() });
    setBusy(false);
    if (error) return setError("Código incorrecto o caducado. Escribe el código que se ve ahora en la app.");
    router.refresh();
  }

  const form = (
    <form onSubmit={verify} className="card space-y-3">
      <label className="block">
        <span className="mb-1 block text-sm font-semibold">Código de 6 cifras</span>
        <input className="input w-full text-center text-xl tracking-[0.3em]" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, ""))} data-testid="mfa-code" />
      </label>
      {error && <p className="text-sm text-danger">{error}</p>}
      <button className="btn w-full" disabled={busy || code.length !== 6}>
        {busy ? "…" : "Verificar y entrar"}
      </button>
    </form>
  );

  return (
    <div className="mx-auto max-w-sm space-y-4 py-8">
      <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
        <ShieldCheck size={22} aria-hidden /> Doble verificación
      </h1>
      {mode.kind === "loading" && <p className="text-sm text-muted">…</p>}
      {mode.kind === "verify" && (
        <>
          <p className="text-sm text-muted">Abre tu app de autenticación y escribe el código de 6 cifras de «A Posto admin».</p>
          {form}
        </>
      )}
      {mode.kind === "enroll" && (
        <div className="card space-y-3 text-sm">
          <p>Para proteger el panel, además de la contraseña te pediremos un código que cambia cada 30 segundos.</p>
          <ol className="list-decimal space-y-1 ps-5">
            <li>Instala en tu móvil <strong>Google Authenticator</strong> o <strong>Microsoft Authenticator</strong> (gratis).</li>
            <li>Pulsa «Configurar» y escanea el código QR con esa app.</li>
            <li>Escribe aquí el código de 6 cifras que aparece.</li>
          </ol>
          {error && <p className="text-danger">{error}</p>}
          <button className="btn w-full" onClick={enroll} disabled={busy} data-testid="mfa-enroll">
            {busy ? "…" : "Configurar"}
          </button>
        </div>
      )}
      {mode.kind === "scan" && (
        <>
          <div className="card space-y-3 text-center text-sm">
            <p>Escanea este código con tu app de autenticación:</p>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={mode.qr} alt="Código QR para la app de autenticación" className="mx-auto h-48 w-48 bg-white p-2" />
            <p className="text-muted">
              ¿No puedes escanearlo? Escribe esta clave en la app: <code className="break-all font-mono">{mode.secret}</code>
            </p>
          </div>
          {form}
        </>
      )}
    </div>
  );
}
