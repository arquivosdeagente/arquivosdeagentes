import "./backup-schema.js";

const validate = (globalThis as typeof globalThis & {
  validarFicha(sheet: unknown): boolean;
}).validarFicha;
const maxBytes = 4 * 1024 * 1024;
const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
const origins = new Set(
  (Deno.env.get("FICHAS_ALLOWED_ORIGINS") ?? "https://arquivosdeagente.github.io")
    .split(",").map((origin) => origin.trim()).filter(Boolean),
);
const project = Deno.env.get("SUPABASE_URL");
const serverKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
const codePath = /^\/(?:functions\/v1\/)?fichas\/(?:api\/fichas(?:\/([A-Z0-9]{10})(?:\/(versoes)(?:\/([1-9][0-9]{0,8}))?)?)?|healthz)\/?$/;
const missing = { erro: "Ficha não encontrada ou acesso privado." };

class ApiError extends Error {
  constructor(readonly status: number, message: string) { super(message); }
}

function makeCode(): string {
  // Rejection sampling evita o viés de um byte módulo 36.
  let result = "";
  while (result.length < 10) {
    for (const byte of crypto.getRandomValues(new Uint8Array(16))) {
      if (byte < 252 && result.length < 10) result += alphabet[byte % 36];
    }
  }
  return result;
}
function makeKey(): string {
  return btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
    .replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "");
}
async function digest(key: string): Promise<string> {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(key));
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}
async function readData(req: Request): Promise<Record<string, unknown>> {
  if (!/^application\/json(?:;|$)/i.test(req.headers.get("content-type") ?? "")) {
    throw new ApiError(415, "Envie JSON.");
  }
  const tooLarge = () => new ApiError(413, "A ficha excede 4 MiB.");
  if (Number(req.headers.get("content-length")) > maxBytes) throw tooLarge();
  const reader = req.body?.getReader();
  if (!reader) throw new ApiError(400, "Envie o conteúdo da ficha.");
  const decoder = new TextDecoder("utf-8", { fatal: true });
  let size = 0;
  const parts: string[] = [];
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > maxBytes) { await reader.cancel().catch(() => {}); throw tooLarge(); }
      parts.push(decoder.decode(value, { stream: true }));
    }
    parts.push(decoder.decode());
    const data = JSON.parse(parts.join(""));
    if (!data || !validate(data.ficha) ||
        (data.publica !== undefined && typeof data.publica !== "boolean") ||
        (data.versaoBase !== undefined &&
          (!Number.isInteger(data.versaoBase) || data.versaoBase < 1 || data.versaoBase > 2147483647))) {
      throw new ApiError(422, "Dados da ficha inválidos.");
    }
    return data;
  } catch (e) {
    if (e instanceof ApiError) throw e;
    throw new ApiError(400, "JSON inválido.");
  } finally {
    reader.releaseLock();
  }
}

export async function handler(req: Request): Promise<Response> {
  const headers = new Headers({
    "Cache-Control": "no-store",
    "Content-Type": "application/json; charset=utf-8",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
    "Vary": "Origin",
  });
  const send = (status: number, data?: unknown) =>
    new Response(data === undefined ? null : JSON.stringify(data), { status, headers });
  const origin = req.headers.get("origin");
  if (origin && !origins.has(origin)) return send(403, { erro: "Origem não permitida." });
  if (origin) headers.set("Access-Control-Allow-Origin", origin);
  const path = new URL(req.url).pathname;
  const match = codePath.exec(path);
  if (!match) return send(404, missing);
  if (req.method === "OPTIONS") {
    headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, OPTIONS");
    headers.set("Access-Control-Allow-Headers", "Content-Type, X-Chave-Proprietario");
    return send(204);
  }
  if (!project || !serverKey) return send(503, { erro: "Serviço ainda não configurado." });
  if (req.method === "GET" && /\/healthz\/?$/.test(path)) return send(200, { ok: true });

  const [, code, history, version] = match;
  const action = req.method === "GET" && code ? (history ? (version ? "revisao" : "listar") : "ler")
    : req.method === "POST" && !code && path.replace(/\/$/, "").endsWith("/api/fichas") ? "criar"
    : req.method === "PUT" && code && !history ? "editar" : null;
  if (!action) return send(405, { erro: "Método não permitido." });
  let key = req.headers.get("x-chave-proprietario") ?? "";
  if (key && !/^[a-zA-Z0-9_-]{43}$/.test(key)) return send(400, { erro: "Chave inválida." });
  if (action === "criar" && !key) key = makeKey();

  try {
    const data = action === "criar" || action === "editar" ? await readData(req) : {};
    // A publicação é explícita. A chave e a versão são verificadas pelo banco.
    const mode = data.acesso;
    if (mode !== undefined && (action !== "editar" || !key || data.publica !== undefined ||
        (mode !== "leitura" && mode !== "colaborar"))) {
      return send(422, { erro: "Modo de acesso inválido ou chave ausente." });
    }
    const response = await fetch(new URL("/rest/v1/rpc/agentes_backup_v1", project), {
      method: "POST",
      redirect: "error",
      signal: AbortSignal.timeout(20000),
      headers: { apikey: serverKey, Authorization: "Bearer " + serverKey, "Content-Type": "application/json" },
      body: JSON.stringify({
        acao: mode ?? action, codigo_busca: code ?? null, hash_dono: key ? await digest(key) : null,
        dados: data.ficha ?? null, privacidade: data.publica ?? null,
        base_versao: data.versaoBase ?? null, revisao: version ? Number(version) : null,
        candidatos: action === "criar" ? Array.from({ length: 12 }, makeCode) : [],
      }),
    });
    if (!response.ok) return send(502, { erro: "O banco de fichas não respondeu." });
    const result = await response.json();
    if (action === "criar" && result.status === 201) result.body.chaveProprietario = key;
    return send(result.status, result.body);
  } catch (e) {
    if (e instanceof ApiError) return send(e.status, { erro: e.message });
    // Não registrar URLs, fichas, chaves ou mensagens vindas do banco.
    return send(502, { erro: "Serviço de fichas indisponível. Seus dados continuam no dispositivo." });
  }
}
export default { fetch: handler };
