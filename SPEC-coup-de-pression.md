# Coup de Pression : spec pour Claude Code

Jeu web en simulation de console LCD pliable à double écran, façon années 80. Un serveur sert des pintes au comptoir pendant que tu tires la bière à l'étage du dessous. Jouable surtout au téléphone en portrait, publié sur le hub des jeux (`jeux.aurelsea.ovh`).

## 1. État de départ

| Fichier | Contenu | État |
|---|---|---|
| `game.js` | Toutes les règles, sans affichage, exposées dans `globalThis.CDP` + un bot | Fait, testé |
| `game.test.mjs` | 8 tests, dont l'équilibrage au bot (`node --test`, Node ≥ 22) | Passe |
| `index.html`, `ui.js` | Console, écrans LCD, commandes, sons, manette, hub | Fait |
| `Dockerfile`, `README.md` | Déploiement | Fait |
| Dépôt `Hub` | Entrée au catalogue + icône | Fait |

Contraintes : HTML/CSS/JS sans framework, sans build, sans dépendance. `game.js` reste un script classique, pour que `index.html` s'ouvre aussi d'un double-clic. Ne pas dupliquer de règle dans `ui.js` : l'affichage lit l'état et appelle les actions.

## 2. Principe

- **Écran du haut, la salle :** un comptoir de 5 places, des clients de face, un serveur qui va de gauche à droite. L'arrivée du monte-charge est tout à gauche (position 0).
- **Écran du bas, le bar :** la tireuse, les fûts, le départ du monte-charge.
- **Les deux tournent en même temps.** Pouce gauche pour le serveur, pouce droit pour la tireuse.
- **3 bastons = game over.** Rien d'autre ne coûte une vie.

## 3. Commandes

| Action | Tactile | Clavier | Fonction |
|---|---|---|---|
| Déplacer le serveur d'une case | Croix ◀ ▶ | ← → | `move(s, ±1)` |
| Envoyer le monte-charge | Croix ▲ | ↑ | `send(s)` |
| Tirer la bière : maintenir puis relâcher | TIRER (bas du losange) | Espace | `press(s)` / `release(s)` |
| Servir le client devant le serveur | SERVIR (droite) | S | `serve(s)` |
| Changer un fût vide : tapoter 5 fois | FÛT (gauche) | F | `changeKeg(s)` |
| Changer de bière (Game B, grisé en A) | BIÈRE (haut) | B | `nextBeer(s)` |

À droite, **quatre boutons ronds de même taille en losange**, un par action ; TIRER en ambre, les autres en laiton. ▼ de la croix est sans effet.

Petits boutons noirs, en ligne sous l'écran du haut (la moitié basse ne garde que la croix et le losange) : GAME A, GAME B, HEURE, SON, NOTICE.

- Un appui = un pas, pas de répétition automatique (ignorer `event.repeat`).
- Les deux pouces doivent marcher en même temps : Pointer Events, capture sur TIRER, `release` aussi sur `pointercancel` et à la perte de focus de la page.
- `touch-action: none`, pas de sélection de texte ni de menu contextuel sur les boutons.

## 4. Règles

Valeurs déjà en place dans `game.js`.

### Tirage
- TIRER sur un fût vide ne fait rien (son `no`) : on le change avec FÛT.
- Le verre a 8 segments. Relâché **avant 6** : verre perdu, le fût n'est pas entamé.
- **De 6 à 8** : pinte valable. **À partir de 7** : pression parfaite, +2 points.
- **À 8** : ça déborde, une pinte de fût gaspillée.
- Temps de remplissage complet : 1,5 s au départ, 0,95 s au plus rapide.
- Pinte finie : elle va dans la cabine si celle-ci est en bas et pas pleine. Sinon elle reste sous la tireuse et bloque le tirage.

### Fûts
- 8 pintes par fût. Vide : 5 appuis sur FÛT pour le changer (FÛT sur un fût entamé : son `no`).
- Game B : un fût par bière. Changer de bière remet à zéro un changement de fût en cours.

### Monte-charge
- 5 pintes maximum, 0,8 s de trajet. Il ne part pas à vide.
- Il reste en haut tant qu'il n'est pas vidé, puis redescend seul.

### Serveur
- Il charge tout seul devant le monte-charge. **Servir est un geste** (▼) : passer devant un client ne le sert pas, sinon le client du fond se faisait voler sa pinte par chaque client assis sur le chemin. ▼ devant un client sans sa bière, ou devant personne : son `no`.
- Pouce gauche = déplacer et envoyer le monte-charge ; pouce droit = une action par bouton (tirer, servir, fût, bière).
- Plateau de 5 pintes maximum.
- **Gamelle :** avec 4 pintes ou plus, deux pas à moins de 0,45 s d'écart et il se vautre. Plateau perdu, 2 s au sol. Jusqu'à 3 pintes, il peut courir.

