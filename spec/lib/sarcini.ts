export type PrioritateSarcina = "mica" | "medie" | "mare";

export type FiltruSarcini = "toate" | "active" | "finalizate" | "depasite";

/** Dată calendaristică validă în format strict "YYYY-MM-DD". */
export type DataCalendaristica = string;

export interface Sarcina {
  readonly id: string;
  /** Titlu curățat prin trim(), lungime 1..120 caractere. */
  readonly titlu: string;
  readonly prioritate: PrioritateSarcina;
  readonly termen: DataCalendaristica | null;
  readonly finalizata: boolean;
}

export interface DateFormularSarcina {
  readonly titlu: string;
  readonly prioritate: PrioritateSarcina;
  readonly termen: string;
}

export interface EroriValidareSarcina {
  readonly titlu?: string;
  readonly termen?: string;
}

export type RezultatValidare<T> =
  | { readonly ok: true; readonly valoare: T }
  | { readonly ok: false; readonly erori: EroriValidareSarcina };

export const LUNGIME_MAXIMA_TITLU = 120;
export const PRIORITATE_IMPLICITA: PrioritateSarcina = "medie";
export const CHEIE_STOCARE_SARCINI = "todo.sarcini.v1";

function neimplementat(numeFunctie: string): never {
  throw new Error(`Funcția ${numeFunctie} nu este încă implementată.`);
}

/** Verifică dacă un șir reprezintă o dată calendaristică reală în format YYYY-MM-DD. */
export function esteDataCalendaristicaValida(valoare: string): boolean {
  void valoare;
  return neimplementat("esteDataCalendaristicaValida");
}

/** Validează și curăță (trim) titlul: 1..120 caractere, fără trunchiere peste 120. */
export function valideazaTitlu(
  titluBrut: string,
):
  | { readonly ok: true; readonly valoare: string }
  | { readonly ok: false; readonly eroare: string } {
  void titluBrut;
  return neimplementat("valideazaTitlu");
}

/** Validează termenul opțional: șir gol/null/undefined -> null, altfel dată validă YYYY-MM-DD. */
export function valideazaTermen(
  termenBrut: string | null | undefined,
):
  | { readonly ok: true; readonly valoare: DataCalendaristica | null }
  | { readonly ok: false; readonly eroare: string } {
  void termenBrut;
  return neimplementat("valideazaTermen");
}

/** Validează împreună datele introduse la adăugare și editare. */
export function valideazaDateSarcina(
  date: DateFormularSarcina,
): RezultatValidare<{
  readonly titlu: string;
  readonly prioritate: PrioritateSarcina;
  readonly termen: DataCalendaristica | null;
}> {
  void date;
  return neimplementat("valideazaDateSarcina");
}
