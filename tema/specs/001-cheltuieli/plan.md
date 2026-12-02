# Plan tehnic 001: Împărțirea cheltuielilor între colegi

Acest plan detaliază arhitectura tehnică, modelul de date, funcțiile pure, strategia de testare și gestionarea riscurilor pentru implementarea specificației din [spec.md](./spec.md), respectând regulile din [AGENTS.md](../../AGENTS.md) și convențiile Next.js 16 App Router din `node_modules/next/dist/docs/`.

---

## 1. Abordarea tehnică

### Separarea strictă între logica pură și browser/UI
1. **Nucleu de domeniu pur (`lib/cheltuieli.ts`)**:
   - Conține exclusiv funcții pure și tipuri TypeScript, fără nicio dependență de `window`, `localStorage`, DOM, React sau Next.js.
   - Rulează determinist atât în Node.js (Vitest), cât și în browser.
   - Nu modifică niciun obiect sau tablou primit ca argument (imutabilitate strictă: returnează obiecte și liste noi).
2. **Adaptor de persistență browser (`lib/storage.ts`)**:
   - Modul subțire dedicat accesului securizat la `window.localStorage` (verificare `typeof window !== "undefined"`, `try/catch` pentru `SecurityError` / `QuotaExceededError`).
   - Nu conține reguli de validare de domeniu: deleagă parsarea și validarea JSON către funcțiile pure din `lib/cheltuieli.ts`.
3. **Interfață Next.js App Router (`app/`)**:
   - Conform ghidului *Server and Client Components* și *Layouts and Pages* din `node_modules/next/dist/docs/01-app/01-getting-started/`:
     - `app/layout.tsx` rămâne **Server Component** (definește `<html lang="ro">`, fonturile și metadatele în română).
     - `app/page.tsx` rămâne **Server Component** și randeză componenta client rădăcină `<CheltuieliApp />`.
     - Directiva `"use client"` este plasată doar la granița componentei interactive (`app/components/CheltuieliApp.tsx`), fără a transforma layout-ul sau pagina în Client Components.
   - **Hydration-safe & încărcare sigură**:
     - Prima randare (SSR și hidratare inițială în client) folosește o stare neutră consistentă (`incarcareTerminata = false`), evitând orice nepotrivire de hidratare (*hydration mismatch*).
     - Citirea din `localStorage` se execută exclusiv după montare, în `useEffect(..., [])`.
     - Orice modificare a stării (adăugare/ștergere membru, adăugare/ștergere cheltuială, resetare) și salvarea în `localStorage` sunt blocate până când `incarcareTerminata === true`.

### Convenții monetare și constrângeri
- **Monedă unică (lei și bani)** reprezentată intern exclusiv prin numere întregi sigure de bani (`1 leu = 100 bani`), fără calcule în virgulă mobilă.
- **Plafon de grup**: `MAX_MEMBRI = 12`, aplicat atât la adăugare în UI/domeniu, cât și la validarea datelor restaurate din `localStorage`.
- **Calcul exact al transferurilor**: algoritm exact bazat pe programare dinamică pe măști de biți (*bitmask DP*), fără fallback greedy.
- **Zero dependențe noi**, fără `dangerouslySetInnerHTML`, interfață integral în limba română cu diacritice.

---

## 2. Fișierele și responsabilitățile lor

| Fișier | Rol | Responsabilități principale |
| --- | --- | --- |
| `lib/cheltuieli.ts` | Logică pură de domeniu | Tipuri, constante (`MAX_MEMBRI`, `MAX_SUMA_BANI`, `STORAGE_VERSION`), parsare/formatare sume, validare și operații imutabile pe membri/cheltuieli, împărțire egală deterministă, calcul solduri, algoritm exact pentru minimul global de transferuri, validare/serializare stare salvată. |
| `lib/cheltuieli.test.ts` | Teste unitare Vitest | Teste în `environment: "node"` pentru toate funcțiile pure, imutabilitate, cazuri limită (`0,01 lei`, `10,00 lei / 3`, neparticipanți, sold zero, `Number.MAX_SAFE_INTEGER`), minimalitate globală (inclusiv contraexemplul greedy=4 vs optim=3) și validare JSON corupt/peste limită. |
| `lib/storage.ts` | Adaptor `localStorage` | Citire și scriere sigură în `window.localStorage` cu tratarea lipsei de mediu browser și a erorilor de acces/cotă (`SecurityError`, `QuotaExceededError`), folosind `parseazaStareSalvata` și `serializeazaStare` din `lib/cheltuieli.ts`. |
| `app/layout.tsx` | Root Layout (Server Component) | Setează `lang="ro"`, metadate (`title`, `description`) în română cu diacritice și stilurile globale. |
| `app/page.tsx` | Pagina principală (Server Component) | Încarcă și randează `<CheltuieliApp />`. |
| `app/components/CheltuieliApp.tsx` | Container interactiv (`'use client'`) | Gestionează starea React, ciclul de încărcare din `localStorage` (`incarcareTerminata`), blocarea acțiunilor până la finalizarea încărcării, salvarea explicită după acțiunile valide ale utilizatorului, afișarea avertismentelor de storage și coordonarea secțiunilor UI. |
| `app/components/MembriSection.tsx` | Componentă UI (`'use client'`) | Formular adăugare membru (cu afișare contor `N / 12` și erori), listă membri în ordine deterministă, buton ștergere cu mesaj explicativ când membrul are cheltuieli. |
| `app/components/CheltuieliSection.tsx` | Componentă UI (`'use client'`) | Formular adăugare cheltuială (descriere, sumă ca o singură valoare numerică, selectare plătitor, bifare beneficiari), listă cheltuieli cu ștergere (fără editare). |
| `app/components/RezumatSection.tsx` | Componentă UI (`'use client'`) | Tabel/listă de solduri per membru (total plătit, total datorat, sold net) și lista propusă de transferuri minime (sau mesaj „Toate datoriile sunt stinse” când `N = 0`), fără buton „achitat”. |
| `app/globals.css` și `app/page.module.css` | Stilizare | Layout curat, responsiv, contrast accesibil și feedback vizual pentru erori/avertismente. |

