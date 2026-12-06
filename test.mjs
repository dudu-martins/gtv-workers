// test.mjs — testes do worker.mjs com respostas simuladas (mock de fetch global).
// Não acessa os serviços externos. Uso: node test.mjs
import assert from "node:assert/strict";
import { createHash } from "node:crypto";

// ---- Mock de fetch (mesmos dados do test.js do Express) ----
globalThis.fetch = async (input, init) => {
  const u = new URL(String(input));
  const value = u.href;
  let data;
  if (u.hostname === "raw.githubusercontent.com") return Response.json({});
  if (u.pathname === "/directoryCams") {
    data = { users: [
      { username: "CamBrasil", countryCode: "br", viewers: 15, age: 26, languages: ["pt", "en"], sexPreference: "gay", broadcastType: "solo", showTags: ["big-cocks|Big Cocks", "muscle|Muscle"], goal: 500, goalBalance: 120, broadcastTime: 67, statusMessage: "Ao vivo teste" },
      { username: "CamFora", countryCode: "us" }
    ] };
    return Response.json(data);
  }
  if (u.pathname === "/api/front/models") {
    data = { models: [
      { username: "StripBrasil", country: "br", status: "public", id: 123, viewersCount: 47, previewUrlThumbBig: "https://static-proxy.strpst.com/thumb.jpg" },
      { username: "StripFora", country: "us", status: "public", id: 456, viewersCount: 12 },
      { username: "StripCaribe", country: "do", status: "public", id: 789, viewersCount: 9 },
      { username: "StripSemPais", country: "", status: "public", id: 101, viewersCount: 5 }
    ] };
    return Response.json(data);
  }
  if (u.pathname.includes("/user-ids/")) return Response.json({ id: 123 });
  if (u.pathname.endsWith("/cam")) {
    if (globalThis.__failCamAll) throw new Error("HTTP 403 em " + value);
    if (globalThis.__failCamById && value.includes("/models/123/cam")) throw new Error("HTTP 404 em " + value);
    data = { user: { user: { previewUrl: "https://static-proxy.strpst.com/test.jpg", age: 35, languages: ["pt", "es", "en"], interestedIn: "interestedInEverybody", bodyType: "bodyTypeAverage", ethnicity: "ethnicityLatino", interests: ["gym", "bars"], favoritedCount: 149, publicActivities: ["doMasturbation"], description: "Sobre mim teste", country: "br" } } };
    return Response.json(data);
  }
  // Página pública do perfil do Stripchat (fallback da bio quando o /cam dá 403).
  if (u.hostname === "stripchat.com" && /^\/[A-Za-z0-9_]+$/.test(u.pathname)) {
    const nome = u.pathname.slice(1);
    const html = '<script>window.__PRELOADED_STATE__ = {"viewCam":{"model":{"username":"' + nome + '","age":29,"languages":["en"],"interestedIn":"interestedInEverybody","bodyType":"bodyTypeThin","ethnicity":"ethnicityLatino","hairColor":"hairColorBrown","eyeColor":"eyeColorBlack","interests":["gym"],"favoritedCount":77,"publicActivities":["doMasturbation"],"description":"Bio da página","country":"co","status":"public"}}}</script>';
    return new Response(html, { headers: { "Content-Type": "text/html" } });
  }
  if (u.pathname.endsWith("/streamInfo")) return Response.json({ cdnURL: "https://example.test/live.m3u8" });
  if (u.pathname === "/api/public/affiliates/onlinerooms/") {
    if (globalThis.__emptyAffiliate) return Response.json({ count: 0, results: [] });
    data = { count: 5, results: [
      { username: "CbBrasil", gender: "m", country: "br", num_users: 30, room_subject: "Ao vivo teste", tags: ["gay"], current_show: "public", image_url: "https://example.test/cb.jpg", age: 26, num_followers: 65931, spoken_languages: "español", seconds_online: 29932, display_name: "Stiven", is_hd: true },
      { username: "CbFora", gender: "m", country: "us", num_users: 12, room_subject: "", tags: [], current_show: "public", image_url: "https://example.test/cb2.jpg" },
      { username: "CbSemPais", gender: "m", country: "", num_users: 5, room_subject: "", tags: [], current_show: "public", image_url: "" },
      { username: "CbLink", gender: "m", country: "us", num_users: 8, room_subject: "", tags: [], current_show: "public", image_url: "", display_name: "https://fansly.com/cb_link" },
      { username: "CbMulher", gender: "f", country: "br", num_users: 99, room_subject: "", tags: [], current_show: "public", image_url: "" }
    ] };
    return Response.json(data);
  }
  if (u.pathname === "/api/ts/roomlist/room-list/") {
    data = { total_count: 3, rooms: [
      { username: "CbBrasil", country: "br", num_users: 30, room_subject: "Ao vivo teste", tags: ["gay"], current_show: "public", img: "https://example.test/cb.jpg" },
      { username: "CbFora", country: "us", num_users: 12, room_subject: "", tags: [], current_show: "public", img: "https://example.test/cb2.jpg" },
      { username: "CbSemPais", country: "", num_users: 5, room_subject: "", tags: [], current_show: "public", img: "" }
    ] };
    return Response.json(data);
  }
  if (u.hostname === "duckurbate.xyz") {
    if (globalThis.__failDuck) throw new Error("HTTP 502 em " + value);
    data = { streams: [
      { name: "🔗 Room", title: "Open her room on chaturbate.com", externalUrl: "https://chaturbate.com/in/?room=CbDuck" },
      { name: "🟢 Direct", title: "Sans proxy", url: "https://edge1-sof.live.mmcdn.com/v1/edge/streams/origin.CbBrasil/llhls.m3u8?token=test" },
      { name: "🔴 Live", title: "Via proxy", url: "https://duckurbate.xyz/p/abc.m3u8" },
      { name: "💛 Support", title: "A coffee keeps the servers on", externalUrl: "https://ko-fi.com/pgxduck" }
    ], directUrl: "https://edge1-sof.live.mmcdn.com/v1/edge/streams/origin.CbBrasil/llhls.m3u8?token=test" };
    return Response.json(data);
  }
  if (u.pathname.includes("/chatvideocontext/")) {
    return Response.json({ hls_source: "https://example.test/chaturbate.m3u8", room_title: "Ao vivo teste", num_viewers: 30, room_status: "public" });
  }
  // HLS do mmcdn (Chaturbate): master e media playlist do nosso proxy.
  if (u.hostname.endsWith(".live.mmcdn.com")) {
    if (u.pathname.endsWith("/llhls.m3u8")) {
      return new Response("#EXTM3U\n#EXT-X-VERSION:6\n#EXT-X-MEDIA:TYPE=AUDIO,GROUP-ID=\"audio\",NAME=\"Audio\",DEFAULT=YES,URI=\"/v1/edge/streams/origin.CbBrasil/chunklist_5.m3u8\"\n#EXT-X-STREAM-INF:BANDWIDTH=1000\nchunklist_5.m3u8\n");
    }
    if (u.pathname.includes("/chunklist_")) {
      return new Response("#EXTM3U\n#EXT-X-VERSION:6\n#EXT-X-MAP:URI=\"init.mp4\"\n#EXTINF:5,\nseg_1.m4s\n#EXTINF:5,\nhttps://edge1-sof.live.mmcdn.com/v1/edge/streams/origin.CbBrasil/seg_2.m4s\n#EXTINF:5,\n/v1/edge/streams/origin.CbBrasil/seg_3.m4s\n");
    }
  }
  if (u.hostname === "snapshots.xcdnpro.com") {
    return new Response(new Uint8Array([255, 216, 255, 1]), { headers: { "Content-Type": "image/jpeg" } });
  }
  if (u.hostname === "static-proxy.strpst.com") {
    return new Response(new Uint8Array([137, 80, 78, 71, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]), { headers: { "Content-Type": "image/png" } });
  }
  if (u.hostname === "edge-hls.doppiocdn.com" && u.pathname.endsWith("/master/123_auto.m3u8")) {
    return new Response("#EXTM3U\n#EXT-X-MOUFLON:PSCH:v2:Zokee2OhPh9kugh4\n#EXT-X-STREAM-INF:BANDWIDTH=1000\nhttps://edge-hls.doppiocdn.com/hls/123/720/index.m3u8\n");
  }
  if (u.hostname === "edge-hls.doppiocdn.com" && u.pathname.endsWith("/720/index.m3u8")) {
    return new Response(globalThis.__mediaPlaylist || "#EXTM3U\n#EXT-X-KEY:METHOD=AES-128,URI=\"key.bin\"\n#EXTINF:5,\n../segment.ts\n");
  }
  throw new Error("Requisição inesperada: " + value);
};

