# 🔐 CryptoBox — Classical Cryptography

**Implementation and Analysis of Classical Encryption Algorithms**

*Travaux pratiques BSD — TP1 & TP2*

---

## 📖 Présentation du projet

**CryptoBox** est une application dédiée à l'implémentation, à l'expérimentation et à l'analyse des algorithmes de cryptographie classique.

Réalisé dans le cadre des travaux pratiques de **BSD**, ce projet est organisé autour de deux parties complémentaires :

- **TP1 — Chiffrement classique :** implémentation des chiffrements de César, de substitution monoalphabétique et de transposition par colonnes.
- **TP2 — Chiffrement polyalphabétique :** implémentation du chiffrement de Vigenère et étude de sa cryptanalyse lorsque la clé est inconnue.

L'objectif principal est de comprendre les mécanismes fondamentaux de la cryptographie classique à travers l'implémentation des algorithmes, l'expérimentation et l'analyse de leurs résultats.

Le dépôt propose deux interfaces :

- Une application Python développée avec Streamlit.
- Une application Web développée avec React et TypeScript.

---

## 📸 Aperçu de l'application

L'application propose une interface interactive permettant de sélectionner les algorithmes, de saisir les messages et les clés, puis de visualiser les résultats du chiffrement et du déchiffrement.