*(Notă: Subcomponentele UI pot fi organizate în fișierele de mai sus pentru claritate și lizibilitate; nu au stare proprie de domeniu, primind datele și callback-urile din `CheltuieliApp.tsx`.)*

---

## 3. Modelul de date

```ts
/** Sumă în bani întregi (1 leu = 100 bani), întotdeauna un întreg sigur JS. */
export type Bani = number;

export interface Membru {
  readonly id: string;
  readonly nume: string;
}

export interface Cheltuiala {
  readonly id: string;
  readonly descriere: string;
  readonly sumaBani: Bani; // întreg sigur strict pozitiv (> 0)
  readonly platitorId: string;
  readonly beneficiariIds: readonly string[]; // nevid, fără duplicate, ID-uri valide
}

export interface StareGrup {
  readonly versiune: 1;
  readonly membri: readonly Membru[]; // maximum 12 elemente; ordinea definește distribuția restului
  readonly cheltuieli: readonly Cheltuiala[];
}

export interface SoldMembru {
  readonly membruId: string;
  readonly nume: string;
  readonly totalPlatitBani: Bani;
  readonly totalDatoratBani: Bani;
  readonly soldBani: Bani; // totalPlatitBani - totalDatoratBani
}

export interface Transfer {
  readonly deLaId: string;
  readonly catreId: string;
  readonly sumaBani: Bani; // întreg sigur strict pozitiv (> 0)
}

export type RezultatValidare<T> =
  | { readonly ok: true; readonly valoare: T }
  | { readonly ok: false; readonly eroare: string };

export interface RezultatIncarcareStare {
  readonly stare: StareGrup;
  readonly corupt: boolean;
  readonly avertisment: string | null;
}
```

**Constante de domeniu:**
- `MAX_MEMBRI = 12`
- `STORAGE_VERSION = 1`
- `MAX_SUMA_BANI = 1_000_000_000` (10.000.000,00 lei per cheltuială — limitează valoarea unei cheltuieli individuale, dar nu garantează singură siguranța totalului deoarece numărul de cheltuieli nu este limitat; din acest motiv, toate acumulările de totaluri, solduri și sume parțiale sunt verificate explicit prin `adunaBaniSigur` / `scadeBaniSigur`).

---

## 4. Funcțiile pure din `lib/cheltuieli.ts` și detaliile tehnice critice

### 4.1. Semnăturile funcțiilor pure exportate

```ts
// Stare inițială și normalizare
export function creeazaStareGoala(): StareGrup;
export function normalizeazaNumeMembru(nume: string): string;

// Aritmetică sigură în bani întregi
export function esteIntregSigur(valoare: unknown): valoare is number;
export function adunaBaniSigur(a: Bani, b: Bani): RezultatValidare<Bani>;
export function scadeBaniSigur(a: Bani, b: Bani): RezultatValidare<Bani>;

// Conversie și formatare
export function parseazaSumaInBani(input: string): RezultatValidare<Bani>;
export function formateazaBani(sumaBani: Bani, optiuni?: { readonly cuSemn?: boolean }): string;

// Operații imutabile pe membri și cheltuieli
export function adaugaMembru(
  stare: StareGrup,
  nume: string,
  idNou: string
): RezultatValidare<StareGrup>;

export function stergeMembru(
  stare: StareGrup,
  membruId: string
): RezultatValidare<StareGrup>;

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
): RezultatValidare<StareGrup>;

export function stergeCheltuiala(
  stare: StareGrup,
  cheltuialaId: string
): RezultatValidare<StareGrup>;

// Împărțire, solduri și transferuri
export function imparteSumaEgal(
  sumaBani: Bani,
  beneficiariIds: readonly string[],
  ordineMembriIds: readonly string[]
): RezultatValidare<Readonly<Record<string, Bani>>>;

export function calculeazaSolduri(
  stare: StareGrup
): RezultatValidare<readonly SoldMembru[]>;

export function calculeazaTransferuriMinime(
  solduri: readonly SoldMembru[]
): RezultatValidare<readonly Transfer[]>;

// Persistență și validare date salvate
export function valideazaStareGrup(raw: unknown): RezultatValidare<StareGrup>;
export function parseazaStareSalvata(jsonText: string): RezultatIncarcareStare;
export function serializeazaStare(stare: StareGrup): string;
```

