<?php
/*  La page de validation. On y arrive par le lien envoyé sur Discord.
    Ouvrir le lien ne fait rien : il faut appuyer sur un bouton.  */

require __DIR__ . '/commun.php';

$poste = isset($_SERVER['REQUEST_METHOD']) && $_SERVER['REQUEST_METHOD'] === 'POST';
$source = $poste ? $_POST : $_GET;
$jeton = isset($source['c']) && is_string($source['c']) ? $source['c'] : '';
$valide = preg_match('/^[0-9a-f]{48}$/', $jeton) === 1;

header('Content-Type: text/html; charset=utf-8');
header('Cache-Control: no-store');
header('Referrer-Policy: no-referrer');
header('X-Frame-Options: DENY');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');
header("Content-Security-Policy: default-src 'none'; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src https://fonts.gstatic.com; img-src 'self' https://static-cdn.jtvnw.net; form-action 'self'; frame-ancestors 'none'; base-uri 'none'");

function e($t) { return htmlspecialchars($t, ENT_QUOTES, 'UTF-8'); }

function page($titre, $contenu, $code = 200) {
    http_response_code($code);
    echo '<!DOCTYPE html><html lang="fr"><head><meta charset="utf-8">'
       . '<meta name="viewport" content="width=device-width, initial-scale=1">'
       . '<meta name="robots" content="noindex, nofollow"><title>Validation | La Régie</title>'
       . '<link rel="icon" href="../img/favicon.svg" type="image/svg+xml">'
       . '<link href="https://fonts.googleapis.com/css2?family=Bagel+Fat+One&amp;family=Patrick+Hand&amp;display=swap" rel="stylesheet">'
       . '<link rel="stylesheet" href="../../style.css">'
       . '<style>.validation{max-width:560px;margin:3rem auto;padding:2rem;text-align:center;background:var(--blanc);border:5px solid var(--brun);border-radius:24px;box-shadow:8px 8px 0 #9147ff}'
       . '.validation h1{font:400 2.4rem/1.1 var(--police-titre);margin-bottom:1rem}.validation p{margin:.6rem 0}'
       . '.validation img{width:120px;height:120px;border-radius:50%;border:5px solid var(--brun);box-shadow:5px 5px 0 #9147ff;object-fit:cover;margin:.5rem auto;display:block;background:var(--creme)}'
       . '.validation ul{text-align:left;margin:1rem auto;max-width:420px;padding-left:1.2rem}.validation form{display:flex;gap:1rem;justify-content:center;margin-top:1.2rem}'
       . '.validation .bouton{font:inherit;cursor:pointer}.refuser{background:var(--rouge);color:var(--creme)}</style></head>'
       . '<body><main class="validation"><h1>' . e($titre) . '</h1>' . $contenu . '</main></body></html>';
    exit;
}

const TRAITEE = '<p>Cette demande a déjà été traitée, a expiré, ou le lien n\'est pas bon.</p>';
if (!$valide) page('Rien à valider', TRAITEE, 404);
$fiche = chemin_fiche($jeton);
$infos = lire($fiche);
if ($infos === null) page('Rien à valider', TRAITEE, 404);

$r = reglages();
if (!$r['pret']) page('Pas configuré', '<p>Le webhook doit être renseigné dans config.php (ou dans celui du livre d\'or).</p>', 503);

$lien = 'https://www.twitch.tv/' . $infos['chaine'];
$outils = implode(', ', array_map(function ($o) { return isset(OUTILS[$o]) ? OUTILS[$o] : $o; }, $infos['outils']));
$boutons = '<form method="post" action="valider.php"><input type="hidden" name="c" value="' . e($jeton) . '">'
    . '<button class="bouton jaune" name="action" value="publier">Publier</button>'
    . '<button class="bouton refuser" name="action" value="refuser">Refuser</button></form>';
$apercu = ($infos['photo'] !== '' ? '<img src="' . e($infos['photo']) . '" alt="">' : '')
    . '<p><strong>' . e($infos['nom']) . '</strong> · <a href="' . e($lien) . '" target="_blank" rel="noopener">twitch.tv/' . e($infos['chaine']) . '</a></p>'
    . '<p>Utilise : ' . e($outils) . '</p>';

if (!$poste) {
    page('À valider', $apercu
        . '<ul><li>La chaîne existe et a l\'air sérieuse (pas un faux compte).</li>'
        . '<li>Le pseudo et la photo ne sont ni insultants ni choquants.</li>'
        . '<li>Si tu veux, jette un œil à un de ses lives pour voir tes outils.</li></ul>'
        . $boutons);
}

$action = isset($_POST['action']) ? $_POST['action'] : '';
if ($action !== 'publier' && $action !== 'refuser') page('À valider', $apercu . $boutons, 400);

// Une seule personne peut traiter la demande : la première qui renomme le fichier
$reserve = $fiche . '.encours.php';
if (!@rename($fiche, $reserve)) page('Rien à valider', TRAITEE, 409);

// Remplace le message Discord : le lien de validation disparaît
function clore($r, $infos, $titre, $couleur) {
    if (empty($infos['message'])) return;
    discord('PATCH', $r['moderation'] . '/messages/' . $infos['message'], array(
        'content' => '',
        'allowed_mentions' => array('parse' => array()),
        'embeds' => array(array('title' => $titre, 'color' => $couleur)),
    ));
}

if ($action === 'refuser') {
    @unlink($reserve);
    clore($r, $infos, '❌ ' . neutraliser($infos['nom']) . ' refusé', 0xe8553d);
    page('Refusé', '<p>' . e($infos['nom']) . ' n\'apparaîtra pas dans le bandeau. La demande est effacée.</p>');
}

// Publier : on récupère la photo de profil du moment, puis on ajoute la chaîne au bandeau
if (!preparer_dossiers()) { @rename($reserve, $fiche); page('Problème', '<p>Impossible d\'écrire dans le dossier du bandeau. Réessaie.</p>', 503); }
$photo = photo_twitch($infos['chaine']);
$fichier = enregistrer_photo($photo['url'] !== '' ? $photo['url'] : $infos['photo'], $infos['chaine']);
$ajoute = false;
$ok = avec_verrou(PUBLIES . '/streams.json', function ($liste) use ($infos, $fichier, &$ajoute) {
    $streams = isset($liste['streams']) && is_array($liste['streams']) ? $liste['streams'] : array();
    foreach ($streams as $s) if (isset($s['chaine']) && $s['chaine'] === $infos['chaine']) return array('streams' => $streams);
    $streams[] = array('chaine' => $infos['chaine'], 'nom' => $infos['nom'], 'outils' => $infos['outils'], 'photo' => $fichier, 'date' => date('Y-m-d'));
    $ajoute = true;
    return array('streams' => $streams);
}, false);

if (!$ok) { @rename($reserve, $fiche); page('Problème', '<p>Le bandeau n\'a pas pu être mis à jour. Réessaie.</p>' . $apercu . $boutons, 503); }
@unlink($reserve);
clore($r, $infos, '✅ ' . neutraliser($infos['nom']) . ' ajouté au bandeau', 0x3f9b6c);
page($ajoute ? 'Publié' : 'Déjà là',
    '<p><strong>' . e($infos['nom']) . '</strong> ' . ($ajoute ? 'défile maintenant dans le bandeau de La Régie.' : 'était déjà dans le bandeau.') . '</p>'
    . ($fichier === '' && $ajoute ? '<p>La photo de profil n\'a pas pu être récupérée : son initiale s\'affichera à la place.</p>' : '')
    . '<p><a class="bouton" href="../">Voir La Régie</a></p>');
