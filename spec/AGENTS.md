<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# To-do L1 – Varianta B

## Comenzi
- `npm run dev` – pornește aplicația local.
- `npm test` – rulează testele Vitest după fiecare task.
- `npm run lint` și `npm run build` – verificări obligatorii înainte de commit-urile cu implementare.

## Reguli
- Lucrează doar în proiectul `spec/`; nu copia implementarea din `vibe/`.
- Logica de validare, sortare, filtrare, termene și interpretare a datelor salvate stă în `lib/sarcini.ts`, ca funcții pure.
- Testele pentru această logică stau în `lib/sarcini.test.ts`.
- Scrie testele înaintea implementării.
- Citește `localStorage` doar în browser, după montare, pentru a evita erorile de hidratare.
- Calculează data de azi în browser, după montare, folosind fusul orar local. Nu folosi `toISOString()` pentru data locală.
- Nu folosi `dangerouslySetInnerHTML`.
- Nu adăuga dependențe fără să întrebi.
- Textele interfeței sunt în română, cu diacritice.
- Implementează un singur task odată, rulează verificările și oprește-te pentru revizuire.
- După verificare, fiecare task se salvează printr-un commit cu mesajul `Txxx: ce s-a făcut`.
