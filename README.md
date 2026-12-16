# Coup de Pression

Console LCD pliable à double écran, façon années 80 : tu tires les pintes à l'étage du bas, le serveur les sert au comptoir
du haut. Jouable au téléphone en portrait (deux pouces), au clavier et à la manette. Spec complète :
[`SPEC-coup-de-pression.md`](SPEC-coup-de-pression.md).

## Fichiers

| Fichier | Rôle |
|---|---|
| `game.js` | Toutes les règles, sans affichage (`globalThis.CDP`), et le bot de la démo |
| `ui.js` | Écrans LCD à segments, sons Web Audio, commandes, manette, hub et top 10 |
| `index.html` | La console (coque, commandes, notice, fin de partie) |
| `icon.svg` | Emblème aux deux pintes : favicon et icône du hub |

Pas de build ni de dépendance : `index.html` s'ouvre d'un double-clic (partie anonyme, top 10 gardé sur l'appareil).
`?segments` allume tous les segments, pour vérifier le dessin.

## Tests

```bash
node --test   # Node 22 ou plus : règles et équilibrage au bot
```

## Commandes

| | Tactile | Clavier | Manette |
|---|---|---|---|
| Déplacer le serveur | ◀ ▶ | ← → | croix ou stick |
| Envoyer le monte-charge | ▲ | ↑ | haut |
| Tirer (maintenir, relâcher) | TIRER | Espace | A |
| Servir | SERVIR | S | B |
| Changer un fût vide (×5) | FÛT | F | X |
| Changer de bière (Game B) | BIÈRE | B | Y |
| Game A / Game B / Heure | petits boutons | — | LB / RB / Back, Start rejoue |

## Hub et déploiement

Sous `*.jeux.aurelsea.ovh`, le jeu exige un compte du hub (`/api/me`, sinon renvoi vers la connexion), envoie le score
de fin de partie au tableau `solo` de `coup-de-pression` et affiche le top 10 du hub. Ailleurs, il joue en local.

Image `jo.aurelsea.ovh/sebinfo/coup-de-pression`, service `sebin-coup-de-pression` de la stack `jeux`, livrée par
`Deploiment\livrer.ps1 coup-de-pression <version>`.
