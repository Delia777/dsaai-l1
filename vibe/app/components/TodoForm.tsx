"use client";

import { useState, type FormEvent } from "react";
import {
  PRIORITY_LABELS,
  shiftDateKey,
} from "@/app/lib/todo-utils";
import type { Priority, TodoDraft } from "@/app/types/todo";
import styles from "./TodoApp.module.css";

interface TodoFormProps {
  mode: "create" | "edit";
  todayKey?: string;
  initialValues?: TodoDraft;
  onSubmit: (draft: TodoDraft) => void;
  onCancel?: () => void;
}

const PRIORITIES: Priority[] = ["low", "medium", "high"];

const DEFAULT_DRAFT: TodoDraft = {
  title: "",
  description: "",
  priority: "medium",
  dueDate: null,
};

export default function TodoForm({
  mode,
  todayKey = "",
  initialValues = DEFAULT_DRAFT,
  onSubmit,
  onCancel,
}: TodoFormProps) {
  const [title, setTitle] = useState(initialValues.title);
  const [description, setDescription] = useState(initialValues.description);
  const [priority, setPriority] = useState<Priority>(initialValues.priority);
  const [dueDate, setDueDate] = useState<string>(initialValues.dueDate ?? "");
  const [error, setError] = useState<string | null>(null);
  const [showNotes, setShowNotes] = useState(
    mode === "edit" || initialValues.description.trim().length > 0
  );

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedTitle = title.trim();
    if (!trimmedTitle) {
      setError("Te rog introdu titlul sarcinii.");
      return;
    }

    onSubmit({
      title: trimmedTitle,
      description: description.trim(),
      priority,
      dueDate: dueDate.trim() ? dueDate : null,
    });

    if (mode === "create") {
      setTitle("");
      setDescription("");
      setPriority("medium");
      setDueDate("");
      setError(null);
      setShowNotes(false);
    }
  };

  const tomorrowKey = todayKey ? shiftDateKey(todayKey, 1) : "";

  return (
    <form
      className={mode === "create" ? styles.createForm : styles.editForm}
      onSubmit={handleSubmit}
      noValidate
    >
      <div className={styles.formHeaderRow}>
        <label className={styles.srOnly} htmlFor={`todo-title-${mode}`}>
          Titlul sarcinii
        </label>
        <input
          id={`todo-title-${mode}`}
          type="text"
          className={styles.titleInput}
          placeholder="Ce ai de făcut? (ex: Pregătește raportul lunar)"
          value={title}
          onChange={(event) => {
            setTitle(event.target.value);
            if (error) setError(null);
          }}
          maxLength={140}
          autoFocus={mode === "edit"}
        />
        {mode === "create" && !showNotes && (
          <button
            type="button"
            className={styles.ghostButton}
            onClick={() => setShowNotes(true)}
          >
            + Detalii
          </button>
        )}
      </div>

      {error && (
        <p className={styles.formError} role="alert">
          {error}
        </p>
      )}

      {showNotes && (
        <div className={styles.notesRow}>
          <label className={styles.srOnly} htmlFor={`todo-desc-${mode}`}>
            Descriere (opțional)
          </label>
          <textarea
            id={`todo-desc-${mode}`}
            className={styles.descriptionInput}
            placeholder="Detalii sau observații (opțional)..."
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            rows={2}
            maxLength={500}
          />
        </div>
      )}

      <div className={styles.formControls}>
        <div className={styles.controlGroup}>
          <span className={styles.controlLabel}>Prioritate</span>
          <div
            className={styles.prioritySelector}
            role="group"
            aria-label="Prioritate sarcină"
          >
            {PRIORITIES.map((value) => {
              const active = priority === value;
              return (
                <button
                  key={value}
                  type="button"
                  className={`${styles.priorityOption} ${
                    styles[`priorityOption_${value}`]
                  } ${active ? styles.priorityOptionActive : ""}`}
                  onClick={() => setPriority(value)}
                  aria-pressed={active}
                >
                  <span
                    className={`${styles.priorityDot} ${
                      styles[`priorityDot_${value}`]
                    }`}
                    aria-hidden="true"
                  />
                  {PRIORITY_LABELS[value]}
                </button>
              );
            })}
          </div>
        </div>

        <div className={styles.controlGroup}>
          <label className={styles.controlLabel} htmlFor={`todo-due-${mode}`}>
            Termen
          </label>
          <div className={styles.dueControls}>
            <input
              id={`todo-due-${mode}`}
              type="date"
              className={styles.dateInput}
              value={dueDate}
              onChange={(event) => setDueDate(event.target.value)}
            />
            <div className={styles.quickDates}>
              {todayKey && (
                <button
                  type="button"
                  className={`${styles.quickDateBtn} ${
                    dueDate === todayKey ? styles.quickDateBtnActive : ""
                  }`}
                  onClick={() => setDueDate(todayKey)}
                >
                  Azi
                </button>
              )}
              {tomorrowKey && (
                <button
                  type="button"
                  className={`${styles.quickDateBtn} ${
                    dueDate === tomorrowKey ? styles.quickDateBtnActive : ""
                  }`}
                  onClick={() => setDueDate(tomorrowKey)}
                >
                  Mâine
                </button>
              )}
              {dueDate && (
                <button
                  type="button"
                  className={styles.quickDateBtn}
                  onClick={() => setDueDate("")}
                  title="Elimină termenul"
                >
                  Fără
                </button>
              )}
            </div>
          </div>
        </div>

        <div className={styles.formActions}>
          {mode === "edit" && onCancel && (
            <button
              type="button"
              className={styles.secondaryButton}
              onClick={onCancel}
            >
              Anulează
            </button>
          )}
          <button type="submit" className={styles.primaryButton}>
            {mode === "create" ? "Adaugă sarcină" : "Salvează"}
          </button>
        </div>
      </div>
    </form>
  );
}
