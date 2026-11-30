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

const ZILE_IN_LUNA = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31] as const;
const FORMAT_DATA_CALENDARISTICA = /^(\d{4})-(\d{2})-(\d{2})$/;

function esteAnBisect(an: number): boolean {
  return an % 4 === 0 && (an % 100 !== 0 || an % 400 === 0);
}

function numarZileInLuna(an: number, luna: number): number {
  if (luna === 2 && esteAnBisect(an)) {
    return 29;
  }
  return ZILE_IN_LUNA[luna - 1];
}

/** Verifică dacă un șir reprezintă o dată calendaristică reală în format YYYY-MM-DD. */
export function esteDataCalendaristicaValida(valoare: string): boolean {
  const potrivire = FORMAT_DATA_CALENDARISTICA.exec(valoare);
  if (!potrivire) {
    return false;
  }

  const an = Number(potrivire[1]);
  const luna = Number(potrivire[2]);
  const zi = Number(potrivire[3]);

  if (an < 1 || luna < 1 || luna > 12) {
    return false;
  }

  return zi >= 1 && zi <= numarZileInLuna(an, luna);
}

/** Validează și curăță (trim) titlul: 1..120 caractere, fără trunchiere peste 120. */
export function valideazaTitlu(
  titluBrut: string,
):
  | { readonly ok: true; readonly valoare: string }
  | { readonly ok: false; readonly eroare: string } {
  const titluCuratat = titluBrut.trim();

  if (titluCuratat.length === 0) {
    return {
      ok: false,
      eroare: "Titlul este obligatoriu și nu poate fi gol.",
    };
  }

  if (titluCuratat.length > LUNGIME_MAXIMA_TITLU) {
    return {
      ok: false,
      eroare: `Titlul nu poate depăși ${LUNGIME_MAXIMA_TITLU} de caractere (acum are ${titluCuratat.length}).`,
    };
  }

  return { ok: true, valoare: titluCuratat };
}

/** Validează termenul opțional: șir gol/null/undefined -> null, altfel dată validă YYYY-MM-DD. */
export function valideazaTermen(
  termenBrut: string | null | undefined,
):
  | { readonly ok: true; readonly valoare: DataCalendaristica | null }
  | { readonly ok: false; readonly eroare: string } {
  if (termenBrut === null || termenBrut === undefined) {
    return { ok: true, valoare: null };
  }

  const termenCuratat = termenBrut.trim();
  if (termenCuratat.length === 0) {
    return { ok: true, valoare: null };
  }

  if (!esteDataCalendaristicaValida(termenCuratat)) {
    return {
      ok: false,
      eroare:
        "Termenul trebuie să fie o dată calendaristică validă (AAAA-LL-ZZ).",
    };
  }

  return { ok: true, valoare: termenCuratat };
}

/** Validează împreună datele introduse la adăugare și editare. */
export function valideazaDateSarcina(
  date: DateFormularSarcina,
): RezultatValidare<{
  readonly titlu: string;
  readonly prioritate: PrioritateSarcina;
  readonly termen: DataCalendaristica | null;
}> {
  const rezultatTitlu = valideazaTitlu(date.titlu);
  const rezultatTermen = valideazaTermen(date.termen);

  if (!rezultatTitlu.ok || !rezultatTermen.ok) {
    return {
      ok: false,
      erori: {
        ...(rezultatTitlu.ok ? {} : { titlu: rezultatTitlu.eroare }),
        ...(rezultatTermen.ok ? {} : { termen: rezultatTermen.eroare }),
      },
    };
  }

  return {
    ok: true,
    valoare: {
      titlu: rezultatTitlu.valoare,
      prioritate: date.prioritate,
      termen: rezultatTermen.valoare,
    },
  };
}

/** Formatează un obiect Date primit ca argument în YYYY-MM-DD folosind ora locală (fără toISOString). */
export function formateazaDataLocala(data: Date): DataCalendaristica {
  const an = String(data.getFullYear()).padStart(4, "0");
  const luna = String(data.getMonth() + 1).padStart(2, "0");
  const zi = String(data.getDate()).padStart(2, "0");
  return `${an}-${luna}-${zi}`;
}

