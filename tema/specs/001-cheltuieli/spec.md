# Specificație 001: Împărțirea cheltuielilor între colegi

## 1. Scop

Aplicația permite unui grup de colegi (de **maximum 12 membri**) să înregistreze cheltuielile comune (cine a plătit, cât a plătit și pentru cine) și să afle în mod exact:
1. **Soldul fiecărui membru** al grupului (cât are de primit sau de dat).
2. **Lista minimă globală de transferuri** propuse prin care toate datoriile din grup se sting complet.

Obiectivul principal este corectitudinea contabilă și matematică:
- Toate sumele se reprezintă intern exclusiv prin **numere întregi de bani** (`1 leu = 100 bani`), fără calcule monetare în virgulă mobilă.
- Împărțirea fiecărei cheltuieli între beneficiarii selectați este **exclusiv egală**, iar restul în bani se distribuie determinist astfel încât suma cotelor să conserve **exact** suma totală a cheltuielii.
- Suma soldurilor tuturor membrilor este întotdeauna **exact `0` bani**.
- Aplicarea listei de transferuri propuse aduce soldul fiecărui membru la **exact `0` bani**, cu **numărul minim global de transferuri**.
- Datele grupului sunt păstrate local în browser (`localStorage`), cu validare strictă la încărcare, și interfața este afișată integral în limba română, cu diacritice.

### Clarificare: „Listă minimă de transferuri” și limite de complexitate

Prin **listă minimă de transferuri** se înțelege **minimul global ca număr total de tranzacții** necesare pentru a aduce toate soldurile la zero — **nu** o soluție greedy (de tipul „cel mai mare debitor plătește către cel mai mare creditor”), care produce o listă validă de transferuri, dar poate genera mai multe transferuri decât minimul posibil.

**Exemplu concret (greedy vs. minim global):**
Pentru solduri în bani: `A: +1000`, `B: +700`, `C: -700`, `D: -600`, `E: -400` (sumă `0`):
- **Algoritm greedy** (cel mai mare creditor cu cel mai mare debitor):
  1. `C → A: 700` (rămân `A: +300, B: +700, D: -600, E: -400`)
  2. `D → B: 600` (rămân `A: +300, B: +100, E: -400`)
  3. `E → A: 300` (rămân `B: +100, E: -100`)
  4. `E → B: 100`
  Rezultat greedy: **4 transferuri**.
- **Minim global**:
  - Submulțimea 1: `{B: +700, C: -700}` → `C → B: 700` (1 transfer)
  - Submulțimea 2: `{A: +1000, D: -600, E: -400}` → `D → A: 600`, `E → A: 400` (2 transferuri)
  Rezultat optim global: **3 transferuri**.

**Limite de complexitate și constrângerea grupului:**
- Fie $N$ numărul participanților cu **sold nenul** (cei cu sold `0` nu intră în calcul). Dacă nu există solduri nenule ($N = 0$), rezultatul este **zero transferuri** (`[]`).
- Pentru $N > 0$, fie $K$ **numărul maxim** de subgrupuri disjuncte, nevide, ale acestor $N$ participanți, fiecare având suma soldurilor `0`. Numărul minim global de transferuri este exact $N - K$.
- Determinarea acestei partiționări maxime este o problemă **NP-tare** (înrudită cu *Subset Sum* / *Partition*), iar algoritmii exacți (programare dinamică pe măști de biți sau backtracking cu tăiere pe submulțimi cu sumă nulă) au complexitate exponențială în $N$ (de ordinul $O(3^N)$ sau $O(N \cdot 2^N)$ în cel mai rău caz).
- Pentru a garanta calculul **exact** al minimului global în browser, fără fallback greedy și fără blocarea interfeței, grupul este limitat la **maximum 12 membri** (deci $N \le 12$).

---

## 2. Povești de utilizator

### US1 – Gestionarea membrilor grupului
**Ca** membru al unui grup de colegi,  
**vreau** să pot adăuga și gestiona până la 12 persoane în grup,  
**astfel încât** fiecare cheltuială să poată fi atribuită unui plătitor și unor beneficiari reali, păstrând calculul exact al transferurilor.

