/* Crescendo — une jauge d'objectif qui monte toute seule pendant ton live.
   Subs et bits : comptés dans le chat Twitch, en simple spectateur (sans compte).
   Followers : nombre total, avec la connexion Twitch (comme Ovation).
   Tous les réglages sont dans le lien : rien n'est envoyé à rflh.fr. */
(function () {
  'use strict';
  const P = window.ChatParser;
  const q = new URLSearchParams(location.search);
  const num = (k, d, min, max) => { const v = Number(q.get(k)); return q.has(k) && q.get(k) !== '' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : d; };
  const pick = (k, list, d) => (list.includes(q.get(k)) ? q.get(k) : d);

  const TYPES = { subs: { titre: 'Objectif subs', ico: '⭐', un: 'sub', plusieurs: 'subs' },
    bits: { titre: 'Objectif bits', ico: '💎', un: 'bit', plusieurs: 'bits' },
    follows: { titre: 'Objectif followers', ico: '💜', un: 'follower', plusieurs: 'followers' } };
  const type = pick('type', Object.keys(TYPES), 'subs');
  const cfg = {
    channel: P.cleanChannel(q.get('ch')),
    type,
    cible: num('cible', type === 'bits' ? 1000 : type === 'follows' ? 100 : 10, 1, 10000000),
    depart: num('depart', 0, 0, 10000000),
    titre: q.has('titre') ? q.get('titre').trim().slice(0, 40) : TYPES[type].titre,
    recompense: (q.get('rec') || '').trim().slice(0, 60),
    theme: pick('theme', ['rflh', 'bulles', 'neon', 'retro', 'minimal'], 'rflh'),
    pos: pick('pos', ['haut', 'bas', 'hg', 'hd', 'bg', 'bd'], 'haut'),
    largeur: num('largeur', 900, 500, 1600),
    accent: /^#[0-9a-f]{6}$/i.test(q.get('accent') || '') ? q.get('accent') : '#9147ff',
    taille: num('taille', 100, 50, 160),
    vol: num('vol', 40, 0, 100),
    conf: q.get('conf') !== '0',
    noms: q.get('noms') !== '0',
    demo: q.get('demo') === '1',
    apercu: q.get('apercu') === '1',
    tcid: q.get('tcid') || '', tt: q.get('tt') || '', uid: q.get('uid') || '',
  };
  const T = TYPES[cfg.type];

  const root = document.documentElement;
  root.dataset.theme = cfg.theme;
  root.dataset.pos = cfg.pos;
  root.style.setProperty('--accent', cfg.accent);
  root.style.setProperty('--k', (cfg.taille / 100).toFixed(2));
  root.style.setProperty('--largeur', cfg.largeur + 'px');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const fmt = (n) => n.toLocaleString('fr-FR');

  /* ---------- La jauge ---------- */
  const scene = document.getElementById('scene');
  const j = document.createElement('div');
  j.className = 'jauge';
  j.innerHTML = `
    <div class="tete"><span class="titre"><i class="ico">${T.ico}</i><span>${esc(cfg.titre)}</span></span><span class="compte"><b class="valeur">0</b><span class="sur"> / ${fmt(cfg.cible)}</span></span></div>
    <div class="barre"><div class="rempli"><i class="reflet"></i></div><span class="pourcent">0 %</span></div>
    <div class="pied">${cfg.recompense ? `<span class="rec">🎁 ${esc(cfg.recompense)}</span>` : '<span></span>'}<span class="gain"></span></div>
    <span class="atteint">Objectif atteint ! 🎉</span>`;
  scene.appendChild(j);
  const $v = j.querySelector('.valeur'), $r = j.querySelector('.rempli'), $p = j.querySelector('.pourcent'), $g = j.querySelector('.gain');

  let valeur = cfg.depart, affiche = cfg.depart, fini = false;
  function dessiner(anime) {
    const pct = Math.min(100, (valeur / cfg.cible) * 100);
    $r.style.width = pct + '%';
    $p.textContent = Math.floor(pct) + ' %';
    // Le chiffre monte en douceur
    const de = affiche, a = valeur, t0 = performance.now(), d = anime ? 700 : 0;
    const pas = (t) => {
      const k = d ? Math.min(1, (t - t0) / d) : 1;
      affiche = Math.round(de + (a - de) * (1 - Math.pow(1 - k, 3)));
      $v.textContent = fmt(affiche);
      if (k < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
    const atteint = valeur >= cfg.cible;
    j.classList.toggle('fini', atteint);
    if (atteint && !fini && anime) feter();
    fini = atteint;
  }

  /* ---------- Sauvegarde : la jauge ne repart pas à zéro si OBS recharge la source ---------- */
  const CLE = ['crescendo', cfg.channel, cfg.type, cfg.cible, cfg.depart].join(':');
  const DOUZE_H = 12 * 3600 * 1000;
  function charger() {
    if (cfg.demo || cfg.type === 'follows') return;
    try {
      const s = JSON.parse(localStorage.getItem(CLE) || 'null');
      if (s && Date.now() - s.t < DOUZE_H && Number.isFinite(s.v)) valeur = affiche = Math.max(cfg.depart, s.v);
    } catch (e) { /* rien */ }
  }
  function sauver() {
    if (cfg.demo || cfg.type === 'follows') return;
    try { localStorage.setItem(CLE, JSON.stringify({ v: valeur, t: Date.now() })); } catch (e) { /* rien */ }
  }
  // Tant que la source tourne, on garde la sauvegarde « fraîche »
  setInterval(sauver, 10 * 60 * 1000);

  /* ---------- Gains ---------- */
  let minuteurGain = null;
  function ajouter(n, qui) {
    if (!(n > 0)) return;
    valeur += n;
    sauver();
    dessiner(true);
    j.classList.remove('pulse'); void j.offsetWidth; j.classList.add('pulse');
    $g.innerHTML = `+${fmt(n)}${cfg.noms && qui ? ` <small>${esc(qui)}</small>` : ''}`;
    $g.classList.remove('montre'); void $g.offsetWidth; $g.classList.add('montre');
    clearTimeout(minuteurGain);
    minuteurGain = setTimeout(() => $g.classList.remove('montre'), 3500);
    if (!(valeur >= cfg.cible && valeur - n < cfg.cible)) ding(520, 780);
  }
  function fixer(total) {
    if (!Number.isFinite(total) || total === valeur) return;
    const diff = total - valeur;
    if (diff > 0 && affiche !== 0) { ajouter(diff, ''); return; }
    valeur = total; dessiner(affiche !== 0);
  }

  /* Petits sons synthétisés (pas de fichier, pas de droits d'auteur) */
  let audio = null;
  function ding(f1, f2, fort) {
    if (!cfg.vol) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const v = cfg.vol / 100, t0 = audio.currentTime + .02;
      (fort ? [f1, f2, f2 * 1.26, f2 * 1.5] : [f1, f2]).forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = t0 + i * .1;
        o.type = cfg.theme === 'retro' ? 'square' : 'triangle';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(.22 * v, t + .01);
        g.gain.exponentialRampToValueAtTime(.0001, t + .35);
        o.connect(g).connect(audio.destination);
        o.start(t); o.stop(t + .4);
      });
    } catch (e) { /* pas de son */ }
  }
  function feter() {
    ding(523, 659, true);
    if (!cfg.conf) return;
    const cols = [cfg.accent, '#ffd23f', '#ff5fa2', '#3da5ff', '#2ecc71', '#fff'];
    for (let i = 0; i < 110; i++) {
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

  /* ---------- Subs et bits : lus dans le chat Twitch ---------- */
  const nomDe = (m) => m.tags['display-name'] || m.tags.login || (m.prefix || '').split('!')[0];
  let retry = 1000;
  function chat() {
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
        else if (m.command === 'RECONNECT') ws.close();
        else if (cfg.type === 'subs' && m.command === 'USERNOTICE') {
          // Chaque sub offert arrive dans son propre message « subgift » : on compte ceux-là, pas l'annonce du lot
          const id = m.tags['msg-id'];
          if (id === 'sub' || id === 'resub') ajouter(1, nomDe(m));
          else if (id === 'subgift') ajouter(1, nomDe(m));
        } else if (cfg.type === 'bits' && m.command === 'PRIVMSG' && Number(m.tags.bits) > 0) {
          ajouter(Number(m.tags.bits), nomDe(m));
        }
      }
    };
    ws.onclose = () => { setTimeout(chat, retry); retry = Math.min(retry * 2, 30000); };
  }

  /* ---------- Followers : total donné par Twitch (connexion en option) ---------- */
  async function followers() {
    try {
      const r = await fetch('https://api.twitch.tv/helix/channels/followers?first=1&broadcaster_id=' + encodeURIComponent(cfg.uid), {
        headers: { 'Client-Id': cfg.tcid, Authorization: 'Bearer ' + cfg.tt },
      });
      if (r.ok) { const d = await r.json(); fixer(Number(d.total)); j.classList.remove('erreur'); }
      else if (r.status === 401) j.classList.add('erreur');
    } catch (e) { /* on réessaie plus tard */ }
    setTimeout(followers, 20000);
  }

  /* ---------- Démo et tests ---------- */
  const PSEUDOS = ['Luna_Gaming', 'MaxDu45', 'DriftKing', 'Turbo_Noa', 'Kappachino', 'PetitViewer42'];
  function demo() {
    let i = 0;
    const pas = cfg.type === 'bits' ? () => [100, 250, 500, 50][i % 4] : () => 1 + (i % 7 === 3 ? 4 : 0);
    valeur = affiche = Math.max(cfg.depart, Math.floor(cfg.cible * .35));
    dessiner(false);
    const boucle = () => {
      if (valeur >= cfg.cible) {
        setTimeout(() => { valeur = affiche = Math.floor(cfg.cible * .35); fini = false; dessiner(false); setTimeout(boucle, 1500); }, 5000);
        return;
      }
      ajouter(Math.min(pas(), Math.max(1, Math.ceil(cfg.cible / 8))), PSEUDOS[i++ % PSEUDOS.length]);
      setTimeout(boucle, cfg.apercu ? 1300 : 1800);
    };
    setTimeout(boucle, cfg.apercu ? 600 : 1500);
  }
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || !d.crescendo) return;
    if (d.crescendo === 'gain') ajouter(cfg.type === 'bits' ? 100 : 1, 'Luna_Gaming');
    else if (d.crescendo === 'fin') { valeur = cfg.cible - 1; fini = false; dessiner(false); setTimeout(() => ajouter(1, 'MaxDu45'), 300); }
  });

  charger();
  dessiner(false);
  if (cfg.demo) demo();
  else if (cfg.type === 'follows') {
    if (cfg.tcid && cfg.tt && cfg.uid) followers();
    else if (!cfg.apercu) { document.getElementById('hint').innerHTML = 'Crescendo : pour les followers, connecte ton compte Twitch<br>sur <b>rflh.fr/regie/crescendo</b> et copie le nouveau lien.'; document.getElementById('hint').hidden = false; }
  } else if (cfg.channel) chat();
  else if (!cfg.apercu) document.getElementById('hint').hidden = false;
})();
