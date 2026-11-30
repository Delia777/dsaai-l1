# Specificație: Aplicație To-do (`001-todo`)

## 1. Scop

Aplicația oferă o listă personală de sarcini (To-do) cu interfață exclusiv în limba română (cu diacritice), destinată organizării rapide a activităților zilnice direct în browser. Utilizatorul poate adăuga, edita, finaliza, filtra și șterge sarcini, cu evidențierea automată a celor depășite și sortare deterministă. Datele sunt persistate local în browser prin `localStorage`, fără server sau cont de utilizator.

---

## 2. Povești de utilizator

- **US1 – Adăugare sarcină:** Ca utilizator, vreau să adaug o sarcină cu un titlu obligatoriu (maximum 120 de caractere), o prioritate (`mică`, `medie` sau `mare`, implicit `medie`) și un termen opțional, pentru a-mi nota rapid ce am de făcut.
- **US2 – Vizualizare listă sortată:** Ca utilizator, vreau ca lista de sarcini să fie ordonată automat — întâi sarcinile nefinalizate, apoi după termen (cele fără termen la final), iar la același termen prioritatea mare prima — pentru a vedea imediat ce este urgent și neterminat.
- **US3 – Finalizare și reactivare:** Ca utilizator, vreau să marchez o sarcină ca finalizată și să pot anula marcarea, pentru a ține evidența progresului și a corecta eventualele bifări greșite.
- **US4 – Editare sarcină:** Ca utilizator, vreau să editez titlul, prioritatea și termenul unei sarcini existente, pentru a actualiza informațiile când planurile se schimbă.
- **US5 – Ștergere cu confirmare în pagină:** Ca utilizator, vreau să șterg o sarcină doar după o confirmare afișată direct în pagină, pentru a evita ștergerile accidentale.
- **US6 – Evidențiere sarcini depășite:** Ca utilizator, vreau ca sarcinile nefinalizate cu termen strict înainte de ziua de azi să fie evidențiate vizual clar, pentru a observa imediat întârzierile.
- **US7 – Filtrare sarcini:** Ca utilizator, vreau să filtrez lista după `Toate`, `Active`, `Finalizate` și `Depășite`, pentru a mă concentra pe categoria relevantă în momentul respectiv.
- **US8 – Persistență locală:** Ca utilizator, vreau ca sarcinile să rămână salvate după reîncărcarea paginii folosind `localStorage`, fără să pierd datele între sesiuni în același browser.

---

## 3. Criterii de acceptare verificabile

### Adăugare și validare
- **AC1 (Titlu obligatoriu, max. 120 de caractere):**
  - Un titlu gol sau format doar din spații albe nu poate fi salvat; aplicația afișează un mesaj de validare clar în limba română și nu adaugă sarcina.
  - Un titlu cu lungimea între 1 și 120 de caractere (după eliminarea spațiilor de la capete, conform deciziei de validare) este acceptat.
  - Un titlu de peste 120 de caractere este respins sau împiedicat la salvare cu mesaj explicit privind limita de 120 de caractere.
- **AC2 (Prioritate cu valoare implicită):**
  - Formularul de adăugare permite alegerea uneia dintre cele trei valori: `mică`, `medie`, `mare`.
  - La încărcarea inițială și după adăugarea cu succes a unei sarcini, prioritatea selectată implicit este `medie`.
- **AC3 (Termen opțional):**
  - O sarcină poate fi creată fără termen.
  - Când este furnizat, termenul reprezintă o dată calendaristică (`YYYY-MM-DD`).

### Sortare
- **AC4 (Ordinea elementelor în listă):**
  - Orice listă afișată respectă strict ierarhia de sortare:
    1. Sarcinile **nefinalizate** apar întotdeauna înaintea celor **finalizate**.
    2. În cadrul aceleiași stări de finalizare, sarcinile cu termen sunt ordonate **crescător** după dată, iar cele **fără termen** apar la finalul grupului respectiv.
    3. Pentru sarcinile cu același termen (sau ambele fără termen, în aceeași stare de finalizare), ordinea priorităților este **`mare`**, apoi **`medie`**, apoi **`mică`**.

### Finalizare și reactivare
- **AC5 (Comutare stare finalizată):**
  - Activarea controlului de finalizare marchează sarcina ca finalizată, o repoziționează conform sortării (AC4) și îi elimină evidențierea de „depășită” (dacă exista).
  - Dezactivarea controlului readuce sarcina în starea nefinalizată, o repoziționează conform sortării și re-evaluează dacă este depășită față de data locală de azi.

