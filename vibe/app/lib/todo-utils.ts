import type {
  FilterType,
  Priority,
  SortType,
  TodoTask,
} from "@/app/types/todo";

export const STORAGE_KEY = "vibe_todo_tasks_v1";

export const PRIORITY_ORDER: Record<Priority, number> = {
  high: 3,
  medium: 2,
  low: 1,
};

export const PRIORITY_LABELS: Record<Priority, string> = {
  low: "Mică",
  medium: "Medie",
  high: "Mare",
};

export const FILTER_LABELS: Record<FilterType, string> = {
  all: "Toate",
  active: "Active",
  completed: "Finalizate",
  overdue: "Depășite",
};

export const SORT_LABELS: Record<SortType, string> = {
  "due-then-priority": "Termen, apoi prioritate",
  "priority-then-due": "Prioritate, apoi termen",
};

const EMPTY_TASKS: TodoTask[] = [];
const listeners = new Set<() => void>();
let cachedRaw: string | null | undefined = undefined;
let cachedTasks: TodoTask[] = EMPTY_TASKS;

/** Returns today's date as YYYY-MM-DD in the user's local timezone. */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Shifts a YYYY-MM-DD key by a number of days, or returns "" if empty/invalid. */
export function shiftDateKey(dateKey: string, offsetDays: number): string {
  const parsed = parseLocalDateKey(dateKey);
  if (!parsed) return "";
  parsed.setDate(parsed.getDate() + offsetDays);
  return getLocalDateKey(parsed);
}

/** Parses a YYYY-MM-DD string into a local Date at midnight, or null if invalid. */
function parseLocalDateKey(dateKey: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateKey);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]) - 1;
  const day = Number(match[3]);
  const parsed = new Date(year, month, day);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month ||
    parsed.getDate() !== day
  ) {
    return null;
  }
  return parsed;
}

/** Calculates whole-day difference (due - today). Negative means overdue. */
export function getDaysUntilDue(
  dueDate: string,
  todayKey: string
): number | null {
  const due = parseLocalDateKey(dueDate);
  const today = parseLocalDateKey(todayKey);
  if (!due || !today) return null;
  const msPerDay = 24 * 60 * 60 * 1000;
  return Math.round((due.getTime() - today.getTime()) / msPerDay);
}

export function isTaskOverdue(task: TodoTask, todayKey: string): boolean {
  if (task.completed || !task.dueDate || !todayKey) {
    return false;
  }
  return task.dueDate < todayKey;
}

export interface DueBadgeInfo {
  text: string;
  formattedDate: string;
  tone: "overdue" | "today" | "soon" | "normal" | "none";
}

export function getDueBadgeInfo(
  task: TodoTask,
  todayKey: string
): DueBadgeInfo {
  if (!task.dueDate) {
    return {
      text: "Fără termen",
      formattedDate: "",
      tone: "none",
    };
  }

  const parsed = parseLocalDateKey(task.dueDate);
  const formattedDate = parsed
    ? new Intl.DateTimeFormat("ro-RO", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }).format(parsed)
    : task.dueDate;

  if (task.completed) {
    return {
      text: formattedDate,
      formattedDate,
      tone: "normal",
    };
  }

  const diff = getDaysUntilDue(task.dueDate, todayKey);
  if (diff === null) {
    return {
      text: formattedDate,
      formattedDate,
      tone: "normal",
    };
  }

  if (diff < 0) {
    const overdueDays = Math.abs(diff);
    const suffix =
      overdueDays === 1 ? "întârziere 1 zi" : `întârziere ${overdueDays} zile`;
    return {
      text: `${formattedDate} · ${suffix}`,
      formattedDate,
      tone: "overdue",
    };
  }

  if (diff === 0) {
    return {
      text: `Azi · ${formattedDate}`,
      formattedDate,
      tone: "today",
    };
  }

  if (diff === 1) {
    return {
      text: `Mâine · ${formattedDate}`,
      formattedDate,
      tone: "soon",
    };
  }

  return {
    text: formattedDate,
    formattedDate,
    tone: "normal",
  };
}

function compareDueDates(a: string | null, b: string | null): number {
  if (a === b) return 0;
  if (a === null) return 1;
  if (b === null) return -1;
  return a.localeCompare(b);
}

