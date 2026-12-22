<img src="../../docs/outil-line-up.png" alt="📅 Line-up" width="100%">

# 📅 Line-up

L'image du planning de ta semaine de lives, prête à poster sur Discord, X ou Instagram, et le message Discord d'annonce qui va avec.

👉 **L'utiliser : [rflh.fr/regie/line-up/](https://www.rflh.fr/regie/line-up/)**

## Ce qu'il fait

- **L'image :** carré (1080 × 1080), large (1600 × 900) ou story (1080 × 1920), en 5 thèmes, avec ton logo si tu veux.
- **Le message Discord :** prêt à copier. Les heures utilisent les [timestamps Discord](https://discord.com/developers/docs/reference#message-formatting-timestamp-styles) (`<t:…:t>`) : chaque membre voit l'heure dans son propre fuseau, et « dans 2 jours » pour le prochain live.

## Les fichiers

| Fichier | Rôle |
|---|---|
| [`index.html`](index.html) | la page : ta semaine, tes lives, le style |
| [`line-up.js`](line-up.js) | dessine l'image et écrit le message |

Le dessin vient de [`../commun/toile.js`](../commun/toile.js). L'image est faite dans ton navigateur : ni tes lives ni ton logo ne sont envoyés à rflh.fr.

← [Retour à La Régie](../../README.md)
