# Agente de Novedades de A Posto

Tarea automática: **lunes, miércoles y viernes por la mañana** (hora de Italia).
El propietario aprueba **todo** antes de que se vea: el agente nunca publica.

## Qué hace en cada vuelta
1. **Busca novedades de los últimos días** útiles para personas extranjeras en Italia, SOLO en fuentes oficiales:
   - interno.gov.it y prefettura.interno.gov.it (Ministero dell'Interno, Decreto Flussi, cittadinanza)
   - poliziadistato.it / questure.poliziadistato.it (permesso di soggiorno)
   - integrazionemigranti.gov.it, lavoro.gov.it
   - inps.it (bonus, assegno unico, ISEE), agenziaentrate.gov.it (codice fiscale, 730)
   - gazzettaufficiale.it, governo.it, salute.gov.it, comune.milano.it / comune.roma.it (avisos locales)
   Nunca copia textos de medios (Base Latina, periódicos…): si un medio da una noticia, se busca y se cita la fuente oficial.
2. **Decide si merece novedad**: un plazo, un cambio de requisitos, unas fechas, una ayuda nueva, un aviso de estafa oficial.
   Si no hay nada nuevo y verificado en fuente oficial, **no inventa nada**: esa vuelta termina sin novedad.
   No repite una novedad ya guardada en la tabla `news` (mirar títulos y source_url).
3. **Guarda la novedad como BORRADOR** en la tabla `news` de Supabase (proyecto `emuyxcrtkfqizavslwfj`, `published = false`):
   `title` (≤120), `body` (3–5 frases claras en español, ≤1200, con fechas exactas), `source_name`, `source_url` (https, la página oficial),
   `translations` con al menos `it` y `en` ({"it":{"title","body"},"en":{"title","body"}}).
   Nunca `published = true`: lo hace el propietario en apostoapp.app/admin → Novedades.
4. **Vídeo vertical (solo si la novedad es importante o tiene plazo)**, 30–45 s:
   - Guion en español, cercano y claro, 5–7 frases; la última: «Tienes toda la información, y la fuente oficial, en la app A Posto.»
     Si hay riesgo de estafa, una frase de aviso («nadie puede venderte…»).
   - Voz: ElevenLabs, modelo `eleven_v4`, voz elegida por el propietario (ver «Voz» abajo), 1 sola toma (generations_count 1).
     Etiquetas suaves: `[warmly]` al inicio, `[seriously]` en el aviso. Fechas tal cual («7 de diciembre»).
   - Montaje: `node scripts/news-video.cjs guion.json voz.mp3 salida.mp4` (formato del guion en la cabecera del script;
     una diapositiva por frase, con su `say`; la última con `"qr": true`; `source` = «Fuente: <organismo> · <dominio>»).
   - Comprobar el resultado mirando 3–4 fotogramas antes de entregarlo.
5. **Entrega al propietario**: enviar el vídeo y un resumen corto (qué novedad, fuente, por qué importa, texto sugerido para TikTok/Instagram
   con 4–6 hashtags) y avisarle al móvil. Recordarle: «Revisa y pulsa Publicar en apostoapp.app/admin → Novedades».

## Voz
- Elegida: **pendiente de confirmar por el propietario** (opción A = «Carmen – Locutora» `sHge8q23nEUdrZ9ggcsh`;
  opción B = «Carmen Teresa» `b1rF6FA2gXv6BmnSUoyf`). Mientras no elija: opción A, modelo `eleven_v4`.

## Límites
- Créditos de ElevenLabs: un vídeo gasta ~650. Si quedan menos de 5.000 créditos en el mes, no hacer vídeo: solo el borrador y avisar.
- Nada de datos personales, nada de consejos para casos concretos, nada de «oficial» referido a A Posto.
- Ante la duda sobre un dato, NO se incluye.
