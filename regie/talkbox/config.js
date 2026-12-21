/* TalkBox — page de réglages : construit le lien de l'overlay et met à jour l'aperçu. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'talkbox-reglages';

  // Valeurs par défaut : identiques à celles de overlay.js. On ne les met pas dans l'URL.
  const DEFAULTS = {
    theme: 'bulles', anim: 'slide', size: '24', accent: '#9147ff', names: 'twitch',
    align: 'left', from: 'bottom', max: '10', life: '0',
    badges: '1', ext: '1', bots: '1', cmd: '1', hide: '', hl: '',
  };
  const RADIOS = ['theme', 'anim', 'names', 'align', 'from'];
  const RANGES = ['size', 'max', 'life'];
  const CHECKS = ['badges', 'ext', 'bots', 'cmd'];
  const TEXTS = ['hide', 'hl'];

  function read() {
    const s = { ch: ChatParser.cleanChannel($('ch').value) };
    RADIOS.forEach((k) => (s[k] = radio(k)));
    RANGES.forEach((k) => (s[k] = $(k).value));
    CHECKS.forEach((k) => (s[k] = $(k).checked ? '1' : '0'));
    TEXTS.forEach((k) => (s[k] = $(k).value.split(',').map((w) => w.trim()).filter(Boolean).join(',')));
    s.accent = $('accent').value.toLowerCase();
    return s;
  }

  function write(s) {
    if (s.ch) $('ch').value = s.ch;
    RADIOS.forEach((k) => {
      const el = s[k] && document.querySelector(`input[name="${k}"][value="${CSS.escape(s[k])}"]`);
      if (el) el.checked = true;
    });
    RANGES.forEach((k) => s[k] != null && ($(k).value = s[k]));
    CHECKS.forEach((k) => s[k] != null && ($(k).checked = s[k] === '1'));
    TEXTS.forEach((k) => s[k] != null && ($(k).value = s[k]));
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) $('accent').value = s.accent;
  }

  function overlayUrl(s, extra) {
    const p = new URLSearchParams();
    if (s.ch) p.set('ch', s.ch);
    for (const [k, d] of Object.entries(DEFAULTS)) if (s[k] !== d) p.set(k, s[k]);
    if (window.Perso) for (const [k, v] of Perso.params()) p.set(k, v);
    if (extra) for (const [k, v] of Object.entries(extra)) p.set(k, v);
    const base = new URL('overlay.html', location.href).href;
    const qs = p.toString();
    return qs ? base + '?' + qs : base;
  }

  function labels(s) {
    $('size').nextElementSibling.textContent = s.size + ' px';
    $('max').nextElementSibling.textContent = s.max;
    $('life').nextElementSibling.textContent = s.life === '0' ? 'Jamais' : s.life + ' s';
  }

  let previewTimer = null;
  let lastPreview = '';
  function update() {
    const s = read();
    labels(s);
    const url = overlayUrl(s);
    $('url').value = url;
    $('open').href = url;
    $('warn').hidden = !!s.ch;
    $('stage').classList.toggle('right', s.align === 'right');

    const live = radio('mode') === 'live' && s.ch;
    $('mode-hint').textContent = radio('mode') === 'live'
      ? (s.ch ? 'Les vrais messages de twitch.tv/' + s.ch + ' (rien ne s\'affiche si le chat est calme).' : 'Écris d\'abord le nom de ta chaîne.')
      : 'Des faux messages pour voir le rendu.';
    const src = live ? url : overlayUrl(s, { demo: '1' });

    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* stockage indisponible */ }

    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => {
      if (src !== lastPreview) { lastPreview = src; $('preview').src = src; }
    }, 250);
  }

  if (window.Perso) Perso.monter($('perso'), { cle: 'talkbox', accent: () => $('accent').value, changer: () => update() });

  // Charge les derniers réglages, ou ceux d'un lien collé (?ch=...&theme=...)
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || localStorage.getItem('bavard-settings') || 'null');
    if (saved) write(saved);
  } catch (e) { /* rien */ }
  const fromUrl = Object.fromEntries(new URLSearchParams(location.search));
  if (Object.keys(fromUrl).length) write(fromUrl);

  document.querySelectorAll('input').forEach((el) => {
    if (el.id !== 'url') el.addEventListener('input', update);
    if (el.type === 'radio') el.addEventListener('change', update);
  });

  $('ch').addEventListener('blur', () => {
    const clean = ChatParser.cleanChannel($('ch').value);
    if (clean !== $('ch').value) { $('ch').value = clean; update(); }
  });

  // Aperçu à l'échelle : la scène représente un écran 1920×1080.
  const stage = $('stage');
  const fit = () => stage.style.setProperty('--k', (stage.clientWidth / ($('zoom').checked ? 960 : 1920)).toFixed(4));
  new ResizeObserver(fit).observe(stage);
  $('zoom').addEventListener('change', fit);
  fit();

  $('url').addEventListener('focus', (e) => e.target.select());
  $('copy').addEventListener('click', async () => {
    const btn = $('copy');
    const url = $('url').value;
    try {
      await navigator.clipboard.writeText(url);
    } catch (e) {
      $('url').select();
      document.execCommand('copy');
    }
    btn.textContent = 'Copié !';
    btn.classList.add('done');
    setTimeout(() => { btn.textContent = 'Copier le lien'; btn.classList.remove('done'); }, 1600);
  });

  update();
})();
