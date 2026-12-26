import { describe, it, expect } from "vitest";
import * as V from "./vigenere";

const CLAIR =
  "LA SECURITE DES INFORMATIONS EST DEVENUE UN ENJEU IMPORTANT DANS LE MONDE NUMERIQUE. " +
  "LA CRYPTOGRAPHIE PERMET DE PROTEGER LES MESSAGES CONTRE LES ACCES NON AUTORISES. " +
  "LES ALGORITHMES DE CHIFFREMENT UTILISENT DES CLES POUR TRANSFORMER UN TEXTE CLAIR EN UN TEXTE INCOMPREHENSIBLE. " +
  "CHAQUE LETTRE DU MESSAGE EST DECALEE SELON UNE LETTRE DE LA CLE ET LA PERSONNE QUI CONNAIT LA CLE PEUT RETROUVER " +
  "LE MESSAGE ORIGINAL SANS AUCUNE DIFFICULTE ALORS QUE TOUTE AUTRE PERSONNE VOIT UN TEXTE SANS AUCUN SENS. " +
  "LES ETUDIANTS DE BIOINFORMATIQUE ETUDIENT AUSSI CES METHODES POUR COMPRENDRE LA SECURITE DES DONNEES BIOLOGIQUES " +
  "ET LA PROTECTION DES INFORMATIONS PERSONNELLES DES PATIENTS DANS LES HOPITAUX ET LES LABORATOIRES DE RECHERCHE.";

describe("Vigenère : chiffrement et déchiffrement", () => {
  it("ATTAQUE avec la clé CLE donne CEXCBYG", () => expect(V.vigenereChiffrer("ATTAQUE", "CLE")).toBe("CEXCBYG"));
  it("déchiffre CEXCBYG avec CLE", () => expect(V.vigenereDechiffrer("CEXCBYG", "CLE")).toBe("ATTAQUE"));
  it("aller-retour : déchiffrer(chiffrer(M)) = M", () => {
    const m = "RENDEZVOUS A MIDI";
    expect(V.vigenereDechiffrer(V.vigenereChiffrer(m, "SECRET"), "SECRET")).toBe(m);
  });
  it("recopie les non-lettres et la clé n'avance que sur les lettres", () =>
    expect(V.vigenereChiffrer("ATTAQUE A L'AUBE", "CLE")).toBe("CEXCBYG L P'CFFG"));
  it("retire les accents et passe en majuscules", () => expect(V.vigenereChiffrer("été", "A")).toBe("ETE"));
  it("accepte une clé en minuscules ou avec des caractères parasites", () =>
    expect(V.vigenereChiffrer("ATTAQUE", "c-l e")).toBe("CEXCBYG"));
  it("refuse une clé sans lettre", () => {
    expect(() => V.vigenereChiffrer("ATTAQUE", "")).toThrow("au moins une lettre");
    expect(() => V.vigenereChiffrer("ATTAQUE", "123")).toThrow("au moins une lettre");
  });
});

describe("Vigenère : cryptanalyse", () => {
  const chiffre = V.vigenereChiffrer(CLAIR, "ORANGE");

  it("détecte la longueur de clé 6", () => expect(V.trouverLongueur(chiffre)).toBe(6));
  it("méthode E : retrouve presque toute la clé (heuristique, pas de garantie)", () => {
    const cle = V.casserVigenere(chiffre, 6);
    expect(cle).toHaveLength(6);
    // Une colonne peut être mal estimée : on exige au moins 5 lettres sur 6.
    const exactes = [...cle].filter((c, i) => c === "ORANGE"[i]).length;
    expect(exactes).toBeGreaterThanOrEqual(5);
  });
  it("méthode χ² : retrouve la clé quand L est connue", () => expect(V.casserVigenereChi2(chiffre, 6)).toBe("ORANGE"));
  it("mode automatique (méthode E) : longueur détectée et clé de bonne longueur", () => {
    const r = V.casserVigenereAuto(chiffre);
    expect(r.L).toBe(6);
    expect(r.cle).toHaveLength(6);
  });
  it("mode automatique avec χ² : longueur inconnue → clé → texte clair", () => {
    const r = V.casserVigenereAuto(chiffre, true);
    expect(r.L).toBe(6);
    expect(r.cle).toBe("ORANGE");
    expect(r.clair).toBe(CLAIR);
  });
  it("refuse un texte plus court que la longueur de clé", () => {
    expect(() => V.casserVigenere("AB", 5)).toThrow("Texte trop court");
    expect(() => V.casserVigenereChi2("AB", 5)).toThrow("Texte trop court");
  });
});