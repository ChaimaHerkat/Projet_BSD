// Vigenère + casseur, sans bibliothèque. À placer dans src/lib/ (ou à la suite de cryptobox.ts).

const A = 65;

/** Majuscules + accents retirés. Espaces, chiffres, ponctuation restent tels quels. */
export function normaliserVig(texte: string): string {
  return texte.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toUpperCase();
}

const estLettre = (c: string) => c >= "A" && c <= "Z";

function decaler(texte: string, cle: string, signe: 1 | -1): string {
  const k = [...normaliserVig(cle)].filter(estLettre).map((c) => c.charCodeAt(0) - A);
  if (k.length === 0) throw new Error("La clé doit contenir au moins une lettre.");
  let i = 0;
  let sortie = "";
  for (const c of normaliserVig(texte)) {
    if (estLettre(c)) {
      const decalage = k[i % k.length] ?? 0;
      sortie += String.fromCharCode((((c.charCodeAt(0) - A + signe * decalage) % 26) + 26) % 26 + A);
      i++; // la clé n'avance que sur les lettres
    } else {
      sortie += c; // recopié tel quel
    }
  }
  return sortie;
}

export const vigenereChiffrer = (texte: string, cle: string) => decaler(texte, cle, 1);
export const vigenereDechiffrer = (texte: string, cle: string) => decaler(texte, cle, -1);

const FREQ_FR = [
  7.64, 0.9, 3.26, 3.67, 14.72, 1.07, 0.87, 0.74, 7.53, 0.61, 0.05, 5.46, 2.97,
  7.1, 5.8, 2.52, 1.36, 6.69, 7.95, 7.24, 6.31, 1.84, 0.05, 0.43, 0.13, 0.33,
];

const lettresSeules = (texte: string) => [...normaliserVig(texte)].filter(estLettre).join("");

function indiceCoincidence(s: string): number {
  const n = s.length;
  if (n < 2) return 0;
  const cnt = new Array(26).fill(0);
  for (const c of s) cnt[c.charCodeAt(0) - A]++;
  let somme = 0;
  for (const v of cnt) somme += v * (v - 1);
  return somme / (n * (n - 1));
}

/** Longueur de clé inconnue : plus petite L dont l'indice de coïncidence moyen ressemble au français (~0,078). */
export function trouverLongueur(texte: string, max = 20, seuil = 0.07): number {
  const t = lettresSeules(texte);
  const scores: number[] = [];
  for (let L = 1; L <= max; L++) {
    let total = 0;
    for (let j = 0; j < L; j++) {
      let col = "";
      for (let p = j; p < t.length; p += L) col += t[p];
      total += indiceCoincidence(col);
    }
    scores[L] = total / L;
  }
  for (let L = 1; L <= max; L++) if ((scores[L] ?? 0) >= seuil) return L;
  let meilleur = 1;
  for (let L = 2; L <= max; L++) if ((scores[L] ?? 0) > (scores[meilleur] ?? 0)) meilleur = L;
  return meilleur;
}

/**
 * MÉTHODE DEMANDÉE (TP partie B) : clé de longueur L.
 * Pour chaque colonne, la lettre la plus fréquente est un E chiffré :
 * décalage = (lettre - E) mod 26, et la lettre de clé est la lettre de rang décalage (A = 0).
 */
export function casserVigenere(texte: string, L: number): string {
  const t = lettresSeules(texte);
  if (L < 1 || t.length < L) throw new Error("Texte trop court pour cette longueur de clé.");
  let cle = "";
  for (let j = 0; j < L; j++) {
    const freq = new Array(26).fill(0);
    for (let p = j; p < t.length; p += L) freq[t.charCodeAt(p) - A]++;
    const plusFrequente = freq.indexOf(Math.max(...freq)); // rang de la lettre la plus fréquente
    cle += String.fromCharCode(((plusFrequente - 4 + 26) % 26) + A); // 4 = rang de E
  }
  return cle;
}

/** OPTION : clé de longueur L par χ² (compare les fréquences de chaque colonne à celles du français). */
export function casserVigenereChi2(texte: string, L: number): string {
  const t = lettresSeules(texte);
  if (t.length < L) throw new Error("Texte trop court pour cette longueur de clé.");
  let cle = "";
  for (let j = 0; j < L; j++) {
    let col = "";
    for (let p = j; p < t.length; p += L) col += t[p];
    let meilleur = { chi: Infinity, s: 0 };
    for (let s = 0; s < 26; s++) {
      const cnt = new Array(26).fill(0);
      for (const c of col) cnt[(((c.charCodeAt(0) - A - s) % 26) + 26) % 26]++;
      let chi = 0;
      for (let i = 0; i < 26; i++) {
        const att = (col.length * (FREQ_FR[i] ?? 0.01)) / 100;
        chi += (cnt[i] - att) ** 2 / att;
      }
      if (chi < meilleur.chi) meilleur = { chi, s };
    }
    cle += String.fromCharCode(A + meilleur.s);
  }
  return cle;
}

/** Tout automatique : longueur inconnue -> clé -> texte clair. */
export function casserVigenereAuto(texte: string, chi2 = false) {
  const L = trouverLongueur(texte);
  const cle = chi2 ? casserVigenereChi2(texte, L) : casserVigenere(texte, L);
  return { L, cle, clair: vigenereDechiffrer(texte, cle) };
}