### Editare
- **AC6 (Editarea titlului, priorității și termenului):**
  - Utilizatorul poate deschide editarea pentru o sarcină și poate modifica titlul, prioritatea și termenul (inclusiv adăugarea unui termen nou sau eliminarea unui termen existent).
  - Validarea titlului la editare respectă aceleași reguli ca la adăugare (AC1: obligatoriu, max. 120 de caractere).
  - Există o opțiune clară de anulare a editării care păstrează datele inițiale neschimbate.
  - Salvarea editării actualizează imediat afișarea, sortarea, statutul de sarcină depășită și datele din `localStorage`.

### Ștergere
- **AC7 (Confirmare în pagină la ștergere):**
  - Apăsarea acțiunii de ștergere pentru o sarcină nu o elimină imediat și nu folosește dialoguri native de browser (`window.confirm` / `alert`).
  - În pagină apare o zonă de confirmare asociată acțiunii (cu butoane explicite de confirmare și anulare, ex. „Confirmă ștergerea” / „Anulează”).
  - Alegerea anulării închide confirmarea și lasă sarcina intactă; confirmarea elimină definitiv sarcina din listă și din `localStorage`.

### Sarcini depășite și filtrare
- **AC8 (Regula de evidențiere a sarcinilor depășite):**
  - O sarcină este considerată **depășită** dacă și numai dacă este **nefinalizată** și are un termen definit strict anterior datei locale de azi (`termen < azi`).
  - Sarcinile depășite primesc un indicator vizual distinct și accesibil (ex. etichetă/badge „Depășită” și diferențiere vizuală clară, nu doar prin culoare).
  - Sarcinile finalizate (chiar dacă au termen în trecut), sarcinile fără termen și sarcinile cu termen egal cu azi sau în viitor NU sunt marcate ca depășite.
- **AC9 (Filtre):**
  - Sunt disponibile exact cele patru filtre: `Toate`, `Active`, `Finalizate`, `Depășite`.
  - `Toate` afișează toate sarcinile salvate.
  - `Active` afișează doar sarcinile nefinalizate (indiferent dacă au termen sau nu, inclusiv pe cele depășite).
  - `Finalizate` afișează doar sarcinile marcate ca finalizate.
  - `Depășite` afișează doar sarcinile care îndeplinesc condiția de la AC8 (nefinalizate cu termen strict înainte de azi).
  - Lista filtrată își păstrează sortarea definită la AC4. Când nu există sarcini care să corespundă filtrului curent (sau lista este goală), este afișat un mesaj informativ clar în limba română.

### Persistență, hidratare și limbă
- **AC10 (Persistență în `localStorage` și randare sigură):**
  - Orice adăugare, editare, finalizare/reactivare sau ștergere confirmată actualizează starea salvată în `localStorage`.
  - După reîncărcarea paginii, sarcinile salvate sunt restaurate cu titlul, prioritatea, termenul și starea de finalizare intacte.
  - Citirea din `localStorage` și determinarea datei locale de azi au loc exclusiv în browser, după montare, fără erori sau avertismente de hidratare SSR/CSR.
- **AC11 (Limba interfeței):**
  - Toate etichetele, butoanele, filtrele, prioritățile, mesajele de stare goală, mesajele de eroare și confirmările sunt redactate în limba română corectă, cu diacritice (`ă`, `â`, `î`, `ș`, `ț`).

---

## 4. Cazuri limită

1. **Termenul de azi:**
   - O sarcină nefinalizată cu termenul egal cu data calendaristică locală curentă este **activă la zi**, NU depășită (`termen < azi` este fals).
   - În filtrul `Depășite`, această sarcină NU trebuie să apară; ea apare în `Toate` și `Active`.
2. **Ora `00:00` și fusul orar local:**
   - Data de azi se determină după calendarul local al browserului (an, lună, zi locală) și NU prin `toISOString()`, deoarece conversia la UTC poate produce ziua precedentă sau următoare în jurul orei `00:00` (ex. în fusul orar `Europe/Bucharest`, UTC+2/UTC+3, între `00:00` și `01:59`/`02:59` ora locală).
   - Compararea termenelor se face exclusiv pe șiruri/componente calendaristice `YYYY-MM-DD`, fără ore și fără deplasări de fus orar: la `00:00` local al zilei termenului, sarcina încă NU este depășită; la `00:00` local al zilei următoare, devine depășită dacă rămâne nefinalizată.
