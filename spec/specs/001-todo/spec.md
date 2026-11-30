# Specificație: Aplicație To-do (`001-todo`)

## 1. Scop

Aplicația oferă o listă personală de sarcini (To-do) cu interfață exclusiv în limba română (cu diacritice), destinată organizării rapide a activităților zilnice direct în browser. Utilizatorul poate adăuga, edita, finaliza, filtra și șterge sarcini, cu evidențierea automată a celor depășite și sortare deterministă. Datele sunt persistate local în browser prin `localStorage`, fără server sau cont de utilizator.

---

## 2. Povești de utilizator

- **US1 – Adăugare sarcină:** Ca utilizator, vreau să adaug o sarcină cu un titlu obligatoriu (1–120 de caractere după eliminarea spațiilor de la capete), o prioritate (`mică`, `medie` sau `mare`, implicit `medie`) și un termen opțional, pentru a-mi nota rapid ce am de făcut.
- **US2 – Vizualizare listă sortată:** Ca utilizator, vreau ca lista de sarcini să fie ordonată automat — întâi sarcinile nefinalizate, apoi după termen (cele fără termen la final), la același termen prioritatea mare prima, iar la egalitate completă alfabetic după titlu (A–Z) — pentru a vedea imediat ce este urgent și neterminat.
- **US3 – Finalizare și reactivare:** Ca utilizator, vreau să marchez o sarcină ca finalizată și să pot anula marcarea, pentru a ține evidența progresului și a corecta eventualele bifări greșite.
- **US4 – Editare sarcină:** Ca utilizator, vreau să editez titlul, prioritatea și termenul unei sarcini existente, pentru a actualiza informațiile când planurile se schimbă.
- **US5 – Ștergere cu confirmare în pagină:** Ca utilizator, vreau să șterg o sarcină doar după o confirmare afișată direct în pagină, pentru a evita ștergerile accidentale.
- **US6 – Evidențiere sarcini depășite:** Ca utilizator, vreau ca sarcinile nefinalizate cu termen strict înainte de ziua de azi să fie evidențiate vizual clar, pentru a observa imediat întârzierile.
- **US7 – Filtrare sarcini:** Ca utilizator, vreau să filtrez lista după `Toate`, `Active`, `Finalizate` și `Depășite`, pentru a mă concentra pe categoria relevantă în momentul respectiv.
- **US8 – Persistență locală:** Ca utilizator, vreau ca sarcinile să rămână salvate după reîncărcarea paginii folosind `localStorage`, fără să pierd datele între sesiuni în același browser.

---

## 3. Criterii de acceptare verificabile

### Adăugare și validare
- **AC1 (Titlu obligatoriu, validat și salvat după `trim`, 1–120 de caractere):**
  - Spațiile albe de la începutul și sfârșitul titlului sunt eliminate (`trim`) înainte de validare și salvare.
  - Un titlu gol după `trim` (0 caractere) nu poate fi salvat; aplicația afișează un mesaj de eroare clar în limba română și nu adaugă sarcina.
  - Un titlu cu lungimea între 1 și 120 de caractere (inclusiv exact 120) după `trim` este acceptat și salvat în forma curățată.
  - Un titlu care depășește 120 de caractere după `trim` (de la 121 de caractere în sus) este refuzat la salvare cu un mesaj de eroare explicit în limba română; titlul introdus **nu** este trunchiat automat.
- **AC2 (Prioritate cu valoare implicită):**
  - Formularul de adăugare permite alegerea uneia dintre cele trei valori: `mică`, `medie`, `mare`.
  - La încărcarea inițială și după adăugarea cu succes a unei sarcini, prioritatea selectată implicit este `medie`.
- **AC3 (Termen opțional și validare calendaristică):**
  - O sarcină poate fi creată fără termen.
  - Când este furnizat, termenul trebuie să fie o dată calendaristică validă în format `YYYY-MM-DD`.
  - Un termen cu format invalid sau o dată calendaristică imposibilă (ex. `2026-02-30`, `2026-04-31`, `2025-02-29`) este respins la adăugare cu un mesaj de eroare clar, iar sarcina nu este salvată.

### Sortare
- **AC4 (Ordinea elementelor în listă):**
  - Orice listă afișată respectă strict ierarhia de sortare:
    1. Sarcinile **nefinalizate** apar întotdeauna înaintea celor **finalizate**.
    2. În cadrul aceleiași stări de finalizare, sarcinile cu termen sunt ordonate **crescător** după dată, iar cele **fără termen** apar la finalul grupului respectiv.
    3. Pentru sarcinile cu același termen (sau ambele fără termen, în aceeași stare de finalizare), ordinea priorităților este **`mare`**, apoi **`medie`**, apoi **`mică`**.
    4. La egalitate de stare de finalizare, termen (inclusiv ambele fără termen) și prioritate, sarcinile sunt ordonate **alfabetic după titlu, de la A la Z**.

