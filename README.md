# L1 – Vibe coding vs. spec-driven · Delia Kulcsar

- Agent folosit: Antigravity CLI
- Model: Gemini 4 Hydrogen · high
- Perioada: 30.11.2026–02.12.2026; tema la alegere este încă în lucru
- Repository: https://github.com/Delia777/dsaai-l1
- Tehnologii: Next.js, React, TypeScript, CSS Modules, Vitest și localStorage

## Scopul laboratorului

Am construit aceeași aplicație To-do folosind două metode:
vibe coding și dezvoltare bazată pe specificație.

Am comparat rezultatele prin aceleași 12 verificări, urmărind
funcționalitatea, timpul de lucru, testarea și modul de organizare
a codului și a procesului de dezvoltare.

## Structura proiectului

- `vibe/` – varianta A, realizată pornind de la un singur prompt.
- `spec/` – varianta B, realizată cu reguli, specificație, plan,
  task-uri, teste și commit-uri mici.
- `tema/` – tema la alegere; urmează să fie realizată.
- `README.md` – prompturi, timpi, comparație, jurnal și concluzii.

## Varianta A – vibe

### Promptul inițial

> Fă-mi o aplicație To-do în acest proiect Next.js, cu priorități (mică, medie, mare)
> și termene. Sarcinile se pot adăuga, edita, marca drept finalizate și șterge, cu
> confirmare. Sortează-le după termen și prioritate, evidențiază sarcinile depășite și
> adaugă un filtru: toate, active, finalizate, depășite. Datele trebuie să rămână
> după reîncărcarea paginii.

### Modul de lucru

- Am trimis promptul inițial agentului.
- Nu am citit și nu am modificat manual codul variantei A.
- Am verificat aplicația prin utilizarea interfeței.
- Nu am trimis prompturi suplimentare de corectare.
- Am păstrat problema descoperită pentru comparația cu varianta B.

### Timp și rezultate

- Început: 30.11.2026, ora 20:58.
- Final: 30.11.2026, ora 21:35.
- Timp total consemnat, inclusiv verificările: 37 de minute.
- Prompturi trimise: 1.
- Prompturi suplimentare: 0.
- Verificări trecute: 11/12.
- Verificare picată: V2 – un titlu de 121 de caractere a fost acceptat.
- `npm run lint`: trecut.
- `npm run build`: trecut.
- Agentul a raportat verificări E2E trecute; numărul acestora nu a fost verificat.

## Varianta B – spec-driven

### Documente de lucru

- `spec/AGENTS.md` – regulile proiectului.
- `spec/specs/001-todo/spec.md` – cerințele, criteriile de acceptare,
  cazurile limită și deciziile de revizuire.
- `spec/specs/001-todo/plan.md` – abordarea tehnică, fișierele,
  funcțiile și corespondența dintre criterii și verificări.
- `spec/specs/001-todo/tasks.md` – pașii de implementare și verificare.

### Modul de lucru

1. Am creat un proiect separat și am configurat Vitest.
2. Am completat regulile din AGENTS.md.
3. Am citit specificația generată și am răspuns la întrebările deschise.
4. Am revizuit specificația, planul și task-urile.
5. Agentul a implementat câte un task și s-a oprit pentru verificare.
6. Am citit modificările și rezultatele verificărilor înainte de commit.
7. Pentru logica pură, testele au fost scrise înaintea implementării.
8. Am verificat interfața în browser.
9. Am cerut review într-o sesiune nouă și am analizat observațiile.
10. Am verificat corecțiile și am rulat verificările automate finale.

### Decizii luate la revizuirea specificației

- La aceeași stare, același termen și aceeași prioritate,
  sarcinile se ordonează alfabetic după titlu.
- Spațiile de la capetele titlului sunt eliminate înainte
  de validare și salvare.
- Un titlu de exact 120 de caractere este acceptat.
- Un titlu de 121 de caractere este respins la salvare,
  cu mesaj de eroare, fără trunchiere automată.
- La date parțial corupte în localStorage, sarcinile valide
  sunt păstrate, iar elementele invalide sunt ignorate.
- O singură editare sau confirmare de ștergere poate fi
  deschisă la un moment dat.
- Schimbarea filtrului închide editarea și confirmarea
  ștergerii fără salvarea modificărilor netrimise.
- Data locală se actualizează automat la schimbarea zilei
  și se reverifică la revenirea în filă.

### Organizarea implementării

