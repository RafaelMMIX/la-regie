<img src="../../docs/outil-crescendo.png" alt="📈 Crescendo" width="100%">

# 📈 Crescendo

Une jauge d'objectif sur ton stream (« 12 / 20 subs », « 87 / 100 followers »…) qui monte toute seule et fait la fête quand l'objectif est atteint.

👉 **L'utiliser : [rflh.fr/regie/crescendo/](https://www.rflh.fr/regie/crescendo/)**

**Dans OBS :** Source « Navigateur », 1920 × 1080.

## Ce qu'elle compte

| Objectif | Comment |
|---|---|
| ⭐ Subs | chaque sub, resub et sub offert, lu dans le chat en invité (sans compte) |
| 💎 Bits | les bits de chaque cheer, lus dans le chat en invité |
| 💜 Followers | le nombre total, demandé à Twitch toutes les 20 s (connexion Twitch, la même que pour Ovation) |

La jauge garde sa valeur si OBS recharge la source (dans le navigateur d'OBS). Elle repart de « On part de » après 12 h sans live, ou si l'objectif change.

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page de réglages : l'objectif, la récompense, le style |
| [`reglages.js`](reglages.js) | ton lien OBS, l'aperçu, les tests et la connexion Twitch |
| [`jauge.html`](jauge.html) | la page que tu colles dans OBS |
| [`jauge.js`](jauge.js) | lit le chat (ou Twitch pour les followers), fait monter la jauge, les sons et les confettis |
| [`jauge.css`](jauge.css) | les 5 thèmes (dont Bulles) |

Le chat est lu avec le même code que TalkBox ([`../talkbox/parser.js`](../talkbox/parser.js)). Le panneau **Personnaliser** vient de [`../commun`](../commun).

Tous les réglages sont dans le lien : rien n'est envoyé à rflh.fr.

← [Retour à La Régie](../../README.md)
