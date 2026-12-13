import { motion } from "motion/react";
import type { Task } from "../lib/types";
import { formatShort } from "../lib/time";
import { skyForDay, VIEW_H, VIEW_W } from "../lib/zodiac";

interface Props {
  dateKey: string;
  isToday: boolean;
  /** Các việc đã xong của ngày, theo thứ tự hoàn thành */
  lit: Task[];
  /** Sao đang bay tới — chưa thắp */
  hidden: Set<string>;
}

/** Chòm sao hoàng đạo thật của ngày; mỗi việc xong thắp một ngôi sao (sáng nhất trước) */
export function Constellation({ dateKey, isToday, lit, hidden }: Props) {
  const sky = skyForDay(dateKey);
  const shown = lit.filter((t) => !hidden.has(t.id));
  const litCount = Math.min(shown.length, sky.stars.length);
  // rankOf[i] = lượt thắp của sao i
  const rankOf = new Map(sky.order.map((starIdx, rank) => [starIdx, rank]));
  const isLit = (i: number) => (rankOf.get(i) ?? 99) < litCount;
  const taskOf = (i: number) => shown[rankOf.get(i) ?? -1];
  const extra = shown.length - sky.stars.length;

  return (
    <section className="card constellation-card" aria-labelledby="const-h">
      <header className="card-head">
        <div>
          <p className="kicker">{isToday ? "Bầu trời hôm nay" : `Bầu trời ${formatShort(dateKey)}`}</p>
          <h3 id="const-h">
            <span className="zodiac-symbol" aria-hidden="true">{sky.symbol}</span> {sky.vi}
            <small className="latin"> · {sky.latin}</small>
          </h3>
        </div>
        <span className="star-count" title="Sao đã thắp / tổng số sao">{litCount}/{sky.stars.length}</span>
      </header>

      <div className="constellation" id="constellation" role="img" aria-label={`Chòm ${sky.vi}: đã thắp ${litCount} trên ${sky.stars.length} ngôi sao`}>
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} aria-hidden="true">
          {sky.lines.map(([a, b]) => {
            const A = sky.stars[a], B = sky.stars[b];
            const on = isLit(a) && isLit(b);
            return (
              <g key={`${dateKey}-${a}-${b}`}>
                <line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="c-line-dim" />
                {on && (
                  <motion.line x1={A.x} y1={A.y} x2={B.x} y2={B.y} className="c-line" initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: 1 }} transition={{ duration: 0.9, ease: "easeInOut" }} />
                )}
              </g>
            );
          })}
        </svg>
        {sky.stars.map((s, i) => {
          const on = isLit(i);
          const task = taskOf(i);
          // Sao càng sáng (cấp nhỏ) vẽ càng to
          const size = Math.max(5, 12 - s.mag * 1.8);
          return (
            <motion.button
              type="button"
              key={`${dateKey}-${s.name}`}
              className={`c-star${on ? " on" : ""}`}
              style={{ left: `${(s.x / VIEW_W) * 100}%`, top: `${(s.y / VIEW_H) * 100}%`, ["--s" as string]: `${size}px` }}
              initial={false}
              animate={on ? { scale: [1.8, 1] } : { scale: 1 }}
              transition={{ type: "spring", stiffness: 300, damping: 12 }}
              aria-label={on && task ? `${s.name} — ${task.title}` : `${s.name} (chưa thắp)`}
            />
          );
        })}
      </div>

      <motion.div key={dateKey} className="omen" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
        <p className="omen-msg">“{sky.message}”</p>
        <p className="omen-meta">
          <strong>Sao dẫn đường:</strong> {sky.guide}
        </p>
        <p className="omen-meta">
          {litCount < sky.stars.length
            ? `Còn ${sky.stars.length - litCount} ngôi sao chờ được thắp.`
            : extra > 0 ? `Chòm sao đã sáng trọn — và thêm ${extra} việc vượt cả bầu trời!` : "Chòm sao đã sáng trọn vẹn."}
          {" "}Mùa {sky.vi}: {sky.dates}.
        </p>
        <p className="omen-note">Vị trí sao theo dữ liệu thiên văn thật (J2000, làm tròn). Thông điệp mang tính truyền cảm hứng, không phải dự đoán.</p>
      </motion.div>
    </section>
  );
}