### Clients
- 4 humeurs, données par `mood(client)`, de 4 (peinard) à 1 (va cogner).
- Patience : 28 s à la première tournée en Game A, 32 s en Game B, puis 2 s de moins à chaque tournée, plancher à 7 s.
- Peu de monde au début : 2 clients au comptoir au plus à la 1re tournée, un de plus à chaque tournée, les 5 places dès la 4e (`maxClients`).
- À zéro : **baston**, une vie en moins, jeu figé 2,2 s. Les autres clients remontent ensuite à au moins 60 % de patience.

### Score et difficulté
- Pinte servie : 5 + 5 × humeur, soit 10 à 25 points. **Game B : tous les points comptent double.**
- Une « tournée » = 8 clients servis (`round(s)`). À chaque tournée, les clients arrivent plus vite, patientent moins et la bière coule plus vite.

### Modes
- **Game A :** une seule bière.
- **Game B :** trois bières (blonde, ambrée, brune), et il faut servir la bonne.
- **Heure :** l'heure réelle à la place du score, et le bot (`CDP.bot`) joue en démo, sans son ni score envoyé. C'est l'écran d'accueil.

## 5. Design

Référence : les consoles LCD pliables à deux écrans de 1982. On en reprend l'architecture (coque, charnière, vis, panneaux encastrés, pastille de titre, croix à gauche, gros bouton à droite), **avec une identité à nous**. Pas de marque ni de logo Nintendo ou Game & Watch, pas de copie d'un modèle précis, pas de personnage existant.

### Coque
- Plastique bordeaux légèrement grainé, panneaux crème, liserés laiton, bouton TIRER ambre.
- Pastille de titre « COUP DE PRESSION » en haut. Emblème maison : deux pintes croisées.
- Charnière striée entre les deux moitiés, vis cruciformes, reflets et ombres crédibles. Les boutons s'enfoncent vraiment.

### Mise en page
- **Portrait (prioritaire) :** les deux écrans presque en pleine largeur, empilés, et les commandes **sous** l'écran du bas. Les mettre sur les côtés, comme sur une vraie console, rendrait les écrans minuscules sur un téléphone.
- **Écran large :** disposition d'époque, croix à gauche de l'écran du bas, boutons à droite.
- Tout tient sans défilement, de 360 × 640 au grand écran PC. Respecter les zones sûres (`env(safe-area-inset-*)`).

### Écrans LCD
- SVG, `viewBox` 340 × 200 chacun. Fond gris-vert, ombre intérieure, léger reflet de vitre.
- **Chaque position de chaque élément est un segment dessiné une fois pour toutes**, allumé ou éteint. Aucune animation fluide : tout saute d'une case à l'autre.
- Segments éteints visibles en fantôme (opacité autour de 5 %), allumés en noir (autour de 90 %).
- Décor couleur « imprimé », fixe, derrière les segments : bois du comptoir, étagères de bouteilles, carrelage, tireuse en laiton.

**Segments du haut :** score ou heure sur 5 chiffres à 7 segments, 3 marques de baston, GAME A / GAME B, cabine et ses 5 pintes, serveur × 6 positions, plateau de 5 pintes × 6, serveur au sol × 6, gouttes de sueur quand `wobbly(s)` est vrai, et pour chaque place : corps, 3 visages, bras (posés, poing levé, deux poings, en train de boire), jauge d'humeur à 4 crans, bulle avec la bière voulue, nuage de baston.

**Segments du bas :** barman (repos, tire, change le fût), verre à 8 niveaux, mousse, jet, débordement, cabine en bas et en transit, 3 fûts avec jauge, flèche de sélection, alerte « FÛT VIDE ». Repère imprimé sur le verre entre les niveaux 6 et 8.

- Les 5 places ont 5 clients différents et reconnaissables (barbu, casquette, chignon, chauve, crête).
- Les 3 bières se distinguent par le **motif**, pas par la couleur : vide, rayé, plein.

### Sons et vibrations
- Web Audio, ondes carrées courtes, aucun fichier audio. Démarrage au premier appui.
- `step()` et les actions remplissent `s.ev` ; l'interface le lit puis le vide à chaque image : `step`, `fall`, `no`, `pump`, `keg`, `fill`, `short`, `pint`, `perfect`, `spill`, `lift`, `ding`, `load`, `serve`, `come`, `angry`, `fight`, `over`.
- Vibration sur `fall`, `spill`, `fight` et `over`.
- Choix du son gardé dans `localStorage` (lecture et écriture sous `try/catch`).

