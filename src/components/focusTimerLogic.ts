/** Logic thuần của đồng hồ tập trung: không chạm DOM, React hay đồng hồ hệ thống (thời điểm `now` được truyền vào). */
export type Mode = "focus" | "short" | "long";
export interface TimerState { mode: Mode; seconds: number; running: boolean; endsAt: number | null; cycle: number }

export const MINUTES: Record<Mode, number> = { focus: 25, short: 5, long: 15 };
/** Sau mỗi LONG_EVERY phiên tập trung hoàn thành thì nghỉ dài. */
export const LONG_EVERY = 4;

export const total = (mode: Mode) => MINUTES[mode] * 60;
export const fresh = (mode: Mode, cycle = 0): TimerState => ({ mode, seconds: total(mode), running: false, endsAt: null, cycle });
export const secondsLeft = (endsAt: number, now: number, mode: Mode) =>
  Math.min(total(mode), Math.max(0, Math.ceil((endsAt - now) / 1000)));

const isMode = (v: unknown): v is Mode => typeof v === "string" && Object.hasOwn(MINUTES, v);
const isTime = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v);

/**
 * Đọc lại trạng thái đã lưu. Giữ mọi trường còn hợp lệ, chỉ sửa trường hỏng:
 * - không đọc được JSON hoặc chế độ lạ → phiên tập trung mới (không đoán được gì khác);
 * - đang chạy thì tính lại số giây theo mốc kết thúc; phiên đã hết hạn giữ `running` với 0 giây để
 *   đồng hồ kết thúc nó đúng một lần sau khi tải lại;
 * - đang chạy mà mốc kết thúc hỏng → coi như tạm dừng, giữ số giây đã lưu;
 * - mốc kết thúc xa hơn thời lượng phiên (đồng hồ máy bị lùi) → giới hạn về đúng thời lượng.
 */
export function restore(raw: string | null, now: number): TimerState {
  let data: unknown;
  try { data = raw ? JSON.parse(raw) : null; } catch { data = null; }
  if (typeof data !== "object" || data === null) return fresh("focus");
  const d = data as Record<string, unknown>;
  if (!isMode(d.mode)) return fresh("focus");
  const mode = d.mode;
  const cycle = Number.isSafeInteger(d.cycle) && (d.cycle as number) >= 0 ? (d.cycle as number) : 0;
  const stored = isTime(d.seconds) ? Math.min(total(mode), Math.max(0, Math.round(d.seconds))) : total(mode);
  if (d.running === true && isTime(d.endsAt)) {
    const endsAt = Math.min(d.endsAt, now + total(mode) * 1000);
    return { mode, cycle, running: true, endsAt, seconds: secondsLeft(endsAt, now, mode) };
  }
  // Đã dừng ở 0 giây thì bấm Bắt đầu sẽ kết thúc ngay một phiên chưa làm: trả về đủ thời lượng.
  return { mode, cycle, running: false, endsAt: null, seconds: stored > 0 ? stored : total(mode) };
}

/** Phiên kế tiếp khi phiên hiện tại kết thúc (tự động hoặc bấm Chuyển phiên). */
export function advance(s: TimerState): TimerState {
  if (s.mode !== "focus") return fresh("focus", s.cycle);
  const cycle = s.cycle + 1;
  return fresh(cycle % LONG_EVERY === 0 ? "long" : "short", cycle);
}

export function finishMessage(previous: TimerState, next: TimerState): string {
  return previous.mode === "focus"
    ? `Xong một phiên lặn sâu! Nghỉ ${MINUTES[next.mode]} phút nhé.`
    : "Hết giờ nghỉ — quay lại câu chuyện thôi.";
}

export const start = (s: TimerState, now: number): TimerState => (s.running ? s : { ...s, running: true, endsAt: now + s.seconds * 1000 });
/** Tạm dừng giữ số giây còn lại tính theo mốc kết thúc, không theo lần cập nhật giao diện gần nhất. */
export const pause = (s: TimerState, now: number): TimerState =>
  s.running && s.endsAt !== null ? { ...s, running: false, endsAt: null, seconds: Math.max(1, secondsLeft(s.endsAt, now, s.mode)) } : s;
