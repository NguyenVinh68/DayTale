import { forwardRef, useRef } from "react";
import { motion } from "motion/react";
import { CATEGORY_COLOR, type Task } from "../lib/types";
import { taskMoment } from "../lib/time";
import { Icon } from "./Icon";

interface Props {
  task: Task;
  index: number;
  now: number;
  onToggle: (task: Task, from: DOMRect) => void;
  onEdit: (task: Task) => void;
  onDelete: (task: Task) => void;
}

export const TaskCard = forwardRef<HTMLLIElement, Props>(function TaskCard({ task, index, now, onToggle, onEdit, onDelete }, ref) {
  const checkRef = useRef<HTMLButtonElement>(null);
  const at = taskMoment(task.date, task.time);
  const overdue = !task.done && at < now;
  const soon = !task.done && !overdue && at - now < 60 * 60 * 1000;
  const color = CATEGORY_COLOR[task.category];

  return (
    <motion.li
      ref={ref}
      layout
      className={`task${task.done ? " is-done" : ""}${overdue ? " is-overdue" : ""}${soon ? " is-soon" : ""}`}
      style={{ ["--c" as string]: color }}
      initial={{ opacity: 0, y: 24, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.95, transition: { duration: 0.25 } }}
      transition={{ type: "spring", stiffness: 260, damping: 26, delay: Math.min(index * 0.04, 0.3) }}
    >
      <span className="task-rail" aria-hidden="true" />
      <motion.button
        ref={checkRef}
        className="check"
        role="checkbox"
        aria-checked={task.done}
        aria-label={task.done ? `Bỏ đánh dấu “${task.title}”` : `Hoàn thành “${task.title}”`}
        whileTap={{ scale: 0.8 }}
        onClick={() => checkRef.current && onToggle(task, checkRef.current.getBoundingClientRect())}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <motion.path d="M5 12.5l4.5 4.5L19 7.5" initial={false} animate={{ pathLength: task.done ? 1 : 0 }} transition={{ duration: 0.35, ease: "easeOut" }} />
        </svg>
      </motion.button>

      <div className="task-main">
        <div className="task-top">
          <span className="task-time">{task.time || "Cả ngày"}</span>
          {overdue && <span className="badge badge-late">Quá giờ</span>}
          {soon && <span className="badge badge-soon">Sắp tới</span>}
          {task.priority === "Cao" && !task.done && <span className="badge badge-high">Quan trọng</span>}
        </div>
        <h4 className="task-title">
          <span>{task.title}</span>
          <motion.i className="strike" aria-hidden="true" initial={false} animate={{ scaleX: task.done ? 1 : 0 }} transition={{ duration: 0.4, ease: [0.65, 0, 0.35, 1] }} />
        </h4>
        {task.note && <p className="task-note">{task.note}</p>}
        <span className="chip" style={{ ["--c" as string]: color }}>{task.category}</span>
      </div>

      <div className="task-actions">
        <button className="icon-btn" onClick={() => onEdit(task)} aria-label={`Sửa “${task.title}”`} title="Sửa"><Icon name="edit" size={16} /></button>
        <button className="icon-btn danger" onClick={() => onDelete(task)} aria-label={`Xóa “${task.title}”`} title="Xóa"><Icon name="trash" size={16} /></button>
      </div>
    </motion.li>
  );
});