- Utilizatorul poate adăuga un membru introducând un nume valid (nevid după eliminarea spațiilor de la capete).
- Grupul acceptă cel mult **12 membri**; încercarea de a adăuga al 13-lea membru este refuzată cu un mesaj clar de eroare.
- Lista membrilor este vizibilă în permanență.
- Un membru poate fi șters din grup **doar dacă nu este implicat în nicio cheltuială** (nici ca plătitor, nici ca beneficiar). Dacă este implicat în cel puțin o cheltuială, ștergerea este blocată cu un mesaj care explică faptul că trebuie eliminate mai întâi cheltuielile respective.

### US2 – Adăugarea și ștergerea cheltuielilor comune
**Ca** membru care a făcut o plată pentru grup (sau pentru o parte din grup),  
**vreau** să înregistrez suma plătită, cine a plătit și pentru cine a fost făcută cheltuiala, sau să șterg o cheltuială greșită,  
**astfel încât** fiecare participant selectat să suporte o cotă egală din cheltuială.

- Utilizatorul introduce o descriere (sau titlu), o **singură sumă** în lei (cu până la 2 zecimale, fără expresii matematice), selectează plătitorul din lista de membri și selectează unul sau mai mulți beneficiari.
- Împărțirea este **exclusiv egală** între beneficiarii selectați (fără cote sau ponderi personalizate); eventualul rest în bani se distribuie câte `1` ban primilor beneficiari în ordinea lor din lista grupului, independent de ordinea bifării.
- Este permis ca plătitorul să fie inclus printre beneficiari sau să fie exclus (caz în care plătește integral pentru ceilalți).
- Este permis ca o persoană din grup să nu participe deloc la o anumită cheltuială (nu este bifată ca beneficiar).
- Utilizatorul poate șterge o cheltuială existentă, iar soldurile și transferurile se recalculează automat. Nu există editare în loc a cheltuielilor (corectarea unei greșeli se face prin ștergere și reintroducere).

### US3 – Calculul și vizualizarea soldurilor
**Ca** membru al grupului,  
**vreau** să văd soldul net al fiecărei persoane,  
**astfel încât** să știu imediat cine are de primit bani, cine are de dat și cine este pe zero.

- Pentru fiecare membru se afișează totalul plătit, cota totală datorată și soldul net (`total plătit - total datorat`), formatat clar în lei și bani (ex. `+12,50 lei`, `-12,50 lei`, `0,00 lei`).
- Soldurile pozitive indică suma de primit, soldurile negative indică suma de plată, iar `0,00 lei` indică faptul că persoana este echilibrată.

### US4 – Calculul listei minime globale de transferuri
**Ca** membru al grupului,  
**vreau** să obțin lista minimă globală de transferuri pentru închiderea datoriilor,  
**astfel încât** colegii să facă cel mai mic număr posibil de plăți între ei pentru a stinge toate datoriile.

- Aplicația afișează lista propusă de transferuri sub forma: `[Debitor] → [Creditor]: [Sumă] lei`.
- Dacă nu există solduri nenule (toate soldurile sunt `0`), rezultatul produce zero transferuri și se afișează un mesaj clar că nu sunt necesare transferuri.
- Transferurile sunt doar propuneri calculate dinamic: nu există marcarea lor ca achitate și nu se execută plăți reale.
- Lista de transferuri garantează stingerea completă a tuturor soldurilor până la `0` bani, cu numărul minim global de transferuri (calcul exact, fără fallback greedy).

### US5 – Persistența locală și protejarea datelor salvate
**Ca** utilizator al aplicației în browser,  
**vreau** ca membrii și cheltuielile introduse să rămână salvate local între reîncărcările paginii și să nu se piardă sau să blocheze aplicația dacă datele salvate sunt corupte sau depășesc limitele,  
**astfel încât** să pot continua decontarea fără reintroducerea datelor.

- La deschiderea aplicației în browser, datele sunt citite din `localStorage` după montare și validate complet înainte de utilizare (inclusiv limita de maximum 12 membri).
- Starea curentă din memorie nu suprascrie datele din `localStorage` înainte ca încărcarea inițială să se fi încheiat.
- Dacă datele din `localStorage` sunt corupte, invalide sau depășesc limita de 12 membri, aplicația pornește într-o stare sigură (grup gol), informează utilizatorul în română și nu se blochează.
- Utilizatorul are posibilitatea explicită de a reseta datele salvate (de ex. „Resetează grupul”).

---

## 3. Criterii de acceptare verificabile

