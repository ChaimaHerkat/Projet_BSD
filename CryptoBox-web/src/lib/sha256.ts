// Empreintes SHA-256 (TP3, partie B) avec la bibliothèque standard du navigateur (Web Crypto).

function enHex(buf: ArrayBuffer): string {
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");
}

export async function sha256Octets(donnees: ArrayBuffer): Promise<string> {
  if (!globalThis.crypto?.subtle) throw new Error("SHA-256 indisponible : ouvrez le site en localhost ou en HTTPS.");
  return enHex(await globalThis.crypto.subtle.digest("SHA-256", donnees));
}

export async function sha256Texte(texte: string): Promise<string> {
  const octets = new TextEncoder().encode(texte);
  return sha256Octets(octets.buffer.slice(octets.byteOffset, octets.byteOffset + octets.byteLength) as ArrayBuffer);
}

export async function sha256Fichier(fichier: File): Promise<string> {
  return sha256Octets(await fichier.arrayBuffer());
}

/** true si les deux fichiers ont la même empreinte (identiques), false sinon (modifiés). */
export async function memesFichiers(f1: File, f2: File): Promise<boolean> {
  return (await sha256Fichier(f1)) === (await sha256Fichier(f2));
}
