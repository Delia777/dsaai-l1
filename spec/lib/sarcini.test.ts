import { describe, expect, it } from "vitest";
import {
  LUNGIME_MAXIMA_TITLU,
  PRIORITATE_IMPLICITA,
  calculeazaMilisecundePanaLaMiezulNoptii,
  esteDataCalendaristicaValida,
  esteSarcinaDepasita,
  formateazaDataLocala,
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
