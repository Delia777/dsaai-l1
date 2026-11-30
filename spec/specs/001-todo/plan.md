# Plan tehnic: Aplicație To-do (`001-todo`)

## 1. Abordarea tehnică

Implementarea este împărțită în trei straturi cu responsabilități strict separate:

1. **Domeniu pur (`lib/sarcini.ts`):**
   - Conține modelul de date, constantele și funcții pure pentru validarea titlului și a termenului, crearea/editarea/comutarea/ștergerea sarcinilor, sortarea deterministă, filtrarea, evaluarea stării „depășită”, formatarea/calculul datei locale pe baza unui `Date` primit explicit și parsarea/serializarea sigură pentru `localStorage`.
   - Nu accesează `window`, `document`, `localStorage`, React și nu apelează `new Date()` fără parametru sau `crypto.randomUUID()` intern.
   - Toate operațiile pe colecții și obiecte sunt imutabile (returnează tablouri și obiecte noi, fără a muta datele primite).

2. **Adaptoare de browser (`lib/stocare.ts`):**
   - Încapsulează exclusiv interacțiunea cu mediul browser: citirea și scrierea în `localStorage` (cu tratarea excepțiilor precum `SecurityError` sau `QuotaExceededError`), obținerea datei locale curente (`new Date()`) și generarea unui identificator unic la adăugarea unei sarcini (`crypto.randomUUID()` cu fallback sigur).

3. **Interfață Next.js App Router (`app/` și `components/`):**
   - Respectă configurația proiectului (`cacheComponents: true` și `partialPrefetching: true` în `next.config.ts`) și delimitarea Server / Client Components:
     - `app/layout.tsx` și `app/page.tsx` rămân **Server Components** și livrează shell-ul static prerenderizat (titlu, structură semantică, metadate `lang="ro"`).
     - `components/AplicatieSarcini.tsx` este punctul de intrare client (`'use client'`), împreună cu subcomponentele UI importate în graful client (`FormularSarcina`, `FiltreSarcini`, `ElementSarcina`).
   - **Siguranță la hidratare și `cacheComponents`:**
     - La randarea inițială (atât în prerender-ul static pe server, cât și la primul pas de hidratare în browser), starea componentei client este complet deterministă (`sarcini = []`, `dataAzi = null`, `esteIncarcat = false`, `filtru = 'toate'`). Nu se accesează `localStorage`, ceasul (`new Date()`) sau `crypto.randomUUID()` în timpul randării.
     - În `useEffect` de montare, aplicația citește datele din `localStorage`, le validează prin `parseazaSarciniDinStorage`, determină `dataAzi` local (folosind `getFullYear()`, `getMonth() + 1`, `getDate()`, niciodată `toISOString()`), și abia la final setează `esteIncarcat = true`.
     - Efectul de salvare în `localStorage` este protejat de garda `if (!esteIncarcat) return;`, astfel încât starea inițială goală nu suprascrie niciodată sarcinile deja salvate înainte de finalizarea încărcării.
   - **Actualizare automată la schimbarea zilei și la revenirea în filă:**
     - Un `useEffect` dedicat planifică un `setTimeout` până la următorul `00:00:00` local (calculat cu funcția pură `calculeazaMilisecundePanaLaMiezulNoptii`) și se reprogramează automat după trecerea miezului nopții.
     - Același efect înregistrează ascultători pentru `visibilitychange` (când `document.visibilityState === 'visible'`) și `focus` pe `window`, reverificând `dataAzi` la revenirea în filă (de ex. după sleep sau schimbarea filei) și actualizând starea doar dacă data locală s-a schimbat.
     - Funcția de curățare (`cleanup`) a efectului apelează obligatoriu `clearTimeout` pentru timer-ul activ și `removeEventListener` pentru ambii ascultători (`visibilitychange` și `focus`) la demontare sau re-rulare (inclusiv în React Strict Mode), evitând dublarea timer-elor și a ascultătorilor.
   - **Sortare și filtru implicit:**
     - Departajarea alfabetică A–Z a titlurilor folosește ordonarea naturală în limba română (`localeCompare("ro", { sensitivity: "base" })` cu departajare `localeCompare("ro")`), și **nu** ordonarea după coduri ASCII/UTF-16.
     - Filtrul activ revine la `"toate"` (`Toate`) după reîncărcarea paginii.
   - **Securitate și reguli de UI:**
     - Nu se folosește `dangerouslySetInnerHTML`; titlurile sunt randate ca text React standard (`{sarcina.titlu}`).
     - Câmpurile de titlu (la adăugare și la editare) **nu** folosesc atributul `maxLength={120}`, astfel încât un titlu de 121+ caractere să nu fie trunchiat silențios, ci să declanșeze mesajul de eroare la salvare conform deciziei din specificație.
     - Câmpul de termen citește validitatea curentă direct din elementul DOM (`refInputTermen.current?.validity.badInput`) la trimiterea formularului, fără a păstra o stare veche blocată după golirea câmpului, astfel încât o dată invalidă să fie respinsă, iar câmpul golit ulterior să fie acceptat ca „fără termen”.
     - Formularul de adăugare este blocat (atât în interfață, cât și în handler-ul `gestioneazaAdaugare`) cât timp `esteIncarcat === false`, pentru a împiedica adăugarea înainte de citirea inițială din `localStorage`.
     - O singură acțiune inline (`idEditat` sau `idConfirmareStergere`) poate fi activă la un moment dat, iar schimbarea filtrului activ resetează ambele stări fără a salva modificările netrimise.