const worker = (await import("./worker.mjs")).default;
let checks = 0;
const req = async (path, method = "GET") => worker.fetch(new Request("https://gtv.test" + path, { method }), {});
const getJson = async (path, method) => (await req(path, method)).json();

// ---- Básico: health, manifesto, logo, CORS/HEAD ----
let r = await req("/health");
assert.equal((await r.json()).ok, true); checks++;
const manifest = await getJson("/manifest.json");
assert.equal(manifest.id, "community.gtv"); checks++;
assert.equal(manifest.version, "1.5.8"); checks++;
assert.equal(manifest.name, "G-TV"); checks++;
assert.deepEqual(manifest.idPrefixes, ["cam4:", "stripchat:", "chaturbate:"]); checks++;
assert.equal(manifest.catalogs.length, 3); checks++;
assert.equal(manifest.behaviorHints.adult, true); checks++;
const cam4Cat = manifest.catalogs.find((c) => c.id === "cam4");
const stripCat = manifest.catalogs.find((c) => c.id === "stripchat");
const cbCat = manifest.catalogs.find((c) => c.id === "chaturbate");
assert.ok(cam4Cat && stripCat && cbCat, "3 catálogos"); checks++;
const genreOpts = (c) => c.extra.find((e) => e.name === "genre").options;
assert.equal(genreOpts(cam4Cat).length, 235, "Gênero CAM4 = 235 países"); checks++;
assert.equal(genreOpts(stripCat).length, 89, "Gênero Stripchat = 89 opções"); checks++;
assert.equal(genreOpts(cbCat).length, 54, "Gênero Chaturbate = 54 opções"); checks++;
assert.ok(genreOpts(cam4Cat).includes("🇧🇷 Brasil") && genreOpts(cam4Cat).includes("🇦🇳 Antilhas Holandesas")); checks++;
assert.ok(genreOpts(stripCat).includes("Caribenho") && genreOpts(stripCat).includes("Centro-americano") && genreOpts(stripCat).includes("🇺🇳 Indefinido")); checks++;
assert.ok(genreOpts(cbCat).includes("🇺🇳 Indefinido")); checks++;
assert.equal(new Set(genreOpts(cam4Cat)).size, 235); checks++;
assert.equal(new Set(genreOpts(stripCat)).size, 89); checks++;
assert.equal(new Set(genreOpts(cbCat)).size, 54); checks++;
r = await req("/logo.jpeg");
assert.equal(r.headers.get("content-type"), "image/jpeg"); checks++;
assert.ok((await r.arrayBuffer()).byteLength > 1000, "logo embutido"); checks++;
r = await req("/manifest.json", "OPTIONS");
assert.equal(r.status, 204); checks++;
r = await req("/manifest.json", "HEAD");
assert.equal(await r.text(), ""); checks++;

