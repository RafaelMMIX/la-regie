# 📺 Ils utilisent La Régie

Le petit code PHP du bandeau « Ils utilisent La Régie » sur [rflh.fr/regie](https://www.rflh.fr/regie/).

1. Un streamer remplit le formulaire (pseudo Twitch + outils utilisés).
2. `inscrire.php` vérifie la demande et l'envoie sur un salon Discord **privé**, avec un lien de validation secret.
3. Rien n'est publié tant que ce lien n'est pas ouvert : `valider.php` permet de **publier** ou **refuser**.
4. Une fois publié, le stream apparaît dans `streams/streams.json`, avec sa photo de profil.

| Fichier | Rôle |
|---|---|
| [`commun.php`](commun.php) | les fonctions partagées (limites anti-spam, photo de profil, envoi Discord) |
| [`inscrire.php`](inscrire.php) | reçoit le formulaire |
| [`valider.php`](valider.php) | publier ou refuser une demande |
| [`config.exemple.php`](config.exemple.php) | à copier en `config.php` avec **ton** webhook Discord |

On garde seulement le pseudo Twitch, la photo de profil et les outils cochés.

← [Retour à La Régie](../../README.md)
