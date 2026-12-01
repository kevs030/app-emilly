"use client";

import { useActionState, useEffect, useRef } from "react";
import { createNews, type NewsState } from "./actions";

/** Escribir una novedad a mano. Las que prepara el asistente llegan como borrador a la lista de abajo. */
export function NewsForm() {
  const [state, action, pending] = useActionState<NewsState, FormData>(createNews, {});
  const ref = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (state.ok) ref.current?.reset();
  }, [state]);
  return (
    <form ref={ref} action={action} className="grid gap-3 sm:grid-cols-2" data-testid="news-form">
      <label className="text-sm sm:col-span-2">
        Título (máx. 120)
        <input name="title" className="input mt-1" required minLength={5} maxLength={120} placeholder="Decreto Flussi 2027: fechas para presentar la solicitud" />
      </label>
      <label className="text-sm sm:col-span-2">
        Resumen claro, 3 o 4 frases (máx. 1200)
        <textarea name="body" className="input mt-1 min-h-28" required minLength={20} maxLength={1200} />
      </label>
      <label className="text-sm">
        Nombre de la fuente oficial
        <input name="source_name" className="input mt-1" required minLength={2} maxLength={80} placeholder="Ministero dell'Interno" />
      </label>
      <label className="text-sm">
        Enlace a la fuente (https://…)
        <input name="source_url" type="url" className="input mt-1" required maxLength={500} pattern="https://.+" />
      </label>
      <label className="text-sm sm:col-span-2">
        Vídeo (opcional, enlace https://…)
        <input name="video_url" type="url" className="input mt-1" maxLength={500} pattern="https://.+" />
      </label>
      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" name="publish" /> Publicar ya (si no, queda como borrador)
      </label>
      <div className="sm:col-span-2">
        <button className="btn" disabled={pending}>
          {pending ? "…" : "Guardar novedad"}
        </button>
        {state.ok && <span className="ml-3 text-sm text-brand">Guardada ✓</span>}
        {state.error && <span className="ml-3 text-sm text-danger">{state.error}</span>}
      </div>
    </form>
  );
}
