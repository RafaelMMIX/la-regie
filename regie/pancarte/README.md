<img src="../../docs/outil-pancarte.png" alt="🪧 Pancarte" width="100%">

# 🪧 Pancarte

Les panneaux de ta page Twitch (« À propos », « Discord », « Règles »…) dans le style de La Régie.

👉 **L'utiliser : [rflh.fr/regie/pancarte/](https://www.rflh.fr/regie/pancarte/)**

## Ce qu'il fait

- 12 panneaux classiques (texte et emoji modifiables) et jusqu'à 10 panneaux à toi.
- 5 thèmes, une couleur d'accent ou une couleur par panneau.
- Images de 640 × 200 : Twitch les affiche en 320 de large, bien nettes.
- Un panneau seul (clic dessus) ou tous d'un coup dans un `.zip`.

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page : tes panneaux, le style |
| [`pancarte.js`](pancarte.js) | dessine les panneaux et fabrique le `.zip` (sans bibliothèque, sans compression : les PNG le sont déjà) |

Le dessin vient de [`../commun/toile.js`](../commun/toile.js). Tout se fait dans ton navigateur : rien n'est envoyé à rflh.fr.

← [Retour à La Régie](../../README.md)
