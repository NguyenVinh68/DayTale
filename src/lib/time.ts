export const DAY_NAMES = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];

const pad = (n: number) => String(n).padStart(2, "0");
export const toKey = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
export const fromKey = (key: string) => {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, m - 1, d);
};
export const addDays = (d: Date, n: number) => {
  const r = new Date(d);
  r.setDate(r.getDate() + n);
  return r;
};
/** Tuần bắt đầu từ thứ Hai */
export const startOfWeek = (d: Date) => {
  const r = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  r.setDate(r.getDate() - ((r.getDay() + 6) % 7));
  return r;
};
export const weekKeys = (d: Date) => Array.from({ length: 7 }, (_, i) => toKey(addDays(startOfWeek(d), i)));
export const todayKey = () => toKey(new Date());

export const formatLong = (key: string) =>
  new Intl.DateTimeFormat("vi-VN", { weekday: "long", day: "numeric", month: "long" }).format(fromKey(key));
export const formatShort = (key: string) =>
  new Intl.DateTimeFormat("vi-VN", { weekday: "short", day: "numeric", month: "numeric" }).format(fromKey(key));

/** Thời điểm bắt đầu của task (ms). Task cả ngày coi như 23:59. */
export const taskMoment = (date: string, time: string) => {
  const d = fromKey(date);
  const [h, m] = (time || "23:59").split(":").map(Number);
  d.setHours(h, m, 0, 0);
  return d.getTime();
};
export const minutesOfDay = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export function greeting(hour: number) {
  if (hour < 5) return "Đêm khuya rồi";
  if (hour < 11) return "Chào buổi sáng";
  if (hour < 13) return "Buổi trưa an lành";
  if (hour < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

/**
 * Ánh xạ giờ thật sang "pha" của bầu trời: 0 = bình minh, ~0.32 = giữa trưa,
 * ~0.55 = hoàng hôn, 1 = đêm. Trước 5h sáng vẫn là đêm.
 */
export function clockPhase(d = new Date()) {
  const h = d.getHours() + d.getMinutes() / 60;
  if (h < 5) return 1;
  const pts: [number, number][] = [[5, 0], [7, 0.12], [12, 0.32], [16.5, 0.5], [18, 0.6], [19.5, 0.8], [21.5, 0.95], [24, 1]];
  for (let i = 1; i < pts.length; i++) {
    const [h0, p0] = pts[i - 1];
    const [h1, p1] = pts[i];
    if (h <= h1) return p0 + ((h - h0) / (h1 - h0)) * (p1 - p0);
  }
  return 1;
}

/** Băm chuỗi thành số nguyên ổn định — dùng để đặt vị trí vì sao cố định cho mỗi task */
export function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}