---

### 4.2. Detaliere: Conversia exactă din text în bani întregi (`parseazaSumaInBani`)

**Regulă**: Câmpul acceptă o **singură sumă** pozitivă cu cel mult 2 zecimale (separator `,` sau `.`). Se interzic `Number(text) * 100`, `parseFloat` și expresiile matematice.

**Algoritm pas cu pas:**
1. Se elimină spațiile de la capete: `const curat = input.trim()`.
2. Se validează cu regex strict: `/^\d+(?:[.,]\d{1,2})?$/`.
   - Respinge imediat: șir gol, semne (`-10`, `+10`), expresii (`0,10 + 0,20`), spații interne (`1 000`), separatori multipli (`1.234,56` sau `1,2,3`), notație științifică (`1e2`), litere, mai mult de 2 zecimale (`10,123`).
3. Se identifică separatorul (`,` sau `.`) și se împarte șirul în:
   - `parteIntreaga`: cifrele dinaintea separatorului (sau tot șirul dacă nu există separator).
   - `parteZecimala`: cifrele de după separator, completate la dreapta cu `"0"` până la lungimea `2` (`padEnd(2, "0")`).
4. Se elimină zerourile nesemnificative de la începutul lui `parteIntreaga` (`replace(/^0+/, "") || "0"`).
5. **Protecție la depășire înainte de conversie**:
   - Se verifică în șir/BigInt că `(BigInt(parteIntreaga) * 100n + BigInt(parteZecimala)) <= BigInt(MAX_SUMA_BANI)` (și `<= BigInt(Number.MAX_SAFE_INTEGER)`).
   - Dacă depășește plafonul, se returnează eroare clară în română.
6. Se convertește în `number`: `const bani = Number(parteIntreaga) * 100 + Number(parteZecimala);`.
   - Deoarece `parteIntreaga` și `parteZecimala` sunt șiruri exclusiv din cifre și suma lor în bani este verificată `<= MAX_SUMA_BANI << Number.MAX_SAFE_INTEGER`, conversia este **100% exactă**, fără erori IEEE-754.
7. Se verifică `bani > 0` (respinge `0`, `0,00`, `0.0`) și `Number.isSafeInteger(bani)`.

**Exemple:**
- `"0,01"` → `1`
- `"0.1"` → `10`
- `"19,99"` → `1999`
- `"100"` → `10000`
- `"0,10 + 0,20"` → eroare (`"Introduceți o singură sumă validă, fără expresii (ex. 12,50)."`).
- `"12,345"` → eroare (`"Suma poate avea cel mult două zecimale."`).

---

### 4.3. Detaliere: Verificarea numerelor întregi sigure și prevenirea depășirilor

1. **Verificare per operand (`esteIntregSigur`)**:
   - `typeof v === "number" && Number.isSafeInteger(v)` (exclude `NaN`, `Infinity`, `-Infinity`, float-uri ca `12.5` și întregi nesiguri `> Number.MAX_SAFE_INTEGER`).
2. **Aritmetică cu detecție de overflow (`adunaBaniSigur`, `scadeBaniSigur`)**:
   - Înainte de `a + b`: verifică `esteIntregSigur(a) && esteIntregSigur(b)` și:
     - dacă `b > 0 && a > Number.MAX_SAFE_INTEGER - b` → eroare de depășire;
     - dacă `b < 0 && a < Number.MIN_SAFE_INTEGER - b` → eroare de depășire;
   - `scadeBaniSigur(a, b)` aplică aceeași logică pentru `a - b` (cu atenție la `b === Number.MIN_SAFE_INTEGER` sau verificare simetrică: `b < 0 && a > Number.MAX_SAFE_INTEGER + b`, respectiv `b > 0 && a < Number.MIN_SAFE_INTEGER + b`).
3. **Totalizarea cheltuielilor și a soldurilor**:
   - Atât la `adaugaCheltuiala`, cât și în `calculeazaSolduri` și `valideazaStareGrup`, toate acumulările (`totalPlatitBani`, `totalDatoratBani`, totalul general al cheltuielilor și `soldBani = totalPlatitBani - totalDatoratBani`) folosesc `adunaBaniSigur` / `scadeBaniSigur`.
   - Deoarece numărul de cheltuieli nu este limitat, plafonul individual `MAX_SUMA_BANI` nu garantează singur siguranța totalurilor; de aceea, `adaugaCheltuiala`, `calculeazaSolduri` și `valideazaStareGrup` verifică explicit fiecare acumulare cu `adunaBaniSigur` / `scadeBaniSigur`, inclusiv faptul că suma totală a cheltuielilor și fiecare sumă intermediară rămân în intervalul de întregi siguri (`Number.MIN_SAFE_INTEGER` .. `Number.MAX_SAFE_INTEGER`).
   - Parametrul opțional `optiuni?: { readonly limitaTotalBani?: Bani }` din `adaugaCheltuiala` are valoarea implicită `Number.MAX_SAFE_INTEGER`, acceptă exclusiv un întreg sigur pozitiv (deci cel mult `Number.MAX_SAFE_INTEGER`) și nu dezactivează verificările `adunaBaniSigur`. Rolul său este să permită testarea izolată a protecției de totalizare folosind sume individuale valide (`<= MAX_SUMA_BANI`), fără a construi milioane de cheltuieli.
   - În `calculeazaTransferuriMinime`, se verifică că fiecare sold este `esteIntregSigur`, că suma tuturor soldurilor (calculată cu `adunaBaniSigur`) este exact `0`, și că toate sumele parțiale din DP rămân întregi siguri.

