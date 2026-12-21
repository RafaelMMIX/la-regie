<img src="../../docs/outil-strike-a-pause.png" alt="☕ Strike a Pause" width="100%">

# ☕ Strike a Pause

Tes écrans de début, de pause et de fin de live : compte à rebours, chrono, confettis, bandeau de messages, tes liens, et même ton chat en direct.

👉 **L'utiliser : [rflh.fr/regie/strike-a-pause/](https://www.rflh.fr/regie/strike-a-pause/)**

**Dans OBS :** Source « Navigateur », 1920 × 1080, une scène par écran. Marche aussi sur YouTube (sans le chat).

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page de réglages |
| [`reglages.js`](reglages.js) | construit tes 3 liens (début, pause, fin) et l'aperçu |
| [`ecran.html`](ecran.html) | la page que tu colles dans OBS |
| [`ecran.js`](ecran.js) | le compte à rebours, le bandeau, le chat (lu en invité, optionnel) |
| [`ecran.css`](ecran.css) | les 5 thèmes (dont Bulles) |
| [`son.js`](son.js) | le petit son quand on clique sur le titre de la page de réglages |

Le panneau **Personnaliser** (police, couleurs, arrondi, bordure, ombre) vient du dossier partagé [`../commun`](../commun).

Tous les réglages sont dans le lien : rien n'est envoyé à rflh.fr.

← [Retour à La Régie](../../README.md)
