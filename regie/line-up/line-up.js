/* Line-up — l'image du planning de la semaine et le message Discord qui va avec.
   Tout est dessiné dans ton navigateur : rien n'est envoyé à rflh.fr. */
(function () {
  'use strict';
  const $ = (id) => document.getElementById(id);
  const radio = (name) => document.querySelector(`input[name="${name}"]:checked`).value;
  const STORE = 'lineup-reglages';
  const JOURS = ['Lundi', 'Mardi', 'Mercredi', 'Jeudi', 'Vendredi', 'Samedi', 'Dimanche'];
  const MOIS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
  const FORMATS = { carre: [1080, 1080], large: [1600, 900], story: [1080, 1920] };
  const DEFAUT_JOURS = [
    { on: false, debut: '20:00', fin: '', jeu: '' },
    { on: true, debut: '20:00', fin: '23:00', jeu: 'Minecraft' },
    { on: false, debut: '20:00', fin: '', jeu: '' },
    { on: true, debut: '20:00', fin: '', jeu: 'Rocket League avec vous' },
    { on: true, debut: '21:00', fin: '', jeu: 'Soirée Just Chatting' },
    { on: true, debut: '15:00', fin: '18:00', jeu: 'Fortnite' },
    { on: false, debut: '20:00', fin: '', jeu: '' },
  ];

  const pad = (n) => String(n).padStart(2, '0');
  const iso = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
  function lundiDe(d) { const x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - ((x.getDay() + 6) % 7)); return x; }
  function lireDate(v) { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(v || ''); return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null; }
  const jourN = (lundi, i) => { const d = new Date(lundi); d.setDate(d.getDate() + i); return d; };
  const heureFr = (h) => (h ? h.replace(':', 'h') : '');

  let jours = DEFAUT_JOURS.map((j) => ({ ...j }));
  let logo = null, logoData = '';

  /* ---------- Les 7 jours ---------- */
  function dessinerJours() {
    const lundi = lundiDe(lireDate($('semaine').value) || new Date());
    $('jours').innerHTML = jours.map((j, i) => {
      const d = jourN(lundi, i);
      return `<div class="jour ${j.on ? '' : 'off'}">
        <label class="nomj"><input type="checkbox" data-i="${i}" data-k="on" ${j.on ? 'checked' : ''}><span>${JOURS[i]}<small>${d.getDate()} ${MOIS[d.getMonth()]}</small></span></label>
        <div class="heures"><input type="time" data-i="${i}" data-k="debut" value="${j.debut}" aria-label="Début ${JOURS[i]}"><span>→</span><input type="time" data-i="${i}" data-k="fin" value="${j.fin}" aria-label="Fin ${JOURS[i]} (option)"></div>
        <input class="jeu" type="text" data-i="${i}" data-k="jeu" value="${String(j.jeu).replace(/"/g, '&quot;')}" maxlength="40" placeholder="Jeu ou thème du live" aria-label="Jeu ${JOURS[i]}">
      </div>`;
    }).join('');
  }
  $('jours').addEventListener('input', (e) => {
    const el = e.target, i = +el.dataset.i, k = el.dataset.k;
    if (k == null) return;
    jours[i][k] = k === 'on' ? el.checked : el.value;
    if (k === 'on') el.closest('.jour').classList.toggle('off', !el.checked);
    maj();
  });

  function lire() {
    const lundi = lundiDe(lireDate($('semaine').value) || new Date());
    return {
      lundi, semaine: iso(lundi),
      pseudo: $('pseudo').value.trim().replace(/^.*twitch\.tv\//i, '').replace(/^@/, '').slice(0, 40),
      titre: $('titre').value.trim().slice(0, 40) || 'Mes lives de la semaine',
      off: $('off').checked, ts: $('ts').checked,
      theme: radio('theme'), format: radio('format'), accent: $('accent').value,
      jours: jours.map((j) => ({ ...j, jeu: j.jeu.trim() })),
    };
  }
  function texteSemaine(lundi) {
    const dim = jourN(lundi, 6);
    return lundi.getMonth() === dim.getMonth()
      ? `du lundi ${lundi.getDate()} au dimanche ${dim.getDate()} ${MOIS[dim.getMonth()]}`
      : `du lundi ${lundi.getDate()} ${MOIS[lundi.getMonth()]} au dimanche ${dim.getDate()} ${MOIS[dim.getMonth()]}`;
  }

  /* ---------- L'image ---------- */
  function dessiner(s) {
    const T = window.Toile, t = T.theme(s.theme);
    const [W, H] = FORMATS[s.format];
    const cv = $('toile');
    cv.width = W; cv.height = H;
    const ctx = cv.getContext('2d');
    const u = Math.min(W, H) / 1080;
    const p = (s.format === 'story' ? 80 : 64) * u;
    const blanc = s.theme === 'rflh' ? t.texte : '#fff';
    T.fond(ctx, W, H, s.theme, s.accent);

    // En-tête
    const logoT = logo ? 150 * u : 0;
    let y = p + (s.format === 'story' ? 60 * u : 0);
    T.pastille(ctx, 'PLANNING', p, y, s.theme, s.accent, { taille: 26 * u, u });
    y += 60 * u + 74 * u;
    T.ecrire(ctx, s.titre, p, y, s.theme, { sorte: 'titre', taille: (s.format === 'large' ? 70 : 76) * u, couleur: blanc, max: W - 2 * p - logoT - 20 * u, accent: s.accent });
    y += 50 * u;
    T.ecrire(ctx, texteSemaine(s.lundi), p, y, s.theme, { sorte: 'corps', taille: 32 * u, couleur: t.doux, max: W - 2 * p - logoT });
    if (logo) {
      const r = logoT / 2, cx = W - p - r, cy = p + (s.format === 'story' ? 60 * u : 0) + r - 4 * u;
      ctx.save();
      if (s.theme === 'rflh') { ctx.fillStyle = t.encre; ctx.beginPath(); ctx.arc(cx + 7 * u, cy + 7 * u, r, 0, 7); ctx.fill(); }
      ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.closePath(); ctx.save(); ctx.clip();
      const k = Math.max(logoT / logo.width, logoT / logo.height);
      ctx.drawImage(logo, cx - logo.width * k / 2, cy - logo.height * k / 2, logo.width * k, logo.height * k);
      ctx.restore();
      ctx.lineWidth = (s.theme === 'retro' ? 6 : 5) * u;
      ctx.strokeStyle = s.theme === 'rflh' ? t.encre : s.theme === 'retro' ? t.texte : s.accent;
      if (s.theme === 'neon') { ctx.shadowColor = s.accent; ctx.shadowBlur = 18 * u; }
      ctx.stroke();
      ctx.restore();
    }

    // Les jours
    const liste = s.jours.map((j, i) => ({ ...j, i })).filter((j) => j.on || s.off);
    const pied = 70 * u;
    const haut = y + 44 * u, bas = H - p - pied;
    const ecart = (s.format === 'story' ? 22 : 16) * u;
    if (!liste.length) {
      T.ecrire(ctx, 'Pas de live cette semaine 💤', W / 2, (haut + bas) / 2, s.theme, { sorte: 'fort', taille: 44 * u, couleur: blanc, align: 'center', max: W - 2 * p });
    }
    // Format large : 2 colonnes, sinon les lignes seraient trop fines
    const cols = s.format === 'large' && liste.length > 3 ? 2 : 1;
    const parCol = Math.ceil(liste.length / cols);
    const largeurLigne = (W - 2 * p - 10 * u - (cols - 1) * 30 * u) / cols;
    const rowH = liste.length ? Math.min((s.format === 'story' ? 190 : 150) * u, (bas - haut - ecart * (parCol - 1)) / parCol) : 0;
    const total = parCol * rowH + Math.max(0, parCol - 1) * ecart;
    const y0 = haut + Math.max(0, (bas - haut - total) / 2);
    liste.forEach((j, n) => {
      const col = Math.floor(n / parCol), ry = y0 + (n % parCol) * (rowH + ecart);
      const x0 = p + col * (largeurLigne + 30 * u);
      const d = jourN(s.lundi, j.i);
      ctx.save();
      if (!j.on) ctx.globalAlpha = .5;
      T.carte(ctx, x0, ry, largeurLigne, rowH, s.theme, s.accent, { u, rayon: Math.min(26 * u, rowH * .3), bord: 5, ombre: 8 });
      // Pavé du jour
      const m = rowH * .13, tw = rowH * 1.12, th = rowH - 2 * m, tx = x0 + m + (s.theme === 'bulles' || s.theme === 'minimal' ? 10 * u : 0), ty = ry + m;
      ctx.save();
      if (s.theme === 'retro') { ctx.fillStyle = j.on ? t.texte : 'transparent'; ctx.fillRect(tx, ty, tw, th); ctx.strokeStyle = t.texte; ctx.lineWidth = 3 * u; ctx.strokeRect(tx, ty, tw, th); }
      else {
        ctx.fillStyle = j.on ? s.accent : (s.theme === 'rflh' ? '#e9dcc6' : 'rgba(255,255,255,.08)');
        T.arrondi(ctx, tx, ty, tw, th, s.theme === 'bulles' ? th / 2.4 : 16 * u); ctx.fill();
        if (s.theme === 'rflh') { ctx.lineWidth = 4 * u; ctx.strokeStyle = t.encre; ctx.stroke(); }
        if (s.theme === 'neon' && j.on) { ctx.shadowColor = s.accent; ctx.shadowBlur = 16 * u; ctx.fill(); }
      }
      ctx.restore();
      const cJour = s.theme === 'retro' ? (j.on ? t.carte : t.texte) : (j.on ? '#fff' : (s.theme === 'rflh' ? t.texte : '#fff'));
      T.ecrire(ctx, JOURS[j.i].slice(0, 3).toUpperCase(), tx + tw / 2, ty + th * .42, s.theme, { sorte: 'fort', taille: th * .31, couleur: cJour, align: 'center', max: tw * .88 });
      T.ecrire(ctx, String(d.getDate()), tx + tw / 2, ty + th * .9, s.theme, { sorte: 'titre', taille: th * .46, couleur: cJour, align: 'center', max: tw * .88 });
      // Heure
      const droite = x0 + largeurLigne - m - (s.theme === 'rflh' ? 6 * u : 0);
      let largeurHeure = 0;
      if (j.on) {
        const h = heureFr(j.debut) + (j.fin ? ' → ' + heureFr(j.fin) : '');
        const taille = Math.min(32 * u, rowH * .23);
        ctx.save(); ctx.font = T.police(t, 'fort', taille);
        largeurHeure = ctx.measureText(h).width + taille * 1.4;
        ctx.restore();
        T.pastille(ctx, h, droite, ry + rowH / 2 - (taille * t.echelle + taille * .84) / 2, s.theme, s.accent, { taille, u, align: 'right' });
      }
      // Jeu
      const gx = tx + tw + rowH * .18, gmax = droite - largeurHeure - 20 * u - gx;
      const jeu = j.on ? (j.jeu || 'Live') : 'Pas de live';
      T.ecrire(ctx, jeu, gx, ry + rowH / 2, s.theme, { sorte: 'fort', taille: Math.min(46 * u, rowH * .36), couleur: j.on ? blanc : t.doux, max: gmax, base: 'middle' });
      ctx.restore();
    });

    // Pied
    const fy = H - p - 10 * u;
    if (s.pseudo) T.ecrire(ctx, 'twitch.tv/' + s.pseudo, p, fy, s.theme, { sorte: 'fort', taille: 34 * u, couleur: s.theme === 'retro' ? t.vif : (s.theme === 'rflh' ? t.texte : '#fff'), max: W * .62 });
    T.ecrire(ctx, 'fait avec rflh.fr/regie', W - p, fy, s.theme, { sorte: 'corps', taille: 22 * u, couleur: t.doux, align: 'right', max: W * .3 });
  }

  /* ---------- Le message Discord ---------- */
  function message(s) {
    const lignes = [`📅 **${s.titre}** · ${texteSemaine(s.lundi)}`, ''];
    const maintenant = Date.now();
    let prochain = null;
    s.jours.forEach((j, i) => {
      const d = jourN(s.lundi, i);
      const nom = `**${JOURS[i]} ${d.getDate()}**`;
      if (!j.on) { if (s.off) lignes.push(`💤 ${nom} · pas de live`); return; }
      const [h, m] = (j.debut || '20:00').split(':').map(Number);
      const debut = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h, m);
      let fin = null;
      if (j.fin) { const [h2, m2] = j.fin.split(':').map(Number); fin = new Date(d.getFullYear(), d.getMonth(), d.getDate(), h2, m2); if (fin <= debut) fin.setDate(fin.getDate() + 1); }
      const ts = (x) => `<t:${Math.floor(x.getTime() / 1000)}:t>`;
      const heure = s.ts ? ts(debut) + (fin ? ' → ' + ts(fin) : '') : heureFr(j.debut) + (j.fin ? ' → ' + heureFr(j.fin) : '');
      lignes.push(`🔴 ${nom} · ${heure}${j.jeu ? ' · ' + j.jeu : ''}`);
      if (!prochain && debut.getTime() > maintenant) prochain = debut;
    });
    if (s.ts && prochain) lignes.push('', `⏰ Prochain live <t:${Math.floor(prochain.getTime() / 1000)}:R>`);
    if (s.pseudo) lignes.push('', `👉 https://twitch.tv/${s.pseudo}`);
    return lignes.join('\n');
  }

  /* ---------- Mise à jour ---------- */
  let attente = null;
  function maj() {
    const s = lire();
    $('semaine-texte').textContent = 'Semaine ' + texteSemaine(s.lundi) + '.';
    $('discord').value = message(s);
    try { localStorage.setItem(STORE, JSON.stringify({ ...s, lundi: undefined, logo: logoData.length < 400000 ? logoData : '' })); } catch (e) { /* rien */ }
    cancelAnimationFrame(attente);
    attente = requestAnimationFrame(() => Toile.polices(s.theme).then(() => dessiner(lire())));
  }

  function chargerLogo(src) {
    if (!src) { logo = null; logoData = ''; $('logo-mini').hidden = true; $('logo-suppr').hidden = true; maj(); return; }
    const img = new Image();
    img.onload = () => { logo = img; logoData = src; $('logo-mini').src = src; $('logo-mini').hidden = false; $('logo-suppr').hidden = false; maj(); };
    img.src = src;
  }
  $('logo-fichier').addEventListener('change', (e) => {
    const f = e.target.files && e.target.files[0];
    if (!f || !f.type.startsWith('image/')) return;
    // On réduit l'image à 400 px pour la garder en mémoire facilement
    const r = new FileReader();
    r.onload = () => {
      const img = new Image();
      img.onload = () => {
        const k = Math.min(1, 400 / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        chargerLogo(c.toDataURL('image/png'));
      };
      img.src = r.result;
    };
    r.readAsDataURL(f);
  });
  $('logo-suppr').addEventListener('click', () => { $('logo-fichier').value = ''; chargerLogo(''); });

  // Réglages gardés d'une visite à l'autre (la semaine repart toujours de la semaine en cours)
  let sauve = null;
  try { sauve = JSON.parse(localStorage.getItem(STORE) || 'null'); } catch (e) { /* rien */ }
  const aujourdhui = new Date();
  // Le dimanche soir, on prépare plutôt la semaine suivante
  const base = aujourdhui.getDay() === 0 ? jourN(aujourdhui, 1) : aujourdhui;
  $('semaine').value = iso(lundiDe(base));
  if (sauve) {
    if (typeof sauve.pseudo === 'string') $('pseudo').value = sauve.pseudo;
    if (typeof sauve.titre === 'string') $('titre').value = sauve.titre;
    if (typeof sauve.off === 'boolean') $('off').checked = sauve.off;
    if (typeof sauve.ts === 'boolean') $('ts').checked = sauve.ts;
    if (/^#[0-9a-f]{6}$/i.test(sauve.accent || '')) $('accent').value = sauve.accent;
    for (const k of ['theme', 'format']) { const el = sauve[k] && document.querySelector(`input[name="${k}"][value="${CSS.escape(sauve[k])}"]`); if (el) el.checked = true; }
    if (Array.isArray(sauve.jours) && sauve.jours.length === 7) jours = sauve.jours.map((j) => ({ on: !!j.on, debut: j.debut || '20:00', fin: j.fin || '', jeu: j.jeu || '' }));
  }
  dessinerJours();
  document.querySelectorAll('main input:not([data-k]):not([type=file])').forEach((el) => {
    if (el.readOnly) return;
    el.addEventListener('input', () => { if (el.id === 'semaine') dessinerJours(); maj(); });
    el.addEventListener('change', maj);
  });

  async function copier(texte, btn, label) {
    try { await navigator.clipboard.writeText(texte); } catch (e) { $('discord').select(); document.execCommand('copy'); }
    btn.textContent = 'Copié !'; btn.classList.add('done');
    setTimeout(() => { btn.textContent = label; btn.classList.remove('done'); }, 1600);
  }
  $('copier').addEventListener('click', () => copier($('discord').value, $('copier'), 'Copier le message'));
  $('telecharger').addEventListener('click', async () => {
    const s = lire();
    await Toile.polices(s.theme); dessiner(s);
    Toile.telecharger($('toile'), `line-up-${s.semaine}.png`);
  });

  if (sauve && sauve.logo) chargerLogo(sauve.logo); else maj();
})();
