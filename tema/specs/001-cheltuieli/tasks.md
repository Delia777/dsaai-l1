# Task-uri 001: Împărțirea cheltuielilor între colegi

Lista de task-uri pentru implementarea specificației din [spec.md](./spec.md) conform planului tehnic din [plan.md](./plan.md) și regulilor din [AGENTS.md](../../AGENTS.md).

**Reguli de execuție:**
- Task-urile sunt dimensionate la **5–15 minute**.
- Testele se scriu **întotdeauna înaintea implementării** (pas roșu urmat de pas verde).
- La fiecare **pas roșu**, **doar testele noi trebuie să pice**, din cauza funcțiilor încă neimplementate (toate testele din task-urile anterioare trebuie să rămână verzi).
- Se implementează câte un singur task, urmat de verificare și review.

---

## 1. Parsarea/formatarea sumelor și aritmetica sigură

- [x] **T001** *(10 min)* – Definirea modelului de date, constantelor și exporturilor inițiale
  - **Descriere:** Creează `lib/cheltuieli.ts` cu tipurile (`Bani`, `Membru`, `Cheltuiala`, `StareGrup`, `SoldMembru`, `Transfer`, `RezultatValidare`, `RezultatIncarcareStare`), constantele (`MAX_MEMBRI = 12`, `STORAGE_VERSION = 1`, `MAX_SUMA_BANI`), `creeazaStareGoala()` și stub-urile funcțiilor publice care aruncă `"Neimplementat"`, astfel încât suita de teste să compileze în pașii roșii fără erori de tip.
  - **Fișiere:** `lib/cheltuieli.ts`
  - **AC-uri:** AC1, AC2, AC11
  - **Verificare:** `npx tsc --noEmit` trece fără erori de tip.

- [x] **T002** *(15 min)* – [Pas roșu] Teste pentru aritmetica sigură, parsarea și formatarea sumelor
  - **Descriere:** Adaugă în `lib/cheltuieli.test.ts` testele pentru `esteIntregSigur`, `adunaBaniSigur`, `scadeBaniSigur`, `parseazaSumaInBani` (virgulă și punct, `"0,01"`, `"0.1"`, `"19,99"`, respingere expresii `"0,10 + 0,20"`, `0`, negative, `> 2` zecimale, depășire plafon / `MAX_SAFE_INTEGER`) și `formateazaBani` (cu/fără semn, `0,00 lei`). **Doar testele noi trebuie să pice, din cauza funcțiilor încă neimplementate.**
  - **Fișiere:** `lib/cheltuieli.test.ts`
  - **AC-uri:** AC2, AC11
  - **Verificare:** `npm test` – doar testele noi pentru aritmetică, parsare și formatare pică.

- [x] **T003** *(15 min)* – [Pas verde] Implementarea aritmeticii sigure, parsării și formatării sumelor
  - **Descriere:** Implementează în `lib/cheltuieli.ts` funcțiile `esteIntregSigur`, `adunaBaniSigur`, `scadeBaniSigur`, `parseazaSumaInBani` (strict pe șiruri de caractere, fără `Number(text) * 100`) și `formateazaBani`.
  - **Fișiere:** `lib/cheltuieli.ts`
  - **AC-uri:** AC2, AC11
  - **Verificare:** `npm test` – toate testele din `lib/cheltuieli.test.ts` trec.

---

## 2. Gestionarea membrilor

- [x] **T004** *(10 min)* – [Pas roșu] Teste pentru gestionarea membrilor și limita de 12
  - **Descriere:** Adaugă în `lib/cheltuieli.test.ts` testele pentru `normalizeazaNumeMembru`, `adaugaMembru` (nume gol/spații respins, duplicat normalizat respins, până la 12 membri permis, al 13-lea refuzat, imutabilitate verificată cu `Object.freeze`) și `stergeMembru` (succes fără cheltuieli, blocat cu mesaj explicativ când membrul este plătitor sau beneficiar, ID inexistent). **Doar testele noi trebuie să pice, din cauza funcțiilor încă neimplementate.**
  - **Fișiere:** `lib/cheltuieli.test.ts`
  - **AC-uri:** AC1, AC11
  - **Verificare:** `npm test` – testele anterioare rămân verzi; doar testele noi pentru membri pică.