### AC1 – Validarea membrilor, limita de 12 și blocarea ștergerii
- Adăugarea unui membru cu nume gol sau format doar din spații este respinsă cu mesaj de eroare în română.
- Adăugarea unui nume duplicat (comparat fără diferențiere de spații marginale / majuscule, conform normalizării definite) este respinsă cu mesaj clar.
- Grupul acceptă cel mult **12 membri**; tentativa de adăugare a celui de-al 13-lea membru este refuzată cu un mesaj clar de eroare în română.
- Ștergerea unui membru fără cheltuieli asociate reușește imediat; ștergerea unui membru care apare ca plătitor sau beneficiar în cel puțin o cheltuială este refuzată, cu un mesaj care explică faptul că trebuie eliminate mai întâi cheltuielile respective.
- Un membru valid adăugat apare imediat în lista de membri, în selectorul de plătitor și în lista de beneficiari ai cheltuielilor noi.

### AC2 – Validarea cheltuielilor și reprezentarea în bani întregi
- Câmpul sumei acceptă exclusiv o **singură sumă** numerică validă (cu până la 2 zecimale); expresii precum `0,10 + 0,20` sau texte nenumerice sunt respinse.
- O cheltuială nu poate fi salvată dacă:
  - suma este `<= 0` bani, invalidă sau are mai mult de 2 zecimale;
  - plătitorul nu există în grupul curent;
  - lista de beneficiari este vidă sau conține ID-uri inexistente în grup.
- Orice sumă introdusă (de ex. `19,99 lei`, `0,01 lei`) este convertită și stocată exact ca număr întreg de bani (`1999`, `1`). Adunarea a două sume deja convertite în bani (de ex. două cheltuieli de `0,10 lei` → `10` bani și `0,20 lei` → `20` bani) produce exact `30` bani, fără abateri de tip virgulă mobilă.

### AC3 – Conservarea exactă a sumei și distribuția deterministă a restului
- Împărțirea unei cheltuieli între cei $k \ge 1$ beneficiari selectați este egală, fără cote sau ponderi personalizate, și produce $k$ cote întregi $c_1, \dots, c_k \ge 0$ astfel încât:
  $$\sum_{i=1}^{k} c_i = S$$
- Dacă $q = \lfloor S / k \rfloor$ și $r = S \bmod k$, atunci primii $r$ beneficiari **în ordinea lor din lista grupului** (independent de ordinea bifării în formular) primesc $q + 1$ bani, iar restul de $k - r$ beneficiari primesc $q$ bani.
- Verificări obligatorii:
  - `0,01 lei` (`1` ban) împărțit la 2 sau 3 persoane (de ex. `[Ana, Barbu, Carmen]`): `Ana` primește `1` ban, iar `Barbu` și `Carmen` primesc `0` bani, indiferent de ordinea în care au fost bifați.
  - `10,00 lei` (`1000` bani) împărțit la 3 persoane (`[Ana, Barbu, Carmen]`): `334`, `333`, `333` bani în ordinea din lista grupului.

### AC4 – Excluderea persoanelor care nu participă la o cheltuială
- Dacă grupul are $M$ membri ($M \le 12$), iar o cheltuială are selectați $k < M$ beneficiari, fiecare dintre cei $M - k$ membri neselectați primește cota exactă `0` bani pentru acea cheltuială.
- Dacă un membru nu este selectat la nicio cheltuială și nu a plătit nicio cheltuială, soldul lui rămâne `0` bani.

### AC5 – Invariantul soldurilor (suma zero)
- Pentru fiecare membru $p$, soldul net este exact:
  $$\text{sold}(p) = \text{totalPlătit}(p) - \text{totalDatorat}(p)$$
  exprimat ca număr întreg de bani.
- Pentru orice listă de membri și orice listă de cheltuieli valide (inclusiv cheltuieli cu resturi nedivizibile sau neparticipanți), suma soldurilor tuturor membrilor este exact `0`:
  $$\sum_{p} \text{sold}(p) = 0$$

### AC6 – Stingerea completă a datoriilor prin transferuri
- Pentru orice listă validă de solduri a căror sumă este `0`, lista de transferuri propuse satisface:
  - Fiecare transfer are `from !== to`, `from` cu sold inițial `< 0`, `to` cu sold inițial `> 0` și `amount > 0` (număr întreg de bani).
  - După aplicarea tuturor transferurilor (`sold[from] += amount`, `sold[to] -= amount`), soldul fiecărui membru devine exact `0` bani.
- Transferurile sunt doar propuneri calculate: nu modifică cheltuielile și nu au stare „achitat”.

