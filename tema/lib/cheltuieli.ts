/** Numărul maxim de membri acceptat într-un grup pentru calculul exact. */
export const MAX_MEMBRI = 12;

/** Versiunea curentă a schemei de date salvate în localStorage. */
export const STORAGE_VERSION = 1 as const;

/** Plafonul maxim pentru o cheltuială individuală, exprimat în bani întregi (10.000.000,00 lei). */
export const MAX_SUMA_BANI = 1_000_000_000;

/** Sumă în bani întregi (1 leu = 100 bani), întotdeauna un întreg sigur JS. */
export type Bani = number;

export interface Membru {
  readonly id: string;
  readonly nume: string;
}

export interface Cheltuiala {
  readonly id: string;
  readonly descriere: string;
  readonly sumaBani: Bani;
  readonly platitorId: string;
  readonly beneficiariIds: readonly string[];
}

export interface StareGrup {
  readonly versiune: typeof STORAGE_VERSION;
  readonly membri: readonly Membru[];
  readonly cheltuieli: readonly Cheltuiala[];
}

export interface SoldMembru {
  readonly membruId: string;
  readonly nume: string;
  readonly totalPlatitBani: Bani;
  readonly totalDatoratBani: Bani;
  readonly soldBani: Bani;
}

export interface Transfer {
  readonly deLaId: string;
  readonly catreId: string;
  readonly sumaBani: Bani;
}

export type RezultatValidare<T> =
  | { readonly ok: true; readonly valoare: T }
  | { readonly ok: false; readonly eroare: string };

export interface RezultatIncarcareStare {
  readonly stare: StareGrup;
  readonly corupt: boolean;
  readonly avertisment: string | null;
}

function neimplementat(numeFunctie: string): never {
  throw new Error(`Funcția ${numeFunctie} nu este încă implementată.`);
}

/** Creează și întoarce o stare goală nouă de grup la fiecare apel. */
export function creeazaStareGoala(): StareGrup {
  return {
    versiune: STORAGE_VERSION,
    membri: [],
    cheltuieli: [],
  };
}

/** Normalizează numele unui membru pentru comparații de unicitate. */
export function normalizeazaNumeMembru(nume: string): string {
  void nume;
  return neimplementat("normalizeazaNumeMembru");
}

/** Verifică dacă valoarea este un număr întreg sigur în JavaScript. */
export function esteIntregSigur(valoare: unknown): valoare is number {
  void valoare;
  return neimplementat("esteIntregSigur");
}

/** Adună două sume în bani întregi, prevenind depășirea intervalului sigur. */
export function adunaBaniSigur(a: Bani, b: Bani): RezultatValidare<Bani> {
  void a;
  void b;
  return neimplementat("adunaBaniSigur");
}

/** Scade două sume în bani întregi, prevenind depășirea intervalului sigur. */
export function scadeBaniSigur(a: Bani, b: Bani): RezultatValidare<Bani> {
  void a;
  void b;
  return neimplementat("scadeBaniSigur");
}

/** Convertește o singură sumă introdusă ca text în bani întregi, fără aritmetică float. */
export function parseazaSumaInBani(input: string): RezultatValidare<Bani> {
  void input;
  return neimplementat("parseazaSumaInBani");
}

/** Formatează o sumă în bani întregi sub formă de lei și bani în limba română. */
export function formateazaBani(
  sumaBani: Bani,
  optiuni?: { readonly cuSemn?: boolean }
): string {
  void sumaBani;
  void optiuni;
  return neimplementat("formateazaBani");
}

/** Adaugă un membru nou în grup, întorcând o nouă stare imutabilă. */
export function adaugaMembru(
  stare: StareGrup,
  nume: string,
  idNou: string
): RezultatValidare<StareGrup> {
  void stare;
  void nume;
  void idNou;
  return neimplementat("adaugaMembru");
}

/** Șterge un membru din grup dacă nu este implicat în nicio cheltuială. */
export function stergeMembru(
  stare: StareGrup,
  membruId: string
): RezultatValidare<StareGrup> {
  void stare;
  void membruId;
  return neimplementat("stergeMembru");
}

/** Adaugă o cheltuială nouă în grup, întorcând o nouă stare imutabilă. */
export function adaugaCheltuiala(
  stare: StareGrup,
  input: {
    readonly id: string;
    readonly descriere: string;
    readonly sumaBani: Bani;
    readonly platitorId: string;
    readonly beneficiariIds: readonly string[];
  }
): RezultatValidare<StareGrup> {
  void stare;
  void input;
  return neimplementat("adaugaCheltuiala");
}

/** Șterge o cheltuială existentă din grup, întorcând o nouă stare imutabilă. */
export function stergeCheltuiala(
  stare: StareGrup,
  cheltuialaId: string
): RezultatValidare<StareGrup> {
  void stare;
  void cheltuialaId;
  return neimplementat("stergeCheltuiala");
}

/** Împarte egal o sumă în bani între beneficiari, distribuind restul în ordinea grupului. */
export function imparteSumaEgal(
  sumaBani: Bani,
  beneficiariIds: readonly string[],
  ordineMembriIds: readonly string[]
): RezultatValidare<Readonly<Record<string, Bani>>> {
  void sumaBani;
  void beneficiariIds;
  void ordineMembriIds;
  return neimplementat("imparteSumaEgal");
}

/** Calculează soldul net pentru fiecare membru al grupului. */
export function calculeazaSolduri(
  stare: StareGrup
): RezultatValidare<readonly SoldMembru[]> {
  void stare;
  return neimplementat("calculeazaSolduri");
}

/** Calculează lista minimă globală de transferuri care stinge toate soldurile. */
export function calculeazaTransferuriMinime(
  solduri: readonly SoldMembru[]
): RezultatValidare<readonly Transfer[]> {
  void solduri;
  return neimplementat("calculeazaTransferuriMinime");
}

/** Validează structura și constrângerile unei stări de grup primite din exterior. */
export function valideazaStareGrup(raw: unknown): RezultatValidare<StareGrup> {
  void raw;
  return neimplementat("valideazaStareGrup");
}

/** Parsează și validează textul JSON citit din stocarea locală. */
export function parseazaStareSalvata(jsonText: string): RezultatIncarcareStare {
  void jsonText;
  return neimplementat("parseazaStareSalvata");
}

/** Serializează starea grupului în format JSON pentru stocarea locală. */
export function serializeazaStare(stare: StareGrup): string {
  void stare;
  return neimplementat("serializeazaStare");
}
