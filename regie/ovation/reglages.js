/* Ovation — page de réglages : construit le lien des alertes, l'aperçu, les tests et la connexion Twitch. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'ovation-reglages';
  const STORE_TW = 'ovation-twitch';

  /* Client ID de l'app Twitch de rflh.fr. S'il est vide, chaque streamer colle le sien (comme pour QueueBeat). */
  const APP_TWITCH = '';
  const SCOPES = 'moderator:read:followers channel:read:redemptions';
  const REDIRECTION = location.origin + location.pathname;

  // Valeurs par défaut : identiques à celles de alerte.js. On ne les met pas dans l'URL.
  const DEFAUTS = { theme: 'rflh', pos: 'haut', accent: '#9147ff', taille: '100', duree: '7', vol: '60', msg: '1', pdp: '1', conf: '1', minb: '1', minr: '1', son: '' };
  const TOUS = ['sub', 'gift', 'bits', 'raid', 'follow', 'points'];

  const entier = (v, d) => { const n = parseInt(String(v).replace(/\D/g, ''), 10); return Number.isFinite(n) && n > 0 ? String(n) : d; };

  function lire() {
    const s = {
      ch: ChatParser.cleanChannel($('ch').value),
      theme: radio('theme'), pos: radio('pos'),
      accent: $('accent').value.toLowerCase(),
      taille: $('taille').value, duree: $('duree').value, vol: $('vol').value,
      msg: $('msg').checked ? '1' : '0', pdp: $('pdp').checked ? '1' : '0', conf: $('conf').checked ? '1' : '0',
      minb: entier($('minb').value, '1'), minr: entier($('minr').value, '1'),
      son: /^https:\/\/\S+$/i.test($('son').value.trim()) ? $('son').value.trim() : '',
      t: [...document.querySelectorAll('.type:checked')].map((c) => c.value).join(','),
    };
    return s;
  }
  function ecrire(s) {
    if (!s) return;
    if (s.ch) $('ch').value = s.ch;
    for (const k of ['theme', 'pos']) {
      const el = s[k] && document.querySelector(`input[name="${k}"][value="${CSS.escape(s[k])}"]`);
      if (el) el.checked = true;
    }
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) $('accent').value = s.accent;
    for (const k of ['taille', 'duree', 'vol', 'minb', 'minr', 'son']) if (s[k] != null) $(k).value = s[k];
    for (const k of ['msg', 'pdp', 'conf']) if (s[k] != null) $(k).checked = s[k] === '1';
    if (typeof s.t === 'string') document.querySelectorAll('.type').forEach((c) => (c.checked = s.t.split(',').includes(c.value)));
  }

  function lien(s, extra, avecConnexion = true) {
    const p = new URLSearchParams();
    if (s.ch) p.set('ch', s.ch);
    for (const [k, d] of Object.entries(DEFAUTS)) if (s[k] !== d) p.set(k, s[k]);
    if (s.t !== TOUS.join(',')) p.set('t', s.t || 'aucun');
    const tw = avecConnexion && connexion();
    if (tw && tw.login === s.ch) { p.set('tcid', tw.tcid); p.set('tt', tw.tt); p.set('uid', tw.uid); }
    if (window.Perso) for (const [k, v] of Perso.params()) p.set(k, v);
    if (extra) for (const [k, v] of Object.entries(extra)) p.set(k, v);
    const base = new URL('alerte.html', location.href).href;
    const qs = p.toString();
    return qs ? base + '?' + qs : base;
  }

  /* ---------- Connexion Twitch (option) ---------- */
  function connexion() { try { return JSON.parse(localStorage.getItem(STORE_TW) || 'null'); } catch (e) { return null; } }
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
    const etat = 'ov' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    try { sessionStorage.setItem('ovation-etat', etat); sessionStorage.setItem('ovation-cid', cid); } catch (e) { /* rien */ }
    const p = new URLSearchParams({ client_id: cid, response_type: 'token', redirect_uri: REDIRECTION, scope: SCOPES, state: etat, force_verify: 'true' });
    location.href = 'https://id.twitch.tv/oauth2/authorize?' + p;
  });
  $('co-deco').addEventListener('click', () => {
    try { localStorage.removeItem(STORE_TW); } catch (e) { /* rien */ }
    afficherConnexion(); maj();
  });

  // Retour de Twitch : le jeton arrive dans l'adresse, après le #
  async function retourTwitch() {
    if (!location.hash.includes('access_token') && !location.hash.includes('error')) return;
    const h = new URLSearchParams(location.hash.slice(1));
    history.replaceState(null, '', location.pathname + location.search);
    let etat = '', cid = '';
    try { etat = sessionStorage.getItem('ovation-etat') || ''; cid = sessionStorage.getItem('ovation-cid') || ''; } catch (e) { /* rien */ }
    if (h.get('error')) { erreur('Connexion annulée : ' + (h.get('error_description') || h.get('error'))); return; }
    if (!etat || h.get('state') !== etat) { erreur('La connexion n\'a pas pu être vérifiée. Réessaie.'); return; }
    try {
      const r = await fetch('https://id.twitch.tv/oauth2/validate', { headers: { Authorization: 'OAuth ' + h.get('access_token') } });
      if (!r.ok) throw new Error();
      const v = await r.json();
      localStorage.setItem(STORE_TW, JSON.stringify({ tcid: cid, tt: h.get('access_token'), uid: v.user_id, login: v.login }));
      $('ch').value = v.login;
      erreur('');
    } catch (e) { erreur('Twitch n\'a pas validé la connexion. Réessaie.'); }
  }

  /* ---------- Mise à jour ---------- */
  let minuteur = null, dernier = '';
  function maj() {
    const s = lire();
    $('taille').nextElementSibling.textContent = s.taille + ' %';
    $('duree').nextElementSibling.textContent = s.duree + ' s';
    $('vol').nextElementSibling.textContent = s.vol === '0' ? 'Muet' : s.vol + ' %';
    const url = lien(s);
    $('url').value = url;
    $('open').href = url;
    $('warn').hidden = !!s.ch;
    const tw = connexion();
    $('secret').hidden = !(tw && tw.login === s.ch);
    const autre = 'Tu es connecté avec ';
    if (tw && s.ch && tw.login !== s.ch) erreur(autre + tw.login + ' : les follows et les points ne marchent que pour cette chaîne.');
    else if ($('co-err').textContent.startsWith(autre)) erreur('');
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* rien */ }

    // Aperçu : alertes de démo, sans son tant qu'on n'a pas cliqué sur un test
    const src = lien(s, { demo: '1', apercu: '1', vol: '0' }, false);
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { if (src !== dernier) { dernier = src; $('preview').src = src; } }, 300);
  }

  try { ecrire(JSON.parse(localStorage.getItem(STORE) || 'null')); } catch (e) { /* rien */ }

  document.querySelectorAll('input').forEach((el) => {
    if (el.readOnly || el.id === 'tcid') return;
    el.addEventListener('input', maj);
    el.addEventListener('change', maj);
  });
  $('ch').addEventListener('blur', () => {
    const c = ChatParser.cleanChannel($('ch').value);
    if (c !== $('ch').value) { $('ch').value = c; maj(); }
  });

  // Tests : on recharge l'aperçu avec le son, puis on lui demande l'alerte voulue
  document.querySelectorAll('[data-test]').forEach((b) => b.addEventListener('click', () => {
    const s = lire();
    const src = lien(s, { apercu: '1' }, false);
    const envoyer = () => $('preview').contentWindow.postMessage({ ovation: b.dataset.test }, '*');
    if (dernier !== src) {
      dernier = src;
      $('preview').addEventListener('load', () => setTimeout(envoyer, 150), { once: true });
      $('preview').src = src;
    } else envoyer();
  }));

  // L'aperçu est un écran 1920 × 1080 réduit à la largeur de la carte
  const stage = $('stage');
  const ajuster = () => stage.style.setProperty('--k', (stage.clientWidth / 1920).toFixed(4));
  new ResizeObserver(ajuster).observe(stage);
  ajuster();

  async function copier(texte, btn, label) {
    try { await navigator.clipboard.writeText(texte); } catch (e) { $('url').select(); document.execCommand('copy'); }
    btn.textContent = 'Copié !'; btn.classList.add('done');
    setTimeout(() => { btn.textContent = label; btn.classList.remove('done'); }, 1600);
  }
  $('url').addEventListener('focus', (e) => e.target.select());
  $('copy').addEventListener('click', () => copier($('url').value, $('copy'), 'Copier le lien'));
  $('copy-demo').addEventListener('click', () => copier(lien(lire(), { demo: '1' }, false), $('copy-demo'), 'Lien de test'));

  afficherConnexion();
  retourTwitch().then(() => { afficherConnexion(); maj(); });
  if (window.Perso) Perso.monter($('perso'), { cle: 'ovation', accent: () => $('accent').value, changer: () => maj() });
  maj();
})();