- `lib/sarcini.ts` – funcții pure pentru validare, sortare,
  filtrare, operații pe sarcini, date și parsare/serializare.
- `lib/sarcini.test.ts` – testele logicii pure.
- `lib/fus-orar.test.ts` – verificarea fusului orar al testelor.
- `lib/stocare.ts` – acces la localStorage, ceas și generarea ID-urilor.
- `components/` – formular, filtre, afișarea sarcinilor
  și componenta care conectează aplicația.
- `app/` – pagina, layout-ul și stilurile.

Salvarea este apelată după acțiunile utilizatorului prin
`aplicaSiPersista`, în locul unui efect separat de salvare
descris inițial în plan.

### Timp și rezultate

- Timp total de lucru: 2 h 58 min
- Timp pentru specificație, plan și task-uri: 61 min
- Număr de prompturi: 24
- Număr de commit-uri pentru B: 22
- Verificări trecute: 12/12.
- Teste automate: 37/37 trecute, în două fișiere.
- `npm run lint`: trecut, fără erori sau avertismente raportate.
- `npm run build`: trecut.

Testele unitare verifică logica pură. Ele nu reprezintă
teste automate ale întregii interfețe.

## Comparația

| Criteriu | Varianta A | Varianta B |
| --- | --- | --- |
| Timp total de lucru | 37 de minute | 2 h 58 min |
| Prompturi trimise | 1 | 24 |
| Verificări trecute | 11/12 | 12/12 |
| Teste automate | Agentul raportează verificări E2E trecute; numărul nu a fost verificat | 37 de teste Vitest, toate trecute |
| Fișiere / linii de cod | 10 fisiere / 2073 linii | 12 fisiere / 2848 linii |
| Logica separată de interfață? | Conform raportului agentului; nu am verificat prin citirea codului | Da, în lib/sarcini.ts, separat de componente și adaptorul browserului |
| Ușurința citirii codului, 1–5 | N/A – nu am citit codul, conform regulilor variantei A | Am înțeles organizarea codului și rolul funcțiilor, dar am avut nevoie de explicații pentru unele detalii TypeScript și React. |


### Cele 12 verificări

Legendă: ✓ trece, ✗ pică, ~ parțial.

| Verificare | A | B |
| --- | --- | --- |
| V1 – Titlu gol sau doar spații respins | ✓ | ✓ |
| V2 – Titlu de 121 de caractere refuzat | ✗ | ✓ |
| V3 – Prioritate implicită medie | ✓ | ✓ |
| V4 – Termenul mai apropiat apare primul | ✓ | ✓ |
| V5 – La același termen, prioritatea mare apare prima | ✓ | ✓ |
| V6 – Fără termen la finalul grupului corespunzător | ✓ | ✓ |
| V7 – Termenul de azi nu este depășit, cel de ieri este | ✓ | ✓ |
| V8 – Finalizatele apar la final și nu sunt depășite | ✓ | ✓ |
| V9 – Datele rămân după reîncărcare | ✓ | ✓ |
| V10 – Datele corupte nu blochează aplicația | ✓ | ✓ |
| V11 – HTML-ul din titlu apare ca text | ✓ | ✓ |
| V12 – Lint și build trec | ✓ | ✓ |

În A, V2 a picat după introducerea unui titlu de 121 de caractere.
În B, am verificat separat acceptarea a 120 de caractere
și respingerea a 121 de caractere.

### Verificări suplimentare pentru B

Am verificat manual:

- editarea titlului, priorității și termenului;
- anularea editării fără salvarea modificărilor;
- confirmarea și anularea ștergerii;
- filtrele, contoarele și anularea finalizării;
- sortarea alfabetică la egalitatea celorlalte criterii;
- exclusivitatea editării;
- recuperarea sarcinilor valide din date parțial corupte;
- lipsa erorilor de hidratare în consola browserului;
- utilizarea interfeței într-o fereastră îngustă.

Agentul a raportat verificări în browser cu un ceas simulat pentru:

- trecerea peste miezul nopții fără reîncărcare;
- actualizarea etichetei, contorului și filtrului Depășite;
- actualizarea datei la revenirea în filă.

## Jurnal

### Varianta A – vibe

- **Ce a făcut agentul bine:** A realizat funcționalitățile de bază.
  Sortarea, filtrele, persistența, editarea și ștergerea cu
  confirmare au funcționat. Lint și build au trecut.
