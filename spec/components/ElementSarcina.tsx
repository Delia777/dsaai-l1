"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import styles from "@/app/page.module.css";
import {
  valideazaDateSarcina,
  type DateFormularSarcina,
  type EroriValidareSarcina,
  type PrioritateSarcina,
  type Sarcina,
} from "@/lib/sarcini";

export interface ElementSarcinaProps {
  readonly sarcina: Sarcina;
  readonly esteDepasita: boolean;
  readonly esteInEditare: boolean;
  readonly esteInConfirmareStergere: boolean;
  readonly onComutaFinalizare: (id: string) => void;
  readonly onDeschideEditare: (id: string) => void;
  readonly onSalveazaEditare: (id: string, date: DateFormularSarcina) => boolean;
  readonly onAnuleazaEditare: () => void;
  readonly onSolicitaStergere: (id: string) => void;
  readonly onConfirmaStergere: (id: string) => void;
  readonly onAnuleazaStergere: () => void;
}

const ETICHETE_PRIORITATE: Readonly<Record<PrioritateSarcina, string>> = {
  mica: "Mică",
  medie: "Medie",
  mare: "Mare",
};

const CLASE_PRIORITATE: Readonly<Record<PrioritateSarcina, string>> = {
  mica: styles.prioritateMica,
  medie: styles.prioritateMedie,
  mare: styles.prioritateMare,
};

const OPTIUNI_PRIORITATE: ReadonlyArray<{
  readonly valoare: PrioritateSarcina;
  readonly eticheta: string;
}> = [
  { valoare: "mica", eticheta: "Mică" },
  { valoare: "medie", eticheta: "Medie" },
  { valoare: "mare", eticheta: "Mare" },
];

function formateazaTermenAfisare(termen: string): string {
  const [an, luna, zi] = termen.split("-");
  if (!an || !luna || !zi) {
    return termen;
  }
  return `${zi}.${luna}.${an}`;
}

interface FormularEditareInlineProps {
  readonly sarcina: Sarcina;
  readonly onSalveaza: (id: string, date: DateFormularSarcina) => boolean;
  readonly onAnuleaza: () => void;
}

function FormularEditareInline({
  sarcina,
  onSalveaza,
  onAnuleaza,
}: FormularEditareInlineProps) {
  const idTitlu = useId();
  const idEroareTitlu = useId();
  const idPrioritate = useId();
  const idTermen = useId();
  const idEroareTermen = useId();

  const [titlu, setTitlu] = useState(sarcina.titlu);
  const [prioritate, setPrioritate] = useState<PrioritateSarcina>(
    sarcina.prioritate,
  );
  const [termen, setTermen] = useState(sarcina.termen ?? "");
  const [erori, setErori] = useState<EroriValidareSarcina>({});

  const refInputTermen = useRef<HTMLInputElement>(null);

  function gestioneazaSalvare(eveniment: FormEvent<HTMLFormElement>) {
    eveniment.preventDefault();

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

    onSalveaza(sarcina.id, dateDeValidat);
  }

  return (
    <form
      className={styles.formularEditare}
      onSubmit={gestioneazaSalvare}
      aria-label={`Editează sarcina „${sarcina.titlu}”`}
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
          onChange={(eveniment) => {
            setTitlu(eveniment.target.value);
            if (erori.titlu) {
              setErori((precedent) => ({ ...precedent, titlu: undefined }));
            }
          }}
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

      <div className={styles.actiuniInline}>
        <button
          type="button"
          onClick={onAnuleaza}
          className={styles.butonSecundar}
        >
          Anulează
        </button>
        <button type="submit" className={styles.butonPrimar}>
          Salvează modificările
        </button>
      </div>
    </form>
  );
}

export default function ElementSarcina({
  sarcina,
  esteDepasita,
  esteInEditare,
  esteInConfirmareStergere,
  onComutaFinalizare,
  onDeschideEditare,
  onSalveazaEditare,
  onAnuleazaEditare,
  onSolicitaStergere,
  onConfirmaStergere,
  onAnuleazaStergere,
}: ElementSarcinaProps) {
  const claseElement = [
    styles.elementSarcina,
    esteDepasita ? styles.elementDepasit : "",
    sarcina.finalizata ? styles.elementFinalizat : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <li className={claseElement}>
      {esteInEditare ? (
        <FormularEditareInline
          sarcina={sarcina}
          onSalveaza={onSalveazaEditare}
          onAnuleaza={onAnuleazaEditare}
        />
      ) : (
        <>
          <div className={styles.randPrincipalSarcina}>
            <div className={styles.zonaBifaSiText}>
              <input
                type="checkbox"
                checked={sarcina.finalizata}
                onChange={() => onComutaFinalizare(sarcina.id)}
                className={styles.checkboxFinalizare}
                aria-label={`Marchează „${sarcina.titlu}” ca ${sarcina.finalizata ? "nefinalizată" : "finalizată"}`}
              />
              <div className={styles.continutSarcina}>
                <span
                  className={`${styles.titluSarcina} ${sarcina.finalizata ? styles.titluSarcinaFinalizat : ""}`}
                >
                  {sarcina.titlu}
                </span>

                <div className={styles.metaSarcina}>
                  <span
                    className={`${styles.badge} ${CLASE_PRIORITATE[sarcina.prioritate]}`}
                  >
                    Prioritate: {ETICHETE_PRIORITATE[sarcina.prioritate]}
                  </span>

                  {sarcina.termen ? (
                    <span className={`${styles.badge} ${styles.badgeTermen}`}>
                      Termen:{" "}
                      <time dateTime={sarcina.termen}>
                        {formateazaTermenAfisare(sarcina.termen)}
                      </time>
                    </span>
                  ) : (
                    <span className={`${styles.badge} ${styles.badgeTermen}`}>
                      Fără termen
                    </span>
                  )}

                  {esteDepasita ? (
                    <span className={`${styles.badge} ${styles.badgeDepasita}`}>
                      <span aria-hidden="true">⚠</span> Depășită
                    </span>
                  ) : null}
                </div>
              </div>
            </div>

            <div className={styles.actiuniSarcina}>
              <button
                type="button"
                onClick={() => onDeschideEditare(sarcina.id)}
                className={styles.butonSecundar}
                aria-label={`Editează „${sarcina.titlu}”`}
              >
                Editează
              </button>
              <button
                type="button"
                onClick={() => onSolicitaStergere(sarcina.id)}
                className={styles.butonPericol}
                aria-label={`Șterge „${sarcina.titlu}”`}
              >
                Șterge
              </button>
            </div>
          </div>

          {esteInConfirmareStergere ? (
            <div
              className={styles.confirmareStergere}
              role="region"
              aria-label={`Confirmare ștergere pentru „${sarcina.titlu}”`}
            >
              <p className={styles.mesajConfirmare}>
                Sigur vrei să ștergi definitiv această sarcină?
              </p>
              <div className={styles.actiuniInline}>
                <button
                  type="button"
                  onClick={onAnuleazaStergere}
                  className={styles.butonSecundar}
                >
                  Anulează
                </button>
                <button
                  type="button"
                  onClick={() => onConfirmaStergere(sarcina.id)}
                  className={styles.butonPericolSolid}
                >
                  Confirmă ștergerea
                </button>
              </div>
            </div>
          ) : null}
        </>
      )}
    </li>
  );
}
