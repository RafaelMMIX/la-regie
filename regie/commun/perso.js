/* La Régie — personnalisation commune à tous les overlays.
   Lit les réglages « p… » dans le lien (après ? ou #) et les applique par-dessus le thème :
     pfont   police            pfond  couleur du fond (+ pop : opacité 0-100)
     ptexte  couleur du texte   parr   arrondi des coins (px)
     pbord   épaisseur bordure  pbordc couleur de la bordure
     pombre  aucune | douce | dure
     pecran  couleur du fond de l'écran (outils plein écran)
   Chaque overlay dit quoi personnaliser avec les attributs du <script> :
     data-cartes = les « boîtes » (messages, alertes, bulles…)
     data-textes = le bloc qui porte le texte
     data-ecran  = le fond de l'écran (facultatif)
   Rien n'est envoyé nulle part : tout vient du lien. */
(function () {
  'use strict';
  const moi = document.currentScript;
  const CARTES = moi.dataset.cartes || '';
  const TEXTES = moi.dataset.textes || 'body';
  const ECRAN = moi.dataset.ecran || '';

  const POLICES = {
    nunito: ['Nunito', 'Nunito:wght@700;900'],
    fredoka: ['Fredoka', 'Fredoka:wght@500;700'],
    poppins: ['Poppins', 'Poppins:wght@600;800'],
    inter: ['Inter', 'Inter:wght@500;800'],
    rajdhani: ['Rajdhani', 'Rajdhani:wght@600;700'],
    bagel: ['Bagel Fat One', 'Bagel+Fat+One'],
    patrick: ['Patrick Hand', 'Patrick+Hand'],
    comic: ['Comic Neue', 'Comic+Neue:wght@700'],
    vt323: ['VT323', 'VT323'],
    pixel: ['Press Start 2P', 'Press+Start+2P'],
  };

  const p = new URLSearchParams(location.search);
  new URLSearchParams(location.hash.slice(1)).forEach((v, k) => { if (!p.has(k)) p.set(k, v); });
  const hex = (k) => (/^#?[0-9a-f]{6}$/i.test(p.get(k) || '') ? '#' + p.get(k).replace('#', '') : null);
  const num = (k, min, max) => { const n = Number(p.get(k)); return p.has(k) && p.get(k) !== '' && Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : null; };
  const rgba = (h, a) => `rgba(${parseInt(h.slice(1, 3), 16)}, ${parseInt(h.slice(3, 5), 16)}, ${parseInt(h.slice(5, 7), 16)}, ${a})`;

  const root = document.documentElement;
  const regles = [];
  const set = (nom, val) => { root.style.setProperty('--p-' + nom, val); root.setAttribute('data-p-' + nom, ''); };

  const police = POLICES[p.get('pfont')];
  if (police) {
    const l = document.createElement('link');
    l.rel = 'stylesheet';
    l.href = 'https://fonts.googleapis.com/css2?family=' + police[1] + '&display=swap';
    document.head.appendChild(l);
    set('font', `'${police[0]}', system-ui, sans-serif`);
    regles.push(`[data-p-font] :is(${TEXTES}), [data-p-font] :is(${TEXTES}) * { font-family: var(--p-font) !important; }`);
  }
  const fond = hex('pfond');
  if (fond && CARTES) {
    const op = num('pop', 0, 100);
    set('fond', rgba(fond, op === null ? 1 : op / 100));
    regles.push(`[data-p-fond] :is(${CARTES}) { background: var(--p-fond) !important; }`);
  }
  const texte = hex('ptexte');
  if (texte) {
    set('texte', texte);
    regles.push(`[data-p-texte] :is(${TEXTES}) { color: var(--p-texte) !important; }`);
  }
  const arr = num('parr', 0, 60);
  if (arr !== null && CARTES) {
    set('arr', arr + 'px');
    regles.push(`[data-p-arr] :is(${CARTES}) { border-radius: var(--p-arr) !important; }`);
  }
  const bord = num('pbord', 0, 12);
  if (bord !== null && CARTES) {
    set('bord', bord + 'px');
    set('bordc', hex('pbordc') || 'var(--accent, #9147ff)');
    regles.push(`[data-p-bord] :is(${CARTES}) { border: var(--p-bord) solid var(--p-bordc) !important; }`);
  }
  const ombre = { aucune: 'none', douce: '0 10px 30px rgba(0, 0, 0, .4)', dure: '8px 8px 0 var(--p-bordc, var(--accent, #9147ff))' }[p.get('pombre')];
  if (ombre && CARTES) {
    if (!root.style.getPropertyValue('--p-bordc')) root.style.setProperty('--p-bordc', hex('pbordc') || 'var(--accent, #9147ff)');
    set('ombre', ombre);
    regles.push(`[data-p-ombre] :is(${CARTES}) { box-shadow: var(--p-ombre) !important; }`);
  }
  const ecran = hex('pecran');
  if (ecran && ECRAN) {
    set('ecran', ecran);
    regles.push(`[data-p-ecran] :is(${ECRAN}) { background: var(--p-ecran) !important; }`);
  }
  if (regles.length) {
    const s = document.createElement('style');
    s.textContent = regles.join('\n');
    document.head.appendChild(s);
  }
})();