### Boucle
- `requestAnimationFrame`, avec `dt` plafonné à 0,05 s : l'onglet caché met donc le jeu en pause.

## 6. Hub, comptes et classement

Le hub gère déjà comptes, top 10 et notifications de record battu. **Aucun backend à écrire dans ce dépôt.** Modèle à suivre : `src/storage/hub.ts` de NeonRift.

- Identifiant du jeu : `coup-de-pression`, adresse prévue `https://coup-de-pression.jeux.aurelsea.ovh`.
- Hub actif seulement si le jeu tourne sous `*.jeux.aurelsea.ovh`. Ailleurs (local, double-clic), partie anonyme et record gardé dans `localStorage`.
- Tous les appels avec `credentials: 'include'` et un délai maximum de 5 s.
- Au démarrage, `GET /api/me`. Réponse 401 : renvoi vers `https://jeux.aurelsea.ovh/#/connexion?retour=<url du jeu encodée>`. Hub en panne : on joue quand même.
- Réglages repris de `me.settings` s'ils existent : `son` (0 à 1) et `vibrations` (booléen).
- Fin de partie, si le score est supérieur à 0 : `POST /api/scores/coup-de-pression` avec
  `{ board: 'solo', score, wave: CDP.round(s), duration: Math.round(s.t), date: <ISO> }`.
- Top 10 : `GET /api/scores/coup-de-pression?board=solo`, affiché en fin de partie et dans NOTICE. Pseudos insérés avec `textContent`, jamais en HTML.
- **Game A et Game B partagent le même top 10** : le hub n'accepte que les tableaux `solo` et `duo`. Le ×2 de Game B compense la difficulté.

### À modifier dans le dépôt `Hub`
1. `server.mjs`, tableau `HORS_LAUNCHER` :
   ```js
   { id: 'coup-de-pression', name: 'Coup de Pression', desc: 'Console LCD double écran · des pintes, vite', players: '1 joueur', accent: '#e0a526', palier: 'Tournée' },
   ```
2. `public/icons/coup-de-pression.svg` : l'emblème aux deux pintes.
3. Optionnel : `public/videos/coup-de-pression.mp4` et `.jpg` pour la vignette animée, filmées avec le bot. Reprendre le format des vidéos existantes.
4. Lancer `npm test` dans le dépôt Hub.

## 7. Déploiement

- `Dockerfile` : `nginxinc/nginx-unprivileged:stable-alpine`, port 8080, gzip, healthcheck. N'y sont copiés que `index.html`, `ui.js`, `game.js` et `icon.svg`.
- Stack `jeux` du VPS (dépôt `Sebinfo/stacks`) : service `sebin-coup-de-pression`, sous-domaine `coup-de-pression.jeux.aurelsea.ovh`, `coup-de-pression` ajouté à `JEUX` du hub. `ORIGINS` couvre déjà tous les sous-domaines de `jeux.aurelsea.ovh`.
- Livraison : `Deploiment\livrer.ps1 coup-de-pression <version>` (image poussée sur jo, version posée dans le compose), puis `deployer.ps1`.

## 8. Terminé quand

- [ ] `node --test` passe ici, `npm test` passe dans le Hub.
- [ ] Une partie complète se joue au téléphone en portrait, deux pouces en même temps, sans zoom ni défilement.
- [ ] Captures vérifiées en 360 × 640, 390 × 844 et 1440 × 900.
- [ ] Tous les segments s'allument au bon endroit (prévoir un affichage `?segments` qui les allume tous).
- [ ] Le jeu marche sans hub. Avec le hub, un score arrive une seule fois dans le top 10.
- [ ] Aucune erreur dans la console du navigateur.

## 9. Équilibrage à revoir après de vraies parties

Premier essai à la manette : trop dur d'entrée (20 s de patience, jusqu'à 5 clients tout de suite). Le début est maintenant doux et la difficulté monte à chaque tournée (8 clients servis) : patience 30 s − 2 s par tournée (34 s en B), arrivées toutes les 5,8 s − 0,4 s par tournée (6,4 s en B), plancher 1,2 s, et au comptoir 1 + tournée clients au plus. Sur 30 parties par mode, le bot tient 5 min 45 en Game A (2 305 points) et 6 min 50 en Game B (4 940 points), en valeurs médianes. Le bot sert sans délai et ne se trompe jamais de bière, un humain si : à régler après essais, via `patience`, `spawnEvery`, `maxClients` et le ×2 de `points` dans `game.js`.

## 10. Hors périmètre

APK Android, mode duo, classements séparés A/B, autres jeux de la même console.
