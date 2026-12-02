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
  return nume.trim().toLocaleLowerCase("ro-RO");
}

/** Verifică dacă valoarea este un număr întreg sigur în JavaScript. */
export function esteIntregSigur(valoare: unknown): valoare is number {
  return typeof valoare === "number" && Number.isSafeInteger(valoare);
}

/** Adună două sume în bani întregi, prevenind depășirea intervalului sigur. */
export function adunaBaniSigur(a: Bani, b: Bani): RezultatValidare<Bani> {
  if (!esteIntregSigur(a) || !esteIntregSigur(b)) {
    return {
      ok: false,
      eroare: "Sumele trebuie să fie numere întregi sigure de bani.",
    };
  }

  if (b > 0 && a > Number.MAX_SAFE_INTEGER - b) {
    return {
      ok: false,
      eroare: "Suma calculată depășește limita maximă a întregilor siguri.",
    };
  }

  if (b < 0 && a < Number.MIN_SAFE_INTEGER - b) {
    return {
      ok: false,
      eroare: "Suma calculată coboară sub limita minimă a întregilor siguri.",
    };
  }

  const rezultat = a + b;
  return { ok: true, valoare: rezultat === 0 ? 0 : rezultat };
}

/** Scade două sume în bani întregi, prevenind depășirea intervalului sigur. */
export function scadeBaniSigur(a: Bani, b: Bani): RezultatValidare<Bani> {
  if (!esteIntregSigur(b)) {
    return {
      ok: false,
      eroare: "Sumele trebuie să fie numere întregi sigure de bani.",
    };
  }

  // În JS Number.MIN_SAFE_INTEGER === -Number.MAX_SAFE_INTEGER, deci -b este mereu întreg sigur.
  return adunaBaniSigur(a, b === 0 ? 0 : -b);
}

/** Convertește o singură sumă introdusă ca text în bani întregi, fără aritmetică float. */
export function parseazaSumaInBani(input: string): RezultatValidare<Bani> {
  if (typeof input !== "string") {
    return {
      ok: false,
      eroare: "Suma trebuie introdusă ca text.",
    };
  }

  const curat = input.trim();
  if (curat.length === 0) {
    return {
      ok: false,
      eroare: "Introduceți o sumă pozitivă în lei (de ex. 12,50).",
    };
  }

  if (/^\d+[.,]\d{3,}$/.test(curat)) {
    return {
      ok: false,
      eroare: "Suma poate avea cel mult două zecimale.",
    };
  }

  if (!/^\d+(?:[.,]\d{1,2})?$/.test(curat)) {
    return {
      ok: false,
      eroare:
        "Introduceți o singură sumă pozitivă validă, fără expresii (de ex. 12,50).",
    };
  }

  const [parteIntreagaBruta, parteZecimalaBruta = ""] = curat.split(/[.,]/);
  const parteIntreaga = parteIntreagaBruta.replace(/^0+/, "") || "0";
  const parteZecimala = parteZecimalaBruta.padEnd(2, "0");

  const maxBaniRest = MAX_SUMA_BANI % 100;
  const maxLei = (MAX_SUMA_BANI - maxBaniRest) / 100;
  const maxLeiText = String(maxLei);

  if (parteIntreaga.length > maxLeiText.length) {
    return {
      ok: false,
      eroare: `Suma depășește plafonul maxim permis (${formateazaBani(MAX_SUMA_BANI)}).`,
    };
  }

  const lei = Number.parseInt(parteIntreaga, 10);
  const baniZecimali = Number.parseInt(parteZecimala, 10);

  if (lei > maxLei || (lei === maxLei && baniZecimali > maxBaniRest)) {
    return {
      ok: false,
      eroare: `Suma depășește plafonul maxim permis (${formateazaBani(MAX_SUMA_BANI)}).`,
    };
  }

  const totalBani = lei * 100 + baniZecimali;
  if (totalBani <= 0) {
    return {
      ok: false,
      eroare: "Suma trebuie să fie mai mare decât 0,00 lei.",
    };
  }

  if (!esteIntregSigur(totalBani)) {
    return {
      ok: false,
      eroare: "Suma depășește intervalul de numere întregi sigure.",
    };
  }

  return { ok: true, valoare: totalBani };
}

/** Formatează o sumă în bani întregi sub formă de lei și bani în limba română. */
export function formateazaBani(
  sumaBani: Bani,
  optiuni?: { readonly cuSemn?: boolean }
): string {
  if (!esteIntregSigur(sumaBani)) {
    throw new Error("Suma de formatat trebuie să fie un număr întreg sigur de bani.");
  }

  if (sumaBani === 0) {
    return "0,00 lei";
  }

  const esteNegativ = sumaBani < 0;
  const absBani = Math.abs(sumaBani);
  const restBani = absBani % 100;
  const lei = (absBani - restBani) / 100;
  const prefix = esteNegativ ? "-" : optiuni?.cuSemn ? "+" : "";

  return `${prefix}${lei},${String(restBani).padStart(2, "0")} lei`;
}

