import { describe, expect, it } from "vitest";
import {
  MAX_MEMBRI,
  MAX_SUMA_BANI,
  STORAGE_VERSION,
  type StareGrup,
  adaugaMembru,
  adunaBaniSigur,
  creeazaStareGoala,
  esteIntregSigur,
  formateazaBani,
  normalizeazaNumeMembru,
  parseazaSumaInBani,
  scadeBaniSigur,
  stergeMembru,
} from "./cheltuieli";

function ingheataRecursiv<T>(valoare: T): T {
  if (valoare !== null && typeof valoare === "object") {
    Object.freeze(valoare);
    for (const proprietate of Object.values(valoare as Record<string, unknown>)) {
      ingheataRecursiv(proprietate);
    }
  }
  return valoare;
}

describe("Aritmetica sigură în bani întregi", () => {
  describe("esteIntregSigur", () => {
    it("acceptă întregi siguri pozitivi, negativi, zero și limitele intervalului sigur", () => {
      expect(esteIntregSigur(0)).toBe(true);
      expect(esteIntregSigur(1)).toBe(true);
      expect(esteIntregSigur(-42)).toBe(true);
      expect(esteIntregSigur(Number.MAX_SAFE_INTEGER)).toBe(true);
      expect(esteIntregSigur(Number.MIN_SAFE_INTEGER)).toBe(true);
    });

    it("respinge NaN, Infinity, fracții, întregi nesiguri și valori nenumerice", () => {
      expect(esteIntregSigur(Number.NaN)).toBe(false);
      expect(esteIntregSigur(Number.POSITIVE_INFINITY)).toBe(false);
      expect(esteIntregSigur(Number.NEGATIVE_INFINITY)).toBe(false);
      expect(esteIntregSigur(12.5)).toBe(false);
      expect(esteIntregSigur(-0.01)).toBe(false);
      expect(esteIntregSigur(Number.MAX_SAFE_INTEGER + 1)).toBe(false);
      expect(esteIntregSigur(Number.MIN_SAFE_INTEGER - 1)).toBe(false);
      expect(esteIntregSigur("100")).toBe(false);
      expect(esteIntregSigur(null)).toBe(false);
    });
  });

  describe("adunaBaniSigur", () => {
    it("adună exact sume în bani întregi", () => {
      expect(adunaBaniSigur(10, 20)).toEqual({ ok: true, valoare: 30 });
      expect(adunaBaniSigur(-50, 20)).toEqual({ ok: true, valoare: -30 });
      expect(adunaBaniSigur(Number.MAX_SAFE_INTEGER - 1, 1)).toEqual({
        ok: true,
        valoare: Number.MAX_SAFE_INTEGER,
      });
      expect(adunaBaniSigur(Number.MIN_SAFE_INTEGER + 1, -1)).toEqual({
        ok: true,
        valoare: Number.MIN_SAFE_INTEGER,
      });
    });

    it("respinge depășirile intervalului sigur și operanzii invalizi", () => {
      const depasirePozitiva = adunaBaniSigur(Number.MAX_SAFE_INTEGER, 1);
      expect(depasirePozitiva.ok).toBe(false);

      const depasireNegativa = adunaBaniSigur(Number.MIN_SAFE_INTEGER, -1);
      expect(depasireNegativa.ok).toBe(false);

      expect(adunaBaniSigur(12.5, 1).ok).toBe(false);
      expect(adunaBaniSigur(1, Number.NaN).ok).toBe(false);
    });
  });

  describe("scadeBaniSigur", () => {
    it("scade exact sume în bani întregi inclusiv la limitele intervalului sigur", () => {
      expect(scadeBaniSigur(100, 35)).toEqual({ ok: true, valoare: 65 });
      expect(scadeBaniSigur(Number.MIN_SAFE_INTEGER + 1, 1)).toEqual({
        ok: true,
        valoare: Number.MIN_SAFE_INTEGER,
      });
      expect(scadeBaniSigur(0, Number.MIN_SAFE_INTEGER)).toEqual({
        ok: true,
        valoare: Number.MAX_SAFE_INTEGER,
      });
      expect(scadeBaniSigur(-1, Number.MIN_SAFE_INTEGER)).toEqual({
        ok: true,
        valoare: Number.MAX_SAFE_INTEGER - 1,
      });
    });

    it("respinge depășirile la scădere și operanzii invalizi", () => {
      expect(scadeBaniSigur(Number.MIN_SAFE_INTEGER, 1).ok).toBe(false);
      expect(scadeBaniSigur(Number.MAX_SAFE_INTEGER, -1).ok).toBe(false);
      expect(scadeBaniSigur(1, Number.MIN_SAFE_INTEGER).ok).toBe(false);
      expect(scadeBaniSigur(Number.POSITIVE_INFINITY, 1).ok).toBe(false);
      expect(scadeBaniSigur(10, 0.5).ok).toBe(false);
    });
  });
});

