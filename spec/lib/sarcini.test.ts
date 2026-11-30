import { describe, expect, it } from "vitest";
import {
  LUNGIME_MAXIMA_TITLU,
  PRIORITATE_IMPLICITA,
  adaugaSarcina,
  calculeazaMilisecundePanaLaMiezulNoptii,
  comparaSarcini,
  comutaFinalizareSarcina,
  creeazaSarcina,
  editeazaSarcina,
  esteDataCalendaristicaValida,
  esteSarcinaDepasita,
  filtreazaSarcini,
  formateazaDataLocala,
  parseazaSarciniDinStorage,
  serializeazaSarciniPentruStorage,
  sorteazaSarcini,
  stergeSarcina,
  valideazaDateSarcina,
  valideazaTermen,
  valideazaTitlu,
  type DateFormularSarcina,
  type Sarcina,
} from "./sarcini";

const MODEL_DIACRITICE = /[ăâîșțĂÂÎȘȚ]/;

describe("constante implicite", () => {
  it("folosește prioritatea implicită medie și limita maximă de 120 de caractere", () => {
    expect(PRIORITATE_IMPLICITA).toBe("medie");
    expect(LUNGIME_MAXIMA_TITLU).toBe(120);
  });
});

describe("valideazaTitlu", () => {
  it("respinge un titlu gol sau format doar din spații albe cu mesaj în română", () => {
    for (const gol of ["", "   ", "\t\n  "]) {
      const rezultat = valideazaTitlu(gol);
      expect(rezultat.ok).toBe(false);
      if (!rezultat.ok) {
        expect(rezultat.eroare.length).toBeGreaterThan(0);
        expect(rezultat.eroare).toMatch(MODEL_DIACRITICE);
      }
    }
  });

  it("elimină spațiile albe de la capete înainte de validare și salvare", () => {
    const rezultat = valideazaTitlu("   Plătește factura la curent\t ");
    expect(rezultat).toEqual({
      ok: true,
      valoare: "Plătește factura la curent",
    });
  });

  it("acceptă un titlu de exact 120 de caractere după trim", () => {
    const titluExact120 = "a".repeat(120);
    expect(valideazaTitlu(titluExact120)).toEqual({
      ok: true,
      valoare: titluExact120,
    });

    const cuSpatiiLaCapete = `   ${titluExact120}  `;
    const rezultatCuSpatii = valideazaTitlu(cuSpatiiLaCapete);
    expect(rezultatCuSpatii).toEqual({
      ok: true,
      valoare: titluExact120,
    });
  });

  it("respinge un titlu de 121 de caractere fără trunchiere automată", () => {
    const titlu121 = "b".repeat(121);
    const rezultat = valideazaTitlu(titlu121);
    expect(rezultat.ok).toBe(false);
    if (!rezultat.ok) {
      expect(rezultat.eroare).toContain("120");
      expect(rezultat.eroare).toMatch(MODEL_DIACRITICE);
    }
  });

  it("păstrează literal titlurile care conțin HTML", () => {
    const titluHtml = `<script>alert("xss")</script> & <b>Urgent</b>`;
    expect(valideazaTitlu(` ${titluHtml} `)).toEqual({
      ok: true,
      valoare: titluHtml,
    });
  });
});

describe("esteDataCalendaristicaValida", () => {
  it("acceptă date calendaristice reale, inclusiv 29 februarie în an bisect", () => {
    expect(esteDataCalendaristicaValida("2026-11-30")).toBe(true);
    expect(esteDataCalendaristicaValida("2024-02-29")).toBe(true);
    expect(esteDataCalendaristicaValida("2000-02-29")).toBe(true);
    expect(esteDataCalendaristicaValida("2026-01-01")).toBe(true);
    expect(esteDataCalendaristicaValida("2026-12-31")).toBe(true);
  });

  it("respinge formatele greșite și datele calendaristice imposibile", () => {
    const invalide = [
      "",
      "30-11-2026",
      "2026/11/30",
      "2026-1-5",
      "2026-11-30T00:00:00",
      "2026-02-30",
      "2026-04-31",
      "2025-02-29",
      "1900-02-29",
      "2026-13-01",
      "2026-00-10",
      "2026-01-00",
      "2026-01-32",
    ];

    for (const dataInvalida of invalide) {
      expect(esteDataCalendaristicaValida(dataInvalida)).toBe(false);
    }
  });
});

