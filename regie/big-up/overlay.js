/* Big Up — affiche tes partenaires sur ton stream : carte qui tourne, bandeau qui défile,
   apparition de temps en temps, ou seulement quand le chat tape une commande.
   Aucun compte : tout est lu dans le lien. Le chat Twitch est lu en simple spectateur. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const num = (k, d, min, max) => { const v = Number(q.get(k)); return q.has(k) && q.get(k) !== '' && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
  const pick = (k, list, d) => (list.includes(q.get(k)) ? q.get(k) : d);
  const txt = (v, max) => String(v == null ? '' : v).trim().slice(0, max);

  /* Les partenaires : d = [{ n: nom, l: logo, t: phrase, c: code promo, u: lien }] */
  function lirePartenaires() {
    let brut = [];
    try { brut = JSON.parse(q.get('d') || '[]'); } catch (e) { brut = []; }
    if (!Array.isArray(brut)) return [];
    return brut.slice(0, 20).map((p) => ({
      n: txt(p && p.n, 40), l: txt(p && p.l, 400), t: txt(p && p.t, 90), c: txt(p && p.c, 30), u: txt(p && p.u, 80),
    })).filter((p) => p.n);
  }

  const COINS = ['hg', 'hd', 'bg', 'bd'];
  const cfg = {
    partenaires: lirePartenaires(),
    mode: pick('mode', ['carte', 'bandeau', 'surgit', 'commande'], 'carte'),
    theme: pick('theme', ['rflh', 'bulles', 'neon', 'retro', 'minimal'], 'rflh'),
    pos: pick('pos', COINS, 'bd'),
    bande: pick('bande', ['bas', 'haut'], 'bas'),
    titre: q.has('titre') ? txt(q.get('titre'), 30) : 'Partenaire',
    duree: num('duree', 10, 3, 60),          // secondes par partenaire
    min: num('min', 5, .25, 120),            // surgit : minutes entre deux apparitions (au moins)
    max: num('max', 10, .25, 180),           // … et au plus
    vitesse: num('vitesse', 90, 30, 300),    // bandeau : pixels par seconde
    accent: /^#[0-9a-f]{6}$/i.test(q.get('accent') || '') ? q.get('accent') : '#9147ff',
    taille: num('taille', 100, 50, 160),
    vol: num('vol', 30, 0, 100),
    ch: (q.get('ch') || '').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 25),
    cmd: (q.get('cmd') || '!partenaires').trim().toLowerCase().slice(0, 30),
    demo: q.get('demo') === '1',
    apercu: q.get('apercu') === '1',
  };
  if (cfg.max < cfg.min) cfg.max = cfg.min;
  if (!cfg.partenaires.length && cfg.demo) {
    cfg.partenaires = [
      { n: 'Pixel Shop', l: '', t: 'Les meilleurs jeux au meilleur prix', c: 'PIXEL10', u: 'pixelshop.fr' },
      { n: 'Le Repaire', l: '', t: 'Le serveur Discord des gamers FR', c: '', u: 'discord.gg/repaire' },
      { n: 'Luna_Gaming', l: '', t: 'Viens voir ses lives Minecraft', c: '', u: 'twitch.tv/luna_gaming' },
    ];
  }

  const root = document.documentElement;
  root.dataset.theme = cfg.theme;
  root.dataset.mode = cfg.mode;
  root.style.setProperty('--accent', cfg.accent);
  root.style.setProperty('--k', (cfg.taille / 100).toFixed(2));
  root.style.setProperty('--duree', cfg.duree + 's');
  const scene = document.getElementById('scene');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const joli = (u) => u.replace(/^https?:\/\//i, '').replace(/^www\./i, '').replace(/\/$/, '');
  const imageOk = (u) => /^https:\/\/[^\s"'<>]+$/i.test(u);

  /* Logo : l'image donnée, sinon la photo Twitch si le lien est une chaîne, sinon l'initiale */
  const COULEURS = ['#9147ff', '#ff5fa2', '#2ecc71', '#3da5ff', '#ff8a3d', '#e5484d', '#14b8a6'];
  function couleur(nom) { let h = 0; for (const c of nom) h = (h * 31 + c.codePointAt(0)) >>> 0; return COULEURS[h % COULEURS.length]; }
  const photos = {};
  function chaineTwitch(u) { const m = /(?:^|\/\/|\.)twitch\.tv\/([a-z0-9_]{3,25})\b/i.exec(u); return m ? m[1].toLowerCase() : ''; }
  function chercherPhotos() {
    for (const p of cfg.partenaires) {
      const login = !p.l && chaineTwitch(p.u);
      if (!login || photos[login] !== undefined) continue;
      photos[login] = '';
      fetch('https://decapi.me/twitch/avatar/' + login).then((r) => (r.ok ? r.text() : '')).then((t) => {
        t = t.trim();
        if (!imageOk(t)) return;
        photos[login] = t;
        document.querySelectorAll(`[data-login="${login}"]`).forEach((el) => { el.innerHTML = `<img src="${esc(t)}" alt="">`; el.classList.add('img'); });
      }).catch(() => {});
    }
  }
  function logo(p) {
    const login = !p.l && chaineTwitch(p.u);
    const src = p.l && imageOk(p.l) ? p.l : (login && photos[login]) || '';
    if (src) return `<span class="logo img"><img src="${esc(src)}" alt="" onerror="this.parentNode.classList.remove('img');this.parentNode.textContent='${esc(p.n.charAt(0).toUpperCase())}'"></span>`;
    return `<span class="logo" ${login ? `data-login="${login}"` : ''} style="--c:${couleur(p.n)}">${esc((p.n.replace(/^[^\p{L}\p{N}]+/u, '').charAt(0) || '?').toUpperCase())}</span>`;
  }

  function carteHTML(p) {
    const puces = [];
    if (p.c) puces.push(`<span class="puce code"><small>Code</small> ${esc(p.c)}</span>`);
    if (p.u) puces.push(`<span class="puce lien">${esc(joli(p.u))}</span>`);
    return `${cfg.titre ? `<span class="etiquette">${esc(cfg.titre)}</span>` : ''}${logo(p)}
      <span class="infos"><span class="nom">${esc(p.n)}</span>${p.t ? `<span class="phrase">${esc(p.t)}</span>` : ''}${puces.length ? `<span class="puces">${puces.join('')}</span>` : ''}</span>
      <i class="temps"></i>`;
  }

  /* Petit son synthétisé (pas de fichier, pas de droits d'auteur) */
  let audio = null;
  function ding() {
    if (!cfg.vol) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const v = cfg.vol / 100, t0 = audio.currentTime + .02;
      [660, 990].forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = t0 + i * .09;
        o.type = cfg.theme === 'retro' ? 'square' : 'triangle';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(.25 * v, t + .01);
        g.gain.exponentialRampToValueAtTime(.0001, t + .28);
        o.connect(g).connect(audio.destination);
        o.start(t); o.stop(t + .3);
      });
    } catch (e) { /* pas de son */ }
  }

  /* Ordre au hasard, sans répéter avant d'avoir tout montré (sauf la carte tournante, dans l'ordre) */
  let sac = [], dernier = -1;
  function auHasard() {
    if (!sac.length) {
      sac = cfg.partenaires.map((_, i) => i).sort(() => Math.random() - .5);
      if (sac.length > 1 && sac[0] === dernier) sac.push(sac.shift());
    }
    dernier = sac.shift();
    return cfg.partenaires[dernier];
  }

  /* ---------- Une carte dans un coin ---------- */
  const emplacement = document.createElement('div');
  emplacement.className = 'emplacement c-' + cfg.pos;
  scene.appendChild(emplacement);
  let sortie = null;
  function montrerCarte(p, { son = false, partir = 0 } = {}) {
    clearTimeout(sortie);
    const ancienne = emplacement.querySelector('.carte:not(.sort)');
    if (ancienne) { ancienne.classList.add('sort'); setTimeout(() => ancienne.remove(), 450); }
    const c = document.createElement('div');
    c.className = 'carte';
    c.innerHTML = carteHTML(p);
    emplacement.appendChild(c);
    if (son) ding();
    if (partir) sortie = setTimeout(() => { c.classList.add('sort'); setTimeout(() => c.remove(), 450); }, partir * 1000);
  }

  /* ---------- Mode carte tournante ---------- */
  let tourneur = null, indexCarte = 0;
  function tourner() {
    clearInterval(tourneur);
    montrerCarte(cfg.partenaires[indexCarte++ % cfg.partenaires.length]);
    if (cfg.partenaires.length > 1) tourneur = setInterval(() => montrerCarte(cfg.partenaires[indexCarte++ % cfg.partenaires.length]), cfg.duree * 1000);
  }

  /* ---------- Mode bandeau défilant ---------- */
  function bandeau() {
    const b = document.createElement('div');
    b.className = 'bandeau b-' + cfg.bande;
    const items = cfg.partenaires.map((p) => `<span class="item">${logo(p)}<b class="nom">${esc(p.n)}</b>${p.t ? `<span class="phrase">${esc(p.t)}</span>` : ''}${p.c ? `<span class="puce code"><small>Code</small> ${esc(p.c)}</span>` : ''}${p.u ? `<span class="puce lien">${esc(joli(p.u))}</span>` : ''}</span><i class="sep">✦</i>`).join('');
    b.innerHTML = `${cfg.titre ? `<span class="etiquette">${esc(cfg.titre)}</span>` : ''}<div class="fenetre"><div class="piste"><div class="lot">${items}</div><div class="lot" aria-hidden="true">${items}</div></div></div>`;
    scene.appendChild(b);
    // Vitesse constante quelle que soit la longueur : on mesure un lot
    const ajuster = () => {
      const lot = b.querySelector('.lot');
      const largeur = lot.getBoundingClientRect().width / (cfg.taille / 100);
      b.style.setProperty('--defile', Math.max(6, largeur / cfg.vitesse).toFixed(1) + 's');
    };
    requestAnimationFrame(ajuster);
    if (document.fonts) document.fonts.ready.then(ajuster);
    window.addEventListener('resize', ajuster);
  }

  /* ---------- Mode surgit de temps en temps ---------- */
  function surgir(premiere) {
    let attente;
    if (cfg.demo) attente = (premiere ? (cfg.apercu ? .4 : 1.2) : cfg.duree + 1.5) * 1000;
    else {
      const minutes = cfg.min + Math.random() * (cfg.max - cfg.min);
      attente = (premiere ? Math.max(20, minutes * 60 / 2) : minutes * 60) * 1000;
    }
    setTimeout(() => { if (!enTournee) montrerCarte(auHasard(), { son: true, partir: cfg.duree }); surgir(false); }, attente);
  }

  /* ---------- Tournée : tous les partenaires à la suite (commande du chat ou bouton de test) ---------- */
  let enTournee = false, derniereTournee = 0;
  function tournee() {
    if (enTournee || !cfg.partenaires.length) return;
    enTournee = true; derniereTournee = Date.now();
    clearInterval(tourneur);
    root.classList.add('tournee');
    const pas = Math.min(cfg.duree, 7);
    root.style.setProperty('--duree', pas + 's');
    cfg.partenaires.forEach((p, i) => setTimeout(() => montrerCarte(p, { son: i === 0, partir: i === cfg.partenaires.length - 1 ? pas : 0 }), i * pas * 1000));
    setTimeout(() => {
      enTournee = false;
      root.classList.remove('tournee');
      root.style.setProperty('--duree', cfg.duree + 's');
      if (cfg.mode === 'carte') { indexCarte = 0; setTimeout(tourner, 500); }
    }, cfg.partenaires.length * pas * 1000 + 500);
  }

  /* ---------- Commande dans le chat Twitch (lecture seule, sans compte) ---------- */
  let retry = 1000;
  function ecouterChat() {
    const ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443');
    ws.onopen = () => {
      ws.send('PASS SCHMOOPIIE');
      ws.send('NICK justinfan' + Math.floor(10000 + Math.random() * 80000));
      ws.send('JOIN #' + cfg.ch);
    };
    ws.onmessage = (e) => {
      for (const ligne of String(e.data).split('\r\n')) {
        if (ligne.startsWith('PING')) { ws.send('PONG :tmi.twitch.tv'); continue; }
        if (ligne.includes(' 366 ')) retry = 1000;
        const m = / PRIVMSG #[^ ]+ :(.*)$/.exec(ligne);
        if (!m) continue;
        const mot = m[1].trim().toLowerCase().split(/\s+/)[0];
        // 30 secondes de pause entre deux tournées, pour éviter le spam
        if (mot === cfg.cmd && Date.now() - derniereTournee > 30000) tournee();
      }
    };
    ws.onclose = () => { setTimeout(ecouterChat, retry); retry = Math.min(retry * 2, 30000); };
  }

  // Tests depuis la page de réglages
  window.addEventListener('message', (e) => {
    if (!e.data || !e.data.bigup || !cfg.partenaires.length) return;
    if (e.data.bigup === 'tournee') { derniereTournee = 0; enTournee = false; tournee(); }
    else montrerCarte(auHasard(), { son: true, partir: cfg.mode === 'carte' ? 0 : cfg.duree });
  });

  if (!cfg.partenaires.length) { if (!cfg.apercu) document.getElementById('hint').hidden = false; return; }
  chercherPhotos();
  if (cfg.mode === 'carte') tourner();
  else if (cfg.mode === 'bandeau') bandeau();
  else if (cfg.mode === 'surgit') surgir(true);
  else if (cfg.mode === 'commande' && cfg.demo) {
    // Démo : on simule quelqu'un qui tape la commande, puis on recommence
    const boucle = () => { tournee(); setTimeout(boucle, cfg.partenaires.length * Math.min(cfg.duree, 7) * 1000 + 2500); };
    setTimeout(boucle, cfg.apercu ? 400 : 1200);
  }
  if (cfg.ch && !cfg.apercu) ecouterChat();
})();