### Finalizare și reactivare
- **AC5 (Comutare stare finalizată):**
  - Activarea controlului de finalizare marchează sarcina ca finalizată, o repoziționează conform sortării (AC4) și îi elimină evidențierea de „depășită” (dacă exista).
  - Dezactivarea controlului readuce sarcina în starea nefinalizată, o repoziționează conform sortării și re-evaluează dacă este depășită față de data locală de azi.
  - Dacă modificarea stării face ca sarcina să nu mai corespundă filtrului activ (ex. finalizarea unei sarcini când filtrul este `Active` sau `Depășite`), aceasta dispare imediat din lista filtrată curentă și devine vizibilă în filtrul corespunzător (`Finalizate`).

### Editare și ștergere (interacțiune exclusivă)
- **AC6 (Editarea titlului, priorității și termenului):**
  - Utilizatorul poate deschide editarea pentru o sarcină și poate modifica titlul, prioritatea și termenul (inclusiv adăugarea unui termen nou sau eliminarea unui termen existent).
  - Validarea la editare respectă exact aceleași reguli ca la adăugare: titlu curățat prin `trim`, între 1 și 120 de caractere (refuz cu mesaj de eroare peste 120, fără trunchiere automată – AC1) și respingerea termenelor calendaristice imposibile (AC3).
  - Există o opțiune clară de anulare a editării care păstrează datele inițiale neschimbate.
  - Poate fi deschisă o singură editare sau confirmare de ștergere la un moment dat; deschiderea editării (sau a confirmării de ștergere) pentru o altă sarcină, precum și schimbarea filtrului activ, închid acțiunea precedentă fără a salva modificările netrimise.
  - Salvarea editării actualizează imediat afișarea, sortarea, statutul de sarcină depășită, apartenența la filtrul curent (dacă nu mai corespunde filtrului, sarcina dispare imediat din lista filtrată) și datele din `localStorage`.
- **AC7 (Confirmare în pagină la ștergere):**
  - Apăsarea acțiunii de ștergere pentru o sarcină nu o elimină imediat și nu folosește dialoguri native de browser (`window.confirm` / `alert`).
  - În pagină apare o zonă de confirmare asociată sarcinii (cu butoane explicite de confirmare și anulare, ex. „Confirmă ștergerea” / „Anulează”).
  - Poate fi deschisă o singură confirmare de ștergere (sau editare) la un moment dat; deschiderea altei acțiuni de ștergere sau editare, precum și schimbarea filtrului activ, o închid pe precedenta fără a salva modificări netrimise.
  - Alegerea anulării închide confirmarea și lasă sarcina intactă; confirmarea elimină definitiv sarcina din listă și din `localStorage`.

### Sarcini depășite și filtrare
- **AC8 (Regula de evidențiere a sarcinilor depășite și actualizarea datei locale):**
  - O sarcină este considerată **depășită** dacă și numai dacă este **nefinalizată** și are un termen definit strict anterior datei locale de azi (`termen < azi`).
  - Sarcinile depășite primesc un indicator vizual distinct și accesibil (ex. etichetă/badge „Depășită” și diferențiere vizuală clară, nu doar prin culoare).
  - Sarcinile finalizate (chiar dacă au termen în trecut), sarcinile fără termen și sarcinile cu termen egal cu azi sau în viitor NU sunt marcate ca depășite.
  - Data locală de azi și starea sarcinilor depășite se actualizează automat la schimbarea zilei (trecerea peste ora `00:00`), fără reîncărcarea paginii, și se reverifică atunci când utilizatorul revine în filă (ex. la recăpătarea vizibilității/focusului).
- **AC9 (Filtre):**
  - Sunt disponibile exact cele patru filtre: `Toate`, `Active`, `Finalizate`, `Depășite`.
  - `Toate` afișează toate sarcinile salvate.
  - `Active` afișează doar sarcinile nefinalizate (indiferent dacă au termen sau nu, inclusiv pe cele depășite).
  - `Finalizate` afișează doar sarcinile marcate ca finalizate.
  - `Depășite` afișează doar sarcinile care îndeplinesc condiția de la AC8 (nefinalizate cu termen strict înainte de azi).
  - Lista filtrată își păstrează sortarea definită la AC4 și se actualizează imediat ori de câte ori o sarcină își schimbă statutul astfel încât nu mai corespunde filtrului curent (sau începe să îi corespundă, inclusiv la schimbarea zilei).
  - Când nu există sarcini care să corespundă filtrului curent (sau lista este goală), este afișat un mesaj informativ clar în limba română.

### Persistență, hidratare și limbă
- **AC10 (Persistență în `localStorage` și randare sigură):**
  - Orice adăugare, editare, finalizare/reactivare sau ștergere confirmată actualizează starea salvată în `localStorage`.
  - După reîncărcarea paginii, sarcinile salvate sunt restaurate cu titlul, prioritatea, termenul și starea de finalizare intacte.
  - La date parțial corupte în `localStorage`, elementele valide sunt păstrate și restaurate, iar doar elementele corupte/invalide sunt ignorate.
  - Citirea din `localStorage` și determinarea datei locale de azi au loc exclusiv în browser, după montare, fără erori sau avertismente de hidratare SSR/CSR.
