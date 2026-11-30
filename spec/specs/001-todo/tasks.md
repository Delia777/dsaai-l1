# Task-uri de implementare: Aplicație To-do (`001-todo`)

> **Notă:** Fiecare task durează estimativ 5–15 minute, se implementează pe rând și se verifică înainte de commit (`Txxx: ce s-a făcut`). Testele unitare sunt scrise înaintea implementării asociate.

## Faza 1: Configurare teste și logică pură (TDD)

- [x] **T001 – Configurare fus orar controlat `Europe/Bucharest` pentru Vitest pe Windows**
  - **Descriere:** Actualizează configurarea Vitest astfel încât testele să ruleze în fusul orar controlat `Europe/Bucharest` pe Windows, folosind `process.env.TZ = "Europe/Bucharest"` și `test.env: { TZ: "Europe/Bucharest" }` direct în configurarea Vitest (fără sintaxă POSIX `TZ=...` în `package.json`, care nu funcționează în PowerShell/`cmd`), și adaugă un test dedicat în `lib/fus-orar.test.ts` care verifică fusul orar activ chiar în procesul Vitest.
  - **Fișiere atinse:** `vitest.config.ts`, `lib/fus-orar.test.ts`
  - **AC-uri acoperite:** Infrastructură pentru `AC8` (detecția folosirii UTC la `00:00`).
  - **Metoda de verificare:** Rulează `npm test` (inclusiv cu `$env:TZ='UTC'; npm test` pentru a confirma suprascrierea mediului gazdă) și `npx tsc --noEmit` — testul dedicat din `lib/fus-orar.test.ts` confirmă `Europe/Bucharest` și verificarea TypeScript trece fără erori.

- [x] **T002 – Definire schelet tipuri și scriere teste pentru validarea titlului și a termenului (pas roșu)**
  - **Descriere:** Creează în `lib/sarcini.ts` tipurile, constantele și semnăturile exportate pentru validare (cu implementare minimă nefuncțională / stub-uri care aruncă eroare de neimplementat), apoi scrie în `lib/sarcini.test.ts` testele unitare pentru `esteDataCalendaristicaValida`, `valideazaTitlu`, `valideazaTermen`, `valideazaDateSarcina` și `PRIORITATE_IMPLICITA === "medie"`: titlu gol/doar spații respins, `trim` aplicat înainte de validare, titlu de exact `120` de caractere acceptat (inclusiv cu spații la capete), titlu de `121` de caractere respins fără trunchiere, titlu cu HTML (`<script>...</script>`) păstrat literal, termen gol/`null` acceptat ca `null`, an bisect valid (`2024-02-29`) acceptat, date calendaristice imposibile (`2026-02-30`, `2026-04-31`, `2025-02-29`, `2026-13-01`, `2026-00-10`) și formate invalide respinse, mesaje de eroare în română cu diacritice.
  - **Fișiere atinse:** `lib/sarcini.ts`, `lib/sarcini.test.ts`
  - **AC-uri acoperite:** `AC1`, `AC2`, `AC3`, `AC11`
  - **Metoda de verificare:** Rulează `npm test` — **testele trebuie să pice** deoarece funcțiile de validare din `lib/sarcini.ts` nu sunt încă implementate.

- [x] **T003 – Implementare validare titlu, prioritate și termen în `lib/sarcini.ts` (pas verde)**
  - **Descriere:** Implementează în `lib/sarcini.ts` constantele (`LUNGIME_MAXIMA_TITLU`, `PRIORITATE_IMPLICITA`, `CHEIE_STOCARE_SARCINI`) și funcțiile pure `esteDataCalendaristicaValida`, `valideazaTitlu`, `valideazaTermen` și `valideazaDateSarcina`, cu mesaje de eroare în română cu diacritice și fără trunchierea titlului peste 120 de caractere.
  - **Fișiere atinse:** `lib/sarcini.ts`
  - **AC-uri acoperite:** `AC1`, `AC2`, `AC3`, `AC11`
  - **Metoda de verificare:** Rulează `npm test` — **toate testele scrise la T002 trebuie să treacă**.

