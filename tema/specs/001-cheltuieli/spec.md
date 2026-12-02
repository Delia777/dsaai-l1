# Specificație 001: Împărțirea cheltuielilor între colegi

## 1. Scop

Aplicația permite unui grup de colegi să înregistreze cheltuielile comune (cine a plătit, cât a plătit și pentru cine) și să afle în mod exact:
1. **Soldul fiecărui membru** al grupului (cât are de primit sau de dat).
2. **Lista minimă globală de transferuri** prin care toate datoriile din grup se sting complet.

Obiectivul principal este corectitudinea contabilă și matematică:
- Toate sumele se reprezintă intern exclusiv prin **numere întregi de bani** (`1 leu = 100 bani`), fără calcule monetare în virgulă mobilă.
- Împărțirea fiecărei cheltuieli între beneficiari trebuie să conserve **exact** suma totală a cheltuielii (inclusiv resturile în bani).
- Suma soldurilor tuturor membrilor este întotdeauna **exact `0` bani**.
- Aplicarea listei de transferuri calculate aduce soldul fiecărui membru la **exact `0` bani**, cu **numărul minim global de transferuri**.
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

**Limite de complexitate:**
- Dacă există $N$ persoane cu sold nenul și acestea pot fi partiționate în maximum $K$ submulțimi disjuncte nevide cu suma soldurilor `0`, numărul minim global de transferuri este $N - K$.
- Determinarea partiționării maxime (problema minimizării globale a tranzacțiilor) este o problemă **NP-tare** (înrudită cu *Subset Sum* / *Partition*).
- Algoritmii exacți (programare dinamică pe măști de biți sau backtracking cu tăiere pe submulțimi cu sumă nulă) au complexitate exponențială în $N$ (de ordinul $O(3^N)$ sau $O(N \cdot 2^N)$ în cel mai rău caz). Pentru grupuri mici, calculul este practic instantaneu în browser; pe măsură ce $N$ crește, timpul de execuție crește exponențial și poate bloca interfața.
- Din acest motiv, **dimensiunea maximă a grupului** (și eventuala politică la depășirea ei) trebuie stabilită explicit în secțiunea [Întrebări deschise](#6-întrebări-deschise).

---

## 2. Povești de utilizator

### US1 – Gestionarea membrilor grupului
**Ca** membru al unui grup de colegi,  
**vreau** să pot adăuga și gestiona persoanele din grup,  
**astfel încât** fiecare cheltuială să poată fi atribuită unui plătitor și unor beneficiari reali.

- Utilizatorul poate adăuga un membru introducând un nume valid (nevid după eliminarea spațiilor de la capete).
- Lista membrilor este vizibilă în permanență.
- Membrii fără cheltuieli asociate pot fi eliminați din grup; eliminarea membrilor implicați în cheltuieli urmează politica stabilită (vezi secțiunea de întrebări deschise).

### US2 – Adăugarea și gestionarea cheltuielilor comune
**Ca** membru care a făcut o plată pentru grup (sau pentru o parte din grup),  
**vreau** să înregistrez suma plătită, cine a plătit și pentru cine a fost făcută cheltuiala,  
**astfel încât** fiecare participant să suporte doar partea sa din cheltuială.

- Utilizatorul introduce o descriere (sau titlu), suma în lei (cu până la 2 zecimale, convertită în bani întregi), selectează plătitorul din lista de membri și selectează unul sau mai mulți beneficiari.
- Este permis ca plătitorul să fie inclus printre beneficiari sau să fie exclus (caz în care plătește integral pentru ceilalți).
- Este permis ca o persoană din grup să nu participe deloc la o anumită cheltuială (nu este bifată ca beneficiar).
- Utilizatorul poate șterge o cheltuială existentă, iar soldurile și transferurile se recalculează automat.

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

- Aplicația afișează lista de transferuri sub forma: `[Debitor] → [Creditor]: [Sumă] lei`.
- Dacă toate soldurile sunt `0`, se afișează un mesaj clar că nu sunt necesare transferuri.
- Lista de transferuri garantează stingerea completă a tuturor soldurilor până la `0` bani, cu numărul minim global de transferuri.

### US5 – Persistența locală și protejarea datelor salvate
**Ca** utilizator al aplicației în browser,  
**vreau** ca membrii și cheltuielile introduse să rămână salvate local între reîncărcările paginii și să nu se piardă sau să blocheze aplicația dacă datele salvate sunt corupte,  
**astfel încât** să pot continua decontarea fără reintroducerea datelor.

- La deschiderea aplicației în browser, datele sunt citite din `localStorage` după montare și validate complet înainte de utilizare.
- Starea curentă din memorie nu suprascrie datele din `localStorage` înainte ca încărcarea inițială să se fi încheiat.
- Dacă datele din `localStorage` sunt corupte sau invalide, aplicația pornește într-o stare sigură (grup gol), informează utilizatorul în română și nu se blochează.
- Utilizatorul are posibilitatea explicită de a reseta datele salvate (de ex. „Resetează grupul”).

---

## 3. Criterii de acceptare verificabile

### AC1 – Validarea membrilor grupului
- Adăugarea unui membru cu nume gol sau format doar din spații este respinsă cu mesaj de eroare în română.
- Adăugarea unui nume duplicat (comparat fără diferențiere de spații marginale / majuscule, conform normalizării definite) este respinsă cu mesaj clar.
- Un membru valid adăugat apare imediat în lista de membri, în selectorul de plătitor și în lista de beneficiari ai cheltuielilor noi.

### AC2 – Validarea cheltuielilor și reprezentarea în bani întregi
- O cheltuială nu poate fi salvată dacă:
  - suma este `<= 0` bani, invalidă sau are mai mult de 2 zecimale;
  - plătitorul nu există în grupul curent;
  - lista de beneficiari este vidă sau conține ID-uri inexistente în grup.
- Orice sumă introdusă (de ex. `19,99 lei`, `0,01 lei`, `0,10 + 0,20 lei`) este convertită și stocată exact ca număr întreg de bani (`1999`, `1`, `30`), fără abateri de tip virgulă mobilă.

### AC3 – Conservarea exactă a sumei la împărțire
- Pentru orice cheltuială validă cu suma $S > 0$ bani și $k \ge 1$ beneficiari, funcția de împărțire produce $k$ cote întregi $c_1, \dots, c_k \ge 0$ astfel încât:
  $$\sum_{i=1}^{k} c_i = S$$
- Diferența dintre oricare două cote ale aceleiași cheltuieli este de cel mult `1` ban (`|c_i - c_j| <= 1`).
- Verificare obligatorie pentru `0,01 lei` (`1` ban) împărțit la 2 sau 3 persoane și pentru `10,00 lei` (`1000` bani) împărțit la 3 persoane (`334, 333, 333` bani).

### AC4 – Excluderea persoanelor care nu participă la o cheltuială
- Dacă grupul are $M$ membri, iar o cheltuială are selectați $k < M$ beneficiari, fiecare dintre cei $M - k$ membri neselectați primește cota exactă `0` bani pentru acea cheltuială.
- Dacă un membru nu este selectat la nicio cheltuială și nu a plătit nicio cheltuială, soldul lui rămâne `0` bani.

### AC5 – Invariantul soldurilor (suma zero)
- Pentru fiecare membru $p$, soldul net este exact:
  $$\text{sold}(p) = \text{totalPlătit}(p) - \text{totalDatorat}(p)$$
  exprimat ca număr întreg de bani.
- Pentru orice listă de membri și orice listă de cheltuieli valide (inclusiv cheltuieli cu resturi nedivizibile sau neparticipanți), suma soldurilor tuturor membrilor este exact `0`:
  $$\sum_{p} \text{sold}(p) = 0$$

### AC6 – Stingerea completă a datoriilor prin transferuri
- Pentru orice listă validă de solduri a căror sumă este `0`, lista de transferuri generată satisface:
  - Fiecare transfer are `from !== to`, `from` cu sold inițial `< 0`, `to` cu sold inițial `> 0` și `amount > 0` (număr întreg de bani).
  - După aplicarea tuturor transferurilor (`sold[from] += amount`, `sold[to] -= amount`), soldul fiecărui membru devine exact `0` bani.

### AC7 – Minimalitatea globală a numărului de transferuri
- Pentru orice set de solduri din limita suportată a grupului, numărul de transferuri returnat este egal cu **minimul global** (nu doar o soluție greedy).
- Test de verificare obligatoriu: pentru soldurile `[+1000, +700, -700, -600, -400]` bani, algoritmul returnează **3 transferuri** (nu 4, cât ar returna varianta greedy).
- Test de verificare suplimentar: pentru orice $N$ participanți cu sold nenul, numărul de transferuri nu depășește $N - 1$, iar dacă există $K$ componente independente cu sumă `0`, numărul de transferuri este $N - K$.

### AC8 – Comportamentul pentru sold zero
- Dacă grupul nu are cheltuieli sau dacă toate soldurile sunt `0` bani, lista de transferuri este vidă (`[]`), iar interfața afișează o stare clară de echilibru (ex. „Toate datoriile sunt stinse”).
- Dacă doar unii membri au sold `0` bani în timp ce alții au solduri nenule, niciun membru cu sold `0` nu apare ca expeditor sau destinatar în lista de transferuri.

### AC9 – Persistența locală și ordinea sigură la montare
- Adăugarea/ștergerea unui membru sau a unei cheltuieli persistă starea în `localStorage` după încărcarea inițială.
- La reîncărcarea paginii, `localStorage` nu este suprascris de starea inițială goală din memorie înainte de citirea datelor salvate; datele salvate anterior sunt restaurate fidel (inclusiv sumele întregi în bani, membrii și cheltuielile).
- În mediul server (SSR / Node), unde `localStorage` nu este disponibil, logica nu aruncă excepții.

### AC10 – Validarea datelor corupte din `localStorage`
- Dacă valoarea din `localStorage` conține JSON invalid, tipuri greșite, lipsa câmpurilor obligatorii, sume neîntregi sau `<= 0`, membri lipsă pentru `payerId` / `participantIds` sau versiune incompatibilă:
  - datele corupte sunt respinse fără excepții neprinse;
  - aplicația revine la o stare inițială validă (fără date corupte în memorie);
  - utilizatorul primește un mesaj informativ în limba română (de ex. că datele salvate nu au putut fi încărcate și s-a pornit cu o listă goală).

### AC11 – Imutabilitatea funcțiilor pure și interfața în română
- Funcțiile de calcul și validare din logica de domeniu nu modifică obiectele sau listele primite ca argumente.
- Toate etichetele, mesajele de eroare, stările goale și confirmările sunt redactate în limba română, cu diacritice corecte, fără utilizarea `dangerouslySetInnerHTML`.

---

## 4. Cazuri limită

1. **Suma de `0,01 lei` (1 ban)**:
   - O cheltuială de `0,01 lei` împărțită la 2 sau mai mulți participanți: un singur participant primește cota de `1` ban, iar ceilalți primesc `0` bani. Suma cotelor rămâne `1` ban, iar soldurile continuă să însumeze `0`.
2. **Împărțiri care nu se divid exact**:
   - Exemple: `10,00 lei` (`1000` bani) la 3 persoane → `334`, `333`, `333` bani; `1,00 leu` (`100` bani) la 6 persoane → `17, 17, 17, 17, 16, 16` bani. Restul de $r = S \bmod k$ bani se distribuie câte `1` ban primilor $r$ beneficiari conform unei ordini deterministe.
3. **O persoană care nu participă la o cheltuială**:
   - Un membru al grupului care nu este bifat ca beneficiar la o cheltuială are cotă `0` bani la acea cheltuială.
   - Un membru care nu este niciodată plătitor și nici beneficiar are sold `0` și nu intră în transferuri.
4. **Sold zero (total sau parțial)**:
   - Grup fără cheltuieli → toate soldurile `0`, 0 transferuri.
   - Cheltuieli care se anulează reciproc (ex. A plătește `20,00 lei` pentru A și B, apoi B plătește `20,00 lei` pentru A și B) → toate soldurile `0`, 0 transferuri.
   - Un membru cu sold `0` într-un grup în care ceilalți au solduri nenule → membrul cu sold `0` este exclus din transferuri.
5. **Plătitorul nu este beneficiar**:
   - Exemplu: A plătește `60,00 lei` doar pentru B și C (`A` nu este bifat ca beneficiar). Rezultat: `A: +60,00 lei`, `B: -30,00 lei`, `C: -30,00 lei`.
6. **Cheltuială cu un singur beneficiar — chiar plătitorul**:
   - A plătește `25,00 lei` doar pentru A. Soldul lui A se modifică cu `+2500 - 2500 = 0` bani; lista de transferuri rămâne neschimbată.
7. **Grup cu 0 sau 1 membru**:
   - Cu 0 membri nu se pot adăuga cheltuieli.
   - Cu 1 membru, eventuala cheltuială poate fi doar pentru el însuși (sold `0`, 0 transferuri) — sau formularul poate ghida utilizatorul să adauge cel puțin 2 membri pentru împărțire.
8. **Sume foarte mari sau formatări la limită**:
   - Sume cu zecimale de tip `0.1`, `0.2`, `19.99`, `100000.99`, sau introducerea cu virgulă (`,`) vs. punct (`.`) în formular; parsarea trebuie să evite imprecizia `Number("19.99") * 100 = 1998.9999999999998`.
9. **Date corupte sau incompatibile în `localStorage`**:
   - JSON trunchiat, structură alterată manual, versiune de schemă necunoscută, sume negative/zecimale în storage, cheltuieli cu `participantIds` vid sau referințe către membri șterși.
10. **Depășirea pragului de complexitate pentru calculul minimului global**:
    - Grup cu mulți membri cu sold nenul (de ex. peste pragul maxim ales) unde căutarea exactă a minimului global ar depăși un timp rezonabil de răspuns în browser.

---

## 5. Ce nu intră în proiect

- **Bugete lunare, venituri și planificare financiară**: nu există categorii de buget, limite lunare, venituri personale sau statistici pe termen lung.
- **Autentificare și management de conturi**: nu există login, înregistrare, parole, sesiuni de utilizator sau roluri/permisiuni.
- **Servicii externe și backend**: nu există server dedicat, API extern, bază de date la distanță, sincronizare între dispozitive sau partajare prin link cu stocare în cloud.
- **Plăți reale și integrări bancare**: aplicația nu inițiază transferuri bancare, nu se conectează la procesatori de plăți și nu trimite notificări prin e-mail/SMS.
- **Multi-monedă și cursuri valutare**: toate sumele sunt într-o singură monedă (lei / bani).
- **OCR / scanare de bonuri sau import/export extern complex**.

---

## 6. Întrebări deschise

1. **Dimensiunea maximă a grupului și strategia pentru complexitate**:
   - Care este limita maximă de membri (sau de participanți cu sold nenul) acceptată în aplicație pentru a garanta calculul **minimului global** fără blocarea browserului (de ex. limită hard de 12–15 membri, sau un prag peste care se afișează avertisment / se aplică o limită explicită)?
2. **Ordinea deterministă pentru distribuirea restului în bani**:
   - Când o sumă nu se divide exact la numărul de beneficiari (ex. `0,01 lei` la 3 persoane), cine primește banul suplimentar? (Ex.: în ordinea în care apar membrii în grupul curent, în ordinea selecției, sau după ID sortat?)
3. **Politica de ștergere a unui membru implicat în cheltuieli**:
   - Dacă un membru apare ca plătitor sau beneficiar într-o cheltuială existentă, aplicația blochează ștergerea lui până la modificarea/ștergerea cheltuielilor respective, sau permite ștergerea cu recalcularea/eliminarea cheltuielilor afectate după confirmare?
4. **Împărțire exclusiv egală sau și sume/ponderi personalizate**:
   - În această versiune, cheltuielile se împart exclusiv în părți egale între beneficiarii selectați (cu ajustarea de rest la nivel de ban), sau este necesară și introducerea unor cote/sume diferite per beneficiar?
5. **Editarea cheltuielilor și marcarea transferurilor ca efectuate**:
   - Este suficientă adăugarea și ștergerea cheltuielilor, sau utilizatorul trebuie să poată și edita o cheltuială existentă? De asemenea, lista de transferuri este doar un calcul curent al datoriilor sau trebuie să existe o acțiune de „Marchează transferul ca achitat” (care să înregistreze automat o plată de decontare)?
