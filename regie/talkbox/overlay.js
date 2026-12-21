/* TalkBox — overlay de chat Twitch pour OBS. Réglages lus dans l'URL. */
(function () {
  'use strict';
  const P = window.ChatParser;
  const q = new URLSearchParams(location.search);

  const BOTS = ['nightbot', 'streamelements', 'streamlabs', 'moobot', 'fossabot', 'wizebot', 'sery_bot', 'soundalerts', 'botrixoficial'];

  const num = (k, d, min, max) => {
    const v = Number(q.get(k));
    return q.has(k) && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
  };
  const pick = (k, list, d) => (list.includes(q.get(k)) ? q.get(k) : d);
  const flag = (k, d) => (q.has(k) ? q.get(k) === '1' : d);
  const words = (k) => (q.get(k) || '').split(',').map((s) => s.trim().toLowerCase()).filter(Boolean);

  const cfg = {
    channel: P.cleanChannel(q.get('ch')),
    theme: pick('theme', ['bulles', 'neon', 'retro', 'rflh', 'minimal'], 'bulles'),
    size: num('size', 24, 10, 48),
    anim: pick('anim', ['slide', 'pop', 'fade', 'none'], 'slide'),
    life: num('life', 0, 0, 600),
    max: num('max', 10, 1, 50),
    align: pick('align', ['left', 'right'], 'left'),
    from: pick('from', ['bottom', 'top'], 'bottom'),
    badges: flag('badges', true),
    hideCmd: flag('cmd', true),
    ext: flag('ext', true),
    names: pick('names', ['twitch', 'accent'], 'twitch'),
    accent: /^#[0-9a-f]{6}$/i.test(q.get('accent') || '') ? q.get('accent') : '#9147ff',
    hidden: new Set([...(flag('bots', true) ? BOTS : []), ...words('hide').map(P.cleanChannel)]),
    highlights: words('hl'),
    demo: q.get('demo') === '1',
  };

  const root = document.documentElement;
  root.dataset.theme = cfg.theme;
  root.dataset.anim = cfg.anim;
  root.dataset.align = cfg.align;
  root.dataset.from = cfg.from;
  root.style.setProperty('--size', cfg.size + 'px');
  root.style.setProperty('--accent', cfg.accent);

  const chat = document.getElementById('chat');

  /* ---------- Couleurs ---------- */
  const PALETTE = ['#FF4D4D', '#4D7CFF', '#2ECC71', '#FF7F50', '#9ACD32', '#FF8C1A', '#2E8B57', '#DAA520',
    '#D2691E', '#5F9EA0', '#1E90FF', '#FF69B4', '#8A2BE2', '#00E58F'];
  function hashColor(s) {
    let h = 0;
    for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return PALETTE[h % PALETTE.length];
  }
  function mix(hex, target, t) {
    const n = parseInt(hex.slice(1), 16);
    const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => Math.round(v + (target - v) * t));
    return '#' + ch.map((v) => v.toString(16).padStart(2, '0')).join('');
  }
  // Garde les pseudos lisibles quel que soit le fond du thème.
  function readable(hex) {
    if (!/^#[0-9a-f]{6}$/i.test(hex)) return cfg.accent;
    const n = parseInt(hex.slice(1), 16);
    const l = (0.299 * ((n >> 16) & 255) + 0.587 * ((n >> 8) & 255) + 0.114 * (n & 255)) / 255;
    if (cfg.theme === 'rflh') return l > 0.55 ? mix(hex, 0, 0.45) : hex;
    return l < 0.45 ? mix(hex, 255, 0.45) : hex;
  }

  /* ---------- Badges ---------- */
  const BADGE_SVG = {
    broadcaster: '<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#e91916"/><path d="M3 5h6.5v6H3zM10.2 7.2 13 5.4v5.2l-2.8-1.8z" fill="#fff"/></svg>',
    moderator: '<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#00ad03"/><path d="M12.5 3h-1.4L6.4 7.7l-.9-.9-.9.9 1.2 1.2-2.6 2.6.9.9 2.6-2.6 1.2 1.2.9-.9-.9-.9 4.6-4.7z" fill="#fff"/></svg>',
    vip: '<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#e005b9"/><path d="M5 4h6l2 3-5 5.5L3 7z" fill="#fff"/></svg>',
    subscriber: '<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#9147ff"/><path d="m8 2.8 1.6 3.3 3.6.5-2.6 2.5.6 3.6L8 11l-3.2 1.7.6-3.6-2.6-2.5 3.6-.5z" fill="#fff"/></svg>',
    partner: '<svg viewBox="0 0 16 16"><rect width="16" height="16" rx="3" fill="#9147ff"/><path d="m4.3 8.3 2.4 2.4 5-5.2" stroke="#fff" stroke-width="2" fill="none"/></svg>',
  };
  const BADGE_ALIAS = { founder: 'subscriber' };
  function roleList(badges) {
    const out = [];
    for (const b of badges) {
      const key = BADGE_ALIAS[b] || b;
      if (BADGE_SVG[key] && !out.includes(key)) out.push(key);
    }
    return out;
  }

  /* ---------- Emotes BTTV / 7TV / FFZ ---------- */
  const extEmotes = new Map();
  const https = (u) => (!u ? '' : u.startsWith('//') ? 'https:' + u : u);
  function setExt(code, url) {
    url = https(url);
    if (code && url.startsWith('https://')) extEmotes.set(code, url);
  }
  async function getJson(url) {
    const ctrl = new AbortController();
    const t = setTimeout(() => ctrl.abort(), 8000);
    try {
      const r = await fetch(url, { signal: ctrl.signal });
      if (!r.ok) throw new Error(r.status);
      return await r.json();
    } finally {
      clearTimeout(t);
    }
  }
  const addBttv = (list) => (list || []).forEach((e) => setExt(e.code, `https://cdn.betterttv.net/emote/${e.id}/2x`));
  const add7tv = (list) => (list || []).forEach((e) => {
    const host = e.data && e.data.host;
    if (!host || !host.url) return;
    const files = host.files || [];
    const file = files.some((f) => f.name === '2x.webp') ? '2x.webp' : (files[0] && files[0].name) || '2x.webp';
    setExt(e.name, host.url + '/' + file);
  });
  const addFfz = (list) => (list || []).forEach((e) => setExt(e.name, e.urls && (e.urls['2'] || e.urls['1'])));

  function loadGlobalEmotes() {
    if (!cfg.ext) return;
    getJson('https://api.betterttv.net/3/cached/emotes/global').then(addBttv).catch(() => {});
    getJson('https://7tv.io/v3/emote-sets/global').then((s) => add7tv(s.emotes)).catch(() => {});
    getJson('https://api.frankerfacez.com/v1/set/global')
      .then((d) => (d.default_sets || []).forEach((id) => addFfz(d.sets && d.sets[id] && d.sets[id].emoticons)))
      .catch(() => {});
  }
  let channelEmotesLoaded = false;
  function loadChannelEmotes(roomId) {
    if (!cfg.ext || channelEmotesLoaded || !/^\d+$/.test(roomId || '')) return;
    channelEmotesLoaded = true;
    getJson('https://api.betterttv.net/3/cached/users/twitch/' + roomId)
      .then((d) => { addBttv(d.channelEmotes); addBttv(d.sharedEmotes); }).catch(() => {});
    getJson('https://7tv.io/v3/users/twitch/' + roomId)
      .then((d) => add7tv(d.emote_set && d.emote_set.emotes)).catch(() => {});
    getJson('https://api.frankerfacez.com/v1/room/id/' + roomId)
      .then((d) => { const s = d.room && d.sets && d.sets[d.room.set]; addFfz(s && s.emoticons); }).catch(() => {});
  }

  /* ---------- Affichage ---------- */
  function emoteImg(src, code) {
    const img = document.createElement('img');
    img.className = 'emote';
    img.src = src;
    img.alt = code;
    img.title = code;
    img.onerror = () => img.replaceWith(document.createTextNode(code));
    return img;
  }
  function appendText(parent, text) {
    if (!extEmotes.size) { parent.append(text); return; }
    let buf = '';
    for (const tok of text.split(/(\s+)/)) {
      const url = extEmotes.get(tok);
      if (url) {
        if (buf) { parent.append(buf); buf = ''; }
        parent.append(emoteImg(url, tok));
      } else {
        buf += tok;
      }
    }
    if (buf) parent.append(buf);
  }
  function isHighlight(m) {
    const t = m.text.toLowerCase();
    if (cfg.channel && t.includes('@' + cfg.channel)) return true;
    return cfg.highlights.some((w) => t.includes(w));
  }

  function render(m) {
    if (cfg.hidden.has(m.login)) return;
    if (cfg.hideCmd && m.text.trim().startsWith('!')) return;

    const el = document.createElement('div');
    el.className = 'msg';
    el.dataset.id = m.id;
    el.dataset.login = m.login;
    if (m.action) el.classList.add('action');
    if (m.first) el.classList.add('first');
    if (isHighlight(m)) el.classList.add('hl');

    const roles = roleList(m.badges);
    if (roles[0]) el.dataset.role = roles[0];
    const color = cfg.names === 'accent' ? cfg.accent : readable(m.color || hashColor(m.login));
    el.style.setProperty('--name', color);
    el.style.setProperty('--tilt', (Math.random() * 3 - 1.5).toFixed(2) + 'deg');

    const meta = document.createElement('span');
    meta.className = 'meta';
    if (cfg.badges && roles.length) {
      const b = document.createElement('span');
      b.className = 'badges';
      for (const r of roles) b.insertAdjacentHTML('beforeend', BADGE_SVG[r]); // SVG fixes, aucune donnée du chat
      meta.append(b);
    }
    const name = document.createElement('span');
    name.className = 'name';
    name.textContent = m.name;
    meta.append(name);

    const body = document.createElement('span');
    body.className = 'body';
    for (const p of m.parts) {
      if (p.t === 'emote') {
        body.append(emoteImg(`https://static-cdn.jtvnw.net/emoticons/v2/${encodeURIComponent(p.id)}/default/dark/2.0`, p.v));
      } else {
        appendText(body, p.v);
      }
    }
    if (body.querySelector('img') && !body.textContent.trim()) el.classList.add('emote-only');

    el.append(meta, body);
    if (cfg.from === 'bottom') chat.append(el); else chat.prepend(el);

    const live = () => [...chat.children].filter((c) => !c.classList.contains('leaving'));
    let items = live();
    while (items.length > cfg.max) {
      const old = cfg.from === 'bottom' ? items[0] : items[items.length - 1];
      old.remove();
      items = live();
    }
    if (cfg.life > 0) setTimeout(() => leave(el), cfg.life * 1000);
  }

  function leave(el) {
    if (!el.isConnected || el.classList.contains('leaving')) return;
    el.classList.add('leaving');
    setTimeout(() => el.remove(), 450);
  }
  function removeWhere(test) {
    for (const el of [...chat.querySelectorAll('.msg')]) if (test(el)) el.remove();
  }

  /* ---------- Connexion au chat Twitch (lecture seule, sans compte) ---------- */
  let retry = 1000;
  function connect() {
    const ws = new WebSocket('wss://irc-ws.chat.twitch.tv:443');
    ws.onopen = () => {
      ws.send('CAP REQ :twitch.tv/tags twitch.tv/commands');
      ws.send('PASS SCHMOOPIIE');
      ws.send('NICK justinfan' + Math.floor(10000 + Math.random() * 80000));
      ws.send('JOIN #' + cfg.channel);
    };
    ws.onmessage = (e) => {
      for (const line of String(e.data).split('\r\n')) {
        const m = P.parseIrc(line);
        if (m) handle(m, ws);
      }
    };
    ws.onclose = () => {
      setTimeout(connect, retry);
      retry = Math.min(retry * 2, 30000);
    };
  }
  function handle(m, ws) {
    switch (m.command) {
      case 'PING':
        ws.send('PONG :' + (m.params[0] || 'tmi.twitch.tv'));
        break;
      case 'ROOMSTATE':
        retry = 1000;
        loadChannelEmotes(m.tags['room-id']);
        break;
      case 'PRIVMSG':
        render(P.toChatMessage(m));
        break;
      case 'CLEARMSG': {
        const id = m.tags['target-msg-id'];
        removeWhere((el) => el.dataset.id === id);
        break;
      }
      case 'CLEARCHAT': {
        const user = (m.params[1] || '').toLowerCase();
        removeWhere((el) => !user || el.dataset.login === user);
        break;
      }
      case 'RECONNECT':
        ws.close();
        break;
    }
  }

  /* ---------- Mode démo (aperçu sur rflh.fr) ---------- */
  const host = cfg.channel || 'TonPseudo';
  const DEMO = [
    { name: host, badges: ['broadcaster'], color: '#FF7A00', parts: [{ t: 'text', v: 'Bienvenue sur le live ! Ça va tout le monde ? ' }, { t: 'emote', id: '30259', v: 'HeyGuys' }] },
    { name: 'Luna_Gaming', badges: ['vip'], color: '#FF69B4', parts: [{ t: 'text', v: 'trop bien le nouveau chat 😍' }] },
    { name: 'MaxDu45', badges: ['subscriber'], color: '#1E90FF', parts: [{ t: 'text', v: 'GG pour la game d’hier ' }, { t: 'emote', id: '64138', v: 'SeemsGood' }] },
    { name: 'ModoSympa', badges: ['moderator', 'subscriber'], color: '#2ECC71', parts: [{ t: 'text', v: 'Pensez à rejoindre le Discord les gens' }] },
    { name: 'PetitViewer42', badges: [], color: '', first: true, parts: [{ t: 'text', v: 'Salut, première fois ici !' }] },
    { name: 'Kappachino', badges: [], color: '#DAA520', parts: [{ t: 'emote', id: '25', v: 'Kappa' }, { t: 'text', v: ' ' }, { t: 'emote', id: '25', v: 'Kappa' }] },
    { name: 'DriftKing', badges: ['subscriber'], color: '#8A2BE2', action: true, parts: [{ t: 'text', v: 'lance un drift parfait' }] },
    { name: 'Turbo_Noa', badges: [], color: '#FF4D4D', parts: [{ t: 'text', v: '@' + host + ' tu joues à quoi ce soir ?' }] },
    { name: 'NSI_Fan', badges: ['subscriber'], color: '', parts: [{ t: 'text', v: 'le clutch de fou ' }, { t: 'emote', id: '425618', v: 'LUL' }] },
    { name: 'CarSoccerPro', badges: [], color: '#00E58F', parts: [{ t: 'text', v: 'quelqu’un pour un 2v2 après le live ?' }] },
  ];
  let demoIndex = 0;
  function demoMessage() {
    const d = DEMO[demoIndex++ % DEMO.length];
    const text = d.parts.map((p) => p.v).join('');
    render({
      id: 'demo-' + demoIndex,
      login: d.name.toLowerCase(),
      name: d.name,
      color: d.color,
      badges: d.badges,
      parts: d.parts,
      text,
      action: !!d.action,
      first: !!d.first,
    });
  }

  /* ---------- Démarrage ---------- */
  if (cfg.demo) {
    for (let i = 0; i < 5; i++) demoMessage();
    (function loop() {
      setTimeout(() => { demoMessage(); loop(); }, 1400 + Math.random() * 1400);
    })();
  } else if (cfg.channel) {
    loadGlobalEmotes();
    connect();
  } else {
    document.getElementById('hint').hidden = false;
  }
})();