- [x] **T004 – Scriere teste pentru dată locală, miezul nopții și sarcini depășite în `Europe/Bucharest` (pas roșu)**
  - **Descriere:** Adaugă în `lib/sarcini.ts` semnăturile neimplementate pentru `formateazaDataLocala`, `calculeazaMilisecundePanaLaMiezulNoptii` și `esteSarcinaDepasita`, apoi scrie în `lib/sarcini.test.ts` testele unitare aferente: verificare explicită că fusul orar activ este `Europe/Bucharest`; formatare `YYYY-MM-DD` la `2026-11-30T00:15:00+02:00` (iarna, când UTC e `2026-11-29`) și `2026-07-15T01:30:00+03:00` (vara, când UTC e `2026-07-14`) pentru a prinde orice folosire a `toISOString()`; calculul milisecundelor rămase până la următorul `00:00:00` local; evaluarea `esteSarcinaDepasita` pentru termen `< azi` (`true`), `=== azi` (`false`), `> azi` (`false`), `null` (`false`), finalizată în trecut (`false`) și `dataAzi === null` (`false`).
  - **Fișiere atinse:** `lib/sarcini.ts`, `lib/sarcini.test.ts`
  - **AC-uri acoperite:** `AC8`
  - **Metoda de verificare:** Rulează `npm test` — **testele noi adăugate la T004 trebuie să pice** deoarece funcțiile nu sunt încă implementate.

- [x] **T005 – Implementare funcții pure pentru dată locală și sarcini depășite (pas verde)**
  - **Descriere:** Implementează în `lib/sarcini.ts` funcțiile pure `formateazaDataLocala` (folosind exclusiv `getFullYear()`, `getMonth() + 1`, `getDate()`, fără `toISOString()`), `calculeazaMilisecundePanaLaMiezulNoptii` și `esteSarcinaDepasita`.
  - **Fișiere atinse:** `lib/sarcini.ts`
  - **AC-uri acoperite:** `AC8`
  - **Metoda de verificare:** Rulează `npm test` — **toate testele din `lib/sarcini.test.ts` (inclusiv T004) trebuie să treacă**.

- [x] **T006 – Scriere teste pentru sortare naturală A–Z, filtrare și operații CRUD imutabile (pas roșu)**
  - **Descriere:** Adaugă în `lib/sarcini.ts` semnăturile neimplementate pentru `comparaSarcini`, `sorteazaSarcini`, `filtreazaSarcini`, `creeazaSarcina`, `adaugaSarcina`, `editeazaSarcina`, `comutaFinalizareSarcina` și `stergeSarcina`, apoi adaugă în `lib/sarcini.test.ts` testele pentru: sortare pe 4 niveluri (nefinalizate înaintea finalizatelor, termen crescător cu `null` la final, prioritate `mare > medie > mica`, ordine alfabetică naturală în română cu diacritice `ă`, `â`, `î`, `ș`, `ț` și litere mari/mici, demonstrând că nu este ordonare ASCII/UTF-16); filtrare pentru `toate`, `active`, `finalizate`, `depasite` (inclusiv când `dataAzi === null`); creare, adăugare, editare (inclusiv refuz la `121` caractere și dată imposibilă), comutare finalizare, ștergere și verificări explicite de imutabilitate a datelor primite.
  - **Fișiere atinse:** `lib/sarcini.ts`, `lib/sarcini.test.ts`
  - **AC-uri acoperite:** `AC1`, `AC3`, `AC4`, `AC5`, `AC6`, `AC7`, `AC9`
  - **Metoda de verificare:** Rulează `npm test` — **testele noi adăugate la T006 trebuie să pice** deoarece funcțiile de sortare, filtrare și CRUD nu sunt încă implementate.

