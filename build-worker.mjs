// build-worker.mjs — monta worker.mjs (Cloudflare Workers, ESM) a partir do
// Express v1.5.8 em ../gtv + o esqueleto do worker antigo (old-worker.mjs).
//
// O que ele faz:
//  - reaproveita do worker antigo: imports, shim mínimo de express.Router(),
//    a linha LOGO_B64 (logo JPEG embutido, preservado) e o `export default`.
//  - embute as 3 listas de países como JSON (235 CAM4 / 86 Stripchat / 53 Chaturbate).
//  - porta cam4.js, stripchat.js e chaturbate.js do Express: tira os
//    `require`, renomeia as constantes de módulo para não colidirem
//    (CAM4_*/STRIPCHAT_*/CHATURBATE_*) e troca `module.exports = function`
//    por declaração de função. O resto da lógica vem idêntico.
//  - escreve o rodapé: manifest v1.5.8, route() e export default.
//
// Uso: node build-worker.mjs   (no diretório deste arquivo)
// Saída: worker.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const here = dirname(fileURLToPath(import.meta.url));
const gtv = join(here, "..", "gtv");
const require = createRequire(import.meta.url);

const cam4Countries = require(join(gtv, "cam4-countries.js"));
const stripCountries = require(join(gtv, "stripchat-countries.js"));
const cbCountries = require(join(gtv, "chaturbate-countries.js"));
console.log("países:", cam4Countries.length, "CAM4 /", stripCountries.length, "Stripchat /", cbCountries.length, "Chaturbate");

const oldWorker = readFileSync(join(here, "old-worker.mjs"), "utf8");

// Cabeçalho: imports + shim express.Router() (tudo antes de createCam4).
const headerEnd = oldWorker.indexOf("function createCam4");
if (headerEnd < 0) throw new Error("createCam4 não encontrado no worker antigo");
const header = oldWorker.slice(0, headerEnd);

// Logo JPEG embutido: preservado byte a byte do worker antigo.
const logoLine = oldWorker.split("\n").find((l) => l.startsWith("const LOGO_B64="));
if (!logoLine) throw new Error("LOGO_B64 não encontrado no worker antigo");

// `export default` do worker antigo (última linha), preservado.
const exportStart = oldWorker.indexOf("export default");
if (exportStart < 0) throw new Error("export default não encontrado no worker antigo");
const exportDefault = oldWorker.slice(exportStart).trimEnd();

function transform(src, { remove = [], renames = [] }) {
  let s = src;
  for (const line of remove) {
    s = s.split("\n").filter((l) => l.trim() !== line.trim()).join("\n");
  }
  // Renomes mais longos primeiro para não haver colisão parcial.
  for (const [from, to] of [...renames].sort((a, b) => b[0].length - a[0].length)) {
    s = s.split(from).join(to);
  }
  return s.trimEnd();
}

const cam4Src = transform(readFileSync(join(gtv, "cam4.js"), "utf8"), {
  remove: ['const express = require("express");', 'const COUNTRIES = require("./cam4-countries");'],
  renames: [
    ["COUNTRY_BY_NAME", "CAM4_COUNTRY_BY_NAME"],
    ["COUNTRY_BY_CODE", "CAM4_COUNTRY_BY_CODE"],
    ["GENRE_OPTIONS", "CAM4_GENRE_OPTIONS"],
    ["COUNTRIES", "CAM4_COUNTRIES"],
    ["flagEmoji", "cam4FlagEmoji"],
    ["module.exports = function createCam4", "function createCam4"],
  ],
});

const stripSrc = transform(readFileSync(join(gtv, "stripchat.js"), "utf8"), {
  remove: ['const express = require("express");', 'const COUNTRIES = require("./stripchat-countries");'],
  renames: [
    ["COUNTRY_BY_NAME", "STRIPCHAT_COUNTRY_BY_NAME"],
    ["COUNTRY_BY_CODE", "STRIPCHAT_COUNTRY_BY_CODE"],
    ["GENRE_OPTIONS", "STRIPCHAT_GENRE_OPTIONS"],
    ["REGION_CODES", "STRIPCHAT_REGION_CODES"],
    ["COUNTRIES", "STRIPCHAT_COUNTRIES"],
    ["flagEmoji", "stripchatFlagEmoji"],
    ["genreFilter", "stripchatGenreFilter"],
    ['const crypto = require("crypto");', "const crypto = { createHash };"],
    ["module.exports = function createStripchat", "function createStripchat"],
  ],
});

const cbSrc = transform(readFileSync(join(gtv, "chaturbate.js"), "utf8"), {
  remove: ['const express = require("express");', 'const COUNTRIES = require("./chaturbate-countries");'],
  renames: [
    ["COUNTRY_BY_NAME", "CHATURBATE_COUNTRY_BY_NAME"],
    ["COUNTRY_BY_CODE", "CHATURBATE_COUNTRY_BY_CODE"],
    ["GENRE_OPTIONS", "CHATURBATE_GENRE_OPTIONS"],
    ["COUNTRIES", "CHATURBATE_COUNTRIES"],
    ["flagEmoji", "chaturbateFlagEmoji"],
    ["module.exports = function createChaturbate", "function createChaturbate"],
  ],
});

