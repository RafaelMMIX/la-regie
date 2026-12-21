<img src="../../docs/outil-big-up.png" alt="🙌 Big Up" width="100%">

# 🙌 Big Up

Tes partenaires et sponsors affichés sur ton live : logo, petite phrase, code promo et lien.

👉 **L'utiliser : [rflh.fr/regie/big-up/](https://www.rflh.fr/regie/big-up/)**

**Dans OBS :** Source « Navigateur », 1920 × 1080.

## 4 façons de les montrer

| Mode | Ce que ça fait |
|---|---|
| 🔄 Carte qui tourne | toujours à l'écran, un partenaire à la fois, dans un coin |
| 📜 Bandeau qui défile | tous les partenaires en continu, en haut ou en bas |
| ✨ De temps en temps | une carte surgit toutes les X à Y minutes, puis repart |
| 💬 Sur commande | rien à l'écran, jusqu'à ce que ton chat tape `!partenaires` |

La commande du chat peut aussi s'ajouter aux 3 premiers modes. Elle lit ton chat Twitch en invité (comme TalkBox), et attend 30 secondes entre deux fois pour éviter le spam. Sans la commande, Big Up marche aussi sur YouTube.

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page de réglages : tes partenaires, le mode, le style |
| [`reglages.js`](reglages.js) | la liste des partenaires, ton lien OBS et l'aperçu |
| [`overlay.html`](overlay.html) | la page que tu colles dans OBS |
| [`overlay.js`](overlay.js) | les 4 modes, la commande du chat, le petit son |
| [`overlay.css`](overlay.css) | les 5 thèmes (dont Bulles) |

Si un partenaire n'a pas de logo mais que son lien est une chaîne Twitch, sa photo de profil est ajoutée toute seule (via `decapi.me`).

Le panneau **Personnaliser** (police, couleurs, arrondi, bordure, ombre) vient du dossier partagé [`../commun`](../commun).

Tous les réglages sont dans le lien : rien n'est envoyé à rflh.fr.

← [Retour à La Régie](../../README.md)
