/* Big Up — page de réglages : la liste des partenaires, le lien pour OBS et l'aperçu. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'bigup-reglages';
  const MAX = 20;
  const DEFAUTS = { mode: 'carte', theme: 'rflh', pos: 'bd', bande: 'bas', titre: 'Partenaire', duree: '10', min: '5', max: '10', vitesse: '90', accent: '#9147ff', taille: '100', vol: '30', cmd: '!partenaires' };
  const CHAMPS = [
    ['n', 'Nom', 'Pixel Shop', 40],
    ['l', 'Logo (lien d\'une image)', 'https://…/logo.png', 400],
    ['t', 'Petite phrase', 'Les meilleurs jeux au meilleur prix', 90],
    ['c', 'Code promo', 'RFLH10', 30],
    ['u', 'Lien ou pseudo', 'pixelshop.fr · twitch.tv/…', 80],
  ];

  let partenaires = [{ n: '', l: '', t: '', c: '', u: '' }];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  /* ---------- La liste ---------- */
  function champ([k, label, exemple, max], p, i) {
    return `<div><label for="p${i}${k}">${label}</label><input type="text" id="p${i}${k}" data-i="${i}" data-k="${k}" maxlength="${max}" placeholder="${esc(exemple)}" value="${esc(p[k] || '')}" spellcheck="false" autocomplete="off"></div>`;
  }
  function dessiner() {
    $('liste').innerHTML = partenaires.map((p, i) => `
      <div class="partenaire">
        <div class="haut">
          <span class="numero">${i + 1}</span>
          <input type="text" data-i="${i}" data-k="n" maxlength="40" placeholder="Nom du partenaire" value="${esc(p.n)}" aria-label="Nom du partenaire ${i + 1}" autocomplete="off">
          <span class="outils">
            <button type="button" data-act="haut" data-i="${i}" title="Monter" aria-label="Monter" ${i === 0 ? 'disabled' : ''}>↑</button>
            <button type="button" data-act="bas" data-i="${i}" title="Descendre" aria-label="Descendre" ${i === partenaires.length - 1 ? 'disabled' : ''}>↓</button>
            <button type="button" data-act="suppr" data-i="${i}" title="Supprimer" aria-label="Supprimer">✕</button>
          </span>
        </div>
        ${champ(CHAMPS[2], p, i)}
        <div class="duo">${champ(CHAMPS[3], p, i)}${champ(CHAMPS[4], p, i)}</div>
        ${champ(CHAMPS[1], p, i)}
      </div>`).join('');
    $('ajouter').disabled = partenaires.length >= MAX;
    $('ajouter').textContent = partenaires.length >= MAX ? '20 partenaires au maximum' : '+ Ajouter un partenaire';
  }
  $('liste').addEventListener('input', (e) => {
    const el = e.target;
    if (el.dataset.k == null) return;
    partenaires[+el.dataset.i][el.dataset.k] = el.value;
    maj();
  });
  $('liste').addEventListener('click', (e) => {
    const b = e.target.closest('button[data-act]');
    if (!b) return;
    const i = +b.dataset.i;
    if (b.dataset.act === 'suppr') { partenaires.splice(i, 1); if (!partenaires.length) partenaires.push({ n: '', l: '', t: '', c: '', u: '' }); }
    if (b.dataset.act === 'haut' && i > 0) [partenaires[i - 1], partenaires[i]] = [partenaires[i], partenaires[i - 1]];
    if (b.dataset.act === 'bas' && i < partenaires.length - 1) [partenaires[i + 1], partenaires[i]] = [partenaires[i], partenaires[i + 1]];
    dessiner(); maj();
  });
  $('ajouter').addEventListener('click', () => {
    if (partenaires.length >= MAX) return;
    partenaires.push({ n: '', l: '', t: '', c: '', u: '' });
    dessiner(); maj();
    const champs = $('liste').querySelectorAll('.partenaire:last-child input');
    if (champs[0]) champs[0].focus();
  });

  /* ---------- Réglages ---------- */
  const minutes = (v, d) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n > 0 ? String(Math.min(180, Math.max(.25, Math.round(n * 4) / 4))) : d; };
  const valides = () => partenaires.map((p) => ({ n: p.n.trim(), l: p.l.trim(), t: p.t.trim(), c: p.c.trim(), u: p.u.trim() })).filter((p) => p.n);
  function lire() {
    const s = {
      mode: radio('mode'), theme: radio('theme'), pos: radio('pos'), bande: radio('bande'),
      titre: $('titre').value.trim().slice(0, 30), duree: $('duree').value, vitesse: $('vitesse').value,
      min: minutes($('min').value, '5'), max: minutes($('max').value, '10'),
      accent: $('accent').value.toLowerCase(), taille: $('taille').value, vol: $('vol').value,
      avecCmd: $('avec-cmd').checked || radio('mode') === 'commande',
      ch: $('ch').value.trim().toLowerCase().replace(/^.*twitch\.tv\//, '').replace(/[^a-z0-9_]/g, '').slice(0, 25),
      cmd: ($('cmd').value.trim() || '!partenaires').slice(0, 30),
    };
    if (Number(s.max) < Number(s.min)) s.max = s.min;
    return s;
  }
  function ecrire(s) {
    if (!s) return;
    if (Array.isArray(s.partenaires) && s.partenaires.length) partenaires = s.partenaires.slice(0, MAX).map((p) => ({ n: p.n || '', l: p.l || '', t: p.t || '', c: p.c || '', u: p.u || '' }));
    for (const k of ['titre', 'duree', 'vitesse', 'min', 'max', 'taille', 'vol', 'ch', 'cmd']) if (typeof s[k] === 'string') $(k).value = s[k];
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) $('accent').value = s.accent;
    if (typeof s.avecCmd === 'boolean') $('avec-cmd').checked = s.avecCmd && s.mode !== 'commande';
    for (const k of ['mode', 'theme', 'pos', 'bande']) {
      const el = s[k] && document.querySelector(`input[name="${k}"][value="${CSS.escape(s[k])}"]`);
      if (el) el.checked = true;
    }
  }
  function lien(s, extra) {
    const p = new URLSearchParams();
    const liste = valides();
    if (liste.length) p.set('d', JSON.stringify(liste.map((x) => Object.fromEntries(Object.entries(x).filter(([, v]) => v)))));
    for (const k of ['mode', 'theme', 'titre', 'duree', 'accent', 'taille', 'vol']) if (s[k] !== DEFAUTS[k]) p.set(k, s[k]);
    if (s.mode === 'bandeau') { if (s.bande !== DEFAUTS.bande) p.set('bande', s.bande); if (s.vitesse !== DEFAUTS.vitesse) p.set('vitesse', s.vitesse); p.delete('duree'); }
    else if (s.pos !== DEFAUTS.pos) p.set('pos', s.pos);
    if (s.mode === 'surgit') { if (s.min !== DEFAUTS.min) p.set('min', s.min); if (s.max !== DEFAUTS.max) p.set('max', s.max); }
    if (s.avecCmd && s.ch) { p.set('ch', s.ch); if (s.cmd.toLowerCase() !== DEFAUTS.cmd) p.set('cmd', s.cmd); }
    if (window.Perso) for (const [k, v] of Perso.params()) p.set(k, v);
    if (extra) for (const [k, v] of Object.entries(extra)) p.set(k, v);
    return new URL('overlay.html', location.href).href + '?' + p.toString();
  }

  let minuteur = null, dernier = '';
  function maj() {
    const s = lire();
    // Les options qui servent selon le mode
    $('opt-coin').hidden = s.mode === 'bandeau';
    $('opt-bande').hidden = s.mode !== 'bandeau';
    $('opt-quand').hidden = s.mode !== 'surgit';
    $('opt-duree').hidden = s.mode === 'bandeau';
    $('duree-titre').textContent = s.mode === 'carte' ? 'Temps par partenaire' : 'Temps à l\'écran';
    $('avec-cmd').closest('.field').hidden = s.mode === 'commande';
    $('opt-cmd').hidden = !s.avecCmd;
    $('tester').hidden = s.mode === 'bandeau';

    $('duree').nextElementSibling.textContent = s.duree + ' s';
    $('vitesse').nextElementSibling.textContent = s.vitesse < 70 ? 'Lent' : s.vitesse > 150 ? 'Rapide' : 'Normal';
    $('vol').nextElementSibling.textContent = s.vol === '0' ? 'Muet' : s.vol + ' %';
    $('taille').nextElementSibling.textContent = s.taille + ' %';
    const fmt = (m) => (m < 1 ? Math.round(m * 60) + ' s' : String(m).replace('.', ',') + ' min');
    $('resume-temps').textContent = `Un partenaire toutes les ${fmt(+s.min)} à ${fmt(+s.max)}, soit environ ${Math.round(60 / ((+s.min + +s.max) / 2))} par heure.`;

    const liste = valides();
    const soucis = [];
    if (!liste.length) soucis.push('Donne un nom à au moins un partenaire.');
    if (s.avecCmd && !s.ch) soucis.push('Écris ta chaîne Twitch pour que la commande marche.');
    const mauvaisLogo = liste.find((p) => p.l && !/^https:\/\//i.test(p.l));
    if (mauvaisLogo) soucis.push(`Le logo de « ${mauvaisLogo.n} » doit être un lien qui commence par https://`);
    $('warn').hidden = !soucis.length;
    $('warn').textContent = soucis.join(' ');
    $('apercu-vide').hidden = liste.length > 0;

    const url = lien(s);
    $('url').value = url; $('open').href = url;
    try { localStorage.setItem(STORE, JSON.stringify({ ...s, avecCmd: $('avec-cmd').checked, partenaires })); } catch (e) { /* rien */ }
    const src = lien(s, { demo: '1', apercu: '1', vol: '0' });
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { if (src !== dernier) { dernier = src; $('preview').src = src; } }, 400);
  }

  try { ecrire(JSON.parse(localStorage.getItem(STORE) || 'null')); } catch (e) { /* rien */ }
  dessiner();
  document.querySelectorAll('main input:not([data-k])').forEach((el) => {
    if (el.readOnly) return;
    el.addEventListener('input', maj); el.addEventListener('change', maj);
  });

  // Boutons de test : l'aperçu avec le son, puis on envoie l'ordre
  function tester(ordre) {
    const s = lire();
    const src = lien(s, { demo: '1', apercu: '1', min: '180', max: '180' });
    const envoyer = () => $('preview').contentWindow.postMessage({ bigup: ordre }, '*');
    if (dernier !== src) { dernier = src; $('preview').addEventListener('load', () => setTimeout(envoyer, 200), { once: true }); $('preview').src = src; }
    else envoyer();
  }
  $('tester').addEventListener('click', () => tester('un'));
  $('tester-tour').addEventListener('click', () => tester('tournee'));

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
  $('copy-demo').addEventListener('click', () => copier(lien(lire(), { demo: '1' }), $('copy-demo'), 'Lien de test'));
  if (window.Perso) Perso.monter($('perso'), { cle: 'bigup', accent: () => $('accent').value, changer: () => maj() });
  maj();
})();