- [x] **T007 – Implementare sortare naturală, filtrare și operații CRUD imutabile (pas verde)**
  - **Descriere:** Implementează în `lib/sarcini.ts` funcțiile pure `comparaSarcini` (folosind `localeCompare("ro", { sensitivity: "base" })` cu departajare `localeCompare("ro")`), `sorteazaSarcini`, `filtreazaSarcini`, `creeazaSarcina`, `adaugaSarcina`, `editeazaSarcina`, `comutaFinalizareSarcina` și `stergeSarcina`, fără a modifica tablourile sau obiectele de intrare.
  - **Fișiere atinse:** `lib/sarcini.ts`
  - **AC-uri acoperite:** `AC1`, `AC3`, `AC4`, `AC5`, `AC6`, `AC7`, `AC9`
  - **Metoda de verificare:** Rulează `npm test` — **toate testele din `lib/sarcini.test.ts` (inclusiv T006) trebuie să treacă**.

- [x] **T008 – Scriere teste pentru serializarea și parsarea sigură a `localStorage` (pas roșu)**
  - **Descriere:** Adaugă în `lib/sarcini.ts` semnăturile neimplementate pentru `parseazaSarciniDinStorage` și `serializeazaSarciniPentruStorage`, apoi adaugă în `lib/sarcini.test.ts` testele unitare pentru: `null`, șir gol, JSON malformat (`"{corupt"`), tip global neașteptat (obiect/număr/boolean), tablou parțial corupt (păstrează elementele valide și le ignoră pe cele fără `id`, cu `titlu` gol după `trim` ori `>120` caractere, `prioritate` invalidă, `termen` imposibil `2026-02-30`, `finalizata` non-boolean) și ciclu complet serializare → parsare.
  - **Fișiere atinse:** `lib/sarcini.ts`, `lib/sarcini.test.ts`
  - **AC-uri acoperite:** `AC10`
  - **Metoda de verificare:** Rulează `npm test` — **testele noi de parsare/serializare trebuie să pice** deoarece funcțiile nu sunt încă implementate.

- [x] **T009 – Implementare serializare și parsare sigură pentru `localStorage` (pas verde)**
  - **Descriere:** Implementează în `lib/sarcini.ts` funcțiile pure `parseazaSarciniDinStorage` și `serializeazaSarciniPentruStorage`, validând fiecare element individual astfel încât elementele valide să fie păstrate la corupere parțială.
  - **Fișiere atinse:** `lib/sarcini.ts`
  - **AC-uri acoperite:** `AC10`
  - **Metoda de verificare:** Rulează `npm test` — **toate testele din `lib/sarcini.test.ts` trebuie să treacă integral**.

---

## Faza 2: Adaptor browser și interfață Next.js

- [x] **T010 – Implementare adaptor de browser `lib/stocare.ts`**
  - **Descriere:** Creează modulul `lib/stocare.ts` pentru citirea și scrierea în `localStorage` (protejate cu `try/catch`), obținerea datei locale curente prin `formateazaDataLocala(new Date())`, calculul milisecundelor până la miezul nopții și generarea unui identificator unic (`crypto.randomUUID()` cu fallback sigur) exclusiv la apeluri din browser.
  - **Fișiere atinse:** `lib/stocare.ts`
  - **AC-uri acoperite:** `AC8`, `AC10`
  - **Metoda de verificare:** Rulează `npm test` și `npx tsc --noEmit` (zero erori).

- [x] **T011 – Configurare layout, metadate și stiluri în limba română**
  - **Descriere:** Actualizează `app/layout.tsx` cu `lang="ro"` și metadate în română cu diacritice, și configurează stilurile de bază și clasele vizuale în `app/globals.css` și `app/page.module.css` (inclusiv diferențiere accesibilă pentru sarcinile depășite, nu doar prin culoare, și stiluri pentru editare/confirmare inline).
  - **Fișiere atinse:** `app/layout.tsx`, `app/globals.css`, `app/page.module.css`
  - **AC-uri acoperite:** `AC8`, `AC11`
  - **Metoda de verificare:** Rulează `npm run lint` și `npm run build` (fără erori).

