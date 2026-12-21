<?php
/*  Fonctions partagées par le bandeau « Ils utilisent La Régie ». Ce fichier ne fait rien tout seul.
    Même fonctionnement que le livre d'or : les envois attendent dans un dossier fermé,
    et rien n'est publié sans validation depuis le lien envoyé sur Discord.  */

const PAGE_VALIDATION = 'https://www.rflh.fr/regie/ils-lutilisent/valider.php';
const FORMAT_WEBHOOK  = '~^https://(?:(?:ptb|canary)\.)?discord(?:app)?\.com/api/webhooks/\d+/[\w-]+$~';
const ATTENTE         = __DIR__ . '/attente';     // les streams pas encore validés (fermé aux visiteurs)
const PUBLIES         = __DIR__ . '/streams';     // la liste streams.json et les photos de profil
const GARDE           = "<?php exit; ?>\n";        // un fichier appelé directement n'affiche rien
const JOURS_ATTENTE   = 30;
const TAILLE_PHOTO    = 160;                      // les photos de profil sont ramenées en 160 × 160
const OUTILS          = array('talkbox' => 'TalkBox', 'queuebeat' => 'QueueBeat', 'strike-a-pause' => 'Strike a Pause', 'ovation' => 'Ovation', 'pssst' => 'Pssst', 'big-up' => 'Big Up', 'crescendo' => 'Crescendo', 'verdict' => 'Verdict');

function lire_config($fichier) {
    if (!is_file($fichier)) return array();
    ob_start();
    $r = include $fichier;
    ob_end_clean();
    return is_array($r) ? $r : array();
}

function reglages() {
    $r = lire_config(__DIR__ . '/config.php');
    $url = isset($r['moderation']) ? trim((string) $r['moderation']) : '';
    // Pas de salon à part : on utilise celui du livre d'or
    if ($url === '') {
        $livre = lire_config(__DIR__ . '/../../livre/livre-config.php');
        $url = isset($livre['moderation']) ? trim((string) $livre['moderation']) : '';
        if (empty($r['roles']) && isset($livre['roles'])) $r['roles'] = $livre['roles'];
    }
    $r['moderation'] = preg_match(FORMAT_WEBHOOK, $url) ? $url : '';
    $roles = isset($r['roles']) && is_array($r['roles']) ? $r['roles'] : array();
    $r['roles'] = array_values(array_filter(array_map('strval', $roles), function ($id) {
        return preg_match('/^\d{15,22}$/', $id) === 1;
    }));
    $r['pret'] = $r['moderation'] !== '';
    return $r;
}

function fermer_dossier($dossier) {
    $acces = $dossier . '/.htaccess';
    if (!is_file($acces)) {
        @file_put_contents($acces, "<IfModule mod_authz_core.c>\n  Require all denied\n</IfModule>\n<IfModule !mod_authz_core.c>\n  Order allow,deny\n  Deny from all\n</IfModule>\n");
    }
}

function preparer_dossiers() {
    foreach (array(ATTENTE, PUBLIES) as $d) {
        if (!is_dir($d) && !@mkdir($d, 0755) && !is_dir($d)) return false;
    }
    fermer_dossier(ATTENTE);
    return is_writable(ATTENTE) && is_writable(PUBLIES);
}

// Les noms de fichiers ne permettent pas de retrouver le lien de validation
function chemin_fiche($jeton) { return ATTENTE . '/s-' . hash('sha256', $jeton) . '.php'; }

function lire($fichier) {
    $brut = @file_get_contents($fichier);
    if ($brut === false || strpos($brut, GARDE) !== 0) return null;
    $donnees = json_decode(substr($brut, strlen(GARDE)), true);
    return is_array($donnees) ? $donnees : null;
}

function ecrire($fichier, $donnees) {
    return @file_put_contents($fichier, GARDE . json_encode($donnees), LOCK_EX) !== false;
}

// Ouvre un petit fichier avec un verrou, laisse $action modifier son contenu, puis l'enregistre
function avec_verrou($chemin, $action, $garde = true) {
    $f = @fopen($chemin, 'c+');
    if (!$f || !flock($f, LOCK_EX)) return false;
    $brut = (string) stream_get_contents($f);
    if ($garde && strpos($brut, GARDE) === 0) $brut = substr($brut, strlen(GARDE));
    $donnees = json_decode($brut, true);
    if (!is_array($donnees)) $donnees = array();
    $donnees = $action($donnees);
    ftruncate($f, 0);
    rewind($f);
    $json = json_encode($donnees, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    fwrite($f, $garde ? GARDE . $json : $json);
    flock($f, LOCK_UN);
    fclose($f);
    return true;
}

function longueur($texte) {
    $n = preg_match_all('/./us', $texte);
    return $n === false ? -1 : $n;
}

// Empêche la mise en forme Discord (dont les liens cachés derrière un faux texte)
function neutraliser($texte) {
    return preg_replace('/([\\\\`*_~|>\[\]#<@])/', '\\\\$1', $texte);
}

// Parle à un webhook Discord (en JSON). Renvoie array(code HTTP, réponse décodée)
function discord($methode, $url, $donnees) {
    $envoi = json_encode($donnees);
    $statut = 0;
    $reponse = '';
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, array(
            CURLOPT_CUSTOMREQUEST => $methode,
            CURLOPT_POSTFIELDS => $envoi,
            CURLOPT_HTTPHEADER => array('Content-Type: application/json'),
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_CONNECTTIMEOUT => 5,
            CURLOPT_TIMEOUT => 15,
        ));
        $reponse = (string) curl_exec($c);
        $statut = (int) curl_getinfo($c, CURLINFO_HTTP_CODE);
    } else {
        $reponse = (string) @file_get_contents($url, false, stream_context_create(array('http' => array(
            'method' => $methode, 'header' => "Content-Type: application/json\r\n",
            'content' => $envoi, 'timeout' => 15, 'ignore_errors' => true,
        ))));
        if (isset($http_response_header[0]) && preg_match('~\s(\d{3})~', $http_response_header[0], $m)) $statut = (int) $m[1];
    }
    return array($statut, json_decode($reponse, true));
}

