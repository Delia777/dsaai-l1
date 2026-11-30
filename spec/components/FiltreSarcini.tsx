"use client";

import styles from "@/app/page.module.css";
import type { FiltruSarcini } from "@/lib/sarcini";

export interface FiltreSarciniProps {
  readonly filtruActiv: FiltruSarcini;
  readonly contoare: Readonly<Record<FiltruSarcini, number>>;
  readonly onSchimbaFiltru: (filtru: FiltruSarcini) => void;
}

const OPTIUNI_FILTRE: ReadonlyArray<{
  readonly cheie: FiltruSarcini;
  readonly eticheta: string;
}> = [
  { cheie: "toate", eticheta: "Toate" },
  { cheie: "active", eticheta: "Active" },
  { cheie: "finalizate", eticheta: "Finalizate" },
  { cheie: "depasite", eticheta: "Depășite" },
];

export default function FiltreSarcini({
  filtruActiv,
  contoare,
  onSchimbaFiltru,
}: FiltreSarciniProps) {
  return (
    <div className={styles.baraFiltre}>
      <div
        className={styles.grupFiltre}
        role="group"
        aria-label="Filtrare sarcini"
      >
        {OPTIUNI_FILTRE.map((filtru) => {
          const esteActiv = filtruActiv === filtru.cheie;
          return (
            <button
              key={filtru.cheie}
              type="button"
              onClick={() => onSchimbaFiltru(filtru.cheie)}
              aria-pressed={esteActiv}
              className={`${styles.butonFiltru} ${esteActiv ? styles.butonFiltruActiv : ""}`}
            >
              <span>{filtru.eticheta}</span>
              <span className={styles.contorFiltru}>
                {contoare[filtru.cheie]}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