- [x] **T012 – Implementare componente client `FormularSarcina` și `FiltreSarcini`**
  - **Descriere:** Creează `components/FormularSarcina.tsx` (titlu fără `maxLength` pentru a nu trunchia peste 120 de caractere, prioritate implicită `medie` cu resetare la adăugare, termen opțional cu verificare `validity.badInput`, mesaje de eroare în română cu diacritice) și `components/FiltreSarcini.tsx` (cele 4 filtre `Toate`, `Active`, `Finalizate`, `Depășite` cu contoare și accesibilitate prin `aria-pressed`).
  - **Fișiere atinse:** `components/FormularSarcina.tsx`, `components/FiltreSarcini.tsx`
  - **AC-uri acoperite:** `AC1`, `AC2`, `AC3`, `AC9`, `AC11`
  - **Metoda de verificare:** Rulează `npx tsc --noEmit` și `npm run lint` (zero erori).

- [x] **T013 – Implementare componentă `ElementSarcina` cu editare și confirmare ștergere inline**
  - **Descriere:** Creează `components/ElementSarcina.tsx` pentru afișarea unei sarcini (checkbox finalizare, titlu randat ca text simplu fără `dangerouslySetInnerHTML`, badge prioritate, termen formatat, badge accesibil „Depășită”), modul de editare inline (fără `maxLength`, cu verificare `validity.badInput` și buton „Anulează”) și confirmarea inline de ștergere (fără `window.confirm`, cu „Confirmă ștergerea” și „Anulează”).
  - **Fișiere atinse:** `components/ElementSarcina.tsx`
  - **AC-uri acoperite:** `AC1`, `AC3`, `AC5`, `AC6`, `AC7`, `AC8`, `AC11`
  - **Metoda de verificare:** Rulează `npx tsc --noEmit` și `npm run lint` (zero erori).

- [x] **T014 – Implementare `AplicatieSarcini` și conectare în `app/page.tsx`**
  - **Descriere:** Creează `components/AplicatieSarcini.tsx` (`'use client'`) cu stare inițială deterministă (`sarcini = []`, `dataAzi = null`, `esteIncarcat = false`, filtru implicit `'toate'`), `useEffect` de montare care citește `localStorage` și setează `dataAzi` local înainte de a activa `esteIncarcat = true`, `useEffect` de salvare protejat de `if (!esteIncarcat) return;`, `useEffect` pentru timer-ul de miez de noapte și ascultătorii `visibilitychange`/`focus` cu curățare obligatorie (`clearTimeout` și `removeEventListener`) la demontare, și gestionare exclusivă pentru `idEditat` / `idConfirmareStergere`. Conectează `<AplicatieSarcini />` în Server Component-ul `app/page.tsx` compatibil cu `cacheComponents: true`.
  - **Fișiere atinse:** `components/AplicatieSarcini.tsx`, `app/page.tsx`
  - **AC-uri acoperite:** `AC1`–`AC11`
  - **Metoda de verificare:** Rulează `npm test`, `npm run lint` și `npm run build` (trebuie să treacă fără avertismente/erori de prerender `cacheComponents`).

