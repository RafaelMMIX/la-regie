/* Strike a Pause — écrans de live (début, pause, fin) pour OBS.
   Tous les réglages sont lus dans l'adresse de la page. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const P = window.ChatParser;

  /* ---------- Réglages ---------- */
  const pick = (k, list, d) => (list.includes(q.get(k)) ? q.get(k) : d);
  const num = (k, d, min, max) => {
    const v = Number(q.get(k));
    return q.has(k) && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d;
  };
  const txt = (k, d) => (q.has(k) ? q.get(k).slice(0, 160) : d);
  const liste = (k) => (q.get(k) || '').split('|').map((s) => s.trim().slice(0, 140)).filter(Boolean).slice(0, 12);

  const ecran = pick('e', ['debut', 'pause', 'fin'], 'debut');
  const cfg = {
    ecran,
    theme: pick('theme', ['rflh', 'bulles', 'neon', 'retro', 'minimal'], 'rflh'),
    accent: /^#[0-9a-f]{6}$/i.test(q.get('accent') || '') ? q.get('accent') : '#9147ff',
    channel: P.cleanChannel(q.get('ch')),
    minutes: num('min', 5, 0, 600),
    heure: /^([01]\d|2[0-3]):[0-5]\d$/.test(q.get('at') || '') ? q.get('at') : '',
    chat: q.get('chat') === '1',
    demo: q.get('demo') === '1',
    textes: {
      debut: { sur: txt('p1', ''), titre: txt('t1', 'Ça commence bientôt'), sous: txt('s1', 'Installe-toi, on arrive !'), fini: txt('go', "C'est parti !") },
      pause: { sur: txt('p2', ''), titre: txt('t2', 'Je reviens vite !'), sous: txt('s2', 'Petite pause, ne bouge pas.') },
      fin: { sur: txt('p3', ''), titre: txt('t3', 'Merci !'), sous: txt('s3', 'Le live est terminé. À la prochaine !') },
    },
    raid: txt('raid', ''),
    messages: liste('msg'),
    liens: liste('liens'),
  };

  const root = document.documentElement;
  root.dataset.theme = cfg.theme;
  root.dataset.ecran = cfg.ecran;
  root.style.setProperty('--accent', cfg.accent);
  if (cfg.chat) root.classList.add('avec-chat');

  const $ = (id) => document.getElementById(id);
  const scene = $('scene');

  /* ---------- Mise à l'échelle : l'écran est dessiné en 1920 × 1080 ---------- */
  function ajuster() { scene.style.scale = Math.min(innerWidth / 1920, innerHeight / 1080); }
  addEventListener('resize', ajuster);
  ajuster();

  /* ---------- Textes ---------- */
  const T = cfg.textes[cfg.ecran];
  $('surtitre').textContent = T.sur;
  $('surtitre').hidden = !T.sur;
  $('titre').textContent = T.titre;
  $('sous').textContent = T.sous;
  if (cfg.ecran === 'fin' && cfg.raid) {
    $('raid').textContent = cfg.raid;
    $('raid').hidden = false;
  }
  for (const l of cfg.liens) {
    const li = document.createElement('li');
    li.textContent = l;
    $('liens').append(li);
  }

  /* ---------- Couleurs du thème ---------- */
  const PALETTES = {
    rflh: ['#e8553d', '#f2b632', '#3f9b6c', '#3d6fd9'],
    neon: [cfg.accent, '#00e5ff', '#ff3df2', '#ffe600'],
    retro: ['#a6ffa6', '#fff36b', '#6bdcff', '#ff8f6b'],
    minimal: [cfg.accent, '#ffffff', '#9aa7bd', '#ffd27a'],
    bulles: [cfg.accent, '#4d7cff', '#ff5fa2', '#2ecc71'],
  };
  const couleurs = PALETTES[cfg.theme];

  /* ---------- Décor ---------- */
  const deco = $('deco');
  if (cfg.theme === 'rflh') {
    [[90, 110, 120, 120, 1], [250, 60, 200, 62, 3], [1560, 70, 230, 66, 0], [1760, 330, 90, 90, 2],
      [70, 470, 100, 100, 2], [160, 830, 66, 66, 3], [1700, 760, 132, 132, 1], [300, 880, 180, 54, 0],
      [1440, 880, 56, 56, 0], [960, 52, 40, 40, 2]].forEach(([x, y, l, h, c], n) => {
      const i = document.createElement('i');
      i.style.cssText = `left:${x}px;top:${y}px;width:${l}px;height:${h}px;background:${couleurs[c]}`;
      i.style.setProperty('--angle', (l === h ? 0 : (n % 2 ? -16 : 14)) + 'deg');
      i.style.setProperty('--duree', (3.5 + (n % 4)) + 's');
      i.style.setProperty('--retard', (-n * 0.7) + 's');
      deco.appendChild(i);
    });
  } else if (cfg.theme === 'neon') {
    deco.innerHTML = '<div class="soleil"></div><div class="grille"></div>';
  } else if (cfg.theme === 'bulles') {
    // Des bulles qui remontent doucement
    for (let n = 0; n < 16; n++) {
      const i = document.createElement('i');
      const t = 40 + ((n * 53) % 130);
      i.className = 'bul';
      i.style.cssText = `left:${(n * 127) % 1880}px;width:${t}px;height:${t}px`;
      i.style.setProperty('--duree', (11 + (n % 5) * 3) + 's');
      i.style.setProperty('--retard', (-n * 2.3) + 's');
      i.style.setProperty('--c', couleurs[n % couleurs.length]);
      deco.appendChild(i);
    }
  } else if (cfg.theme === 'retro') {
    deco.innerHTML = '<div class="cadre"></div>';
  } else {
    deco.innerHTML = '<i class="bulle b1"></i><i class="bulle b2"></i><i class="bulle b3"></i>';
  }

  /* ---------- Confettis ---------- */
  function confettis(x, y, nombre) {
    for (let n = 0; n < nombre; n++) {
      const c = document.createElement('span');
      c.className = 'eclat';
      c.style.cssText = `left:${x}px;top:${y}px;background:${couleurs[n % 4]}`;
      scene.appendChild(c);
      const a = Math.random() * Math.PI * 2;
      const f = 150 + Math.random() * 550;
      const dx = Math.cos(a) * f;
      const dy = Math.sin(a) * f * 0.7;
      c.animate([
        { transform: 'translate(0,0) rotate(0)', opacity: 1 },
        { transform: `translate(${dx}px,${dy - 120}px) rotate(${Math.random() * 600}deg)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx * 1.15}px,${dy + 320}px) rotate(${Math.random() * 900}deg)`, opacity: 0 },
      ], { duration: 1600 + Math.random() * 900, easing: 'cubic-bezier(.2,.7,.4,1)', fill: 'forwards' }).onfinish = () => c.remove();
    }
  }

  /* ---------- Bandeau de messages ---------- */
  if (cfg.messages.length) {
    const b = $('bandeau');
    const p = $('bandeau-texte');
    b.hidden = false;
    let n = 0;
    p.textContent = cfg.messages[0];
    if (cfg.messages.length > 1) {
      setInterval(() => {
        p.classList.add('cache');
        setTimeout(() => {
          n = (n + 1) % cfg.messages.length;
          p.textContent = cfg.messages[n];
          p.classList.remove('cache');
        }, 450);
      }, 6000);
    }
  }

  /* ---------- Les trois écrans ---------- */
  const mmss = (s) => {
    const h = Math.floor(s / 3600);
    const m = Math.floor((s % 3600) / 60);
    const r = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : String(m).padStart(2, '0')) + ':' + String(r).padStart(2, '0');
  };
  const depart = Date.now();
  const compteur = $('compteur');

  if (cfg.ecran === 'debut') {
    compteur.hidden = false;
    $('jauge').hidden = false;
    // Soit une heure de début (21:00), soit une durée en minutes
    let fin = depart + cfg.minutes * 60000;
    if (cfg.heure) {
      const [h, m] = cfg.heure.split(':').map(Number);
      const d = new Date();
      d.setHours(h, m, 0, 0);
      if (d.getTime() < depart - 60000) d.setDate(d.getDate() + 1);   // l'heure est passée : c'est pour demain
      fin = d.getTime();
    }
    const total = Math.max(1, fin - depart);
    let fini = false;
    const avancer = () => {
      const now = Date.now();
      const reste = Math.max(0, Math.ceil((fin - now) / 1000));
      $('remplissage').style.transform = `scaleX(${Math.min(1, (now - depart) / total)})`;
      if (reste > 0) {
        compteur.textContent = mmss(reste);
      } else if (!fini) {
        fini = true;
        compteur.textContent = T.fini;
        compteur.classList.add('fini');
        confettis(960, 560, 160);
      }
    };
    avancer();
    setInterval(avancer, 200);
  }

  if (cfg.ecran === 'pause') {
    compteur.hidden = false;
    compteur.classList.add('chrono');
    setInterval(() => { compteur.textContent = mmss(Math.floor((Date.now() - depart) / 1000)); }, 250);
    compteur.textContent = '00:00';

    // Le jeton rebondit sur les bords ; dans un coin pile : confettis
    const jeton = $('jeton');
    jeton.hidden = false;
    jeton.textContent = (cfg.channel || 'live').charAt(0).toUpperCase();
    const T_ = 170;
    const zoneW = () => (cfg.chat ? 1920 - 520 : 1920) - T_;
    const zoneH = () => 1080 - (cfg.messages.length ? 110 : 0) - T_;
    let x = 120, y = 90, vx = 260, vy = 190, c = 0, avant;
    jeton.style.background = couleurs[0];
    (function bouger(t) {
      const dt = avant ? Math.min(0.05, (t - avant) / 1000) : 0;
      avant = t;
      x += vx * dt;
      y += vy * dt;
      let touche = 0;
      if (x < 0 || x > zoneW()) { vx = -vx; x = Math.max(0, Math.min(zoneW(), x)); touche++; }
      if (y < 0 || y > zoneH()) { vy = -vy; y = Math.max(0, Math.min(zoneH(), y)); touche++; }
      if (touche) {
        c = (c + 1) % 4;
        jeton.style.background = couleurs[c];
        if (touche === 2) confettis(x + T_ / 2, y + T_ / 2, 120);
      }
      jeton.style.transform = `translate(${x}px,${y}px) rotate(${x / 3}deg)`;
      requestAnimationFrame(bouger);
    })();
  }

  if (cfg.ecran === 'fin') {
    setTimeout(() => confettis(cfg.chat ? 700 : 960, 300, 130), 600);
    setInterval(() => confettis(200 + Math.random() * (cfg.chat ? 1100 : 1520), 180 + Math.random() * 250, 35), 7000);
  }

  /* ---------- Chat en direct (lecture seule, sans compte) ---------- */
  if (!cfg.chat) return;
  $('chat').hidden = false;
  $('chat-titre').textContent = cfg.channel ? 'Le chat de ' + cfg.channel : 'Le chat';
  const listeChat = $('chat-liste');
  const BOTS = new Set(['nightbot', 'streamelements', 'streamlabs', 'moobot', 'fossabot', 'wizebot', 'sery_bot', 'soundalerts']);
  const PAL = ['#FF4D4D', '#4D7CFF', '#2ECC71', '#FF7F50', '#9ACD32', '#FF8C1A', '#DAA520', '#1E90FF', '#FF69B4', '#8A2BE2', '#00E58F'];
  const hash = (s) => { let h = 0; for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) >>> 0; return PAL[h % PAL.length]; };

  function ajouter(m) {
    if (BOTS.has(m.login) || m.text.trim().startsWith('!')) return;
    const el = document.createElement('div');
    el.className = 'msg';
    el.dataset.id = m.id;
    el.dataset.login = m.login;
    const nom = document.createElement('b');
    nom.textContent = m.name;
    nom.style.color = /^#[0-9a-f]{6}$/i.test(m.color) ? m.color : hash(m.login);
    const corps = document.createElement('span');
    for (const p of m.parts) {
      if (p.t === 'emote') {
        const img = document.createElement('img');
        img.src = `https://static-cdn.jtvnw.net/emoticons/v2/${encodeURIComponent(p.id)}/default/dark/2.0`;
        img.alt = p.v;
        img.onerror = () => img.replaceWith(document.createTextNode(p.v));
        corps.append(img);
      } else {
        corps.append(p.v);
      }
    }
    el.append(nom, corps);
    listeChat.append(el);
    while (listeChat.children.length > 9) listeChat.firstElementChild.remove();
  }
  const retirer = (test) => [...listeChat.children].forEach((el) => test(el) && el.remove());

  if (cfg.demo) {
    const D = [['Luna_Gaming', 'trop hâte du live 😍'], ['MaxDu45', 'yo tout le monde'], ['ModoSympa', 'Bienvenue à tous !'],
      ['PetitViewer42', 'première fois ici'], ['Kappachino', '', '25'], ['DriftKing', 'on joue à quoi ce soir ?'], ['Turbo_Noa', 'GG pour hier']];
    let k = 0;
    const un = () => {
      const [n, t, e] = D[k++ % D.length];
      ajouter({ id: 'd' + k, login: n.toLowerCase(), name: n, color: '', text: t || 'Kappa', parts: e ? [{ t: 'emote', id: e, v: 'Kappa' }] : [{ t: 'text', v: t }] });
    };
    for (let i = 0; i < 5; i++) un();
    setInterval(un, 2200);
    return;
  }
  if (!cfg.channel) return;
  let retry = 1000;
  (function connect() {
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
        if (!m) continue;
        if (m.command === 'PING') ws.send('PONG :' + (m.params[0] || 'tmi.twitch.tv'));
        else if (m.command === 'ROOMSTATE') retry = 1000;
        else if (m.command === 'PRIVMSG') ajouter(P.toChatMessage(m));
        else if (m.command === 'CLEARMSG') retirer((el) => el.dataset.id === m.tags['target-msg-id']);
        else if (m.command === 'CLEARCHAT') { const u = (m.params[1] || '').toLowerCase(); retirer((el) => !u || el.dataset.login === u); }
        else if (m.command === 'RECONNECT') ws.close();
      }
    };
    ws.onclose = () => { setTimeout(connect, retry); retry = Math.min(retry * 2, 30000); };
  })();
})();
