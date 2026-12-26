import { describe, it, expect } from "vitest";
import * as H from "./sha256";

const ABC = "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad";
const VIDE = "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855";

// Fichier minimal pour les tests (ne dépend pas de l'implémentation de File de l'environnement).
const faux = (texte: string) => {
  const o = new TextEncoder().encode(texte);
  return { arrayBuffer: async () => o.buffer.slice(o.byteOffset, o.byteOffset + o.byteLength) } as unknown as File;
};

describe("SHA-256", () => {
  it("abc", async () => expect(await H.sha256Texte("abc")).toBe(ABC));
  it("texte vide", async () => expect(await H.sha256Texte("")).toBe(VIDE));
  it("64 caractères hexadécimaux", async () => expect(await H.sha256Texte("CryptoBox")).toMatch(/^[0-9a-f]{64}$/));
  it("une petite modification change l'empreinte", async () =>
    expect(await H.sha256Texte("abc")).not.toBe(await H.sha256Texte("abd")));
  it("empreinte d'un fichier = empreinte de son contenu", async () => expect(await H.sha256Fichier(faux("abc"))).toBe(ABC));
  it("deux fichiers identiques", async () => expect(await H.memesFichiers(faux("abc"), faux("abc"))).toBe(true));
  it("deux fichiers modifiés", async () => expect(await H.memesFichiers(faux("abc"), faux("abC"))).toBe(false));
});

describe("SHA-256 : bonus mot de passe", () => {
  it("retrouve un mot de passe de 4 lettres à partir de son empreinte", async () => {
    expect(await H.retrouverMotDePasse(await H.sha256Texte("AAAB"))).toBe("AAAB");
  });
  it("accepte une empreinte en majuscules avec espaces", async () => {
    const h = (await H.sha256Texte("AABC")).toUpperCase();
    expect(await H.retrouverMotDePasse(`  ${h} `)).toBe("AABC");
  });
  it("signale la progression", async () => {
    const appels: number[] = [];
    await H.retrouverMotDePasse(await H.sha256Texte("AABA"), (e) => appels.push(e));
    expect(appels.length).toBeGreaterThan(0);
  });
});