- [ ] **T005** *(10 min)* – [Pas verde] Implementarea funcțiilor de gestionare a membrilor
  - **Descriere:** Implementează `normalizeazaNumeMembru`, `adaugaMembru` și `stergeMembru` în `lib/cheltuieli.ts`, returnând copii imutabile ale stării și mesaje clare în română cu diacritice.
  - **Fișiere:** `lib/cheltuieli.ts`
  - **AC-uri:** AC1, AC11
  - **Verificare:** `npm test` – toate testele scrise până acum trec.

---

## 3. Gestionarea cheltuielilor și împărțirea egală

- [ ] **T006** *(15 min)* – [Pas roșu] Teste pentru împărțirea egală, adăugarea și ștergerea cheltuielilor
  - **Descriere:** Adaugă în `lib/cheltuieli.test.ts` testele pentru `imparteSumaEgal` (`0,01 lei` la 2 și 3 beneficiari, `10,00 lei` la 3 → `334, 333, 333`, `1,00 leu` la 6, distribuția restului după ordinea membrilor grupului indiferent de ordinea `beneficiariIds`, conservarea sumei, diferență `<= 1` ban, validare inputuri) și pentru `adaugaCheltuiala` / `stergeCheltuiala` (plătitor invalid, `beneficiariIds` vid/duplicate/inexistenți, sumă `<= 0`/neîntreagă, protecție overflow la totalizare, ștergere existentă/inexistentă, imutabilitate cu `Object.freeze`). **Doar testele noi trebuie să pice, din cauza funcțiilor încă neimplementate.**
  - **Fișiere:** `lib/cheltuieli.test.ts`
  - **AC-uri:** AC2, AC3, AC4, AC11
  - **Verificare:** `npm test` – testele anterioare rămân verzi; doar testele noi pentru cheltuieli și împărțire pică.

- [ ] **T007** *(15 min)* – [Pas verde] Implementarea împărțirii egale și a gestionării cheltuielilor
  - **Descriere:** Implementează `imparteSumaEgal`, `adaugaCheltuiala` și `stergeCheltuiala` în `lib/cheltuieli.ts`, normalizând `beneficiariIds` după ordinea membrilor din grup și verificând acumulările cu `adunaBaniSigur`.
  - **Fișiere:** `lib/cheltuieli.ts`
  - **AC-uri:** AC2, AC3, AC4, AC11
  - **Verificare:** `npm test` – toate testele scrise până acum trec.

---

## 4. Calculul soldurilor

- [ ] **T008** *(10 min)* – [Pas roșu] Teste pentru calculul soldurilor și invariantul de sumă zero
  - **Descriere:** Adaugă în `lib/cheltuieli.test.ts` testele pentru `calculeazaSolduri`: grup fără cheltuieli, membru neparticipant la o cheltuială (`0` datorat), plătitor exclus din beneficiari, cheltuială cu plătitor = unic beneficiar, cheltuieli care se anulează la `0`, verificarea invariantului `sum(soldBani) === 0` pe scenarii cu resturi, detecție overflow la totalizare și imutabilitate. **Doar testele noi trebuie să pice, din cauza funcțiilor încă neimplementate.**
  - **Fișiere:** `lib/cheltuieli.test.ts`
  - **AC-uri:** AC4, AC5, AC8, AC11
  - **Verificare:** `npm test` – testele anterioare rămân verzi; doar testele noi pentru solduri pică.

- [ ] **T009** *(10 min)* – [Pas verde] Implementarea calculului soldurilor
  - **Descriere:** Implementează `calculeazaSolduri` în `lib/cheltuieli.ts`, calculând `totalPlatitBani`, `totalDatoratBani` și `soldBani` prin `adunaBaniSigur` / `scadeBaniSigur`.
  - **Fișiere:** `lib/cheltuieli.ts`
  - **AC-uri:** AC4, AC5, AC8, AC11
  - **Verificare:** `npm test` – toate testele scrise până acum trec.

---

## 5. Algoritmul exact și reconstruirea transferurilor

