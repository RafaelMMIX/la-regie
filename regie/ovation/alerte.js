/* Ovation — alertes Twitch pour OBS. Réglages lus dans l'URL.
   Sans connexion : subs, resubs, subs offerts, bits et raids (lus dans le chat, comme TalkBox).
   Avec la connexion Twitch (option) : en plus les follows et les points de chaîne (EventSub). */
(function () {
  'use strict';
  const P = window.ChatParser;
  const q = new URLSearchParams(location.search);

  const num = (k, d, min, max) => {
    const v = Number(q.get(k));
    return q.has(k) && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
  };
  const pick = (k, list, d) => (list.includes(q.get(k)) ? q.get(k) : d);
  const flag = (k, d) => (q.has(k) ? q.get(k) === '1' : d);

  const TYPES = ['follow', 'sub', 'gift', 'bits', 'raid', 'points'];   // « sub » couvre aussi les resubs
  const cfg = {
    channel: P.cleanChannel(q.get('ch')),
    theme: pick('theme', ['rflh', 'bulles', 'neon', 'retro', 'minimal'], 'rflh'),
    pos: pick('pos', ['haut', 'centre', 'bas'], 'haut'),
    accent: /^#[0-9a-f]{6}$/i.test(q.get('accent') || '') ? q.get('accent') : '#9147ff',
    taille: num('taille', 100, 50, 160),
    duree: num('duree', 7, 3, 20),
    vol: num('vol', 60, 0, 100),
    son: /^https:\/\/\S+$/i.test(q.get('son') || '') ? q.get('son') : '',
    confettis: flag('conf', true),
    message: flag('msg', true),
    avatars: flag('pdp', true),
    minBits: num('minb', 1, 1, 100000),
    minRaid: num('minr', 1, 1, 100000),
    types: new Set(q.has('t') ? q.get('t').split(',').filter((t) => TYPES.includes(t)) : TYPES),
    demo: q.get('demo') === '1',
    apercu: q.get('apercu') === '1',
    // Connexion Twitch (option)
    tcid: q.get('tcid') || '',
    tt: q.get('tt') || '',
    uid: q.get('uid') || '',
  };

  const root = document.documentElement;
  root.dataset.theme = cfg.theme;
  root.dataset.pos = cfg.pos;
  root.style.setProperty('--accent', cfg.accent);
  root.style.setProperty('--k', (cfg.taille / 100).toFixed(2));
  const scene = document.getElementById('scene');

  /* ---------- Textes ---------- */
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plural = (n, un, plusieurs) => n + ' ' + (n > 1 ? plusieurs : un);
  const TIER = { Prime: 'Prime', 1000: 'Tier 1', 2000: 'Tier 2', 3000: 'Tier 3' };
  const ICONE = { follow: '💜', sub: '⭐', resub: '⭐', gift: '🎁', bits: '💎', raid: '🚀', points: '✨' };

  function contenu(ev) {
    switch (ev.type) {
      case 'follow': return { titre: 'Nouveau follow !', detail: 'Bienvenue dans la team' };
      case 'sub': return { titre: 'Nouvel abonné !', detail: ev.tier === 'Prime' ? 'avec <b>Prime</b>' : 'en <b>' + esc(ev.tier || 'Tier 1') + '</b>' };
      case 'resub': return { titre: 'Réabonnement !', detail: '<b>' + plural(ev.mois || 1, 'mois', 'mois') + '</b> de soutien' };
      case 'gift': return ev.nombre > 1
        ? { titre: 'Subs offerts !', detail: 'offre <b>' + plural(ev.nombre, 'sub', 'subs') + '</b> à la commu' }
        : { titre: 'Sub offert !', detail: 'offre un sub à <b>' + esc(ev.pour || 'quelqu\'un') + '</b>' };
      case 'bits': return { titre: 'Merci pour les bits !', detail: '<b>' + plural(ev.montant, 'bit', 'bits') + '</b>' };
      case 'raid': return { titre: 'RAID !', detail: 'débarque avec <b>' + plural(ev.viewers, 'viewer', 'viewers') + '</b>' };
      case 'points': return { titre: 'Points de chaîne', detail: 'utilise <b>' + esc(ev.recompense || 'une récompense') + '</b>' };
    }
    return { titre: '', detail: '' };
  }
  const gros = (ev) => (ev.type === 'raid') || (ev.type === 'gift' && ev.nombre >= 5) || (ev.type === 'bits' && ev.montant >= 1000);

  /* ---------- Photos de profil (decapi, avec repli sur l'initiale) ---------- */
  const cachePdp = new Map();
  function pdp(login) {
    if (!cfg.avatars || cfg.demo || !login || login === 'ananonymousgifter') return Promise.resolve('');
    if (cachePdp.has(login)) return cachePdp.get(login);
    const p = Promise.race([
      fetch('https://decapi.me/twitch/avatar/' + encodeURIComponent(login)).then((r) => r.ok ? r.text() : '').then((t) => /^https:\/\/static-cdn\.jtvnw\.net\//.test(t.trim()) ? t.trim() : ''),
      new Promise((ok) => setTimeout(() => ok(''), 2500)),
    ]).catch(() => '');
    cachePdp.set(login, p);
    return p;
  }

  /* ---------- Son (synthétisé : aucun fichier à télécharger, aucun droit d'auteur) ---------- */
  let audio = null;
  const MELODIES = {
    follow: [[660, 0, .12], [880, .1, .25]],
    sub: [[523, 0, .12], [659, .1, .12], [784, .2, .3]],
    resub: [[523, 0, .12], [659, .1, .12], [784, .2, .12], [1047, .3, .35]],
    gift: [[784, 0, .1], [988, .08, .1], [1175, .16, .1], [1568, .24, .4]],
    bits: [[1319, 0, .08], [1568, .07, .08], [2093, .14, .3]],
    raid: [[392, 0, .18], [523, .16, .18], [659, .32, .18], [784, .48, .5]],
    points: [[880, 0, .1], [1175, .09, .25]],
  };
  function jouer(type) {
    if (!cfg.vol) return;
    const v = cfg.vol / 100;
    if (cfg.son) { const a = new Audio(cfg.son); a.volume = v; a.play().catch(() => {}); return; }
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t0 = audio.currentTime + .02;
      for (const [f, d, l] of MELODIES[type] || MELODIES.sub) {
        const o = audio.createOscillator(), g = audio.createGain();
        o.type = cfg.theme === 'retro' ? 'square' : 'triangle';
        o.frequency.value = f;
        g.gain.setValueAtTime(0, t0 + d);
        g.gain.linearRampToValueAtTime(.32 * v, t0 + d + .015);
        g.gain.exponentialRampToValueAtTime(.0001, t0 + d + l);
        o.connect(g).connect(audio.destination);
        o.start(t0 + d); o.stop(t0 + d + l + .05);
      }
    } catch (e) { /* pas de son possible */ }
  }

  /* ---------- File d'attente : une alerte à la fois ---------- */
  const file = [];
  let occupe = false;
  function ajouter(ev) {
    if (!cfg.types.has(ev.type === 'resub' ? 'sub' : ev.type)) return;
    if (ev.type === 'bits' && ev.montant < cfg.minBits) return;
    if (ev.type === 'raid' && ev.viewers < cfg.minRaid) return;
    if (file.length > 40) return;            // en cas de vague énorme, on ne bloque pas le live pendant une heure
    file.push(ev);
    if (!occupe) suivante();
  }
  async function suivante() {
    const ev = file.shift();
    if (!ev) { occupe = false; return; }
    occupe = true;
    const photo = await pdp(ev.login);
    const c = contenu(ev);
    const el = document.createElement('div');
    el.className = 'alerte';
    const initiale = esc((ev.nom || '?').replace(/^[^a-z0-9]+/i, '').charAt(0).toUpperCase() || '?');
    el.innerHTML = `
      <div class="avatar" style="${photo ? '' : 'background:' + couleur(ev.nom)}">${photo ? `<img src="${esc(photo)}" alt="">` : initiale}<span class="ico">${ICONE[ev.type]}</span></div>
      <div class="texte">
        <div class="titre">${c.titre}</div>
        <div class="nom">${esc(ev.nom || 'Anonyme')}</div>
        <div class="detail">${c.detail}</div>
        ${cfg.message && ev.message ? `<div class="message">« ${esc(ev.message)} »</div>` : ''}
      </div>
      <i class="duree" style="animation-duration:${cfg.duree}s"></i>`;
    scene.replaceChildren(el);
    jouer(ev.type);
    if (cfg.confettis && gros(ev)) confettis();
    setTimeout(() => {
      el.classList.add('sort');
      setTimeout(() => { el.remove(); setTimeout(suivante, 500); }, 450);
    }, cfg.duree * 1000);
  }
  const PALETTE = ['#ff5fa2', '#3da5ff', '#2ecc71', '#ff7a00', '#9147ff', '#e8553d', '#00b3a4', '#d4a017'];
  function couleur(s) { let h = 0; for (const c of String(s)) h = (h * 31 + c.charCodeAt(0)) >>> 0; return PALETTE[h % PALETTE.length]; }

  function confettis() {
    const cols = [cfg.accent, '#ffd23f', '#ff5fa2', '#3da5ff', '#2ecc71', '#fff'];
    for (let i = 0; i < 90; i++) {
      const c = document.createElement('i');
      c.className = 'confetti';
      c.style.left = Math.random() * 100 + 'vw';
      c.style.background = cols[i % cols.length];
      c.style.setProperty('--dx', (Math.random() * 400 - 200) + 'px');
      c.style.setProperty('--r', (Math.random() * 1080 - 540) + 'deg');
      c.style.animationDuration = (2.4 + Math.random() * 2) + 's';
      c.style.animationDelay = (Math.random() * .6) + 's';
      document.body.append(c);
      setTimeout(() => c.remove(), 5500);
    }
  }

  /* ---------- Lecture du chat Twitch (sans compte) ---------- */
  const login = (m) => m.tags.login || (m.prefix || '').split('!')[0];
  const nomDe = (m) => m.tags['display-name'] || login(m);
  function nettoyerBits(texte) { return texte.replace(/(^|\s)[a-z]+\d+(?=\s|$)/gi, ' ').replace(/\s+/g, ' ').trim(); }

  function usernotice(m) {
    const t = m.tags, id = t['msg-id'];
    const msg = m.params[1] || '';
    if (id === 'sub' || id === 'resub') {
      const mois = Number(t['msg-param-cumulative-months']) || 1;
      ajouter({ type: id === 'resub' && mois > 1 ? 'resub' : 'sub', login: login(m), nom: nomDe(m), mois, tier: TIER[t['msg-param-sub-plan']] || 'Tier 1', message: msg });
    } else if (id === 'subgift') {
      if (t['msg-param-community-gift-id']) return;      // fait partie d'un lot déjà annoncé
      ajouter({ type: 'gift', login: login(m), nom: nomDe(m), nombre: 1, pour: t['msg-param-recipient-display-name'] });
    } else if (id === 'submysterygift') {
      ajouter({ type: 'gift', login: login(m), nom: nomDe(m), nombre: Number(t['msg-param-mass-gift-count']) || 1 });
    } else if (id === 'raid') {
      ajouter({ type: 'raid', login: t['msg-param-login'] || login(m), nom: t['msg-param-displayName'] || nomDe(m), viewers: Number(t['msg-param-viewerCount']) || 1 });
    }
  }

  let retry = 1000;
  function connecter() {
    const ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443');
    ws.onopen = () => {
      ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands');
      ws.send('PASS SCHMOOPIIE');
      ws.send('NICK justinfan' + Math.floor(10000 + Math.random() * 80000));
      ws.send('JOIN #' + cfg.channel);
    };
    ws.onmessage = (e) => {
      for (const ligne of String(e.data).split('\r\n')) {
        const m = P.parseIrc(ligne);
        if (!m) continue;
        if (m.command === 'PING') ws.send('PONG :' + (m.params[0] || 'tmi.twitch.tv'));
        else if (m.command === 'ROOMSTATE') retry = 1000;
        else if (m.command === 'USERNOTICE') usernotice(m);
        else if (m.command === 'PRIVMSG' && Number(m.tags.bits) > 0) {
          ajouter({ type: 'bits', login: login(m), nom: nomDe(m), montant: Number(m.tags.bits), message: nettoyerBits(m.params[1] || '') });
        } else if (m.command === 'RECONNECT') ws.close();
      }
    };
    ws.onclose = () => { setTimeout(connecter, retry); retry = Math.min(retry * 2, 30000); };
  }

  /* ---------- Follows et points de chaîne (connexion Twitch en option) ---------- */
  async function twitch(method, chemin, corps) {
    const r = await fetch('https://api.twitch.tv/helix' + chemin, {
      method, headers: { 'Client-Id': cfg.tcid, Authorization: 'Bearer ' + cfg.tt, 'Content-Type': 'application/json' },
      body: corps ? JSON.stringify(corps) : undefined,
    });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(j.message || 'HTTP ' + r.status);
    return j;
  }
  let es = null, vuEs = new Set(), kaT = null;
  function eventsub(url = 'wss://eventsub.wss.twitch.tv/ws', abonner = true) {
    const s = new WebSocket(url);
    const veille = (sec) => { clearTimeout(kaT); kaT = setTimeout(() => s.close(), (sec + 10) * 1000); };
    let ka = 15;
    s.onmessage = async (m) => {
      const d = JSON.parse(m.data), t = d.metadata.message_type;
      veille(ka);
      if (t === 'session_welcome') {
        ka = d.payload.session.keepalive_timeout_seconds || 15;
        const ancien = es; es = s; if (ancien && ancien !== s) ancien.close();
        if (!abonner) return;
        const transport = { method: 'websocket', session_id: d.payload.session.id };
        const demandes = [];
        if (cfg.types.has('follow')) demandes.push({ type: 'channel.follow', version: '2', condition: { broadcaster_user_id: cfg.uid, moderator_user_id: cfg.uid }, transport });
        if (cfg.types.has('points')) demandes.push({ type: 'channel.channel_points_custom_reward_redemption.add', version: '1', condition: { broadcaster_user_id: cfg.uid }, transport });
        for (const corps of demandes) {
          try { await twitch('POST', '/eventsub/subscriptions', corps); }
          catch (e) { console.warn('Ovation : abonnement ' + corps.type + ' refusé :', e.message); }
        }
      } else if (t === 'session_reconnect') {
        eventsub(d.payload.session.reconnect_url, false);
      } else if (t === 'notification') {
        if (vuEs.has(d.metadata.message_id)) return;
        vuEs.add(d.metadata.message_id);
        const ev = d.payload.event, type = d.payload.subscription.type;
        if (type === 'channel.follow') ajouter({ type: 'follow', login: ev.user_login, nom: ev.user_name });
        else if (type.startsWith('channel.channel_points')) ajouter({ type: 'points', login: ev.user_login, nom: ev.user_name, recompense: ev.reward && ev.reward.title, message: ev.user_input || '' });
      }
    };
    s.onclose = () => { if (s === es) { es = null; setTimeout(() => eventsub(), 5000); } };
  }

  /* ---------- Démo et tests depuis la page de réglages ---------- */
  const EXEMPLES = {
    follow: { type: 'follow', nom: 'PetitViewer42' },
    sub: { type: 'sub', nom: 'Luna_Gaming', tier: 'Tier 1', message: 'Enfin abonnée ! Trop hâte du prochain live' },
    resub: { type: 'resub', nom: 'MaxDu45', mois: 14, message: 'Toujours là depuis le début 💪' },
    gift: { type: 'gift', nom: 'DriftKing', nombre: 5 },
    bits: { type: 'bits', nom: 'Turbo_Noa', montant: 500, message: 'Pour le clutch de tout à l\'heure' },
    raid: { type: 'raid', nom: 'ModoSympa', viewers: 37 },
    points: { type: 'points', nom: 'Kappachino', recompense: 'Hydrate-toi !', message: '' },
  };
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (d && d.ovation && EXEMPLES[d.ovation]) {
      file.length = 0;
      ajouter(Object.assign({}, EXEMPLES[d.ovation], { type: d.ovation }));
    }
  });

  if (cfg.demo) {
    const ordre = ['sub', 'gift', 'bits', 'raid', 'follow', 'resub', 'points'].filter((t) => cfg.types.has(t === 'resub' ? 'sub' : t));
    let i = 0;
    const boucle = () => { if (!occupe && ordre.length) ajouter(Object.assign({}, EXEMPLES[ordre[i++ % ordre.length]])); setTimeout(boucle, 1000); };
    setTimeout(boucle, cfg.apercu ? 400 : 1200);
  } else if (cfg.channel) {
    connecter();
    if (cfg.tcid && cfg.tt && cfg.uid) eventsub();
  } else if (!cfg.apercu) {
    document.getElementById('hint').hidden = false;
  }
})();