// Sanidade: nada de require/module.exports pode sobrar no código portado.
for (const [nome, src] of [["cam4", cam4Src], ["stripchat", stripSrc], ["chaturbate", cbSrc]]) {
  if (/require\(|module\.exports/.test(src)) throw new Error(nome + ": sobrou require/module.exports");
}

const footer = `
// ---------- Manifesto, roteamento e handler fetch (Workers) ----------

let providers = null, activeOrigin = null;

function manifest(origin) {
  return {
    id: "community.gtv", version: "1.5.8", name: "G-TV",
    description: "CAM4, Stripchat e Chaturbate (todos os países) · Câmeras masculinas · Conteúdo adulto 18+",
    logo: origin + "/logo.jpeg",
    resources: ["catalog", "meta", "stream"], types: ["tv"],
    idPrefixes: ["cam4:", "stripchat:", "chaturbate:"],
    catalogs: [
      { type: "tv", id: "cam4", name: "Cam4", extra: [{ name: "genre", options: CAM4_GENRE_OPTIONS }, { name: "search" }, { name: "skip" }] },
      { type: "tv", id: "stripchat", name: "Stripchat", extra: [{ name: "genre", options: STRIPCHAT_GENRE_OPTIONS }, { name: "search" }, { name: "skip" }] },
      { type: "tv", id: "chaturbate", name: "Chaturbate", extra: [{ name: "genre", options: CHATURBATE_GENRE_OPTIONS }, { name: "search" }, { name: "skip" }] }
    ],
    behaviorHints: { adult: true }
  };
}

const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store" } });

async function route(request, env) {
  const url = new URL(request.url);
  if (request.method === "OPTIONS") return new Response(null, { status: 204 });
  if (!["GET", "HEAD"].includes(request.method)) return new Response("Method not allowed", { status: 405 });
  const origin = (env.PUBLIC_URL || url.origin).replace(/\\/+$/, "");
  const parsed = new URL(origin);
  if (!["http:", "https:"].includes(parsed.protocol) || parsed.search || parsed.hash || parsed.username || parsed.password || parsed.pathname !== "/") throw Error("PUBLIC_URL inválida");
  if (!providers || activeOrigin !== origin) {
    providers = { cam4: createCam4(origin), stripchat: createStripchat(origin), chaturbate: createChaturbate(origin) };
    activeOrigin = origin;
  }
  if (url.pathname === "/health") return json({ ok: true, addon: "G-TV", runtime: "workers" });
  if (url.pathname === "/manifest.json") return json(manifest(origin));
  if (["/logo.png", "/logo.jpeg", "/logo.jpg"].includes(url.pathname)) return new Response(Buffer.from(LOGO_B64, "base64"), { headers: { "Content-Type": "image/jpeg", "Cache-Control": "public, max-age=86400" } });
  if (url.pathname === "/") return new Response("G-TV 18+ — instale " + origin + "/manifest.json");
  for (const name of ["cam4", "stripchat", "chaturbate"]) if (url.pathname.startsWith("/" + name + "/")) return await providers[name].router.handle(url.pathname.slice(name.length + 1), url) || new Response("Not found", { status: 404 });
  const match = url.pathname.match(/^\\/(catalog|meta|stream)\\/([^/]+)\\/([^/]+?)(?:\\/([^/]+))?\\.json$/);
  if (!match) return new Response("Not found", { status: 404 });
  const [, resource, type, encodedId, encodedExtra] = match;
  const id = decodeURIComponent(encodedId), extra = {};
  if (encodedExtra) for (const pair of encodedExtra.split("&")) { const eq = pair.indexOf("="); if (eq >= 0) extra[decodeURIComponent(pair.slice(0, eq))] = decodeURIComponent(pair.slice(eq + 1)); }
  for (const [k, v] of url.searchParams) extra[k] = v;
  const empty = resource === "catalog" ? { metas: [] } : resource === "meta" ? { meta: null } : { streams: [] };
  if (type !== "tv") return json(empty);
  const provider = resource === "catalog" ? providers[id] : providers[id.split(":")[0]];
  return json(provider ? await provider[resource]({ type, id, extra }) : empty);
}

${exportDefault}
`;

const out = [
  header.trimEnd(),
  "",
  "// ---------- Listas de países (embutidas do Express v1.5.8) ----------",
  `const CAM4_COUNTRIES = ${JSON.stringify(cam4Countries)};`,
  `const STRIPCHAT_COUNTRIES = ${JSON.stringify(stripCountries)};`,
  `const CHATURBATE_COUNTRIES = ${JSON.stringify(cbCountries)};`,
  "",
  "// ---------- CAM4 (portado de ../gtv/cam4.js) ----------",
  cam4Src,
  "",
  "// ---------- Stripchat (portado de ../gtv/stripchat.js) ----------",
  stripSrc,
  "",
  "// ---------- Chaturbate (portado de ../gtv/chaturbate.js) ----------",
  cbSrc,
  "",
  "// ---------- Logo JPEG embutido (preservado do worker antigo) ----------",
  logoLine,
  footer,
].join("\n");

writeFileSync(join(here, "worker.mjs"), out);
console.log("worker.mjs escrito:", out.length, "bytes,", out.split("\n").length, "linhas");
