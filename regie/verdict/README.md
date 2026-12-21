<img src="../../docs/outil-verdict.png" alt="🗳️ Verdict" width="100%">

# 🗳️ Verdict

Un sondage lancé depuis ton chat Twitch et affiché en direct sur ton stream. Marche même si tu n'es pas encore affilié.

👉 **L'utiliser : [rflh.fr/regie/verdict/](https://www.rflh.fr/regie/verdict/)**

**Dans OBS :** Source « Navigateur », 1920 × 1080. Rien ne s'affiche tant qu'aucun sondage n'est lancé.

## Les commandes

Pour le streamer et les modos (et les VIP si tu l'actives) :

| Commande | Ce que ça fait |
|---|---|
| `!sondage On joue à quoi ? \| Minecraft \| Fortnite` | lance un sondage (2 à 6 choix) |
| `!sondage 2m Pizza ou burger ? \| Pizza \| Burger` | avec une autre durée (30s, 2m…) |
| `!sondage Je fais une pause ?` | sans choix : « Oui » ou « Non » |
| `!sondage fin` | arrête les votes et montre le résultat |
| `!sondage stop` | fait disparaître le sondage |

Le chat vote avec `!1`, `!2`… (ou `1`, `2`… si tu le permets). Une voix par personne, on peut changer d'avis. La commande `!sondage` peut être renommée.

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page de réglages : ta chaîne, la commande, le temps, le style |
| [`reglages.js`](reglages.js) | ton lien OBS, l'aperçu, les essais et le mémo des commandes |
| [`sondage.html`](sondage.html) | la page que tu colles dans OBS |
| [`sondage.js`](sondage.js) | lit le chat en invité, compte les votes, montre le verdict |
| [`sondage.css`](sondage.css) | les 5 thèmes (dont Bulles) |

Le chat est lu avec le même code que TalkBox ([`../talkbox/parser.js`](../talkbox/parser.js)). Le panneau **Personnaliser** vient de [`../commun`](../commun).

Tous les réglages sont dans le lien : rien n'est envoyé à rflh.fr.

← [Retour à La Régie](../../README.md)
