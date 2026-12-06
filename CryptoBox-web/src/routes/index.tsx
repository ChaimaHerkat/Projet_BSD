import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useMemo, useRef, useState } from "react";
import { Copy, Dices, KeyRound, Lock, LockOpen, ShieldCheck, Shuffle, Columns3, Search, Layers, Plus, X, Key, Binary, Fingerprint } from "lucide-react";
import { toast } from "sonner";
import { Toaster } from "@/components/ui/sonner";
import * as C from "@/lib/cryptobox";
import * as V from "@/lib/vigenere";
import * as R from "@/lib/rsa";
import * as H from "@/lib/sha256";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "CryptoBox — Chiffrement classique" },
      { name: "description", content: "Chiffrez et déchiffrez avec César, substitution, transposition et multi-couches, plus force brute automatique." },
      { property: "og:title", content: "CryptoBox — Chiffrement classique" },
      { property: "og:description", content: "César, substitution, transposition par colonnes, multi-couches et force brute, dans le navigateur." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

type Algo = "cesar" | "substitution" | "transposition" | "vigenere" | "rsa" | "sha256" | "multi";
type Mode = "chiffrer" | "dechiffrer" | "brute";

const ALGOS: { id: Algo; label: string; desc: string; icon: typeof Lock }[] = [
  { id: "cesar", label: "César", desc: "C = (M + k) mod 26", icon: KeyRound },
  { id: "substitution", label: "Substitution", desc: "Alphabet de 26 lettres", icon: Shuffle },
  { id: "transposition", label: "Transposition", desc: "Colonnes par mot-clé", icon: Columns3 },
  { id: "vigenere", label: "Vigenère", desc: "Clé répétée sur les lettres", icon: Key },
  { id: "rsa", label: "RSA jouet", desc: "c = mᵉ mod n", icon: Binary },
  { id: "sha256", label: "SHA-256", desc: "Empreinte de 256 bits", icon: Fingerprint },
  { id: "multi", label: "Multi-couches", desc: "Couches enchaînées", icon: Layers },
];

function Index() {
  const [algo, setAlgo] = useState<Algo>("cesar");
  const [mode, setMode] = useState<Mode>("chiffrer");
  const [texte, setTexte] = useState("");
  const [garder, setGarder] = useState(false);
  const [kStr, setKStr] = useState("");
  const k = parseInt(kStr, 10);
  const [cleSub, setCleSub] = useState("");
  const [mot, setMot] = useState("");
  const [cleVig, setCleVig] = useState("");
  const [longueur, setLongueur] = useState("");
  const [chi2, setChi2] = useState(false); // option : méthode χ² (par défaut : lettre la plus fréquente = E)
  const [tout, setTout] = useState(false);

  const effectiveMode: Mode = algo !== "cesar" && algo !== "vigenere" && mode === "brute" ? "chiffrer" : mode;

  const { resultat, erreur, brute } = useMemo(() => {
    const vide = { resultat: "", erreur: "", brute: null };
    if (!texte.trim()) return vide;
    if (algo === "cesar" && effectiveMode !== "brute" && Number.isNaN(k)) return vide;
    if (algo === "substitution" && !cleSub.trim()) return vide;
    if (algo === "transposition" && !mot.trim()) return vide;
    if (algo === "vigenere" && (effectiveMode === "brute" || !cleVig.trim())) return vide;
    try {
      if (algo === "cesar") {
        if (effectiveMode === "brute") return { resultat: "", erreur: "", brute: C.cesarForceBruteClassee(texte, garder) };
        return { resultat: effectiveMode === "chiffrer" ? C.cesarChiffrer(texte, k, garder) : C.cesarDechiffrer(texte, k, garder), erreur: "", brute: null };
      }
      if (algo === "vigenere")
        return { resultat: effectiveMode === "chiffrer" ? V.vigenereChiffrer(texte, cleVig) : V.vigenereDechiffrer(texte, cleVig), erreur: "", brute: null };
      if (algo === "substitution")
        return { resultat: effectiveMode === "chiffrer" ? C.substitutionChiffrer(texte, cleSub, garder) : C.substitutionDechiffrer(texte, cleSub, garder), erreur: "", brute: null };
      return { resultat: effectiveMode === "chiffrer" ? C.transpositionChiffrer(texte, mot, garder) : C.transpositionDechiffrer(texte, mot, garder), erreur: "", brute: null };
    } catch (e) {
      return { resultat: "", erreur: (e as Error).message, brute: null };
    }
  }, [algo, effectiveMode, texte, garder, k, cleSub, mot, cleVig]);

  // Casseur de Vigenère : texte (+ longueur L facultative) -> clé + texte déchiffré
  const casseur = useMemo(() => {
    if (algo !== "vigenere" || effectiveMode !== "brute") return null;
    if (!texte.trim()) return null;
    const saisie = parseInt(longueur, 10);
    const auto = Number.isNaN(saisie) || saisie < 1; // champ vide => longueur inconnue
    const nb = V.normaliserVig(texte).replace(/[^A-Z]/g, "").length;
    if (nb < 2) return null;
    const L = auto ? V.trouverLongueur(texte) : saisie;
    try {
      const cle = chi2 ? V.casserVigenereChi2(texte, L) : V.casserVigenere(texte, L);
      return { cle, clair: V.vigenereDechiffrer(texte, cle), nb, L, auto, erreur: "" };
    } catch (e) {
      return { cle: "", clair: "", nb, L, auto, erreur: (e as Error).message };
    }
  }, [algo, effectiveMode, texte, longueur, chi2]);

  const prepare = C.preparer(texte, garder);
  const copier = (t: string) => { navigator.clipboard.writeText(t); toast.success("Copié dans le presse-papiers"); };

  const modes: { id: Mode; label: string; icon: typeof Lock }[] = [
    { id: "chiffrer", label: "Chiffrer", icon: Lock },
    { id: "dechiffrer", label: "Déchiffrer", icon: LockOpen },
    ...(algo === "cesar" ? [{ id: "brute" as Mode, label: "Force brute", icon: Search }] : algo === "vigenere" ? [{ id: "brute" as Mode, label: "Casseur", icon: Search }] : []),
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 md:py-14">
      <Toaster />
      <header className="mb-10 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
        <div>
          <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-border bg-card/60 px-3 py-1 font-mono text-xs text-muted-foreground">
            <ShieldCheck className="h-3.5 w-3.5 text-primary" /> Algorithmes codés à la main · SHA-256 via la bibliothèque standard
          </div>
          <h1 className="text-4xl font-bold tracking-tight md:text-5xl">
            Crypto<span className="text-primary">Box</span>
          </h1>
          <p className="mt-2 max-w-xl text-muted-foreground">Chiffrement classique, Vigenère, RSA jouet, empreintes SHA-256 et challenge multi-couches.</p>
        </div>
      </header>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <aside className="space-y-2">
          <p className="mb-3 font-mono text-xs uppercase tracking-widest text-muted-foreground">Algorithme</p>
          {ALGOS.map((a) => {
            const Icon = a.icon;
            const active = algo === a.id;
            return (
              <button key={a.id} onClick={() => setAlgo(a.id)}
                className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left transition-all ${active ? "border-primary/60 bg-accent shadow-glow" : "border-border bg-card/60 hover:border-primary/30 hover:bg-card"}`}>
                <span className={`grid h-9 w-9 place-items-center rounded-lg ${active ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}><Icon className="h-4 w-4" /></span>
                <span>
                  <span className="block font-semibold">{a.label}</span>
                  <span className="block font-mono text-xs text-muted-foreground">{a.desc}</span>
                </span>
              </button>
            );
          })}
          {algo === "rsa" ? (
            <div className="mt-6 rounded-xl border border-border bg-card/40 p-4 text-sm text-muted-foreground">
              A = 0 … Z = 25, chaque lettre est chiffrée seule. <span className="font-mono text-foreground">p = 5, q = 11, e = 3 : n = 55, d = 27</span> · <span className="font-mono text-primary">BSD → 1 2 27</span>
            </div>
          ) : algo === "sha256" ? (
            <div className="mt-6 rounded-xl border border-border bg-card/40 p-4 text-sm text-muted-foreground">
              Hacher n'est pas chiffrer : pas de clé, pas de retour en arrière. <span className="font-mono text-foreground">abc</span> → <span className="font-mono text-primary">ba7816bf…15ad</span>
            </div>
          ) : algo === "vigenere" ? (
            <div className="mt-6 rounded-xl border border-border bg-card/40 p-4 text-sm text-muted-foreground">
              Majuscules sans accents. Espaces, chiffres et ponctuation sont recopiés tels quels, et la clé n'avance que sur les lettres. <span className="font-mono text-foreground">Clé CLE : ATTAQUE A L'AUBE</span> → <span className="font-mono text-primary">CEXCBYG L P'CFFG</span>
            </div>
          ) : (
            <div className="mt-6 rounded-xl border border-border bg-card/40 p-4 text-sm text-muted-foreground">
              Le texte est normalisé en majuscules A–Z, sans espaces ni accents. <span className="font-mono text-foreground">Été à Paris !</span> → <span className="font-mono text-primary">ETEAPARIS</span>
            </div>
          )}
        </aside>

        <main className="space-y-6">
          {algo === "multi" ? (
            <MultiCouches />
          ) : algo === "rsa" ? (
            <RsaPanel />
          ) : algo === "sha256" ? (
            <HashPanel />
          ) : (
            <>
              <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur">
                <div className="mb-5 inline-flex rounded-lg border border-border bg-secondary p-1">
                  {modes.map((m) => {
                    const Icon = m.icon;
                    return (
                      <button key={m.id} onClick={() => setMode(m.id)}
                        className={`flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${effectiveMode === m.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                        <Icon className="h-4 w-4" /> {m.label}
                      </button>
                    );
                  })}
                </div>

                <label className="mb-2 block text-sm font-medium">{effectiveMode === "chiffrer" ? "Message" : "Texte chiffré"}</label>
                <textarea value={texte} onChange={(e) => setTexte(e.target.value)} rows={4} placeholder="Écrivez votre message ici…"
                  className="w-full resize-y rounded-xl border border-input bg-background/60 p-4 font-mono text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30" />
                {algo === "vigenere" ? (
                  <p className="mt-2 font-mono text-xs text-muted-foreground">
                    Lettres : {V.normaliserVig(texte).replace(/[^A-Z]/g, "").length}
                  </p>
                ) : (
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
                  <span className="font-mono">Pris en compte ({prepare.length}) : {prepare.slice(0, 60)}{prepare.length > 60 ? "…" : ""}</span>
                  <label className="flex cursor-pointer items-center gap-2">
                    <input type="checkbox" checked={garder} onChange={(e) => setGarder(e.target.checked)} className="accent-primary" />
                    Conserver les espaces et la ponctuation
                  </label>
                </div>
                )}

                {effectiveMode !== "brute" && (
                  <div className="mt-5">
                    {algo === "cesar" && (
                      <Field label="Clé k">
                        <input type="number" value={kStr} onChange={(e) => setKStr(e.target.value)} placeholder="Ex : 3" className="input-field w-32" />
                      </Field>
                    )}
                    {algo === "substitution" && (
                      <Field label="Clé (26 lettres)">
                        <div className="flex gap-2">
                          <input value={cleSub} onChange={(e) => setCleSub(e.target.value.toUpperCase())} placeholder="Ex : QWERTYUIOPASDFGHJKLZXCVBNM" className="input-field flex-1 tracking-widest" />
                          <button onClick={() => setCleSub(C.cleAleatoire())} className="btn-ghost"><Dices className="h-4 w-4" /> Aléatoire</button>
                        </div>
                      </Field>
                    )}
                    {algo === "vigenere" && (
                      <Field label="Clé">
                        <input value={cleVig} onChange={(e) => setCleVig(e.target.value.toUpperCase())} placeholder="Ex : CLE" className="input-field w-60 tracking-widest" />
                      </Field>
                    )}
                    {algo === "transposition" && (
                      <Field label="Mot-clé">
                        <input value={mot} onChange={(e) => setMot(e.target.value.toUpperCase())} placeholder="Ex : PORTE" className="input-field w-60 tracking-widest" />
                      </Field>
                    )}
                  </div>
                )}
                {algo === "vigenere" && effectiveMode === "brute" && (
                  <div className="mt-5">
                    <Field label="Longueur de la clé (L) — facultatif">
                      <input type="number" min={1} value={longueur} onChange={(e) => setLongueur(e.target.value)} placeholder="Laisser vide = inconnue" className="input-field w-56" />
                    </Field>
                    {casseur && casseur.auto && (
                      <p className="mt-2 text-sm text-primary">Longueur détectée automatiquement : L = {casseur.L}</p>
                    )}
                    <label className="mt-3 flex cursor-pointer items-center gap-2 text-sm">
                      <input type="checkbox" checked={chi2} onChange={(e) => setChi2(e.target.checked)} className="accent-primary" />
                      Utiliser la méthode χ² (option)
                    </label>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Méthode par défaut : la lettre la plus fréquente de chaque colonne est un E chiffré. Le texte doit être assez long (environ 400 mots) pour que la fréquence des lettres soit fiable.
                    </p>
                  </div>
                )}
              </section>

              {algo === "vigenere" && effectiveMode === "brute" ? (
                casseur && (
                  <section className="rounded-2xl border border-primary/30 bg-card/80 p-6 shadow-glow">
                    <p className="mb-2 font-mono text-xs uppercase tracking-widest text-primary">Clé trouvée</p>
                    {casseur.erreur ? (
                      <p className="text-sm text-destructive">{casseur.erreur}</p>
                    ) : (
                      <>
                        <div className="flex flex-wrap items-center gap-3">
                          <span className="rounded-lg bg-primary px-3 py-1 font-mono text-lg font-bold tracking-widest text-primary-foreground">{casseur.cle}</span>
                          <span className="font-mono text-sm text-muted-foreground">L = {casseur.L}</span>
                          <button onClick={() => copier(casseur.cle)} className="btn-ghost"><Copy className="h-4 w-4" /> Copier la clé</button>
                        </div>
                        {casseur.nb < 60 * casseur.L && (
                          <p className="mt-3 text-sm text-destructive">Texte court pour L = {casseur.L} : la clé trouvée peut être fausse.</p>
                        )}
                        <div className="mb-2 mt-5 flex items-center justify-between">
                          <p className="font-mono text-xs uppercase tracking-widest text-primary">Texte déchiffré</p>
                          <button onClick={() => copier(casseur.clair)} className="btn-ghost"><Copy className="h-4 w-4" /> Copier</button>
                        </div>
                        <p className="whitespace-pre-wrap break-words font-mono text-sm leading-relaxed">{casseur.clair}</p>
                      </>
                    )}
                  </section>
                )
              ) : effectiveMode !== "brute" ? (
                <section className="rounded-2xl border border-primary/30 bg-card/80 p-6 shadow-glow">
                  <div className="mb-3 flex items-center justify-between">
                    <p className="font-mono text-xs uppercase tracking-widest text-primary">Résultat</p>
                    {resultat && <button onClick={() => copier(resultat)} className="btn-ghost"><Copy className="h-4 w-4" /> Copier</button>}
                  </div>
                  {erreur ? <p className="text-sm text-destructive">{erreur}</p> :
                    <p className="break-all font-mono text-2xl font-semibold tracking-wider">{resultat || <span className="text-muted-foreground">—</span>}</p>}
                  {algo === "transposition" && !erreur && <Grille texte={effectiveMode === "chiffrer" ? C.preparer(texte, garder) : resultat} mot={mot} />}
                </section>
              ) : brute && (
                <section className="rounded-2xl border border-primary/30 bg-card/80 p-6 shadow-glow">
                  <p className="mb-2 font-mono text-xs uppercase tracking-widest text-primary">Clé la plus probable</p>
                  {brute[0] && (
                    <div className="flex flex-wrap items-baseline gap-4">
                      <span className="rounded-lg bg-primary px-3 py-1 font-mono text-lg font-bold text-primary-foreground">k = {brute[0].k}</span>
                      <span className="break-all font-mono text-2xl font-semibold">{brute[0].texte}</span>
                    </div>
                  )}
                  <button onClick={() => setTout(!tout)} className="btn-ghost mt-5">{tout ? "Masquer" : "Voir"} les 25 clés testées</button>
                  {tout && (
                    <div className="mt-4 grid gap-1.5 sm:grid-cols-2">
                      {brute.map((b, i) => (
                        <div key={b.k} className={`flex gap-3 rounded-lg border px-3 py-2 font-mono text-sm ${i === 0 ? "border-primary/50 bg-accent" : "border-border bg-background/40"}`}>
                          <span className="w-10 shrink-0 text-muted-foreground">k={b.k}</span>
                          <span className="truncate">{b.texte}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              )}
            </>
          )}
        </main>
      </div>
      <footer className="mt-14 text-center font-mono text-xs text-muted-foreground">CryptoBox · Brique 1</footer>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <div><label className="mb-2 block text-sm font-medium">{label}</label>{children}</div>;
}

// ------------------------------------------------------------- Multi-couches
const TYPES: { id: C.Couche["type"]; label: string }[] = [
  { id: "cesar", label: "César" },
  { id: "substitution", label: "Substitution" },
  { id: "transposition", label: "Transposition" },
];

function nouvelleCouche(type: C.Couche["type"]): C.Couche {
  if (type === "cesar") return { type: "cesar", k: null };
  if (type === "substitution") return { type: "substitution", cle: "" };
  return { type: "transposition", motcle: "" };
}

function MultiCouches() {
  const [texte, setTexte] = useState("");
  const [garder, setGarder] = useState(false);
  const [couches, setCouches] = useState<C.Couche[]>([
    { type: "cesar", k: null },
    { type: "transposition", motcle: "" },
    { type: "substitution", cle: "" },
  ]);
  const [essais, setEssais] = useState<C.EssaiMulti[] | null>(null);
  const [erreur, setErreur] = useState("");
  const [tout, setTout] = useState(false);

  const inconnues = C.couchesInconnues(couches);
  const nbEssais = 25 ** inconnues.length;
  const blocage = inconnues.length > 2;

  const setNb = (n: number) =>
    setCouches((cs) => (n > cs.length ? [...cs, ...Array.from({ length: n - cs.length }, () => nouvelleCouche("cesar"))] : cs.slice(0, n)));
  const majCouche = (i: number, c: C.Couche) => setCouches((cs) => cs.map((x, j) => (j === i ? c : x)));
  const supprCouche = (i: number) => setCouches((cs) => cs.filter((_, j) => j !== i));

  const lancer = () => {
    try {
      setEssais(C.multiForceBrute(texte, couches, garder));
      setErreur("");
      setTout(false);
    } catch (e) {
      setEssais(null);
      setErreur((e as Error).message);
    }
  };

  const meilleur = essais?.[0];

  return (
    <>
      <section className="rounded-2xl border border-border bg-card/80 p-6 backdrop-blur">
        <p className="mb-1 font-semibold">Déchiffrement automatique</p>
        <p className="mb-5 text-sm text-muted-foreground">
          Entre les couches dans l'ordre où on doit les <span className="text-foreground">retirer</span> : l'étape 1 est la première à retirer,
          c'est-à-dire la dernière couche appliquée au chiffrement. Pour une couche César, coche « k inconnu » : l'outil teste les 25 clés.
        </p>

        <label className="mb-2 block text-sm font-medium">Message intercepté</label>
        <textarea value={texte} onChange={(e) => setTexte(e.target.value)} rows={3} placeholder="Ex : ASVAJKRTXMNVYEY"
          className="w-full resize-y rounded-xl border border-input bg-background/60 p-4 font-mono text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30" />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-muted-foreground">
          <span className="font-mono">Pris en compte ({C.preparer(texte, garder).length})</span>
          <label className="flex cursor-pointer items-center gap-2">
            <input type="checkbox" checked={garder} onChange={(e) => setGarder(e.target.checked)} className="accent-primary" />
            Conserver les espaces et la ponctuation
          </label>
        </div>

        <div className="mt-6 flex flex-wrap items-center gap-3">
          <span className="text-sm font-medium">Nombre de couches</span>
          <div className="inline-flex rounded-lg border border-border bg-secondary p-1">
            {[1, 2, 3, 4, 5].map((n) => (
              <button key={n} onClick={() => setNb(n)}
                className={`h-8 w-8 rounded-md font-mono text-sm transition-colors ${couches.length === n ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
                {n}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 space-y-3">
          {couches.map((c, i) => (
            <div key={i} className="rounded-xl border border-border bg-background/40 p-4">
              <div className="mb-3 flex items-center justify-between gap-2">
                <p className="font-mono text-xs uppercase tracking-widest text-primary">
                  Étape {i + 1} <span className="normal-case text-muted-foreground">· à retirer {i === 0 ? "en premier" : `en n°${i + 1}`}</span>
                </p>
                {couches.length > 1 && (
                  <button onClick={() => supprCouche(i)} aria-label={`Retirer l'étape ${i + 1}`}
                    className="rounded-md p-1 text-muted-foreground transition hover:border-destructive/50 hover:text-destructive">
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <div className="flex flex-wrap items-end gap-4">
                <Field label="Algorithme">
                  <select value={c.type} onChange={(e) => majCouche(i, nouvelleCouche(e.target.value as C.Couche["type"]))} className="input-field min-w-44">
                    {TYPES.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
                  </select>
                </Field>

                {c.type === "cesar" && (
                  <>
                    <label className="flex cursor-pointer items-center gap-2 pb-2 text-sm">
                      <input type="checkbox" checked={c.k === null} onChange={(e) => majCouche(i, { type: "cesar", k: e.target.checked ? null : 3 })} className="accent-primary" />
                      k inconnu (force brute)
                    </label>
                    {c.k !== null && (
                      <Field label="Clé k">
                        <input type="number" value={c.k} onChange={(e) => majCouche(i, { type: "cesar", k: parseInt(e.target.value || "0", 10) })} className="input-field w-24" />
                      </Field>
                    )}
                  </>
                )}

                {c.type === "substitution" && (
                  <div className="min-w-72 flex-1">
                    <Field label="Clé (alphabet de 26 lettres)">
                      <div className="flex gap-2">
                        <input value={c.cle} onChange={(e) => majCouche(i, { type: "substitution", cle: e.target.value.toUpperCase() })} placeholder="Ex : QWERTYUIOPASDFGHJKLZXCVBNM" className="input-field flex-1 tracking-widest" />
                        <button onClick={() => majCouche(i, { type: "substitution", cle: C.cleAleatoire() })} className="btn-ghost"><Dices className="h-4 w-4" /></button>
                      </div>
                    </Field>
                  </div>
                )}

                {c.type === "transposition" && (
                  <Field label="Mot-clé">
                    <input value={c.motcle} onChange={(e) => majCouche(i, { type: "transposition", motcle: e.target.value.toUpperCase() })} placeholder="Ex : PORTE" className="input-field w-48 tracking-widest" />
                  </Field>
                )}
              </div>
            </div>
          ))}
        </div>

        {couches.length < 5 && (
          <button onClick={() => setNb(couches.length + 1)} className="btn-ghost mt-3"><Plus className="h-4 w-4" /> Ajouter une couche</button>
        )}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <p className="font-mono text-xs text-muted-foreground">
            {blocage ? "Trop de clés inconnues" : inconnues.length ? `${nbEssais} essais à tester (${inconnues.length === 2 ? "25 × 25" : "25"})` : "Aucune clé inconnue : 1 seul déchiffrement"}
          </p>
          <button onClick={lancer} disabled={blocage}
            className="inline-flex items-center gap-2 rounded-lg bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-40">
            <Search className="h-4 w-4" /> Déchiffrer / Force brute
          </button>
        </div>

        {blocage && <p className="mt-3 text-sm text-destructive">Maximum 2 couches César à k inconnu (25 × 25 essais).</p>}
      </section>

      {erreur && (
        <section className="rounded-2xl border border-destructive/40 bg-card/80 p-6">
          <p className="text-sm text-destructive">{erreur}</p>
        </section>
      )}

      {meilleur && (
        <section className="rounded-2xl border border-primary/30 bg-card/80 p-6 shadow-glow">
          <div className="mb-3 flex items-center justify-between">
            <p className="font-mono text-xs uppercase tracking-widest text-primary">Résultat le plus lisible</p>
            <button onClick={() => { navigator.clipboard.writeText(meilleur.texte); toast.success("Copié dans le presse-papiers"); }} className="btn-ghost"><Copy className="h-4 w-4" /> Copier</button>
          </div>
          {inconnues.length > 0 && (
            <p className="mb-2 inline-block rounded-lg bg-primary px-3 py-1 font-mono text-sm font-bold text-primary-foreground">{meilleur.cles}</p>
          )}
          <p className="break-all font-mono text-2xl font-semibold tracking-wider">{meilleur.texte || <span className="text-muted-foreground">—</span>}</p>
          <p className="mt-2 font-mono text-xs text-muted-foreground">8 premières lettres : {meilleur.texte.slice(0, 8) || "—"}</p>

          {essais && essais.length > 1 && (
            <>
              <button onClick={() => setTout(!tout)} className="btn-ghost mt-5">{tout ? "Masquer" : "Voir"} les {essais.length} essais</button>
              {tout && (
                <div className="mt-4 space-y-1.5">
                  {essais.slice(0, 50).map((e, i) => (
                    <div key={i} className={`flex flex-wrap gap-3 rounded-lg border px-3 py-2 font-mono text-sm ${i === 0 ? "border-primary/50 bg-accent" : "border-border bg-background/40"}`}>
                      <span className="w-40 shrink-0 truncate text-muted-foreground">{e.cles}</span>
                      <span className="truncate">{e.texte}</span>
                    </div>
                  ))}
                  {essais.length > 50 && <p className="pt-1 font-mono text-xs text-muted-foreground">50 premiers essais sur {essais.length}, triés du plus lisible au moins lisible.</p>}
                </div>
              )}
            </>
          )}
        </section>
      )}
    </>
  );
}

function Grille({ texte, mot }: { texte: string; mot: string }) {
  const m = C.normaliser(mot);
  if (!m || !texte) return null;
  let ordre: number[];
  try { ordre = C.ordreColonnes(m); } catch { return null; }
  const n = m.length;
  const t = texte + "X".repeat((n - (texte.length % n)) % n);
  const lignes = Array.from({ length: t.length / n }, (_, r) => t.slice(r * n, r * n + n));
  if (lignes.length > 12) return null;
  return (
    <div className="mt-6 overflow-x-auto">
      <p className="mb-2 text-xs text-muted-foreground">Grille (entre parenthèses : ordre de lecture des colonnes)</p>
      <table className="font-mono text-sm">
        <thead><tr>{[...m].map((c, i) => <th key={i} className="px-3 py-1 text-primary">{c}<span className="ml-1 text-xs text-muted-foreground">({ordre.indexOf(i) + 1})</span></th>)}</tr></thead>
        <tbody>{lignes.map((l, r) => <tr key={r}>{[...l].map((c, i) => <td key={i} className="border border-border px-3 py-1 text-center">{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  );
}

// ------------------------------------------------------------- RSA jouet
const entier = (s: string) => (/^\d+$/.test(s.trim()) ? parseInt(s.trim(), 10) : NaN);
const listeNombres = (s: string) => s.split(/[\s,;]+/).filter(Boolean).map((x) => (/^\d+$/.test(x) ? parseInt(x, 10) : NaN));
const N_MAX = 2_000_000; // RSA jouet : limite pour que le navigateur reste fluide
const EXP_MAX = 1_000_000;

type Cles = { erreur: string } | { erreur?: undefined; n: number; phi: number; e: number; d: number; avert: string } | null;
type Op = { erreur: string } | { erreur?: undefined; nombres: number[]; mot: string } | null;
type Casse = { erreur: string } | { erreur?: undefined; p: number; q: number; phi: number; d: number; mot: string } | null;

function RsaPanel() {
  const copier = (t: string) => { navigator.clipboard.writeText(t); toast.success("Copié dans le presse-papiers"); };
  const carte = "rounded-2xl border border-border bg-card/80 p-6 backdrop-blur";
  const titre = "mb-4 font-mono text-xs uppercase tracking-widest text-primary";

  // 1) Fabriquer les clés
  const [p, setP] = useState("");
  const [q, setQ] = useState("");
  const [e, setE] = useState("");
  const cles = useMemo<Cles>(() => {
    const P = entier(p), Q = entier(q), E = entier(e);
    if (Number.isNaN(P) || Number.isNaN(Q) || Number.isNaN(E)) return null;
    if (P < 2 || Q < 2 || E < 2) return { erreur: "p, q et e doivent être supérieurs ou égaux à 2." };
    if (P * Q <= 25) return { erreur: "Il faut n > 25." };
    if (P * Q > N_MAX) return { erreur: `RSA jouet : n = p × q doit rester inférieur ou égal à ${N_MAX.toLocaleString("fr-FR")}.` };
    try {
      const r = R.fabriquerCles(P, Q, E);
      return { n: P * Q, phi: r.phi, e: E, d: r.d, avert: !R.estPremier(P) || !R.estPremier(Q) ? "Attention : p et q devraient être des nombres premiers." : "" };
    } catch (err) {
      return { erreur: (err as Error).message };
    }
  }, [p, q, e]);

  // 2) Chiffrer / Déchiffrer
  const [mode, setMode] = useState<"chiffrer" | "dechiffrer">("chiffrer");
  const [n2, setN2] = useState("");
  const [exp, setExp] = useState("");
  const [entree, setEntree] = useState("");
  const op = useMemo<Op>(() => {
    const N = entier(n2), X = entier(exp);
    if (!entree.trim() || Number.isNaN(N) || Number.isNaN(X)) return null;
    if (N <= 25) return { erreur: "Il faut n > 25." };
    if (X > EXP_MAX) return { erreur: `Exposant trop grand pour un RSA jouet (maximum ${EXP_MAX.toLocaleString("fr-FR")}).` };
    const brut = entree.trim();
    const nums = mode === "chiffrer" && !/\d/.test(brut) ? R.motVersNombres(brut) : listeNombres(brut);
    if (nums.length === 0 || nums.some((x) => Number.isNaN(x))) return { erreur: mode === "chiffrer" ? "Entrez un mot (lettres) ou des nombres séparés par des espaces." : "Entrez des nombres séparés par des espaces." };
    if (nums.some((x) => x >= N)) return { erreur: "Chaque nombre doit être strictement plus petit que n." };
    if (mode === "chiffrer") return { nombres: nums.map((m) => R.chiffrer(m, X, N)), mot: "" };
    const clair = nums.map((c) => R.dechiffrer(c, X, N));
    return { nombres: clair, mot: R.nombresVersMot(clair) };
  }, [mode, n2, exp, entree]);

  const utiliserCles = () => {
    if (!cles || cles.erreur !== undefined) return;
    setN2(String(cles.n));
    setExp(String(mode === "chiffrer" ? cles.e : cles.d));
  };

  // 3) Casser RSA
  const [n3, setN3] = useState("");
  const [e3, setE3] = useState("");
  const [c3, setC3] = useState("");
  const casse = useMemo<Casse>(() => {
    const N = entier(n3), E = entier(e3);
    if (Number.isNaN(N) || Number.isNaN(E)) return null;
    if (N <= 25) return { erreur: "Il faut n > 25." };
    if (N > N_MAX) return { erreur: `RSA jouet : n doit rester inférieur ou égal à ${N_MAX.toLocaleString("fr-FR")}.` };
    if (E < 2 || E > EXP_MAX) return { erreur: "e invalide." };
    try {
      const k = R.casserRsa(N, E);
      const nums = listeNombres(c3);
      const valides = c3.trim() !== "" && nums.every((x) => !Number.isNaN(x) && x < N);
      return { ...k, mot: valides ? R.dechiffrerMot(nums, k.d, N) : "" };
    } catch (err) {
      return { erreur: (err as Error).message };
    }
  }, [n3, e3, c3]);

  return (
    <>
      <section className={carte}>
        <p className={titre}>1 · Fabriquer les clés</p>
        <div className="flex flex-wrap gap-4">
          <Field label="p"><input inputMode="numeric" value={p} onChange={(ev) => setP(ev.target.value)} placeholder="Ex : 5" className="input-field w-32" /></Field>
          <Field label="q"><input inputMode="numeric" value={q} onChange={(ev) => setQ(ev.target.value)} placeholder="Ex : 11" className="input-field w-32" /></Field>
          <Field label="e"><input inputMode="numeric" value={e} onChange={(ev) => setE(ev.target.value)} placeholder="Ex : 3" className="input-field w-32" /></Field>
        </div>
        {cles && cles.erreur !== undefined && <p className="mt-4 text-sm text-destructive">{cles.erreur}</p>}
        {cles && cles.erreur === undefined && (
          <div className="mt-5 space-y-1 rounded-xl border border-primary/30 bg-card/60 p-4 font-mono text-sm">
            <p>n = {cles.n} · φ = {cles.phi}</p>
            <p>Clé publique : <span className="text-primary">(n = {cles.n}, e = {cles.e})</span></p>
            <p>Clé privée : <span className="text-primary">(n = {cles.n}, d = {cles.d})</span></p>
            {cles.avert && <p className="text-destructive">{cles.avert}</p>}
          </div>
        )}
      </section>

      <section className={carte}>
        <p className={titre}>2 · Chiffrer / Déchiffrer</p>
        <div className="mb-5 inline-flex rounded-lg border border-border bg-secondary p-1">
          {([["chiffrer", "Chiffrer", Lock], ["dechiffrer", "Déchiffrer", LockOpen]] as const).map(([id, label, Icon]) => (
            <button key={id} onClick={() => setMode(id)}
              className={`flex items-center gap-2 rounded-md px-4 py-1.5 text-sm font-medium transition-colors ${mode === id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <Icon className="h-4 w-4" /> {label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-end gap-4">
          <Field label="n"><input inputMode="numeric" value={n2} onChange={(ev) => setN2(ev.target.value)} placeholder="Ex : 55" className="input-field w-32" /></Field>
          <Field label={mode === "chiffrer" ? "e (clé publique)" : "d (clé privée)"}><input inputMode="numeric" value={exp} onChange={(ev) => setExp(ev.target.value)} placeholder={mode === "chiffrer" ? "Ex : 3" : "Ex : 27"} className="input-field w-40" /></Field>
          {cles && cles.erreur === undefined && <button onClick={utiliserCles} className="btn-ghost">Utiliser les clés de l'étape 1</button>}
        </div>
        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium">{mode === "chiffrer" ? "Mot (A = 0 … Z = 25) ou nombres séparés par des espaces" : "Nombres chiffrés, séparés par des espaces"}</label>
          <textarea value={entree} onChange={(ev) => setEntree(ev.target.value)} rows={3} placeholder={mode === "chiffrer" ? "Ex : BSD" : "Ex : 1 2 27"}
            className="w-full resize-y rounded-xl border border-input bg-background/60 p-4 font-mono text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30" />
        </div>
        {op && op.erreur !== undefined && <p className="mt-4 text-sm text-destructive">{op.erreur}</p>}
        {op && op.erreur === undefined && (
          <div className="mt-5 rounded-xl border border-primary/30 bg-card/60 p-4">
            <div className="mb-2 flex items-center justify-between">
              <p className="font-mono text-xs uppercase tracking-widest text-primary">Résultat</p>
              <button onClick={() => copier(mode === "dechiffrer" && op.mot ? op.mot : op.nombres.join(" "))} className="btn-ghost"><Copy className="h-4 w-4" /> Copier</button>
            </div>
            {mode === "dechiffrer" && op.mot && <p className="break-all font-mono text-2xl font-semibold tracking-wider">{op.mot}</p>}
            <p className={`break-all font-mono ${mode === "dechiffrer" && op.mot ? "mt-2 text-sm text-muted-foreground" : "text-2xl font-semibold tracking-wider"}`}>{op.nombres.join(" ")}</p>
          </div>
        )}
      </section>

      <section className={carte}>
        <p className={titre}>3 · Casser une petite clé (factoriser n)</p>
        <div className="flex flex-wrap gap-4">
          <Field label="n (clé publique)"><input inputMode="numeric" value={n3} onChange={(ev) => setN3(ev.target.value)} placeholder="Ex : 55" className="input-field w-40" /></Field>
          <Field label="e (clé publique)"><input inputMode="numeric" value={e3} onChange={(ev) => setE3(ev.target.value)} placeholder="Ex : 3" className="input-field w-40" /></Field>
        </div>
        <div className="mt-5">
          <label className="mb-2 block text-sm font-medium">Message chiffré (nombres séparés par des espaces)</label>
          <textarea value={c3} onChange={(ev) => setC3(ev.target.value)} rows={3} placeholder="Ex : 1 2 27"
            className="w-full resize-y rounded-xl border border-input bg-background/60 p-4 font-mono text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30" />
        </div>
        {casse && casse.erreur !== undefined && <p className="mt-4 text-sm text-destructive">{casse.erreur}</p>}
        {casse && casse.erreur === undefined && (
          <div className="mt-5 rounded-xl border border-primary/30 bg-card/60 p-4">
            <p className="font-mono text-sm">p = {casse.p} · q = {casse.q} · φ = {casse.phi} · <span className="text-primary">d = {casse.d}</span></p>
            {casse.mot && (
              <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                <p className="break-all font-mono text-2xl font-semibold tracking-wider">{casse.mot}</p>
                <button onClick={() => copier(casse.mot)} className="btn-ghost"><Copy className="h-4 w-4" /> Copier</button>
              </div>
            )}
          </div>
        )}
      </section>
    </>
  );
}

// ------------------------------------------------------------- SHA-256
function HashPanel() {
  const copier = (t: string) => { navigator.clipboard.writeText(t); toast.success("Copié dans le presse-papiers"); };
  const carte = "rounded-2xl border border-border bg-card/80 p-6 backdrop-blur";
  const titre = "mb-4 font-mono text-xs uppercase tracking-widest text-primary";
  const zone = "break-all rounded-xl border border-primary/30 bg-card/60 p-4 font-mono text-sm";

  const [texte, setTexte] = useState("");
  const [empTexte, setEmpTexte] = useState("");
  const [fichier, setFichier] = useState<File | null>(null);
  const [empFichier, setEmpFichier] = useState("");
  const [f1, setF1] = useState<File | null>(null);
  const [f2, setF2] = useState<File | null>(null);
  const [cmp, setCmp] = useState<{ h1: string; h2: string } | null>(null);

  // Bonus : retrouver un mot de passe de 4 lettres à partir de son empreinte
  const [cible, setCible] = useState("");
  const [recherche, setRecherche] = useState(false);
  const [progression, setProgression] = useState(0);
  const [trouve, setTrouve] = useState<string | null>(null);
  const idRecherche = useRef(0);

  const lancerRecherche = async () => {
    const mien = ++idRecherche.current;
    setRecherche(true);
    setTrouve(null);
    setProgression(0);
    const mot = await H.retrouverMotDePasse(cible, (essais, total) => {
      if (idRecherche.current === mien) setProgression(essais / total);
    });
    if (idRecherche.current !== mien) return; // une recherche plus récente a pris le relais
    setRecherche(false);
    setTrouve(mot ?? "");
  };
  const [erreur, setErreur] = useState("");

  useEffect(() => {
    let actif = true;
    H.sha256Texte(texte).then((h) => { if (actif) { setEmpTexte(h); setErreur(""); } }).catch((err: Error) => { if (actif) setErreur(err.message); });
    return () => { actif = false; };
  }, [texte]);

  useEffect(() => {
    if (!fichier) { setEmpFichier(""); return; }
    let actif = true;
    H.sha256Fichier(fichier).then((h) => { if (actif) setEmpFichier(h); }).catch((err: Error) => { if (actif) setErreur(err.message); });
    return () => { actif = false; };
  }, [fichier]);

  useEffect(() => {
    if (!f1 || !f2) { setCmp(null); return; }
    let actif = true;
    Promise.all([H.sha256Fichier(f1), H.sha256Fichier(f2)]).then(([h1, h2]) => { if (actif) setCmp({ h1, h2 }); }).catch((err: Error) => { if (actif) setErreur(err.message); });
    return () => { actif = false; };
  }, [f1, f2]);

  return (
    <>
      {erreur && <section className="rounded-2xl border border-destructive/40 bg-card/80 p-6"><p className="text-sm text-destructive">{erreur}</p></section>}

      <section className={carte}>
        <p className={titre}>1 · Empreinte d'un texte</p>
        <textarea value={texte} onChange={(ev) => setTexte(ev.target.value)} rows={3} placeholder="Écrivez un texte (vide = empreinte du texte vide)…"
          className="w-full resize-y rounded-xl border border-input bg-background/60 p-4 font-mono text-sm outline-none transition focus:border-primary focus:ring-2 focus:ring-ring/30" />
        <div className="mb-2 mt-4 flex items-center justify-between">
          <p className="font-mono text-xs uppercase tracking-widest text-primary">SHA-256</p>
          {empTexte && <button onClick={() => copier(empTexte)} className="btn-ghost"><Copy className="h-4 w-4" /> Copier</button>}
        </div>
        <p className={zone}>{empTexte || "—"}</p>
      </section>

      <section className={carte}>
        <p className={titre}>2 · Empreinte d'un fichier</p>
        <input type="file" onChange={(ev) => setFichier(ev.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-4 file:rounded-lg file:border file:border-border file:bg-secondary file:px-4 file:py-2 file:text-sm" />
        {fichier && (
          <>
            <p className="mb-2 mt-4 font-mono text-xs text-muted-foreground">{fichier.name} · {fichier.size.toLocaleString("fr-FR")} octets</p>
            <div className="mb-2 flex items-center justify-between">
              <p className="font-mono text-xs uppercase tracking-widest text-primary">SHA-256</p>
              {empFichier && <button onClick={() => copier(empFichier)} className="btn-ghost"><Copy className="h-4 w-4" /> Copier</button>}
            </div>
            <p className={zone}>{empFichier || "Calcul…"}</p>
          </>
        )}
      </section>

      <section className={carte}>
        <p className={titre}>Bonus · retrouver un mot de passe (force brute)</p>
        <Field label="Empreinte SHA-256 d'un mot de passe de 4 lettres majuscules">
          <input value={cible} onChange={(ev) => setCible(ev.target.value)} placeholder="Ex : b4b490825c0e828902d8f4c8a7eabb3757d492bdb5ba7863101abbd7fe1d29f1"
            className="input-field w-full font-mono" />
        </Field>
        <button onClick={lancerRecherche} disabled={!cible.trim() || recherche} className="btn-ghost mt-4 disabled:opacity-50">
          {recherche ? `Essai en cours… ${(progression * 100).toFixed(1)} %` : "Chercher (AAAA … ZZZZ)"}
        </button>
        {recherche && (
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-secondary">
            <div className="h-full bg-primary transition-all" style={{ width: `${progression * 100}%` }} />
          </div>
        )}
        {trouve !== null && !recherche && (
          trouve ? (
            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/30 bg-card/60 p-4">
              <p className="break-all font-mono text-2xl font-semibold tracking-wider">{trouve}</p>
              <button onClick={() => { navigator.clipboard.writeText(trouve); toast.success("Copié dans le presse-papiers"); }} className="btn-ghost"><Copy className="h-4 w-4" /> Copier</button>
            </div>
          ) : (
            <p className="mt-4 text-sm text-destructive">Aucun mot de passe de 4 lettres majuscules ne correspond à cette empreinte.</p>
          )
        )}
      </section>

      <section className={carte}>
        <p className={titre}>3 · Comparer deux fichiers</p>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Fichier 1"><input type="file" onChange={(ev) => setF1(ev.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-4 file:rounded-lg file:border file:border-border file:bg-secondary file:px-4 file:py-2 file:text-sm" /></Field>
          <Field label="Fichier 2"><input type="file" onChange={(ev) => setF2(ev.target.files?.[0] ?? null)} className="block w-full text-sm file:mr-4 file:rounded-lg file:border file:border-border file:bg-secondary file:px-4 file:py-2 file:text-sm" /></Field>
        </div>
        {cmp && (
          <div className="mt-5 space-y-3">
            <p className={`inline-block rounded-lg px-3 py-1 font-mono text-sm font-bold ${cmp.h1 === cmp.h2 ? "bg-primary text-primary-foreground" : "bg-destructive text-destructive-foreground"}`}>
              {cmp.h1 === cmp.h2 ? "Identiques : même empreinte" : "Modifiés : empreintes différentes"}
            </p>
            <p className={zone}>{cmp.h1}</p>
            <p className={zone}>{cmp.h2}</p>
          </div>
        )}
      </section>
    </>
  );
}