function comparePriorities(a: Priority, b: Priority): number {
  return PRIORITY_ORDER[b] - PRIORITY_ORDER[a];
}

/**
 * Sorts tasks deterministically. Incomplete tasks are placed before completed ones
 * so active and overdue items stay visible at the top.
 */
export function sortTasks(tasks: TodoTask[], sortBy: SortType): TodoTask[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) {
      return a.completed ? 1 : -1;
    }

    if (sortBy === "due-then-priority") {
      const dueCmp = compareDueDates(a.dueDate, b.dueDate);
      if (dueCmp !== 0) return dueCmp;

      const prioCmp = comparePriorities(a.priority, b.priority);
      if (prioCmp !== 0) return prioCmp;
    } else {
      const prioCmp = comparePriorities(a.priority, b.priority);
      if (prioCmp !== 0) return prioCmp;

      const dueCmp = compareDueDates(a.dueDate, b.dueDate);
      if (dueCmp !== 0) return dueCmp;
    }

    return b.createdAt - a.createdAt;
  });
}

export function filterTasks(
  tasks: TodoTask[],
  filter: FilterType,
  todayKey: string
): TodoTask[] {
  switch (filter) {
    case "active":
      return tasks.filter((task) => !task.completed);
    case "completed":
      return tasks.filter((task) => task.completed);
    case "overdue":
      return tasks.filter((task) => isTaskOverdue(task, todayKey));
    case "all":
    default:
      return tasks;
  }
}

export function generateTaskId(): string {
  if (
    typeof crypto !== "undefined" &&
    typeof crypto.randomUUID === "function"
  ) {
    return crypto.randomUUID();
  }
  return `task_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

function isValidPriority(value: unknown): value is Priority {
  return value === "low" || value === "medium" || value === "high";
}

function normalizeStoredTasks(raw: string | null): TodoTask[] {
  if (!raw) return EMPTY_TASKS;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return EMPTY_TASKS;

    const valid: TodoTask[] = [];
    for (const item of parsed) {
      if (!item || typeof item !== "object") continue;
      const record = item as Record<string, unknown>;
      if (typeof record.id !== "string" || typeof record.title !== "string") {
        continue;
      }
      const trimmedTitle = record.title.trim();
      if (!trimmedTitle) continue;

      const dueDate =
        typeof record.dueDate === "string" && parseLocalDateKey(record.dueDate)
          ? record.dueDate
          : null;

      valid.push({
        id: record.id,
        title: trimmedTitle,
        description:
          typeof record.description === "string" ? record.description : "",
        priority: isValidPriority(record.priority) ? record.priority : "medium",
        dueDate,
        completed: Boolean(record.completed),
        createdAt:
          typeof record.createdAt === "number" &&
          Number.isFinite(record.createdAt)
            ? record.createdAt
            : Date.now(),
      });
    }
    return valid;
  } catch {
    return EMPTY_TASKS;
  }
}

function emitTasksChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function subscribeTasks(listener: () => void): () => void {
  listeners.add(listener);
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      cachedRaw = undefined;
      listener();
    }
  };
  window.addEventListener("storage", handleStorage);
  return () => {
    listeners.delete(listener);
    window.removeEventListener("storage", handleStorage);
  };
}

export function getTasksSnapshot(): TodoTask[] {
  if (typeof window === "undefined") {
    return EMPTY_TASKS;
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw !== cachedRaw) {
      cachedRaw = raw;
      cachedTasks = normalizeStoredTasks(raw);
    }
    return cachedTasks;
  } catch {
    return cachedTasks;
  }
}

export function getTasksServerSnapshot(): TodoTask[] {
  return EMPTY_TASKS;
}

export function writeTasksToStorage(tasks: TodoTask[]): void {
  if (typeof window === "undefined") return;
  const serialized = JSON.stringify(tasks);
  cachedRaw = serialized;
  cachedTasks = tasks;
  try {
    window.localStorage.setItem(STORAGE_KEY, serialized);
  } catch {
    // Storage quota exceeded or unavailable; in-memory cache still updates UI
  }
  emitTasksChange();
}