---

## 2. Fișiere care vor fi create sau modificate

| Fișier | Stare | Rol |
| --- | --- | --- |
| `lib/sarcini.ts` | Nou | Tipuri de date, constante și funcții pure pentru validare, sortare, filtrare, termene, date calendaristice locale și serializare/parsare sigură. |
| `lib/sarcini.test.ts` | Nou | Teste unitare Vitest pentru toate funcțiile pure și cazurile limită din specificație (scrise înaintea implementării, rulate în fusul orar `Europe/Bucharest`). |
| `vitest.config.ts` | Modificat | Configurează fusul orar controlat `Europe/Bucharest` pentru execuția testelor Vitest. |
| `lib/stocare.ts` | Nou | Adaptor subțire browser pentru citirea/scrierea în `localStorage`, citirea ceasului local și generarea ID-urilor la acțiuni ale utilizatorului. |
| `components/AplicatieSarcini.tsx` | Nou | Componentă client rădăcină (`'use client'`): gestionează montarea, hidratarea sigură, persistența, timer-ul de miez de noapte, ascultătorii de filă, filtrul activ și exclusivitatea editare/ștergere. |
| `components/FormularSarcina.tsx` | Nou | Formular de adăugare sarcină (titlu, prioritate implicită `medie`, termen opțional, mesaje de eroare în română). |
| `components/FiltreSarcini.tsx` | Nou | Selector pentru cele patru filtre (`Toate`, `Active`, `Finalizate`, `Depășite`) și afișarea numărului de sarcini per filtru. |
| `components/ElementSarcina.tsx` | Nou | Randarea unui element din listă: bifa de finalizare, titlu text, badge prioritate, termen, indicator accesibil „Depășită”, formular inline de editare și confirmare inline de ștergere. |
| `app/layout.tsx` | Modificat | Setează `lang="ro"` și metadate în română cu diacritice. |
| `app/page.tsx` | Modificat | Server Component care randează shell-ul static al paginii și montează `<AplicatieSarcini />`. |
| `app/globals.css` | Modificat | Stiluri globale, variabile de contrast și reset accesibil. |
| `app/page.module.css` | Modificat | Stiluri dedicate interfeței To-do (formular, filtre, listă, evidențiere accesibilă pentru sarcini depășite, editare și confirmare inline). |

---

## 3. Modelul de date al unei sarcini

```ts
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
```