describe("valideazaTermen", () => {
  it("returnează null când termenul lipsește sau este gol", () => {
    expect(valideazaTermen(undefined)).toEqual({ ok: true, valoare: null });
    expect(valideazaTermen(null)).toEqual({ ok: true, valoare: null });
    expect(valideazaTermen("")).toEqual({ ok: true, valoare: null });
    expect(valideazaTermen("   ")).toEqual({ ok: true, valoare: null });
  });

  it("acceptă o dată calendaristică validă după trim", () => {
    expect(valideazaTermen(" 2026-12-15 ")).toEqual({
      ok: true,
      valoare: "2026-12-15",
    });
  });

  it("respinge date calendaristice imposibile și formate invalide cu mesaj în română", () => {
    for (const termenInvalid of [
      "2026-02-30",
      "2026-04-31",
      "2025-02-29",
      "2026-13-01",
      "2026-00-10",
      "2026/12/01",
    ]) {
      const rezultat = valideazaTermen(termenInvalid);
      expect(rezultat.ok).toBe(false);
      if (!rezultat.ok) {
        expect(rezultat.eroare.length).toBeGreaterThan(0);
        expect(rezultat.eroare).toMatch(MODEL_DIACRITICE);
      }
    }
  });
});

describe("valideazaDateSarcina", () => {
  it("validează și normalizează datele corecte fără a muta obiectul primit", () => {
    const intrare: DateFormularSarcina = {
      titlu: "  Revizuire specificație  ",
      prioritate: "mare",
      termen: "2026-12-05",
    };
    const copie = { ...intrare };

    const rezultat = valideazaDateSarcina(intrare);
    expect(rezultat).toEqual({
      ok: true,
      valoare: {
        titlu: "Revizuire specificație",
        prioritate: "mare",
        termen: "2026-12-05",
      },
    });
    expect(intrare).toEqual(copie);
  });

  it("acceptă termen gol ca null și toate cele trei priorități", () => {
    for (const prioritate of ["mica", "medie", "mare"] as const) {
      expect(
        valideazaDateSarcina({
          titlu: "Sarcină validă",
          prioritate,
          termen: "",
        }),
      ).toEqual({
        ok: true,
        valoare: {
          titlu: "Sarcină validă",
          prioritate,
          termen: null,
        },
      });
    }
  });

  it("returnează erorile pentru titlu și termen invalid împreună", () => {
    const rezultat = valideazaDateSarcina({
      titlu: "x".repeat(121),
      prioritate: PRIORITATE_IMPLICITA,
      termen: "2026-02-30",
    });

    expect(rezultat.ok).toBe(false);
    if (!rezultat.ok) {
      expect(rezultat.erori.titlu).toBeTruthy();
      expect(rezultat.erori.titlu).toMatch(MODEL_DIACRITICE);
      expect(rezultat.erori.termen).toBeTruthy();
      expect(rezultat.erori.termen).toMatch(MODEL_DIACRITICE);
    }
  });
});

