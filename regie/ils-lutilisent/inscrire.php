<?php
/*  Reçoit une demande pour apparaître dans le bandeau « Ils utilisent La Régie »
    et l'envoie en validation sur Discord. Rien n'est publié ici.  */

require __DIR__ . '/commun.php';

header('Content-Type: application/json; charset=utf-8');
header('Cache-Control: no-store');
header('X-Content-Type-Options: nosniff');

function repondre($code, $erreur = '', $extra = array()) {
    http_response_code($code);
    echo json_encode($erreur === '' ? array_merge(array('ok' => true), $extra) : array('ok' => false, 'erreur' => $erreur));
    exit;
}

// Les limites contre le spam (tu peux les changer)
const DELAI_ENTRE_DEUX = 120;      // secondes entre deux demandes d'une même personne
const MAX_PAR_PERSONNE = 3;        // par jour et par personne
const MAX_TOTAL        = 40;       // par jour, tout le monde réuni
const MAX_EN_ATTENTE   = 50;       // demandes pas encore validées

if (!isset($_SERVER['REQUEST_METHOD']) || $_SERVER['REQUEST_METHOD'] !== 'POST') {
    header('Allow: POST');
    repondre(405, 'Cette adresse sert seulement à s\'inscrire.');
}
if (!empty($_SERVER['HTTP_ORIGIN'])) {
    $origine = strtolower((string) parse_url($_SERVER['HTTP_ORIGIN'], PHP_URL_HOST));
    $ici = strtolower(preg_replace('/:\d+$/', '', isset($_SERVER['HTTP_HOST']) ? $_SERVER['HTTP_HOST'] : ''));
    if (!in_array($origine, array($ici, 'rflh.fr', 'www.rflh.fr'), true)) repondre(403, 'Envoi refusé.');
}

function champ($nom) {
    return isset($_POST[$nom]) && is_string($_POST[$nom]) ? trim($_POST[$nom]) : '';
}

if (champ('site_web') !== '') repondre(200);                  // piège à robots
if (champ('regles') !== 'oui') repondre(422, 'Coche la case pour confirmer que tu utilises La Régie.');

// Le pseudo : on accepte aussi un lien twitch.tv/… collé
$saisi = preg_replace('~^.*twitch\.tv/~i', '', champ('chaine'));
$saisi = ltrim(preg_replace('~[/?#].*$~', '', $saisi), '@#');
$login = strtolower($saisi);
if (!chaine_valide($login)) repondre(422, 'Ce pseudo Twitch n\'est pas valable (3 à 25 lettres, chiffres ou _).');
$nom = preg_match('/^[A-Za-z0-9_]{3,25}$/', $saisi) ? $saisi : $login;   // garde les majuscules tapées

$outils = isset($_POST['outils']) && is_array($_POST['outils']) ? $_POST['outils'] : array();
$outils = array_values(array_intersect(array_keys(OUTILS), array_map('strval', $outils)));
if (!$outils) repondre(422, 'Coche au moins un outil que tu utilises.');

const PANNE = 'Le bandeau est en panne. Réessaie plus tard.';
$r = reglages();
if (!$r['pret']) repondre(503, 'Les inscriptions ne sont pas encore ouvertes. Reviens bientôt.');
if (!preparer_dossiers()) repondre(503, PANNE);
if (deja_publie($login)) repondre(409, 'Tu es déjà dans le bandeau !');

// Les demandes jamais traitées sont effacées au bout de 30 jours ; une seule demande en attente par chaîne
$en_attente = 0;
foreach (glob(ATTENTE . '/s-*.php') ?: array() as $f) {
    if (substr($f, -12) === '.encours.php') continue;
    if (filemtime($f) < time() - JOURS_ATTENTE * 86400) { @unlink($f); continue; }
    $en_attente++;
    $fiche = lire($f);
    if ($fiche && isset($fiche['chaine']) && $fiche['chaine'] === $login) repondre(409, 'Ta demande est déjà en attente de validation. Patience !');
}
if ($en_attente >= MAX_EN_ATTENTE) repondre(429, 'Il y a beaucoup de demandes en attente. Réessaie plus tard.');