// ---- Catálogos: geral, gênero, busca, paginação ----
let body = await getJson("/catalog/tv/cam4.json");
assert.equal(body.metas.length, 2); checks++;
assert.equal(body.metas[0].id, "cam4:CamBrasil"); checks++;
body = await getJson("/catalog/tv/cam4/genre=Brasil.json");
assert.equal(body.metas.length, 1); checks++;
assert.equal(body.metas[0].name, "CamBrasil"); checks++;
body = await getJson("/catalog/tv/cam4/genre=%F0%9F%87%A7%F0%9F%87%B7%20Brasil.json");
assert.equal(body.metas.length, 1, "Gênero com bandeira filtra igual (CAM4)"); checks++;
assert.equal(body.metas[0].name, "CamBrasil"); checks++;
body = await getJson("/catalog/tv/cam4/genre=Estados%20Unidos.json");
assert.equal(body.metas.length, 1); checks++;
assert.equal(body.metas[0].name, "CamFora"); checks++;
body = await getJson("/catalog/tv/cam4/search=cambrasil.json");
assert.equal(body.metas.length, 1); checks++;
body = await getJson("/catalog/tv/cam4/skip=100.json");
assert.equal(body.metas.length, 0); checks++;
body = await getJson("/catalog/tv/cam4/genre=Pa%C3%ADs%20Que%20N%C3%A3o%20Existe.json");
assert.equal(body.metas.length, 0); checks++;
body = await getJson("/catalog/tv/stripchat.json");
assert.equal(body.metas.length, 4); checks++;
assert.equal(body.metas[0].id, "stripchat:StripBrasil"); checks++;
body = await getJson("/catalog/tv/stripchat/genre=Caribenho.json");
assert.deepEqual(body.metas.map((m) => m.name), ["StripCaribe"]); checks++;
body = await getJson("/catalog/tv/stripchat/genre=Indefinido.json");
assert.deepEqual(body.metas.map((m) => m.name), ["StripSemPais"]); checks++;
body = await getJson("/catalog/tv/stripchat/genre=Brasil.json");
assert.deepEqual(body.metas.map((m) => m.name), ["StripBrasil"]); checks++;
body = await getJson("/catalog/tv/chaturbate.json");
assert.equal(body.metas.length, 4); checks++;
assert.equal(body.metas[0].id, "chaturbate:CbBrasil"); checks++;
body = await getJson("/catalog/tv/chaturbate/genre=Brasil.json");
assert.deepEqual(body.metas.map((m) => m.name), ["CbBrasil"]); checks++;
body = await getJson("/catalog/tv/chaturbate/genre=Indefinido.json");
assert.deepEqual(body.metas.map((m) => m.name), ["CbSemPais"]); checks++;
body = await getJson("/catalog/tv/chaturbate/genre=%F0%9F%87%BA%F0%9F%87%B3%20Indefinido.json");
assert.deepEqual(body.metas.map((m) => m.name), ["CbSemPais"], "Gênero 🇺🇳 Indefinido filtra igual"); checks++;
assert.equal(body.metas.length, 1); checks++;

