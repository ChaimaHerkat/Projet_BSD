# 🔐 CryptoBox — Cryptographie classique et moderne

**Implémentation, expérimentation et cryptanalyse d'algorithmes de chiffrement, dans le navigateur**

Travaux pratiques BSD — TP1, TP2 et TP3

---

## 📖 Présentation du projet

CryptoBox est une **application Web** (React + TypeScript) qui permet de chiffrer, déchiffrer et **attaquer** plusieurs algorithmes de cryptographie, du chiffre de César jusqu'à un RSA « jouet » et aux empreintes SHA-256.

| Partie | Thème | Contenu |
|--------|-------|---------|
| **TP1** | Chiffrement classique | César (+ force brute), substitution monoalphabétique, transposition par colonnes |
| **TP2** | Chiffrement polyalphabétique | Vigenère + cryptanalyse (longueur de clé connue ou inconnue) |
| **TP3 — A** | Cryptographie à clé publique | RSA jouet : fabrication des clés, chiffrement, déchiffrement, cassage par factorisation |
| **TP3 — B** | Fonctions de hachage | SHA-256 d'un texte ou d'un fichier, comparaison de fichiers, bonus : retrouver un mot de passe |
| **Challenge** | Multi-couches | Plusieurs algorithmes enchaînés, déchiffrés automatiquement par force brute |

> **Contrainte du TP** : tous les algorithmes (César, substitution, transposition, Vigenère, RSA) sont implémentés **manuellement**, sans bibliothèque cryptographique externe. La seule exception est **SHA-256**, calculé avec l'API standard du navigateur (`Web Crypto`), comme l'autorise la consigne.