Notă de mapare:
- Valorile interne ale priorității sunt `"mica" | "medie" | "mare"`, iar etichetele afișate în UI sunt `"Mică"`, `"Medie"`, `"Mare"` (cu diacritice).
- Cheia de stocare în `localStorage` este definită printr-o constantă dedicată (ex. `CHEIE_STOCARE_SARCINI = "todo.sarcini.v1"`).

---

## 4. Funcțiile pure din `lib/sarcini.ts`

Toate funcțiile de mai jos sunt pure și nu modifică obiectele sau tablourile primite:

```ts
export const LUNGIME_MAXIMA_TITLU = 120;
export const PRIORITATE_IMPLICITA: PrioritateSarcina = "medie";
export const CHEIE_STOCARE_SARCINI = "todo.sarcini.v1";

/** Verifică dacă un șir reprezintă o dată calendaristică reală în format YYYY-MM-DD. */
export function esteDataCalendaristicaValida(valoare: string): boolean;

/** Validează și curăță (trim) titlul: 1..120 caractere, fără trunchiere peste 120. */
export function valideazaTitlu(
  titluBrut: string,
): { readonly ok: true; readonly valoare: string } | { readonly ok: false; readonly eroare: string };

/** Validează termenul opțional: șir gol/null/undefined -> null, altfel dată validă YYYY-MM-DD. */
export function valideazaTermen(
  termenBrut: string | null | undefined,
): { readonly ok: true; readonly valoare: DataCalendaristica | null } | { readonly ok: false; readonly eroare: string };

/** Validează împreună datele introduse la adăugare și editare. */
export function valideazaDateSarcina(
  date: DateFormularSarcina,
): RezultatValidare<{
  readonly titlu: string;
  readonly prioritate: PrioritateSarcina;
  readonly termen: DataCalendaristica | null;
}>;

/** Formatează un obiect Date primit ca argument în YYYY-MM-DD folosind ora locală (fără toISOString). */
export function formateazaDataLocala(data: Date): DataCalendaristica;

/** Calculează milisecundele rămase până la următorul 00:00:00 local pentru un Date dat. */
export function calculeazaMilisecundePanaLaMiezulNoptii(acum: Date): number;

/** Returnează true doar dacă sarcina este nefinalizată și are termen strict înainte de dataAzi. */
export function esteSarcinaDepasita(
  sarcina: Sarcina,
  dataAzi: DataCalendaristica | null,
): boolean;

/** Comparator determinist: nefinalizate -> termen crescător (null la final) -> prioritate (mare>medie>mica) -> titlu A–Z în ordonare naturală românească (localeCompare("ro"), nu ASCII/UTF-16). */
export function comparaSarcini(a: Sarcina, b: Sarcina): number;

/** Returnează o copie nouă a listei sortată conform comparaSarcini. */
export function sorteazaSarcini(sarcini: readonly Sarcina[]): Sarcina[];

/** Returnează o copie nouă filtrată (păstrând ordinea sortată dacă intrarea e sortată). */
export function filtreazaSarcini(
  sarcini: readonly Sarcina[],
  filtru: FiltruSarcini,
  dataAzi: DataCalendaristica | null,
): Sarcina[];

/** Creează și validează o sarcină nouă fără a genera id intern. */
export function creeazaSarcina(
  id: string,
  date: DateFormularSarcina,
): RezultatValidare<Sarcina>;

/** Adaugă o sarcină validată într-un tablou nou. */
export function adaugaSarcina(
  sarcini: readonly Sarcina[],
  id: string,
  date: DateFormularSarcina,
): RezultatValidare<Sarcina[]>;

/** Editează o sarcină existentă (cu aceeași validare) și returnează un tablou nou. */
export function editeazaSarcina(
  sarcini: readonly Sarcina[],
  id: string,
  date: DateFormularSarcina,
): RezultatValidare<Sarcina[]>;

/** Inversează starea finalizata pentru sarcina cu id-ul dat într-un tablou nou. */
export function comutaFinalizareSarcina(
  sarcini: readonly Sarcina[],
  id: string,
): Sarcina[];

/** Elimină sarcina cu id-ul dat și returnează un tablou nou. */
export function stergeSarcina(
  sarcini: readonly Sarcina[],
  id: string,
): Sarcina[];

/** Interpretează JSON-ul din localStorage: returnează [] la format global invalid și păstrează doar elementele valide la corupere parțială. */
export function parseazaSarciniDinStorage(jsonBrut: string | null): Sarcina[];

/** Serializează lista de sarcini pentru salvarea în localStorage. */
export function serializeazaSarciniPentruStorage(
  sarcini: readonly Sarcina[],
): string;
```