- **AC11 (Limba interfeței):**
  - Toate etichetele, butoanele, filtrele, prioritățile, mesajele de stare goală, mesajele de eroare și confirmările sunt redactate în limba română corectă, cu diacritice (`ă`, `â`, `î`, `ș`, `ț`).

---

## 4. Cazuri limită

1. **Titlu de exact 120 de caractere vs. 121 de caractere (după `trim`):**
   - Un titlu care, după eliminarea spațiilor de la început și sfârșit (`trim`), are **exact 120 de caractere** este acceptat și salvat ca atare (inclusiv dacă avea spații suplimentare la capete înainte de `trim`, ex. 120 de caractere utile + spații la capete devine 120 de caractere).
   - Un titlu care, după `trim`, are **121 de caractere** (sau mai mult) este respins la salvare cu un mesaj de eroare explicit, fără a fi trunchiat automat la 120 de caractere. Regula se aplică identic atât la adăugare, cât și la editare.
2. **Termen calendaristic imposibil la adăugare și editare:**
   - Introducerea unei date inexistente în calendar (ex. `2026-02-30`, `2026-04-31`, `2025-02-29` în an nebisect, lună `13` sau zi `00`) este respinsă cu mesaj de eroare atât la adăugarea unei sarcini noi, cât și la editarea unei sarcini existente, împiedicând salvarea datelor invalide.
3. **Termenul de azi:**
   - O sarcină nefinalizată cu termenul egal cu data calendaristică locală curentă este **activă la zi**, NU depășită (`termen < azi` este fals).
   - În filtrul `Depășite`, această sarcină NU trebuie să apară; ea apare în `Toate` și `Active`.
4. **Ora `00:00`, fusul orar local și trecerea peste miezul nopții cu pagina deschisă:**
   - Data de azi se determină după calendarul local al browserului (an, lună, zi locală) și NU prin `toISOString()`, deoarece conversia la UTC poate produce ziua precedentă sau următoare în jurul orei `00:00` (ex. în fusul orar `Europe/Bucharest`, UTC+2/UTC+3, între `00:00` și `01:59`/`02:59` ora locală).
   - Compararea termenelor se face exclusiv pe șiruri/componente calendaristice `YYYY-MM-DD`, fără ore și fără deplasări de fus orar: la `00:00` local al zilei termenului, sarcina încă NU este depășită; la `00:00` local al zilei următoare, devine depășită dacă rămâne nefinalizată.
   - Dacă pagina rămâne deschisă peste miezul nopții (`00:00`), aplicația actualizează automat data locală la schimbarea zilei (fără reîncărcarea paginii) și reverifică data atunci când utilizatorul revine în filă (de ex. după ce laptopul iese din sleep sau fila redevine activă), actualizând imediat evidențierea de sarcini depășite și conținutul filtrului `Depășite`.
5. **Date invalide sau parțial corupte în `localStorage`:**
   - Dacă cheia din `localStorage` conține text care nu este JSON valid (ex. `"{corupt"`) sau un tip neașteptat (ex. `null`, număr, obiect în loc de listă), aplicația nu aruncă excepții neprinse, revine în siguranță la o listă goală și rămâne utilizabilă.
   - Dacă lista JSON salvată conține un amestec de sarcini valide și elemente corupte/invalide (ex. lipsește `id` ori `titlu`, `titlu` gol după `trim` ori `>120` caractere, `prioritate` invalidă în afara valorilor pentru `mică`/`medie`/`mare`, `termen` neparsabil sau dată calendaristică imposibilă precum `2026-02-30`, `finalizata` non-boolean), aplicația **păstrează elementele valide** și le ignoră doar pe cele corupte, fără a bloca randarea.
6. **Titlu cu HTML / cod potențial periculos:**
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

## 6. Decizii de revizuire

1. **Departajarea la egalitate completă în sortare:** La aceeași stare de finalizare, același termen (inclusiv ambele fără termen) și aceeași prioritate, sarcinile se ordonează alfabetic după titlu, de la A la Z.
2. **Validarea limitei de 120 de caractere și spațiile la capete:** Spațiile de la capete se elimină (`trim`), apoi se acceptă 1–120 de caractere (atât la adăugare, cât și la editare). Peste 120 de caractere, se afișează o eroare la salvare și sarcina nu este salvată, fără trunchiere automată a titlului.
3. **Recuperarea parțială a datelor invalide din `localStorage`:** Se păstrează sarcinile valide și se ignoră doar elementele corupte.
4. **Interacțiunea simultană și comportamentul la filtrare:** O singură editare sau confirmare de ștergere poate fi deschisă la un moment dat; deschiderea alteia sau schimbarea filtrului activ o închide pe precedenta, fără să salveze modificările netrimise. Când o sarcină nu mai corespunde filtrului activ (ex. la finalizarea unei sarcini în filtrul `Active`), aceasta dispare imediat din lista filtrată curentă și apare în filtrul corespunzător (`Finalizate`).
5. **Trecerea peste ora `00:00` cu pagina deschisă:** Data locală și starea sarcinilor depășite se actualizează automat la schimbarea zilei, fără reîncărcarea paginii, și se reverifică atunci când utilizatorul revine în filă.
