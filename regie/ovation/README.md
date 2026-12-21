<img src="../../docs/outil-ovation.png" alt="👏 Ovation" width="100%">

# 👏 Ovation

Une alerte animée à chaque soutien : subs, resubs, subs offerts, bits, raids. En option, avec la connexion Twitch : follows et points de chaîne.

👉 **L'utiliser : [rflh.fr/regie/ovation/](https://www.rflh.fr/regie/ovation/)**

**Dans OBS :** Source « Navigateur », 1920 × 1080. La connexion Twitch demande seulement `moderator:read:followers` et `channel:read:redemptions`, en lecture.

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page de réglages, avec des boutons pour tester chaque alerte |
| [`reglages.js`](reglages.js) | construit ton lien OBS ; gère la connexion Twitch optionnelle |
| [`alerte.html`](alerte.html) | la page que tu colles dans OBS |
| [`alerte.js`](alerte.js) | lit le chat en invité (subs, bits, raids) ; si tu es connecté, écoute les follows et les points via EventSub ; joue un petit jingle créé par le code |
| [`alerte.css`](alerte.css) | les 5 thèmes (dont Bulles) et les confettis |

Le panneau **Personnaliser** (police, couleurs, arrondi, bordure, ombre) vient du dossier partagé [`../commun`](../commun).

Tous les réglages sont dans le lien : rien n'est envoyé à rflh.fr.

← [Retour à La Régie](../../README.md)
