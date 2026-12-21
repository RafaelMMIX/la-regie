/* Pssst — page de réglages : construit le lien des bulles et l'aperçu. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'pssst-reglages';
  const DEFAUTS = { theme: 'rflh', pos: 'hasard', accent: '#9147ff', taille: '100', duree: '9', vol: '40', min: '3', max: '8', chut: 'Pssst…' };

  const minutes = (v, d) => { const n = parseFloat(String(v).replace(',', '.')); return Number.isFinite(n) && n > 0 ? String(Math.min(180, Math.max(.25, Math.round(n * 4) / 4))) : d; };

  function lire() {
    const s = {
      messages: $('messages').value.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, 30).map((l) => l.slice(0, 160)),
      chut: $('chut').value.trim().slice(0, 24),
      min: minutes($('min').value, '3'), max: minutes($('max').value, '8'),
      duree: $('duree').value, theme: radio('theme'), pos: radio('pos'),
      accent: $('accent').value.toLowerCase(), vol: $('vol').value, taille: $('taille').value,
    };
    if (Number(s.max) < Number(s.min)) s.max = s.min;
    return s;
  }
  function ecrire(s) {
    if (!s) return;
    if (Array.isArray(s.messages)) $('messages').value = s.messages.join('\n');
    if (typeof s.chut === 'string') $('chut').value = s.chut;
    for (const k of ['min', 'max', 'duree', 'vol', 'taille']) if (s[k] != null) $(k).value = s[k];
    if (/^#[0-9a-f]{6}$/i.test(s.accent || '')) $('accent').value = s.accent;
    for (const k of ['theme', 'pos']) {
      const el = s[k] && document.querySelector(`input[name="${k}"][value="${CSS.escape(s[k])}"]`);
      if (el) el.checked = true;
    }
  }
  function lien(s, extra) {
    const p = new URLSearchParams();
    for (const m of s.messages) p.append('m', m);
    for (const [k, d] of Object.entries(DEFAUTS)) if (s[k] !== d) p.set(k, s[k]);
    if (window.Perso) for (const [k, v] of Perso.params()) p.set(k, v);
    if (extra) for (const [k, v] of Object.entries(extra)) p.set(k, v);
    return new URL('bulle.html', location.href).href + '?' + p.toString();
  }

  let minuteur = null, dernier = '';
  function maj() {
    const s = lire();
    $('duree').nextElementSibling.textContent = s.duree + ' s';
    $('vol').nextElementSibling.textContent = s.vol === '0' ? 'Muet' : s.vol + ' %';
    $('taille').nextElementSibling.textContent = s.taille + ' %';
    const fmt = (m) => (m < 1 ? Math.round(m * 60) + ' s' : String(m).replace('.', ',') + ' min');
    $('resume-temps').textContent = s.messages.length
      ? `Une bulle toutes les ${fmt(+s.min)} à ${fmt(+s.max)}, soit environ ${Math.round(60 / ((+s.min + +s.max) / 2))} par heure.`
      : '';
    const url = lien(s);
    $('url').value = url; $('open').href = url;
    $('warn').hidden = s.messages.length > 0;
    try { localStorage.setItem(STORE, JSON.stringify(s)); } catch (e) { /* rien */ }
    const src = lien(s, { demo: '1', apercu: '1', vol: '0' });
    clearTimeout(minuteur);
    minuteur = setTimeout(() => { if (src !== dernier) { dernier = src; $('preview').src = src; } }, 350);
  }

  try { ecrire(JSON.parse(localStorage.getItem(STORE) || 'null')); } catch (e) { /* rien */ }
  document.querySelectorAll('input, textarea').forEach((el) => {
    if (el.readOnly) return;
    el.addEventListener('input', maj); el.addEventListener('change', maj);
  });

  // « Faire surgir une bulle » : l'aperçu avec le son, puis une bulle tout de suite
  $('tester').addEventListener('click', () => {
    const s = lire();
    const src = lien(s, { apercu: '1', min: '180', max: '180' });
    const envoyer = () => $('preview').contentWindow.postMessage({ pssst: 1 }, '*');
    if (dernier !== src) { dernier = src; $('preview').addEventListener('load', () => setTimeout(envoyer, 150), { once: true }); $('preview').src = src; }
    else envoyer();
  });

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
  if (window.Perso) Perso.monter($('perso'), { cle: 'pssst', accent: () => $('accent').value, changer: () => maj() });
  maj();
})();
