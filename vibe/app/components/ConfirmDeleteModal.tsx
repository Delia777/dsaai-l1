"use client";

import { useEffect, useRef } from "react";
import type { TodoTask } from "@/app/types/todo";
import styles from "./TodoApp.module.css";

interface ConfirmDeleteModalProps {
  task: TodoTask | null;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDeleteModal({
  task,
  onConfirm,
  onCancel,
}: ConfirmDeleteModalProps) {
  const cancelButtonRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!task) return;

    cancelButtonRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onCancel();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [task, onCancel]);

  if (!task) return null;

  return (
    <div
      className={styles.modalBackdrop}
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onCancel();
        }
      }}
    >
      <div
        className={styles.modalDialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-delete-title"
        aria-describedby="confirm-delete-desc"
      >
        <div className={styles.modalIcon} aria-hidden="true">
          <svg viewBox="0 0 24 24" fill="none">
            <path
              d="M12 9V13M12 17H12.01M10.29 3.86L1.82 18A2 2 0 003.53 21H20.47A2 2 0 0022.18 18L13.71 3.86A2 2 0 0010.29 3.86Z"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </div>

        <h2 id="confirm-delete-title" className={styles.modalTitle}>
          Ștergi această sarcină?
        </h2>
        <p id="confirm-delete-desc" className={styles.modalBody}>
          Sarcina <strong>„{task.title}”</strong> va fi eliminată definitiv și
          nu va mai putea fi recuperată.
        </p>

        <div className={styles.modalActions}>
          <button
            ref={cancelButtonRef}
            type="button"
            className={styles.secondaryButton}
            onClick={onCancel}
          >
            Anulează
          </button>
          <button
            type="button"
            className={styles.dangerButton}
            onClick={onConfirm}
          >
            Șterge sarcina
          </button>
        </div>
      </div>
    </div>
  );
}