describe("formateazaDataLocala", () => {
  it("returnează ziua locală la 00:15 iarna (UTC+2), când în UTC este încă ziua anterioară", () => {
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(
      "Europe/Bucharest",
    );
    const momentIarna = new Date("2026-11-29T22:15:00.000Z"); // 2026-11-30 00:15 în Europe/Bucharest
    const timestampInitial = momentIarna.getTime();

    expect(momentIarna.toISOString().slice(0, 10)).toBe("2026-11-29");
    expect(formateazaDataLocala(momentIarna)).toBe("2026-11-30");
    expect(momentIarna.getTime()).toBe(timestampInitial);
  });

  it("returnează ziua locală la 01:30 vara (UTC+3), când în UTC este încă ziua anterioară", () => {
    const momentVara = new Date("2026-07-14T22:30:00.000Z"); // 2026-07-15 01:30 în Europe/Bucharest
    const timestampInitial = momentVara.getTime();

    expect(momentVara.toISOString().slice(0, 10)).toBe("2026-07-14");
    expect(formateazaDataLocala(momentVara)).toBe("2026-07-15");
    expect(momentVara.getTime()).toBe(timestampInitial);
  });
});

describe("calculeazaMilisecundePanaLaMiezulNoptii", () => {
  it("calculează corect milisecundele rămase până la 00:00:00 local fără a modifica Date-ul primit", () => {
    const aproapeDeMiezulNoptii = new Date("2026-11-30T21:59:59.500Z"); // 2026-11-30 23:59:59.500 în Europe/Bucharest
    const ts1 = aproapeDeMiezulNoptii.getTime();
    expect(calculeazaMilisecundePanaLaMiezulNoptii(aproapeDeMiezulNoptii)).toBe(
      500,
    );
    expect(aproapeDeMiezulNoptii.getTime()).toBe(ts1);

    const dupaMiezulNoptiiIarna = new Date("2026-11-29T22:15:00.000Z"); // 2026-11-30 00:15:00 în Europe/Bucharest
    const ts2 = dupaMiezulNoptiiIarna.getTime();
    expect(calculeazaMilisecundePanaLaMiezulNoptii(dupaMiezulNoptiiIarna)).toBe(
      85_500_000,
    );
    expect(dupaMiezulNoptiiIarna.getTime()).toBe(ts2);

    const dupaMiezulNoptiiVara = new Date("2026-07-14T22:30:00.000Z"); // 2026-07-15 01:30:00 în Europe/Bucharest
    const ts3 = dupaMiezulNoptiiVara.getTime();
    expect(calculeazaMilisecundePanaLaMiezulNoptii(dupaMiezulNoptiiVara)).toBe(
      81_000_000,
    );
    expect(dupaMiezulNoptiiVara.getTime()).toBe(ts3);
  });
});

describe("esteSarcinaDepasita", () => {
  const dataAzi = "2026-11-30";

  const baza: Sarcina = {
    id: "s1",
    titlu: "Raport lunar",
    prioritate: "medie",
    termen: "2026-11-29",
    finalizata: false,
  };

  it("marchează ca depășită o sarcină nefinalizată cu termenul de ieri", () => {
    const copie = { ...baza };
    expect(esteSarcinaDepasita(baza, dataAzi)).toBe(true);
    expect(baza).toEqual(copie);
  });

  it("nu marchează ca depășită sarcina cu termenul de azi sau din viitor", () => {
    expect(
      esteSarcinaDepasita({ ...baza, termen: "2026-11-30" }, dataAzi),
    ).toBe(false);
    expect(
      esteSarcinaDepasita({ ...baza, termen: "2026-12-01" }, dataAzi),
    ).toBe(false);
  });

  it("nu marchează ca depășită sarcina fără termen, sarcina finalizată sau când dataAzi este null", () => {
    expect(esteSarcinaDepasita({ ...baza, termen: null }, dataAzi)).toBe(
      false,
    );
    expect(esteSarcinaDepasita({ ...baza, finalizata: true }, dataAzi)).toBe(
      false,
    );
    expect(esteSarcinaDepasita(baza, null)).toBe(false);
  });
});

