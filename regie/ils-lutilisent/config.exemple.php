<?php
/*  Réglages de la page « Ils l'utilisent ». Ce fichier n'affiche rien si on l'ouvre dans un navigateur.

    moderation : le webhook du salon PRIVÉ où arrivent les streams à valider
                 (sur Discord : Paramètres du salon > Intégrations > Webhooks > Nouveau webhook > Copier l'URL)
                 Laisse vide pour utiliser le même salon que le livre d'or.
    roles      : facultatif, les identifiants des rôles à mentionner quand un stream arrive,
                 par exemple array('123456789012345678')  */

return array(
    'moderation' => '',
    'roles' => array(),
);