/** Adaugă un membru nou în grup, întorcând o nouă stare imutabilă. */
export function adaugaMembru(
  stare: StareGrup,
  nume: string,
  idNou: string
): RezultatValidare<StareGrup> {
  const numeCurat = typeof nume === "string" ? nume.trim() : "";
  if (numeCurat.length === 0) {
    return {
      ok: false,
      eroare: "Introduceți numele membrului.",
    };
  }

  const idCurat = typeof idNou === "string" ? idNou.trim() : "";
  if (idCurat.length === 0) {
    return {
      ok: false,
      eroare: "Identificatorul membrului nu poate fi gol.",
    };
  }

  if (stare.membri.length >= MAX_MEMBRI) {
    return {
      ok: false,
      eroare: `Grupul poate avea cel mult ${MAX_MEMBRI} membri. Nu mai puteți adăuga încă un membru.`,
    };
  }

  if (stare.membri.some((membru) => membru.id === idCurat)) {
    return {
      ok: false,
      eroare: "Există deja un membru cu acest identificator.",
    };
  }

  const numeNormalizat = normalizeazaNumeMembru(numeCurat);
  if (
    stare.membri.some(
      (membru) => normalizeazaNumeMembru(membru.nume) === numeNormalizat
    )
  ) {
    return {
      ok: false,
      eroare: `Membrul „${numeCurat}” există deja în grup.`,
    };
  }

  return {
    ok: true,
    valoare: {
      ...stare,
      membri: [...stare.membri, { id: idCurat, nume: numeCurat }],
    },
  };
}

/** Șterge un membru din grup dacă nu este implicat în nicio cheltuială. */
export function stergeMembru(
  stare: StareGrup,
  membruId: string
): RezultatValidare<StareGrup> {
  const membru = stare.membri.find((m) => m.id === membruId);
  if (!membru) {
    return {
      ok: false,
      eroare: "Membrul selectat nu există în grup.",
    };
  }

  const esteImplicat = stare.cheltuieli.some(
    (cheltuiala) =>
      cheltuiala.platitorId === membruId ||
      cheltuiala.beneficiariIds.includes(membruId)
  );
  if (esteImplicat) {
    return {
      ok: false,
      eroare: `Membrul „${membru.nume}” nu poate fi șters deoarece este implicat într-o cheltuială. Eliminați mai întâi cheltuielile respective.`,
    };
  }

  return {
    ok: true,
    valoare: {
      ...stare,
      membri: stare.membri.filter((m) => m.id !== membruId),
    },
  };
}