---

### 4.4. Detaliere: Distribuirea restului după ordinea membrilor grupului

Funcția `imparteSumaEgal(sumaBani, beneficiariIds, ordineMembriIds)`:
1. Validează `esteIntregSigur(sumaBani) && sumaBani > 0`.
2. Validează `ordineMembriIds` (fără duplicate) și `beneficiariIds` (nevid, fără duplicate, fiecare ID prezent în `ordineMembriIds`).
3. Construiește `setBeneficiari = new Set(beneficiariIds)`.
4. Extrage beneficiarii în ordinea grupului:
   ```ts
   const beneficiariOrdonati = ordineMembriIds.filter((id) => setBeneficiari.has(id));
   ```
   Aceasta garantează că ordinea în care au fost bifate căsuțele în UI sau ordinea din `beneficiariIds` nu influențează deloc alocarea restului.
5. Calculează câtul și restul în aritmetică întreagă exactă:
   ```ts
   const k = beneficiariOrdonati.length;
   const rest = sumaBani % k;
   const baza = (sumaBani - rest) / k; // exact întreg, fără rotunjiri
   ```
6. Alocă cotele:
   - Pentru `i = 0 .. k - 1`: `cote[beneficiariOrdonati[i]] = baza + (i < rest ? 1 : 0)`.
   - Membrii grupului care nu sunt în `setBeneficiari` nu primesc nimic (cotă `0` bani).
7. În `adaugaCheltuiala`, la salvarea unei noi cheltuieli, `beneficiariIds` se normalizează și se stochează chiar în ordinea membrilor grupului (și la calculul soldurilor `imparteSumaEgal` aplică din nou filtrarea pe `ordineMembriIds`, asigurând dublă protecție inclusiv pentru date venite din `localStorage`).

---

### 4.5. Detaliere: Algoritmul exact pentru numărul minim global de transferuri

#### Justificarea corectitudinii
Fie $P = \{p_0, \dots, p_{N-1}\}$ lista participanților cu **sold nenul** ($s_i \ne 0$), cu $\sum_{i=0}^{N-1} s_i = 0$.
- Dacă $N = 0$ (niciun participant cu sold nenul), nu există datorii → se returnează `[]` (0 transferuri).
- Pentru $N > 0$:
  1. Orice soluție validă de transferuri formează un graf orientat asupra nodurilor $P$. În fiecare componentă conexă $C$ a grafului neorientat subiacent, fluxul net al transferurilor din afara lui $C$ este `0`, deci $\sum_{i \in C} s_i = 0$.
  2. O componentă conexă cu $|C|$ noduri are cel puțin $|C| - 1$ muchii (un arbore). Prin urmare, o partiționare în $K$ componente conexe cu sumă zero necesită cel puțin $\sum_{j=1}^K (|C_j| - 1) = N - K$ transferuri.
  3. Reciproc, orice submulțime arbitrară $C_j$ cu $\sum_{i \in C_j} s_i = 0$ poate fi stinsă cu **cel mult** $|C_j| - 1$ transferuri (la fiecare pas al potrivirii dintre un debitor și un creditor, cel puțin un participant ajunge la sold `0`, iar dacă s-ar echilibra intern subgrupuri cu sumă zero, ambii participanți ai unui pas s-ar lichida simultan). În partiționarea cu numărul **maxim** $K^*$ de componente, fiecare componentă $C_j$ este **indecompozabilă** în subgrupuri proprii nevide cu sumă zero (altfel $K^*$ nu ar fi maxim); pentru o astfel de componentă indecompozabilă, niciun prefix al potrivirii nu se poate închide la zero înainte de ultimul pas, deci reconstrucția produce **exact** $|C_j| - 1$ transferuri.
  4. Concluzie: numărul minim global de transferuri este exact $N - K^*$, unde $K^*$ este **numărul maxim** de subgrupuri disjuncte, nevide, cu suma soldurilor `0`.

#### Algoritmul Bitmask DP (cu $N \le 12$)
1. **Filtrare și ordonare**:
   - Păstrăm doar elementele din `solduri` cu `soldBani !== 0`, în ordinea lor curentă. Fie $N$ lungimea acestui vector.
   - Verificăm `N <= MAX_MEMBRI` (`12`). Dacă $N > 12$, returnăm eroare explicită (fără fallback greedy).
   - Dacă $N === 0$, returnăm `{ ok: true, valoare: [] }`.