- **Ce a greșit și cum am observat:** A acceptat un titlu
  de 121 de caractere. Am descoperit problema prin verificarea V2.
- **Ce am corectat:** Nu am modificat codul variantei A.
  Am consemnat problema pentru comparație.
- **Ce aș face altfel:** Aș preciza explicit limita de
  120 de caractere și aș verifica limita prin teste.

### Varianta B – spec-driven

- **Ce a făcut agentul bine:** A separat logica de interfață,
  a scris teste înaintea implementării și a lucrat pe task-uri.
  A tratat explicit validarea, data locală și datele corupte.
- **Ce am verificat eu:** Am citit documentele și codul,
  am analizat rezultatele testelor și am parcurs verificările
  manuale ale aplicației.
- **Ce am corectat în documente:** Am decis sortarea alfabetică,
  regulile titlului, recuperarea parțială a datelor, exclusivitatea
  acțiunilor și actualizarea datei la schimbarea zilei.
- **Observații din review și corecții:** Review-ul a identificat
  păstrarea unei stări vechi de dată invalidă, posibilitatea
  adăugării înainte de încărcare și păstrarea modului de editare
  sau confirmare după schimbarea filtrului.
- **Problemă reprodusă:** Agentul a raportat reproducerea în browser
  a situației în care o dată invalidă, apoi golită complet,
  continua să blocheze salvarea. Corecția citește validitatea
  curentă din câmp la trimiterea formularului. Agentul a verificat
  ulterior adăugarea și editarea fără termen.
- **Protecție preventivă:** Formularul este dezactivat înainte
  de încărcare și există gărzi în handler. Starea dezactivată
  a fost verificată în browser; trimiterea programatică înainte
  de încărcare nu a fost reprodusă dinamic.
- **Decizie de comportament după review:** Schimbarea filtrului
  închide editarea și confirmarea ștergerii. Agentul a verificat
  comportamentul după corectare.
- **Limită a raportului de review:** Faptul că T015 era nebifat
  nu demonstra că verificările manuale nu fuseseră executate.
  Acestea au fost realizate și consemnate separat.
- **Ce aș face altfel:** Aș consemna imediat fiecare verificare
  în jurnal și aș testa mai devreme interacțiunile dintre
  câmpurile de dată, editare și filtre.

### Tema aleasă

Tema nu a fost încă realizată.

- Ce a făcut agentul bine: de completat după implementare.
- Ce a greșit și cum am observat: 
  -la revizuire am descoperit și corectat așteptări matematice greșite în testele generate de agent.
- Ce am corectat în specificație, plan sau cod: de completat.
- Ce aș face altfel: de completat.

## Tema la alegere – stadiu

- Tema selectată: împărțirea cheltuielilor între colegi.
- Folder: `tema/`.
- Început: 02.12.2026, ora 08:55, ora 10:38 necesita pauza: Lucrul a fost întrerupt la T007 din cauza limitei Antigravity; implementarea este parțială și neverificată.
- Final: 02.12.2026, ora 

Tema va fi realizată prin fluxul spec-driven:
AGENTS.md, specificație cu minimum 8 criterii de acceptare,
plan, task-uri, teste și commit-uri mici.

## Rularea proiectelor

Comenzile se execută în terminal, din folderul repository-ului.

### Varianta A

    cd vibe
    npm install
    npm run dev -- --port 3000

Adresa: http://localhost:3000

### Varianta B

Într-un terminal separat:

    cd spec
    npm install
    npm run dev -- --port 3001

Adresa: http://localhost:3001

### Verificările variantei B

Din folderul `spec/`:

    npm test
    npm run lint
    npm run build

Datele sunt salvate local în browser.
Cele două porturi folosesc spații localStorage separate.

## Concluzii provizorii – comparația A/B

Varianta A a produs rapid o aplicație utilizabilă, dintr-un singur prompt.
A trecut 11 dintre cele 12 verificări, dar a ratat limita titlului.
Varianta B a necesitat mai multă pregătire și verificare.
Specificația m-a obligat să decid explicit comportamentul cazurilor limită.
Cele 37 de teste au oferit verificări repetabile pentru logica pură.
Totuși, review-ul a găsit o problemă de interfață neacoperită de aceste teste.
Verificările în browser au completat testele unitare și au confirmat corecțiile.
Pentru acest proiect, fluxul B a oferit mai mult control și trasabilitate.
Concluziile finale vor fi completate după realizarea temei la alegere.