function reussi($statut) { return $statut >= 200 && $statut < 300; }


/* ---------- Twitch ---------- */

function chaine_valide($login) { return preg_match('/^[a-z0-9_]{3,25}$/', $login) === 1; }

// Petit téléchargement (texte ou image). Renvoie array(code HTTP, contenu)
function telecharger($url, $max = 2000000) {
    if (function_exists('curl_init')) {
        $c = curl_init($url);
        curl_setopt_array($c, array(
            CURLOPT_RETURNTRANSFER => true, CURLOPT_FOLLOWLOCATION => false,
            CURLOPT_CONNECTTIMEOUT => 5, CURLOPT_TIMEOUT => 10,
            CURLOPT_USERAGENT => 'rflh.fr La Regie',
        ));
        $corps = (string) curl_exec($c);
        $statut = (int) curl_getinfo($c, CURLINFO_HTTP_CODE);
    } else {
        $corps = (string) @file_get_contents($url, false, stream_context_create(array('http' => array(
            'timeout' => 10, 'ignore_errors' => true, 'header' => "User-Agent: rflh.fr La Regie\r\n",
        ))));
        $statut = (isset($http_response_header[0]) && preg_match('~\s(\d{3})~', $http_response_header[0], $m)) ? (int) $m[1] : 0;
    }
    if (strlen($corps) > $max) return array(0, '');
    return array($statut, $corps);
}

/*  Cherche la photo de profil d'une chaîne Twitch (service public decapi.me, sans clé).
    Renvoie array('existe' => true / false / null si on ne sait pas, 'url' => adresse de la photo)  */
function photo_twitch($login) {
    list($statut, $texte) = telecharger('https://decapi.me/twitch/avatar/' . rawurlencode($login), 4000);
    $texte = trim($texte);
    if ($statut === 200 && preg_match('~^https://static-cdn\.jtvnw\.net/[\w./%-]+\.(?:png|jpe?g|webp)$~i', $texte)) {
        return array('existe' => true, 'url' => $texte);
    }
    if ($statut === 200 && stripos($texte, 'not found') !== false) return array('existe' => false, 'url' => '');
    return array('existe' => null, 'url' => '');
}

// Télécharge la photo et l'enregistre en JPEG carré. Renvoie le nom du fichier, ou '' si ça n'a pas marché
function enregistrer_photo($url, $login) {
    if ($url === '' || !function_exists('imagecreatefromstring') || !function_exists('imagejpeg')) return '';
    if (!preg_match('~^https://static-cdn\.jtvnw\.net/~', $url)) return '';
    list($statut, $brut) = telecharger($url);
    if ($statut !== 200 || $brut === '') return '';
    $img = @imagecreatefromstring($brut);
    if (!$img) return '';
    $cote = min(imagesx($img), imagesy($img));
    $propre = imagecreatetruecolor(TAILLE_PHOTO, TAILLE_PHOTO);
    imagecopyresampled($propre, $img, 0, 0, (int) ((imagesx($img) - $cote) / 2), (int) ((imagesy($img) - $cote) / 2), TAILLE_PHOTO, TAILLE_PHOTO, $cote, $cote);
    $dossier = PUBLIES . '/photos';
    if (!is_dir($dossier) && !@mkdir($dossier, 0755) && !is_dir($dossier)) return '';
    $nom = $login . '-' . bin2hex(random_bytes(3)) . '.jpg';
    $ok = imagejpeg($propre, $dossier . '/' . $nom, 86);
    imagedestroy($img);
    imagedestroy($propre);
    return $ok ? 'photos/' . $nom : '';
}

function liste_publiee() {
    $brut = @file_get_contents(PUBLIES . '/streams.json');
    $d = $brut ? json_decode($brut, true) : null;
    return is_array($d) && isset($d['streams']) && is_array($d['streams']) ? $d['streams'] : array();
}

function deja_publie($login) {
    foreach (liste_publiee() as $s) if (isset($s['chaine']) && $s['chaine'] === $login) return true;
    return false;
}
