// 예약 규칙. 테스트 화면(page/)과 서버(server.mjs)가 같은 파일을 쓴다.
// 날짜는 "YYYY-MM-DD", 시각은 "HH:MM", 모두 한국 시간.

const DAY_NAMES = ["일", "월", "화", "수", "목", "금", "토"];
const OPEN = ["requested", "confirmed"]; // 자리를 차지하는 상태

export const toMin = (t) => {
  const m = /^(\d{1,2}):(\d{2})$/.exec(t ?? "");
  if (!m || +m[1] > 24 || +m[2] > 59) return NaN;
  return +m[1] * 60 + +m[2];
};
export const toTime = (n) => `${String(Math.floor(n / 60)).padStart(2, "0")}:${String(n % 60).padStart(2, "0")}`;

export function kst(d = new Date()) {
  const s = new Date(d.getTime() + 9 * 3600e3).toISOString();
  return { date: s.slice(0, 10), min: toMin(s.slice(11, 16)), stamp: `${s.slice(0, 16)}+09:00` };
}
export function validDate(date) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date ?? "")) return false;
  const d = new Date(`${date}T00:00:00Z`);
  return !isNaN(d) && d.toISOString().slice(0, 10) === date;
}
export const addDays = (date, n) => new Date(Date.parse(`${date}T00:00:00Z`) + n * 864e5).toISOString().slice(0, 10);
export const weekday = (date) => new Date(`${date}T00:00:00Z`).getUTCDay();
export const dateLabel = (date) => `${+date.slice(5, 7)}월 ${+date.slice(8)}일(${DAY_NAMES[weekday(date)]})`;
export const won = (n) => (n == null ? "상담 후 안내" : `${Number(n).toLocaleString("ko-KR")}원부터`);
export const digits = (p) => String(p ?? "").replace(/\D/g, "");

const fail = (reason) => ({ ok: false, reason });
const overlap = (a, b) => a.date === b.date && toMin(a.start) < toMin(b.end) && toMin(b.start) < toMin(a.end);

/** 매장 정보에서 잘못된 곳을 찾는다. 빈 배열이면 정상. */
export function shopErrors(shop) {
  const e = [];
  if (!shop.designer?.trim()) e.push("디자이너 이름이 비었습니다.");
  if (!shop.services?.length) e.push("시술을 하나 이상 넣어 주세요.");
  const ids = new Set();
  for (const s of shop.services ?? []) {
    if (!s.id || ids.has(s.id)) e.push(`시술 "${s.name}"의 id가 없거나 겹칩니다.`);
    ids.add(s.id);
    if (!s.name?.trim()) e.push("이름이 빈 시술이 있습니다.");
    if (!(Number.isInteger(s.minutes) && s.minutes >= 10 && s.minutes <= 600)) e.push(`"${s.name}"의 소요 시간은 10~600분으로 넣어 주세요.`);
    if (s.price != null && !(Number.isInteger(s.price) && s.price >= 0)) e.push(`"${s.name}"의 가격은 숫자로 넣어 주세요.`);
  }
  const span = (r, name) => {
    if (r && !(toMin(r[0]) < toMin(r[1]))) e.push(`${name}의 시작과 끝 시각을 확인해 주세요.`);
  };
  for (let d = 0; d < 7; d++) span(shop.hours?.[d], `${DAY_NAMES[d]}요일`);
  span(shop.lunch, "쉬는 시간");
  if (!Object.values(shop.hours ?? {}).some(Boolean)) e.push("영업하는 요일이 없습니다.");
  return e;
}

const findService = (shop, id) => shop.services.find((s) => s.id === id);

/** 하루의 빈 시작 시각. 다른 손님의 정보는 결과에 넣지 않는다. */
export function openSlots(shop, bookings, serviceId, date, now = new Date()) {
  const s = findService(shop, serviceId);
  if (!s) return fail("없는 시술입니다.");
  if (!validDate(date)) return fail("날짜 형식이 올바르지 않습니다. 예: 2027-01-15");
  const t = kst(now);
  if (date < t.date) return fail("지난 날짜입니다.");
  if (date > addDays(t.date, shop.maxDays)) return fail(`예약은 오늘부터 ${shop.maxDays}일 안에서만 받습니다.`);
  const hours = shop.hours[weekday(date)];
  if (!hours || shop.closedDates?.includes(date)) return fail(`${dateLabel(date)}은 휴무입니다.`);

  const taken = [
    ...bookings.filter((b) => OPEN.includes(b.status)),
    ...(shop.blocks ?? []),
    ...(shop.lunch ? [{ date, start: shop.lunch[0], end: shop.lunch[1] }] : []),
  ];
  const earliest = date === t.date ? t.min : date === addDays(t.date, 1) ? t.min - 1440 : -Infinity;
  const slots = [];
  for (let m = toMin(hours[0]); m + s.minutes <= toMin(hours[1]); m += shop.stepMin) {
    if (m < earliest + shop.leadMin) continue;
    const slot = { date, start: toTime(m), end: toTime(m + s.minutes) };
    if (!taken.some((x) => overlap(slot, x))) slots.push(slot.start);
  }
  return slots.length ? { ok: true, slots } : fail(`${dateLabel(date)}은 ${s.name} 예약이 가능한 시간이 없습니다.`);
}

