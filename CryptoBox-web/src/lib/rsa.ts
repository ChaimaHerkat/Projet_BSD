// RSA jouet codé à la main (TP3, partie A). Pas de bibliothèque RSA, pas de puissance modulaire toute faite.

const A = 65;

/** e est valable si aucun nombre de 2 à e ne divise à la fois e et phi. */
export function verifierE(e: number, phi: number): boolean {
  for (let k = 2; k <= e; k++) if (e % k === 0 && phi % k === 0) return false;
  return true;
}

/** Essaie d = 1, 2, 3... jusqu'à (e × d) mod phi = 1. */
export function trouverD(e: number, phi: number): number {
  for (let d = 1; d <= phi; d++) if ((e * d) % phi === 1) return d;
  throw new Error("Pas d'inverse : e n'est pas premier avec φ.");
}

export function fabriquerCles(p: number, q: number, e: number) {
  const n = p * q;
  const phi = (p - 1) * (q - 1);
  if (!verifierE(e, phi)) throw new Error("e n'est pas premier avec φ.");
  return { n, phi, d: trouverD(e, phi) };
}

/** r = 1, puis répéter e fois : r = (r × m) mod n. */
export function puissanceMod(m: number, e: number, n: number): number {
  let r = 1;
  if (n < 94906265) {
    for (let i = 0; i < e; i++) r = (r * m) % n; // r × m reste sous 2^53
    return r;
  }
  let rb = 1n;
  const mb = BigInt(m);
  const nb = BigInt(n);
  for (let i = 0; i < e; i++) rb = (rb * mb) % nb;
  return Number(rb);
}

export const chiffrer = (m: number, e: number, n: number) => puissanceMod(m, e, n);
export const dechiffrer = (c: number, d: number, n: number) => puissanceMod(c, d, n);

/** A = 0 ... Z = 25, une lettre = un nombre. */
export function motVersNombres(mot: string): number[] {
  return [...mot.toUpperCase()].filter((c) => c >= "A" && c <= "Z").map((c) => c.charCodeAt(0) - A);
}

export function nombresVersMot(nombres: number[]): string {
  return nombres.map((x) => (x >= 0 && x <= 25 ? String.fromCharCode(x + A) : "?")).join("");
}

export function chiffrerMot(mot: string, e: number, n: number): number[] {
  if (n <= 25) throw new Error("Il faut n > 25.");
  return motVersNombres(mot).map((m) => chiffrer(m, e, n));
}

export function dechiffrerMot(nombres: number[], d: number, n: number): string {
  return nombresVersMot(nombres.map((c) => dechiffrer(c, d, n)));
}

/** Casse RSA : cherche le plus petit diviseur de n (2, 3, 4...). */
export function trouverFacteurs(n: number): [number, number] {
  for (let k = 2; k * k <= n; k++) if (n % k === 0) return [k, n / k];
  throw new Error("n est premier : pas de facteurs.");
}

/** À partir de la clé publique (n, e) : retrouve p, q, φ puis d. */
export function casserRsa(n: number, e: number) {
  const [p, q] = trouverFacteurs(n);
  const phi = (p - 1) * (q - 1);
  return { p, q, phi, d: trouverD(e, phi) };
}

/** Test de primalité simple (pour avertir si p ou q ne sont pas premiers). */
export function estPremier(x: number): boolean {
  if (x < 2) return false;
  for (let k = 2; k * k <= x; k++) if (x % k === 0) return false;
  return true;
}
