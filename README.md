# 🔐 CryptoBox

**Chiffrer, déchiffrer et attaquer des algorithmes de cryptographie, directement dans le navigateur.**

Travaux pratiques BSD · TP1, TP2 et TP3 · Auteures : Chaima Herkat, Khaoula Mimoune

![Page d'accueil de CryptoBox avec les sept algorithmes](screenshots/home.png)

---

## Sommaire

- [Présentation du projet](#présentation-du-projet)
- [Démarrage rapide](#démarrage-rapide)
- [Parcours de démonstration en 5 minutes](#parcours-de-démonstration-en-5-minutes)
- [Conventions communes](#conventions-communes)
- [TP1 Chiffrement classique](#tp1-chiffrement-classique)
- [TP2 Chiffrement de Vigenère](#tp2-chiffrement-de-vigenère)
- [TP3 partie A RSA jouet](#tp3-partie-a-rsa-jouet)
- [TP3 partie B Fonctions de hachage SHA-256](#tp3-partie-b-fonctions-de-hachage-sha-256)
- [Challenge Multi-couches](#challenge-multi-couches)
- [Architecture du projet](#architecture-du-projet)
- [Technologies utilisées](#technologies-utilisées)
- [Tests automatiques](#tests-automatiques)
- [Limites et choix de conception](#limites-et-choix-de-conception)

---

## Présentation du projet

CryptoBox est une application Web (React + TypeScript) qui regroupe **sept outils** de cryptographie. Pour chaque algorithme, on peut chiffrer, déchiffrer, et le plus souvent **l'attaquer** (force brute, analyse de fréquences, factorisation).

| Partie | Thème | Ce que fait l'application |
|--------|-------|---------------------------|
| **TP1** | Chiffrement classique | César avec force brute classée, substitution monoalphabétique, transposition par colonnes |
| **TP2** | Chiffrement polyalphabétique | Vigenère, avec un casseur qui retrouve la longueur de clé puis la clé |
| **TP3 · A** | Cryptographie à clé publique | RSA jouet : fabrication des clés, chiffrement, déchiffrement, cassage par factorisation |
| **TP3 · B** | Fonctions de hachage | SHA-256 d'un texte et d'un fichier, comparaison de deux fichiers |
| **TP3 · B ⭐ Bonus** | Force brute sur une empreinte | Retrouver un mot de passe de 4 lettres à partir de son empreinte SHA-256 |
| **Challenge** | Chiffrements enchaînés | Multi-couches : déchiffrement automatique avec clés César inconnues |

**Principe de réalisation.** Tous les algorithmes (César, substitution, transposition, Vigenère, RSA) sont **codés à la main**, sans bibliothèque cryptographique. La seule exception est le calcul de SHA-256, confié à l'API standard du navigateur (`Web Crypto`). L'application l'indique dans son bandeau : *« Algorithmes codés à la main · SHA-256 via la bibliothèque standard »*.

**Fonctionnalités additionnelles.**

| Fonctionnalité | Intérêt |
|----------------|---------|
| Force brute de César **classée par lisibilité** | Le bon décalage arrive en premier, sans lire les 25 essais |
| Longueur de clé Vigenère **détectée automatiquement** (indice de coïncidence) | Le casseur fonctionne même sans connaître `L` |
| Méthode **χ²** en option pour Vigenère | Plus fiable que la méthode « lettre la plus fréquente = E » |
| Clé de substitution **aléatoire** en un clic | Génération d'une clé valide (mélange de Fisher-Yates) |
| Option **« Conserver les espaces et la ponctuation »** | Messages lisibles après chiffrement |
| **53 tests automatiques** | Vérification des algorithmes à chaque modification |

---

## Démarrage rapide

**Prérequis** : Node.js, npm, Git.

```bash
git clone https://github.com/ChaimaHerkat/Projet_BSD.git
cd Projet_BSD/CryptoBox-web
npm install
npm run dev      # lance l'application : ouvrir l'adresse affichée dans le terminal
```

| Commande | Rôle |
|----------|------|
| `npm run dev` | Mode développement |
| `npm run build` | Version de production |
| `npm run test` | 53 tests unitaires |

> Pendant `npm install`, des avertissements (`deprecated eslint`, `vulnerabilities`) peuvent s'afficher. Ils concernent des outils de développement et n'empêchent ni l'application ni les tests de fonctionner.

---

## Parcours de démonstration en 5 minutes

Chaque ligne est un test que l'on peut refaire dans l'application. Les résultats ont été vérifiés à la main.

| # | Outil | À saisir | Résultat attendu |
|---|-------|----------|------------------|
| 1 | César, chiffrer | `BONJOUR`, `k = 3` | `ERQMRXU` |
| 2 | César, force brute | `ERQMRXU` | `k = 3` en tête : `BONJOUR` |
| 3 | Substitution, déchiffrer | `QZZQJXT`, clé `QWERTYUIOPASDFGHJKLZXCVBNM` | `ATTAQUE` |
| 4 | Transposition, chiffrer | `BONJOURMONDE`, mot-clé `CAB` | `OOMDNUOEBJRN` |
| 5 | Vigenère, chiffrer | `ATTAQUE`, clé `CLE` | `CEXCBYG` |
| 6 | Vigenère, casseur | Un texte chiffré d'environ 230 lettres, champ `L` vide | `L = 6`, clé `ORANGE` |
| 7 | RSA, clés | `p = 5`, `q = 11`, `e = 3` | `n = 55`, `φ = 40`, `d = 27` |
| 8 | RSA, chiffrer | `BSD` avec `(55, 3)` | `1 2 27` |
| 9 | RSA, casser | `n = 55`, `e = 3`, message `1 2 27` | `p = 5`, `q = 11`, `d = 27`, texte `BSD` |
| 10 | SHA-256, texte | `abc` | `ba7816bf…20015ad` |
| 11 | SHA-256, fichiers | `exemple1.txt` et `exemple2-modifie.txt` | « Modifiés : empreintes différentes » |
| 12 | SHA-256, bonus | `e12e115a…d23677` | Mot de passe `ABCD` |
| 13 | Multi-couches | `HVLHYPUCDQRLGXG`, César (k inconnu) puis transposition `PORTE` | `RENDEZVOUSAMIDI`, `k = 3` |

---

## Conventions communes

- L'alphabet est l'alphabet latin de **26 lettres** (A = 0, B = 1, …, Z = 25).
- Le texte est **normalisé** : majuscules et accents retirés (`Été à Paris !` devient `ETEAPARIS`).
- Pour César, la substitution et la transposition, espaces, chiffres et ponctuation sont **supprimés par défaut**. La case **« Conserver les espaces et la ponctuation »** les recopie tels quels.
- Pour **Vigenère**, les caractères non alphabétiques sont toujours **recopiés** et la clé **n'avance que sur les lettres** : `ATTAQUE A L'AUBE` avec la clé `CLE` donne `CEXCBYG L P'CFFG`.
- Le déchiffrement est l'**opération inverse exacte** du chiffrement : `déchiffrer(chiffrer(M, k), k) = M`.
- Chaque algorithme valide ses entrées et affiche un **message d'erreur explicite** (clé invalide, texte trop court, etc.).

---

## TP1 Chiffrement classique

### 1. Chiffrement de César

**Principe.** Chaque lettre est décalée de `k` positions dans l'alphabet.

| Opération | Formule |
|-----------|---------|
| Chiffrement | `Cᵢ = (Mᵢ + k) mod 26` |
| Déchiffrement | `Mᵢ = (Cᵢ − k) mod 26` |

**Réalisation.**

1. Convertir chaque lettre en indice (0 à 25).
2. Ajouter ou retrancher `k`, puis appliquer un modulo 26 **toujours positif** (clés négatives ou supérieures à 25 acceptées).
3. Reconvertir l'indice en lettre.

**Exemple** (`BONJOUR`, `k = 3`) :

| Lettre | B | O | N | J | O | U | R |
|--------|---|---|---|---|---|---|---|
| Indice | 1 | 14 | 13 | 9 | 14 | 20 | 17 |
| + 3 mod 26 | 4 | 17 | 16 | 12 | 17 | 23 | 20 |
| Chiffré | E | R | Q | M | R | X | U |

Résultat : **`ERQMRXU`**.

**Attaque par force brute.** L'espace des clés ne contient que 25 décalages non triviaux. L'outil :

1. déchiffre le message avec les 25 décalages ;
2. **note la lisibilité** de chaque résultat (fréquences des lettres du français, bigrammes courants comme `ES`, `EN`, `LE`, mots usuels reconnus) ;
3. **classe les essais** et présente en premier la clé la plus probable ; la liste des 25 clés testées reste consultable.

**Démonstration.**

| Chiffrement | Déchiffrement | Force brute |
|:-:|:-:|:-:|
| ![César : BONJOUR chiffré avec k = 3](screenshots/cesar-encrypt.png) | ![César : ERQMRXU déchiffré avec k = 3](screenshots/cesar-decrypt.png) | ![César : force brute, clé la plus probable k = 3](screenshots/cesar-bruteforce.png) |
| `BONJOUR`, `k = 3` → `ERQMRXU` | `ERQMRXU`, `k = 3` → `BONJOUR` | `ERQMRXU` → `k = 3`, `BONJOUR` |

---

### 2. Substitution monoalphabétique

**Principe.** Chaque lettre est remplacée par une lettre fixe, définie par une **clé de 26 lettres distinctes**.

```
Alphabet clair : A B C D E F G H I J K L M N O P Q R S T U V W X Y Z
Clé            : Q W E R T Y U I O P A S D F G H J K L Z X C V B N M
```

**Réalisation.**

1. **Valider la clé** : exactement 26 lettres, toutes distinctes ; sinon une erreur est affichée et rien n'est chiffré.
2. **Chiffrement** : la lettre d'indice *i* devient `clé[i]`.
3. **Déchiffrement** : on cherche la lettre chiffrée **dans la clé** pour retrouver la lettre claire (table inverse).
4. Le bouton **« Aléatoire »** génère une clé valide.

**Exemple** (`ATTAQUE`, clé `QWERTYUIOPASDFGHJKLZXCVBNM`) : `A→Q`, `T→Z`, `T→Z`, `A→Q`, `Q→J`, `U→X`, `E→T`, soit **`QZZQJXT`**.

**Démonstration.**

| Chiffrement (clé aléatoire) | Déchiffrement (clé `QWERTY…`) |
|:-:|:-:|
| ![Substitution : BONJOUR chiffré avec une clé aléatoire](screenshots/substitution-encrypt.png) | ![Substitution : QZZQJXT déchiffré en ATTAQUE](screenshots/substitution-decrypt.png) |
| `BONJOUR` → `JPSKPYH` | `QZZQJXT` → `ATTAQUE` |

---

### 3. Transposition par colonnes

**Principe.** Les lettres ne changent pas, seule leur **position** change. Le message est écrit ligne par ligne dans une grille dont les colonnes portent les lettres du mot-clé, puis lu **colonne par colonne dans l'ordre alphabétique** du mot-clé.

**Chiffrement.**

1. Nombre de colonnes = longueur du mot-clé.
2. Écrire le message ligne par ligne.
3. Compléter la dernière ligne avec du remplissage (`X`) si nécessaire.
4. Trier les lettres du mot-clé pour obtenir l'ordre de lecture ; les **lettres répétées** sont départagées par leur position de gauche à droite.
5. Lire les colonnes dans cet ordre.

**Déchiffrement.**

1. Vérifier que la longueur du chiffré est un multiple de celle du mot-clé (sinon, erreur explicite).
2. Hauteur de la grille = `nombre de lettres / nombre de colonnes`.
3. Découper le chiffré en colonnes de cette hauteur et les replacer à leur position d'origine.
4. Relire la grille ligne par ligne.

**Exemple A** (`RENDEZVOUSAMIDI`, mot-clé `PORTE`) :

```
 P  O  R  T  E
 R  E  N  D  E
 Z  V  O  U  S
 A  M  I  D  I
```

Ordre de lecture : **E (col. 5), O (col. 2), P (col. 1), R (col. 3), T (col. 4)**.
Lecture : `ESI` + `EVM` + `RZA` + `NOI` + `DUD` = **`ESIEVMRZANOIDUD`**.

**Exemple B** (utilisé pour les captures, `BONJOURMONDE`, mot-clé `CAB`) : grille `BON / JOU / RMO / NDE`, ordre de lecture `A` (col. 2), `B` (col. 3), `C` (col. 1), soit `OOMD` + `NUOE` + `BJRN` = **`OOMDNUOEBJRN`**. L'interface affiche la grille avec l'ordre de lecture des colonnes.

**Démonstration.**

| Chiffrement | Déchiffrement |
|:-:|:-:|
| ![Transposition : BONJOURMONDE chiffré avec CAB](screenshots/transposition-encrypt.png) | ![Transposition : OOMDNUOEBJRN déchiffré avec CAB](screenshots/transposition-decrypt.png) |
| `BONJOURMONDE`, `CAB` → `OOMDNUOEBJRN` | `OOMDNUOEBJRN`, `CAB` → `BONJOURMONDE`, grille affichée |

---

## TP2 Chiffrement de Vigenère

### 1. Chiffrement et déchiffrement

**Principe.** Contrairement à César (un seul décalage), Vigenère utilise une **clé de plusieurs lettres** : chaque lettre de la clé donne le décalage appliqué à la lettre correspondante du message.

`Cᵢ = (Mᵢ + Kᵢ) mod 26` et `Mᵢ = (Cᵢ − Kᵢ) mod 26`

**Réalisation.**

1. Vérifier que la clé contient au moins une lettre.
2. **Répéter la clé** pour couvrir les lettres du message.
3. Additionner (ou soustraire) l'indice de la lettre de clé, modulo 26.
4. Les non-lettres sont recopiées et ne consomment pas de lettre de clé.

**Exemple** (`ATTAQUE`, clé `CLE`) :

| Message | A | T | T | A | Q | U | E |
|---------|---|---|---|---|---|---|---|
| Clé répétée | C | L | E | C | L | E | C |
| Chiffré | C | E | X | C | B | Y | G |

Résultat : **`CEXCBYG`**.

| Chiffrement | Déchiffrement |
|:-:|:-:|
| ![Vigenère : ATTAQUE chiffré avec CLE](screenshots/vigenere-encrypt.png) | ![Vigenère : CEXCBYG déchiffré avec CLE](screenshots/vigenere-decrypt.png) |
| `ATTAQUE`, `CLE` → `CEXCBYG` | `CEXCBYG`, `CLE` → `ATTAQUE` |

### 2. Cryptanalyse : le casseur

**Idée.** Si la clé a une longueur `L`, les lettres aux positions `0, L, 2L, …` ont été chiffrées avec **le même décalage** : chaque groupe est un chiffrement de César, attaquable par **analyse de fréquences**.

**Étapes.**

1. **Nettoyer** le texte chiffré (ne garder que les lettres).
2. **Déterminer la longueur `L`** :
   - soit saisie par l'utilisateur (champ facultatif) ;
   - soit **détectée automatiquement** quand le champ est vide : on retient la plus petite longueur (jusqu'à 20) dont l'**indice de coïncidence** moyen atteint 0,07, valeur proche de celle du français (≈ 0,078).
3. **Répartir** les lettres en `L` groupes.
4. **Compter les fréquences** de chaque groupe.
5. **Estimer le décalage** du groupe (méthodes ci-dessous).
6. **Assembler** les décalages en une **clé**, puis **déchiffrer** le texte.

| Méthode | Principe | Statut |
|---------|----------|--------|
| **Méthode E** | La lettre la plus fréquente du groupe est supposée être un **E** chiffré ; le décalage est son écart avec E | Par défaut |
| **Test du χ²** | On teste les 26 décalages et on garde celui qui rapproche le plus la distribution du groupe de celle du français | Option (case à cocher) |

**Limites.** Le résultat dépend de la longueur du texte (trop court, les fréquences sont peu fiables), de la langue du message et de la justesse de `L`. L'interface **avertit** quand le texte est court pour la longueur de clé utilisée : la clé trouvée peut alors être fausse. Aucune des deux méthodes ne garantit la clé exacte ; sur un texte de quelques centaines de lettres, la méthode E peut se tromper sur une lettre de la clé (la méthode χ² est plus robuste).

**Démonstration.** Texte chiffré de 234 lettres, champ `L` laissé vide : longueur détectée automatiquement (`L = 6`), clé trouvée `ORANGE`, texte clair reconstitué, avec l'avertissement « Texte court pour L = 6 : la clé trouvée peut être fausse ».

![Vigenère : casseur, L = 6 détecté, clé ORANGE](screenshots/vigenere-cryptanalysis.png)

---

## TP3 partie A RSA jouet

**Principe.** RSA repose sur deux clés : une clé **publique** `(n, e)` pour chiffrer et une clé **privée** `d` pour déchiffrer. Ici, avec de **petits nombres** (but pédagogique, **non sécurisé**), tout se vérifie à la main.

| Élément | Formule |
|---------|---------|
| Module | `n = p × q` |
| Indicatrice d'Euler | `φ = (p − 1)(q − 1)` |
| Clé publique | `e` premier avec `φ` |
| Clé privée | `d` tel que `(e × d) mod φ = 1` |
| Chiffrement | `c = mᵉ mod n` |
| Déchiffrement | `m = cᵈ mod n` |

**Réalisation.**

- `d` est trouvé par **recherche exhaustive** : on essaie `d = 1, 2, 3, …` jusqu'à `(e × d) mod φ = 1`.
- La puissance modulaire est calculée **sans fonction toute faite** : `r = 1`, puis `e` fois `r = (r × m) mod n` ; l'arithmétique `BigInt` prend le relais pour les grands `n` afin d'éviter tout dépassement.
- Un mot est converti lettre par lettre (A = 0 … Z = 25) et **chaque lettre est chiffrée séparément**.
- Pour que le navigateur reste fluide, `n` est limité à **2 000 000** et les exposants à **1 000 000**.
- L'application vérifie que `e` est premier avec `φ`, que `n > 25`, et signale si `p` ou `q` ne sont pas premiers.

**Exemple** (`p = 5`, `q = 11`, `e = 3`) : `n = 55`, `φ = 40`, `d = 27` car `3 × 27 = 81 = 2 × 40 + 1`.
Le mot `BSD` correspond à `1 18 3`. Chiffrement : `1³ mod 55 = 1`, `18³ mod 55 = 2`, `3³ mod 55 = 27`, soit **`1 2 27`**.

L'interface suit trois étapes.

### Étape 1 : fabriquer les clés

On saisit `p`, `q`, `e` : l'application calcule `n`, `φ` et `d`.

![RSA : p = 5, q = 11, e = 3 donnent n = 55, φ = 40, d = 27](screenshots/rsa-keys.png)

### Étape 2 : chiffrer et déchiffrer

| Chiffrement | Déchiffrement |
|:-:|:-:|
| ![RSA : BSD chiffré en 1 2 27 avec n = 55 et e = 3](screenshots/rsa-encrypt.png) | ![RSA : 1 2 27 déchiffré en BSD avec n = 55 et d = 27](screenshots/rsa-decrypt.png) |
| `BSD` avec `(55, 3)` → `1 2 27` | `1 2 27` avec `(55, 27)` → `BSD` (`1 18 3`) |

Le bouton **« Utiliser les clés de l'étape 1 »** reprend directement `n`, `e` et `d`.

### Étape 3 : casser une petite clé

À partir de la seule clé publique `(n, e)`, l'application **factorise `n`**, retrouve `p`, `q`, `φ`, puis `d`, et déchiffre le message intercepté. Cela montre pourquoi RSA n'est sûr qu'avec de très grands nombres premiers : factoriser `55` est immédiat, factoriser un nombre de plusieurs centaines de chiffres ne l'est pas.

![RSA : cassage de n = 55, e = 3 : p = 5, q = 11, d = 27, message BSD](screenshots/rsa-crack.png)

---

## TP3 partie B Fonctions de hachage SHA-256

**Principe.** Une fonction de hachage produit une **empreinte de 256 bits** (64 caractères hexadécimaux). Hacher **n'est pas chiffrer** : il n'y a ni clé ni retour en arrière, et la moindre modification du message change totalement l'empreinte.

Exemple : `SHA-256("abc")` = `ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad`.

**Réalisation.**

- Le calcul utilise `crypto.subtle.digest("SHA-256", …)` du navigateur. Cette API n'est disponible qu'en **`localhost` ou en HTTPS** ; sinon l'application affiche un message d'erreur.
- Un fichier est lu en mémoire, haché, puis son nom, sa taille et son empreinte sont affichés.

### 1. Empreinte d'un texte

Calculée en direct pendant la saisie.

![SHA-256 : empreinte du texte abc](screenshots/sha256-text.png)

### 2. Empreinte d'un fichier

Ici `exemple1.txt` (11 octets) : empreinte `272ca45d…90d6d7`.

![SHA-256 : empreinte du fichier exemple1.txt, 11 octets](screenshots/sha256-file.png)

### 3. Comparaison de deux fichiers

Si les deux empreintes sont égales, les fichiers sont **identiques** ; sinon, ils ont été **modifiés**.

| Fichiers identiques | Fichiers modifiés |
|:-:|:-:|
| ![SHA-256 : exemple1-copie.txt et exemple1.txt, même empreinte](screenshots/sha256-compare-meme-empreinte.png) | ![SHA-256 : exemple1-copie.txt et exemple2-modifie.txt, empreintes différentes](screenshots/sha256-compare-empreinte-differente.png) |
| `exemple1-copie.txt` et `exemple1.txt` : « Identiques : même empreinte » | `exemple1-copie.txt` et `exemple2-modifie.txt` : « Modifiés : empreintes différentes » |

#### Fichiers d'exemple

Les trois fichiers utilisés pour ces tests sont dans le dossier [`fichiers-test/`](fichiers-test/). Chacun fait **11 octets** et ne contient **aucun retour à la ligne final**.

| Fichier | Contenu | Empreinte SHA-256 |
|---------|---------|-------------------|
| [`exemple1.txt`](fichiers-test/exemple1.txt) | `Bonjour BSD` | `272ca45d5a920b8496b2a331c5c259d746f73ae58e6fd8287e89aae39f90d6d7` |
| [`exemple1-copie.txt`](fichiers-test/exemple1-copie.txt) | `Bonjour BSD` (copie identique) | `272ca45d5a920b8496b2a331c5c259d746f73ae58e6fd8287e89aae39f90d6d7` |
| [`exemple2-modifie.txt`](fichiers-test/exemple2-modifie.txt) | `Bonjour BSA` (une seule lettre change) | `b9d73d788bd71f10172aadd5a0e3c1eca317ee800412f614b22bc44fd0577f8d` |

- `exemple1.txt` et `exemple1-copie.txt` ont la **même empreinte** : fichiers identiques.
- `exemple1.txt` et `exemple2-modifie.txt` ne diffèrent que d'**une lettre** (`D` devient `A`), mais leurs empreintes n'ont plus rien en commun : fichiers modifiés.

On peut vérifier ces empreintes dans un terminal, depuis la racine du dépôt :

```bash
sha256sum fichiers-test/*.txt
```

> Ne pas ouvrir ces fichiers pour les enregistrer à nouveau dans un éditeur : un retour à la ligne final s'ajouterait et les empreintes changeraient.

### 4. ⭐ Bonus : retrouver un mot de passe par force brute

**Objectif.** À partir de l'**empreinte SHA-256** d'un mot de passe de **4 lettres majuscules**, retrouver le mot de passe.

**Méthode.**

1. Générer toutes les combinaisons de `AAAA` à `ZZZZ`, soit 26⁴ = **456 976** possibilités.
2. Calculer l'empreinte de chacune.
3. S'arrêter dès qu'elle correspond à l'empreinte donnée.
4. Une **barre de progression** s'affiche et l'interface reste fluide pendant la recherche.

**Démonstration.** On tape `ABCD` dans la zone de texte : l'empreinte est `e12e115acf4552b2568b55e93cbd39394c4ef81c82447fafc997882a02d23677`. On la colle dans le bonus et on lance **« Chercher (AAAA … ZZZZ) »** : l'application retrouve **`ABCD`**.

![SHA-256 bonus : l'empreinte e12e115a… retrouve le mot de passe ABCD](screenshots/sha256-bruteforce.png)

**Ce que cela montre.** Un mot de passe court dont on connaît l'empreinte se retrouve très vite : un espace de recherche réduit se parcourt rapidement. D'où l'importance de mots de passe longs et d'un hachage avec sel dans les vrais systèmes. Si l'empreinte ne correspond à aucun mot de 4 majuscules (autre longueur, minuscules, chiffres), l'application l'indique.

---

## Challenge Multi-couches

**Objectif.** Déchiffrer automatiquement un message qui a subi **plusieurs chiffrements successifs** (César, substitution, transposition), alors que certaines clés César sont **inconnues**.

**Fonctionnement.**

1. Saisir le **message intercepté**.
2. Choisir le **nombre de couches** (de 1 à 5) et les décrire **dans l'ordre où on doit les retirer** : l'étape 1 est la dernière couche appliquée au chiffrement.
3. Pour chaque couche, choisir l'algorithme et sa clé. Pour une couche **César**, cocher **« k inconnu (force brute) »**.
4. Lancer **« Déchiffrer / Force brute »** : l'application teste toutes les clés inconnues (25 essais pour une couche, 25 × 25 = 625 pour deux ; **maximum 2** couches à `k` inconnu), retire les couches dans l'ordre et **note la lisibilité** de chaque texte obtenu.
5. Le résultat **le plus lisible** s'affiche avec les clés trouvées ; **« Voir les 25 essais »** détaille tous les essais.

**Exemple.** `RENDEZVOUSAMIDI` est chiffré par transposition (`PORTE`), puis par César (`k = 3`) : on obtient `HVLHYPUCDQRLGXG`. Pour le retrouver, l'étape 1 est un César à `k` inconnu et l'étape 2 une transposition `PORTE`. L'outil teste les 25 clés et renvoie `k = 3` ainsi que le message d'origine.

![Multi-couches : HVLHYPUCDQRLGXG déchiffré en RENDEZVOUSAMIDI avec k = 3](screenshots/multicouches.png)

---

## Architecture du projet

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
│   │   │   └── index.tsx           # Interface : un panneau par algorithme
│   │   ├── components/ui/          # Composants d'interface (shadcn/ui)
│   │   ├── test/                   # Configuration des tests et test de routage
│   │   └── styles.css
│   ├── package.json
│   ├── vite.config.ts
│   └── vitest.config.ts
├── fichiers-test/                  # Fichiers d'exemple pour l'empreinte et la comparaison SHA-256
│   ├── exemple1.txt
│   ├── exemple1-copie.txt
│   └── exemple2-modifie.txt
├── screenshots/                    # Captures utilisées dans ce README
└── README.md
```

---

## Technologies utilisées

| Technologie | Rôle |
|-------------|------|
| React 19 + TypeScript | Interface et implémentation des algorithmes |
| TanStack Start / Router | Framework et routage |
| Vite | Développement et build |
| Tailwind CSS 4 + shadcn/ui | Mise en forme et composants |
| Web Crypto API | Calcul de SHA-256 uniquement |
| Vitest | Tests unitaires |
| Git / GitHub | Versionnement |

---

## Tests automatiques

```bash
cd CryptoBox-web
npm run test
```

La suite comporte **53 tests**, tous réussis :

| Fichier | Tests | Ce qui est vérifié |
|---------|:-----:|--------------------|
| `cryptobox.test.ts` | 12 | Exemples de l'énoncé (César, substitution, transposition), déchiffrement de la transposition, normalisation, force brute de César (`k = 3` classé en premier), multi-couches (ordre de retrait, 25 essais pour une clé inconnue, 625 pour deux, refus de trois, message sans lettre, longueur de transposition incompatible) |
| `vigenere.test.ts` | 13 | `ATTAQUE` + `CLE` → `CEXCBYG` et inverse, aller-retour, non-lettres recopiées, accents, clé invalide ; cryptanalyse : longueur `L = 6`, méthode E, méthode χ², mode automatique, texte trop court |
| `rsa.test.ts` | 17 | Clés (`n = 55`, `φ = 40`, `d = 27`), validation de `e`, `BSD` ↔ `1 2 27`, aller-retour sur tout l'alphabet, grands modules (`BigInt`), factorisation et cassage |
| `sha256.test.ts` | 10 | Empreintes de `abc` et du texte vide, sensibilité à une modification, empreinte et comparaison de fichiers, bonus mot de passe et suivi de progression |
| `app-routing.test.tsx` | 1 | La page d'accueil est bien routée |

---

## Limites et choix de conception

- **Les chiffrements classiques ne sont pas sûrs** : César, substitution, transposition et Vigenère se cassent par force brute ou analyse de fréquences, comme le montre l'application.
- **RSA est un « jouet »** : avec de petits nombres premiers, la clé se casse en quelques millisecondes. L'application limite `n` à 2 000 000 pour rester fluide.
- **SHA-256 utilise l'API du navigateur** (`Web Crypto`) : c'est la seule partie non codée à la main.
- **La cryptanalyse de Vigenère est statistique** : elle dépend de la longueur du texte. La méthode E peut se tromper sur une lettre de la clé ; l'interface prévient quand le texte est trop court.
- **Le bonus mot de passe** ne cherche que les mots de **4 lettres majuscules**.

---

**Réalisation** : Chaima Herkat, Khaoula Mimoune, travaux pratiques BSD.
Dépôt : [github.com/ChaimaHerkat/Projet_BSD](https://github.com/ChaimaHerkat/Projet_BSD)