2. **Precalcularea sumelor pe submulțimi (`subsetSum`)**:
   - `totalMasks = 1 << N` (pentru $N = 12$, `4096`).
   - `subsetSum = new Array<number>(totalMasks).fill(0)`.
   - Pentru `mask = 1 .. totalMasks - 1`:
     - `lsb = mask & -mask`, `bitIndex = Math.clz32(lsb) ^ 31` (sau `Math.log2` pe `lsb` / tabel precalculat).
     - `subsetSum[mask] = aduna(subsetSum[mask ^ lsb], s[bitIndex])` (verificat cu `adunaBaniSigur`).
3. **Identificarea submulțimilor minimale cu sumă zero (optimizare și simplitate)**:
   - Observație cheie: dacă o submulțime $A$ de sumă `0` poate fi descompusă în $A_1 \sqcup A_2$ ambele de sumă `0`, nu este niciodată necesar să luăm $A$ ca un singur bloc indivizibil, pentru că $A_1$ și $A_2$ oferă cel puțin `+2` în loc de `+1`. Totuși, chiar și fără filtrul de minimalitate, fixarea celui mai mic bit activ (`lsb`) garantează că fiecare partiție este examinată într-o ordine canonică.
   - `dp[mask]`: numărul maxim de submulțimi cu sumă `0` pentru `mask` (`-1` dacă `subsetSum[mask] !== 0` sau imposibil).
   - `parentSub[mask]`: submasca aleasă care conține `lsb(mask)` pentru reconstruire.
   - `dp[0] = 0`.
   - Pentru `mask = 1 .. totalMasks - 1`:
     - Dacă `subsetSum[mask] !== 0`, continuăm (`dp[mask] = -1`).
     - Fie `lsb = mask & -mask` și `rest = mask ^ lsb`.
     - Iterăm toate sub-măștile `sRest` ale lui `rest` (`for (let sRest = rest; ; sRest = (sRest - 1) & rest)`):
       - `sub = lsb | sRest`.
       - Dacă `subsetSum[sub] === 0 && dp[mask ^ sub] >= 0`:
         - Candidat: `1 + dp[mask ^ sub]`.
         - Dacă este mai mare decât `dp[mask]`, actualizăm `dp[mask]` și `parentSub[mask] = sub`.
       - Oprim bucla după `sRest === 0`.
   - *(Variantă echivalentă: precalcularea măștilor cu `subsetSum[m] === 0`; însă și bucla `(sRest - 1) & rest` execută în cel mai rău caz pentru $N = 12$ cel mult $\sum_{k=1}^{12} \binom{12}{k} 2^{k-1} = \frac{3^{12}-1}{2} = 265.720$ iterații ale buclei interne DP, iar sub-măștile sunt parcurse doar pentru măștile cu `subsetSum[mask] === 0`.)*

#### Reconstruirea transferurilor
1. Pornind de la `mask = totalMasks - 1`, extragem componentele optime urmărind `sub = parentSub[mask]`, `mask ^= sub`, până la `mask === 0`.
2. Pentru fiecare componentă $C$ (listă de participanți din `sub`, în ordinea lor):
   - Construim lista de debitori (`sold < 0`, păstrând `datorie = -sold`) și lista de creditori (`sold > 0`, păstrând `creanta = sold`).
   - Folosim doi indici `i = 0` (debitori) și `j = 0` (creditori):
     ```ts
     while (i < debitori.length && j < creditori.length) {
       const suma = Math.min(debitori[i].ramas, creditori[j].ramas);
       transferuri.push({
         deLaId: debitori[i].id,
         catreId: creditori[j].id,
         sumaBani: suma,
       });
       debitori[i].ramas -= suma;
       creditori[j].ramas -= suma;
       if (debitori[i].ramas === 0) i++;
       if (creditori[j].ramas === 0) j++;
     }
     ```
   - Pentru o submulțime arbitrară cu suma zero, această buclă produce **cel mult** $|C| - 1$ transferuri strict pozitive (`suma > 0`). Deoarece componenta $C$ provine din partiționarea cu număr maxim $K^*$, ea este **indecompozabilă** în subgrupuri proprii nevide cu sumă zero; prin urmare, niciun pas intermediar nu poate lichida simultan ultimii participanți ai unui subgrup propriu, iar bucla produce **exact** $|C| - 1$ transferuri între debitori și creditori diferiți, stingând complet toate soldurile din $C$.

#### Complexitate
- **Timp**: $O(3^N)$ în cel mai rău caz; cu fixarea celui mai mic bit activ (`lsb`), bucla internă DP are o limită de cel mult $(3^N - 1) / 2$ iterații (maximum `265.720` de iterații pentru $N = 12$), iar în practică iterează sub-măștile doar când `subsetSum[mask] === 0`. Limita `N <= 12` menține algoritmul gestionabil, fără a garanta un timp fix pe orice dispozitiv; timpul efectiv va fi evaluat printr-o verificare practică de performanță în suita de teste.
- **Spațiu**: $O(2^N)$ (`4096` de elemente pentru $N = 12$).

---

### 4.6. Detaliere: Testarea minimalității pe cazuri cu rezultat cunoscut (`lib/cheltuieli.test.ts`)

1. **Contraexemplul obligatoriu greedy=4 vs optim=3**:
   - Solduri: `[+1000, +700, -700, -600, -400]` bani (`A..E`).
   - Verificăm: `transferuri.length === 3`, toate sumele `> 0`, `deLaId !== catreId`, niciun membru cu sold `0`, și aplicarea transferurilor duce fiecare sold exact la `0`.
