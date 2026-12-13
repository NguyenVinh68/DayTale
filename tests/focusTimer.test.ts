// Chạy: npm test (node --test, Node ≥ 22.18 tự bỏ kiểu TypeScript). Thời gian là đồng hồ giả truyền vào, không chờ thật.
import { test } from "node:test";
import assert from "node:assert/strict";
import { advance, finishMessage, fresh, pause, restore, start, total, type TimerState } from "../src/components/focusTimerLogic.ts";

const T0 = 1_800_000_000_000;
const json = (v: unknown) => JSON.stringify(v);

test("4 phiên tập trung thì sang nghỉ dài, còn lại nghỉ ngắn", () => {
  let s = fresh("focus");
  const seen: string[] = [];
  for (let i = 0; i < 8; i++) {
    s = advance(s); seen.push(s.mode);       // kết thúc phiên tập trung
    s = advance(s); assert.equal(s.mode, "focus");
  }
  assert.deepEqual(seen, ["short", "short", "short", "long", "short", "short", "short", "long"]);
  assert.equal(s.cycle, 8);
  assert.equal(finishMessage(fresh("focus", 3), advance(fresh("focus", 3))), "Xong một phiên lặn sâu! Nghỉ 15 phút nhé.");
  assert.equal(finishMessage(fresh("short", 1), advance(fresh("short", 1))), "Hết giờ nghỉ — quay lại câu chuyện thôi.");
});

test("bắt đầu, tạm dừng, tiếp tục giữ đúng thời gian còn lại theo mốc kết thúc", () => {
  let s = start(fresh("focus"), T0);
  assert.equal(s.endsAt, T0 + 25 * 60_000);
  assert.equal(start(s, T0 + 5000), s, "bấm bắt đầu lần nữa không dời mốc");
  s = pause(s, T0 + 60_400);                   // 60,4 s đã trôi qua
  assert.deepEqual([s.running, s.endsAt, s.seconds], [false, null, 25 * 60 - 60]);
  s = start(s, T0 + 999_000);                  // tạm dừng lâu không làm mất giây nào
  assert.equal(s.endsAt, T0 + 999_000 + (25 * 60 - 60) * 1000);
});

test("tải lại khi đang chạy: tính lại theo mốc; phiên hết hạn giữ 0 giây để kết thúc đúng một lần", () => {
  const running = { mode: "focus", seconds: 1500, running: true, endsAt: T0 + 90_000, cycle: 2 };
  assert.deepEqual(restore(json(running), T0), { ...running, seconds: 90 });
  const expired = restore(json(running), T0 + 3_600_000);
  assert.deepEqual([expired.running, expired.seconds, expired.cycle, expired.endsAt], [true, 0, 2, T0 + 90_000]);
  // Đồng hồ máy bị lùi: mốc kết thúc không được dài hơn một phiên.
  const far = restore(json({ ...running, endsAt: T0 + 9_999_999_999 }), T0);
  assert.deepEqual([far.seconds, far.endsAt], [total("focus"), T0 + total("focus") * 1000]);
});

test("dữ liệu hỏng: sửa trường hỏng, giữ trường hợp lệ", () => {
  for (const raw of [null, "", "{", "null", "42", '"x"', "[]", json({ mode: "toString" }), json({ mode: "nap", seconds: 10 })])
    assert.deepEqual(restore(raw, T0), fresh("focus"), String(raw));
  const paused: TimerState = { mode: "short", seconds: 120, running: false, endsAt: null, cycle: 5 };
  assert.deepEqual(restore(json(paused), T0), paused, "dữ liệu hợp lệ giữ nguyên");
  assert.deepEqual(restore(json({ ...paused, cycle: -1 }), T0), { ...paused, cycle: 0 });
  assert.deepEqual(restore(json({ ...paused, cycle: "5" }), T0), { ...paused, cycle: 0 });
  assert.deepEqual(restore(json({ ...paused, seconds: "x" }), T0), { ...paused, seconds: 300 });
  assert.deepEqual(restore(json({ ...paused, seconds: 99_999 }), T0), { ...paused, seconds: 300 });
  assert.deepEqual(restore(json({ ...paused, seconds: 12.6 }), T0), { ...paused, seconds: 13 });
  assert.deepEqual(restore(json({ ...paused, seconds: 0 }), T0), { ...paused, seconds: 300 }, "dừng ở 0 giây không tự hoàn thành phiên");
  assert.deepEqual(restore(json({ ...paused, running: true, endsAt: "sau" }), T0), paused, "đang chạy mà mốc hỏng thì coi như tạm dừng");
  assert.deepEqual(restore(json({ ...paused, running: "yes", endsAt: T0 + 5000 }), T0), paused);
});