/** Calculează milisecundele rămase până la următorul 00:00:00 local pentru un Date dat. */
export function calculeazaMilisecundePanaLaMiezulNoptii(acum: Date): number {
  const urmatorulMiezDeNoapte = new Date(
    acum.getFullYear(),
    acum.getMonth(),
    acum.getDate() + 1,
    0,
    0,
    0,
    0,
  );
  return Math.max(0, urmatorulMiezDeNoapte.getTime() - acum.getTime());
}

/** Returnează true doar dacă sarcina este nefinalizată și are termen strict înainte de dataAzi. */
export function esteSarcinaDepasita(
  sarcina: Sarcina,
  dataAzi: DataCalendaristica | null,
): boolean {
  if (sarcina.finalizata || sarcina.termen === null || dataAzi === null) {
    return false;
  }

  if (
    !esteDataCalendaristicaValida(sarcina.termen) ||
    !esteDataCalendaristicaValida(dataAzi)
  ) {
    return false;
  }

  return sarcina.termen < dataAzi;
}

const ORDINE_PRIORITATE: Record<PrioritateSarcina, number> = {
  mare: 0,
  medie: 1,
  mica: 2,
};

/** Comparator determinist: nefinalizate -> termen crescător (null la final) -> prioritate (mare>medie>mica) -> titlu A–Z în ordonare naturală românească (localeCompare("ro"), nu ASCII/UTF-16). */
export function comparaSarcini(a: Sarcina, b: Sarcina): number {
  if (a.finalizata !== b.finalizata) {
    return a.finalizata ? 1 : -1;
  }

  if (a.termen !== b.termen) {
    if (a.termen === null) {
      return 1;
    }
    if (b.termen === null) {
      return -1;
    }
    return a.termen < b.termen ? -1 : 1;
  }

  const diferentaPrioritate =
    ORDINE_PRIORITATE[a.prioritate] - ORDINE_PRIORITATE[b.prioritate];
  if (diferentaPrioritate !== 0) {
    return diferentaPrioritate;
  }

  const diferentaTitluBaza = a.titlu.localeCompare(b.titlu, "ro", {
    sensitivity: "base",
  });
  if (diferentaTitluBaza !== 0) {
    return diferentaTitluBaza;
  }

  return a.titlu.localeCompare(b.titlu, "ro");
}

/** Returnează o copie nouă a listei sortată conform comparaSarcini. */
export function sorteazaSarcini(sarcini: readonly Sarcina[]): Sarcina[] {
  return [...sarcini].sort(comparaSarcini);
}

/** Returnează o copie nouă filtrată (păstrând ordinea sortată dacă intrarea e sortată). */
export function filtreazaSarcini(
  sarcini: readonly Sarcina[],
  filtru: FiltruSarcini,
  dataAzi: DataCalendaristica | null,
): Sarcina[] {
  switch (filtru) {
    case "toate":
      return [...sarcini];
    case "active":
      return sarcini.filter((sarcina) => !sarcina.finalizata);
    case "finalizate":
      return sarcini.filter((sarcina) => sarcina.finalizata);
    case "depasite":
      return sarcini.filter((sarcina) =>
        esteSarcinaDepasita(sarcina, dataAzi),
      );
  }
}

/** Creează și validează o sarcină nouă fără a genera id intern. */
export function creeazaSarcina(
  id: string,
  date: DateFormularSarcina,
): RezultatValidare<Sarcina> {
  const validare = valideazaDateSarcina(date);
  if (!validare.ok) {
    return validare;
  }

  return {
    ok: true,
    valoare: {
      id,
      titlu: validare.valoare.titlu,
      prioritate: validare.valoare.prioritate,
      termen: validare.valoare.termen,
      finalizata: false,
    },
  };
}

/** Adaugă o sarcină validată într-un tablou nou. */
export function adaugaSarcina(
  sarcini: readonly Sarcina[],
  id: string,
  date: DateFormularSarcina,
): RezultatValidare<Sarcina[]> {
  const creata = creeazaSarcina(id, date);
  if (!creata.ok) {
    return creata;
  }

  return {
    ok: true,
    valoare: [...sarcini, creata.valoare],
  };
}

