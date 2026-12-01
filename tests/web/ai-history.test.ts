/* Recorte del historial del asistente (auditoría F-03). Uso: npx tsx tests/web/ai-history.test.ts */
import assert from "node:assert/strict";
import { trimHistory } from "../../src/lib/ai-history";
const m = (role: "user" | "assistant", n: number) => ({ role, content: "x".repeat(n) });
const long = Array.from({ length: 29 }, (_, i) => m(i % 2 ? "assistant" : "user", 4000));
const t = trimHistory(long);
assert.ok(t.length <= 10 && t.reduce((a, x) => a + x.content.length, 0) <= 12_000, "acotado");
assert.equal(t[0].role, "user"); assert.equal(t[t.length - 1].role, "user");
console.log("OK   29×4000 → recortado a", t.length, "mensajes");
const short = [m("user", 50), m("assistant", 50), m("user", 50)];
assert.deepEqual(trimHistory(short), short); console.log("OK   conversación corta intacta");
assert.equal(trimHistory([m("user", 3999)]).length, 1); console.log("OK   un solo mensaje");
