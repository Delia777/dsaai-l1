"use client";

import { useState } from "react";
import {
  PRIORITY_LABELS,
  getDueBadgeInfo,
  isTaskOverdue,
} from "@/app/lib/todo-utils";
import type { TodoDraft, TodoTask } from "@/app/types/todo";
import TodoForm from "./TodoForm";
import styles from "./TodoApp.module.css";

interface TodoItemProps {
  task: TodoTask;
  todayKey: string;
  onToggleComplete: (id: string) => void;
  onUpdate: (id: string, draft: TodoDraft) => void;
  onRequestDelete: (task: TodoTask) => void;
}

export default function TodoItem({
  task,
  todayKey,
  onToggleComplete,
  onUpdate,
  onRequestDelete,
}: TodoItemProps) {
  const [isEditing, setIsEditing] = useState(false);

  const overdue = isTaskOverdue(task, todayKey);
  const dueBadge = getDueBadgeInfo(task, todayKey);

  if (isEditing) {
    return (
      <li
        className={`${styles.taskCard} ${styles.taskCardEditing} ${
          overdue ? styles.taskCardOverdue : ""
        }`}
      >
        <div className={styles.editHeader}>
          <span className={styles.editBadge}>Editare sarcină</span>
        </div>
        <TodoForm
          mode="edit"
          todayKey={todayKey}
          initialValues={{
            title: task.title,
            description: task.description,
            priority: task.priority,
            dueDate: task.dueDate,
          }}
          onSubmit={(draft) => {
            onUpdate(task.id, draft);
            setIsEditing(false);
          }}
          onCancel={() => setIsEditing(false)}
        />
      </li>
    );
  }

  return (
    <li
      className={`${styles.taskCard} ${
        task.completed ? styles.taskCardCompleted : ""
      } ${overdue ? styles.taskCardOverdue : ""}`}
    >
      <div className={styles.taskMain}>
        <label className={styles.checkboxWrapper}>
          <input
            type="checkbox"
            className={styles.checkboxInput}
            checked={task.completed}
            onChange={() => onToggleComplete(task.id)}
            aria-label={
              task.completed
                ? `Marchează "${task.title}" ca activă`
                : `Marchează "${task.title}" drept finalizată`
            }
          />
          <span className={styles.checkboxVisual} aria-hidden="true">
            {task.completed && (
              <svg viewBox="0 0 16 16" fill="none">
                <path
                  d="M3.5 8.5L6.5 11.5L12.5 4.5"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            )}
          </span>
        </label>

        <div className={styles.taskContent}>
          <div className={styles.taskTitleRow}>
            <h3 className={styles.taskTitle}>{task.title}</h3>
            {overdue && (
              <span className={styles.overduePill}>Depășită</span>
            )}
          </div>

          {task.description && (
            <p className={styles.taskDescription}>{task.description}</p>
          )}

          <div className={styles.taskMeta}>
            <span
              className={`${styles.priorityBadge} ${
                styles[`priorityBadge_${task.priority}`]
              }`}
            >
              <span
                className={`${styles.priorityDot} ${
                  styles[`priorityDot_${task.priority}`]
                }`}
                aria-hidden="true"
              />
              Prioritate {PRIORITY_LABELS[task.priority].toLowerCase()}
            </span>

            <span
              className={`${styles.dueBadge} ${
                styles[`dueBadge_${dueBadge.tone}`]
              }`}
            >
              <svg
                className={styles.metaIcon}
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <rect
                  x="2"
                  y="3"
                  width="12"
                  height="11"
                  rx="2"
                  stroke="currentColor"
                  strokeWidth="1.4"
                />
                <path
                  d="M5 1.75V4.25M11 1.75V4.25M2 6.5H14"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinecap="round"
                />
              </svg>
              {dueBadge.text}
            </span>
          </div>
        </div>
      </div>

      <div className={styles.taskActions}>
        <button
          type="button"
          className={styles.iconButton}
          onClick={() => setIsEditing(true)}
          aria-label={`Editează "${task.title}"`}
          title="Editează"
        >
          Editează
        </button>
        <button
          type="button"
          className={`${styles.iconButton} ${styles.deleteActionButton}`}
          onClick={() => onRequestDelete(task)}
          aria-label={`Șterge "${task.title}"`}
          title="Șterge"
        >
          Șterge
        </button>
      </div>
    </li>
  );
}
