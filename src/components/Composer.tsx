import { useEffect, useId, useRef, useState } from "react";
import { motion } from "motion/react";
import { CATEGORIES, CATEGORY_COLOR, PRIORITIES, type Task, type TaskDraft } from "../lib/types";
import { Icon } from "./Icon";

interface Props {
  initial: TaskDraft;
  editing: Task | null;
  onSave: (draft: TaskDraft) => void;
  onClose: () => void;
}

export function Composer({ initial, editing, onSave, onClose }: Props) {
  const [d, setD] = useState<TaskDraft>(initial);
  const [touched, setTouched] = useState(false);
  const titleRef = useRef<HTMLInputElement>(null);
  const id = useId();
  const error = touched && !d.title.trim() ? "Chương cần có tên — ví dụ: “Viết báo cáo tuần”." : "";

  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null;
    titleRef.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      prev?.focus?.();
    };
  }, [onClose]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched(true);
    if (!d.title.trim()) {
      titleRef.current?.focus();
      return;
    }
    onSave({ ...d, title: d.title.trim(), note: d.note.trim() });
  };

  return (
    <motion.div className="overlay" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <motion.form
        className="composer"
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-h`}
        onSubmit={submit}
        initial={{ y: 60, opacity: 0, rotateX: -12 }}
        animate={{ y: 0, opacity: 1, rotateX: 0 }}
        exit={{ y: 40, opacity: 0, transition: { duration: 0.2 } }}
        transition={{ type: "spring", stiffness: 260, damping: 24 }}
        noValidate
      >
        <header className="composer-head">
          <div>
            <p className="kicker">{editing ? "Sửa chương" : "Chương mới"}</p>
            <h3 id={`${id}-h`}>{editing ? editing.title : "Hôm nay bạn sẽ viết gì?"}</h3>
          </div>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Đóng"><Icon name="x" /></button>
        </header>

        <label className="field">
          <span>Tên chương</span>
          <input ref={titleRef} value={d.title} maxLength={180} onBlur={() => setTouched(true)} onChange={(e) => setD({ ...d, title: e.target.value })} aria-invalid={!!error} aria-describedby={error ? `${id}-err` : undefined} />
          {error && <small id={`${id}-err`} className="field-error">{error}</small>}
        </label>

        <label className="field">
          <span>Ghi chú <em>(không bắt buộc)</em></span>
          <textarea rows={2} value={d.note} onChange={(e) => setD({ ...d, note: e.target.value })} />
        </label>

        <div className="field-row">
          <label className="field">
            <span>Ngày</span>
            <input type="date" required value={d.date} onChange={(e) => e.target.value && setD({ ...d, date: e.target.value })} />
          </label>
          <label className="field">
            <span>Giờ <em>(trống = cả ngày)</em></span>
            <input type="time" value={d.time} onChange={(e) => setD({ ...d, time: e.target.value })} />
          </label>
        </div>

        <fieldset className="field">
          <legend>Mạch truyện</legend>
          <div className="pick">
            {CATEGORIES.map((c) => (
              <button type="button" key={c} className={`pick-btn${d.category === c ? " on" : ""}`} style={{ ["--c" as string]: CATEGORY_COLOR[c] }} aria-pressed={d.category === c} onClick={() => setD({ ...d, category: c })}>
                {c}
              </button>
            ))}
          </div>
        </fieldset>

        <fieldset className="field">
          <legend>Mức quan trọng</legend>
          <div className="pick">
            {PRIORITIES.map((p) => (
              <button type="button" key={p} className={`pick-btn${d.priority === p ? " on" : ""}`} aria-pressed={d.priority === p} onClick={() => setD({ ...d, priority: p })}>
                {p}
              </button>
            ))}
          </div>
        </fieldset>

        <footer className="composer-foot">
          <button type="button" className="btn btn-ghost" onClick={onClose}>Hủy</button>
          <button type="submit" className="btn btn-primary">{editing ? "Lưu thay đổi" : "Thêm chương"}</button>
        </footer>
      </motion.form>
    </motion.div>
  );
}