describe("comparaSarcini și sorteazaSarcini", () => {
  it("pune sarcinile nefinalizate înaintea celor finalizate, indiferent de termen sau prioritate", () => {
    const finalizataUrgenta: Sarcina = {
      id: "1",
      titlu: "A",
      prioritate: "mare",
      termen: "2026-11-01",
      finalizata: true,
    };
    const nefinalizataFaraTermen: Sarcina = {
      id: "2",
      titlu: "Z",
      prioritate: "mica",
      termen: null,
      finalizata: false,
    };

    expect(comparaSarcini(nefinalizataFaraTermen, finalizataUrgenta)).toBeLessThan(
      0,
    );
    expect(
      sorteazaSarcini([finalizataUrgenta, nefinalizataFaraTermen]).map(
        (s) => s.id,
      ),
    ).toEqual(["2", "1"]);
  });

  it("sortează după termen crescător și pune sarcinile fără termen la final", () => {
    const lista: Sarcina[] = [
      {
        id: "fara",
        titlu: "Fără termen",
        prioritate: "mare",
        termen: null,
        finalizata: false,
      },
      {
        id: "tarziu",
        titlu: "Târziu",
        prioritate: "mare",
        termen: "2026-12-10",
        finalizata: false,
      },
      {
        id: "devreme",
        titlu: "Devreme",
        prioritate: "mica",
        termen: "2026-12-01",
        finalizata: false,
      },
    ];

    expect(sorteazaSarcini(lista).map((s) => s.id)).toEqual([
      "devreme",
      "tarziu",
      "fara",
    ]);
  });

  it("la același termen (sau ambele fără termen), ordonează după prioritate: mare, medie, mică", () => {
    const lista: Sarcina[] = [
      {
        id: "mica",
        titlu: "A",
        prioritate: "mica",
        termen: "2026-12-05",
        finalizata: false,
      },
      {
        id: "mare",
        titlu: "Z",
        prioritate: "mare",
        termen: "2026-12-05",
        finalizata: false,
      },
      {
        id: "medie",
        titlu: "M",
        prioritate: "medie",
        termen: "2026-12-05",
        finalizata: false,
      },
      {
        id: "null-mica",
        titlu: "A",
        prioritate: "mica",
        termen: null,
        finalizata: false,
      },
      {
        id: "null-mare",
        titlu: "Z",
        prioritate: "mare",
        termen: null,
        finalizata: false,
      },
    ];

    expect(sorteazaSarcini(lista).map((s) => s.id)).toEqual([
      "mare",
      "medie",
      "mica",
      "null-mare",
      "null-mica",
    ]);
  });

  it("la egalitate de stare, termen și prioritate, ordonează natural în română A–Z (nu ASCII/UTF-16)", () => {
    const titluri = ["Ședință", "ăsta", "Zebra", "acțiune", "bază", "Țintă", "Beta", "alfa"];
    const lista: Sarcina[] = titluri.map((titlu, index) => ({
      id: String(index),
      titlu,
      prioritate: "medie",
      termen: "2026-12-05",
      finalizata: false,
    }));

    expect(sorteazaSarcini(lista).map((s) => s.titlu)).toEqual([
      "acțiune",
      "alfa",
      "ăsta",
      "bază",
      "Beta",
      "Ședință",
      "Țintă",
      "Zebra",
    ]);
  });

  it("nu modifică tabloul sau obiectele primite la sortare", () => {
    const s1: Sarcina = {
      id: "1",
      titlu: "Beta",
      prioritate: "mica",
      termen: null,
      finalizata: false,
    };
    const s2: Sarcina = {
      id: "2",
      titlu: "Alfa",
      prioritate: "mare",
      termen: "2026-12-01",
      finalizata: false,
    };
    const original = Object.freeze([s1, s2]);
    const rezultat = sorteazaSarcini(original);

    expect(rezultat).not.toBe(original);
    expect(rezultat.map((s) => s.id)).toEqual(["2", "1"]);
    expect(original.map((s) => s.id)).toEqual(["1", "2"]);
  });
});

