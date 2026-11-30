"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  FILTER_LABELS,
  SORT_LABELS,
  filterTasks,
  generateTaskId,
  getLocalDateKey,
  getTasksServerSnapshot,
  getTasksSnapshot,
  isTaskOverdue,
  sortTasks,
  subscribeTasks,
  writeTasksToStorage,
} from "@/app/lib/todo-utils";
import type {
  FilterType,
  SortType,
  TodoDraft,
  TodoTask,
} from "@/app/types/todo";
import ConfirmDeleteModal from "./ConfirmDeleteModal";
import TodoForm from "./TodoForm";
import TodoItem from "./TodoItem";
import styles from "./TodoApp.module.css";

const FILTERS: FilterType[] = ["all", "active", "completed", "overdue"];
const SORTS: SortType[] = ["due-then-priority", "priority-then-due"];

const EMPTY_MESSAGES: Record<
  FilterType,
  { title: string; subtitle: string }
> = {
  all: {
    title: "Nu există sarcini încă",
    subtitle:
      "Adaugă prima sarcină folosind formularul de mai sus pentru a începe.",
  },
  active: {
    title: "Nicio sarcină activă",
    subtitle: "Toate sarcinile tale sunt finalizate sau nu ai adăugat încă una.",
  },
  completed: {
    title: "Nicio sarcină finalizată",
    subtitle: "Marchează o sarcină drept finalizată ca să apară aici.",
  },
  overdue: {
    title: "Nicio sarcină depășită",
    subtitle: "Ești la zi cu toate termenele limită!",
  },
};

function subscribeToday(listener: () => void): () => void {
  const intervalId = window.setInterval(listener, 60_000);
  window.addEventListener("focus", listener);
  return () => {
    window.clearInterval(intervalId);
    window.removeEventListener("focus", listener);
  };
}

function getTodayServerSnapshot(): string {
  return "";
}

function subscribeHydration(): () => void {
  return () => {};
}

