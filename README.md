# 🔐 CryptoBox — Classical Cryptography

**CryptoBox** est une application dédiée à l'implémentation et à l'expérimentation des algorithmes de cryptographie classique.

Ce projet a été réalisé dans le cadre des travaux pratiques de **BSD**, et évolue à travers deux parties :

- **TP1 :** Implémentation des chiffrements classiques (César, substitution et transposition).
- **TP2 :** Étude du chiffrement de Vigenère et de sa cryptanalyse.

L'objectif est de comprendre le fonctionnement interne de ces algorithmes en développant leurs mécanismes sans utiliser de bibliothèques cryptographiques externes.

---

## 📌 Table des matières

- [Présentation du projet](#-présentation-du-projet)
- [TP1 — Chiffrement classique](#-tp1--chiffrement-classique)
- [TP2 — Chiffrement de Vigenère](#-tp2--chiffrement-de-vigenère)
- [Architecture du projet](#-architecture-du-projet)
- [Technologies utilisées](#-technologies-utilisées)
- [Installation et exécution](#-installation-et-exécution)
- [Exemples d'utilisation](#-exemples-dutilisation)
- [Tests](#-tests)

---

## 🎯 Présentation du projet

CryptoBox regroupe plusieurs algorithmes de chiffrement et de déchiffrement classiques dans une interface interactive.

L'application permet de :

- Chiffrer et déchiffrer des messages.
- Manipuler différentes méthodes de cryptographie classique.
- Effectuer des recherches de clés lorsque celles-ci sont inconnues.
- Étudier les résultats des algorithmes.
- Comprendre les techniques de cryptanalyse fréquentielle.

Le projet propose deux implémentations :
- Une version Python.
- Une version Web développée avec React et TypeScript.

---

## 🔹 TP1 — Chiffrement classique

Le premier TP consiste à implémenter trois algorithmes de chiffrement classiques.

### 1. Chiffrement de César

Le chiffrement de César consiste à décaler chaque lettre de l'alphabet d'un nombre fixe de positions.

**Fonctionnalités :**
- Chiffrement avec une clé numérique.
- Déchiffrement.
- Attaque par force brute : test des 25 clés possibles.
- Classement des résultats selon leur lisibilité.

Formule :

\[
C=(M+k)\bmod 26
\]

### 2. Chiffrement par substitution monoalphabétique

Chaque lettre de l'alphabet est remplacée par une autre lettre selon une clé de substitution.

**Fonctionnalités :**
- Chiffrement.
- Déchiffrement.
- Vérification de la validité de la clé (26 lettres distinctes).

### 3. Transposition par colonnes

Le message est écrit dans une grille dont le nombre de colonnes dépend de la longueur du mot-clé.

Les colonnes sont ensuite lues selon l'ordre alphabétique des lettres de la clé.

**Fonctionnalités :**
- Chiffrement avec un mot-clé.
- Déchiffrement.
- Gestion des lettres de remplissage (`X`).
- Gestion des lettres répétées dans le mot-clé.

---

## 🔹 TP2 — Chiffrement de Vigenère

Le deuxième TP étend le projet avec le chiffrement polyalphabétique de Vigenère.

Contrairement au chiffrement de César, Vigenère utilise une clé composée de plusieurs lettres, qui détermine le décalage appliqué à chaque caractère.

### 1. Chiffrement

Le chiffrement utilise la formule :

\[
C_i=(M_i+K_i)\bmod 26
\]

### 2. Déchiffrement

Le déchiffrement utilise la formule :

\[
M_i=(C_i-K_i)\bmod 26
\]

### 3. Gestion du texte

La normalisation respecte les conventions suivantes :

- Conversion des lettres en majuscules.
- Suppression des accents.
- Conservation des espaces, chiffres et signes de ponctuation.
- Avancement de la clé uniquement lorsqu'une lettre est traitée.

### 4. Cryptanalyse de Vigenère

Le projet intègre une méthode de cryptanalyse permettant de retrouver une clé inconnue à partir d'un texte chiffré.

La méthode repose sur l'analyse fréquentielle :

1. Suppression des caractères non alphabétiques pour l'analyse.
2. Division du texte en plusieurs colonnes selon la longueur supposée de la clé.
3. Analyse fréquentielle de chaque colonne.
4. Hypothèse que la lettre la plus fréquente correspond à la lettre `E` en français.
5. Calcul du décalage pour chaque colonne.
6. Reconstruction de la clé.
7. Déchiffrement du message pour examiner le résultat.

Lorsque la longueur de la clé est inconnue, plusieurs longueurs sont testées, notamment de 2 à 10 caractères. Les résultats sont ensuite examinés selon leur lisibilité.

**Remarque :** Cette méthode repose sur des hypothèses statistiques. Sa précision dépend notamment de la longueur du texte et de sa nature.

---

## 📁 Architecture du projet

Le dépôt est organisé en deux versions indépendantes :

```text
Projet_BSD/
│
├── CryptoBox-Python/
│   ├── app.py
│   ├── cryptobox.py
│   ├── test_cryptobox.py
│   └── requirements.txt
│
├── CryptoBox-web/
│   ├── src/
│   │   ├── lib/
│   │   ├── routes/
│   │   └── ...
│   ├── public/
│   ├── package.json
│   └── ...
│
└── README.md
```

### Version Python

Contient l'implémentation des algorithmes et leur interface Streamlit.

### Version Web

Contient une interface interactive développée avec React et TypeScript, ainsi que l'implémentation des algorithmes côté Web.

---

## 🛠 Technologies utilisées

| Technologie | Utilisation |
|---|---|
| Python | Implémentation des algorithmes |
| Streamlit | Interface Python |
| TypeScript | Logique de la version Web |
| React | Interface utilisateur Web |
| Vite | Environnement de développement |
| CSS / Tailwind CSS | Mise en forme |
| Git & GitHub | Gestion du projet |

**Contrainte importante :** Les algorithmes cryptographiques sont implémentés manuellement, sans recours à des bibliothèques de cryptographie.

---

## 🚀 Installation et exécution

### 1. Version Python

Accéder au dossier :

```bash
cd CryptoBox-Python
```

Installer les dépendances :

```bash
pip install -r requirements.txt
```

Lancer l'application :

```bash
streamlit run app.py
```

### 2. Version Web

Accéder au dossier :

```bash
cd CryptoBox-web
```

Installer les dépendances :

```bash
npm install
```

Lancer le serveur de développement :

```bash
npm run dev
```

Pour générer la version de production :

```bash
npm run build
```

---

## 🧪 Exemples d'utilisation

### TP1

| Algorithme | Message | Clé | Résultat |
|---|---|---|---|
| César | `BONJOUR` | 3 | `ERQMRXU` |
| Substitution | `ATTAQUE` | `QWERTYUIOPASDFGHJKLZXCVBNM` | `QZZQJXT` |
| Transposition | `RENDEZVOUSAMIDI` | `PORTE` | `ESIEVMRZANOIDUD` |

### TP2 — Vigenère

**Exemple 1 :**

```text
Message : ATTAQUE A L'AUBE
Clé     : CLE
Résultat: CEXCBYG L P'CFFG
```

**Exemple 2 :**

```text
Message : LA CLE, 14H
Clé     : TP
Résultat: EP VAX, 14W
```

---

## 🧪 Tests

Les tests permettent de vérifier le bon fonctionnement des algorithmes et la conformité des résultats avec les exemples attendus.

### Python

```bash
cd CryptoBox-Python
python -m unittest -v
```

### Web

```bash
cd CryptoBox-web
npm run test
```

---

## 👩‍💻 Réalisation

**Projet réalisé dans le cadre des travaux pratiques BSD.**

GitHub : [ChaimaHerkat](https://github.com/ChaimaHerkat)

Repository : [Projet_BSD](https://github.com/ChaimaHerkat/Projet_BSD)

---

*CryptoBox — Exploring Classical Cryptography Through Implementation.*
