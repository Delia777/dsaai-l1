<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# Tema 1 – Împărțirea cheltuielilor între colegi

## Comenzi
- `npm run dev` – pornește aplicația.
- `npm test` – rulează testele Vitest după fiecare task.
- `npm run lint` și `npm run build` – verificări înainte de
  commit-urile cu implementare.

## Reguli
- Lucrează în `tema/`, fără să modifici variantele A și B.
- Logica de validare, împărțire, solduri și transferuri stă în
  `lib/cheltuieli.ts`, ca funcții pure.
- Testele logicii stau în `lib/cheltuieli.test.ts`.
- Reprezintă sumele prin numere întregi de bani, nu prin
  calcule monetare în virgulă mobilă.
- Împărțirea unei cheltuieli trebuie să păstreze exact suma totală.
- Nu modifica obiectele sau listele primite de funcțiile pure.
- Scrie testele înaintea implementării.
- Accesează localStorage doar în browser, după montare.
- Nu suprascrie datele salvate înainte de terminarea încărcării.
- Afișează textele în română, cu diacritice.
- Nu folosi dangerouslySetInnerHTML.
- Nu adăuga dependențe fără să întrebi.
- Implementează un singur task, verifică-l și oprește-te pentru review.
- Nu face commit automat; propune un mesaj clar cu ID-ul task-ului.