export default function TodoApp() {
  const tasks = useSyncExternalStore(
    subscribeTasks,
    getTasksSnapshot,
    getTasksServerSnapshot
  );
  const todayKey = useSyncExternalStore(
    subscribeToday,
    getLocalDateKey,
    getTodayServerSnapshot
  );
  const isHydrated = useSyncExternalStore(
    subscribeHydration,
    () => true,
    () => false
  );

  const [filter, setFilter] = useState<FilterType>("all");
  const [sortBy, setSortBy] = useState<SortType>("due-then-priority");
  const [pendingDelete, setPendingDelete] = useState<TodoTask | null>(null);

  const counts = useMemo(() => {
    let active = 0;
    let completed = 0;
    let overdue = 0;

    for (const task of tasks) {
      if (task.completed) {
        completed += 1;
      } else {
        active += 1;
        if (isTaskOverdue(task, todayKey)) {
          overdue += 1;
        }
      }
    }

    return {
      all: tasks.length,
      active,
      completed,
      overdue,
    };
  }, [tasks, todayKey]);

  const visibleTasks = useMemo(() => {
    const filtered = filterTasks(tasks, filter, todayKey);
    return sortTasks(filtered, sortBy);
  }, [tasks, filter, sortBy, todayKey]);

  const formattedToday = useMemo(() => {
    if (!todayKey) return "";
    const [year, month, day] = todayKey.split("-").map(Number);
    return new Intl.DateTimeFormat("ro-RO", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(new Date(year, month - 1, day));
  }, [todayKey]);

  const handleAddTask = (draft: TodoDraft) => {
    const newTask: TodoTask = {
      id: generateTaskId(),
      title: draft.title,
      description: draft.description,
      priority: draft.priority,
      dueDate: draft.dueDate,
      completed: false,
      createdAt: Date.now(),
    };
    writeTasksToStorage([newTask, ...tasks]);
  };

  const handleToggleComplete = (id: string) => {
    const updated = tasks.map((task) =>
      task.id === id ? { ...task, completed: !task.completed } : task
    );
    writeTasksToStorage(updated);
  };

  const handleUpdateTask = (id: string, draft: TodoDraft) => {
    const updated = tasks.map((task) =>
      task.id === id
        ? {
            ...task,
            title: draft.title,
            description: draft.description,
            priority: draft.priority,
            dueDate: draft.dueDate,
          }
        : task
    );
    writeTasksToStorage(updated);
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    const remaining = tasks.filter((task) => task.id !== pendingDelete.id);
    writeTasksToStorage(remaining);
    setPendingDelete(null);
  };

  return (
    <div className={styles.pageWrapper}>
      <main className={styles.container}>
        <header className={styles.header}>
          <div>
            <p className={styles.eyebrow}>
              {formattedToday || "Organizator personal"}
            </p>
            <h1 className={styles.heading}>Sarcinile mele</h1>
          </div>

          <div className={styles.statsRow} aria-label="Rezumat sarcini">
            <div className={styles.statChip}>
              <span className={styles.statValue}>
                {isHydrated ? counts.active : "—"}
              </span>
              <span className={styles.statLabel}>Active</span>
            </div>
            <div
              className={`${styles.statChip} ${
                isHydrated && counts.overdue > 0 ? styles.statChipAlert : ""
              }`}
            >
              <span className={styles.statValue}>
                {isHydrated ? counts.overdue : "—"}
              </span>
              <span className={styles.statLabel}>Depășite</span>
            </div>
            <div className={styles.statChip}>
              <span className={styles.statValue}>
                {isHydrated ? counts.completed : "—"}
              </span>
              <span className={styles.statLabel}>Finalizate</span>
            </div>
          </div>
        </header>

        <section className={styles.composerCard} aria-label="Adaugă o sarcină">
          <TodoForm mode="create" todayKey={todayKey} onSubmit={handleAddTask} />
        </section>

        <section className={styles.toolbar} aria-label="Filtrare și sortare">
          <div
            className={styles.filterTabs}
            role="tablist"
            aria-label="Filtrează sarcinile"
          >
            {FILTERS.map((key) => {
              const selected = filter === key;
              const count = counts[key];
              const isOverdueAlert = key === "overdue" && count > 0;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={selected}
                  className={`${styles.filterTab} ${
                    selected ? styles.filterTabActive : ""
                  } ${isOverdueAlert ? styles.filterTabOverdue : ""}`}
                  onClick={() => setFilter(key)}
                >
                  <span>{FILTER_LABELS[key]}</span>
                  <span className={styles.filterCount}>
                    {isHydrated ? count : 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className={styles.sortWrapper}>
            <label className={styles.sortLabel} htmlFor="todo-sort-select">
              Sortare:
            </label>
            <select
              id="todo-sort-select"
              className={styles.sortSelect}
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortType)}
            >
              {SORTS.map((key) => (
                <option key={key} value={key}>
                  {SORT_LABELS[key]}
                </option>
              ))}
            </select>
          </div>
        </section>

        <section aria-label="Lista de sarcini">
          {!isHydrated ? (
            <div className={styles.loadingState} aria-busy="true">
              Se încarcă sarcinile salvate...
            </div>
          ) : visibleTasks.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>
                {EMPTY_MESSAGES[filter].title}
              </p>
              <p className={styles.emptySubtitle}>
                {EMPTY_MESSAGES[filter].subtitle}
              </p>
            </div>
          ) : (
            <ul className={styles.taskList}>
              {visibleTasks.map((task) => (
                <TodoItem
                  key={task.id}
                  task={task}
                  todayKey={todayKey}
                  onToggleComplete={handleToggleComplete}
                  onUpdate={handleUpdateTask}
                  onRequestDelete={setPendingDelete}
                />
              ))}
            </ul>
          )}
        </section>
      </main>

      <ConfirmDeleteModal
        task={pendingDelete}
        onConfirm={handleConfirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