describe("filtreazaSarcini", () => {
  const dataAzi = "2026-11-30";
  const sarcini: readonly Sarcina[] = Object.freeze([
    {
      id: "dep",
      titlu: "Depășită",
      prioritate: "mare",
      termen: "2026-11-29",
      finalizata: false,
    },
    {
      id: "azi",
      titlu: "De azi",
      prioritate: "medie",
      termen: "2026-11-30",
      finalizata: false,
    },
    {
      id: "fara",
      titlu: "Fără termen",
      prioritate: "mica",
      termen: null,
      finalizata: false,
    },
    {
      id: "fin-trecut",
      titlu: "Finalizată trecut",
      prioritate: "mare",
      termen: "2026-11-20",
      finalizata: true,
    },
  ]);

  it("filtrează corect pentru toate, active, finalizate și depășite fără a muta intrarea", () => {
    const toate = filtreazaSarcini(sarcini, "toate", dataAzi);
    expect(toate).not.toBe(sarcini);
    expect(toate.map((s) => s.id)).toEqual([
      "dep",
      "azi",
      "fara",
      "fin-trecut",
    ]);

    expect(filtreazaSarcini(sarcini, "active", dataAzi).map((s) => s.id)).toEqual([
      "dep",
      "azi",
      "fara",
    ]);

    expect(
      filtreazaSarcini(sarcini, "finalizate", dataAzi).map((s) => s.id),
    ).toEqual(["fin-trecut"]);

    expect(
      filtreazaSarcini(sarcini, "depasite", dataAzi).map((s) => s.id),
    ).toEqual(["dep"]);
  });

  it("returnează listă goală pentru filtrul depășite când dataAzi este null", () => {
    expect(filtreazaSarcini(sarcini, "depasite", null)).toEqual([]);
    expect(filtreazaSarcini(sarcini, "active", null).map((s) => s.id)).toEqual([
      "dep",
      "azi",
      "fara",
    ]);
  });
});