2. **Contraexemplu suplimentar cu 6 persoane (greedy=5 vs optim=4)**:
   - Solduri: `[+1100, +1000, -1000, -500, -400, -200]` bani (`{B:+1000, C:-1000}` → 1 transfer; `{A:+1100, D:-500, E:-400, F:-200}` → 3 transferuri; optim = `4`, în timp ce greedy ar face `-1000→+1100`, `-500→+1000`, `-400→+1000`, `-200→+100` (100) + `-100→+100` = `5`). Verificăm `transferuri.length === 4`.
3. **Decompoziție în mai multe perechi independente**:
   - `[+500, -500, +300, -300, +200, -200]` → $N = 6, K = 3 \implies 3$ transferuri.
   - Testăm și permutări ale ordinii membrilor pentru a verifica independența minimalității de ordinea de intrare.
4. **Caz ireductibil ($K = 1$)**:
   - `[+1000, -350, -350, -300]` → nicio submulțime proprie de sumă `0`, deci $K = 1 \implies N - 1 = 3$ transferuri.
5. **Caz cu solduri zero amestecate și $N = 0$**:
   - `[+500, 0, -500, 0]` → $N = 2$ (soldurile `0` nu intră în $N$), $K = 1 \implies 1$ transfer; membrii cu sold `0` nu apar în transferuri.
   - `[0, 0, 0]` sau `[]` → $N = 0 \implies 0$ transferuri (`[]`).
6. **Test de capacitate și verificare practică de performanță la limita maximă (`N = 12`)**:
   - Ex. `12` membri cu solduri nenule (atât un caz cu partiție maximă cunoscută în 4 triplete, cât și un caz dens cu multe submulțimi de sumă `0`) → verificăm numărul optim $N - K$, stingerea completă a soldurilor la `0`, respingerea `N = 13` și măsurăm practic durata de execuție în mediul de test (`performance.now()`), fără a presupune o durată fixă pe orice dispozitiv.

---

### 4.7. Detaliere: Validarea datelor salvate (`valideazaStareGrup`, `parseazaStareSalvata`)

La încărcarea din `localStorage`, `parseazaStareSalvata(jsonText)` execută validarea completă fără a arunca excepții:
1. **Parsare JSON**: `JSON.parse(jsonText)` în `try/catch`; orice eroare → `corupt: true`, stare goală.
2. **Structură rădăcină**: obiect simplu (non-null, ne-array), `versiune === 1`, `Array.isArray(raw.membri)`, `Array.isArray(raw.cheltuieli)`.
3. **Limita de membri**: `raw.membri.length <= 12`. Dacă `> 12` → respins (`corupt: true`).
4. **Validare membri**:
   - Fiecare element este obiect cu `id` (string nevid după `trim`) și `nume` (string nevid după `trim`).
   - **ID-uri unice**: dacă un `id` apare de mai multe ori în `membri` → respins.
   - **Nume unice**: dacă două nume sunt egale după `normalizeazaNumeMembru` → respins.
5. **Validare cheltuieli**:
   - Fiecare element este obiect cu:
     - `id`: string nevid, **unic** în lista de cheltuieli (`!setCheltuieliIds.has(id)`).
     - `descriere`: string valid.
     - `sumaBani`: `esteIntregSigur(sumaBani) && sumaBani > 0 && sumaBani <= MAX_SUMA_BANI`.
     - `platitorId`: string existent în `setMembriIds`.
     - `beneficiariIds`: `Array.isArray(...)`, nevid (`length >= 1`), fiecare element este string existent în `setMembriIds` și **fără duplicate** (`new Set(beneficiariIds).size === beneficiariIds.length`).
   - Totalul cheltuielilor se acumulează cu `adunaBaniSigur` pentru a preveni orice depășire de `Number.MAX_SAFE_INTEGER`.
6. **Returnare sigură**:
   - Dacă orice verificare eșuează, se întoarce `{ stare: creeazaStareGoala(), corupt: true, avertisment: "..." }` cu mesaj clar în română.
   - Dacă totul este valid, se returnează copii noi imutabile ale datelor (`corupt: false, avertisment: null`).

---

### 4.8. Detaliere: Încărcarea sigură din `localStorage`, erorile de acces și blocarea modificărilor

**Adaptorul `lib/storage.ts`:**
```ts
export const STORAGE_KEY = "tema-cheltuieli-grup-v1";

export type RezultatCitireStorage =
  | { readonly ok: true; readonly text: string | null }
  | { readonly ok: false; readonly eroare: string };

export type RezultatScriereStorage =
  | { readonly ok: true }
  | { readonly ok: false; readonly eroare: string };

export function citesteDinStorage(): RezultatCitireStorage;
export function scrieInStorage(jsonText: string): RezultatScriereStorage;
```

