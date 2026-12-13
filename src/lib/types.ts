export const CATEGORIES = ["Công việc", "Cá nhân", "Sức khỏe", "Học tập"] as const;
export const PRIORITIES = ["Thấp", "Vừa", "Cao"] as const;
export type Category = (typeof CATEGORIES)[number];
export type Priority = (typeof PRIORITIES)[number];

export interface Task {
  id: string;
  title: string;
  note: string;
  category: Category;
  priority: Priority;
  /** Ngày theo giờ địa phương, dạng YYYY-MM-DD */
  date: string;
  /** Giờ bắt đầu HH:mm, chuỗi rỗng nếu cả ngày */
  time: string;
  done: boolean;
  doneAt: number | null;
  createdAt: number;
}

export type TaskDraft = Pick<Task, "title" | "note" | "category" | "priority" | "date" | "time">;

export const CATEGORY_COLOR: Record<Category, string> = {
  "Công việc": "var(--amber)",
  "Cá nhân": "var(--rose)",
  "Sức khỏe": "var(--mint)",
  "Học tập": "var(--sky)",
};
