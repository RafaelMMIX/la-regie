/* Pancarte — les panneaux de ta page Twitch, dessinés dans ton navigateur.
   Rien n'est envoyé à rflh.fr : les images et le zip sont fabriqués sur ton ordinateur. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'pancarte-reglages';
  const W = 640, H = 200;
  const COULEURS = ['#9147ff', '#ff5fa2', '#3da5ff', '#2ecc71', '#ff8a3d', '#14b8a6', '#e5484d', '#d4a017'];
  const CLASSIQUES = [
    ['👋', 'À propos', true], ['💬', 'Discord', true], ['📜', 'Règles', true], ['📅', 'Planning', true],
    ['🖥️', 'Mon setup', true], ['🌐', 'Mes réseaux', true], ['💸', 'Soutenir', false], ['⭐', 'Abonnement', false],
    ['🎮', 'Mes jeux', false], ['⌨️', 'Commandes', false], ['🤝', 'Partenaires', false], ['❓', 'FAQ', false],
  ];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let classiques = CLASSIQUES.map(([e, t, on]) => ({ e, t, on }));
  let perso = [];

  /* ---------- Les listes ---------- */
  function ligne(p, i, sorte) {
    const coche = sorte === 'c' ? `<input type="checkbox" data-s="c" data-i="${i}" data-k="on" ${p.on ? 'checked' : ''} aria-label="Garder ${esc(p.t)}">` : '<span class="vide"></span>';
    const suppr = sorte === 'p' ? `<button type="button" data-suppr="${i}" title="Supprimer" aria-label="Supprimer">✕</button>` : '<span></span>';
    return `<div class="pan ${sorte === 'c' && !p.on ? 'off' : ''}">${coche}
      <input type="text" class="emo" data-s="${sorte}" data-i="${i}" data-k="e" value="${esc(p.e)}" maxlength="8" aria-label="Emoji">
      <input type="text" data-s="${sorte}" data-i="${i}" data-k="t" value="${esc(p.t)}" maxlength="24" placeholder="Texte du panneau" aria-label="Texte">${suppr}</div>`;
  }
  function listes() {
    $('classiques').innerHTML = classiques.map((p, i) => ligne(p, i, 'c')).join('');
    $('perso-liste').innerHTML = perso.map((p, i) => ligne(p, i, 'p')).join('');
    $('ajouter').disabled = perso.length >= 10;
  }
  document.querySelector('main').addEventListener('input', (e) => {
    const el = e.target;
    if (!el.dataset.s) return;
    const tab = el.dataset.s === 'c' ? classiques : perso, p = tab[+el.dataset.i];
    if (el.dataset.k === 'on') { p.on = el.checked; el.closest('.pan').classList.toggle('off', !el.checked); }
    else p[el.dataset.k] = el.value;
    maj();
  });
  document.querySelector('main').addEventListener('click', (e) => {
    const b = e.target.closest('[data-suppr]');
    if (!b) return;
    perso.splice(+b.dataset.suppr, 1); listes(); maj();
  });
  $('ajouter').addEventListener('click', () => {
    if (perso.length >= 10) return;
    perso.push({ e: '✨', t: '' }); listes(); maj();
    const champs = $('perso-liste').querySelectorAll('input[data-k="t"]');
    champs[champs.length - 1].focus();
  });

  const choisis = () => [...classiques.filter((p) => p.on), ...perso].map((p) => ({ e: p.e.trim(), t: p.t.trim() })).filter((p) => p.t);
  function lire() {
    return { theme: radio('theme'), accent: $('accent').value, varie: $('varie').checked, emoji: $('avec-emoji').checked };
  }

  /* ---------- Un panneau ---------- */
  function dessiner(cv, p, n, s) {
    const T = window.Toile, t = T.theme(s.theme);
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    ctx.clearRect(0, 0, W, H);
    const acc = s.varie ? COULEURS[n % COULEURS.length] : s.accent;
    const u = .62;
    // La carte prend tout le panneau (on garde la place de l'ombre pour rflh et rétro)
    const o = s.theme === 'rflh' || s.theme === 'retro' ? 14 : s.theme === 'neon' ? 12 : 4;
    const x = s.theme === 'neon' ? o : 4, y = x, w = W - o - x, h = H - o - y;
    if (s.theme !== 'rflh' && s.theme !== 'retro') {
      // Sur Twitch, les panneaux sont posés sur un fond uni : on met un fond dans la carte
      ctx.save(); T.arrondi(ctx, x, y, w, h, s.theme === 'neon' ? 22 : 30); ctx.clip();
      T.fond(ctx, W, H, s.theme, acc); ctx.restore();
    }
    T.carte(ctx, x, y, w, h, s.theme, acc, { u: 1.25, rayon: 30, bord: 6, ombre: 10, remplir: s.theme === 'rflh' || s.theme === 'retro' ? undefined : 'rgba(255,255,255,.06)' });
    let tx = x + 40;
    if (s.emoji && p.e) {
      const ts = h * .62, ex = x + (s.theme === 'bulles' || s.theme === 'minimal' ? 34 : 26), ey = y + (h - ts) / 2;
      ctx.save();
      if (s.theme === 'retro') { ctx.fillStyle = acc; ctx.fillRect(ex, ey, ts, ts); ctx.lineWidth = 4; ctx.strokeStyle = t.texte; ctx.strokeRect(ex, ey, ts, ts); }
      else {
        ctx.fillStyle = acc; T.arrondi(ctx, ex, ey, ts, ts, s.theme === 'bulles' ? ts / 2 : 22); ctx.fill();
        if (s.theme === 'rflh') { ctx.lineWidth = 5; ctx.strokeStyle = t.encre; ctx.stroke(); }
        if (s.theme === 'neon') { ctx.shadowColor = acc; ctx.shadowBlur = 18; ctx.fill(); }
      }
      ctx.restore();
      T.emoji(ctx, p.e, ex + ts / 2, ey + ts / 2, ts * .58);
      tx = ex + ts + 30;
    }
    const couleur = s.theme === 'rflh' ? t.texte : s.theme === 'retro' ? t.texte : '#fff';
    T.ecrire(ctx, p.t, tx, y + h / 2 + 2, s.theme, { sorte: 'titre', taille: 70, couleur, max: x + w - tx - 34, base: 'middle', accent: acc });
    // Un petit trait de couleur sous le texte (thèmes sombres)
    if (s.theme === 'minimal' || s.theme === 'bulles') {
      ctx.fillStyle = acc; T.arrondi(ctx, tx, y + h / 2 + 40, 70, 8, 4); ctx.fill();
    }
    void u;
  }

  /* ---------- Aperçu ---------- */
  let attente = null;
  function maj() {
    const s = lire(), liste = choisis();
    $('compte').textContent = liste.length ? `(${liste.length})` : '';
    $('zip').disabled = !liste.length;
    try { localStorage.setItem(STORE, JSON.stringify({ ...s, classiques, perso })); } catch (e) { /* rien */ }
    cancelAnimationFrame(attente);
    attente = requestAnimationFrame(async () => {
      await Toile.polices(s.theme);
      const zone = $('apercus');
      if (!liste.length) { zone.innerHTML = '<p class="rien">Coche ou ajoute au moins un panneau.</p>'; return; }
      while (zone.children.length > liste.length || (zone.firstElementChild && zone.firstElementChild.tagName !== 'CANVAS')) zone.lastElementChild.remove();
      while (zone.children.length < liste.length) {
        const c = document.createElement('canvas'); c.tabIndex = 0; c.setAttribute('role', 'button');
        c.addEventListener('click', () => telechargerUn(+c.dataset.n));
        c.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); telechargerUn(+c.dataset.n); } });
        zone.appendChild(c);
      }
      liste.forEach((p, n) => {
        const c = zone.children[n];
        c.dataset.n = n; c.title = 'Télécharger « ' + p.t + ' »'; c.setAttribute('aria-label', c.title);
        dessiner(c, p, n, s);
      });
    });
  }

  const slug = (t) => t.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'panneau';
  const nomFichier = (p, n) => `panneau-${String(n + 1).padStart(2, '0')}-${slug(p.t)}.png`;
  async function telechargerUn(n) {
    const s = lire(), p = choisis()[n];
    if (!p) return;
    await Toile.polices(s.theme);
    const c = document.createElement('canvas'); dessiner(c, p, n, s);
    Toile.telecharger(c, nomFichier(p, n));
  }

  /* ---------- Un petit zip (sans compression : les PNG le sont déjà) ---------- */
  const TABLE = (() => { const t = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(d) { let c = 0xffffffff; for (let i = 0; i < d.length; i++) c = TABLE[(c ^ d[i]) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; }
  function zip(fichiers) {
    const enc = new TextEncoder(), morceaux = [], central = [];
    let pos = 0;
    const d = new Date(), heure = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), jour = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    for (const f of fichiers) {
      const nom = enc.encode(f.nom), crc = crc32(f.data), taille = f.data.length;
      const l = new DataView(new ArrayBuffer(30));
      l.setUint32(0, 0x04034b50, true); l.setUint16(4, 20, true); l.setUint16(6, 0x0800, true); l.setUint16(8, 0, true);
      l.setUint16(10, heure, true); l.setUint16(12, jour, true); l.setUint32(14, crc, true); l.setUint32(18, taille, true); l.setUint32(22, taille, true);
      l.setUint16(26, nom.length, true); l.setUint16(28, 0, true);
      morceaux.push(new Uint8Array(l.buffer), nom, f.data);
      const c = new DataView(new ArrayBuffer(46));
      c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(8, 0x0800, true); c.setUint16(10, 0, true);
      c.setUint16(12, heure, true); c.setUint16(14, jour, true); c.setUint32(16, crc, true); c.setUint32(20, taille, true); c.setUint32(24, taille, true);
      c.setUint16(28, nom.length, true); c.setUint32(42, pos, true);
      central.push(new Uint8Array(c.buffer), nom);
      pos += 30 + nom.length + taille;
    }
    const tailleCentral = central.reduce((a, b) => a + b.length, 0);
    const fin = new DataView(new ArrayBuffer(22));
    fin.setUint32(0, 0x06054b50, true); fin.setUint16(8, fichiers.length, true); fin.setUint16(10, fichiers.length, true);
    fin.setUint32(12, tailleCentral, true); fin.setUint32(16, pos, true);
    return new Blob([...morceaux, ...central, new Uint8Array(fin.buffer)], { type: 'application/zip' });
  }
  $('zip').addEventListener('click', async () => {
    const s = lire(), liste = choisis();
    if (!liste.length) return;
    const b = $('zip'); b.disabled = true; b.textContent = 'Préparation…';
    await Toile.polices(s.theme);
    const fichiers = [];
    for (let n = 0; n < liste.length; n++) {
      const c = document.createElement('canvas'); dessiner(c, liste[n], n, s);
      const blob = await new Promise((ok) => c.toBlob(ok, 'image/png'));
      fichiers.push({ nom: nomFichier(liste[n], n), data: new Uint8Array(await blob.arrayBuffer()) });
    }
    const a = document.createElement('a');
    a.href = URL.createObjectURL(zip(fichiers)); a.download = 'panneaux-twitch.zip';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    b.disabled = false; b.textContent = '⬇ Tout télécharger (.zip)';
  });
  window.PancarteZip = zip;   // pour les tests

  /* ---------- Réglages gardés d'une visite à l'autre ---------- */
  try {
    const sv = JSON.parse(localStorage.getItem(STORE) || 'null');
    if (sv) {
      if (Array.isArray(sv.classiques) && sv.classiques.length === CLASSIQUES.length) classiques = sv.classiques.map((p) => ({ e: String(p.e || ''), t: String(p.t || ''), on: !!p.on }));
      if (Array.isArray(sv.perso)) perso = sv.perso.slice(0, 10).map((p) => ({ e: String(p.e || ''), t: String(p.t || '') }));
      if (/^#[0-9a-f]{6}$/i.test(sv.accent || '')) $('accent').value = sv.accent;
      if (typeof sv.varie === 'boolean') $('varie').checked = sv.varie;
      if (typeof sv.emoji === 'boolean') $('avec-emoji').checked = sv.emoji;
      const el = sv.theme && document.querySelector(`input[name="theme"][value="${CSS.escape(sv.theme)}"]`); if (el) el.checked = true;
    }
  } catch (e) { /* rien */ }
  listes();
  document.querySelectorAll('input[name=theme], #accent, #varie, #avec-emoji').forEach((el) => { el.addEventListener('input', maj); el.addEventListener('change', maj); });
  maj();
})();