- `citesteDinStorage()` verifică `typeof window === "undefined"` și `window.localStorage` în `try/catch`. Dacă accesul aruncă `SecurityError` (ex. cookie/storage blocat), returnează `{ ok: false, eroare: "Accesul la stocarea locală este blocat în acest browser. Datele nu vor fi salvate între sesiuni." }`.
- `scrieInStorage(jsonText)` prinde `QuotaExceededError` / `SecurityError` și returnează `{ ok: false, eroare: "..." }`, astfel încât UI-ul să afișeze un avertisment fără a pierde starea curentă din memorie și fără a se prăbuși.

**Secvența de montare, blocarea modificărilor și politica explicită de salvare în `CheltuieliApp.tsx`:**
1. La inițializare: `stare = creeazaStareGoala()`, `incarcareTerminata = false`, `eroareCitireStorage = false`, `avertismentStorage = null`.
2. **Blocare UI și handlere până la finalizarea încărcării**:
   - Toate controalele de mutație (adăugare/ștergere membru, adăugare/ștergere cheltuială, resetare grup) sunt dezactivate cât timp `!incarcareTerminata`, iar fiecare handler începe cu `if (!incarcareTerminata) return;`.
   - **Alegere explicită de persistență**: nu folosim niciun `useEffect` de scriere automată pe `[stare]`. Salvarea în `localStorage` prin `scrieInStorage(serializeazaStare(stareNoua))` se execută **exclusiv în handlerele acțiunilor valide ale utilizatorului** (după `incarcareTerminata === true`), niciodată în timpul sau ca efect al montării inițiale.
3. **Efectul de încărcare la montare (`useEffect(..., [])`)**:
   - Rulează doar în browser, după montare.
   - Apelează `citesteDinStorage()`:
     - Dacă `ok === false` (eroare de citire/acces la `localStorage`): setează `eroareCitireStorage = true`, `avertismentStorage` cu mesaj explicativ în română, păstrează `STARE_GOALA` în memorie și setează `incarcareTerminata = true`. **Protecție la date necitite**: cât timp `eroareCitireStorage === true`, nicio acțiune din sesiune nu apelează `scrieInStorage`, prevenind suprascrierea automată a unor date care nu au putut fi citite.
     - Dacă `text === null` (prima vizită, cheie absentă): setează `incarcareTerminata = true`.
     - Dacă `text !== null`: apelează `parseazaStareSalvata(text)`, actualizează `stare` și `avertismentStorage` (dacă `corupt === true`) și apoi setează `incarcareTerminata = true`. Pentru date corupte (`corupt === true`), cheia din `localStorage` nu este suprascrisă automat la montare; ea va fi înlocuită abia când utilizatorul efectuează o acțiune validă ulterioară (de ex. adăugare sau resetare explicită).

---

## 5. Corespondența AC → Teste și Verificări

| AC | Cerință verificată | Teste automate (`lib/cheltuieli.test.ts`) | Verificări UI / CLI |
| --- | --- | --- | --- |
| **AC1** | Validare nume membru, duplicate, limită 12 membri, blocare ștergere dacă are cheltuieli | `adaugaMembru`: nume gol/spații, duplicat (case/spații), adăugare a 12 membri reușește, al 13-lea este respins. `stergeMembru`: reușește fără cheltuieli, respins cu mesaj explicativ când e plătitor sau beneficiar. | UI: contor membri, buton ștergere cu mesaj explicativ, refuz la al 13-lea membru. |
| **AC2** | Singură sumă, fără expresii, parsare exactă în bani întregi, validare plătitor/beneficiari | `parseazaSumaInBani`: `"0,01"`, `"0.1"`, `"19,99"`, respinge `"0,10 + 0,20"`, `"0"`, `"-5"`, `"1,234"`, overflow; `adunaBaniSigur(10, 20) === 30`; `adaugaCheltuiala`: plătitor invalid, beneficiari vizi/inexistenți/duplicați. | Formular cheltuială: respinge expresii și sume invalide cu mesaj în română. |
| **AC3** | Conservarea exactă a sumei, împărțire egală, rest în ordinea listei grupului | `imparteSumaEgal`: `1` ban la 2 și 3 beneficiari, `1000` bani la 3 beneficiari (`334, 333, 333`), ordini diferite ale `beneficiariIds` față de `ordineMembriIds` dau același rezultat; diferență `<= 1` ban și sumă exactă. | Verificare vizuală în listă / solduri pentru `0,01 lei` și `10,00 lei / 3`. |
| **AC4** | Excluderea neparticipanților la o cheltuială | `calculeazaSolduri`: membru neselectat primește `0` datorat la acea cheltuială; membru complet neimplicat are sold `0`. | Bife parțiale de beneficiari în formularul de cheltuială. |
| **AC5** | Invariantul soldurilor (`totalPlatit - totalDatorat`, suma tuturor soldurilor `=== 0`) | `calculeazaSolduri`: test pe scenarii multiple (resturi, plătitor exclus din beneficiari, ștergere cheltuială), verificare `sum(soldBani) === 0` și detecție overflow. | Afișare `+X,YY lei`, `-X,YY lei`, `0,00 lei`. |
| **AC6** | Stingerea completă a datoriilor, transferuri valide (`from !== to`, `amount > 0`), fără stare „achitat” | Helper de test `aplicaTransferuri(solduri, transferuri)`: verifică toate soldurile finale `=== 0`, `deLaId !== catreId`, `sold(deLaId) < 0`, `sold(catreId) > 0`, `sumaBani > 0`. | UI afișează doar lista propusă, fără checkbox/buton „achitat”. |
| **AC7** | Minimalitate globală exactă (fără greedy), formula $N - K$ | `calculeazaTransferuriMinime`: contraexemplul `[+1000, +700, -700, -600, -400]` → `3` transferuri; contraexemplu `N=6` (optim `4` vs greedy `5`); mai multe componente; caz ireductibil $N - 1$; caz `N=12`; respingere `N > 12`. | UI afișează exact numărul minim de transferuri. |
| **AC8** | Comportamentul pentru sold zero ($N = 0$ → 0 transferuri; membri cu sold `0` excluși) | `calculeazaTransferuriMinime`: grup fără cheltuieli, cheltuieli care se anulează reciproc, grup cu un membru `0` și alții nenuli (cel cu `0` absent din transferuri). | UI afișează mesaj clar „Toate datoriile sunt stinse” când `N = 0`. |
| **AC9** | Persistență locală, fără suprascriere înainte de încărcare, siguranță SSR | Teste pe `serializeazaStare` + `parseazaStareSalvata` (round-trip fidel incluzând ordinea membrilor); test `citesteDinStorage`/`scrieInStorage` fără `window` (mediu Node). | Verificare în browser: refresh păstrează datele; butoane blocate până la terminarea încărcării. |
| **AC10** | Validare strictă date corupte / > 12 membri / ID-uri duplicate din `localStorage` | `parseazaStareSalvata` și `valideazaStareGrup`: JSON invalid, `versiune !== 1`, 13 membri, ID-uri duplicate la membri sau cheltuieli, `beneficiariIds` cu duplicate, referințe lipsă, sume `<= 0`/float/overflow. | Simulare `localStorage.setItem` corupt în DevTools + refresh → aplicația nu crapă, pornește curat cu avertisment în română. |
| **AC11** | Imutabilitate funcții pure, UI în română cu diacritice, fără `dangerouslySetInnerHTML` | Teste de imutabilitate cu `Object.freeze` recursiv pe argumentele primite de funcțiile din `lib/cheltuieli.ts`. | `npm test`, `npm run lint`, `npm run build` + inspecție cod pentru diacritice și lipsa `dangerouslySetInnerHTML`. |