/** 신청 전 확인용. 저장하지 않는다. */
export function checkBooking(shop, bookings, { serviceId, date, start }, now = new Date()) {
  const r = openSlots(shop, bookings, serviceId, date, now);
  if (!r.ok) return r;
  if (!r.slots.includes(start)) return { ok: false, reason: `${dateLabel(date)} ${start}은 예약할 수 없습니다.`, slots: r.slots };
  const s = findService(shop, serviceId);
  return { ok: true, draft: { serviceId, service: s.name, price: s.price ?? null, date, start, end: toTime(toMin(start) + s.minutes) } };
}

function newCode(bookings) {
  const abc = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
  for (;;) {
    const c = [...crypto.getRandomValues(new Uint32Array(6))].map((n) => abc[n % abc.length]).join("");
    if (!bookings.some((b) => b.code === c)) return c;
  }
}

/** 예약 신청. 디자이너가 승인하기 전까지는 확정이 아니다. */
export function requestBooking(shop, bookings, input, now = new Date()) {
  const name = String(input.name ?? "").trim();
  const phone = digits(input.phone);
  if (!name || name.length > 30) return fail("성함을 30자 안으로 적어 주세요.");
  if (!/^0\d{8,10}$/.test(phone)) return fail("연락처를 확인해 주세요. 예: 010-0000-0000");
  const c = checkBooking(shop, bookings, input, now);
  if (!c.ok) return c;
  const today = kst(now).date;
  const mine = bookings.filter((b) => OPEN.includes(b.status) && b.date >= today && b.phone === phone);
  if (mine.length >= 2) return fail("같은 연락처로 진행 중인 예약이 이미 2건 있습니다. 매장으로 문의해 주세요.");
  const booking = {
    code: newCode(bookings), status: "requested", ...c.draft, name, phone,
    memo: String(input.memo ?? "").trim().slice(0, 300), reply: "",
    via: String(input.via ?? "ai").slice(0, 20), createdAt: kst(now).stamp,
  };
  return { ok: true, booking };
}

/** 디자이너의 승인 또는 거절 */
export function decide(shop, booking, accept, reply = "", now = new Date()) {
  if (booking.status !== "requested") return fail("이미 처리된 신청입니다.");
  if (accept) {
    const t = kst(now);
    if (booking.date < t.date || (booking.date === t.date && toMin(booking.start) < t.min)) return fail("이미 지난 시간입니다.");
    if ((shop.blocks ?? []).some((x) => overlap(booking, x))) return fail("막아 둔 시간과 겹칩니다.");
  }
  return { ok: true, booking: { ...booking, status: accept ? "confirmed" : "declined", reply: String(reply).trim().slice(0, 300), decidedAt: kst(now).stamp } };
}

export function findBooking(bookings, code, last4) {
  const b = bookings.find((x) => x.code === String(code ?? "").trim().toUpperCase());
  return b && /^\d{4}$/.test(last4 ?? "") && b.phone.endsWith(last4) ? b : null;
}

export function cancel(booking, now = new Date()) {
  if (!OPEN.includes(booking.status)) return fail("이미 취소되었거나 거절된 예약입니다.");
  const t = kst(now);
  if (booking.date < t.date || (booking.date === t.date && toMin(booking.start) <= t.min)) return fail("이미 지난 예약입니다.");
  return { ok: true, booking: { ...booking, status: "cancelled", decidedAt: t.stamp } };
}

/** 손님에게 보낼 안내문 */
export function customerMessage(shop, b) {
  const when = `${dateLabel(b.date)} ${b.start}`;
  const head = {
    requested: `${b.name}님, ${when} ${b.service} 예약 신청이 접수되었습니다. 디자이너가 확인한 뒤 확정 안내를 드립니다.`,
    confirmed: `${b.name}님, ${when} ${b.service} 예약이 확정되었습니다.`,
    declined: `${b.name}님, 신청하신 ${when}에는 모시기 어렵게 되었습니다. 다른 시간을 알려 주시면 다시 확인해 드리겠습니다.`,
    cancelled: `${b.name}님, ${when} ${b.service} 예약이 취소되었습니다.`,
  }[b.status];
  return [head, b.reply, b.status === "confirmed" && shop.address ? `오시는 곳: ${shop.address}` : "", `예약번호 ${b.code}`].filter(Boolean).join("\n");
}