---

## 5. Corespondența AC → teste unitare Vitest și verificări în browser

| Criteriu | Teste unitare Vitest (`lib/sarcini.test.ts`) | Verificări în browser (`npm run dev`) |
| --- | --- | --- |
| **AC1** (Titlu `trim`, 1–120 caractere, fără trunchiere) | `valideazaTitlu`, `creeazaSarcina`, `adaugaSarcina`: titlu gol/doar spații respins; spații la capete eliminate înainte de măsurare și salvare; exact 120 caractere acceptat (inclusiv cu spații la capete); 121 caractere respins fără trunchiere; titlu cu HTML (`<script>...</script>`) păstrat literal. | Introducere titlu gol -> eroare în română; introducere 121 caractere în formular -> câmpul nu trunchiază și afișează mesaj de eroare fără a adăuga; titlu cu HTML afișat literal ca text, fără execuție. |
| **AC2** (Prioritate cu implicit `medie`) | `PRIORITATE_IMPLICITA === "medie"`; creare cu `mica`, `medie`, `mare`. | La deschiderea paginii și după adăugarea unei sarcini, selectorul de prioritate este resetat la `Medie`. |
| **AC3** (Termen opțional și dată imposibilă) | `esteDataCalendaristicaValida`, `valideazaTermen`: omis/`""` -> `null`; date valide (inclusiv `2024-02-29` bisect) acceptate; `2026-02-30`, `2026-04-31`, `2025-02-29`, `2026-13-01`, `2026-00-10`, format greșit respinse. | Adăugare fără termen reușește; introducerea unei date imposibile sau `badInput` în câmpul de dată refuză salvarea cu mesaj de eroare clar. |
| **AC4** (Sortare pe 4 niveluri) | `comparaSarcini`, `sorteazaSarcini`: nefinalizate înaintea finalizatelor; termen crescător cu `null` la final; la același termen `mare > medie > mica`; la egalitate completă ordine alfabetică naturală în limba română (`localeCompare("ro")`), inclusiv diacritice (`ă`, `â`, `î`, `ș`, `ț`) și litere mari/mici (verificând explicit că nu se folosește ordonarea ASCII/UTF-16); verificarea imutabilității tabloului de intrare. | Adăugarea de sarcini în ordine arbitrară le reașază imediat în ordinea corectă în pagină. |
| **AC5** (Finalizare/reactivare și actualizare filtru) | `comutaFinalizareSarcina`: comută `finalizata`, nu mută tabloul original; combinat cu `esteSarcinaDepasita` și `filtreazaSarcini`, elimină statutul depășit la finalizare și îl re-evaluează la reactivare. | Bifarea unei sarcini în filtrul `Active` sau `Depășite` o elimină imediat din lista afișată și o face vizibilă în `Finalizate`; debifarea în `Finalizate` o mută înapoi în `Active` (și `Depășite` dacă termenul `< azi`). |
| **AC6** (Editare, validare, anulare, exclusivitate) | `editeazaSarcina`: actualizare titlu (`trim`, 120 ok, 121 respins fără trunchiere), prioritate, adăugare/eliminare termen, respingere dată imposibilă, imutabilitate, id inexistent nu modifică lista. | Deschidere editare pe sarcina A, modificare neconfirmată, deschidere editare/ștergere pe sarcina B -> editarea A se închide fără salvare; butonul „Anulează” păstrează datele inițiale; salvarea actualizează sortarea, filtrul activ și persistă la reload. |
| **AC7** (Ștergere cu confirmare în pagină, exclusivitate) | `stergeSarcina`: elimină doar id-ul țintă, returnează tablou nou, id inexistent lasă lista intactă. | Click pe „Șterge” nu apelează `window.confirm`, afișează confirmarea inline; „Anulează” păstrează sarcina; deschiderea altei acțiuni închide confirmarea anterioară; confirmarea șterge definitiv sarcina (inclusiv după reload). |
| **AC8** (Depășite, `00:00`, schimbarea zilei) | `esteSarcinaDepasita`, `formateazaDataLocala`, `calculeazaMilisecundePanaLaMiezulNoptii`: termen `< azi` nefinalizat -> `true`; termen `=== azi` -> `false`; termen `> azi` -> `false`; fără termen -> `false`; finalizată cu termen în trecut -> `false`; testele pentru data locală rulează în fusul orar controlat `Europe/Bucharest` (`TZ="Europe/Bucharest"`) cu momente în jurul miezului nopții (ex. `00:15` iarna UTC+2 și `01:30` vara UTC+3, unde UTC este încă ziua anterioară) pentru a detecta imediat greșeala folosirii `toISOString()`/UTC; calcul milisecunde până la `00:00:00` local. | Sarcină cu termen anterior zilei locale are etichetă/badge „Depășită” și indicator vizual accesibil; termenul de azi nu apare ca depășit; simularea trecerii peste `00:00` sau revenirea în filă după schimbarea ceasului actualizează automat badge-ul fără reload, fără dublarea timer-elor sau ascultătorilor la demontare/re-montare. |
| **AC9** (Cele 4 filtre și actualizare imediată) | `filtreazaSarcini`: verificat pentru `"toate"`, `"active"`, `"finalizate"`, `"depasite"`, inclusiv când `dataAzi` este `null` și după schimbarea lui `dataAzi`. | Comutarea între `Toate`, `Active`, `Finalizate`, `Depășite`; mesaj informativ în română când lista/filtrul este gol; dispariție imediată din filtrul activ când sarcina își schimbă starea/termenul. |
| **AC10** (Persistență `localStorage`, date corupte, hidratare) | `parseazaSarciniDinStorage`, `serializeazaSarciniPentruStorage`: JSON invalid, `null`, non-array -> `[]`; tablou cu sarcini valide + elemente corupte (titlu >120, titlu gol, prioritate invalidă, dată imposibilă `2026-02-30`, `finalizata` non-boolean, lipsă `id`) -> păstrează doar elementele valide. | Reload păstrează toate sarcinile fără avertismente de hidratare în consola browserului; în injectare manuală de JSON parțial corupt în `localStorage` via DevTools, elementele valide rămân; niciun `localStorage` existent nu este șters la montarea inițială. |
| **AC11** (Limba română cu diacritice) | Mesajele de eroare returnate de funcțiile de validare sunt în română cu diacritice. | Inspecție vizuală a tuturor etichetelor, butoanelor, filtrelor, mesajelor de eroare, confirmărilor și mesajelor de stare goală (`ă`, `â`, `î`, `ș`, `ț`). |

