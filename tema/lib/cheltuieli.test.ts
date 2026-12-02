import { describe, expect, it } from "vitest";
import {
  MAX_MEMBRI,
  MAX_SUMA_BANI,
  STORAGE_VERSION,
  type StareGrup,
  adaugaCheltuiala,
  adaugaMembru,
  adunaBaniSigur,
  creeazaStareGoala,
  esteIntregSigur,
  formateazaBani,
  imparteSumaEgal,
  normalizeazaNumeMembru,
  parseazaSumaInBani,
  scadeBaniSigur,
  stergeCheltuiala,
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

describe("Gestionarea cheltuielilor și împărțirea egală", () => {
  describe("imparteSumaEgal", () => {
    it("împarte 1 ban la 2 și 3 beneficiari, păstrând suma totală", () => {
      const laDoi = imparteSumaEgal(1, ["m1", "m2"], ["m1", "m2"]);
      expect(laDoi).toEqual({ ok: true, valoare: { m1: 1, m2: 0 } });

      const laTrei = imparteSumaEgal(1, ["m1", "m2", "m3"], ["m1", "m2", "m3"]);
      expect(laTrei).toEqual({ ok: true, valoare: { m1: 1, m2: 0, m3: 0 } });
    });

    it("împarte exact 1000 bani la 3 (334, 333, 333) și 100 bani la 6 (17, 17, 17, 17, 16, 16)", () => {
      const zeceLei = imparteSumaEgal(1000, ["m1", "m2", "m3"], ["m1", "m2", "m3"]);
      expect(zeceLei).toEqual({
        ok: true,
        valoare: { m1: 334, m2: 333, m3: 333 },
      });

      const ord = ["m1", "m2", "m3", "m4", "m5", "m6"];
      const unLeu = imparteSumaEgal(100, ord, ord);
      expect(unLeu).toEqual({
        ok: true,
        valoare: { m1: 17, m2: 17, m3: 17, m4: 17, m5: 16, m6: 16 },
      });
    });

    it("distribuie restul după ordinea grupului, independent de ordinea bifării, și alocă 0 neparticipanților", () => {
      const ordineGrup = ingheataRecursiv(["m1", "m2", "m3", "m4"]);
      const beneficiariBifati = ingheataRecursiv(["m4", "m2", "m3"]);

      const rezultat = imparteSumaEgal(1000, beneficiariBifati, ordineGrup);
      expect(rezultat).toEqual({
        ok: true,
        valoare: {
          m1: 0,
          m2: 334,
          m3: 333,
          m4: 333,
        },
      });

      const unBan = imparteSumaEgal(1, ["m4", "m2"], ordineGrup);
      expect(unBan).toEqual({
        ok: true,
        valoare: {
          m1: 0,
          m2: 1,
          m3: 0,
          m4: 0,
        },
      });

      if (rezultat.ok) {
        const sumaCote = Object.values(rezultat.valoare).reduce((a, b) => a + b, 0);
        expect(sumaCote).toBe(1000);
      }
    });

    it("respinge sume invalide și liste de beneficiari sau ordine invalide", () => {
      const ordine = ["m1", "m2", "m3"];

      expect(imparteSumaEgal(0, ["m1"], ordine).ok).toBe(false);
      expect(imparteSumaEgal(-100, ["m1"], ordine).ok).toBe(false);
      expect(imparteSumaEgal(10.5, ["m1"], ordine).ok).toBe(false);
      expect(imparteSumaEgal(Number.NaN, ["m1"], ordine).ok).toBe(false);

      expect(imparteSumaEgal(100, [], ordine).ok).toBe(false);
      expect(imparteSumaEgal(100, ["m1", "m1"], ordine).ok).toBe(false);
      expect(imparteSumaEgal(100, ["m1", "inexistent"], ordine).ok).toBe(false);
      expect(imparteSumaEgal(100, ["m1"], ["m1", "m1"]).ok).toBe(false);
    });
  });

  describe("adaugaCheltuiala", () => {
    const stareBaza = (): StareGrup =>
      ingheataRecursiv<StareGrup>({
        versiune: STORAGE_VERSION,
        membri: [
          { id: "m1", nume: "Ana" },
          { id: "m2", nume: "Barbu" },
          { id: "m3", nume: "Carmen" },
        ],
        cheltuieli: [],
      });

    it("adaugă imutabil o cheltuială validă și normalizează beneficiarii în ordinea grupului", () => {
      const stare = stareBaza();
      const input = ingheataRecursiv({
        id: "c1",
        descriere: "  Cină echipă  ",
        sumaBani: 1000,
        platitorId: "m1",
        beneficiariIds: ["m3", "m2"],
      });

      const rezultat = adaugaCheltuiala(stare, input);
      expect(rezultat.ok).toBe(true);
      if (rezultat.ok) {
        expect(rezultat.valoare).not.toBe(stare);
        expect(rezultat.valoare.cheltuieli).not.toBe(stare.cheltuieli);
        expect(rezultat.valoare.cheltuieli).toEqual([
          {
            id: "c1",
            descriere: "Cină echipă",
            sumaBani: 1000,
            platitorId: "m1",
            beneficiariIds: ["m2", "m3"],
          },
        ]);
      }
    });

    it("respinge sume invalide, peste plafon, plătitor inexistent și beneficiari invalizi", () => {
      const stare = stareBaza();

      expect(
        adaugaCheltuiala(stare, {
          id: "c1",
          descriere: "Zero",
          sumaBani: 0,
          platitorId: "m1",
          beneficiariIds: ["m1"],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stare, {
          id: "c1",
          descriere: "Negativ",
          sumaBani: -50,
          platitorId: "m1",
          beneficiariIds: ["m1"],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stare, {
          id: "c1",
          descriere: "Float",
          sumaBani: 12.5,
          platitorId: "m1",
          beneficiariIds: ["m1"],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stare, {
          id: "c1",
          descriere: "Peste plafon",
          sumaBani: MAX_SUMA_BANI + 1,
          platitorId: "m1",
          beneficiariIds: ["m1"],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stare, {
          id: "c1",
          descriere: "Plătitor lipsă",
          sumaBani: 100,
          platitorId: "mx",
          beneficiariIds: ["m1"],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stare, {
          id: "c1",
          descriere: "Fără beneficiari",
          sumaBani: 100,
          platitorId: "m1",
          beneficiariIds: [],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stare, {
          id: "c1",
          descriere: "Beneficiari duplicați",
          sumaBani: 100,
          platitorId: "m1",
          beneficiariIds: ["m1", "m1"],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stare, {
          id: "c1",
          descriere: "Beneficiar inexistent",
          sumaBani: 100,
          platitorId: "m1",
          beneficiariIds: ["m1", "mx"],
        }).ok
      ).toBe(false);
    });

    it("impune ID de cheltuială nevid și unic", () => {
      const stareCuOCheltuiala = ingheataRecursiv<StareGrup>({
        ...stareBaza(),
        cheltuieli: [
          {
            id: "c1",
            descriere: "Prânz",
            sumaBani: 500,
            platitorId: "m1",
            beneficiariIds: ["m1", "m2"],
          },
        ],
      });

      expect(
        adaugaCheltuiala(stareCuOCheltuiala, {
          id: "",
          descriere: "Gol",
          sumaBani: 100,
          platitorId: "m1",
          beneficiariIds: ["m1"],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stareCuOCheltuiala, {
          id: "   ",
          descriere: "Spații",
          sumaBani: 100,
          platitorId: "m1",
          beneficiariIds: ["m1"],
        }).ok
      ).toBe(false);

      expect(
        adaugaCheltuiala(stareCuOCheltuiala, {
          id: "c1",
          descriere: "Duplicat",
          sumaBani: 100,
          platitorId: "m1",
          beneficiariIds: ["m1"],
        }).ok
      ).toBe(false);
    });

    it("protejează totalizarea împotriva depășirilor folosind sume individuale valide", () => {
      // Folosim o limită injectată a totalului cumulat pentru a izola depășirea la totalizare
      // fără milioane de cheltuieli și fără sume individuale invalide peste MAX_SUMA_BANI.
      const stareLaLimita = ingheataRecursiv<StareGrup>({
        ...stareBaza(),
        cheltuieli: [
          {
            id: "c1",
            descriere: "Cheltuială validă maximă",
            sumaBani: MAX_SUMA_BANI,
            platitorId: "m1",
            beneficiariIds: ["m1", "m2"],
          },
        ],
      });

      const depasireTotal = adaugaCheltuiala(
        stareLaLimita,
        {
          id: "c2",
          descriere: "Un ban peste totalul sigur configurat",
          sumaBani: 1,
          platitorId: "m2",
          beneficiariIds: ["m1", "m2"],
        },
        { limitaTotalBani: MAX_SUMA_BANI }
      );

      expect(depasireTotal.ok).toBe(false);
      if (!depasireTotal.ok) {
        expect(depasireTotal.eroare.trim().length).toBeGreaterThan(0);
      }
    });
  });

  describe("stergeCheltuiala", () => {
    it("șterge imutabil o cheltuială existentă și păstrează ordinea celorlalte", () => {
      const stare = ingheataRecursiv<StareGrup>({
        versiune: STORAGE_VERSION,
        membri: [
          { id: "m1", nume: "Ana" },
          { id: "m2", nume: "Barbu" },
        ],
        cheltuieli: [
          {
            id: "c1",
            descriere: "Cafea",
            sumaBani: 500,
            platitorId: "m1",
            beneficiariIds: ["m1", "m2"],
          },
          {
            id: "c2",
            descriere: "Apă",
            sumaBani: 300,
            platitorId: "m2",
            beneficiariIds: ["m1", "m2"],
          },
        ],
      });

      const rezultat = stergeCheltuiala(stare, "c1");
      expect(rezultat.ok).toBe(true);
      if (rezultat.ok) {
        expect(rezultat.valoare).not.toBe(stare);
        expect(rezultat.valoare.cheltuieli).not.toBe(stare.cheltuieli);
        expect(rezultat.valoare.cheltuieli.map((c) => c.id)).toEqual(["c2"]);
      }
    });

    it("returnează eroare explicită pentru un ID de cheltuială inexistent", () => {
      const stare = ingheataRecursiv(creeazaStareGoala());
      const rezultat = stergeCheltuiala(stare, "inexistent");

      expect(rezultat.ok).toBe(false);
      if (!rezultat.ok) {
        expect(rezultat.eroare.trim().length).toBeGreaterThan(0);
      }
    });
  });
});
