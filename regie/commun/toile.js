/* La Régie — dessin des images (Line-up, Pancarte) dans les 5 thèmes, sur un <canvas>.
   Tout se fait dans ton navigateur : aucune image n'est envoyée à rflh.fr. */
window.Toile = (function () {
  'use strict';

  const THEMES = {
    rflh: { fond: '#f5ead9', carte: '#fffaf1', encre: '#3e3428', texte: '#3e3428', doux: 'rgba(62,52,40,.62)',
      titre: ['400', 'Bagel Fat One'], corps: ['600', 'Fredoka'], fort: ['700', 'Fredoka'], echelle: 1 },
    bulles: { fond: ['#2d2850', '#12121c'], carte: 'rgba(255,255,255,.075)', texte: '#ffffff', doux: 'rgba(255,255,255,.68)',
      titre: ['900', 'Nunito'], corps: ['800', 'Nunito'], fort: ['900', 'Nunito'], echelle: 1 },
    neon: { fond: '#07030f', carte: 'rgba(12,6,28,.92)', texte: '#ffffff', doux: 'rgba(255,255,255,.7)',
      titre: ['700', 'Rajdhani'], corps: ['600', 'Rajdhani'], fort: ['700', 'Rajdhani'], echelle: 1.12 },
    retro: { fond: '#081008', carte: '#0d170d', texte: '#a6ffa6', doux: '#6fcf6f', vif: '#ffd23f',
      titre: ['400', 'Press Start 2P'], corps: ['400', 'Press Start 2P'], fort: ['400', 'Press Start 2P'], echelle: .6 },
    minimal: { fond: ['#1d2029', '#0f1116'], carte: 'rgba(255,255,255,.065)', texte: '#ffffff', doux: 'rgba(255,255,255,.62)',
      titre: ['800', 'Inter'], corps: ['600', 'Inter'], fort: ['800', 'Inter'], echelle: .94 },
  };

  const theme = (nom) => THEMES[nom] || THEMES.rflh;
  // « titre », « corps » ou « fort », à une taille donnée (en px)
  function police(t, sorte, taille) {
    const [poids, famille] = t[sorte];
    return `${poids} ${Math.round(taille * t.echelle)}px '${famille}', system-ui, sans-serif`;
  }
  async function polices(nom) {
    const t = theme(nom);
    if (!document.fonts) return;
    await Promise.all(['titre', 'corps', 'fort'].map((k) => document.fonts.load(police(t, k, 40), 'Aé1').catch(() => {})));
  }

  function arrondi(ctx, x, y, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  /* ---------- Le fond de l'image ---------- */
  function fond(ctx, w, h, nom, accent) {
    const t = theme(nom);
    ctx.save();
    if (Array.isArray(t.fond)) {
      const g = ctx.createRadialGradient(w / 2, -h * .1, 0, w / 2, -h * .1, Math.max(w, h) * 1.1);
      g.addColorStop(0, t.fond[0]); g.addColorStop(.72, t.fond[1]); g.addColorStop(1, t.fond[1]);
      ctx.fillStyle = g;
    } else ctx.fillStyle = t.fond;
    ctx.fillRect(0, 0, w, h);
    const u = Math.min(w, h) / 1080;
    if (nom === 'rflh') {
      ctx.fillStyle = 'rgba(62,52,40,.11)';
      const pas = 30 * u;
      for (let y = pas / 2; y < h; y += pas) for (let x = pas / 2; x < w; x += pas) { ctx.beginPath(); ctx.arc(x, y, 2.2 * u, 0, 7); ctx.fill(); }
    } else if (nom === 'neon') {
      ctx.strokeStyle = accent; ctx.globalAlpha = .13; ctx.lineWidth = 1.5 * u;
      const pas = 60 * u;
      for (let x = 0; x < w; x += pas) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
      for (let y = 0; y < h; y += pas) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
      ctx.globalAlpha = .35;
      const g = ctx.createRadialGradient(w * .85, h * .1, 0, w * .85, h * .1, w * .6);
      g.addColorStop(0, accent); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    } else if (nom === 'retro') {
      ctx.fillStyle = 'rgba(166,255,166,.05)';
      for (let y = 0; y < h; y += 6 * u) ctx.fillRect(0, y, w, 2 * u);
    } else if (nom === 'bulles' || nom === 'minimal') {
      ctx.globalAlpha = nom === 'bulles' ? .28 : .18;
      const g = ctx.createRadialGradient(w * .1, h * .95, 0, w * .1, h * .95, w * .7);
      g.addColorStop(0, accent); g.addColorStop(1, 'transparent');
      ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
    }
    ctx.restore();
  }

  /* ---------- Une carte (bloc) dans le style du thème ---------- */
  function carte(ctx, x, y, w, h, nom, accent, opts = {}) {
    const t = theme(nom);
    const u = opts.u || 1;
    const r = opts.rayon != null ? opts.rayon : 26 * u;
    ctx.save();
    if (nom === 'rflh') {
      const b = (opts.bord || 6) * u, o = (opts.ombre != null ? opts.ombre : 10) * u;
      ctx.fillStyle = t.encre; arrondi(ctx, x + o, y + o, w, h, r); ctx.fill();
      ctx.fillStyle = opts.remplir || t.carte; arrondi(ctx, x, y, w, h, r); ctx.fill();
      ctx.lineWidth = b; ctx.strokeStyle = t.encre; arrondi(ctx, x + b / 2, y + b / 2, w - b, h - b, r - b / 2); ctx.stroke();
    } else if (nom === 'bulles') {
      ctx.fillStyle = opts.remplir || t.carte;
      const rr = r * 1.4;
      ctx.beginPath();
      ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr);
      ctx.arcTo(x, y + h, x, y, r * .35); ctx.arcTo(x, y, x + w, y, rr); ctx.closePath(); ctx.fill();
      ctx.save(); ctx.clip();
      ctx.fillStyle = accent; ctx.fillRect(x, y, 9 * u, h);
      ctx.restore();
    } else if (nom === 'neon') {
      ctx.fillStyle = opts.remplir || t.carte; arrondi(ctx, x, y, w, h, r * .8); ctx.fill();
      ctx.shadowColor = accent; ctx.shadowBlur = 22 * u;
      ctx.lineWidth = 4 * u; ctx.strokeStyle = accent; arrondi(ctx, x, y, w, h, r * .8); ctx.stroke();
      ctx.shadowBlur = 0;
    } else if (nom === 'retro') {
      const o = 9 * u, b = 5 * u;
      ctx.fillStyle = '#000'; ctx.fillRect(x + o, y + o, w, h);
      ctx.fillStyle = opts.remplir || t.carte; ctx.fillRect(x, y, w, h);
      ctx.lineWidth = b; ctx.strokeStyle = t.texte; ctx.strokeRect(x + b / 2, y + b / 2, w - b, h - b);
    } else {
      ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 30 * u; ctx.shadowOffsetY = 12 * u;
      ctx.fillStyle = opts.remplir || 'rgba(32,35,44,.95)'; arrondi(ctx, x, y, w, h, r * .9); ctx.fill();
      ctx.shadowColor = 'transparent';
      ctx.save(); arrondi(ctx, x, y, w, h, r * .9); ctx.clip();
      ctx.fillStyle = accent; ctx.fillRect(x, y, 9 * u, h);
      ctx.restore();
    }
    ctx.restore();
  }

  /* ---------- Une pastille (étiquette, heure, code…) ---------- */
  function pastille(ctx, texte, x, y, nom, accent, { taille = 24, u = 1, align = 'left', fondCouleur, couleur } = {}) {
    const t = theme(nom);
    ctx.save();
    ctx.font = police(t, 'fort', taille);
    const pw = taille * .7, ph = taille * .42;
    const lw = ctx.measureText(texte).width, w = lw + pw * 2, h = taille * t.echelle + ph * 2;
    if (align === 'right') x -= w; else if (align === 'center') x -= w / 2;
    const fondC = fondCouleur || (nom === 'retro' ? t.carte : accent);
    if (nom === 'rflh') {
      ctx.fillStyle = t.encre; arrondi(ctx, x + 4 * u, y + 4 * u, w, h, 12 * u); ctx.fill();
      ctx.fillStyle = fondC; arrondi(ctx, x, y, w, h, 12 * u); ctx.fill();
      ctx.lineWidth = 3.5 * u; ctx.strokeStyle = t.encre; arrondi(ctx, x, y, w, h, 12 * u); ctx.stroke();
    } else if (nom === 'retro') {
      ctx.fillStyle = fondC; ctx.fillRect(x, y, w, h);
      ctx.lineWidth = 3.5 * u; ctx.strokeStyle = couleur || t.vif; ctx.strokeRect(x, y, w, h);
    } else if (nom === 'neon') {
      ctx.fillStyle = '#0b0620'; arrondi(ctx, x, y, w, h, h / 2); ctx.fill();
      ctx.shadowColor = accent; ctx.shadowBlur = 14 * u; ctx.lineWidth = 3 * u; ctx.strokeStyle = accent;
      arrondi(ctx, x, y, w, h, h / 2); ctx.stroke(); ctx.shadowBlur = 0;
    } else {
      ctx.fillStyle = fondC; arrondi(ctx, x, y, w, h, nom === 'minimal' ? 10 * u : h / 2); ctx.fill();
    }
    ctx.fillStyle = couleur || (nom === 'retro' ? t.vif : '#fff');
    ctx.textBaseline = 'middle'; ctx.textAlign = 'left';
    if (nom === 'neon') { ctx.shadowColor = accent; ctx.shadowBlur = 10 * u; }
    ctx.fillText(texte, x + pw, y + h / 2 + taille * .04);
    ctx.restore();
    return { w, h };
  }

  /* ---------- Du texte qui rétrécit s'il est trop long ---------- */
  function ecrire(ctx, texte, x, y, nom, { sorte = 'corps', taille = 40, couleur, max = Infinity, align = 'left', base = 'alphabetic', lueur, accent } = {}) {
    const t = theme(nom);
    ctx.save();
    let s = taille;
    ctx.font = police(t, sorte, s);
    while (ctx.measureText(texte).width > max && s > taille * .45) { s -= 1; ctx.font = police(t, sorte, s); }
    if (ctx.measureText(texte).width > max) {
      while (texte.length > 1 && ctx.measureText(texte + '…').width > max) texte = texte.slice(0, -1);
      texte += '…';
    }
    ctx.fillStyle = couleur || t.texte;
    ctx.textAlign = align; ctx.textBaseline = base;
    if (lueur || (nom === 'neon' && sorte === 'titre')) { ctx.shadowColor = accent || '#fff'; ctx.shadowBlur = s * .35; }
    ctx.fillText(texte, x, y);
    ctx.restore();
    return s;
  }

  // Un emoji (dessiné avec la police d'emoji de l'ordinateur)
  function emoji(ctx, e, x, y, taille) {
    ctx.save();
    ctx.font = `${Math.round(taille)}px 'Segoe UI Emoji', 'Apple Color Emoji', 'Noto Color Emoji', sans-serif`;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(e, x, y + taille * .06);
    ctx.restore();
  }

  // Télécharger un canvas en PNG
  function telecharger(canvas, nom) {
    return new Promise((ok) => canvas.toBlob((blob) => {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob); a.download = nom;
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
      ok();
    }, 'image/png'));
  }

  return { THEMES, theme, police, polices, arrondi, fond, carte, pastille, ecrire, emoji, telecharger };
})();
