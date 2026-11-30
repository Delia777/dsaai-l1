import { describe, expect, it } from "vitest";

describe("configurarea fusului orar în Vitest", () => {
  it("rulează procesul de testare în fusul orar Europe/Bucharest", () => {
    expect(process.env.TZ).toBe("Europe/Bucharest");
    expect(Intl.DateTimeFormat().resolvedOptions().timeZone).toBe(
      "Europe/Bucharest",
    );

    const miezulNoptiiIarna = new Date("2026-11-29T22:15:00.000Z");
    expect(miezulNoptiiIarna.getFullYear()).toBe(2026);
    expect(miezulNoptiiIarna.getMonth()).toBe(10);
    expect(miezulNoptiiIarna.getDate()).toBe(30);
    expect(miezulNoptiiIarna.getHours()).toBe(0);

    const miezulNoptiiVara = new Date("2026-07-14T22:30:00.000Z");
    expect(miezulNoptiiVara.getFullYear()).toBe(2026);
    expect(miezulNoptiiVara.getMonth()).toBe(6);
    expect(miezulNoptiiVara.getDate()).toBe(15);
    expect(miezulNoptiiVara.getHours()).toBe(1);
  });
});
