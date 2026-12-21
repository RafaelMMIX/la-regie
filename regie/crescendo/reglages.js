/* Crescendo — page de réglages : construit le lien de la jauge, l'aperçu, les tests et la connexion Twitch. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'crescendo-reglages';
  // Même connexion que Ovation : si le streamer l'a déjà faite là-bas, elle marche ici aussi
  const STORE_TW = 'ovation-twitch';
  const APP_TWITCH = '';
  const SCOPES = 'moderator:read:followers channel:read:redemptions';
  const REDIRECTION = location.origin + location.pathname;

  const TITRES = { subs: 'Objectif subs', bits: 'Objectif bits', follows: 'Objectif followers' };
  const CIBLES = { subs: '10', bits: '1000', follows: '100' };
  const DEFAUTS = { theme: 'rflh', pos: 'haut', largeur: '900', accent: '#9147ff', taille: '100', vol: '40', conf: '1', noms: '1' };
  const entier = (v, d) => { const n = parseInt(String(v).replace(/\D/g, ''), 10); return Number.isFinite(n) && n >= 0 ? String(Math.min(n, 10000000)) : d; };

  function lire() {
    const type = radio('type');
    return {
      type, ch: ChatParser.cleanChannel($('ch').value),
      cible: String(Math.max(1, +entier($('cible').value, CIBLES[type]))),
      depart: type === 'follows' ? '0' : entier($('depart').value, '0'),
      titre: $('titre').value.trim().slice(0, 40), rec: $('rec').value.trim().slice(0, 60),
      theme: radio('theme'), pos: radio('pos'), largeur: $('largeur').value,
      accent: $('accent').value.toLowerCase(), taille: $('taille').value, vol: $('vol').value,
      conf: $('conf').checked ? '1' : '0', noms: $('noms').checked ? '1' : '0',
    };
  }
  function ecrire(s) {
    if (!s) return;
    for (const k of ['ch', 'cible', 'depart', 'titre', 'rec', 'largeur', 'taille', 'vol']) if (typeof s[k] === 'string') $(k).value = s[k];
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) $('accent').value = s.accent;
    for (const k of ['conf', 'noms']) if (s[k] != null) $(k).checked = s[k] === '1';
    for (const k of ['type', 'theme', 'pos']) {
      const el = s[k] && document.querySelector(`input[name="${k}"][value="${CSS.escape(s[k])}"]`);
      if (el) el.checked = true;
    }
  }

  function connexion() { try { return JSON.parse(localStorage.getItem(STORE_TW) || 'null'); } catch (e) { return null; } }
  function lien(s, extra, avecConnexion = true) {
    const p = new URLSearchParams();
    if (s.ch) p.set('ch', s.ch);
    if (s.type !== 'subs') p.set('type', s.type);
    p.set('cible', s.cible);
    if (s.depart !== '0') p.set('depart', s.depart);
    if (s.titre && s.titre !== TITRES[s.type]) p.set('titre', s.titre);
    if (s.rec) p.set('rec', s.rec);
    for (const [k, d] of Object.entries(DEFAUTS)) if (s[k] !== d) p.set(k, s[k]);
    const tw = avecConnexion && s.type === 'follows' && connexion();
    if (tw && tw.login === s.ch) { p.set('tcid', tw.tcid); p.set('tt', tw.tt); p.set('uid', tw.uid); }
    if (window.Perso) for (const [k, v] of Perso.params()) p.set(k, v);
    if (extra) for (const [k, v] of Object.entries(extra)) p.set(k, v);
    return new URL('jauge.html', location.href).href + '?' + p.toString();
  }

  /* ---------- Connexion Twitch (pour les followers) ---------- */
  function afficherConnexion() {
    const tw = connexion();
    $('co-on').hidden = !tw;
    $('co-off').hidden = !!tw;
    $('co-cid-row').hidden = !!APP_TWITCH;
    $('redir').textContent = REDIRECTION;
    if (tw) $('co-login').textContent = tw.login;
  }
  function erreur(txt) { $('co-err').hidden = !txt; $('co-err').textContent = txt || ''; }
  $('co-btn').addEventListener('click', () => {
    const cid = APP_TWITCH || $('tcid').value.trim();
    if (!/^[a-z0-9]{20,40}$/i.test(cid)) { erreur('Colle d\'abord le Client ID de ton app Twitch.'); return; }
    const etat = 'cr' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    try { sessionStorage.setItem('crescendo-etat', etat); sessionStorage.setItem('crescendo-cid', cid); } catch (e) { /* rien */ }
    const p = new URLSearchParams({ client_id: cid, response_type: 'token', redirect_uri: REDIRECTION, scope: SCOPES, state: etat, force_verify: 'true' });
    location.href = 'https://id.twitch.tv/oauth2/authorize?' + p;
  });
  $('co-deco').addEventListener('click', () => {
    try { localStorage.removeItem(STORE_TW); } catch (e) { /* rien */ }
    afficherConnexion(); maj();
  });
  async function retourTwitch() {
    if (!location.hash.includes('access_token') && !location.hash.includes('error')) return;
    const h = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + location.search);
    let etat = '', cid = '';
    try { etat = sessionStorage.getItem('crescendo-etat') || ''; cid = sessionStorage.getItem('crescendo-cid') || ''; } catch (e) { /* rien */ }
    if (h.get('error')) { erreur('Connexion annulée : ' + (h.get('error_description') || h.get('error'))); return; }
    if (!etat || h.get('state') !== etat) { erreur('La connexion n\'a pas pu être vérifiée. Réessaie.'); return; }
    try {
      const r = await fetch('https://id.twitch.tv/oauth2/validate', { headers: { Authorization: 'OAuth ' + h.get('access_token') } });
      if (!r.ok) throw new Error();
      const v = await r.json();
      localStorage.setItem(STORE_TW, JSON.stringify({ tcid: cid, tt: h.get('access_token'), uid: v.user_id, login: v.login }));
      $('ch').value = v.login;
      document.querySelector('input[name="type"][value="follows"]').checked = true;
      erreur('');
    } catch (e) { erreur('Twitch n\'a pas validé la connexion. Réessaie.'); }
  }

  /* ---------- Mise à jour ---------- */
  let typeAvant = null, minuteur = null, dernier = '';
  function maj() {
    // Quand on change de type, on propose un objectif et un titre adaptés
    const t = radio('type');
    if (typeAvant && t !== typeAvant) {
      if ($('cible').value === CIBLES[typeAvant]) $('cible').value = CIBLES[t];
    }
    typeAvant = t;
    $('titre').placeholder = TITRES[t];
    const s = lire();
    $('depart-bloc').hidden = s.type === 'follows';
    $('connexion').hidden = s.type !== 'follows';
    $('aide-type').textContent = {
      subs: 'Chaque sub, resub et sub offert ajoute 1. « On part de » : si tu as déjà des subs ce mois-ci, mets ce nombre.',
      bits: 'Chaque cheer ajoute ses bits. « On part de » : les bits déjà reçus avant de lancer la jauge.',
      follows: 'La jauge montre ton nombre total de followers, mis à jour toutes les 20 secondes.',
    }[s.type];
    $('largeur').nextElementSibling.textContent = s.largeur + ' px';
    $('taille').nextElementSibling.textContent = s.taille + ' %';
    $('vol').nextElementSibling.textContent = s.vol === '0' ? 'Muet' : s.vol + ' %';

    const tw = connexion();
    const soucis = [];
    if (!s.ch) soucis.push('Écris le nom de ta chaîne Twitch.');
    if (s.type === 'follows' && !tw) soucis.push('Pour les followers, connecte ton compte Twitch.');
    else if (s.type === 'follows' && tw && s.ch && tw.login !== s.ch) soucis.push('Tu es connecté avec ' + tw.login + ' : les followers ne marchent que pour cette chaîne.');
    $('warn').hidden = !soucis.length;
    $('warn').textContent = soucis.join(' ');
    $('secret').hidden = !(s.type === 'follows' && tw && tw.login === s.ch);

    const url = lien(s);
    $('url').value = url; $('open').href = url;
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* rien */ }
    const src = lien(s, { demo: '1', apercu: '1', vol: '0' }, false);
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { if (src !== dernier) { dernier = src; $('preview').src = src; } }, 350);
  }

  try { ecrire(JSON.parse(localStorage.getItem(STORE) || 'null')); } catch (e) { /* rien */ }
  document.querySelectorAll('main input').forEach((el) => {
    if (el.readOnly || el.id === 'tcid') return;
    el.addEventListener('input', maj); el.addEventListener('change', maj);
  });

  // Tests : l'aperçu sans démo automatique, puis on envoie l'ordre
  function tester(ordre) {
    const src = lien(lire(), { apercu: '1' }, false);
    const envoyer = () => $('preview').contentWindow.postMessage({ crescendo: ordre }, '*');
    if (dernier !== src) { dernier = src; $('preview').addEventListener('load', () => setTimeout(envoyer, 250), { once: true }); $('preview').src = src; }
    else envoyer();
  }
  $('t-gain').addEventListener('click', () => tester('gain'));
  $('t-fin').addEventListener('click', () => tester('fin'));

  const stage = $('stage');
  const ajuster = () => stage.style.setProperty('--k', (stage.clientWidth / 1920).toFixed(4));
  new ResizeObserver(ajuster).observe(stage); ajuster();

  async function copier(texte, btn, label) {
    try { await navigator.clipboard.writeText(texte); } catch (e) { $('url').select(); document.execCommand('copy'); }
    btn.textContent = 'Copié !'; btn.classList.add('done');
    setTimeout(() => { btn.textContent = label; btn.classList.remove('done'); }, 1600);
  }
  $('url').addEventListener('focus', (e) => e.target.select());
  $('copy').addEventListener('click', () => copier($('url').value, $('copy'), 'Copier le lien'));
  $('copy-demo').addEventListener('click', () => copier(lien(lire(), { demo: '1' }, false), $('copy-demo'), 'Lien de test'));
  if (window.Perso) Perso.monter($('perso'), { cle: 'crescendo', accent: () => $('accent').value, changer: () => maj() });

  retourTwitch().finally(() => { afficherConnexion(); maj(); });
})();
