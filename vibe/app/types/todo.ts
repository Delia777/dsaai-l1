export type Priority = "low" | "medium" | "high";

export type FilterType = "all" | "active" | "completed" | "overdue";

export type SortType = "due-then-priority" | "priority-then-due";

export interface TodoTask {
  id: string;
  title: string;
  description: string;
  priority: Priority;
  /** Date in YYYY-MM-DD local format, or null if no deadline */
  dueDate: string | null;
  completed: boolean;
  createdAt: number;
}

export interface TodoDraft {
  title: string;
  description: string;
  priority: Priority;
  dueDate: string | null;
}
