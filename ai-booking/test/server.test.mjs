import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { createApp, fileStore, loadShop } from "../server.mjs";
import { addDays, kst, weekday } from "../engine.js";

const SAMPLE = new URL("../shop.sample.json", import.meta.url).pathname;
const token = "t".repeat(32);

test("예시 정보로는 실제 서버가 켜지지 않는다", () => assert.throws(() => loadShop(SAMPLE), /예시 매장 정보/));

test("AI가 접속해 신청하고, 엘쌤이 승인하고, 손님이 취소한다", async (t) => {
  const file = join(mkdtempSync(join(tmpdir(), "bk-")), "b.json");
  const app = createApp({ shop: loadShop(SAMPLE, true), store: fileStore(file, 90), ownerToken: token });
  await new Promise((r) => app.listen(0, r));
  t.after(() => app.close());
  const base = `http://localhost:${app.address().port}`;
  const ai = new Client({ name: "test", version: "1" });
  await ai.connect(new StreamableHTTPClientTransport(new URL(`${base}/mcp`)));
  t.after(() => ai.close());
  const call = async (name, args = {}) => { const r = await ai.callTool({ name, arguments: args }); return { bad: !!r.isError, text: r.content[0].text, v: r.structuredContent }; };
  const owner = (path, body, key = token) => fetch(`${base}/owner/api/${path}`, { method: body ? "POST" : "GET", headers: { authorization: `Bearer ${key}` }, body: body && JSON.stringify(body) });

  assert.deepEqual((await ai.listTools()).tools.map((x) => x.name).sort(), ["cancel_booking", "find_open_times", "get_booking", "get_salon_info", "request_booking"]);
  assert.equal((await call("get_salon_info")).v.services.length, 5);

  let day = addDays(kst().date, 2); while (weekday(day) !== 3) day = addDays(day, 1);
  assert.ok((await call("find_open_times", { service_id: "cut", date_from: day })).v.days[0].open.includes("11:00"));

  const want = { service_id: "cut", date: day, start: "11:00", name: "김테스트", phone: "010-5550-1234" };
  assert.ok((await call("request_booking", want)).bad, "동의 없이는 신청되지 않는다");
  const a = await call("request_booking", { ...want, customer_agreed: true });
  assert.equal(a.v.confirmed, false);
  assert.ok((await call("request_booking", { ...want, phone: "01055509999", customer_agreed: true })).bad, "같은 시간은 두 번 받지 않는다");

  const seen = (await call("find_open_times", { service_id: "cut", date_from: day })).text;
  assert.ok(!seen.includes("김테스트") && !seen.includes("5550"), "다른 손님 정보가 새지 않는다");
  assert.ok((await call("get_booking", { code: a.v.code, phone_last4: "0000" })).bad);

  assert.equal((await owner("bookings", null, "wrong")).status, 401);
  assert.equal((await (await owner("bookings")).json())[0].name, "김테스트");
  assert.equal((await owner("decide", { code: a.v.code, accept: true, reply: "조심히 오세요" })).status, 200);
  const b = await call("get_booking", { code: a.v.code, phone_last4: "1234" });
  assert.equal(b.v.confirmed, true);
  assert.match(b.v.message, /조심히 오세요/);

  assert.equal((await call("cancel_booking", { code: a.v.code, phone_last4: "1234" })).v.status, "cancelled");
  assert.equal(JSON.parse(readFileSync(file)).length, 1);
  assert.match(await (await fetch(base)).text(), /application\/ld\+json/);
  assert.equal((await fetch(`${base}/mcp`, { method: "POST", body: "x".repeat(200_000) })).status, 413);
});

test("보관 기간이 지난 예약은 지운다", () => {
  const s = fileStore(join(mkdtempSync(join(tmpdir(), "bk-")), "b.json"), 90);
  s.save({ code: "OLD", date: addDays(kst().date, -91) });
  assert.equal(s.all().length, 0);
});
