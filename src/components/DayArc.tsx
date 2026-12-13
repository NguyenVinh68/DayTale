import { motion } from "motion/react";
import { CATEGORY_COLOR, type Task } from "../lib/types";
import { minutesOfDay } from "../lib/time";

const START = 5 * 60;
const END = 24 * 60;
const pos = (min: number) => Math.min(1, Math.max(0, (min - START) / (END - START)));
/** Điểm trên cung parabol: x 0..100, y thấp ở hai đầu, cao ở giữa */
const arcPoint = (t: number) => ({ x: 4 + t * 92, y: 46 - Math.sin(t * Math.PI) * 36 });

/** Dòng thời gian hình vòng cung — mặt trời là "bây giờ", các chấm là chương trong ngày */
export function DayArc({ tasks, nowMin, isToday, onPick }: { tasks: Task[]; nowMin: number; isToday: boolean; onPick: (t: Task) => void }) {
  const sun = arcPoint(pos(nowMin));
  const path = Array.from({ length: 41 }, (_, i) => {
    const p = arcPoint(i / 40);
    return `${i ? "L" : "M"}${p.x} ${p.y}`;
  }).join(" ");
  const timed = tasks.filter((t) => t.time);
  return (
    <div className="day-arc">
      <svg viewBox="0 0 100 52" preserveAspectRatio="none" aria-hidden="true">
        <path d={path} className="arc-track" vectorEffect="non-scaling-stroke" />
        {isToday && (
          <motion.path d={path} className="arc-past" vectorEffect="non-scaling-stroke" initial={{ pathLength: 0 }} animate={{ pathLength: pos(nowMin) }} transition={{ duration: 1.6, ease: "easeOut" }} />
        )}
      </svg>
      {isToday && (
        <motion.span className="arc-sun" style={{ left: `${sun.x}%`, top: `${(sun.y / 52) * 100}%` }} initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 1.2, type: "spring" }} title="Bây giờ" />
      )}
      {timed.map((t, i) => {
        const p = arcPoint(pos(minutesOfDay(t.time)));
        return (
          <motion.button
            key={t.id}
            className={`arc-dot${t.done ? " done" : ""}`}
            style={{ left: `${p.x}%`, top: `${(p.y / 52) * 100}%`, ["--c" as string]: CATEGORY_COLOR[t.category] }}
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.3 + i * 0.08, type: "spring", stiffness: 300 }}
            onClick={() => onPick(t)}
            aria-label={`${t.time} ${t.title}`}
            title={`${t.time} · ${t.title}`}
          />
        );
      })}
      <div className="arc-labels" aria-hidden="true">
        {[5, 9, 12, 15, 18, 21, 24].map((h) => (
          <span key={h} style={{ left: `${arcPoint(pos(h * 60)).x}%` }}>{h}h</span>
        ))}
      </div>
    </div>
  );
}