/*  Anti-spam : une empreinte de l'adresse IP, gardée à part et jamais rangée avec la demande.  */
$qui = hash_hmac('sha256', isset($_SERVER['REMOTE_ADDR']) ? $_SERVER['REMOTE_ADDR'] : '?', $r['moderation']);
$ticket = array(time(), $qui, bin2hex(random_bytes(6)));
$refus = '';
$ok = avec_verrou(ATTENTE . '/limites.php', function ($liste) use ($qui, $ticket, &$refus) {
    $liste = array_values(array_filter($liste, function ($e) { return $e[0] > time() - 86400; }));
    $miens = array_values(array_filter($liste, function ($e) use ($qui) { return $e[1] === $qui; }));
    if ($miens && time() - $miens[count($miens) - 1][0] < DELAI_ENTRE_DEUX) {
        $refus = 'Doucement ! Attends deux minutes avant de réessayer.';
    } elseif (count($miens) >= MAX_PAR_PERSONNE) {
        $refus = 'Tu as déjà fait plusieurs demandes aujourd\'hui. Reviens demain.';
    } elseif (count($liste) >= MAX_TOTAL) {
        $refus = 'Beaucoup de demandes aujourd\'hui ! Réessaie demain.';
    } else {
        $liste[] = $ticket;
    }
    return $liste;
});
if (!$ok) repondre(503, PANNE);
if ($refus !== '') repondre(429, $refus);

function annuler($ticket) {
    avec_verrou(ATTENTE . '/limites.php', function ($liste) use ($ticket) {
        return array_values(array_filter($liste, function ($e) use ($ticket) { return $e[2] !== $ticket[2]; }));
    });
}

// La chaîne existe-t-elle ? (si Twitch ne répond pas, on laisse passer : tu vérifieras à la validation)
$photo = photo_twitch($login);
if ($photo['existe'] === false) { annuler($ticket); repondre(422, 'Cette chaîne Twitch n\'existe pas. Vérifie ton pseudo.'); }

$jeton = bin2hex(random_bytes(24));       // la clé secrète du lien de validation
$fiche = chemin_fiche($jeton);
$infos = array('chaine' => $login, 'nom' => $nom, 'outils' => $outils, 'photo' => $photo['url'], 'date' => time(), 'message' => '');
if (!ecrire($fiche, $infos)) { annuler($ticket); repondre(503, PANNE); }

$mentions = implode(' ', array_map(function ($id) { return "<@&$id>"; }, $r['roles']));
$embed = array(
    'title' => neutraliser($nom) . ' veut rejoindre le bandeau',
    'url' => 'https://www.twitch.tv/' . $login,
    'color' => 0x9147ff,
    'fields' => array(
        array('name' => 'Chaîne', 'value' => '[twitch.tv/' . neutraliser($login) . '](https://www.twitch.tv/' . $login . ')', 'inline' => true),
        array('name' => 'Outils', 'value' => implode(', ', array_map(function ($o) { return OUTILS[$o]; }, $outils)), 'inline' => true),
        array('name' => 'Décision', 'value' => '[Publier ou refuser](' . PAGE_VALIDATION . '?c=' . $jeton . ')'),
    ),
    'footer' => array('text' => 'Ne partage pas ce lien : il permet de publier.'),
);
if ($photo['url'] !== '') $embed['thumbnail'] = array('url' => $photo['url']);
list($statut, $reponse) = discord('POST', $r['moderation'] . '?wait=true', array(
    'username' => 'La Régie (validation)',
    'content' => trim($mentions . ' Un streamer veut apparaître dans le bandeau de La Régie.'),
    'allowed_mentions' => array('parse' => array(), 'roles' => $r['roles']),
    'embeds' => array($embed),
));

if (!reussi($statut)) {
    @unlink($fiche);
    annuler($ticket);
    repondre(502, 'Ta demande n\'est pas partie. Réessaie plus tard.');
}
if (is_array($reponse) && isset($reponse['id']) && preg_match('/^\d+$/', (string) $reponse['id'])) {
    $infos['message'] = (string) $reponse['id'];
    ecrire($fiche, $infos);
}
repondre(200);