3. **Date invalide în `localStorage`:**
   - Dacă cheia din `localStorage` conține text care nu este JSON valid (ex. `"{corupt"`), un tip neașteptat (ex. `null`, număr, obiect în loc de listă) sau elemente cu structură invalidă (ex. lipsește `id` ori `titlu`, `titlu` gol/non-string/`>120` caractere, `prioritate` invalidă în afara valorilor acceptate pentru `mică`/`medie`/`mare`, `termen` neparsabil sau dată calendaristică imposibilă precum `2026-02-30`, `finalizata` non-boolean), aplicația nu trebuie să arunce excepții neprinse și nu trebuie să blocheze randarea.
   - Datele invalide sunt respinse/filtrate în siguranță la interpretare, iar aplicația rămâne utilizabilă (permițând adăugarea de sarcini noi).
4. **Titlu cu HTML / cod potențial periculos:**
   - Introducerea unor titluri precum `<script>alert('xss')</script>`, `<img src=x onerror=alert(1)>` sau `<b>Urgent</b>` trebuie tratată strict ca text simplu.
   - Marcajul HTML nu este interpretat sau executat (nu se folosește `dangerouslySetInnerHTML`); textul este afișat literal în pagină și păstrat ca atare în `localStorage`.

---

## 5. Ce NU intră în proiect

- Conturi de utilizator, autentificare, sincronizare între dispozitive, backend sau bază de date pe server.
- Colaborare între utilizatori, partajare de liste, comentarii sau notificări (push, e-mail, browser notifications).
- Sub-sarcini, descrieri suplimentare, etichete/categorii, atașamente, sarcini recurente sau selecția orei pentru termen (doar data calendaristică).
- Reordonare manuală (drag-and-drop sau butoane sus/jos); ordinea este controlată exclusiv de regula de sortare.
- Căutare după text, import/export de fișiere, istoric de modificări sau „Anulează” global după confirmarea ștergerii.
- Adăugarea de dependențe externe neaprobate.

---

## 6. Întrebări deschise

1. **Departajarea la egalitate completă în sortare:** Dacă două sarcini au aceeași stare de finalizare, același termen (sau ambele nu au termen) și aceeași prioritate, în ce ordine ar trebui afișate (ex. cele create mai recent primele, ordinea în care au fost create sau ordonate alfabetic după titlu)?
La aceeași stare, același termen și aceeași prioritate, sarcinile se ordonează alfabetic după titlu, de la A la Z.
2. **Validarea limitei de 120 de caractere și spațiile la capete:** Limita de 120 de caractere se aplică după eliminarea spațiilor albe de la început și sfârșit (`trim`) sau pe șirul brut introdus? De asemenea, preferați blocarea introducerii la 120 de caractere în câmp (cu contor vizual) sau afișarea unui mesaj de eroare la trimiterea formularului (sau ambele)?
Eliminăm spațiile de la capete, apoi acceptăm 1–120 de caractere. Peste 120, afișăm o eroare la salvare și nu salvăm sarcina.
3. **Recuperarea parțială a datelor invalide din `localStorage`:** Dacă în `localStorage` există un tablou JSON în care unele sarcini sunt valide și un element este corupt, păstrăm sarcinile valide și îl ignorăm doar pe cel corupt, sau resetăm întreaga listă?
Păstrăm sarcinile valide și ignorăm doar elementele corupte.
4. **Interacțiunea simultană (editare și ștergere) și comportamentul la schimbarea filtrului:** Putem edita sau afișa confirmarea de ștergere doar pentru o singură sarcină la un moment dat (deschiderea alteia o închide pe precedenta)? Dacă o sarcină este editată/finalizată și nu mai corespunde filtrului curent (ex. devine finalizată în timp ce filtrul este `Active`), este suficient să dispară imediat din lista filtrată curentă?
O singură editare sau confirmare de ștergere deschisă la un moment dat. Deschiderea alteia o închide pe precedenta, fără să salveze modificările netrimise.
Dacă finalizezi o sarcină în filtrul Active, aceasta dispare imediat de acolo și apare la Finalizate.
5. **Trecerea peste ora `00:00` cu pagina deschisă:** Este suficient ca data de azi să fie recalculată la montarea paginii și la revenirea în fereastră (`focus`/`visibilitychange`), sau este necesar și un timer activ pentru actualizare automată exact la `00:00` dacă fila rămâne deschisă peste noapte?
 Actualizează automat data locală și starea sarcinilor depășite
la schimbarea zilei, fără reîncărcarea paginii. Reverifică data
și când utilizatorul revine în filă.

Data locală și starea sarcinilor depășite se actualizează automat
la schimbarea zilei, fără reîncărcarea paginii, și se reverifică
atunci când utilizatorul revine în filă.
