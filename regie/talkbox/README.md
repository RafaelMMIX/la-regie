<img src="../../docs/outil-talkbox.png" alt="💬 TalkBox" width="100%">

# 💬 TalkBox

Ton chat Twitch affiché en stylé sur ton stream. 5 thèmes, emotes Twitch, BTTV, 7TV et FFZ, et il suit la modération de ton chat (messages supprimés, bans).

👉 **L'utiliser : [rflh.fr/regie/talkbox/](https://www.rflh.fr/regie/talkbox/)**

**Dans OBS :** Source « Navigateur », 400 × 600 (ou la taille que tu veux).

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page de réglages (thème, taille, couleurs…) |
| [`config.js`](config.js) | construit ton lien OBS à partir des réglages |
| [`overlay.html`](overlay.html) | la page que tu colles dans OBS |
| [`overlay.js`](overlay.js) | se connecte au chat Twitch en invité et affiche les messages |
| [`overlay.css`](overlay.css) | les 5 thèmes |
| [`parser.js`](parser.js) | lit les messages du chat et trouve les emotes (aussi utilisé par Strike a Pause et Ovation) |

Le panneau **Personnaliser** (police, couleurs, arrondi, bordure, ombre) vient du dossier partagé [`../commun`](../commun).

Tous les réglages sont dans le lien : rien n'est envoyé à rflh.fr.

← [Retour à La Régie](../../README.md)