/** Editează o sarcină existentă (cu aceeași validare) și returnează un tablou nou. */
export function editeazaSarcina(
  sarcini: readonly Sarcina[],
  id: string,
  date: DateFormularSarcina,
): RezultatValidare<Sarcina[]> {
  const validare = valideazaDateSarcina(date);
  if (!validare.ok) {
    return validare;
  }

  return {
    ok: true,
    valoare: sarcini.map((sarcina) =>
      sarcina.id === id
        ? {
            ...sarcina,
            titlu: validare.valoare.titlu,
            prioritate: validare.valoare.prioritate,
            termen: validare.valoare.termen,
          }
        : sarcina,
    ),
  };
}

/** Inversează starea finalizata pentru sarcina cu id-ul dat într-un tablou nou. */
export function comutaFinalizareSarcina(
  sarcini: readonly Sarcina[],
  id: string,
): Sarcina[] {
  return sarcini.map((sarcina) =>
    sarcina.id === id
      ? { ...sarcina, finalizata: !sarcina.finalizata }
      : sarcina,
  );
}

/** Elimină sarcina cu id-ul dat și returnează un tablou nou. */
export function stergeSarcina(
  sarcini: readonly Sarcina[],
  id: string,
): Sarcina[] {
  return sarcini.filter((sarcina) => sarcina.id !== id);
}

const PRIORITATI_VALIDE = new Set<string>(["mica", "medie", "mare"]);

function estePrioritateSarcina(valoare: unknown): valoare is PrioritateSarcina {
  return typeof valoare === "string" && PRIORITATI_VALIDE.has(valoare);
}

function esteObiectSimplu(
  valoare: unknown,
): valoare is Record<string, unknown> {
  return (
    typeof valoare === "object" && valoare !== null && !Array.isArray(valoare)
  );
}

function normalizeazaSarcinaDinStorage(element: unknown): Sarcina | null {
  if (!esteObiectSimplu(element) || typeof element.id !== "string") {
    return null;
  }

  const id = element.id.trim();
  if (id.length === 0 || typeof element.titlu !== "string") {
    return null;
  }

  const validareTitlu = valideazaTitlu(element.titlu);
  if (!validareTitlu.ok || !estePrioritateSarcina(element.prioritate)) {
    return null;
  }

  let termen: DataCalendaristica | null;
  if (element.termen === null) {
    termen = null;
  } else if (
    typeof element.termen === "string" &&
    esteDataCalendaristicaValida(element.termen)
  ) {
    termen = element.termen;
  } else {
    return null;
  }

  if (typeof element.finalizata !== "boolean") {
    return null;
  }

  return {
    id,
    titlu: validareTitlu.valoare,
    prioritate: element.prioritate,
    termen,
    finalizata: element.finalizata,
  };
}

/** Interpretează JSON-ul din localStorage: returnează [] la format global invalid și păstrează doar elementele valide la corupere parțială. */
export function parseazaSarciniDinStorage(jsonBrut: string | null): Sarcina[] {
  if (jsonBrut === null || jsonBrut.trim().length === 0) {
    return [];
  }

  let parsat: unknown;
  try {
    parsat = JSON.parse(jsonBrut) as unknown;
  } catch {
    return [];
  }

  if (!Array.isArray(parsat)) {
    return [];
  }

  const rezultat: Sarcina[] = [];
  const iduriVazute = new Set<string>();

  for (const element of parsat) {
    const sarcina = normalizeazaSarcinaDinStorage(element);
    if (sarcina !== null && !iduriVazute.has(sarcina.id)) {
      iduriVazute.add(sarcina.id);
      rezultat.push(sarcina);
    }
  }

  return rezultat;
}

/** Serializează lista de sarcini pentru salvarea în localStorage. */
export function serializeazaSarciniPentruStorage(
  sarcini: readonly Sarcina[],
): string {
  return JSON.stringify(sarcini);
}