### AC7 – Minimalitatea globală exactă a numărului de transferuri
- Pentru orice grup cu până la **12 membri**, algoritmul rulează calculul **exact** al minimului global, fără fallback greedy.
- Test de verificare obligatoriu: pentru soldurile `[+1000, +700, -700, -600, -400]` bani, algoritmul returnează **3 transferuri** (nu 4, cât ar returna varianta greedy).
- Test de verificare suplimentar: pentru $N$ participanți cu **sold nenul**, dacă $K$ este numărul maxim de subgrupuri disjuncte, nevide, cu suma soldurilor `0`, algoritmul returnează exact $N - K$ transferuri (cel mult $N - 1$).

### AC8 – Comportamentul pentru sold zero
- Dacă nu există solduri nenule ($N = 0$: grupul nu are cheltuieli sau toate soldurile sunt `0` bani), rezultatul produce **zero transferuri** (`[]`), iar interfața afișează o stare clară de echilibru (ex. „Toate datoriile sunt stinse”).
- Dacă doar unii membri au sold `0` bani în timp ce alții au solduri nenule, niciun membru cu sold `0` nu apare ca expeditor sau destinatar în lista de transferuri.

### AC9 – Persistența locală și ordinea sigură la montare
- Adăugarea sau ștergerea unui membru ori a unei cheltuieli persistă starea în `localStorage` după încărcarea inițială.
- La reîncărcarea paginii, `localStorage` nu este suprascris de starea inițială goală din memorie înainte de citirea datelor salvate; datele salvate anterior sunt restaurate fidel (inclusiv ordinea membrilor în grupul curent, sumele întregi în bani și cheltuielile).
- În mediul server (SSR / Node), unde `localStorage` nu este disponibil, logica nu aruncă excepții.

### AC10 – Validarea datelor corupte sau peste limită din `localStorage`
- Dacă valoarea din `localStorage` conține JSON invalid, tipuri greșite, lipsa câmpurilor obligatorii, **mai mult de 12 membri**, sume neîntregi sau `<= 0`, membri lipsă pentru `payerId` / `participantIds` sau versiune incompatibilă:
  - datele invalide sunt respinse fără excepții neprinse;
  - aplicația revine la o stare inițială validă (fără date corupte în memorie);
  - utilizatorul primește un mesaj informativ în limba română (de ex. că datele salvate nu au putut fi încărcate și s-a pornit cu o listă goală).

### AC11 – Imutabilitatea funcțiilor pure și interfața în română
- Funcțiile de calcul și validare din logica de domeniu nu modifică obiectele sau listele primite ca argumente.
- Toate etichetele, mesajele de eroare, stările goale și mesajele informative sunt redactate în limba română, cu diacritice corecte, fără utilizarea `dangerouslySetInnerHTML`.

---

## 4. Cazuri limită

1. **Suma de `0,01 lei` (1 ban)**:
   - O cheltuială de `0,01 lei` împărțită la 2 sau mai mulți beneficiari: doar primul beneficiar din ordinea listei grupului primește cota de `1` ban, iar ceilalți beneficiari selectați primesc `0` bani, indiferent de ordinea bifării. Suma cotelor rămâne `1` ban, iar soldurile continuă să însumeze `0`.
2. **Împărțiri care nu se divid exact**:
   - Exemple: `10,00 lei` (`1000` bani) la 3 persoane → `334`, `333`, `333` bani; `1,00 leu` (`100` bani) la 6 persoane → `17, 17, 17, 17, 16, 16` bani. Restul de $r = S \bmod k$ bani se distribuie câte `1` ban primilor $r$ beneficiari selectați, în ordinea lor din lista grupului, independent de ordinea bifării.
3. **O persoană care nu participă la o cheltuială**:
   - Un membru al grupului care nu este bifat ca beneficiar la o cheltuială are cotă `0` bani la acea cheltuială.
   - Un membru care nu este niciodată plătitor și nici beneficiar are sold `0` și nu intră în transferuri.
4. **Sold zero (total sau parțial)**:
   - Cazul fără solduri nenule ($N = 0$): grup fără cheltuieli sau cu cheltuieli care se compensează exact (ex. A plătește `20,00 lei` pentru A și B, apoi B plătește `20,00 lei` pentru A și B) → toate soldurile `0`, **zero transferuri** (`[]`).
   - Un membru cu sold `0` într-un grup în care ceilalți au solduri nenule → membrul cu sold `0` este exclus din calculul și lista de transferuri.
