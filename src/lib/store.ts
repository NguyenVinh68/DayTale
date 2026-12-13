import { useCallback, useEffect, useState } from "react";
import { CATEGORIES, PRIORITIES, type Task, type TaskDraft } from "./types";
import { addDays, toKey } from "./time";

const KEY = "daytale-tasks-v1";

const uid = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

function isTask(x: unknown): x is Task {
  if (!x || typeof x !== "object") return false;
  const t = x as Record<string, unknown>;
  return (
    typeof t.id === "string" &&
    typeof t.title === "string" &&
    typeof t.date === "string" &&
    typeof t.done === "boolean" &&
    (CATEGORIES as readonly unknown[]).includes(t.category) &&
    (PRIORITIES as readonly unknown[]).includes(t.priority)
  );
}

function seed(): Task[] {
  const now = Date.now();
  const today = new Date();
  const k = (offset: number) => toKey(addDays(today, offset));
  const make = (offset: number, time: string, title: string, category: Task["category"], priority: Task["priority"], done = false, note = ""): Task => ({
    id: uid(), title, note, category, priority, date: k(offset), time, done, doneAt: done ? now - Math.abs(offset) * 864e5 : null, createdAt: now,
  });
  return [
    make(0, "06:30", "Chạy bộ 3km quanh hồ", "Sức khỏe", "Vừa", true, "Mở đầu ngày bằng chút gió sớm."),
    make(0, "08:30", "Viết dàn ý báo cáo tuần", "Công việc", "Cao", false, "Ba ý chính: tiến độ, rủi ro, việc tuần sau."),
    make(0, "14:00", "Ôn lại React hooks", "Học tập", "Vừa", false, "useEffect, useMemo và cleanup."),
    make(0, "20:00", "Gọi điện cho mẹ", "Cá nhân", "Cao"),
    make(-1, "09:00", "Họp nhóm đồ án", "Công việc", "Cao", true),
    make(-1, "21:00", "Đọc 20 trang sách", "Cá nhân", "Thấp", true),
    make(-2, "15:00", "Làm bài tập SQL", "Học tập", "Vừa", true),
    make(1, "10:00", "Sửa CV và portfolio", "Công việc", "Cao"),
    make(2, "07:00", "Yoga 20 phút", "Sức khỏe", "Thấp"),
  ];
}

function load(): Task[] {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw === null) return seed();
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(isTask) : seed();
  } catch {
    return seed();
  }
}

/** Kho task lưu trong localStorage — thay cho MySQL + tRPC của bản gốc */
export function useTasks() {
  const [tasks, setTasks] = useState<Task[]>(load);

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(tasks));
    } catch {
      /* Chế độ riêng tư có thể chặn localStorage */
    }
  }, [tasks]);

  const add = useCallback((draft: TaskDraft) => {
    const task: Task = { ...draft, id: uid(), done: false, doneAt: null, createdAt: Date.now() };
    setTasks((ts) => [...ts, task]);
    return task;
  }, []);

  const update = useCallback((id: string, patch: Partial<Task>) => {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const toggle = useCallback((id: string) => {
    setTasks((ts) => ts.map((t) => (t.id === id ? { ...t, done: !t.done, doneAt: t.done ? null : Date.now() } : t)));
  }, []);

  const remove = useCallback((id: string) => {
    setTasks((ts) => ts.filter((t) => t.id !== id));
  }, []);

  const restore = useCallback((task: Task) => {
    setTasks((ts) => (ts.some((t) => t.id === task.id) ? ts : [...ts, task]));
  }, []);

  return { tasks, add, update, toggle, remove, restore };
}
