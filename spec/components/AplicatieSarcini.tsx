"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import styles from "@/app/page.module.css";
import ElementSarcina from "@/components/ElementSarcina";
import FiltreSarcini from "@/components/FiltreSarcini";
import FormularSarcina from "@/components/FormularSarcina";
import {
  adaugaSarcina,
  comutaFinalizareSarcina,
  editeazaSarcina,
  esteSarcinaDepasita,
  filtreazaSarcini,
  sorteazaSarcini,
  stergeSarcina,
  type DataCalendaristica,
  type DateFormularSarcina,
  type FiltruSarcini,
  type Sarcina,
} from "@/lib/sarcini";
import {
  citesteSarciniDinBrowser,
  genereazaIdSarcina,
  obtineDataAziLocala,
  obtineMilisecundePanaLaMiezulNoptii,
  salveazaSarciniInBrowser,
} from "@/lib/stocare";

const MESAJE_FILTRU_GOL: Readonly<Record<FiltruSarcini, string>> = {
  toate: "Nu există nicio sarcină încă.",
  active: "Nu există sarcini active.",
  finalizate: "Nu există sarcini finalizate.",
  depasite: "Nu există sarcini depășite.",
};

export default function AplicatieSarcini() {
  const [sarcini, setSarcini] = useState<Sarcina[]>([]);
  const [dataAzi, setDataAzi] = useState<DataCalendaristica | null>(null);
  const [esteIncarcat, setEsteIncarcat] = useState(false);
  const [citireReusita, setCitireReusita] = useState(false);
  const [eroareCitire, setEroareCitire] = useState<string | null>(null);
  const [eroareScriere, setEroareScriere] = useState<string | null>(null);

  const [filtruActiv, setFiltruActiv] = useState<FiltruSarcini>("toate");
  const [idEditat, setIdEditat] = useState<string | null>(null);
  const [idConfirmareStergere, setIdConfirmareStergere] = useState<
    string | null
  >(null);
  const aIncarcatInitial = useRef(false);

  useEffect(() => {
    let anulat = false;

    queueMicrotask(() => {
      if (anulat) {
        return;
      }

      if (!aIncarcatInitial.current) {
        aIncarcatInitial.current = true;
        const rezultatCitire = citesteSarciniDinBrowser();
        if (rezultatCitire.ok) {
          setSarcini(sorteazaSarcini(rezultatCitire.sarcini));
          setCitireReusita(true);
          setEroareCitire(null);
        } else {
          setCitireReusita(false);
          setEroareCitire(rezultatCitire.eroare);
        }
      }

      setDataAzi(obtineDataAziLocala());
      setEsteIncarcat(true);
    });

    return () => {
      anulat = true;
    };
  }, []);

  useEffect(() => {
    let idTimer: ReturnType<typeof setTimeout> | null = null;
    let demontat = false;

    const actualizeazaDataDacaESchimbata = () => {
      const dataCurenta = obtineDataAziLocala();
      setDataAzi((dataPrecedenta) =>
        dataPrecedenta === dataCurenta ? dataPrecedenta : dataCurenta,
      );
    };

    const programeazaMiezulNoptii = () => {
      if (idTimer !== null) {
        clearTimeout(idTimer);
      }
      const intarziere = obtineMilisecundePanaLaMiezulNoptii() + 50;
      idTimer = setTimeout(() => {
        if (demontat) {
          return;
        }
        actualizeazaDataDacaESchimbata();
        programeazaMiezulNoptii();
      }, intarziere);
    };

    const laSchimbareVizibilitate = () => {
      if (document.visibilityState === "visible") {
        actualizeazaDataDacaESchimbata();
        programeazaMiezulNoptii();
      }
    };

    const laFocus = () => {
      actualizeazaDataDacaESchimbata();
      programeazaMiezulNoptii();
    };

    programeazaMiezulNoptii();
    document.addEventListener("visibilitychange", laSchimbareVizibilitate);
    window.addEventListener("focus", laFocus);

    return () => {
      demontat = true;
      if (idTimer !== null) {
        clearTimeout(idTimer);
      }
      document.removeEventListener(
        "visibilitychange",
        laSchimbareVizibilitate,
      );
      window.removeEventListener("focus", laFocus);
    };
  }, []);

  function aplicaSiPersista(listaNoua: readonly Sarcina[]) {
    const listaSortata = sorteazaSarcini(listaNoua);
    setSarcini(listaSortata);

    if (!esteIncarcat || !citireReusita) {
      return;
    }

    const rezultatScriere = salveazaSarciniInBrowser(listaSortata);
    if (rezultatScriere.ok) {
      setEroareScriere(null);
    } else {
      setEroareScriere(rezultatScriere.eroare);
    }
  }

  function gestioneazaAdaugare(date: DateFormularSarcina): boolean {
    if (!esteIncarcat) {
      return false;
    }

    const rezultat = adaugaSarcina(sarcini, genereazaIdSarcina(), date);
    if (!rezultat.ok) {
      return false;
    }

    aplicaSiPersista(rezultat.valoare);
    return true;
  }

  function gestioneazaComutareFinalizare(id: string) {
    const listaNoua = comutaFinalizareSarcina(sarcini, id);
    if (idEditat === id) {
      setIdEditat(null);
    }
    if (idConfirmareStergere === id) {
      setIdConfirmareStergere(null);
    }
    aplicaSiPersista(listaNoua);
  }

  function gestioneazaDeschidereEditare(id: string) {
    setIdEditat(id);
    setIdConfirmareStergere(null);
  }

  function gestioneazaSalvareEditare(
    id: string,
    date: DateFormularSarcina,
  ): boolean {
    const rezultat = editeazaSarcina(sarcini, id, date);
    if (!rezultat.ok) {
      return false;
    }

    aplicaSiPersista(rezultat.valoare);
    setIdEditat(null);
    return true;
  }

  function gestioneazaAnulareEditare() {
    setIdEditat(null);
  }

  function gestioneazaSolicitareStergere(id: string) {
    setIdConfirmareStergere(id);
    setIdEditat(null);
  }

  function gestioneazaConfirmareStergere(id: string) {
    const listaNoua = stergeSarcina(sarcini, id);
    if (idConfirmareStergere === id) {
      setIdConfirmareStergere(null);
    }
    if (idEditat === id) {
      setIdEditat(null);
    }
    aplicaSiPersista(listaNoua);
  }

  function gestioneazaAnulareStergere() {
    setIdConfirmareStergere(null);
  }

  function gestioneazaSchimbareFiltru(filtru: FiltruSarcini) {
    setFiltruActiv(filtru);
    setIdEditat(null);
    setIdConfirmareStergere(null);
  }

  const sarciniSortate = useMemo(() => sorteazaSarcini(sarcini), [sarcini]);

  const contoare = useMemo<Readonly<Record<FiltruSarcini, number>>>(
    () => ({
      toate: sarciniSortate.length,
      active: filtreazaSarcini(sarciniSortate, "active", dataAzi).length,
      finalizate: filtreazaSarcini(sarciniSortate, "finalizate", dataAzi)
        .length,
      depasite: filtreazaSarcini(sarciniSortate, "depasite", dataAzi).length,
    }),
    [sarciniSortate, dataAzi],
  );

  const sarciniAfisate = useMemo(
    () => filtreazaSarcini(sarciniSortate, filtruActiv, dataAzi),
    [sarciniSortate, filtruActiv, dataAzi],
  );

  return (
    <>
      {eroareCitire ? (
        <div className={styles.avertismentStocare} role="alert">
          {eroareCitire} Modificările făcute acum nu vor suprascrie datele
          existente din stocare.
        </div>
      ) : null}

      {eroareScriere ? (
        <div className={styles.avertismentStocare} role="alert">
          {eroareScriere}
        </div>
      ) : null}

      <FormularSarcina
        onAdauga={gestioneazaAdaugare}
        dezactivat={!esteIncarcat}
      />

      <section aria-label="Lista de sarcini">
        <FiltreSarcini
          filtruActiv={filtruActiv}
          contoare={contoare}
          onSchimbaFiltru={gestioneazaSchimbareFiltru}
        />

        {!esteIncarcat ? (
          <p className={styles.stareGoala}>Se încarcă sarcinile...</p>
        ) : sarciniSortate.length === 0 ? (
          <p className={styles.stareGoala}>
            Nu există nicio sarcină încă. Adaugă prima sarcină folosind
            formularul de mai sus.
          </p>
        ) : sarciniAfisate.length === 0 ? (
          <p className={styles.stareGoala}>{MESAJE_FILTRU_GOL[filtruActiv]}</p>
        ) : (
          <ul className={styles.listaSarcini}>
            {sarciniAfisate.map((sarcina) => (
              <ElementSarcina
                key={sarcina.id}
                sarcina={sarcina}
                esteDepasita={esteSarcinaDepasita(sarcina, dataAzi)}
                esteInEditare={idEditat === sarcina.id}
                esteInConfirmareStergere={idConfirmareStergere === sarcina.id}
                onComutaFinalizare={gestioneazaComutareFinalizare}
                onDeschideEditare={gestioneazaDeschidereEditare}
                onSalveazaEditare={gestioneazaSalvareEditare}
                onAnuleazaEditare={gestioneazaAnulareEditare}
                onSolicitaStergere={gestioneazaSolicitareStergere}
                onConfirmaStergere={gestioneazaConfirmareStergere}
                onAnuleazaStergere={gestioneazaAnulareStergere}
              />
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