Verificări statice suplimentare (CLI):
- `npm test` — toate testele unitare Vitest.
- `npm run lint` — reguli ESLint / Next.js.
- `npm run build` — verificare completă TypeScript + prerender `cacheComponents` fără erori de build.

---

## 6. Riscuri și modul de tratare

| Risc | Impact | Modul de tratare |
| --- | --- | --- |
| **Suprascrierea `localStorage` cu `[]` înainte de încărcare** | Pierderea sarcinilor salvate la fiecare reîncărcare a paginii. | Stare separată `esteIncarcat` inițializată `false`; efectul de scriere nu rulează cât timp `esteIncarcat === false`. |
| **Neconcordanță la hidratare sau erori cu `cacheComponents: true`** | Avertismente de hidratare sau eșec la `next build` dacă se citește `Date`/`localStorage`/UUID la randare. | Randare inițială deterministă (`sarcini = []`, `dataAzi = null`); citirea `localStorage` și a ceasului local exclusiv în `useEffect`; generarea `id` exclusiv în handler-ul de adăugare. |
| **Decalaj de o zi în jurul orei `00:00` din cauza UTC** | Sarcinile de azi sau de mâine sunt evaluate greșit ca depășite între `00:00` și `02:59` ora României. | Interzicerea lui `toISOString()`; formatare din componente locale (`getFullYear`, `getMonth`, `getDate`), comparații lexicografice `YYYY-MM-DD` și rularea testelor Vitest în fusul orar controlat `Europe/Bucharest`. |
| **Pagină lăsată deschisă peste miezul nopții / dublarea timer-elor** | Sarcinile devenite depășite la `00:00` nu ar fi actualizate fără reload, iar timer-ele/ascultătorii necurățați s-ar dubla (ex. în React Strict Mode). | Timer `setTimeout` până la `00:00:00` local (cu reprogramare la schimbarea zilei) + ascultători `visibilitychange` și `focus`, cu funcție de curățare (`clearTimeout` și `removeEventListener`) la demontare/re-rulare. |
| **Trunchiere silențioasă a titlului peste 120 caractere** | Utilizatorul nu ar primi eroarea cerută la 121 caractere dacă input-ul ar avea `maxLength={120}`. | Nu se setează `maxLength` pe câmpurile de titlu; validarea refuză salvarea și afișează mesaj de eroare explicit. |
| **Date invalide ascunse de `<input type="date">`** | Tastarea unei date imposibile în browser poate produce `value === ""` și `validity.badInput === true`, salvându-se greșit fără termen. | Verificarea `validity.badInput` în componentele de formular/editare pentru a bloca salvarea și a afișa eroarea de dată invalidă. |
| **Date corupte sau erori de acces `localStorage`** | Ecran alb la JSON malformat sau blocare în mod privat / spațiu plin. | `parseazaSarciniDinStorage` tratează JSON malformat și filtrează doar elementele invalide; `lib/stocare.ts` înfășoară accesul `localStorage` în `try/catch`. |
| **Injecție HTML / XSS în titlul sarcinii** | Executarea de scripturi sau deformarea DOM-ului. | Randare strictă ca text în JSX; interzicerea `dangerouslySetInnerHTML`. |

