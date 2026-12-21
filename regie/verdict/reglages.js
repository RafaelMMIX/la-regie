/* Verdict — page de réglages : construit le lien du sondage, l'aperçu, les essais et le mémo des commandes. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'verdict-reglages';
  const DEFAUTS = { cmd: '!sondage', duree: '60', apres: '15', vip: '0', sans: '1', theme: 'rflh', pos: 'hd', accent: '#9147ff', taille: '100', vol: '40' };
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  function lire() {
    let cmd = $('cmd').value.trim().toLowerCase().split(/\s+/)[0] || '!sondage';
    if (!/^[!?#.$%&*+=~-]/.test(cmd)) cmd = '!' + cmd;
    return {
      ch: ChatParser.cleanChannel($('ch').value), cmd: cmd.slice(0, 30),
      duree: $('duree').value, apres: $('apres').value,
      vip: $('vip').checked ? '1' : '0', sans: $('sans').checked ? '1' : '0',
      theme: radio('theme'), pos: radio('pos'), accent: $('accent').value.toLowerCase(), taille: $('taille').value, vol: $('vol').value,
    };
  }
  function ecrire(s) {
    if (!s) return;
    for (const k of ['ch', 'cmd', 'duree', 'apres', 'taille', 'vol']) if (typeof s[k] === 'string') $(k).value = s[k];
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) $('accent').value = s.accent;
    for (const k of ['vip', 'sans']) if (s[k] != null) $(k).checked = s[k] === '1';
    for (const k of ['theme', 'pos']) {
      const el = s[k] && document.querySelector(`input[name="${k}"][value="${CSS.escape(s[k])}"]`);
      if (el) el.checked = true;
    }
  }
  function lien(s, extra) {
    const p = new URLSearchParams();
    if (s.ch) p.set('ch', s.ch);
    for (const [k, d] of Object.entries(DEFAUTS)) if (s[k] !== d) p.set(k, s[k]);
    if (window.Perso) for (const [k, v] of Perso.params()) p.set(k, v);
    if (extra) for (const [k, v] of Object.entries(extra)) p.set(k, v);
    return new URL('sondage.html', location.href).href + '?' + p.toString();
  }

  const fmt = (sec) => (sec >= 60 ? (sec % 60 ? Math.floor(sec / 60) + ' min ' + (sec % 60) + ' s' : sec / 60 + ' min') : sec + ' s');
  let minuteur = null, dernier = '';
  function maj() {
    const s = lire();
    $('duree').nextElementSibling.textContent = fmt(+s.duree);
    $('apres').nextElementSibling.textContent = s.apres + ' s';
    $('taille').nextElementSibling.textContent = s.taille + ' %';
    $('vol').nextElementSibling.textContent = s.vol === '0' ? 'Muet' : s.vol + ' %';
    $('warn').hidden = !!s.ch;
    const c = esc(s.cmd);
    $('memo').innerHTML = `
      <li><code>${c} On joue à quoi ? | Minecraft | Fortnite</code><small>Lance un sondage de ${fmt(+s.duree)}.</small></li>
      <li><code>${c} 2m Pizza ou burger ? | Pizza | Burger</code><small>Avec une autre durée : 30s, 2m, 5m…</small></li>
      <li><code>${c} Je fais une pause ?</code><small>Sans choix : ce sera « Oui » ou « Non ».</small></li>
      <li><code>${c} fin</code><small>Arrête les votes et montre le résultat tout de suite.</small></li>
      <li><code>${c} stop</code><small>Fait disparaître le sondage, sans résultat.</small></li>`;
    const url = lien(s);
    $('url').value = url; $('open').href = url;
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* rien */ }
    const src = lien(s, { demo: '1', apercu: '1', vol: '0', dq: $('essai-q').value, dc: $('essai-c').value });
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { if (src !== dernier) { dernier = src; $('preview').src = src; } }, 400);
  }

  try { ecrire(JSON.parse(localStorage.getItem(STORE) || 'null')); } catch (e) { /* rien */ }
  document.querySelectorAll('main input').forEach((el) => {
    if (el.readOnly) return;
    el.addEventListener('input', maj); el.addEventListener('change', maj);
  });

  // Essais : l'aperçu sans démo automatique, avec la question écrite, puis on lance
  function tester(ordre) {
    const src = lien(lire(), { apercu: '1', dq: $('essai-q').value, dc: $('essai-c').value });
    const envoyer = () => $('preview').contentWindow.postMessage({ verdict: ordre, duree: 15 }, '*');
    if (dernier !== src) { dernier = src; $('preview').addEventListener('load', () => setTimeout(envoyer, 250), { once: true }); $('preview').src = src; }
    else envoyer();
  }
  $('t-lancer').addEventListener('click', () => tester('lancer'));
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
  $('copy-demo').addEventListener('click', () => copier(lien(lire(), { demo: '1' }), $('copy-demo'), 'Lien de test'));
  if (window.Perso) Perso.monter($('perso'), { cle: 'verdict', accent: () => $('accent').value, changer: () => maj() });
  maj();
})();