- [x] **T014a – Corectarea observațiilor din review (validare `badInput` live din DOM, protecție pre-încărcare și resetare acțiuni inline la schimbarea filtrului)**
  - **Descriere:**
    1. Elimină starea blocată `termenInvalidInBrowser` din `FormularSarcina.tsx` și `ElementSarcina.tsx` și citește `refInputTermen.current?.validity.badInput` direct din elementul DOM la trimiterea formularului (curățând eroarea de termen și pe `onInput` când câmpul devine valid/gol).
    2. Blochează adăugarea înainte de finalizarea încărcării inițiale (`!esteIncarcat`) atât vizual (`dezactivat={!esteIncarcat}` în `FormularSarcina`), cât și în handler-ul `gestioneazaAdaugare` din `AplicatieSarcini.tsx`.
    3. Resetează `idEditat` și `idConfirmareStergere` la `null` în `gestioneazaSchimbareFiltru` fără a salva modificările netrimise și documentează decizia în `specs/001-todo/spec.md` și `specs/001-todo/plan.md`.
  - **Fișiere atinse:** `components/FormularSarcina.tsx`, `components/ElementSarcina.tsx`, `components/AplicatieSarcini.tsx`, `specs/001-todo/spec.md`, `specs/001-todo/plan.md`, `specs/001-todo/tasks.md`
  - **AC-uri acoperite:** `AC3`, `AC6`, `AC7`, `AC9`, `AC10`
  - **Metoda de verificare:** Reproducere și verificare în browser (dată invalidă respinsă, apoi câmp gol acceptat la adăugare și editare; închidere editare/confirmare ștergere la schimbarea filtrului) + `npm test`, `npm run lint` și `npm run build`.

---

## Faza 3: Verificare manuală în browser și validare finală

- [ ] **T015 – Verificare manuală a interfeței în browser (`npm run dev`)**
  - **Descriere:** Pornește aplicația cu `npm run dev` și verifică manual toate scenariile de UI din plan în browser și DevTools:
    1. **Hidratare și consolare curată:** zero erori/avertismente de hidratare la încărcare.
    2. **Adăugare și validare (`AC1`–`AC3`):** titlu gol respins; `trim` aplicat; exact 120 de caractere acceptat; 121 de caractere netrunchiate și refuzate cu mesaj de eroare; prioritatea revine la `Medie`; dată imposibilă/`badInput` respinsă; `<script>alert(1)</script>` afișat literal ca text, fără execuție.
    3. **Sortare și filtre (`AC4`, `AC5`, `AC9`):** ordine nefinalizate -> termen crescător (`null` la final) -> prioritate -> A–Z natural în română; finalizarea/editarea actualizează imediat lista filtrată; mesaje de stare goală; după reload, filtrul revine la `Toate`.
    4. **Exclusivitate editare și ștergere (`AC6`, `AC7`):** deschiderea editării/ștergerii pe altă sarcină o închide pe precedenta fără salvare; confirmarea de ștergere este inline (nu `window.confirm`); anularea păstrează sarcina intactă.
    5. **Termenul de azi, `00:00` și `localStorage` (`AC8`, `AC10`, `AC11`):** sarcina cu termen egal cu azi nu e marcată „Depășită”; simularea schimbării zilei / revenirea în filă actualizează badge-ul fără reload; reîncărcarea păstrează sarcinile (inclusiv fără suprascriere inițială); injectarea unui JSON parțial corupt în `localStorage` păstrează elementele valide; toate textele au diacritice corecte.
  - **Fișiere atinse:** niciun fișier modificat (verificare manuală; dacă se descoperă defecte, se corectează într-un task dedicat).
  - **AC-uri acoperite:** `AC1`–`AC11`
  - **Metoda de verificare:** Parcurgerea listei de verificare de mai sus în browser pe `http://localhost:3000`.

- [x] **T016 – Verificare finală automată (`npm test`, `npm run lint`, `npm run build`)**
  - **Descriere:** Rulează suita completă de verificări obligatorii înainte de încheiere și confirmă că toate testele unitare Vitest, regulile de lint și build-ul de producție Next.js trec integral.
  - **Fișiere atinse:** niciun fișier modificat.
  - **AC-uri acoperite:** `AC1`–`AC11`
  - **Metoda de verificare:** Rulează `npm test`, `npm run lint` și `npm run build` — toate cele 3 comenzi trebuie să se încheie cu cod `0` și fără teste sărite/relaxate.