---

## 7. Decizii tehnice confirmate

1. **Ordonarea alfabetică A–Z pentru titluri (`AC4.4`):** Se folosește ordonarea naturală în limba română (`a.titlu.localeCompare(b.titlu, "ro", { sensitivity: "base" })`, cu departajare `localeCompare("ro")`), și nu ordonarea după coduri ASCII/UTF-16.
2. **Starea filtrului la reîncărcare:** Filtrul activ revine la `Toate` după reîncărcarea paginii, conform specificației.
3. **Curățarea efectului de dată la demontare:** Efectul care gestionează timer-ul de miez de noapte și ascultătorii `visibilitychange` / `focus` curăță obligatoriu timer-ul și ascultătorii la demontare pentru a evita dublarea lor.
4. **Fus orar controlat în teste:** Testele Vitest pentru data locală rulează în fusul orar controlat `Europe/Bucharest` (`TZ="Europe/Bucharest"`), astfel încât eventuala folosire a UTC (`toISOString()`) în jurul miezului nopții să fie detectată automat.
5. **Închiderea acțiunilor inline la schimbarea filtrului:** Schimbarea filtrului activ (`Toate`, `Active`, `Finalizate`, `Depășite`) închide imediat orice editare sau confirmare de ștergere deschisă (`idEditat = null`, `idConfirmareStergere = null`) fără a salva modificările netrimise, prevenind reapariția neașteptată a unei acțiuni inline la revenirea în filtrul anterior.
