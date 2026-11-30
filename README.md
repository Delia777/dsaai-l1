# L1 – Vibe coding vs. spec-driven · Delia Kulcsar

Agent folosit: Antigravity CLI
Model: Gemini 4 Hydrogen · high
Perioada: 30.11.2026 - în lucru

## Varianta A – vibe (folderul vibe/)

- Promptul inițial: Fă-mi o aplicație To-do în acest proiect Next.js, cu priorități (mică, medie, mare) și termene. Sarcinile se pot adăuga, edita, marca drept finalizate și șterge, cu confirmare. Sortează-le după termen și prioritate, evidențiază sarcinile depășite și adaugă un filtru: toate, active, finalizate, depășite. Datele trebuie să rămână după reîncărcarea paginii.
- Prompturi suplimentare: 0
- Timp de inceput 8:58 PM
- Timp total: 9:35 PM => 37 min

## Varianta B – spec-driven (folderul spec/)

- Documente: AGENTS.md, specs/001-todo/spec.md, plan.md, tasks.md
- Timp total: de completat
- Timp pentru specificație, plan și task-uri: de completat
- Număr de commit-uri: de completat

## Comparația

| Criteriu | Varianta A | Varianta B |
| --- | --- | --- |
| Timp total (minute) |37 minute| |
| Prompturi trimise |1| |
| Verificări trecute (din 12) |11| |
| Teste automate (număr, trec?) |Agentul raportează teste E2E trecute; numărul nu a fost verificat| |
| Fișiere / linii de cod |de masurat| |
| Logica separată de interfață? |	Da, conform raportului agentului; neverificat prin citirea codului| |
| Cât de ușor ai citit codul (1–5) |N/A — nu am citit codul, conform regulilor variantei A| |

| Verificare | A | B |
| --- | --- | --- |
| V1 – Titlu gol sau doar spații |✓|✓|
| V2 – Titlu de 121 de caractere |✗|✓|
| V3 – Prioritate implicită medie |✓|✓|
| V4 – Sortare după termen |✓|✓|
| V5 – Prioritate la același termen |✓|✓|
| V6 – Fără termen la final |✓|✓|
| V7 – Termen azi / ieri |✓|✓|
| V8 – Sarcini finalizate |✓|✓|
| V9 – Persistență după reîncărcare |✓|✓|
| V10 – Date corupte în localStorage |✓|✓|
| V11 – HTML afișat ca text |✓|✓|
| V12 – Lint și build |✓|✓|

## Jurnal

### Varianta A – vibe

- Ce a făcut agentul bine: a realizat funcționalitățile de bază; sortarea, filtrele, persistența, editarea și ștergerea cu confirmare au funcționat. Lint și build au trecut.
- Ce a greșit și cum am observat: a acceptat un titlu de 121 de caractere.
- Ce am corectat în specificație, plan sau cod: nu am modificat codul; am consemnat problema observată la V2.
- Ce aș face altfel data viitoare: aș preciza explicit limita de 120 de caractere și aș verifica această condiție printr-un test.

### Varianta B – spec-driven

- Ce a făcut agentul bine: a realizat funcționalitățile de bază; sortarea, filtrele, persistența, editarea și ștergerea cu confirmare au funcționat. Lint și build au trecut.
- Ce a greșit și cum am observat: a acceptat un titlu de 121 de caractere.
- Ce am corectat în specificație, plan sau cod: nu am modificat codul; am consemnat problema observată la V2.
- Ce aș face altfel data viitoare: aș preciza explicit limita de 120 de caractere și aș verifica această condiție printr-un test.

### Tema aleasă

- Ce a făcut agentul bine:
- Ce a greșit și cum am observat:
- Ce am corectat în specificație, plan sau cod:
- Ce aș face altfel data viitoare:

## Tema aleasă

De completat.

## Concluzii

De completat la final, în 5–10 rânduri.