function ordoneazaBeneficiariInGrup(
  beneficiariIds: readonly string[],
  ordineMembriIds: readonly string[]
): RezultatValidare<readonly string[]> {
  if (!Array.isArray(ordineMembriIds)) {
    return {
      ok: false,
      eroare: "Lista membrilor grupului este invalidă.",
    };
  }

  const setOrdine = new Set<string>();
  for (const id of ordineMembriIds) {
    if (typeof id !== "string" || id.trim().length === 0) {
      return {
        ok: false,
        eroare: "Lista membrilor conține un identificator invalid.",
      };
    }
    if (setOrdine.has(id)) {
      return {
        ok: false,
        eroare: "Lista membrilor grupului conține identificatori duplicați.",
      };
    }
    setOrdine.add(id);
  }

  if (!Array.isArray(beneficiariIds) || beneficiariIds.length === 0) {
    return {
      ok: false,
      eroare: "Selectați cel puțin un beneficiar pentru cheltuială.",
    };
  }

  const setBeneficiari = new Set<string>();
  for (const id of beneficiariIds) {
    if (typeof id !== "string" || !setOrdine.has(id)) {
      return {
        ok: false,
        eroare: "Unul dintre beneficiarii selectați nu există în grup.",
      };
    }
    if (setBeneficiari.has(id)) {
      return {
        ok: false,
        eroare: "Lista beneficiarilor conține duplicate.",
      };
    }
    setBeneficiari.add(id);
  }

  return {
    ok: true,
    valoare: ordineMembriIds.filter((id) => setBeneficiari.has(id)),
  };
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
  },
  optiuni?: { readonly limitaTotalBani?: Bani }
): RezultatValidare<StareGrup> {
  const limitaTotalBani = optiuni?.limitaTotalBani ?? Number.MAX_SAFE_INTEGER;
  if (!esteIntregSigur(limitaTotalBani) || limitaTotalBani <= 0) {
    return {
      ok: false,
      eroare: "Limita totalului cumulat trebuie să fie un număr întreg sigur pozitiv.",
    };
  }

  const idCurat = typeof input.id === "string" ? input.id.trim() : "";
  if (idCurat.length === 0) {
    return {
      ok: false,
      eroare: "Identificatorul cheltuielii nu poate fi gol.",
    };
  }

  if (stare.cheltuieli.some((cheltuiala) => cheltuiala.id === idCurat)) {
    return {
      ok: false,
      eroare: "Există deja o cheltuială cu acest identificator.",
    };
  }

  if (typeof input.descriere !== "string") {
    return {
      ok: false,
      eroare: "Descrierea cheltuielii trebuie să fie un text valid.",
    };
  }
  const descriereCurata = input.descriere.trim();

  if (!esteIntregSigur(input.sumaBani) || input.sumaBani <= 0) {
    return {
      ok: false,
      eroare: "Suma cheltuielii trebuie să fie mai mare decât 0,00 lei.",
    };
  }

  if (input.sumaBani > MAX_SUMA_BANI) {
    return {
      ok: false,
      eroare: `Suma cheltuielii depășește plafonul maxim permis (${formateazaBani(MAX_SUMA_BANI)}).`,
    };
  }

  if (!stare.membri.some((membru) => membru.id === input.platitorId)) {
    return {
      ok: false,
      eroare: "Plătitorul selectat nu există în grup.",
    };
  }

  const ordineMembriIds = stare.membri.map((membru) => membru.id);
  const beneficiariValidati = ordoneazaBeneficiariInGrup(
    input.beneficiariIds,
    ordineMembriIds
  );
  if (!beneficiariValidati.ok) {
    return beneficiariValidati;
  }

  let totalCumulat: Bani = 0;
  for (const cheltuiala of stare.cheltuieli) {
    const pas = adunaBaniSigur(totalCumulat, cheltuiala.sumaBani);
    if (!pas.ok) {
      return pas;
    }
    if (pas.valoare > limitaTotalBani) {
      return {
        ok: false,
        eroare: "Totalul cheltuielilor existente depășește limita sigură permisă.",
      };
    }
    totalCumulat = pas.valoare;
  }

  const totalNou = adunaBaniSigur(totalCumulat, input.sumaBani);
  if (!totalNou.ok) {
    return totalNou;
  }
  if (totalNou.valoare > limitaTotalBani) {
    return {
      ok: false,
      eroare: "Adăugarea cheltuielii ar depăși limita sigură a totalului cumulat.",
    };
  }

  return {
    ok: true,
    valoare: {
      ...stare,
      cheltuieli: [
        ...stare.cheltuieli,
        {
          id: idCurat,
          descriere: descriereCurata,
          sumaBani: input.sumaBani,
          platitorId: input.platitorId,
          beneficiariIds: beneficiariValidati.valoare,
        },
      ],
    },
  };
}

/** Șterge o cheltuială existentă din grup, întorcând o nouă stare imutabilă. */
export function stergeCheltuiala(
  stare: StareGrup,
  cheltuialaId: string
): RezultatValidare<StareGrup> {
  if (!stare.cheltuieli.some((cheltuiala) => cheltuiala.id === cheltuialaId)) {
    return {
      ok: false,
      eroare: "Cheltuiala selectată nu există în grup.",
    };
  }

  return {
    ok: true,
    valoare: {
      ...stare,
      cheltuieli: stare.cheltuieli.filter(
        (cheltuiala) => cheltuiala.id !== cheltuialaId
      ),
    },
  };
}

/** Împarte egal o sumă în bani între beneficiari, distribuind restul în ordinea grupului. */
export function imparteSumaEgal(
  sumaBani: Bani,
  beneficiariIds: readonly string[],
  ordineMembriIds: readonly string[]
): RezultatValidare<Readonly<Record<string, Bani>>> {
  if (!esteIntregSigur(sumaBani) || sumaBani <= 0) {
    return {
      ok: false,
      eroare: "Suma de împărțit trebuie să fie un număr întreg sigur strict pozitiv.",
    };
  }

  const beneficiariValidati = ordoneazaBeneficiariInGrup(
    beneficiariIds,
    ordineMembriIds
  );
  if (!beneficiariValidati.ok) {
    return beneficiariValidati;
  }

  const beneficiariOrdonati = beneficiariValidati.valoare;
  const k = beneficiariOrdonati.length;
  const rest = sumaBani % k;
  const baza = (sumaBani - rest) / k;

  const cote: Record<string, Bani> = {};
  for (const membruId of ordineMembriIds) {
    cote[membruId] = 0;
  }
  for (let i = 0; i < k; i += 1) {
    cote[beneficiariOrdonati[i]] = baza + (i < rest ? 1 : 0);
  }

  return { ok: true, valoare: cote };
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
