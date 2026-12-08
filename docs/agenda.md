# Agenda de A Posto

La lee cada mañana el **agente de agenda y pagos** (tarea automática diaria).
Reglas del agente:
- Cada día dice **solo las tareas de ese día** (de 1 a 3), con pasos sencillos. Nunca la lista entera.
- Si una tarea de un día anterior no está marcada como hecha, la recuerda primero (máximo 1 pendiente arrastrada).
- Avisa de los **pagos** que vencen en los próximos **3 días** y el mismo día del vencimiento.
- Cuando el propietario dice «hecho …», se marca con `[x]` en este archivo (rama `claude/pensive-goldberg-6n8ijg`).
- Las tareas marcadas **(Claude)** las hace Claude; las demás, el propietario.

## Pagos y renovaciones

| Servicio | Plan | Importe aprox. | Próxima fecha | Notas |
|---|---|---|---|---|
| ElevenLabs | Creator (mensual) | según tu plan | 17 de cada mes | Voces de los vídeos. Créditos se renuevan ese día. |
| vidIQ | gratuito | 0 € | 5 de cada mes (créditos) | Solo se renuevan créditos, no hay cobro. |
| Dominio apostoapp.app | Cloudflare Registrar, anual | ~14 $/año | 17 nov 2027 (confirmado en Cloudflare el 1/12/2026) | dash.cloudflare.com → Domain Registration → Manage Domains. «Auto-renew» activado (comprobado 1/12/2026); mantener la tarjeta al día. Avisar 30 días antes y 7 días antes. |
| Vercel | Hobby (gratis) | 0 € | — | Pasar a Pro cuando se activen anuncios/ingresos (ver «Gastos»). |
| Supabase | Free | 0 € | — | Valorar Pro cuando haya más usuarios (copias de seguridad diarias). |
| Resend | Free | 0 € | — | Hasta 3.000 correos/mes. |
| Apple Developer Program | no contratado | ~99 $/año | — | Solo cuando se publique en el App Store. |
| Google Play (cuenta de desarrollador) | no contratado | ~25 $ una vez | — | Cuando se publique en Google Play. |

## Agenda por días

### Miércoles 2 de diciembre
- [x] Publicar la novedad del Decreto Flussi: apostoapp.app/admin → Novedades → «Publicar» (antes del 7/12).
- [ ] Guardar la llave de firma del APK y su LEEME en 2 sitios (iCloud Drive + USB o gestor de contraseñas).

### Jueves 3 de diciembre
- [ ] Crear las cuentas de A Posto en TikTok e Instagram (@apostoapp o parecido).
- [ ] Subir el vídeo del Decreto Flussi (voz de Kate) con el texto preparado.

### Viernes 4 de diciembre
- [ ] Vercel → Settings → Environment Variables: crear `CRON_SECRET` y `SUPABASE_SERVICE_ROLE_KEY`; después «Redeploy».
- [x] Activar la verificación en dos pasos en GitHub, Vercel, Supabase y Gmail (hecho 2/12; Supabase ya la tenía).

### Sábado 5 de diciembre
- [ ] Decidir la fuente de ofertas de empleo: registrarse en it.jooble.org/api/about (gratis) y poner `JOOBLE_API_KEY` en Vercel.
- [ ] (Claude) Cambiar el servidor de ofertas de Adzuna a Jooble cuando llegue la clave.

### Domingo 6 de diciembre
- [ ] Publicar el texto del codice fiscale en 5 grupos de Facebook (kit de difusión, publicación A).
- [x] Responder la pregunta de la Comunidad «Links de empresas» (respondida por el agente del foro el 1/12).

### Martes 8 de diciembre
- [ ] Imprimir 10 carteles (ES/IT/EN/AR/BN) en una copistería.
- [x] (Claude) Preparar los correos en italiano para el NAGA y el Milano Welcome Center. (hecho 8/12: docs/difusion/correos-naga-welcome-center.md)

### Miércoles 9 de diciembre
- [ ] Enviar los correos al NAGA y al Milano Welcome Center (y pedir permiso para colgar carteles).
- [x] Elegir el modo del agente del foro: elegida la opción A (1/12).

### Jueves 10 de diciembre
- [ ] Solicitar Google AdSense (adsense.google.com) con apostoapp.app.
- [ ] Crear el primer patrocinador en /admin (o un anuncio de la propia A Posto).

### Viernes 11 de diciembre
- [x] (Claude) Botón «Compartir A Posto» en la app y preparación de la web para Google (Search Console). (hecho 3/12: botón en Inicio y Perfil; /descargar en el idioma más cercano.)
- [x] Dar de alta apostoapp.app en Google Search Console (Claude da los pasos). (hecho 3/12: ya estaba como propiedad de dominio; sitemap enviado y 4 páginas pedidas.)

### Sábado 12 de diciembre
- [ ] Supabase → Authentication → activar «Leaked password protection» (aviso de seguridad pendiente).
- [ ] Revisar la plantilla «Reset password» de Supabase (línea «No compartas este código»).

### Martes 15 de diciembre
- [ ] Crear la cuenta de desarrollador de Google Play (~25 $, una vez) si se decide publicar en la tienda.
- [ ] Enviar el correo a 5 asociaciones/Patronatos de tu ciudad y a 2 consulados (kit de difusión).

### Tareas de Claude sin fecha fija (en curso)
- [ ] (Claude) Vídeos de trámites en inglés, árabe y bengalí.
- [ ] (Claude) Doble verificación al entrar en /admin (si el propietario la quiere).
- [ ] (Claude) Plan de emergencia imprimible (si el propietario lo quiere).
