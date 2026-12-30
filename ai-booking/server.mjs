// 엘쌤 예약 서버. ChatGPT, Claude처럼 MCP를 쓰는 AI가 /mcp 로 접속한다.
// 실행: SHOP_FILE=private/shop.json DATA_FILE=private/bookings.json OWNER_TOKEN=... npm start
import http from "node:http";
import { readFileSync, writeFileSync, renameSync, existsSync, mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { createHash, timingSafeEqual } from "node:crypto";
import { fileURLToPath } from "node:url";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";
import * as E from "./engine.js";

const MAX_WAITING = 40; // 답을 기다리는 신청이 이만큼 쌓이면 새 신청을 받지 않는다
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const DAYS = ["일", "월", "화", "수", "목", "금", "토"];

/** 예약 저장소. 한 프로세스에서만 쓴다(서버를 여러 대로 늘리려면 DB로 바꿔야 한다). */
export function fileStore(file, keepDays) {
  let list = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
  const live = () => {
    const limit = E.addDays(E.kst().date, -keepDays);
    return list.filter((b) => b.date >= limit); // 보관 기간이 지난 개인정보는 지운다
  };
  return {
    all: live,
    save(b) {
      const next = live();
      const i = next.findIndex((x) => x.code === b.code);
      if (i < 0) next.push(b); else next[i] = b;
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(`${file}.tmp`, JSON.stringify(next, null, 1), { mode: 0o600 });
      renameSync(`${file}.tmp`, file);
      list = next;
    },
  };
}

const publicInfo = (shop) => ({
  shop: shop.name, designer: shop.designer, intro: shop.intro || null,
  address: shop.address || null, phone: shop.phone || null,
  hours: Object.fromEntries(DAYS.map((d, i) => [d, shop.hours[i] ? shop.hours[i].join("~") : "휴무"])),
  break: shop.lunch ? shop.lunch.join("~") : null,
  services: shop.services.map((s) => ({ service_id: s.id, name: s.name, price: E.won(s.price), minutes: s.minutes, about: s.about || null })),
  rules: "가격은 시작 가격이며 모발 상태에 따라 달라질 수 있음. 신청 후 디자이너가 승인해야 확정됨. 값이 null이면 확인되지 않은 정보이므로 매장에 문의하도록 안내할 것.",
});

const publicBooking = (shop, b) => ({
  code: b.code, status: b.status, confirmed: b.status === "confirmed",
  service: b.service, date: b.date, start: b.start, end: b.end, message: E.customerMessage(shop, b),
});

export function mcpServer(shop, store) {
  const s = new McpServer({ name: "happynian-booking", version: "0.1.0" }, {
    instructions: `${shop.name} ${shop.designer}의 예약 도구입니다. 가격, 시간, 매장 정보는 도구가 준 값만 전하세요. 예약은 신청으로 접수되고, 디자이너가 승인해야 확정됩니다.`,
  });
  const out = (v) => ({ content: [{ type: "text", text: JSON.stringify(v) }], structuredContent: v });
  const err = (reason, more = {}) => ({ isError: true, content: [{ type: "text", text: JSON.stringify({ error: reason, ...more }) }] });
  const read = { readOnlyHint: true, openWorldHint: false };
  const date = z.string().describe("한국 날짜, YYYY-MM-DD");

  s.registerTool("get_salon_info", {
    title: "매장과 시술 안내", annotations: read, inputSchema: {},
    description: `${shop.name} ${shop.designer}의 시술 메뉴, 시작 가격, 소요 시간, 영업시간, 위치를 알려준다. 예약 전에 service_id를 여기서 확인한다.`,
  }, () => out({ today: E.kst().date, ...publicInfo(shop) }));

  s.registerTool("find_open_times", {
    title: "빈 시간 찾기", annotations: read,
    description: "시술 하나를 받을 수 있는 시작 시각을 날짜별로 찾는다. 한 번에 최대 7일.",
    inputSchema: { service_id: z.string(), date_from: date, days: z.number().int().min(1).max(7).default(1) },
  }, ({ service_id, date_from, days }) => {
    if (!shop.services.some((x) => x.id === service_id)) return err("없는 시술입니다. get_salon_info로 service_id를 확인하세요.");
    if (!E.validDate(date_from)) return err("날짜 형식이 올바르지 않습니다. 예: 2027-01-15");
    const list = store.all();
    return out({
      days: Array.from({ length: days }, (_, i) => {
        const d = E.addDays(date_from, i);
        const r = E.openSlots(shop, list, service_id, d);
        return { date: d, label: E.dateLabel(d), open: r.slots ?? [], note: r.reason ?? null };
      }),
    });
  });

  s.registerTool("request_booking", {
    title: "예약 신청", annotations: { readOnlyHint: false, destructiveHint: false, idempotentHint: false, openWorldHint: false },
    description: "예약을 신청한다. 부르기 전에 시술, 날짜, 시각, 성함, 연락처를 손님에게 다시 보여 주고 동의를 받아야 한다. 결과는 확정이 아니라 승인 대기이다.",
    inputSchema: {
      service_id: z.string(), date, start: z.string().describe("시작 시각, HH:MM"),
      name: z.string().describe("예약하는 분 성함"), phone: z.string().describe("예약 안내를 받을 휴대전화 번호"),
      memo: z.string().max(300).optional().describe("원하는 스타일, 최근 시술 이력 등 손님이 전해 달라고 한 내용만"),
      customer_agreed: z.literal(true).describe("손님이 위 내용과, 예약 안내에 이름과 연락처를 쓰는 데 동의했을 때만 true"),
    },
  }, (a) => {
    const list = store.all();
    if (list.filter((b) => b.status === "requested").length >= MAX_WAITING) return err("지금은 신청이 많아 새로 받지 못합니다. 매장으로 문의해 주세요.");
    const r = E.requestBooking(shop, list, { serviceId: a.service_id, date: a.date, start: a.start, name: a.name, phone: a.phone, memo: a.memo, via: "mcp" });
    if (!r.ok) return err(r.reason, r.slots ? { open_times: r.slots } : {});
    store.save(r.booking);
    return out(publicBooking(shop, r.booking));
  });

  const key = { code: z.string().describe("예약번호 6자리"), phone_last4: z.string().describe("예약한 연락처 뒤 4자리") };
  const NOT_FOUND = "예약번호와 연락처 뒤 4자리가 맞는 예약이 없습니다.";

  s.registerTool("get_booking", {
    title: "예약 확인", annotations: read, inputSchema: key,
    description: "예약 신청이 승인되었는지 확인한다.",
  }, ({ code, phone_last4 }) => {
    const b = E.findBooking(store.all(), code, phone_last4);
    return b ? out(publicBooking(shop, b)) : err(NOT_FOUND);
  });

  s.registerTool("cancel_booking", {
    title: "예약 취소", annotations: { readOnlyHint: false, destructiveHint: true, idempotentHint: true, openWorldHint: false }, inputSchema: key,
    description: "예약을 취소한다. 되돌릴 수 없으므로 손님에게 취소할 예약을 다시 확인한 뒤 부른다.",
  }, ({ code, phone_last4 }) => {
    const b = E.findBooking(store.all(), code, phone_last4);
    if (!b) return err(NOT_FOUND);
    const r = E.cancel(b);
    if (!r.ok) return err(r.reason);
    store.save(r.booking);
    return out(publicBooking(shop, r.booking));
  });
  return s;
}

/** 검색엔진과 AI가 읽는 공개 소개 페이지 */
function homePage(shop) {
  const names = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const ld = {
    "@context": "https://schema.org", "@type": "HairSalon", name: `${shop.name} ${shop.designer}`,
    ...(shop.intro && { description: shop.intro }), ...(shop.address && { address: shop.address }), ...(shop.phone && { telephone: shop.phone }),
    openingHoursSpecification: names.flatMap((n, i) => shop.hours[i] ? [{ "@type": "OpeningHoursSpecification", dayOfWeek: n, opens: shop.hours[i][0], closes: shop.hours[i][1] }] : []),
    hasOfferCatalog: { "@type": "OfferCatalog", name: "시술 메뉴", itemListElement: shop.services.map((s) => ({
      "@type": "Offer", itemOffered: { "@type": "Service", name: s.name, description: s.about },
      ...(s.price != null && { priceSpecification: { "@type": "PriceSpecification", minPrice: s.price, priceCurrency: "KRW" } }) })) },
  };
  return `<!doctype html><html lang="ko"><meta charset="utf-8"><meta name="viewport" content="width=device-width">
<title>${esc(shop.name)} ${esc(shop.designer)} 예약</title><meta name="description" content="${esc(shop.intro || `${shop.name} ${shop.designer}의 시술 메뉴와 예약 안내`)}">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>
<style>body{font:17px/1.6 system-ui,sans-serif;max-width:680px;margin:auto;padding:32px 20px;color:#2a0c18}h1{color:#a80f49}li{margin:.4em 0}</style>
<h1>${esc(shop.name)} ${esc(shop.designer)}</h1><p>${esc(shop.intro)}</p>
<h2>시술 메뉴</h2><ul>${shop.services.map((s) => `<li><b>${esc(s.name)}</b> ${esc(E.won(s.price))}, 약 ${s.minutes}분<br>${esc(s.about)}</li>`).join("")}</ul>
<h2>영업시간</h2><ul>${DAYS.map((d, i) => `<li>${d}요일 ${shop.hours[i] ? shop.hours[i].join("~") : "휴무"}</li>`).join("")}</ul>
${shop.address ? `<h2>오시는 곳</h2><p>${esc(shop.address)}</p>` : ""}${shop.phone ? `<p>전화 ${esc(shop.phone)}</p>` : ""}</html>`;
}

const ownerPage = readFileSync(new URL("./owner.html", import.meta.url));

export function createApp({ shop, store, ownerToken }) {
  const hash = (s) => createHash("sha256").update(s).digest();
  const isOwner = (req) => timingSafeEqual(hash(req.headers.authorization ?? ""), hash(`Bearer ${ownerToken}`));
  const send = (res, code, body, type = "application/json; charset=utf-8") => {
    res.writeHead(code, { "content-type": type, "x-content-type-options": "nosniff", "x-frame-options": "DENY", "referrer-policy": "no-referrer", "cache-control": "no-store" });
    res.end(typeof body === "string" || Buffer.isBuffer(body) ? body : JSON.stringify(body));
  };
  const readJson = async (req) => {
    let n = 0; const parts = [];
    for await (const c of req) { if ((n += c.length) > 100_000) throw Object.assign(new Error("너무 큰 요청"), { status: 413 }); parts.push(c); }
    try { return JSON.parse(Buffer.concat(parts).toString()); } catch { throw Object.assign(new Error("JSON 형식이 아닙니다."), { status: 400 }); }
  };

  return http.createServer(async (req, res) => {
    try {
      const { pathname } = new URL(req.url, "http://localhost");
      if (pathname === "/mcp") {
        if (req.method !== "POST") return send(res, 405, { error: "POST만 받습니다." });
        const body = await readJson(req);
        const mcp = mcpServer(shop, store);
        const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
        res.on("close", () => { transport.close(); mcp.close(); });
        await mcp.connect(transport);
        return await transport.handleRequest(req, res, body);
      }
      if (pathname.startsWith("/owner/api/")) {
        if (!isOwner(req)) return send(res, 401, { error: "열쇠가 맞지 않습니다." });
        if (req.method === "GET" && pathname === "/owner/api/bookings") return send(res, 200, store.all().map((b) => ({ ...b, message: E.customerMessage(shop, b) })));
        if (req.method === "POST" && pathname === "/owner/api/decide") {
          const { code, accept, reply } = await readJson(req);
          const b = store.all().find((x) => x.code === code);
          if (!b || typeof accept !== "boolean") return send(res, 400, { error: "신청을 찾지 못했습니다." });
          const r = E.decide(shop, b, accept, reply);
          if (!r.ok) return send(res, 409, { error: r.reason });
          store.save(r.booking);
          return send(res, 200, { ...r.booking, message: E.customerMessage(shop, r.booking) });
        }
      }
      if (req.method === "GET" && pathname === "/owner") return send(res, 200, ownerPage, "text/html; charset=utf-8");
      if (req.method === "GET" && pathname === "/") return send(res, 200, homePage(shop), "text/html; charset=utf-8");
      if (req.method === "GET" && pathname === "/health") return send(res, 200, { ok: true });
      send(res, 404, { error: "없는 주소입니다." });
    } catch (e) {
      if (!e.status) console.error(e);
      if (!res.headersSent) send(res, e.status ?? 500, { error: e.status ? e.message : "서버 오류" });
    }
  });
}

export function loadShop(file, allowSample = false) {
  const shop = JSON.parse(readFileSync(file, "utf8"));
  const errors = E.shopErrors(shop);
  if (shop.sample && !allowSample) errors.push("예시 매장 정보입니다. 실제 메뉴와 가격으로 바꾸고 \"sample\"을 지워 주세요. (시험 실행은 ALLOW_SAMPLE=1)");
  if (errors.length) throw new Error(`매장 정보 확인 필요\n- ${errors.join("\n- ")}`);
  return shop;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { SHOP_FILE = "shop.sample.json", DATA_FILE = "private/bookings.json", OWNER_TOKEN = "", PORT = "8080", ALLOW_SAMPLE } = process.env;
  try {
    if (OWNER_TOKEN.length < 24) throw new Error("OWNER_TOKEN을 24자 이상으로 정해 주세요. 만들기: openssl rand -hex 24");
    const shop = loadShop(SHOP_FILE, ALLOW_SAMPLE === "1");
    createApp({ shop, store: fileStore(DATA_FILE, shop.keepDays ?? 90), ownerToken: OWNER_TOKEN })
      .listen(+PORT, () => console.log(`예약 서버 실행: http://localhost:${PORT}  AI 접속 /mcp  엘쌤 화면 /owner`));
  } catch (e) { console.error(e.message); process.exit(1); }
}