5. **Plătitorul nu este beneficiar**:
   - Exemplu: A plătește `60,00 lei` doar pentru B și C (`A` nu este bifat ca beneficiar). Rezultat: `A: +60,00 lei`, `B: -30,00 lei`, `C: -30,00 lei`.
6. **Cheltuială cu un singur beneficiar — chiar plătitorul**:
   - A plătește `25,00 lei` doar pentru A. Soldul lui A se modifică cu `+2500 - 2500 = 0` bani; lista de transferuri rămâne neschimbată.
7. **Grup la limita maximă (12 membri) sau cu 0–1 membri**:
   - Încercarea de a adăuga al 13-lea membru este refuzată cu mesaj clar; același prag de 12 membri se aplică și datelor încărcate din `localStorage`.
   - Cu 0 membri nu se pot adăuga cheltuieli. Cu 1 membru, singura cheltuială posibilă are ca plătitor și beneficiar același membru (sold `0`, zero transferuri).
8. **Încercarea de ștergere a unui membru cu cheltuieli asociate**:
   - Dacă membrul apare ca plătitor sau ca beneficiar în cel puțin o cheltuială, ștergerea este blocată și se afișează un mesaj care explică necesitatea eliminării prealabile a cheltuielilor respective.
9. **Formatări și intrări invalide în câmpul sumei**:
   - Expresii precum `0,10 + 0,20`, sume negative, zero (`0,00`), mai mult de 2 zecimale sau texte nevalide sunt respinse.
   - Parsarea unei sume valide cu virgulă (`,`) sau punct (`.`) — de ex. `19,99` sau `100000.99` — evită imprecizia de tip `Number("19.99") * 100 = 1998.9999999999998`.
10. **Date corupte sau incompatibile în `localStorage`**:
    - JSON trunchiat, structură alterată manual, versiune de schemă necunoscută, peste 12 membri salvați, sume negative/zecimale în storage, cheltuieli cu `participantIds` vid sau referințe către membri inexistenți.

---

## 5. Ce nu intră în proiect

- **Grupuri cu mai mult de 12 membri și algoritmi aproximativi (greedy) pentru transferuri**.
- **Cote sau ponderi personalizate** per beneficiar (toate cheltuielile se împart egal între beneficiarii selectați).
- **Editarea în loc a cheltuielilor** (corectarea se face prin ștergere și reintroducere).
- **Marcarea transferurilor ca achitate / decontări parțiale sau execuția de plăți reale** (transferurile sunt doar propuneri calculate).
- **Bugete lunare, venituri și planificare financiară**: nu există categorii de buget, limite lunare, venituri personale sau statistici pe termen lung.
- **Autentificare și management de conturi**: nu există login, înregistrare, parole, sesiuni de utilizator sau roluri/permisiuni.
- **Servicii externe și backend**: nu există server dedicat, API extern, bază de date la distanță, sincronizare între dispozitive sau partajare prin link cu stocare în cloud.
- **Integrări bancare și notificări externe**: nu există conectare la procesatori de plăți, bănci sau trimitere de e-mail/SMS.
- **Multi-monedă și cursuri valutare**: toate sumele sunt într-o singură monedă (lei / bani).
- **OCR / scanare de bonuri sau import/export extern complex**.

---

## 6. Decizii de revizuire

1. **Dimensiunea maximă a grupului și calcul exact**: Maximum **12 membri** în grup; adăugarea celui de-al 13-lea este refuzată cu mesaj clar. Limita se verifică și la validarea datelor din `localStorage`. Calculul transferurilor rămâne **exact** (minim global), fără fallback greedy.
2. **Împărțire egală și distribuția restului**: Cheltuielile se împart egal între beneficiarii selectați; restul se distribuie câte `1` ban primilor beneficiari în **ordinea lor din lista grupului**, independent de ordinea bifării.
3. **Politica de ștergere a membrilor**: Un membru implicat într-o cheltuială (ca plătitor sau beneficiar) **nu poate fi șters**; mesajul explică faptul că trebuie eliminate mai întâi cheltuielile respective.
4. **Fără cote sau ponderi personalizate**: Împărțirea este exclusiv egală între beneficiarii selectați.
5. **Gestionarea cheltuielilor și natura transferurilor**: Cheltuielile pot fi doar adăugate și șterse, **fără editare**. Transferurile afișate sunt doar **propuneri calculate**, fără marcarea lor ca achitate și fără plăți reale.
