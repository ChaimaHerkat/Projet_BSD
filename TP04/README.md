# TP4 : L’interro a fuité (Team 10)

## Réponse

**INCONNU** : la trace n’appartient à aucune des 49 empreintes de la base. Meilleur score : 0,405 (SAFRAN), pour un seuil de 0,60.

## 1. Le problème

Le sujet de l’examen de BSD a fuité. Une clé USB porte une trace de doigt : un morceau d’empreinte, tourné, flou et troué. Il faut retrouver son propriétaire, dont la clé sert à déchiffrer un message chiffré avec Vigenère. Si personne ne dépasse le seuil, la réponse est INCONNU.

![La trace relevée sur la clé USB](trace.png)

## 2. Données

- `trace.png` : la trace de la Team 10.
- 49 empreintes complètes (fichier de police). Le nom de chaque fichier est la clé associée. Ces images sont confidentielles et ne sont pas déposées ici.

## 3. Méthode

La fonction `score` est celle de l’énoncé. Pour chaque empreinte :

1. La trace et l’empreinte, lues en niveaux de gris, sont réduites de moitié.
2. La trace est tournée de -60° à +60°, par pas de 3°, soit 41 angles.
3. Seul le centre de la trace est gardé, car le fond gris de la clé fausserait le score.
4. `cv2.matchTemplate` fait glisser ce centre sur l’empreinte avec la mesure `TM_CCOEFF_NORMED` : une corrélation normalisée entre -1 et 1, peu sensible à la luminosité et au contraste.
5. Le score retenu est le maximum sur toutes les positions et tous les angles.

Les empreintes sont ensuite classées par score décroissant.

### Seuil

Seuil utilisé : **0,60**, fixé par l’énoncé. Un score supérieur désigne le coupable.

## 4. Exécution

```bash
pip install opencv-python numpy
python enquete.py trace.png empreintes_TP4_equipes.zip
```

L’archive (ou un dossier d’images PNG) doit être obtenue auprès de l’enseignant. Le programme écrit le tableau des scores dans `resultats.md`.

## 5. Déchiffrement

Vigenère se déchiffre par `M = (C - K) mod 26`, la clé étant répétée. Elle n’avance que sur les lettres : espaces, ponctuation et retours à la ligne sont recopiés.

Le programme n’applique ce déchiffrement que si un score dépasse le seuil. Ici ce n’est pas le cas : le message n’a pas été déchiffré.

## 6. Le piège rencontré : le faux doigt

SAFRAN arrive premier, mais être premier ne veut pas dire être coupable : un classement a toujours un premier, même quand le bon doigt est absent.

- Son score (0,405) est à 0,195 sous le seuil.
- Il se détache peu des suivants : JASMIN 0,370 et CORIANDRE 0,364.
- Pour comparaison, lors d’un essai de contrôle avec une fausse trace (un morceau de l’empreinte SAPIN, tourné de 21° et flouté), la bonne empreinte obtenait 0,870 et la suivante 0,489.

Choisir simplement le meilleur score aurait accusé une personne à tort. La réponse est donc INCONNU.

## 7. Vérification

La comparaison a été refaite sur tous les angles (-180° à +177°, pas de 3°) et à trois échelles (0,9 ; 1,0 ; 1,1). Le meilleur score reste 0,405 (SAFRAN) : le résultat ne vient pas d’une rotation ou d’une légère différence de taille hors de l’intervalle testé.

## 8. Limites

- La corrélation compare des pixels : elle supporte mal les déformations de la peau et les changements d’échelle importants.
- Le seuil de 0,60 dépend de ces images et de ce programme ; il n’est pas valable pour un système biométrique réel, qui compare plutôt les minuties (fins et bifurcations de crêtes).

## 9. Tous les scores

| Rang | Empreinte | Score |
|---:|---|---:|
| 1 | SAFRAN | 0.405 |
| 2 | JASMIN | 0.370 |
| 3 | CORIANDRE | 0.364 |
| 4 | HETRE | 0.350 |
| 5 | FRAMBOISE | 0.348 |
| 6 | TULIPE | 0.347 |
| 7 | BAMBOU | 0.345 |
| 8 | SEQUOIA | 0.342 |
| 9 | CHENE | 0.339 |
| 10 | NOYER | 0.337 |
| 11 | GINGEMBRE | 0.333 |
| 12 | GLYCINE | 0.332 |
| 13 | LILAS | 0.330 |
| 14 | POIVRIER | 0.330 |
| 15 | CITRON | 0.323 |
| 16 | CYPRES | 0.322 |
| 17 | FIGUIER | 0.321 |
| 18 | TILLEUL | 0.318 |
| 19 | AMANDE | 0.317 |
| 20 | CUMIN | 0.311 |
| 21 | SAPIN | 0.308 |
| 22 | ROMARIN | 0.308 |
| 23 | ERABLE | 0.307 |
| 24 | MUSCADE | 0.302 |
| 25 | BASILIC | 0.288 |
| 26 | EBENE | 0.287 |
| 27 | PECHER | 0.286 |
| 28 | BOULEAU | 0.286 |
| 29 | PIVOINE | 0.284 |
| 30 | VANILLE | 0.284 |
| 31 | CERISIER | 0.281 |
| 32 | ORCHIDEE | 0.280 |
| 33 | LAVANDE | 0.275 |
| 34 | PLATANE | 0.271 |
| 35 | PEUPLIER | 0.264 |
| 36 | MELEZE | 0.258 |
| 37 | MIMOSA | 0.254 |
| 38 | CANNELLE | 0.254 |
| 39 | ANIS | 0.252 |
| 40 | PIMENT | 0.251 |
| 41 | FUSAIN | 0.245 |
| 42 | NOISETTE | 0.241 |
| 43 | MYRTILLE | 0.240 |
| 44 | COTON | 0.239 |
| 45 | ACACIA | 0.238 |
| 46 | MENTHE | 0.236 |
| 47 | OLIVIER | 0.233 |
| 48 | ORANGER | 0.231 |
| 49 | TAMARIN | 0.228 |
