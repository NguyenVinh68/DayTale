import { motion } from "motion/react";
import type { Task } from "../lib/types";
import { fromKey } from "../lib/time";

const LABELS = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];

export function WeekChart({ tasks, week, today }: { tasks: Task[]; week: string[]; today: string }) {
  const rows = week.map((key) => {
    const day = tasks.filter((t) => t.date === key);
    return { key, planned: day.length, done: day.filter((t) => t.done).length };
  });
  const max = Math.max(1, ...rows.map((r) => r.planned));
  const planned = rows.reduce((s, r) => s + r.planned, 0);
  const done = rows.reduce((s, r) => s + r.done, 0);
  const pct = planned ? Math.round((done / planned) * 100) : 0;
  return (
    <section className="card" aria-labelledby="week-h">
      <header className="card-head">
        <div>
          <p className="kicker">Nhìn lại tuần</p>
          <h3 id="week-h">
            {done}/{planned} chương · {pct}%
          </h3>
        </div>
        <div className="legend" aria-hidden="true">
          <span><i className="lg-plan" /> Dự định</span>
          <span><i className="lg-done" /> Xong</span>
        </div>
      </header>
      <div className="week-chart" role="img" aria-label={rows.map((r, i) => `${LABELS[i]}: ${r.done}/${r.planned}`).join(", ")}>
        {rows.map((r, i) => (
          <div key={r.key} className={`wc-col${r.key === today ? " is-today" : ""}`} title={`${fromKey(r.key).toLocaleDateString("vi-VN")}: ${r.done}/${r.planned} việc`}>
            <div className="wc-bar">
              <motion.span className="wc-plan" initial={false} animate={{ height: `${(r.planned / max) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 18 }} />
              <motion.span className="wc-done" initial={false} animate={{ height: `${(r.done / max) * 100}%` }} transition={{ type: "spring", stiffness: 120, damping: 18, delay: 0.1 }} />
            </div>
            <small>{LABELS[i]}</small>
          </div>
        ))}
      </div>
    </section>
  );
}