// ---- Bio na meta (3 catálogos) ----
let meta = await getJson("/meta/tv/cam4%3ACamBrasil.json");
assert.ok(meta.meta.description.includes("Idade: 26")); checks++;
assert.ok(meta.meta.description.includes("Idiomas: Português, Inglês")); checks++;
assert.ok(meta.meta.description.includes("Atração: Homens")); checks++;
assert.ok(meta.meta.description.includes("Tags: Big Cocks, Muscle")); checks++;
assert.ok(meta.meta.description.includes("Meta: 500 tokens")); checks++;
assert.ok(meta.meta.description.includes("Online há 1h07")); checks++;
meta = await getJson("/meta/tv/stripchat%3AStripBrasil.json");
assert.ok(meta.meta.description.includes("Idade: 35")); checks++;
assert.ok(meta.meta.description.includes("Idiomas: Português, Espanhol, Inglês")); checks++;
assert.ok(meta.meta.description.includes("Corpo: Mediano")); checks++;
assert.ok(meta.meta.description.includes("Etnia: Latino")); checks++;
assert.ok(meta.meta.description.includes("Interesses: Academia, Bares")); checks++;
assert.ok(meta.meta.description.includes("Faz: Masturbação")); checks++;
assert.ok(meta.meta.description.includes("Sobre mim teste")); checks++;
// Bio do Stripchat: /cam por id falha, cai no /cam por username.
globalThis.__failCamById = true;
meta = await getJson("/meta/tv/stripchat%3AStripFora.json");
assert.ok(meta.meta.description.includes("Idade: 35")); checks++;
assert.ok(meta.meta.description.includes("Corpo: Mediano")); checks++;
globalThis.__failCamById = false;
// Bio do Stripchat: /cam dá 403 nos dois jeitos, cai na página do perfil (HTML).
globalThis.__failCamAll = true;
meta = await getJson("/meta/tv/stripchat%3AStripSemPais.json");
assert.ok(meta.meta.description.includes("Idade: 29")); checks++;
assert.ok(meta.meta.description.includes("Corpo: Esbelto")); checks++;
assert.ok(meta.meta.description.includes("Olhos: Preto")); checks++;
assert.ok(meta.meta.description.includes("Bio da página")); checks++;
globalThis.__failCamAll = false;
// Bio do Chaturbate: resumo do feed + display_name que é link não aparece.
meta = await getJson("/meta/tv/chaturbate%3ACbBrasil.json");
assert.ok(meta.meta.description.includes("Idade: 26")); checks++;
assert.ok(meta.meta.description.includes("Seguidores: 65.931")); checks++;
assert.ok(meta.meta.description.includes("Idiomas: Espanhol")); checks++;
assert.ok(meta.meta.description.includes("Online há 8h18")); checks++;
assert.ok(meta.meta.description.includes("Tags: #gay")); checks++;
assert.ok(meta.meta.description.includes("Exibido como: Stiven")); checks++;
meta = await getJson("/meta/tv/chaturbate%3ACbLink.json");
assert.ok(!meta.meta.description.includes("Exibido como:"), "display_name link não aparece"); checks++;
assert.ok(!meta.meta.description.includes("fansly"), "link fansly não aparece"); checks++;