![Page d'accueil de CryptoBox](screenshots/home.png)

---

# 🔹 TP1 — Chiffrement classique

Le premier TP porte sur l'étude et l'implémentation de trois méthodes de chiffrement classiques.

## 1. Chiffrement de César

Le chiffrement de César est une méthode de substitution qui consiste à décaler chaque lettre du message d'un nombre fixe de positions dans l'alphabet.

**Fonctionnalités implémentées :**

- Chiffrement à partir d'une clé numérique.
- Déchiffrement à partir de la même clé.
- Attaque par force brute permettant de tester les 25 décalages possibles.
- Affichage des différentes possibilités de déchiffrement.

**Formule de chiffrement :**

$$
C_i = (M_i + k) \bmod 26
$$

**Formule de déchiffrement :**

$$
M_i = (C_i - k) \bmod 26
$$

Où :

- \(M_i\) représente la position de la lettre du message original.
- \(C_i\) représente la position de la lettre chiffrée.
- \(k\) représente la clé de décalage.

### Captures d'écran

**Chiffrement**

![César - Chiffrement](screenshots/cesar-encrypt.png)

**Déchiffrement**

![César - Déchiffrement](screenshots/cesar-decrypt.png)

**Attaque par force brute**

![César - Attaque par force brute](screenshots/cesar-bruteforce.png)

---

## 2. Chiffrement par substitution monoalphabétique

La substitution monoalphabétique consiste à remplacer chaque lettre de l'alphabet par une autre lettre selon un alphabet de substitution défini par une clé.

Chaque lettre conserve le même remplacement pendant toute l'opération de chiffrement.

**Fonctionnalités implémentées :**

- Chiffrement à partir d'une clé de substitution.
- Déchiffrement à partir de la clé correspondante.
- Vérification de la validité de la clé.
- Utilisation d'un alphabet de substitution de 26 lettres distinctes.

### Captures d'écran

**Chiffrement**

![Substitution - Chiffrement](screenshots/substitution-encrypt.png)

**Déchiffrement**

![Substitution - Déchiffrement](screenshots/substitution-decrypt.png)

---

## 3. Chiffrement par transposition en colonnes

La transposition par colonnes consiste à réorganiser les caractères du message selon une grille construite à partir d'un mot-clé.

Le message est écrit ligne par ligne dans la grille, puis les colonnes sont lues selon l'ordre alphabétique des lettres du mot-clé.

**Fonctionnalités implémentées :**

- Chiffrement à partir d'un mot-clé.
- Déchiffrement à partir du même mot-clé.
- Organisation du message dans une grille.
- Gestion du remplissage lorsque le message ne complète pas la grille.
- Prise en charge des lettres répétées dans le mot-clé.

### Captures d'écran

**Chiffrement**

![Transposition - Chiffrement](screenshots/transposition-encrypt.png)

**Déchiffrement**

![Transposition - Déchiffrement](screenshots/transposition-decrypt.png)

---

# 🔹 TP2 — Chiffrement de Vigenère

Le deuxième TP introduit le chiffrement de Vigenère, une méthode de substitution polyalphabétique.

Contrairement au chiffrement de César, qui utilise un décalage unique, Vigenère utilise une clé composée de plusieurs lettres. Chaque lettre de cette clé détermine le décalage appliqué à la lettre correspondante du message.

## 1. Chiffrement de Vigenère

Le chiffrement est effectué en utilisant la formule :

$$
C_i = (M_i + K_i) \bmod 26
$$

Où :

- \(M_i\) représente la lettre du message original.
- \(K_i\) représente la lettre de la clé répétée.
- \(C_i\) représente la lettre obtenue après chiffrement.

**Fonctionnalités :**

- Saisie d'un message à chiffrer.
- Saisie d'une clé alphabétique.
- Répétition automatique de la clé selon la longueur du message.
- Génération du texte chiffré.

### Capture d'écran

![Vigenère - Chiffrement](screenshots/vigenere-encrypt.png)

---

## 2. Déchiffrement de Vigenère

Le déchiffrement permet de retrouver le message original à partir du texte chiffré et de la clé utilisée.

La formule appliquée est :

$$
M_i = (C_i - K_i) \bmod 26
$$

**Fonctionnalités :**

- Saisie du texte chiffré.
- Utilisation de la clé correspondante.
- Reconstruction du message original.

### Capture d'écran

![Vigenère - Déchiffrement](screenshots/vigenere-decrypt.png)

---

## 3. Cryptanalyse de Vigenère — Clé inconnue

Cette partie étudie la possibilité de retrouver une clé de chiffrement inconnue à partir d'un texte chiffré.

La méthode repose sur l'analyse statistique des fréquences des lettres dans la langue française.

### Principe de fonctionnement

1. Extraction des caractères alphabétiques du texte chiffré.
2. Estimation ou indication de la longueur de la clé.
3. Répartition des lettres en groupes selon la longueur supposée de la clé.
4. Analyse fréquentielle de chaque groupe.
5. Estimation des décalages à partir des fréquences des lettres.
6. Reconstruction d'une clé candidate.
7. Déchiffrement du texte afin d'examiner le résultat obtenu.

L'analyse fréquentielle exploite notamment la fréquence élevée de certaines lettres en français, comme la lettre E.

**Remarque :** La réussite de cette méthode dépend de plusieurs facteurs, notamment la longueur du texte chiffré, la langue utilisée et la longueur réelle de la clé. Une estimation incorrecte peut conduire à une clé candidate ou à un texte déchiffré incorrect. La cryptanalyse fréquentielle ne garantit donc pas la récupération exacte de la clé.

### Capture d'écran

![Vigenère - Cryptanalyse](screenshots/vigenere-cryptanalysis.png)

---

## 📁 Architecture du projet

Le dépôt est organisé en deux applications indépendantes, accompagnées d'un dossier contenant les captures d'écran.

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
│   ├── public/
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.ts
│   └── ...
│
├── screenshots/
│   ├── home.png
│   ├── cesar-encrypt.png
│   ├── cesar-decrypt.png
│   ├── cesar-bruteforce.png
│   ├── substitution-encrypt.png
│   ├── substitution-decrypt.png
│   ├── transposition-encrypt.png
│   ├── transposition-decrypt.png
│   ├── vigenere-encrypt.png
│   ├── vigenere-decrypt.png
│   └── vigenere-cryptanalysis.png
│
├── .gitignore
└── README.md
```

### Version Python

Le dossier `CryptoBox-Python` contient l'implémentation Python, l'interface Streamlit et les fichiers associés aux tests.

### Version Web

Le dossier `CryptoBox-web` contient l'application Web développée avec React et TypeScript, organisée autour de ses composants et de ses fonctionnalités.

### Captures d'écran

Le dossier `screenshots` regroupe les illustrations des différentes fonctionnalités de l'application utilisées dans cette documentation.

---

## 🛠 Technologies utilisées

| Technologie | Rôle dans le projet |
|---|---|
| Python | Implémentation des algorithmes |
| Streamlit | Interface utilisateur Python |
| React | Développement de l'interface Web |
| TypeScript | Implémentation côté Web |
| Vite | Environnement de développement Web |
| CSS | Présentation et mise en forme |
| Git | Gestion des versions |
| GitHub | Hébergement et collaboration |

**Contrainte de développement :** Les mécanismes des algorithmes de chiffrement classique sont implémentés manuellement, sans utiliser de bibliothèque cryptographique externe pour effectuer les opérations de chiffrement et de déchiffrement.

---

## 🚀 Installation et exécution

### Prérequis

Avant de commencer, vérifier que les outils suivants sont installés :

- Python 3.
- pip.
- Node.js et npm.
- Git.

### 1. Cloner le dépôt

```bash
git clone https://github.com/ChaimaHerkat/Projet_BSD.git
cd Projet_BSD
```

### 2. Lancer la version Python

Depuis la racine du projet :

```bash
cd CryptoBox-Python
```

Installer les dépendances :

```bash
pip install -r requirements.txt
```

Lancer l'application Streamlit :

```bash
streamlit run app.py
```

### 3. Lancer la version Web

Depuis la racine du projet :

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

Les exemples suivants permettent de vérifier le fonctionnement des algorithmes.

### TP1 — César

| Paramètre | Valeur |
|---|---|
| Message original | `BONJOUR` |
| Clé | `3` |
| Message chiffré | `ERQMRXU` |

### TP1 — Substitution

| Paramètre | Valeur |
|---|---|
| Message original | `ATTAQUE` |
| Clé | `QWERTYUIOPASDFGHJKLZXCVBNM` |
| Message chiffré | `QZZQJXT` |

### TP1 — Transposition par colonnes

| Paramètre | Valeur |
|---|---|
| Message original | `RENDEZVOUSAMIDI` |
| Mot-clé | `PORTE` |
| Message chiffré | `ESIEVMRZANOIDUD` |

Cet exemple utilise une grille de cinq colonnes, sans remplissage supplémentaire, et une lecture des colonnes dans l'ordre alphabétique du mot-clé.

### TP2 — Vigenère

| Paramètre | Valeur |
|---|---|
| Message original | `ATTAQUE` |
| Clé | `CLE` |
| Message chiffré | `CEXCBYG` |

Le déchiffrement du texte `CEXCBYG` avec la clé `CLE` permet de retrouver `ATTAQUE`.

---

## 🧪 Tests et validation

Les tests permettent de vérifier le comportement des algorithmes et de détecter d'éventuelles erreurs.

### Tests Python

Depuis la racine du dépôt :

```bash
cd CryptoBox-Python
python -m unittest -v
```

### Tests Web

Depuis la racine du dépôt :

```bash
cd CryptoBox-web
npm run test
```

---

## 👩‍💻 Réalisation

**Projet réalisé dans le cadre des travaux pratiques de BSD.**

**GitHub :** [ChaimaHerkat](https://github.com/ChaimaHerkat)

**Repository :** [CryptoBox — Projet_BSD](https://github.com/ChaimaHerkat/Projet_BSD)

---

**CryptoBox — Exploring Classical Cryptography Through Implementation.**