describe("Parsarea și formatarea sumelor", () => {
  describe("parseazaSumaInBani", () => {
    it("convertește exact sumele valide cu virgulă, punct, întregi și spații la capete", () => {
      expect(parseazaSumaInBani("0,01")).toEqual({ ok: true, valoare: 1 });
      expect(parseazaSumaInBani("0.1")).toEqual({ ok: true, valoare: 10 });
      expect(parseazaSumaInBani("19,99")).toEqual({ ok: true, valoare: 1999 });
      expect(parseazaSumaInBani("100")).toEqual({ ok: true, valoare: 10000 });
      expect(parseazaSumaInBani("  12,5  ")).toEqual({ ok: true, valoare: 1250 });
      expect(parseazaSumaInBani("007,05")).toEqual({ ok: true, valoare: 705 });
    });

    it("acceptă exact plafonul MAX_SUMA_BANI și respinge depășirea cu un ban", () => {
      const leiExact = Math.floor(MAX_SUMA_BANI / 100);
      const restBani = String(MAX_SUMA_BANI % 100).padStart(2, "0");
      expect(parseazaSumaInBani(`${leiExact},${restBani}`)).toEqual({
        ok: true,
        valoare: MAX_SUMA_BANI,
      });

      const pesteLimita = MAX_SUMA_BANI + 1;
      const leiPeste = Math.floor(pesteLimita / 100);
      const baniPeste = String(pesteLimita % 100).padStart(2, "0");
      const rezultatPeste = parseazaSumaInBani(`${leiPeste},${baniPeste}`);
      expect(rezultatPeste.ok).toBe(false);

      expect(parseazaSumaInBani("99999999999999999999").ok).toBe(false);
    });

    it("respinge zero, numere negative, expresii, notație științifică și > 2 zecimale", () => {
      const intrariInvalide = [
        "",
        "   ",
        "0",
        "0,00",
        "0.0",
        "-5",
        "-0,01",
        "+10",
        "0,10 + 0,20",
        "10+5",
        "1e2",
        "1e-2",
        "12,345",
        "12.345",
        "1.234,56",
        "1 000",
        "12,",
        ",50",
        "abc",
      ];

      for (const intrare of intrariInvalide) {
        const rezultat = parseazaSumaInBani(intrare);
        expect(rezultat.ok).toBe(false);
        if (!rezultat.ok) {
          expect(rezultat.eroare.trim().length).toBeGreaterThan(0);
        }
      }
    });
  });

  describe("formateazaBani", () => {
    it("formatează sume pozitive, negative și zero cu și fără semn", () => {
      expect(formateazaBani(0)).toBe("0,00 lei");
      expect(formateazaBani(0, { cuSemn: true })).toBe("0,00 lei");

      expect(formateazaBani(1)).toBe("0,01 lei");
      expect(formateazaBani(1999)).toBe("19,99 lei");
      expect(formateazaBani(1999, { cuSemn: true })).toBe("+19,99 lei");

      expect(formateazaBani(-1)).toBe("-0,01 lei");
      expect(formateazaBani(-1250)).toBe("-12,50 lei");
      expect(formateazaBani(-1250, { cuSemn: true })).toBe("-12,50 lei");
      expect(formateazaBani(-1250, { cuSemn: false })).toBe("-12,50 lei");
    });
  });
});

