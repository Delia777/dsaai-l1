"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import styles from "@/app/page.module.css";
import {
  PRIORITATE_IMPLICITA,
  valideazaDateSarcina,
  type DateFormularSarcina,
  type EroriValidareSarcina,
  type PrioritateSarcina,
} from "@/lib/sarcini";

export interface FormularSarcinaProps {
  readonly onAdauga: (date: DateFormularSarcina) => boolean;
  readonly dezactivat?: boolean;
}

const OPTIUNI_PRIORITATE: ReadonlyArray<{
  readonly valoare: PrioritateSarcina;
  readonly eticheta: string;
}> = [
  { valoare: "mica", eticheta: "Mică" },
  { valoare: "medie", eticheta: "Medie" },
  { valoare: "mare", eticheta: "Mare" },
];

export default function FormularSarcina({
  onAdauga,
  dezactivat = false,
}: FormularSarcinaProps) {
  const idTitlu = useId();
  const idEroareTitlu = useId();
  const idPrioritate = useId();
  const idTermen = useId();
  const idEroareTermen = useId();

  const [titlu, setTitlu] = useState("");
  const [prioritate, setPrioritate] =
    useState<PrioritateSarcina>(PRIORITATE_IMPLICITA);
  const [termen, setTermen] = useState("");
  const [erori, setErori] = useState<EroriValidareSarcina>({});

  const refInputTermen = useRef<HTMLInputElement>(null);

  function gestioneazaTrimitere(eveniment: FormEvent<HTMLFormElement>) {
    eveniment.preventDefault();

    if (dezactivat) {
      return;
    }

    const badInputTermen = Boolean(refInputTermen.current?.validity.badInput);

    const dateDeValidat: DateFormularSarcina = {
      titlu,
      prioritate,
      termen: badInputTermen ? "dată-invalidă" : termen,
    };

    const rezultat = valideazaDateSarcina(dateDeValidat);
    if (!rezultat.ok) {
      setErori(rezultat.erori);
      return;
    }

    const adaugata = onAdauga(dateDeValidat);
    if (adaugata) {
      setTitlu("");
      setPrioritate(PRIORITATE_IMPLICITA);
      setTermen("");
      setErori({});
    }
  }

  return (
    <section className={styles.cardFormular} aria-labelledby="titlu-formular">
      <h2 id="titlu-formular" className={styles.titluSectiune}>
        Adaugă o sarcină nouă
      </h2>

      <form
        className={styles.formularSarcina}
        onSubmit={gestioneazaTrimitere}
        noValidate
      >
        <div className={styles.campGrup}>
          <label htmlFor={idTitlu} className={styles.etichetaCamp}>
            Titlu (obligatoriu, maximum 120 de caractere)
          </label>
          <input
            id={idTitlu}
            name="titlu"
            type="text"
            value={titlu}
            disabled={dezactivat}
            onChange={(eveniment) => {
              setTitlu(eveniment.target.value);
              if (erori.titlu) {
                setErori((precedent) => ({ ...precedent, titlu: undefined }));
              }
            }}
            placeholder="Ex.: Pregătește raportul săptămânal"
            className={`${styles.inputText} ${erori.titlu ? styles.inputInvalid : ""}`}
            aria-required="true"
            aria-invalid={Boolean(erori.titlu)}
            aria-describedby={erori.titlu ? idEroareTitlu : undefined}
          />
          {erori.titlu ? (
            <p id={idEroareTitlu} className={styles.mesajEroare} role="alert">
              {erori.titlu}
            </p>
          ) : null}
        </div>

        <div className={styles.randControale}>
          <div className={styles.campGrup}>
            <label htmlFor={idPrioritate} className={styles.etichetaCamp}>
              Prioritate
            </label>
            <select
              id={idPrioritate}
              name="prioritate"
              value={prioritate}
              disabled={dezactivat}
              onChange={(eveniment) =>
                setPrioritate(eveniment.target.value as PrioritateSarcina)
              }
              className={styles.selectPrioritate}
            >
              {OPTIUNI_PRIORITATE.map((optiune) => (
                <option key={optiune.valoare} value={optiune.valoare}>
                  {optiune.eticheta}
                </option>
              ))}
            </select>
          </div>

          <div className={styles.campGrup}>
            <label htmlFor={idTermen} className={styles.etichetaCamp}>
              Termen (opțional)
            </label>
            <input
              ref={refInputTermen}
              id={idTermen}
              name="termen"
              type="date"
              value={termen}
              disabled={dezactivat}
              onChange={(eveniment) => {
                setTermen(eveniment.target.value);
                if (erori.termen && !eveniment.currentTarget.validity.badInput) {
                  setErori((precedent) => ({ ...precedent, termen: undefined }));
                }
              }}
              onInput={(eveniment) => {
                if (erori.termen && !eveniment.currentTarget.validity.badInput) {
                  setErori((precedent) => ({ ...precedent, termen: undefined }));
                }
              }}
              className={`${styles.inputData} ${erori.termen ? styles.inputInvalid : ""}`}
              aria-invalid={Boolean(erori.termen)}
              aria-describedby={erori.termen ? idEroareTermen : undefined}
            />
            {erori.termen ? (
              <p id={idEroareTermen} className={styles.mesajEroare} role="alert">
                {erori.termen}
              </p>
            ) : null}
          </div>
        </div>

        <div className={styles.actiuniFormular}>
          <button
            type="submit"
            disabled={dezactivat}
            className={styles.butonPrimar}
          >
            Adaugă sarcina
          </button>
        </div>
      </form>
    </section>
  );
}