- [ ] **T010** *(15 min)* – [Pas roșu] Teste pentru algoritmul exact de transferuri minime
  - **Descriere:** Adaugă în `lib/cheltuieli.test.ts` un helper de verificare `aplicaTransferuri` și testele pentru `calculeazaTransferuriMinime`:
    - cazuri cu optim cunoscut: `[+1000, +700, -700, -600, -400]` → `3` transferuri (nu `4` greedy), `[+1100, +1000, -1000, -500, -400, -200]` → `4` transferuri (nu `5` greedy), 3 perechi independente → `3` transferuri, caz ireductibil → `N - 1`;
    - verificarea stingerii tuturor soldurilor la `0` bani (`deLaId !== catreId`, `sumaBani > 0`, `sold(deLa) < 0`, `sold(catre) > 0`);
    - caz sold zero (`N = 0` → `[]`) și membri cu `0` excluși din transferuri;
    - cazul cu `12` membri cu solduri nenule (optim cunoscut și stingerea completă la `0`, observând doar informativ durata fără a impune un prag de timp fragil dependent de calculator);
    - refuz pentru `N > 12` și pentru solduri cu sumă `!== 0`.
    **Doar testele noi trebuie să pice, din cauza funcției încă neimplementate.**
  - **Fișiere:** `lib/cheltuieli.test.ts`
  - **AC-uri:** AC6, AC7, AC8, AC11
  - **Verificare:** `npm test` – testele anterioare rămân verzi; doar testele noi pentru transferuri pică.

- [ ] **T011** *(15 min)* – [Pas verde] Implementarea Bitmask DP exact și a reconstruirii transferurilor
  - **Descriere:** Implementează `calculeazaTransferuriMinime` în `lib/cheltuieli.ts` folosind programare dinamică pe măști de biți ($N \le 12$, fără fallback greedy) pentru găsirea partiționării cu număr maxim de subgrupuri indecompozabile cu sumă `0`, urmată de reconstruirea celor exact $|C| - 1$ transferuri pe fiecare componentă optimă.
  - **Fișiere:** `lib/cheltuieli.ts`
  - **AC-uri:** AC6, AC7, AC8, AC11
  - **Verificare:** `npm test` – toate testele de minimalitate, stingere și `N = 12` trec.

---

## 6. Validarea și serializarea datelor salvate

- [ ] **T012** *(15 min)* – [Pas roșu] Teste pentru validarea și serializarea datelor salvate
  - **Descriere:** Adaugă în `lib/cheltuieli.test.ts` testele pentru `valideazaStareGrup`, `parseazaStareSalvata` și `serializeazaStare`: round-trip fidel (inclusiv ordinea membrilor), JSON invalid/trunchiat, `versiune !== 1`, `> 12` membri, ID-uri duplicate la membri sau cheltuieli, nume duplicate normalizate, `beneficiariIds` vid sau cu duplicate, referințe `platitorId`/`beneficiariIds` inexistente, sume `<= 0`/neîntregi/overflow la totalizare. **Doar testele noi trebuie să pice, din cauza funcțiilor încă neimplementate.**
  - **Fișiere:** `lib/cheltuieli.test.ts`
  - **AC-uri:** AC9, AC10, AC11
  - **Verificare:** `npm test` – testele anterioare rămân verzi; doar testele noi pentru validare și serializare pică.

- [ ] **T013** *(15 min)* – [Pas verde] Implementarea validării stricte și a serializării stării
  - **Descriere:** Implementează `valideazaStareGrup`, `parseazaStareSalvata` și `serializeazaStare` în `lib/cheltuieli.ts`, garantând returnarea unei stări curate cu `corupt: true` și mesaj informativ în română la orice abatere.
  - **Fișiere:** `lib/cheltuieli.ts`
  - **AC-uri:** AC9, AC10, AC11
  - **Verificare:** `npm test` – toate testele din `lib/cheltuieli.test.ts` trec.

---

## 7. Adaptorul browserului și interfața

- [ ] **T014** *(10 min)* – [Pas roșu] Stub-uri `lib/storage.ts` și teste pentru adaptorul `localStorage`
  - **Descriere:** Creează `lib/storage.ts` cu `STORAGE_KEY`, tipurile (`RezultatCitireStorage`, `RezultatScriereStorage`) și stub-urile (`citesteDinStorage`, `scrieInStorage` care aruncă `"Neimplementat"`), apoi creează `lib/storage.test.ts` cu teste pentru absența `window` (mediu Node/SSR), cheie lipsă (`null`), citire/scriere reușită cu mock de `localStorage`, precum și prinderea erorilor `SecurityError` și `QuotaExceededError`. **Doar testele noi trebuie să pice, din cauza funcțiilor încă neimplementate (nu din cauza unui import către un fișier inexistent).**
  - **Fișiere:** `lib/storage.ts`, `lib/storage.test.ts`
  - **AC-uri:** AC9, AC10
  - **Verificare:** `npx tsc --noEmit` trece fără erori de tip; `npm test` – `lib/cheltuieli.test.ts` rămâne complet verde, iar în `lib/storage.test.ts` pică doar testele pe funcțiile stub din `lib/storage.ts`.

