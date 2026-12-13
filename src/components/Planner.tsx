import { forwardRef, useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { useTasks } from "../lib/store";
import { CATEGORIES, CATEGORY_COLOR, type Task, type TaskDraft } from "../lib/types";
import { addDays, DAY_NAMES, formatLong, formatShort, fromKey, greeting, taskMoment, toKey, todayKey, weekKeys } from "../lib/time";
import { narrateDay } from "../story/narrator";
import { Icon } from "./Icon";
import { TaskCard } from "./TaskCard";
import { Composer } from "./Composer";
import { DayArc } from "./DayArc";
import { FocusTimer } from "./FocusTimer";
import { Constellation } from "./Constellation";
import { starTarget } from "../lib/zodiac";
import { WeekChart } from "./WeekChart";
import { Burst, FlyingStar, type BurstFx, type FlightFx } from "./Effects";

type View = "day" | "week";
const FILTERS = ["Tất cả", "Đang chờ", "Đã xong", ...CATEGORIES] as const;
type Filter = (typeof FILTERS)[number];
interface Toast { id: number; msg: string; undo?: () => void }

const reducedMotion = () => window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
let fxId = 0;

export const Planner = forwardRef<HTMLElement>(function Planner(_, ref) {
  const { tasks, add, update, toggle, remove, restore } = useTasks();
  const [selected, setSelected] = useState(todayKey);
  const [view, setView] = useState<View>("day");
  const [filter, setFilter] = useState<Filter>("Tất cả");
  const [query, setQuery] = useState("");
  const [composer, setComposer] = useState<{ editing: Task | null; draft: TaskDraft } | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [bursts, setBursts] = useState<BurstFx[]>([]);
  const [flights, setFlights] = useState<FlightFx[]>([]);
  const [pendingStars, setPendingStars] = useState<Set<string>>(() => new Set());
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const today = todayKey();
  const week = useMemo(() => weekKeys(fromKey(selected)), [selected]);
  const isToday = selected === today;
  const nowDate = new Date(now);
  const nowMin = nowDate.getHours() * 60 + nowDate.getMinutes();

  const dayTasks = useMemo(
    () => tasks.filter((t) => t.date === selected).sort((a, b) => taskMoment(a.date, a.time) - taskMoment(b.date, b.time)),
    [tasks, selected],
  );

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    const scope = view === "day" ? dayTasks : tasks.filter((t) => week.includes(t.date));
    return scope
      .filter((t) => !q || `${t.title} ${t.note}`.toLowerCase().includes(q))
      .filter((t) =>
        filter === "Tất cả" ? true : filter === "Đang chờ" ? !t.done : filter === "Đã xong" ? t.done : t.category === filter,
      )
      .sort((a, b) => taskMoment(a.date, a.time) - taskMoment(b.date, b.time));
  }, [view, dayTasks, tasks, week, query, filter]);

  const doneToday = dayTasks.filter((t) => t.done).length;
  const nextTask = dayTasks.find((t) => !t.done && (!isToday || !t.time || taskMoment(t.date, t.time) >= now - 30 * 60_000)) ?? dayTasks.find((t) => !t.done) ?? null;
  const narration = narrateDay({
    total: dayTasks.length,
    done: doneToday,
    overdue: dayTasks.filter((t) => !t.done && taskMoment(t.date, t.time) < now).length,
    next: nextTask?.title ?? null,
    hour: nowDate.getHours(),
    isToday,
  });
  const litToday = dayTasks.filter((t) => t.done).sort((a, b) => (a.doneAt ?? 0) - (b.doneAt ?? 0));
  const todayOpen = tasks.filter((t) => t.date === today && !t.done).sort((a, b) => taskMoment(a.date, a.time) - taskMoment(b.date, b.time));

  /* ---------- Thông báo ---------- */
  const pushToast = useCallback((msg: string, undo?: () => void) => {
    const id = ++fxId;
    setToasts((ts) => [...ts.slice(-2), { id, msg, undo }]);
    window.setTimeout(() => setToasts((ts) => ts.filter((t) => t.id !== id)), 5000);
  }, []);

  /* ---------- Hành động ---------- */
  const openNew = () =>
    setComposer({ editing: null, draft: { title: "", note: "", category: "Công việc", priority: "Vừa", date: selected, time: "" } });
  const openEdit = (t: Task) => setComposer({ editing: t, draft: { title: t.title, note: t.note, category: t.category, priority: t.priority, date: t.date, time: t.time } });
  const closeComposer = useCallback(() => setComposer(null), []);

  const save = (draft: TaskDraft) => {
    if (composer?.editing) {
      update(composer.editing.id, draft);
      pushToast("Đã sửa lại chương.");
    } else {
      add(draft);
      pushToast(draft.date === selected ? "Một chương mới vừa được thêm vào trang." : `Đã thêm vào ${formatShort(draft.date)}.`);
    }
    setComposer(null);
  };

  const onToggle = (task: Task, rect: DOMRect) => {
    toggle(task.id);
    if (task.done) {
      pushToast(`Mở lại chương “${task.title}”.`);
      return;
    }
    pushToast(`Hoàn thành “${task.title}” — một vì sao vừa được thắp.`);
    if (reducedMotion()) return;
    const from = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    setBursts((b) => [...b, { id: ++fxId, at: from, color: CATEGORY_COLOR[task.category] }]);
    const target = document.getElementById("constellation")?.getBoundingClientRect();
    if (target && task.date === selected) {
      // Sao kế tiếp được thắp = số việc đã xong của ngày (trước lần bấm này)
      const p = starTarget(selected, litToday.length);
      setPendingStars((s) => new Set(s).add(task.id));
      setFlights((f) => [...f, { id: ++fxId, taskId: task.id, from, to: { x: target.left + (p.x / 100) * target.width, y: target.top + (p.y / 100) * target.height } }]);
    }
  };

  const onLanded = useCallback((fx: FlightFx) => {
    setFlights((f) => f.filter((x) => x.id !== fx.id));
    setPendingStars((s) => {
      const n = new Set(s);
      n.delete(fx.taskId);
      return n;
    });
  }, []);

  const onDelete = (t: Task) => {
    remove(t.id);
    pushToast(`Đã xóa “${t.title}”.`, () => restore(t));
  };

  /* ---------- Giao diện ---------- */
  const pct = dayTasks.length ? doneToday / dayTasks.length : 0;
  const R = 26;
  const C = 2 * Math.PI * R;

  const grouped = view === "week" ? week.map((k) => ({ key: k, items: visible.filter((t) => t.date === k) })).filter((g) => g.items.length) : [{ key: selected, items: visible }];

  return (
    <section ref={ref} className="planner" id="planner" aria-labelledby="planner-h">
      <motion.header className="planner-head card" initial={{ opacity: 0, y: 40 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, amount: 0.3 }} transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}>
        <div className="ph-text">
          <p className="kicker">{greeting(nowDate.getHours())} · {isToday ? "Trang hôm nay" : "Trang ngày"}</p>
          <h2 id="planner-h" className="ph-date">{formatLong(selected)}</h2>
          <AnimatePresence mode="wait">
            <motion.p key={narration} className="narration" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.35 }}>
              “{narration}”
            </motion.p>
          </AnimatePresence>
        </div>
        <div className="ph-side">
          <div className="ring" role="img" aria-label={`Đã xong ${doneToday} trên ${dayTasks.length} việc`}>
            <svg viewBox="0 0 64 64">
              <circle cx="32" cy="32" r={R} className="ring-track" />
              <motion.circle cx="32" cy="32" r={R} className="ring-fill" transform="rotate(-90 32 32)" strokeDasharray={C} initial={{ strokeDashoffset: C }} animate={{ strokeDashoffset: C * (1 - pct) }} transition={{ type: "spring", stiffness: 60, damping: 16 }} />
            </svg>
            <span>{doneToday}/{dayTasks.length}</span>
          </div>
          <motion.button className="btn btn-primary" onClick={openNew} whileHover={{ y: -2 }} whileTap={{ scale: 0.96 }}>
            <Icon name="plus" /> Thêm chương
          </motion.button>
        </div>
        <DayArc tasks={dayTasks} nowMin={nowMin} isToday={isToday} onPick={openEdit} />
      </motion.header>

      <div className="planner-grid">
        <div className="col-main">
          <div className="card week-card">
            <div className="week-nav">
              <button className="icon-btn" onClick={() => setSelected(toKey(addDays(fromKey(selected), -7)))} aria-label="Tuần trước"><Icon name="left" /></button>
              <div className="week-strip" role="tablist" aria-label="Chọn ngày">
                {week.map((k) => {
                  const d = fromKey(k);
                  const items = tasks.filter((t) => t.date === k);
                  const on = k === selected;
                  return (
                    <button key={k} role="tab" aria-selected={on} className={`day-pill${on ? " on" : ""}${k === today ? " today" : ""}`} onClick={() => setSelected(k)}>
                      {on && <motion.span layoutId="day-pill" className="day-pill-bg" transition={{ type: "spring", stiffness: 380, damping: 30 }} />}
                      <small>{DAY_NAMES[d.getDay()]}</small>
                      <strong>{d.getDate()}</strong>
                      <span className="dots" aria-hidden="true">
                        {items.slice(0, 4).map((t) => <i key={t.id} className={t.done ? "done" : ""} />)}
                      </span>
                    </button>
                  );
                })}
              </div>
              <button className="icon-btn" onClick={() => setSelected(toKey(addDays(fromKey(selected), 7)))} aria-label="Tuần sau"><Icon name="right" /></button>
            </div>
            <div className="toolbar">
              <div className="seg" role="radiogroup" aria-label="Chế độ xem">
                {(["day", "week"] as View[]).map((v) => (
                  <button key={v} role="radio" aria-checked={view === v} className="seg-btn" onClick={() => setView(v)}>
                    {view === v && <motion.span layoutId="view-seg" className="seg-pill" transition={{ type: "spring", stiffness: 400, damping: 32 }} />}
                    <span>{v === "day" ? "Ngày" : "Tuần"}</span>
                  </button>
                ))}
              </div>
              <label className="search">
                <Icon name="search" size={16} />
                <input type="search" placeholder="Tìm chương…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Tìm kiếm" />
              </label>
              {!isToday && <button className="btn btn-ghost btn-sm" onClick={() => setSelected(today)}>Về hôm nay</button>}
            </div>
            <div className="filters" role="group" aria-label="Lọc">
              {FILTERS.map((f) => (
                <button key={f} className={`filter${filter === f ? " on" : ""}`} aria-pressed={filter === f} onClick={() => setFilter(f)}>{f}</button>
              ))}
            </div>
          </div>

          <div className="story-list">
            <AnimatePresence mode="popLayout" initial={false}>
              {visible.length === 0 ? (
                <motion.div key="empty" className="empty card" initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                  <div className="empty-moon" aria-hidden="true" />
                  <h3>{query || filter !== "Tất cả" ? "Không có chương nào khớp." : "Trang này còn trắng."}</h3>
                  <p>{query || filter !== "Tất cả" ? "Thử bỏ bớt bộ lọc hoặc từ khóa." : "Mọi câu chuyện đều bắt đầu từ một dòng đầu tiên."}</p>
                  {query || filter !== "Tất cả" ? (
                    <button className="btn btn-ghost" onClick={() => { setQuery(""); setFilter("Tất cả"); }}>Xóa bộ lọc</button>
                  ) : (
                    <button className="btn btn-primary" onClick={openNew}><Icon name="plus" /> Viết chương đầu tiên</button>
                  )}
                </motion.div>
              ) : (
                grouped.map((g) => (
                  <motion.div key={g.key} layout className="group">
                    {view === "week" && <h4 className="group-h">{formatLong(g.key)}</h4>}
                    <ul className="tasks">
                      <AnimatePresence mode="popLayout">
                        {g.items.map((t, i) => (
                          <TaskCard key={t.id} task={t} index={i} now={now} onToggle={onToggle} onEdit={openEdit} onDelete={onDelete} />
                        ))}
                      </AnimatePresence>
                    </ul>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>

        <aside className="col-side">
          <FocusTimer chapter={todayOpen[0]?.title ?? null} onFinish={pushToast} />
          <Constellation dateKey={selected} isToday={isToday} lit={litToday} hidden={pendingStars} />
          <WeekChart tasks={tasks} week={week} today={today} />
        </aside>
      </div>

      <AnimatePresence>
        {composer && <Composer key="composer" initial={composer.draft} editing={composer.editing} onSave={save} onClose={closeComposer} />}
      </AnimatePresence>

      <div className="fx-layer">
        {bursts.map((b) => <Burst key={b.id} fx={b} onDone={(id) => setBursts((x) => x.filter((y) => y.id !== id))} />)}
        {flights.map((f) => <FlyingStar key={f.id} fx={f} onLanded={onLanded} />)}
      </div>

      <div className="toasts" role="status" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div key={t.id} layout className="toast" initial={{ opacity: 0, y: 30, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: 80 }} transition={{ type: "spring", stiffness: 300, damping: 26 }}>
              <span>{t.msg}</span>
              {t.undo && (
                <button className="toast-undo" onClick={() => { t.undo?.(); setToasts((ts) => ts.filter((x) => x.id !== t.id)); }}>Hoàn tác</button>
              )}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </section>
  );
});