describe("Gestionarea membrilor", () => {
  describe("normalizeazaNumeMembru", () => {
    it("elimină spațiile marginale și normalizează majusculele", () => {
      expect(normalizeazaNumeMembru("  Ana  ")).toBe("ana");
      expect(normalizeazaNumeMembru("ANA")).toBe("ana");
      expect(normalizeazaNumeMembru("  Ștefan Pop  ")).toBe("ștefan pop");
      expect(normalizeazaNumeMembru("  șTeFaN pOp")).toBe("ștefan pop");
    });
  });

  describe("adaugaMembru", () => {
    it("respinge numele gol sau format doar din spații", () => {
      const stare = ingheataRecursiv(creeazaStareGoala());

      for (const numeInvalid of ["", "   ", "\t\n"]) {
        const rezultat = adaugaMembru(stare, numeInvalid, "m1");
        expect(rezultat.ok).toBe(false);
        if (!rezultat.ok) {
          expect(rezultat.eroare.trim().length).toBeGreaterThan(0);
        }
      }
    });

    it("detectează duplicatele indiferent de majuscule și spații marginale", () => {
      const stare = ingheataRecursiv<StareGrup>({
        versiune: STORAGE_VERSION,
        membri: [{ id: "m1", nume: "Ana" }],
        cheltuieli: [],
      });

      for (const numeDuplicat of ["ana", "  ANA  ", "  Ana"]) {
        const rezultat = adaugaMembru(stare, numeDuplicat, "m2");
        expect(rezultat.ok).toBe(false);
        if (!rezultat.ok) {
          expect(rezultat.eroare.trim().length).toBeGreaterThan(0);
        }
      }
    });

    it("impune un ID nou nevid și unic", () => {
      const stare = ingheataRecursiv<StareGrup>({
        versiune: STORAGE_VERSION,
        membri: [{ id: "m1", nume: "Ana" }],
        cheltuieli: [],
      });

      expect(adaugaMembru(stare, "Barbu", "").ok).toBe(false);
      expect(adaugaMembru(stare, "Barbu", "   ").ok).toBe(false);

      const idDuplicat = adaugaMembru(stare, "Barbu", "m1");
      expect(idDuplicat.ok).toBe(false);
      if (!idDuplicat.ok) {
        expect(idDuplicat.eroare.trim().length).toBeGreaterThan(0);
      }
    });

    it("păstrează ordinea membrilor, nu modifică starea primită și permite până la 12 membri", () => {
      let stare = ingheataRecursiv(creeazaStareGoala());

      for (let i = 1; i <= MAX_MEMBRI; i += 1) {
        const rezultat = adaugaMembru(stare, `  Coleg ${i}  `, `m${i}`);
        expect(rezultat.ok).toBe(true);
        if (rezultat.ok) {
          expect(rezultat.valoare).not.toBe(stare);
          expect(rezultat.valoare.membri).not.toBe(stare.membri);
          stare = ingheataRecursiv(rezultat.valoare);
        }
      }

      expect(stare.membri).toHaveLength(12);
      expect(stare.membri.map((m) => m.id)).toEqual([
        "m1",
        "m2",
        "m3",
        "m4",
        "m5",
        "m6",
        "m7",
        "m8",
        "m9",
        "m10",
        "m11",
        "m12",
      ]);
      expect(stare.membri[0].nume).toBe("Coleg 1");

      const alTreisprezecelea = adaugaMembru(stare, "Coleg 13", "m13");
      expect(alTreisprezecelea.ok).toBe(false);
      if (!alTreisprezecelea.ok) {
        expect(alTreisprezecelea.eroare.trim().length).toBeGreaterThan(0);
      }
    });
  });

  describe("stergeMembru", () => {
    it("șterge un membru neimplicat în cheltuieli, păstrând ordinea și imutabilitatea", () => {
      const stare = ingheataRecursiv<StareGrup>({
        versiune: STORAGE_VERSION,
        membri: [
          { id: "m1", nume: "Ana" },
          { id: "m2", nume: "Barbu" },
          { id: "m3", nume: "Carmen" },
        ],
        cheltuieli: [
          {
            id: "c1",
            descriere: "Cafea",
            sumaBani: 1000,
            platitorId: "m1",
            beneficiariIds: ["m1", "m3"],
          },
        ],
      });

      const rezultat = stergeMembru(stare, "m2");
      expect(rezultat.ok).toBe(true);
      if (rezultat.ok) {
        expect(rezultat.valoare).not.toBe(stare);
        expect(rezultat.valoare.membri).not.toBe(stare.membri);
        expect(rezultat.valoare.membri).toEqual([
          { id: "m1", nume: "Ana" },
          { id: "m3", nume: "Carmen" },
        ]);
      }
    });

    it("blochează ștergerea unui membru plătitor sau beneficiar (inclusiv cu cotă 0 bani)", () => {
      const stare = ingheataRecursiv<StareGrup>({
        versiune: STORAGE_VERSION,
        membri: [
          { id: "m1", nume: "Ana" },
          { id: "m2", nume: "Barbu" },
          { id: "m3", nume: "Carmen" },
        ],
        cheltuieli: [
          {
            id: "c1",
            descriere: "Rest 1 ban",
            sumaBani: 1,
            platitorId: "m1",
            // m2 este primul în grup (primește 1 ban), m3 primește 0 bani dar rămâne beneficiar.
            beneficiariIds: ["m2", "m3"],
          },
        ],
      });

      const stergePlatitor = stergeMembru(stare, "m1");
      expect(stergePlatitor.ok).toBe(false);
      if (!stergePlatitor.ok) {
        expect(stergePlatitor.eroare.toLowerCase()).toContain("cheltuiel");
      }

      const stergeBeneficiarZeroBani = stergeMembru(stare, "m3");
      expect(stergeBeneficiarZeroBani.ok).toBe(false);
      if (!stergeBeneficiarZeroBani.ok) {
        expect(stergeBeneficiarZeroBani.eroare.toLowerCase()).toContain("cheltuiel");
      }
    });

    it("returnează eroare explicită pentru un ID de membru inexistent", () => {
      const stare = ingheataRecursiv<StareGrup>({
        versiune: STORAGE_VERSION,
        membri: [{ id: "m1", nume: "Ana" }],
        cheltuieli: [],
      });

      const rezultat = stergeMembru(stare, "inexistent");
      expect(rezultat.ok).toBe(false);
      if (!rezultat.ok) {
        expect(rezultat.eroare.trim().length).toBeGreaterThan(0);
      }
    });
  });
});