- [ ] **T015** *(10 min)* – [Pas verde] Implementarea adaptorului `lib/storage.ts`
  - **Descriere:** Implementează stub-urile `citesteDinStorage` și `scrieInStorage` din `lib/storage.ts`, cu gardă pentru `typeof window === "undefined"` și tratarea excepțiilor de acces/cotă (`SecurityError`, `QuotaExceededError`) prin rezultate structurate cu mesaje în română.
  - **Fișiere:** `lib/storage.ts`
  - **AC-uri:** AC9, AC10
  - **Verificare:** `npm test` – toate testele din `lib/cheltuieli.test.ts` și `lib/storage.test.ts` trec.

- [ ] **T016** *(10 min)* – Configurarea Server Components și crearea componentei minimale `CheltuieliApp.tsx`
  - **Descriere:** Actualizează `app/layout.tsx` (`lang="ro"`, titlu și descriere în română cu diacritice), actualizează `app/page.tsx` ca Server Component care randează `<CheltuieliApp />` și creează componenta client minimală `app/components/CheltuieliApp.tsx` (`'use client'`, stare/placeholder minimal în română), astfel încât pagina să compileze complet.
  - **Fișiere:** `app/layout.tsx`, `app/page.tsx`, `app/components/CheltuieliApp.tsx`
  - **AC-uri:** AC11
  - **Verificare:** `npx tsc --noEmit` și `npm run lint` trec fără erori; verificare că `app/layout.tsx` și `app/page.tsx` nu conțin `'use client'`.

- [ ] **T017** *(15 min)* – Completarea containerului client `CheltuieliApp.tsx`
  - **Descriere:** Completează `app/components/CheltuieliApp.tsx` cu logica de stare și persistență (fără a importa secțiuni UI încă inexistente): încărcare din `localStorage` exclusiv în `useEffect` după montare, blocarea tuturor mutațiilor și acțiunilor cât timp `!incarcareTerminata`, salvare explicită doar în handlerele acțiunilor valide ale utilizatorului (fără `useEffect` de scriere automată), protecție `eroareCitireStorage` care interzice suprascrierea automată a datelor necitite, afișarea avertismentelor de storage și acțiunea de resetare a grupului.
  - **Fișiere:** `app/components/CheltuieliApp.tsx`
  - **AC-uri:** AC1, AC2, AC9, AC10, AC11
  - **Verificare:** `npx tsc --noEmit` și `npm run lint` trec fără erori; niciun apel `localStorage` nu rulează la randarea inițială.

- [ ] **T018** *(15 min)* – Implementarea și conectarea secțiunilor de membri și cheltuieli
  - **Descriere:** Creează `app/components/MembriSection.tsx` (contor `N / 12`, adăugare membru, refuz al 13-lea membru, buton ștergere cu mesaj explicativ când membrul are cheltuieli) și `app/components/CheltuieliSection.tsx` (formular cu descriere, câmp pentru o singură sumă fără expresii, selectare plătitor, bifare beneficiari, listă cheltuieli cu ștergere și fără editare) și conectează-le în `app/components/CheltuieliApp.tsx` (fără a importa `RezumatSection`, încă inexistentă).
  - **Fișiere:** `app/components/MembriSection.tsx`, `app/components/CheltuieliSection.tsx`, `app/components/CheltuieliApp.tsx`
  - **AC-uri:** AC1, AC2, AC3, AC4, AC11
  - **Verificare:** `npx tsc --noEmit` și `npm run lint` trec fără erori.

