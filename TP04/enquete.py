"""TP4 - L'interro a fuité (Team 10).

Usage : python enquete.py trace.png [dossier_ou_zip_des_empreintes]
Produit : resultats.md et, si un coupable est trouvé, coupable_annote.png
"""
import sys
import zipfile
import tempfile
from pathlib import Path

import cv2
import numpy as np

SEUIL = 0.60
MESSAGE = """DLB CJVFANWYJWT FL OMJW KSTJGO IVAANP HHT
KBSCPV, JDZ OMJW GMPCCN OFK IUYCXFK. SN AKGF
WZC ADDLUOXSGD."""


def score(trace, empreinte):
    """Score de l'énoncé ; renvoie aussi l'angle et la position pour le bonus."""
    t = cv2.resize(trace, None, fx=0.5, fy=0.5)
    e = cv2.resize(empreinte, None, fx=0.5, fy=0.5)
    h, w = t.shape
    meilleur, pos = -1, None
    for angle in range(-60, 61, 3):
        M = cv2.getRotationMatrix2D((w / 2, h / 2), angle, 1)
        r = cv2.warpAffine(t, M, (w, h), borderMode=cv2.BORDER_REPLICATE)
        centre = r[h // 4:3 * h // 4, w // 4:3 * w // 4]
        res = cv2.matchTemplate(e, centre, cv2.TM_CCOEFF_NORMED)
        _, valeur, _, loc = cv2.minMaxLoc(res)
        if valeur > meilleur:
            ch, cw = centre.shape
            meilleur = valeur
            pos = (angle, (loc[0] + cw / 2) * 2, (loc[1] + ch / 2) * 2)
    return meilleur, pos


def vigenere_dechiffrer(texte, cle):
    sortie, i = [], 0
    for c in texte:
        if c.isascii() and c.isalpha():
            k = ord(cle[i % len(cle)].upper()) - ord("A")
            base = ord("A") if c.isupper() else ord("a")
            sortie.append(chr((ord(c) - base - k) % 26 + base))
            i += 1
        else:
            sortie.append(c)  # espaces, ponctuation : la clé n'avance pas
    return "".join(sortie)


def annoter(empreinte, trace, pos):
    angle, x, y = pos
    h, w = trace.shape
    img = cv2.cvtColor(empreinte, cv2.COLOR_GRAY2BGR)
    boite = cv2.boxPoints(((x, y), (w, h), -angle)).astype(np.int32)
    cv2.polylines(img, [boite], True, (0, 0, 255), 3)
    cv2.imwrite("coupable_annote.png", img)


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    trace = cv2.imread(sys.argv[1], 0)
    if trace is None:
        sys.exit(f"Trace illisible : {sys.argv[1]}")

    source = Path(sys.argv[2] if len(sys.argv) > 2 else "empreintes_TP4_equipes.zip")
    if source.suffix.lower() == ".zip":
        dossier = Path(tempfile.mkdtemp())
        with zipfile.ZipFile(source) as z:
            z.extractall(dossier)
    else:
        dossier = source

    resultats = []
    for f in sorted(dossier.rglob("*.png")):
        e = cv2.imread(str(f), 0)
        if e is None:
            continue
        s, pos = score(trace, e)
        resultats.append((s, f.stem, f, pos))
    if len(resultats) < 2:
        sys.exit("Il faut au moins deux empreintes à comparer.")
    resultats.sort(key=lambda r: r[0], reverse=True)

    (s1, nom1, fichier1, pos1), (s2, nom2, _, _) = resultats[:2]
    lignes = [
        "# TP4 : L'interro a fuité (Team 10)", "",
        "## Méthode", "",
        f"La trace est comparée aux {len(resultats)} empreintes avec la fonction `score` "
        "de l'énoncé (OpenCV, rotations de -60° à 60°).",
        f"Seuil utilisé : **{SEUIL:.2f}**. Un score supérieur désigne le coupable.", "",
        "Exécution : `python enquete.py trace.png empreintes_TP4_equipes.zip`", "",
        "## Résultat", "",
    ]

    if s1 > SEUIL:
        clair = vigenere_dechiffrer(MESSAGE, nom1)
        annoter(cv2.imread(str(fichier1), 0), trace, pos1)
        lignes += [
            f"Coupable : **{nom1}** (score {s1:.3f}).", "",
            "Message déchiffré :", "", "```", clair, "```", "",
            "![Empreinte annotée](coupable_annote.png)", "",
            "## Le piège : le faux jumeau", "",
            f"La deuxième empreinte la mieux classée est **{nom2}** (score {s2:.3f}, "
            f"soit {s1 - s2:.3f} de moins). Une empreinte peut ressembler beaucoup à la "
            "bonne sans être la bonne : on ne se fie pas à l'œil, on compare tous les "
            "scores et on ne retient que le plus haut, s'il dépasse le seuil.",
        ]
        print(f"COUPABLE : {nom1} ({s1:.3f}) ; 2e : {nom2} ({s2:.3f})\n\n{clair}")
    else:
        lignes += [
            "Réponse : **INCONNU**.", "",
            "## Le piège : le faux doigt", "",
            f"Le meilleur score est celui de **{nom1}** ({s1:.3f}), sous le seuil de "
            f"{SEUIL:.2f}. Être premier du classement ne suffit pas : la trace "
            "n'appartient à aucune des empreintes comparées, il n'y a rien à déchiffrer.",
        ]
        print(f"INCONNU (meilleur : {nom1}, {s1:.3f})")

    lignes += ["", "## Tous les scores", "", "| Rang | Empreinte | Score |", "|---:|---|---:|"]
    lignes += [f"| {i} | {r[1]} | {r[0]:.3f} |" for i, r in enumerate(resultats, 1)]
    Path("resultats.md").write_text("\n".join(lignes) + "\n", encoding="utf-8")


if __name__ == "__main__":
    main()