![Page d'accueil de CryptoBox](screenshots/home.png)

---

## 🧭 Démarche générale de réalisation

La réalisation de chaque partie suit les mêmes étapes :

1. **Étude théorique** de l'algorithme (principe, formule, espace des clés).
2. **Implémentation du cœur** de l'algorithme dans des modules TypeScript indépendants de l'interface (dossier `src/lib/`).
3. **Validation de la clé et des entrées** avant tout traitement (messages d'erreur explicites).
4. **Tests unitaires** sur des exemples calculés à la main.
5. **Intégration dans l'interface** (saisie du message, de la clé, affichage du résultat, copie en un clic).
6. **Captures d'écran** et documentation.

### Conventions communes aux algorithmes classiques

- L'alphabet utilisé est l'alphabet latin de **26 lettres** (A = 0, B = 1, …, Z = 25).
- Le texte est **normalisé** avant traitement : mise en **majuscules** et **suppression des accents** (`Été à Paris !` → `ETEAPARIS`).
- Pour César, la substitution et la transposition, les espaces, chiffres et ponctuation sont **supprimés par défaut**. La case **« Conserver les espaces et la ponctuation »** permet de les recopier tels quels.
- Pour **Vigenère**, les caractères non alphabétiques sont toujours **recopiés tels quels** et la clé **n'avance que sur les lettres** (`ATTAQUE A L'AUBE` avec la clé `CLE` → `CEXCBYG L P'CFFG`).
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
2. Ajouter (ou retrancher) la clé, puis appliquer un modulo 26 **toujours positif**, pour gérer les clés négatives ou supérieures à 25.
3. Reconvertir l'indice en lettre.

**Attaque par force brute.** L'espace des clés ne contient que 25 décalages non triviaux. L'outil :

1. déchiffre le message avec chacun des 25 décalages ;
2. **attribue un score de lisibilité** à chaque résultat (fréquences des lettres du français, bigrammes courants, mots usuels reconnus) ;
3. **classe les résultats** et met en avant la clé la plus probable ; la liste complète des 25 essais reste consultable.

**Exemple pas à pas** (message `BONJOUR`, clé `3`) :

| Lettre | B | O | N | J | O | U | R |
|--------|---|---|---|---|---|---|---|
| Indice | 1 | 14 | 13 | 9 | 14 | 20 | 17 |
| +3 mod 26 | 4 | 17 | 16 | 12 | 17 | 23 | 20 |
| Chiffré | E | R | Q | M | R | X | U |

Résultat : **`ERQMRXU`**.

| Chiffrement | Déchiffrement | Force brute |
|:-:|:-:|:-:|
| ![César - chiffrement](screenshots/cesar-encrypt.png) | ![César - déchiffrement](screenshots/cesar-decrypt.png) | ![César - force brute](screenshots/cesar-bruteforce.png) |

---

### 2. Substitution monoalphabétique

**Principe.** Chaque lettre de l'alphabet est remplacée par une lettre fixe, définie par une **clé de 26 lettres distinctes** (un alphabet de substitution).

```
Alphabet clair : A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
Clé            : Q W E R T Y U I O P A S D F G H J K L Z X C V B N M
```

**Réalisation.**

1. **Vérifier la clé** : exactement 26 lettres, toutes distinctes. Sinon, message d'erreur et aucun traitement.
2. **Chiffrement** : la lettre d'indice *i* devient `clé[i]`.
3. **Déchiffrement** : on retrouve la lettre claire par la position de la lettre chiffrée **dans la clé** (table inverse).
4. Un bouton **« Aléatoire »** génère une clé valide (mélange de Fisher-Yates).

**Exemple** (message `ATTAQUE`, clé `QWERTYUIOPASDFGHJKLZXCVBNM`) :
`A→Q`, `T→Z`, `T→Z`, `A→Q`, `Q→J`, `U→X`, `E→T` → **`QZZQJXT`**.

Les captures ci-dessous utilisent une clé aléatoire pour le chiffrement (`BONJOUR` → `JPSKPYH`) et la clé `QWERTY…` pour le déchiffrement (`QZZQJXT` → `ATTAQUE`).

| Chiffrement | Déchiffrement |
|:-:|:-:|
| ![Substitution - chiffrement](screenshots/substitution-encrypt.png) | ![Substitution - déchiffrement](screenshots/substitution-decrypt.png) |

---

### 3. Transposition par colonnes

**Principe.** Les lettres ne changent pas : seule leur **position** est modifiée. Le message est écrit ligne par ligne dans une grille dont les colonnes sont nommées par les lettres du mot-clé, puis lu **colonne par colonne selon l'ordre alphabétique** du mot-clé.

**Réalisation (chiffrement).**

1. Nombre de colonnes = longueur du mot-clé.
2. Écrire le message ligne par ligne dans la grille.
3. Compléter la dernière ligne par du **remplissage (`X`)** si le message ne remplit pas la grille.
4. Déterminer l'ordre de lecture des colonnes en triant les lettres du mot-clé. Pour les **lettres répétées**, on départage par leur position de gauche à droite.
5. Lire les colonnes dans cet ordre et concaténer.

**Réalisation (déchiffrement).**

1. Vérifier que la longueur du chiffré est un multiple de la longueur du mot-clé (sinon, erreur explicite).
2. Calculer la hauteur de la grille : `nombre de lettres / nombre de colonnes`.
3. Découper le texte chiffré en colonnes de cette hauteur.
4. Replacer chaque colonne à sa position d'origine (inverse de l'ordre alphabétique du mot-clé).
5. Relire la grille ligne par ligne.

**Exemple** (message `RENDEZVOUSAMIDI`, mot-clé `PORTE`) :

```
 P  O  R  T  E
 R  E  N  D  E
 Z  V  O  U  S
 A  M  I  D  I
```

Ordre alphabétique du mot-clé : **E (col. 5) → O (col. 2) → P (col. 1) → R (col. 3) → T (col. 4)**.

Lecture : `ESI` + `EVM` + `RZA` + `NOI` + `DUD` → **`ESIEVMRZANOIDUD`**.

Les captures ci-dessous illustrent un second exemple : `BONJOURMONDE` avec le mot-clé `CAB` → **`OOMDNUOEBJRN`**. L'interface affiche la grille avec l'ordre de lecture des colonnes.

| Chiffrement | Déchiffrement |
|:-:|:-:|
| ![Transposition - chiffrement](screenshots/transposition-encrypt.png) | ![Transposition - déchiffrement](screenshots/transposition-decrypt.png) |

---

## 🔹 TP2 — Chiffrement de Vigenère

### 1. Chiffrement

**Principe.** Contrairement à César (un seul décalage), Vigenère utilise une **clé de plusieurs lettres** : chaque lettre de la clé donne le décalage appliqué à la lettre correspondante du message.

`Cᵢ = (Mᵢ + Kᵢ) mod 26`

**Réalisation.**

1. Vérifier que la clé contient au moins une lettre.
2. **Répéter la clé** autant de fois que nécessaire pour couvrir les lettres du message.
3. Pour chaque lettre, ajouter l'indice de la lettre de clé correspondante, modulo 26.
4. Les caractères non alphabétiques sont recopiés et **ne consomment pas** de lettre de clé.

**Exemple** (message `ATTAQUE`, clé `CLE`) :

| Message | A | T | T | A | Q | U | E |
|---------|---|---|---|---|---|---|---|
| Clé répétée | C | L | E | C | L | E | C |
| Chiffré | C | E | X | C | B | Y | G |

Résultat : **`CEXCBYG`**.

![Vigenère - chiffrement](screenshots/vigenere-encrypt.png)

### 2. Déchiffrement

`Mᵢ = (Cᵢ − Kᵢ) mod 26` — même clé répétée, avec soustraction au lieu d'addition. Le déchiffrement de `CEXCBYG` avec `CLE` redonne `ATTAQUE`.

![Vigenère - déchiffrement](screenshots/vigenere-decrypt.png)

### 3. Cryptanalyse (le « Casseur »)

**Idée.** Si la clé a une longueur `L`, les lettres aux positions `0, L, 2L, …` ont toutes été chiffrées avec **le même décalage** : chaque groupe se comporte comme un chiffrement de César. On peut donc leur appliquer une **analyse fréquentielle**.

**Étapes de la méthode.**

1. **Nettoyer** le texte chiffré (ne garder que les lettres).
2. **Déterminer la longueur `L`** de la clé :
   - soit saisie par l'utilisateur (champ facultatif) ;
   - soit **détectée automatiquement** quand le champ est vide : on retient la plus petite longueur dont l'**indice de coïncidence** moyen se rapproche de celui du français (≈ 0,078).
3. **Répartir** les lettres en `L` groupes (les lettres de même position modulo `L`).
4. Pour chaque groupe, **compter les fréquences** des lettres.
5. **Estimer le décalage** du groupe, selon l'une des deux méthodes ci-dessous.
6. **Assembler** les décalages pour former la **clé trouvée**.
7. **Déchiffrer** le texte avec cette clé et afficher le résultat.

**Méthodes d'estimation du décalage.**

| Méthode | Principe | Statut |
|---------|----------|--------|
| **Méthode E** | La lettre la plus fréquente du groupe est supposée être un **E** chiffré (lettre la plus fréquente en français). Le décalage est l'écart entre cette lettre et E. | Par défaut |
| **Test du χ²** | On teste les 26 décalages et on retient celui qui rend la distribution du groupe la plus proche de la distribution du français. | En option (case à cocher) |

**Limites.** Le résultat dépend de la longueur du texte (trop court, les fréquences ne sont pas fiables), de la langue du message et de la justesse de `L`. L'interface **avertit** lorsque le texte est court pour la longueur de clé utilisée : la clé trouvée peut alors être fausse. La méthode **ne garantit pas** la récupération exacte de la clé.

La capture ci-dessous montre un texte de 234 lettres : longueur détectée automatiquement (`L = 6`), clé trouvée `ORANGE`, texte clair reconstitué.

![Vigenère - cryptanalyse](screenshots/vigenere-cryptanalysis.png)

---

## 🔹 TP3 — A. RSA jouet

**Principe.** RSA repose sur deux clés : une clé **publique** `(n, e)` pour chiffrer et une clé **privée** `d` pour déchiffrer. Ici, avec de **petits nombres** (pédagogique, **non sécurisé**), tout est calculé à la main.

| Élément | Formule |
|---------|---------|
| Module | `n = p × q` |
| Indicatrice d'Euler | `φ = (p − 1)(q − 1)` |
| Clé publique | `e` premier avec `φ` |
| Clé privée | `d` tel que `(e × d) mod φ = 1` |
| Chiffrement | `c = mᵉ mod n` |
| Déchiffrement | `m = cᵈ mod n` |

L'interface est organisée en **trois étapes** :

1. **Fabriquer les clés** : à partir de `p`, `q`, `e`, calcul de `n`, `φ` et `d`. L'application vérifie que `e` est premier avec `φ`, que `n > 25` et signale si `p` ou `q` ne sont pas premiers.
2. **Chiffrer / déchiffrer** : un mot (A = 0 … Z = 25, **chaque lettre est chiffrée séparément**) ou une liste de nombres. Un bouton reprend directement les clés de l'étape 1.
3. **Casser une petite clé** : à partir de la clé publique `(n, e)`, l'application **factorise `n`**, retrouve `p`, `q`, `φ` puis `d`, et déchiffre un message intercepté.

**Réalisation.**

- `d` est trouvé par **recherche exhaustive** : on essaie `d = 1, 2, 3, …` jusqu'à `(e × d) mod φ = 1`.
- La puissance modulaire est calculée **sans fonction toute faite** : `r = 1`, puis on répète `e` fois `r = (r × m) mod n` (arithmétique `BigInt` au-delà de `n ≈ 9,4 × 10⁷` pour éviter tout dépassement).
- Pour que le navigateur reste fluide, `n` est limité à **2 000 000** et les exposants à **1 000 000**.
- Le cassage cherche le plus petit diviseur de `n` : il est efficace sur de petits nombres et **impraticable** sur de vraies clés, ce qui illustre pourquoi RSA est sûr avec de très grands nombres premiers.

**Exemple** (`p = 5`, `q = 11`, `e = 3`) :

- `n = 55`, `φ = 40`, `d = 27` (car `3 × 27 = 81 = 2 × 40 + 1`) ;
- le mot `BSD` correspond à `1 18 3` ; chiffré : `1³ mod 55 = 1`, `18³ mod 55 = 2`, `3³ mod 55 = 27` → **`1 2 27`** ;
- le déchiffrement avec `d = 27` redonne `BSD`.

| Fabrication des clés | Chiffrement / déchiffrement | Cassage |
|:-:|:-:|:-:|
| ![RSA - clés](screenshots/rsa-keys.png) | ![RSA - chiffrement et déchiffrement](screenshots/rsa-encrypt-decrypt.png) | ![RSA - cassage](screenshots/rsa-crack.png) |

---

## 🔹 TP3 — B. Fonctions de hachage SHA-256

**Principe.** Une fonction de hachage produit une **empreinte de 256 bits** (64 caractères hexadécimaux) d'un message. Hacher **n'est pas chiffrer** : il n'y a pas de clé et on ne peut pas revenir en arrière. La moindre modification du message change totalement l'empreinte.

Exemple : `SHA-256("abc")` = `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`.

**Fonctionnalités.**

1. **Empreinte d'un texte** : calculée en direct pendant la saisie (le texte vide a lui aussi une empreinte).
2. **Empreinte d'un fichier** : sélection d'un fichier, affichage de son nom, de sa taille et de son empreinte.
3. **Comparaison de deux fichiers** : si les deux empreintes sont égales, les fichiers sont **identiques** ; sinon ils ont été **modifiés**.
4. **Bonus — retrouver un mot de passe** : à partir de l'empreinte d'un mot de passe de **4 lettres majuscules**, l'application teste par force brute les 26⁴ = **456 976** combinaisons (`AAAA` … `ZZZZ`), avec une barre de progression qui ne bloque pas l'interface.

**Réalisation.**

- Le calcul utilise `crypto.subtle.digest("SHA-256", …)` du navigateur. Cette API n'est disponible qu'en **`localhost` ou en HTTPS** ; un message d'erreur l'indique sinon.
- Le bonus illustre pourquoi on ne stocke pas de mots de passe « simples » hachés sans protection supplémentaire : un espace de recherche réduit se parcourt très vite.

| Empreinte d'un texte | Empreinte d'un fichier |
|:-:|:-:|
| ![SHA-256 - texte](screenshots/sha256-text.png) | ![SHA-256 - fichier](screenshots/sha256-file.png) |

| Comparaison de fichiers | Bonus : mot de passe |
|:-:|:-:|
| ![SHA-256 - comparaison](screenshots/sha256-compare.png) | ![SHA-256 - force brute](screenshots/sha256-bruteforce.png) |

---

## 🔹 Challenge — Multi-couches

**Objectif.** Déchiffrer automatiquement un message intercepté qui a subi **plusieurs chiffrements successifs** (César, substitution, transposition), dont certaines clés César sont inconnues.

**Fonctionnement.**

1. Saisir le **message intercepté**.
2. Définir les **couches dans l'ordre où on doit les retirer** : l'étape 1 est la **dernière** couche appliquée au chiffrement. Le nombre de couches est ajustable, et chaque couche peut être retirée.
3. Pour chaque couche : choisir l'algorithme et sa clé. Pour une couche **César**, cocher **« k inconnu »** : l'outil testera les 25 clés.
4. Lancer le déchiffrement : l'application teste **toutes les combinaisons** de clés César inconnues (25, ou 25 × 25 = 625 essais pour deux couches ; **maximum 2** couches à `k` inconnu), retire les couches dans l'ordre saisi et **note la lisibilité** de chaque texte obtenu.
5. Le résultat **le plus lisible** s'affiche avec les clés testées ; la liste complète des essais est consultable.

**Exemple** : `RENDEZVOUSAMIDI` chiffré par transposition (`PORTE`) puis par César (`k = 3`) donne `HVLHYPUCDQRLGXG`. Couches à retirer : étape 1 = César (k inconnu), étape 2 = transposition `PORTE`. L'outil retrouve `k = 3` et le message d'origine.

![Multi-couches](screenshots/multicouches.png)

---

## 📁 Architecture du projet

```
Projet_BSD/
├── CryptoBox-web/
│   ├── src/
│   │   ├── lib/
│   │   │   ├── cryptobox.ts        # César, substitution, transposition, multi-couches, score de lisibilité
│   │   │   ├── vigenere.ts         # Vigenère + casseur (longueur inconnue, méthode E, χ²)
│   │   │   ├── rsa.ts              # RSA jouet (clés, chiffrement, cassage)
│   │   │   ├── sha256.ts           # Empreintes SHA-256 + bonus mot de passe
│   │   │   └── *.test.ts           # Tests unitaires (cryptobox, vigenere, rsa, sha256)
│   │   ├── routes/
│   │   │   └── index.tsx           # Interface (une page, un panneau par algorithme)
│   │   ├── components/ui/          # Composants d'interface (shadcn/ui)
│   │   ├── test/                   # Configuration des tests et test de routage
│   │   └── styles.css
│   ├── public/
│   ├── package.json
│   ├── vite.config.ts
│   └── vitest.config.ts
├── screenshots/                    # Captures utilisées dans ce README
└── README.md
```

---

## 🛠 Technologies utilisées

| Technologie | Rôle |
|-------------|------|
| React 19 + TypeScript | Interface et implémentation des algorithmes |
| TanStack Start / Router | Framework et routage |
| Vite | Environnement de développement et de build |
| Tailwind CSS 4 + shadcn/ui | Mise en forme et composants |
| Web Crypto API | Calcul de SHA-256 uniquement |
| Vitest | Tests unitaires |
| Git / GitHub | Versionnement et collaboration |

---

## 🚀 Installation et exécution

**Prérequis** : Node.js + npm, Git.

```bash
git clone https://github.com/ChaimaHerkat/Projet_BSD.git
cd Projet_BSD/CryptoBox-web
npm install
```

```bash
npm run dev        # développement (ouvrir l'adresse affichée dans le terminal)
npm run build      # production
npm run test       # tests unitaires
```

---

## 🧪 Exemples de vérification

| Algorithme | Message | Clé | Résultat |
|------------|---------|-----|----------|
| César | `BONJOUR` | `3` | `ERQMRXU` |
| Substitution | `ATTAQUE` | `QWERTYUIOPASDFGHJKLZXCVBNM` | `QZZQJXT` |
| Transposition | `RENDEZVOUSAMIDI` | `PORTE` | `ESIEVMRZANOIDUD` |
| Vigenère | `ATTAQUE` | `CLE` | `CEXCBYG` |
| RSA jouet | `BSD` | `p = 5, q = 11, e = 3` (`n = 55`, `d = 27`) | `1 2 27` |
| SHA-256 | `abc` | — | `ba7816bf…20015ad` |

## ✅ Tests

```bash
cd CryptoBox-web
npm run test
```

La suite comporte **53 tests**, tous réussis, répartis en quatre fichiers de `src/lib/` plus un test de routage.

| Fichier | Tests | Ce qui est vérifié |
|---------|:-----:|--------------------|
| `cryptobox.test.ts` | 12 | Exemples de l'énoncé (César, substitution, transposition), déchiffrement de la transposition, normalisation du texte, force brute de César (`k = 3` classé en premier), challenge multi-couches (ordre de retrait, 25 essais pour une clé inconnue, 625 pour deux, refus de trois, message sans lettre, longueur de transposition incompatible) |
| `vigenere.test.ts` | 13 | `ATTAQUE` + `CLE` → `CEXCBYG` et inverse, aller-retour, non-lettres recopiées et clé qui n'avance que sur les lettres, accents, clé invalide ; cryptanalyse : détection de la longueur `L = 6`, méthode E, méthode χ², mode automatique, texte trop court |
| `rsa.test.ts` | 17 | Clés (`n = 55`, `φ = 40`, `d = 27`), validation de `e`, `BSD` ↔ `1 2 27`, aller-retour sur tout l'alphabet, grands modules (`BigInt`), factorisation et cassage de la clé |
| `sha256.test.ts` | 10 | Empreintes de `abc` et du texte vide, sensibilité à une modification, empreinte et comparaison de fichiers, bonus : retrouver un mot de passe et suivre la progression |
| `app-routing.test.tsx` | 1 | La page d'accueil est bien routée |

> **Limite connue de la méthode E.** Sur un texte de quelques centaines de lettres, la lettre la plus fréquente d'une colonne n'est pas toujours le `E` : la méthode peut se tromper sur une lettre de la clé (par exemple `CRANGE` au lieu de `ORANGE`). Le test l'accepte (au moins 5 lettres sur 6), tandis que la méthode χ² retrouve la clé exacte sur le même texte.

---

## 👩‍💻 Réalisation

Projet réalisé dans le cadre des travaux pratiques de BSD.

- GitHub : [ChaimaHerkat](https://github.com/ChaimaHerkat)
- Dépôt : [Projet_BSD](https://github.com/ChaimaHerkat/Projet_BSD)

*CryptoBox — Exploring Cryptography Through Implementation.*