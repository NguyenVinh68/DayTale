import { useEffect, useRef, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Icon } from "./Icon";

type Mode = "focus" | "short" | "long";
interface TimerState { mode: Mode; seconds: number; running: boolean; endsAt: number | null; cycle: number }

const KEY = "daytale-focus-v1";
const MINUTES: Record<Mode, number> = { focus: 25, short: 5, long: 15 };
const LABEL: Record<Mode, string> = { focus: "Lặn sâu", short: "Nghỉ ngắn", long: "Nghỉ dài" };
const fresh = (mode: Mode, cycle = 0): TimerState => ({ mode, seconds: MINUTES[mode] * 60, running: false, endsAt: null, cycle });

function load(): TimerState {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return fresh("focus");
    const s = JSON.parse(raw) as TimerState;
    if (!(s.mode in MINUTES) || !Number.isFinite(s.seconds)) return fresh("focus");
    // Khôi phục theo mốc thời gian: tải lại trang không làm lệch đồng hồ
    if (s.running && s.endsAt) s.seconds = Math.max(0, Math.ceil((s.endsAt - Date.now()) / 1000));
    return s;
  } catch {
    return fresh("focus");
  }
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
  const finishRef = useRef(onFinish);
  finishRef.current = onFinish;

  useEffect(() => {
    try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* bỏ qua */ }
  }, [s]);

  useEffect(() => {
    if (!s.running || !s.endsAt) return;
    const endsAt = s.endsAt;
    const id = window.setInterval(() => {
      const left = Math.max(0, Math.ceil((endsAt - Date.now()) / 1000));
      if (left > 0) {
        setS((c) => (c.seconds === left ? c : { ...c, seconds: left }));
        return;
      }
      window.clearInterval(id);
      chime();
      setS((c) => {
        if (c.mode === "focus") {
          const cycle = c.cycle + 1;
          const next: Mode = cycle % 4 === 0 ? "long" : "short";
          finishRef.current(`Xong một phiên lặn sâu! Nghỉ ${MINUTES[next]} phút nhé.`);
          return fresh(next, cycle);
        }
        finishRef.current("Hết giờ nghỉ — quay lại câu chuyện thôi.");
        return fresh("focus", c.cycle);
      });
    }, 250);
    return () => window.clearInterval(id);
  }, [s.running, s.endsAt]);

  const total = MINUTES[s.mode] * 60;
  const progress = 1 - s.seconds / total;
  const mm = String(Math.floor(s.seconds / 60)).padStart(2, "0");
  const ss = String(s.seconds % 60).padStart(2, "0");
  const R = 54;
  const C = 2 * Math.PI * R;

  const start = () => setS((c) => ({ ...c, running: true, endsAt: Date.now() + c.seconds * 1000 }));
  const pause = () => setS((c) => ({ ...c, running: false, endsAt: null }));
  const reset = () => setS((c) => fresh(c.mode, c.cycle));
  const skip = () => setS((c) => (c.mode === "focus" ? fresh((c.cycle + 1) % 4 === 0 ? "long" : "short", c.cycle + 1) : fresh("focus", c.cycle)));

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
            <span>Phiên {s.cycle % 4 + 1}/4</span>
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
