import "server-only";
import { cookies, headers } from "next/headers";
import type { Lang } from "@/content/types";
import { isLang } from "./i18n";

const NEAREST: Record<string, Lang> = { fr: "en", ar: "en", uk: "en", bn: "en", ro: "it", sq: "it" };

/** Idioma: cookie `lang` → idioma del navegador (o el más cercano) → español. */
export async function getLang(): Promise<Lang> {
  const c = (await cookies()).get("lang")?.value;
  if (isLang(c)) return c;
  const accept = (await headers()).get("accept-language") ?? "";
  const first = accept.split(",")[0]?.slice(0, 2).toLowerCase();
  if (isLang(first)) return first;
  // Idiomas de la app que la web aún no tiene: el más cercano (igual que el contenido de la app).
  return NEAREST[first ?? ""] ?? "es";
}
