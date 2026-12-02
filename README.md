# 🔐 CryptoBox — Cryptographie classique

**Implémentation et analyse des algorithmes de chiffrement classiques**

Travaux pratiques BSD — TP1 & TP2

---

## 📖 Présentation du projet

CryptoBox est une application dédiée à l'implémentation, à l'expérimentation et à l'analyse des algorithmes de cryptographie classique.

Le projet est organisé autour de deux TP complémentaires :

| TP | Thème | Algorithmes |
|----|-------|-------------|
| **TP1** | Chiffrement classique | César, substitution monoalphabétique, transposition par colonnes |
| **TP2** | Chiffrement polyalphabétique | Vigenère + cryptanalyse à clé inconnue |

Le dépôt propose **deux interfaces** pour les mêmes algorithmes :

- une application **Python** (Streamlit) ;
- une application **Web** (React + TypeScript).

> **Contrainte du TP** : tous les algorithmes sont implémentés **manuellement**, sans bibliothèque cryptographique externe.

![Page d'accueil de CryptoBox](screenshots/home.png)

---

## 🧭 Démarche générale de réalisation

La réalisation de chaque TP suit les mêmes étapes :

1. **Étude théorique** de l'algorithme (principe, formule, espace des clés).
2. **Implémentation du cœur** de l'algorithme dans un module indépendant de l'interface (`cryptobox.py` pour Python, modules TypeScript pour le Web).
3. **Validation de la clé et des entrées** avant tout traitement.
4. **Tests unitaires** sur des exemples calculés à la main.
5. **Intégration dans l'interface** (saisie du message, de la clé, affichage du résultat).
6. **Captures d'écran** et documentation.

### Conventions communes à tous les algorithmes

- L'alphabet utilisé est l'alphabet latin de **26 lettres** (A = 0, B = 1, …, Z = 25).
- Le texte est normalisé : mise en **majuscules** avant traitement.
- Les caractères non alphabétiques (espaces, ponctuation, chiffres) sont **ignorés ou conservés tels quels** selon l'algorithme *(à adapter selon votre code : précisez ici le choix retenu)*.
- Le déchiffrement est toujours **l'opération inverse exacte** du chiffrement : `déchiffrer(chiffrer(M, k), k) = M`.

---

## 🔹 TP1 — Chiffrement classique

### 1. Chiffrement de César

**Principe.** Chaque lettre est décalée de `k` positions dans l'alphabet.

| Opération | Formule |
|-----------|---------|
| Chiffrement | `Cᵢ = (Mᵢ + k) mod 26` |
| Déchiffrement | `Mᵢ = (Cᵢ − k) mod 26` |

- `Mᵢ` : position de la lettre du message ;
- `Cᵢ` : position de la lettre chiffrée ;
- `k` : clé de décalage (entier).

**Réalisation.**

1. Convertir chaque lettre en son indice (0–25).
2. Ajouter (ou retrancher) la clé, puis appliquer `mod 26` pour revenir dans l'alphabet.
3. Reconvertir l'indice en lettre.
4. Réduire la clé avec `k mod 26`, afin de gérer les clés négatives ou supérieures à 25.

**Attaque par force brute.** L'espace des clés ne contient que 25 décalages non triviaux. L'attaque consiste à :

1. déchiffrer le message avec chacun des décalages possibles ;
2. afficher la liste de tous les résultats ;
3. repérer à la lecture le seul texte qui a un sens.

**Exemple pas à pas** (message `BONJOUR`, clé `3`) :

| Lettre | B | O | N | J | O | U | R |
|--------|---|---|---|---|---|---|---|
| Indice | 1 | 14 | 13 | 9 | 14 | 20 | 17 |
| +3 mod 26 | 4 | 17 | 16 | 12 | 17 | 23 | 20 |
| Chiffré | E | R | Q | M | R | X | U |

Résultat : **`ERQMRXU`**.

| Chiffrement | Déchiffrement | Force brute |
|:-:|:-:|:-:|
| ![](screenshots/cesar-encrypt.png) | ![](screenshots/cesar-decrypt.png) | ![](screenshots/cesar-bruteforce.png) |

---

### 2. Substitution monoalphabétique

**Principe.** Chaque lettre de l'alphabet est remplacée par une lettre fixe, définie par une **clé de 26 lettres distinctes** (un alphabet de substitution).

```
Alphabet clair : A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
Clé            : Q W E R T Y U I O P A S D F G H J K L Z X C V B N M
```

**Réalisation.**

1. **Vérifier la clé** : exactement 26 lettres, toutes distinctes, uniquement alphabétiques. Sinon, message d'erreur et aucun traitement.
2. **Chiffrement** : construire une table `lettre claire → lettre de la clé` (la lettre d'indice *i* devient `clé[i]`).
3. **Déchiffrement** : construire la table **inverse** `lettre de la clé → lettre claire`.
4. Appliquer la table lettre par lettre.

**Exemple** (message `ATTAQUE`, clé `QWERTYUIOPASDFGHJKLZXCVBNM`) :
`A→Q`, `T→Z`, `T→Z`, `A→Q`, `Q→J`, `U→X`, `E→T` → **`QZZQJXT`**.

| Chiffrement | Déchiffrement |
|:-:|:-:|
| ![](screenshots/substitution-encrypt.png) | ![](screenshots/substitution-decrypt.png) |

---

### 3. Transposition par colonnes

**Principe.** Les lettres ne changent pas : seule leur **position** est modifiée. Le message est écrit ligne par ligne dans une grille dont les colonnes sont nommées par les lettres du mot-clé, puis lu **colonne par colonne selon l'ordre alphabétique** du mot-clé.

**Réalisation (chiffrement).**

1. Nombre de colonnes = longueur du mot-clé.
2. Écrire le message ligne par ligne dans la grille.
3. Compléter la dernière ligne par du **remplissage** si le message ne remplit pas la grille.
4. Déterminer l'ordre de lecture des colonnes en triant les lettres du mot-clé. Pour les **lettres répétées**, on départage par leur position de gauche à droite.
5. Lire les colonnes dans cet ordre et concaténer.

**Réalisation (déchiffrement).**

1. Calculer la hauteur de la grille : `nombre de lettres / nombre de colonnes`.
2. Découper le texte chiffré en colonnes de cette hauteur.
3. Replacer chaque colonne à sa position d'origine (inverse de l'ordre alphabétique du mot-clé).
4. Relire la grille ligne par ligne.

**Exemple** (message `RENDEZVOUSAMIDI`, mot-clé `PORTE`) :

```
 P  O  R  T  E
 R  E  N  D  E
 Z  V  O  U  S
 A  M  I  D  I
```

Ordre alphabétique du mot-clé : **E (col. 5) → O (col. 2) → P (col. 1) → R (col. 3) → T (col. 4)**.

Lecture : `ESI` + `EVM` + `RZA` + `NOI` + `DUD` → **`ESIEVMRZANOIDUD`**.

| Chiffrement | Déchiffrement |
|:-:|:-:|
| ![](screenshots/transposition-encrypt.png) | ![](screenshots/transposition-decrypt.png) |

---

## 🔹 TP2 — Chiffrement de Vigenère

### 1. Chiffrement

**Principe.** Contrairement à César (un seul décalage), Vigenère utilise une **clé de plusieurs lettres** : chaque lettre de la clé donne le décalage appliqué à la lettre correspondante du message.

`Cᵢ = (Mᵢ + Kᵢ) mod 26`

**Réalisation.**

1. Vérifier que la clé est non vide et alphabétique.
2. **Répéter la clé** autant de fois que nécessaire pour couvrir la longueur du message.
3. Pour chaque lettre, ajouter l'indice de la lettre de clé correspondante, modulo 26.

**Exemple** (message `ATTAQUE`, clé `CLE`) :

| Message | A | T | T | A | Q | U | E |
|---------|---|---|---|---|---|---|---|
| Clé répétée | C | L | E | C | L | E | C |
| Chiffré | C | E | X | C | B | Y | G |

Résultat : **`CEXCBYG`**.

![Vigenère - Chiffrement](screenshots/vigenere-encrypt.png)

### 2. Déchiffrement

`Mᵢ = (Cᵢ − Kᵢ) mod 26` — même clé répétée, avec soustraction au lieu d'addition. Le déchiffrement de `CEXCBYG` avec `CLE` redonne `ATTAQUE`.

![Vigenère - Déchiffrement](screenshots/vigenere-decrypt.png)

### 3. Cryptanalyse — clé inconnue

**Idée.** Si la clé a une longueur `L`, les lettres aux positions `0, L, 2L, …` ont toutes été chiffrées avec **le même décalage** : chaque groupe se comporte comme un chiffrement de César. On peut donc leur appliquer une **analyse fréquentielle**.

**Étapes de la méthode.**

1. **Nettoyer** le texte chiffré (ne garder que les lettres).
2. **Fixer ou estimer la longueur `L`** de la clé.
3. **Répartir** les lettres en `L` groupes (les lettres de même position modulo `L`).
4. Pour chaque groupe, **compter les fréquences** des lettres.
5. **Estimer le décalage** du groupe, selon l'une des deux méthodes ci-dessous.
6. **Assembler** les décalages pour former une **clé candidate**.
7. **Déchiffrer** le texte avec cette clé et examiner le résultat.

**Méthodes d'estimation du décalage.**

| Méthode | Principe | Statut |
|---------|----------|--------|
| **Méthode E** | La lettre la plus fréquente du groupe est supposée correspondre à **E**, lettre la plus fréquente en français. Le décalage se déduit de l'écart entre cette lettre et E. | Par défaut |
| **Test du χ²** | On teste les 26 décalages et on retient celui qui rend la distribution du groupe la plus proche de la distribution du français. | En option |

**Limites.** Le résultat dépend de la longueur du texte (trop court, les fréquences ne sont pas fiables), de la langue du message et de la justesse de `L`. Une estimation erronée donne une clé candidate et un texte incorrects : la méthode **ne garantit pas** la récupération exacte de la clé.

![Vigenère - Cryptanalyse](screenshots/vigenere-cryptanalysis.png)

---

## 📁 Architecture du projet

```
Projet_BSD/
├── CryptoBox-Python/
│   ├── app.py               # interface Streamlit
│   ├── cryptobox.py         # algorithmes (César, substitution, transposition, Vigenère)
│   ├── test_cryptobox.py    # tests unitaires
│   └── requirements.txt
├── CryptoBox-web/
│   ├── src/                 # composants et logique TypeScript
│   ├── public/
│   ├── package.json
│   └── vite.config.ts
├── screenshots/             # captures utilisées dans ce README
└── README.md
```

---

## 🛠 Technologies utilisées

| Technologie | Rôle |
|-------------|------|
| Python | Implémentation des algorithmes |
| Streamlit | Interface Python |
| React + TypeScript | Interface Web |
| Vite | Environnement de développement Web |
| CSS | Mise en forme |
| Git / GitHub | Versionnement et collaboration |

---

## 🚀 Installation et exécution

**Prérequis** : Python 3, pip, Node.js + npm, Git.

```bash
git clone https://github.com/ChaimaHerkat/Projet_BSD.git
cd Projet_BSD
```

**Version Python**

```bash
cd CryptoBox-Python
pip install -r requirements.txt
streamlit run app.py
```

**Version Web**

```bash
cd CryptoBox-web
npm install
npm run dev        # développement
npm run build      # production
```

---

## 🧪 Exemples de vérification

| Algorithme | Message | Clé | Résultat |
|------------|---------|-----|----------|
| César | `BONJOUR` | `3` | `ERQMRXU` |
| Substitution | `ATTAQUE` | `QWERTYUIOPASDFGHJKLZXCVBNM` | `QZZQJXT` |
| Transposition | `RENDEZVOUSAMIDI` | `PORTE` | `ESIEVMRZANOIDUD` |
| Vigenère | `ATTAQUE` | `CLE` | `CEXCBYG` |

## ✅ Tests

```bash
# Python
cd CryptoBox-Python
python -m unittest -v

# Web
cd CryptoBox-web
npm run test
```

Les tests vérifient notamment :

- les exemples ci-dessus (chiffrement attendu) ;
- le **aller-retour** `déchiffrer(chiffrer(M)) = M` pour chaque algorithme ;
- le rejet des **clés invalides** (substitution avec doublons, clé vide, etc.).

---

## 👩‍💻 Réalisation

Projet réalisé dans le cadre des travaux pratiques de BSD.

- GitHub : [ChaimaHerkat](https://github.com/ChaimaHerkat)
- Dépôt : [Projet_BSD](https://github.com/ChaimaHerkat/Projet_BSD)

*CryptoBox — Exploring Classical Cryptography Through Implementation.*
