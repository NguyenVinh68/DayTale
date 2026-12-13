import { useEffect, useEffectEvent, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Icon } from "./Icon";
import { LONG_EVERY, MINUTES, advance, finishMessage, fresh, pause as pauseState, restore, secondsLeft, start as startState, total as totalOf, type Mode, type TimerState } from "./focusTimerLogic";

const KEY = "daytale-focus-v1";
const LABEL: Record<Mode, string> = { focus: "Lặn sâu", short: "Nghỉ ngắn", long: "Nghỉ dài" };

function load(): TimerState {
  let raw: string | null = null;
  try { raw = localStorage.getItem(KEY); } catch { /* localStorage bị chặn: bắt đầu phiên mới */ }
  // Khôi phục theo mốc thời gian: tải lại trang không làm lệch đồng hồ
  return restore(raw, Date.now());
}

/** Tiếng chuông nhẹ bằng Web Audio — không cần file âm thanh */
function chime() {
  try {
    const ctx = new AudioContext();
    [660, 880, 990].forEach((f, i) => {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.15, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.9);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18);
      o.stop(ctx.currentTime + i * 0.18 + 1);
    });
  } catch {
    /* Trình duyệt chặn âm thanh thì bỏ qua */
  }
}

export function FocusTimer({ chapter, onFinish }: { chapter: string | null; onFinish: (msg: string) => void }) {
  const [s, setS] = useState<TimerState>(load);

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* bỏ qua */ }
  }, [s]);

  // Effect event luôn thấy state và onFinish mới nhất mà không làm effect đồng hồ khởi động lại khi component cha render.
  // Chuông và thông báo nằm ở đây, ngoài hàm cập nhật state: StrictMode có thể gọi hàm cập nhật hai lần.
  const finish = useEffectEvent((endsAt: number) => {
    if (!s.running || s.endsAt !== endsAt) return; // phiên này đã kết thúc hoặc đã bị dừng/đặt lại
    const next = advance(s);
    setS(next);
    chime();
    onFinish(finishMessage(s, next));
  });

  useEffect(() => {
    if (!s.running || s.endsAt === null) return;
    const endsAt = s.endsAt;
    const mode = s.mode;
    const id = window.setInterval(() => {
      const left = secondsLeft(endsAt, Date.now(), mode);
      if (left > 0) {
        setS((c) => (c.endsAt !== endsAt || c.seconds === left ? c : { ...c, seconds: left }));
        return;
      }
      window.clearInterval(id);
      finish(endsAt);
    }, 250);
    return () => window.clearInterval(id);
  }, [s.running, s.endsAt, s.mode]);

  const total = totalOf(s.mode);
  const progress = 1 - s.seconds / total;
  const mm = String(Math.floor(s.seconds / 60)).padStart(2, "0");
  const ss = String(s.seconds % 60).padStart(2, "0");
  const R = 54;
  const C = 2 * Math.PI * R;

  const start = () => { const now = Date.now(); setS((c) => startState(c, now)); };
  const pause = () => { const now = Date.now(); setS((c) => pauseState(c, now)); };
  const reset = () => setS((c) => fresh(c.mode, c.cycle));
  const skip = () => setS(advance);

  return (
    <section className={`card focus-card mode-${s.mode}`} aria-labelledby="focus-h">
      <header className="card-head">
        <div>
          <p className="kicker">Giữa trưa</p>
          <h3 id="focus-h">{LABEL[s.mode]}</h3>
        </div>
        <div className="seg" role="radiogroup" aria-label="Chế độ">
          {(Object.keys(MINUTES) as Mode[]).map((m) => (
            <button key={m} role="radio" aria-checked={s.mode === m} className="seg-btn" onClick={() => setS((c) => fresh(m, c.cycle))}>
              {s.mode === m && <motion.span layoutId="focus-seg" className="seg-pill" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
              <span>{MINUTES[m]}′</span>
            </button>
          ))}
        </div>
      </header>

      <div className="focus-body">
        <div className={`focus-dial${s.running ? " running" : ""}`}>
          <svg viewBox="0 0 140 140">
            <circle cx="70" cy="70" r={R} className="dial-track" />
            <motion.circle
              cx="70" cy="70" r={R} className="dial-fill" transform="rotate(-90 70 70)"
              strokeDasharray={C}
              initial={false}
              animate={{ strokeDashoffset: C * (1 - progress) }}
              transition={{ duration: 0.4, ease: "linear" }}
            />
          </svg>
          <div className="dial-text">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.strong key={mm + ss} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: 0.18 }} aria-live="off">
                {mm}:{ss}
              </motion.strong>
            </AnimatePresence>
            <span>Phiên {s.cycle % LONG_EVERY + 1}/{LONG_EVERY}</span>
          </div>
        </div>
        <p className="focus-chapter">
          {chapter ? <>Đang viết: <em>{chapter}</em></> : "Chưa có chương nào đang chờ hôm nay."}
        </p>
        <div className="focus-actions">
          {s.running ? (
            <button className="btn btn-primary" onClick={pause}><Icon name="pause" /> Tạm dừng</button>
          ) : (
            <button className="btn btn-primary" onClick={start}><Icon name="play" /> Bắt đầu</button>
          )}
          <button className="icon-btn" onClick={reset} aria-label="Đặt lại" title="Đặt lại"><Icon name="reset" /></button>
          <button className="icon-btn" onClick={skip} aria-label="Chuyển phiên" title="Chuyển phiên"><Icon name="skip" /></button>
        </div>
      </div>
    </section>
  );
}
