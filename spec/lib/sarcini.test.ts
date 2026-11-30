import { describe, expect, it } from "vitest";
import {
  LUNGIME_MAXIMA_TITLU,
  PRIORITATE_IMPLICITA,
  esteDataCalendaristicaValida,
  valideazaDateSarcina,
  valideazaTermen,
  valideazaTitlu,
  type DateFormularSarcina,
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
