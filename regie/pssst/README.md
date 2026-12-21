<img src="../../docs/outil-pssst.png" alt="🤫 Pssst" width="100%">

# 🤫 Pssst

Tes messages (« Abonne-toi », « Rejoins le Discord »…) qui surgissent au hasard pendant ton live, dans un coin de l'écran.

👉 **L'utiliser : [rflh.fr/regie/pssst/](https://www.rflh.fr/regie/pssst/)**

**Dans OBS :** Source « Navigateur », 1920 × 1080. N'a pas besoin du chat : marche sur Twitch, YouTube et partout ailleurs.

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page de réglages : tes messages, le rythme, le style |
| [`reglages.js`](reglages.js) | construit ton lien OBS et l'aperçu |
| [`bulle.html`](bulle.html) | la page que tu colles dans OBS |
| [`bulle.js`](bulle.js) | choisit un message et un moment au hasard, fait le petit son « pop » |
| [`bulle.css`](bulle.css) | les 5 thèmes (dont Bulles) |

Le panneau **Personnaliser** (police, couleurs, arrondi, bordure, ombre) vient du dossier partagé [`../commun`](../commun).

Tous les réglages sont dans le lien : rien n'est envoyé à rflh.fr.

← [Retour à La Régie](../../README.md)
