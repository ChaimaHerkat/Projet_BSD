import { describe, it, expect } from "vitest";
import * as R from "./rsa";

describe("RSA jouet : clés", () => {
  it("p=5, q=11, e=3 donne n=55, φ=40, d=27", () => {
    expect(R.fabriquerCles(5, 11, 3)).toEqual({ n: 55, phi: 40, d: 27 });
  });
  it("vérifie que (e × d) mod φ = 1", () => {
    const { phi, d } = R.fabriquerCles(5, 11, 3);
    expect((3 * d) % phi).toBe(1);
  });
  it("verifierE : 3 est valable avec φ=40, 4 et 5 ne le sont pas", () => {
    expect(R.verifierE(3, 40)).toBe(true);
    expect(R.verifierE(4, 40)).toBe(false);
    expect(R.verifierE(5, 40)).toBe(false);
  });
  it("refuse un e non premier avec φ", () => expect(() => R.fabriquerCles(5, 11, 4)).toThrow("premier avec φ"));
  it("trouverD lève une erreur sans inverse", () => expect(() => R.trouverD(4, 40)).toThrow("Pas d'inverse"));
  it("estPremier", () => {
    expect([2, 3, 5, 11, 97].every(R.estPremier)).toBe(true);
    expect([0, 1, 4, 55].some(R.estPremier)).toBe(false);
  });
});

describe("RSA jouet : chiffrement et déchiffrement", () => {
  it("puissanceMod calcule mᵉ mod n", () => {
    expect(R.puissanceMod(18, 3, 55)).toBe(2);
    expect(R.puissanceMod(3, 3, 55)).toBe(27);
  });
  it("BSD → 1 2 27", () => expect(R.chiffrerMot("BSD", 3, 55)).toEqual([1, 2, 27]));
  it("1 2 27 avec d=27 → BSD", () => expect(R.dechiffrerMot([1, 2, 27], 27, 55)).toBe("BSD"));
  it("aller-retour sur tout l'alphabet", () => {
    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const { n, d } = { n: 55, d: 27 };
    expect(R.dechiffrerMot(R.chiffrerMot(alphabet, 3, n), d, n)).toBe(alphabet);
  });
  it("convertit mots et nombres (A=0 … Z=25), ignore les non-lettres", () => {
    expect(R.motVersNombres("bsd !")).toEqual([1, 18, 3]);
    expect(R.nombresVersMot([1, 18, 3])).toBe("BSD");
    expect(R.nombresVersMot([26, -1])).toBe("??");
  });
  it("refuse n ≤ 25 pour chiffrer un mot", () => expect(() => R.chiffrerMot("BSD", 3, 25)).toThrow("n > 25"));
  it("grands modules (BigInt) : même résultat qu'un calcul exact", () => {
    const n = 100_000_007; // > 94 906 265 : chemin BigInt
    const attendu = Number(BigInt(12345) ** BigInt(7) % BigInt(n));
    expect(R.puissanceMod(12345, 7, n)).toBe(attendu);
  });
});

describe("RSA jouet : cassage", () => {
  it("trouverFacteurs(55) = [5, 11]", () => expect(R.trouverFacteurs(55)).toEqual([5, 11]));
  it("trouverFacteurs refuse un nombre premier", () => expect(() => R.trouverFacteurs(53)).toThrow("premier"));
  it("casserRsa(55, 3) retrouve p, q, φ et d", () =>
    expect(R.casserRsa(55, 3)).toEqual({ p: 5, q: 11, phi: 40, d: 27 }));
  it("le d retrouvé déchiffre le message intercepté", () => {
    const { d } = R.casserRsa(55, 3);
    expect(R.dechiffrerMot([1, 2, 27], d, 55)).toBe("BSD");
  });
});