// ---- Catálogo Chaturbate: fallback room-list quando o feed de afiliados volta vazio ----
// Instância nova do worker (cache frio): importar com query gera outro módulo.
const workerFrio = (await import("./worker.mjs?cache=frio")).default;
globalThis.__emptyAffiliate = true;
body = await (await workerFrio.fetch(new Request("https://gtv.test/catalog/tv/chaturbate.json"), {})).json();
assert.equal(body.metas.length, 3, "room-list como fallback"); checks++;
globalThis.__emptyAffiliate = false;

// ---- Streams ----
let streams = await getJson("/stream/tv/cam4%3ACamBrasil.json");
assert.equal(streams.streams[0].url, "https://example.test/live.m3u8"); checks++;
streams = await getJson("/stream/tv/stripchat%3AStripBrasil.json");
assert.ok(streams.streams[0].url.endsWith("/StripBrasil/master.m3u8")); checks++;
streams = await getJson("/stream/tv/chaturbate%3ACbBrasil.json");
assert.equal(streams.streams.length, 1, "Chaturbate: uma opção só, o proxy nosso"); checks++;
assert.equal(streams.streams[0].url, "https://gtv.test/chaturbate/proxy/CbBrasil/master.m3u8", "Chaturbate: proxy nosso"); checks++;
globalThis.__failDuck = true;
streams = await getJson("/stream/tv/chaturbate%3ACbBrasil.json");
assert.equal(streams.streams.length, 1, "Chaturbate: sem o Duckurbate, o proxy continua"); checks++;
assert.equal(streams.streams[0].url, "https://gtv.test/chaturbate/proxy/CbBrasil/master.m3u8", "Chaturbate: proxy nosso"); checks++;
globalThis.__failDuck = false;

