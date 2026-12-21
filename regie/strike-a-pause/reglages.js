/* Strike a Pause — page de réglages : construit les 3 liens et met à jour l'aperçu. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'strike-a-pause-reglages';
  const TEXTES = ['t1', 's1', 'go', 't2', 's2', 't3', 's3', 'raid'];
  const LISTES = ['msg', 'liens'];

  const lignes = (v) => v.split('\n').map((l) => l.trim().replace(/\|/g, '/')).filter(Boolean).slice(0, 12).join('|');

  function lire() {
    const s = {
      ch: ChatParser.cleanChannel($('ch').value),
      chat: $('chat').checked ? '1' : '0',
      theme: radio('theme'),
      accent: $('accent').value.toLowerCase(),
      mode: radio('mode'),
      min: $('min').value,
      at: $('at').value,
    };
    TEXTES.forEach((k) => (s[k] = $(k).value.trim()));
    LISTES.forEach((k) => (s[k] = $(k).value));
    return s;
  }

  function ecrire(s) {
    if (!s) return;
    if (s.ch) $('ch').value = s.ch;
    if (s.chat) $('chat').checked = s.chat === '1';
    for (const k of ['theme', 'mode']) {
      const el = s[k] && document.querySelector(`input[name="${k}"][value="${CSS.escape(s[k])}"]`);
      if (el) el.checked = true;
    }
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) $('accent').value = s.accent;
    if (s.min) $('min').value = s.min;
    if (s.at) $('at').value = s.at;
    TEXTES.concat(LISTES).forEach((k) => s[k] != null && ($(k).value = s[k]));
  }

  // Seuls les réglages différents des valeurs par défaut vont dans le lien
  function lien(s, ecran, extra) {
    const p = new URLSearchParams();
    p.set('e', ecran);
    if (s.ch) p.set('ch', s.ch);
    if (s.chat === '1') p.set('chat', '1');
    if (s.theme !== 'rflh') p.set('theme', s.theme);
    if (s.accent !== '#9147ff') p.set('accent', s.accent);
    if (ecran === 'debut') {
      if (s.mode === 'heure' && s.at) p.set('at', s.at);
      else if (s.min !== '5') p.set('min', s.min);
    }
    const parEcran = { debut: ['t1', 's1', 'go'], pause: ['t2', 's2'], fin: ['t3', 's3', 'raid'] }[ecran];
    parEcran.forEach((k) => s[k] && p.set(k, s[k]));
    LISTES.forEach((k) => { const v = lignes(s[k]); if (v) p.set(k, v); });
    if (window.Perso) Perso.params().forEach(([k, v]) => p.set(k, v));
    if (extra) Object.entries(extra).forEach(([k, v]) => p.set(k, v));
    return new URL('ecran.html', location.href).href + '?' + p.toString();
  }

  let minuteur = null;
  let dernier = '';
  function maj() {
    const s = lire();
    $('min').nextElementSibling.textContent = s.min + ' min';
    $('champ-duree').hidden = s.mode !== 'duree';
    $('champ-heure').hidden = s.mode !== 'heure';
    for (const e of ['debut', 'pause', 'fin']) $('url-' + e).value = lien(s, e);
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* rien */ }

    const src = lien(s, radio('vue'), { demo: '1' });
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { if (src !== dernier) { dernier = src; $('preview').src = src; } }, 300);
  }

  try { ecrire(JSON.parse(localStorage.getItem(STORE) || 'null')); } catch (e) { /* rien */ }

  document.querySelectorAll('input, textarea').forEach((el) => {
    if (el.readOnly) return;
    el.addEventListener('input', maj);
    el.addEventListener('change', maj);
  });
  $('ch').addEventListener('blur', () => {
    const c = ChatParser.cleanChannel($('ch').value);
    if (c !== $('ch').value) { $('ch').value = c; maj(); }
  });

  // L'aperçu est un écran 1920 × 1080 réduit à la largeur de la carte
  const stage = $('stage');
  const ajuster = () => stage.style.setProperty('--k', (stage.clientWidth / 1920).toFixed(4));
  new ResizeObserver(ajuster).observe(stage);
  ajuster();

  document.querySelectorAll('.lien-obs input').forEach((el) => el.addEventListener('focus', () => el.select()));
  document.querySelectorAll('.copier').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const champ = $(btn.dataset.cible);
      try { await navigator.clipboard.writeText(champ.value); } catch (e) { champ.select(); document.execCommand('copy'); }
      btn.textContent = 'Copié !';
      btn.classList.add('done');
      setTimeout(() => { btn.textContent = 'Copier'; btn.classList.remove('done'); }, 1500);
    });
  });

  if (window.Perso) Perso.monter($('perso'), { cle: 'strike-a-pause', ecran: true, accent: () => $('accent').value, changer: () => maj() });
  maj();
})();