- [ ] **T019** *(15 min)* – Implementarea și conectarea secțiunii de rezumat și a stilizării
  - **Descriere:** Creează `app/components/RezumatSection.tsx` (afișare total plătit, total datorat, sold net formatat `+X,YY lei` / `-X,YY lei` / `0,00 lei`, lista propusă de transferuri minime fără stare „achitat”, mesaj clar când `N = 0`), conectează `<RezumatSection />` în `app/components/CheltuieliApp.tsx` și actualizează `app/globals.css` și `app/page.module.css` pentru un aspect curat, clar și responsiv.
  - **Fișiere:** `app/components/RezumatSection.tsx`, `app/components/CheltuieliApp.tsx`, `app/globals.css`, `app/page.module.css`
  - **AC-uri:** AC5, AC6, AC7, AC8, AC11
  - **Verificare:** `npm run lint` și `npm run build` trec fără erori.

---

## 8. Verificările în browser și review-ul

- [ ] **T020** *(15 min)* – Verificare manuală end-to-end în browser
  - **Descriere:** Pornește aplicația cu `npm run dev` și verifică în browser: adăugarea și blocarea la 12 membri, blocarea ștergerii unui membru implicat într-o cheltuială, respingerea expresiilor în câmpul sumei (`0,10 + 0,20`), împărțirile `0,01 lei` și `10,00 lei / 3` independente de ordinea bifării, cazul cu sold zero, persistența la refresh și recuperarea curată (cu avertisment în română) când în `localStorage` se introduc prin DevTools JSON corupt sau `13` membri.
  - **Fișiere:** *(verificare runtime, fără editări planificate)*
  - **AC-uri:** AC1–AC11
  - **Verificare:** Toate scenariile din `AC1`–`AC11` funcționează în browser fără erori în consolă sau hydration warnings.

- [ ] **T021** *(15 min)* – Review de corectitudine (într-o sesiune nouă) și conformitate
  - **Descriere:** Într-o **sesiune nouă** (pentru perspectivă independentă), efectuează un review complet de corectitudine citind integral fișierele implementării (inclusiv codul deja salvat în commit-uri, nu doar `git diff`, care arată exclusiv schimbările necomise; căutarea unor expresii în cod nu este suficientă). Verifică explicit:
    1. **Calcule monetare**: parsare strict pe șiruri (fără `Number(text) * 100`), verificare de overflow pe toate acumulările (`adunaBaniSigur`/`scadeBaniSigur`), împărțire egală deterministă în ordinea membrilor grupului și invariantul de sumă zero al soldurilor.
    2. **Minimalitatea transferurilor**: corectitudinea Bitmask DP exact, maximizarea componentelor indecompozabile cu sumă zero, reconstrucția a exact $|C| - 1$ transferuri per componentă, cazul $N = 0$ și limita $N \le 12$ fără fallback greedy.
    3. **Date corupte**: validare completă în `parseazaStareSalvata`/`valideazaStareGrup` (JSON invalid, versiune, `<= 12` membri, ID-uri unice, beneficiari fără duplicate, referințe valide, sume sigure, recuperare fără crash).
    4. **Persistență**: acces `localStorage` exclusiv după montare, blocarea mutațiilor până la `incarcareTerminata`, salvare doar în handlerele acțiunilor valide și blocarea suprascrierii automate după o eroare de citire din storage.
    5. **Conformitate cu [AGENTS.md](../../AGENTS.md), [spec.md](./spec.md) și [plan.md](./plan.md)**: zero modificări în afara `tema/` (variantele A și B neatinse), fără `dangerouslySetInnerHTML`, fără dependențe adăugate, texte UI în română cu diacritice.
  - **Fișiere:** `lib/cheltuieli.ts`, `lib/cheltuieli.test.ts`, `lib/storage.ts`, `lib/storage.test.ts`, `app/layout.tsx`, `app/page.tsx`, `app/components/*.tsx`, `app/globals.css`, `app/page.module.css`
  - **AC-uri:** AC1–AC11
  - **Verificare:** Citire integrală a fișierelor implementării și a istoricului `git log` / `git status`; toate punctele 1–5 confirmate fără defecte.

---

## 9. Verificarea finală

- [ ] **T022** *(10 min)* – Rulare finală `npm test`, `npm run lint` și `npm run build`
  - **Descriere:** Execută suita completă de verificări automate după ultima modificare și confirmă că toate testele, regulile ESLint și build-ul de producție Next.js trec fără erori.
  - **Fișiere:** *(verificare CLI)*
  - **AC-uri:** AC1–AC11
  - **Verificare:** `npm test`, `npm run lint` și `npm run build` se încheie toate cu cod de ieșire `0`.
