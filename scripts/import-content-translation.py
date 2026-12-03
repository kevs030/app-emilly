"""Convierte una traducción numerada («NNN texto» por línea, en el orden de
`npx tsx scripts/extract-content-strings.ts`) en src/content/i18n/<idioma>.json.
Comprueba que no falte ninguna línea y que cada cifra del original (importes, fechas, artículos)
aparezca también en la traducción.
Uso: python3 scripts/import-content-translation.py <origen-en.json> <traduccion.txt> <idioma>"""
import json, re, sys

def key(text):
    h = 0x811C9DC5
    b = text.encode("utf-16-le")
    for i in range(0, len(b), 2):
        h ^= b[i] | (b[i + 1] << 8)
        h = (h * 0x01000193) & 0xFFFFFFFF
    digits = "0123456789abcdefghijklmnopqrstuvwxyz"
    out = ""
    while True:
        h, r = divmod(h, 36)
        out = digits[r] + out
        if h == 0:
            return out

src_path, tr_path, lang = sys.argv[1:4]
src = json.load(open(src_path, encoding="utf-8"))
lines = {}
for raw in open(tr_path, encoding="utf-8"):
    raw = raw.rstrip("\n")
    if not raw.strip():
        continue
    m = re.match(r"^(\d{3}) (.+)$", raw)
    if not m:
        sys.exit(f"línea mal formada: {raw[:60]}")
    lines[int(m.group(1))] = m.group(2).strip()
errors = []
missing = [i for i in range(1, len(src) + 1) if i not in lines]
if missing:
    errors.append(f"faltan líneas: {missing}")
num = re.compile(r"\d+(?:[.,]\d+)*")
norm = lambda s: s.replace(",", "").replace(".", "")
for i, en in enumerate(src, 1):
    t = re.sub(r"(?<=\d)[\s\u00a0\u202f](?=\d{3}\b)", "", lines.get(i, ""))
    have = {norm(n) for n in num.findall(t)}
    for n in num.findall(en):
        # «1» suele ser «un año / una vez» y se escribe con palabras en muchos idiomas.
        if n == "1":
            continue
        if norm(n) not in have:
            errors.append(f"{i:03d}: falta la cifra «{n}»")
if errors:
    print("\n".join(errors))
    sys.exit(1)
out = f"src/content/i18n/{lang}.json"
json.dump({key(en): lines[i] for i, en in enumerate(src, 1)}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=0)
print(f"OK {lang}: {len(src)} textos → {out}")