describe("creeazaSarcina, adaugaSarcina, editeazaSarcina, comutaFinalizareSarcina, stergeSarcina", () => {
  const initial: readonly Sarcina[] = Object.freeze([
    Object.freeze({
      id: "id-1",
      titlu: "Sarcină inițială",
      prioritate: "medie",
      termen: "2026-12-01",
      finalizata: false,
    }),
  ]);

  it("creeazaSarcina validează datele și creează o sarcină nefinalizată", () => {
    const ok = creeazaSarcina("nou-1", {
      titlu: "  Cumpărături  ",
      prioritate: "mare",
      termen: "",
    });
    expect(ok).toEqual({
      ok: true,
      valoare: {
        id: "nou-1",
        titlu: "Cumpărături",
        prioritate: "mare",
        termen: null,
        finalizata: false,
      },
    });

    const invalid = creeazaSarcina("nou-2", {
      titlu: "a".repeat(121),
      prioritate: "medie",
      termen: "2026-02-30",
    });
    expect(invalid.ok).toBe(false);
  });

  it("adaugaSarcina adaugă într-un tablou nou fără a muta tabloul inițial", () => {
    const rezultat = adaugaSarcina(initial, "id-2", {
      titlu: "  A doua  ",
      prioritate: "mica",
      termen: "2026-12-10",
    });

    expect(rezultat.ok).toBe(true);
    if (rezultat.ok) {
      expect(rezultat.valoare).not.toBe(initial);
      expect(rezultat.valoare).toHaveLength(2);
      expect(rezultat.valoare[1]).toEqual({
        id: "id-2",
        titlu: "A doua",
        prioritate: "mica",
        termen: "2026-12-10",
        finalizata: false,
      });
    }
    expect(initial).toHaveLength(1);

    const esec = adaugaSarcina(initial, "id-3", {
      titlu: "   ",
      prioritate: "medie",
      termen: "",
    });
    expect(esec.ok).toBe(false);
    expect(initial).toHaveLength(1);
  });

  it("editeazaSarcina actualizează titlul, prioritatea și termenul (inclusiv ștergerea termenului) imutabil", () => {
    const rezultat = editeazaSarcina(initial, "id-1", {
      titlu: "  Sarcină editată  ",
      prioritate: "mare",
      termen: "",
    });

    expect(rezultat.ok).toBe(true);
    if (rezultat.ok) {
      expect(rezultat.valoare).not.toBe(initial);
      expect(rezultat.valoare[0]).not.toBe(initial[0]);
      expect(rezultat.valoare[0]).toEqual({
        id: "id-1",
        titlu: "Sarcină editată",
        prioritate: "mare",
        termen: null,
        finalizata: false,
      });
    }
    expect(initial[0]?.titlu).toBe("Sarcină inițială");
    expect(initial[0]?.termen).toBe("2026-12-01");

    const invalid = editeazaSarcina(initial, "id-1", {
      titlu: "b".repeat(121),
      prioritate: "mica",
      termen: "2026-02-30",
    });
    expect(invalid.ok).toBe(false);

    const idInexistent = editeazaSarcina(initial, "lipsa", {
      titlu: "Valid",
      prioritate: "medie",
      termen: "",
    });
    expect(idInexistent).toEqual({
      ok: true,
      valoare: [...initial],
    });
  });

  it("comutaFinalizareSarcina inversează starea imutabil", () => {
    const finalizata = comutaFinalizareSarcina(initial, "id-1");
    expect(finalizata).not.toBe(initial);
    expect(finalizata[0]).not.toBe(initial[0]);
    expect(finalizata[0]?.finalizata).toBe(true);
    expect(initial[0]?.finalizata).toBe(false);

    const reactivata = comutaFinalizareSarcina(finalizata, "id-1");
    expect(reactivata[0]?.finalizata).toBe(false);

    const neschimbata = comutaFinalizareSarcina(initial, "inexistent");
    expect(neschimbata).not.toBe(initial);
    expect(neschimbata).toEqual(initial);
  });

  it("stergeSarcina elimină doar elementul vizat fără a muta intrarea", () => {
    const cuDoua: readonly Sarcina[] = Object.freeze([
      initial[0],
      {
        id: "id-2",
        titlu: "De păstrat",
        prioritate: "mica",
        termen: null,
        finalizata: false,
      },
    ]);

    const dupaStergere = stergeSarcina(cuDoua, "id-1");
    expect(dupaStergere).not.toBe(cuDoua);
    expect(dupaStergere.map((s) => s.id)).toEqual(["id-2"]);
    expect(cuDoua).toHaveLength(2);

    const idInexistent = stergeSarcina(cuDoua, "lipsa");
    expect(idInexistent).not.toBe(cuDoua);
    expect(idInexistent).toEqual(cuDoua);
  });
});