---

## 6. Riscurile și tratarea lor

| Risc | Impact | Tratare în plan |
| --- | --- | --- |
| **Erori de virgulă mobilă la conversie sau împărțire** (ex. `19.99 * 100 = 1998.9999...`) | Sume greșite cu 1 ban, solduri care nu însumează 0 | Parsare strict pe șiruri de caractere (fără `Number(text) * 100`), aritmetică întreagă exactă (`(suma - rest) / k`). |
| **Depășirea `Number.MAX_SAFE_INTEGER` la totalizări** | Pierdere silențioasă de precizie în `number` | Operații explicite `adunaBaniSigur`/`scadeBaniSigur` la toate acumulările (necesare indiferent de plafonul `MAX_SUMA_BANI` per cheltuială, deoarece numărul cheltuielilor este nelimitat), verificate în `adaugaCheltuiala`, `calculeazaSolduri`, `valideazaStareGrup` și DP. |
| **Suprascrierea `localStorage` înainte de încărcarea inițială sau după o eroare de citire** | Pierderea datelor salvate sau necitite | Flag `incarcareTerminata` inițial `false` (acțiuni blocate până la terminarea încărcării); salvarea are loc exclusiv în handlerele acțiunilor valide ale utilizatorului (fără `useEffect` de scriere automată), iar flag-ul `eroareCitireStorage` oprește suprascrierea automată a datelor necitite. |
| **Date corupte, duplicate sau > 12 membri injectate în `localStorage`** | Erori runtime, calcule greșite sau blocare DP | Validare exhaustivă în `valideazaStareGrup` (JSON, tipuri, versiune, `<= 12` membri, ID-uri unice, beneficiari fără duplicate, referințe valide, sume sigure) + fallback la stare goală cu avertisment. |
| **Blocarea accesului la `localStorage` (`SecurityError`, `QuotaExceededError`)** | Crash în mod privat sau la epuizarea cotei | Wrapper `lib/storage.ts` cu `try/catch` și mesaje de avertizare neblocante în UI. |
| **Hydration mismatch în Next.js App Router** | Avertismente React / flicker la montare | Randarea inițială folosește aceeași stare implicită pe server și client; `localStorage` se citește exclusiv în `useEffect` după montare; `layout.tsx` și `page.tsx` rămân Server Components. |
| **Algoritm greedy ascuns sau blocaj la reconstructia transferurilor** | Rezultat suboptim (ex. 4 în loc de 3 transferuri) | Bitmask DP exact ($O(3^N)$, $N \le 12$) cu teste dedicate pe contraexemple reale și verificare a invariantului de stingere la `0`. |
| **Mutarea accidentală a stării React în funcțiile pure** | Bug-uri subtile de randare și stare coruptă | Toate tipurile folosesc `readonly`, funcțiile pure returnează copii noi, iar testele aplică `Object.freeze` pe inputuri. |