// ---- Proxy HLS do Chaturbate ----
r = await req("/chaturbate/proxy/CbBrasil/master.m3u8");
assert.equal(r.status, 200, "proxy master: 200"); checks++;
assert.equal(r.headers.get("content-type"), "application/vnd.apple.mpegurl", "proxy master: content-type"); checks++;
let masterText = await r.text();
assert.ok(masterText.startsWith("#EXTM3U"), "proxy master: playlist"); checks++;
assert.ok(masterText.includes("/chaturbate/proxy/CbBrasil/media?u="), "proxy master: media reescrita p/ o proxy"); checks++;
assert.ok(!masterText.split("\n").some(l => l.trim() === "chunklist_5.m3u8"), "proxy master: sem linha relativa solta"); checks++;
assert.ok(!masterText.includes('URI="/v1/'), "proxy master: sem URI relativa"); checks++;
const cbMediaUrl = masterText.match(/\/chaturbate\/proxy\/CbBrasil\/media\?u=([^"\s]+)/)[1];
r = await req("/chaturbate/proxy/CbBrasil/media?u=" + cbMediaUrl);
assert.equal(r.status, 200, "proxy media: 200"); checks++;
let mediaText = await r.text();
assert.ok(mediaText.startsWith("#EXTM3U"), "proxy media: playlist"); checks++;
assert.ok(mediaText.includes("https://edge1-sof.live.mmcdn.com/v1/edge/streams/origin.CbBrasil/seg_1.m4s"), "proxy media: segmento relativizado virou absoluto (direto do mmcdn)"); checks++;
assert.ok(mediaText.includes("https://edge1-sof.live.mmcdn.com/v1/edge/streams/origin.CbBrasil/seg_2.m4s"), "proxy media: segmento absoluto mantido"); checks++;
assert.ok(mediaText.includes("https://edge1-sof.live.mmcdn.com/v1/edge/streams/origin.CbBrasil/seg_3.m4s"), "proxy media: segmento com caminho absoluto não dobra o caminho"); checks++;
assert.ok(!mediaText.includes("origin.CbBrasil//v1/"), "proxy media: sem caminho dobrado"); checks++;
r = await req("/chaturbate/proxy/CbBrasil/media?u=https%3A%2F%2Fevil.example%2Fx.m3u8");
assert.equal(r.status, 403, "proxy media: host fora do mmcdn é barrado"); checks++;

// ---- Imagens ----
r = await req("/cam4/imagem/CamBrasil.jpg");
assert.equal(r.status, 200); checks++;
assert.equal(r.headers.get("content-type"), "image/jpeg"); checks++;
r = await req("/stripchat/imagem/StripBrasil.jpg");
assert.equal(r.status, 200); checks++;

// ---- Proxy HLS do Stripchat (master + media com decrypt MOUFLON V2) ----
r = await req("/stripchat/proxy/StripBrasil/master.m3u8");
const master = await r.text();
assert.ok(master.includes("https://gtv.test/stripchat/proxy/StripBrasil/media?u=")); checks++;
assert.ok(!master.includes("MOUFLON"), "master sem tags MOUFLON"); checks++;
const mediaUrl = new URL(master.split("\n").find((x) => x.startsWith("https:")));
// Media playlist com token MOUFLON criptografado (pkey Zokee2OhPh9kugh4 -> Quean4cai9boJa5a).
const pdkey = "Quean4cai9boJa5a";
const plain = "seg123.ts";
const hash = createHash("sha256").update(pdkey, "utf8").digest();
const plainBuf = Buffer.from(plain, "utf8");
const encBuf = Buffer.alloc(plainBuf.length);
for (let i = 0; i < plainBuf.length; i++) encBuf[i] = plainBuf[i] ^ hash[i % hash.length];
const encoded = Buffer.from(encBuf).toString("base64").split("").reverse().join("");
globalThis.__mediaPlaylist = "#EXTM3U\n#EXT-X-MOUFLON:URI:https://edge-hls.doppiocdn.com/hls/123/720/abc_" + encoded + "_x.mp4\n#EXTINF:5,\nmedia.mp4\n";
r = await req(mediaUrl.pathname + mediaUrl.search);
const mediaBody = await r.text();
assert.ok(mediaBody.includes(plain), "media decriptada traz o segmento real"); checks++;
assert.ok(!mediaBody.includes("MOUFLON"), "media sem tags MOUFLON"); checks++;
assert.ok(!mediaBody.includes("media.mp4"), "placeholder media.mp4 substituído"); checks++;
globalThis.__mediaPlaylist = undefined;
r = await req("/stripchat/proxy/X/media?u=https%3A%2F%2Fevil.example%2Fx");
assert.equal(r.status, 403, "proxy bloqueia host fora da lista"); checks++;

// ---- Roteamento: tipo inválido e 404 ----
body = await getJson("/catalog/movie/cam4.json");
assert.equal(body.metas.length, 0); checks++;
r = await req("/missing");
assert.equal(r.status, 404); checks++;

console.log("OK: " + checks + " verificações passaram (mock, sem rede externa).");
