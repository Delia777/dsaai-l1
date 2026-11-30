import {
  CHEIE_STOCARE_SARCINI,
  calculeazaMilisecundePanaLaMiezulNoptii,
  formateazaDataLocala,
  parseazaSarciniDinStorage,
  serializeazaSarciniPentruStorage,
  type DataCalendaristica,
  type Sarcina,
} from "./sarcini";

export type RezultatCitireStocare =
  | { readonly ok: true; readonly sarcini: Sarcina[] }
  | { readonly ok: false; readonly eroare: string };

export type RezultatScriereStocare =
  | { readonly ok: true }
  | { readonly ok: false; readonly eroare: string };

/** Citește sarcinile din localStorage exclusiv în browser, distingând succesul de erorile de acces. */
export function citesteSarciniDinBrowser(): RezultatCitireStocare {
  if (typeof window === "undefined") {
    return {
      ok: false,
      eroare: "Stocarea locală nu este disponibilă în afara browserului.",
    };
  }

  try {
    const jsonBrut = window.localStorage.getItem(CHEIE_STOCARE_SARCINI);
    return {
      ok: true,
      sarcini: parseazaSarciniDinStorage(jsonBrut),
    };
  } catch {
    return {
      ok: false,
      eroare:
        "Nu s-au putut citi sarcinile din stocarea locală a browserului.",
    };
  }
}

/** Salvează sarcinile în localStorage exclusiv în browser, protejat împotriva erorilor de stocare. */
export function salveazaSarciniInBrowser(
  sarcini: readonly Sarcina[],
): RezultatScriereStocare {
  if (typeof window === "undefined") {
    return {
      ok: false,
      eroare: "Stocarea locală nu este disponibilă în afara browserului.",
    };
  }

  try {
    const jsonSerializat = serializeazaSarciniPentruStorage(sarcini);
    window.localStorage.setItem(CHEIE_STOCARE_SARCINI, jsonSerializat);
    return { ok: true };
  } catch {
    return {
      ok: false,
      eroare:
        "Nu s-au putut salva sarcinile în stocarea locală a browserului.",
    };
  }
}

/** Obține data calendaristică locală curentă (YYYY-MM-DD) la momentul apelului. */
export function obtineDataAziLocala(): DataCalendaristica {
  return formateazaDataLocala(new Date());
}

/** Obține numărul de milisecunde până la următorul 00:00:00 local la momentul apelului. */
export function obtineMilisecundePanaLaMiezulNoptii(): number {
  return calculeazaMilisecundePanaLaMiezulNoptii(new Date());
}

/** Generează un identificator unic pentru o sarcină nouă, exclusiv la apel. */
export function genereazaIdSarcina(): string {
  if (
    typeof globalThis.crypto !== "undefined" &&
    typeof globalThis.crypto.randomUUID === "function"
  ) {
    return globalThis.crypto.randomUUID();
  }

  return `sarcina-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}