describe("parseazaSarciniDinStorage și serializeazaSarciniPentruStorage", () => {
  it("returnează listă goală pentru date lipsă, JSON invalid sau valori care nu sunt liste", () => {
    expect(parseazaSarciniDinStorage(null)).toEqual([]);
    expect(parseazaSarciniDinStorage("")).toEqual([]);
    expect(parseazaSarciniDinStorage("   ")).toEqual([]);
    expect(parseazaSarciniDinStorage("{corupt")).toEqual([]);
    expect(parseazaSarciniDinStorage("{}")).toEqual([]);
    expect(parseazaSarciniDinStorage("123")).toEqual([]);
    expect(parseazaSarciniDinStorage("true")).toEqual([]);
    expect(parseazaSarciniDinStorage('"text"')).toEqual([]);
    expect(parseazaSarciniDinStorage("null")).toEqual([]);
  });

  it("returnează listă goală pentru o listă JSON goală", () => {
    expect(parseazaSarciniDinStorage("[]")).toEqual([]);
  });

  it("păstrează doar elementele valide și verifică tipurile câmpurilor, inclusiv prioritatea", () => {
    const titlu120 = "a".repeat(120);
    const jsonPartialCorupt = JSON.stringify([
      null,
      42,
      "șir",
      [],
      {
        id: "valid-1",
        titlu: "  Sarcină validă cu diacritice șțâîă  ",
        prioritate: "mare",
        termen: "2026-12-10",
        finalizata: false,
      },
      {
        id: "valid-2",
        titlu: titlu120,
        prioritate: "mica",
        termen: null,
        finalizata: true,
      },
      // id invalid
      {
        id: 123,
        titlu: "Id numeric",
        prioritate: "medie",
        termen: null,
        finalizata: false,
      },
      {
        id: "   ",
        titlu: "Id gol",
        prioritate: "medie",
        termen: null,
        finalizata: false,
      },
      // titlu invalid
      {
        id: "titlu-non-string",
        titlu: 999,
        prioritate: "medie",
        termen: null,
        finalizata: false,
      },
      {
        id: "titlu-gol",
        titlu: "   ",
        prioritate: "medie",
        termen: null,
        finalizata: false,
      },
      {
        id: "titlu-121",
        titlu: "b".repeat(121),
        prioritate: "medie",
        termen: null,
        finalizata: false,
      },
      // prioritate invalidă
      {
        id: "prio-necunoscuta",
        titlu: "Prioritate greșită",
        prioritate: "urgent",
        termen: null,
        finalizata: false,
      },
      {
        id: "prio-cu-diacritica",
        titlu: "Prioritate neacceptată",
        prioritate: "mică",
        termen: null,
        finalizata: false,
      },
      {
        id: "prio-numar",
        titlu: "Prioritate numerică",
        prioritate: 1,
        termen: null,
        finalizata: false,
      },
      // termen invalid
      {
        id: "termen-imposibil",
        titlu: "Dată imposibilă",
        prioritate: "medie",
        termen: "2026-02-30",
        finalizata: false,
      },
      {
        id: "termen-numar",
        titlu: "Termen numeric",
        prioritate: "medie",
        termen: 20261201,
        finalizata: false,
      },
      {
        id: "termen-format-gresit",
        titlu: "Format greșit",
        prioritate: "medie",
        termen: "30-11-2026",
        finalizata: false,
      },
      // finalizata non-boolean
      {
        id: "fin-string",
        titlu: "Finalizată string",
        prioritate: "medie",
        termen: null,
        finalizata: "true",
      },
      {
        id: "fin-lipsa",
        titlu: "Finalizată lipsă",
        prioritate: "medie",
        termen: null,
      },
    ]);

    expect(parseazaSarciniDinStorage(jsonPartialCorupt)).toEqual([
      {
        id: "valid-1",
        titlu: "Sarcină validă cu diacritice șțâîă",
        prioritate: "mare",
        termen: "2026-12-10",
        finalizata: false,
      },
      {
        id: "valid-2",
        titlu: titlu120,
        prioritate: "mica",
        termen: null,
        finalizata: true,
      },
    ]);
  });

  it("serializează și reparsează lista păstrând toate datele fără a muta intrarea", () => {
    const sarcini: readonly Sarcina[] = Object.freeze([
      Object.freeze({
        id: "s-1",
        titlu: '<script>alert("xss")</script> ăâîșț',
        prioritate: "mare",
        termen: "2026-12-01",
        finalizata: false,
      }),
      Object.freeze({
        id: "s-2",
        titlu: "Plată întreținere",
        prioritate: "medie",
        termen: null,
        finalizata: true,
      }),
      Object.freeze({
        id: "s-3",
        titlu: "Citește documentația",
        prioritate: "mica",
        termen: "2027-01-15",
        finalizata: false,
      }),
    ]);

    const json = serializeazaSarciniPentruStorage(sarcini);
    expect(typeof json).toBe("string");
    expect(parseazaSarciniDinStorage(json)).toEqual([...sarcini]);
  });
});
