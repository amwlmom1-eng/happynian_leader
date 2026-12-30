import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import * as E from "../engine.js";

const shop = JSON.parse(readFileSync(new URL("../shop.sample.json", import.meta.url)));
const now = new Date("2027-01-05T01:00:00Z"); // 화요일 10:00 KST
const ask = (o = {}) => ({ serviceId: "cut", date: "2027-01-06", start: "11:00", name: "김테스트", phone: "010-5550-1234", ...o });

test("예시 매장 정보에 오류가 없다", () => assert.deepEqual(E.shopErrors(shop), []));
test("잘못된 매장 정보를 잡는다", () => {
  assert.ok(E.shopErrors({ ...shop, services: [{ id: "a", name: "커트", minutes: 0 }] }).length);
  assert.ok(E.shopErrors({ ...shop, hours: { 2: ["20:00", "11:00"] } }).length);
});
test("한국 시간으로 자정을 넘긴다", () => assert.equal(E.kst(new Date("2027-01-04T15:30:00Z")).date, "2027-01-05"));
test("없는 날짜는 거절한다", () => assert.equal(E.openSlots(shop, [], "cut", "2027-02-30", now).ok, false));
test("쉬는 시간과 마감을 넘는 시각은 나오지 않는다", () => {
  const { slots } = E.openSlots(shop, [], "cut", "2027-01-06", now);
  assert.ok(slots.includes("13:00") && slots.includes("15:00") && slots.includes("19:00"));
  for (const t of ["13:30", "14:00", "14:30", "19:30"]) assert.ok(!slots.includes(t), t);
});
test("당일은 세 시간 뒤부터 가능하다", () => assert.equal(E.openSlots(shop, [], "cut", "2027-01-05", now).slots[0], "13:00"));
test("휴무일, 지난 날, 먼 날은 거절한다", () => {
  for (const d of ["2027-01-10", "2027-01-04", "2027-04-01"]) assert.equal(E.openSlots(shop, [], "cut", d, now).ok, false, d);
});
test("신청이 들어온 시간은 승인 전에도 겹쳐 받지 않는다", () => {
  const a = E.requestBooking(shop, [], ask(), now);
  assert.equal(a.booking.status, "requested");
  assert.equal(E.requestBooking(shop, [a.booking], ask({ start: "11:30", phone: "01055509999" }), now).ok, false);
  assert.equal(E.requestBooking(shop, [a.booking], ask({ start: "12:00", phone: "01055509999" }), now).ok, true);
});
test("거절하거나 취소하면 시간이 다시 열린다", () => {
  const a = E.requestBooking(shop, [], ask(), now).booking;
  for (const b of [E.decide(shop, a, false).booking, E.cancel(a, now).booking])
    assert.ok(E.openSlots(shop, [b], "cut", "2027-01-06", now).slots.includes("11:00"));
});
test("승인은 한 번만, 막은 시간과 겹치면 불가", () => {
  const a = E.requestBooking(shop, [], ask(), now).booking;
  const ok = E.decide(shop, a, true, "", now).booking;
  assert.equal(ok.status, "confirmed");
  assert.equal(E.decide(shop, ok, false).ok, false);
  assert.equal(E.decide({ ...shop, blocks: [{ date: a.date, start: "10:30", end: "11:30" }] }, a, true, "", now).ok, false);
});
test("이름과 연락처를 확인하고, 한 연락처는 두 건까지", () => {
  assert.equal(E.requestBooking(shop, [], ask({ name: " " }), now).ok, false);
  assert.equal(E.requestBooking(shop, [], ask({ phone: "123" }), now).ok, false);
  const a = E.requestBooking(shop, [], ask(), now).booking;
  const b = E.requestBooking(shop, [a], ask({ start: "12:00" }), now).booking;
  assert.equal(E.requestBooking(shop, [a, b], ask({ start: "15:00" }), now).ok, false);
});
test("예약 조회는 번호와 뒷자리가 모두 맞아야 한다", () => {
  const a = E.requestBooking(shop, [], ask(), now).booking;
  assert.equal(E.findBooking([a], a.code.toLowerCase(), "1234"), a);
  for (const x of ["9999", "", undefined, "4"]) assert.equal(E.findBooking([a], a.code, x), null);
});
