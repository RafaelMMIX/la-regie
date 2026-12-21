/* Verdict — un sondage lancé depuis le chat Twitch, affiché en direct sur ton stream.
   Toi ou un modo tape :  !sondage On joue à quoi ? | Minecraft | Fortnite
   Le chat vote avec !1, !2…  (une voix par personne, on peut changer d'avis).
   Chat lu en simple spectateur (sans compte) : marche même sans être affilié. */
(function () {
  'use strict';
  const P = window.ChatParser;
  const q = new URLSearchParams(location.search);
  const num = (k, d, min, max) => { const v = Number(q.get(k)); return q.has(k) && q.get(k) !== '' && Number.isFinite(v) ? Math.min(max, Math.max(min, Math.round(v))) : d; };
  const pick = (k, list, d) => (list.includes(q.get(k)) ? q.get(k) : d);

  const cfg = {
    channel: P.cleanChannel(q.get('ch')),
    cmd: ((q.get('cmd') || '!sondage').trim().toLowerCase().split(/\s+/)[0] || '!sondage').slice(0, 30),
    duree: num('duree', 60, 10, 900),      // secondes de vote par défaut
    apres: num('apres', 15, 3, 120),       // secondes d'affichage du résultat
    vip: q.get('vip') === '1',
    sans: q.get('sans') !== '0',           // accepter « 1 » en plus de « !1 »
    theme: pick('theme', ['rflh', 'bulles', 'neon', 'retro', 'minimal'], 'rflh'),
    pos: pick('pos', ['hg', 'hd', 'bg', 'bd', 'centre'], 'hd'),
    accent: /^#[0-9a-f]{6}$/i.test(q.get('accent') || '') ? q.get('accent') : '#9147ff',
    taille: num('taille', 100, 50, 160),
    vol: num('vol', 40, 0, 100),
    demo: q.get('demo') === '1',
    apercu: q.get('apercu') === '1',
  };

  const root = document.documentElement;
  root.dataset.theme = cfg.theme;
  root.dataset.pos = cfg.pos;
  root.style.setProperty('--accent', cfg.accent);
  root.style.setProperty('--k', (cfg.taille / 100).toFixed(2));
  const scene = document.getElementById('scene');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const COULEURS = ['var(--accent)', '#ff5fa2', '#3da5ff', '#2ecc71', '#ffb02e', '#14b8a6'];

  /* ---------- Le sondage en cours ---------- */
  let s = null;   // { question, choix[], votes: Map(login → index), fin (ms), el, tic, fini }
  function lancer(question, choix, duree) {
    arreter(true);
    choix = choix.map((c) => c.trim().slice(0, 50)).filter(Boolean).slice(0, 6);
    if (choix.length < 2) choix = ['Oui', 'Non'];
    question = question.trim().slice(0, 120) || 'Votre verdict ?';
    const el = document.createElement('div');
    el.className = 'sondage';
    el.innerHTML = `
      <div class="tete"><span class="etiquette">Verdict</span><span class="chrono"><i></i><b>0:00</b></span></div>
      <div class="question">${esc(question)}</div>
      <div class="choix">${choix.map((c, i) => `
        <div class="ligne" style="--c:${COULEURS[i]}"><span class="num">!${i + 1}</span><span class="texte">${esc(c)}</span><span class="pct">0 %</span>
          <span class="fond"><i class="rempli"></i></span></div>`).join('')}</div>
      <div class="pied"><span class="aide">Vote dans le chat : ${choix.map((_, i) => `<b>!${i + 1}</b>`).join(' ')}</span><span class="total">0 vote</span></div>
      <div class="verdict"></div>`;
    scene.replaceChildren(el);
    s = { question, choix, votes: new Map(), fin: Date.now() + duree * 1000, duree, el, fini: false };
    s.tic = setInterval(tic, 250);
    tic(); compter();
    son([440, 660]);
  }
  function tic() {
    if (!s || s.fini) return;
    const reste = Math.max(0, s.fin - Date.now());
    const sec = Math.ceil(reste / 1000);
    s.el.querySelector('.chrono b').textContent = Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0');
    s.el.querySelector('.chrono i').style.setProperty('--p', (reste / (s.duree * 1000) * 100).toFixed(1) + '%');
    s.el.classList.toggle('presque', sec <= 5);
    if (!reste) terminer();
  }
  function compter() {
    if (!s) return;
    const n = s.choix.map(() => 0);
    for (const i of s.votes.values()) n[i]++;
    const total = s.votes.size;
    const max = Math.max(...n);
    s.el.querySelectorAll('.ligne').forEach((l, i) => {
      const pct = total ? Math.round((n[i] / total) * 100) : 0;
      l.querySelector('.pct').textContent = pct + ' %';
      l.querySelector('.rempli').style.width = (total ? (n[i] / total) * 100 : 0) + '%';
      l.classList.toggle('tete-course', total > 0 && n[i] === max);
    });
    s.el.querySelector('.total').textContent = total + (total > 1 ? ' votes' : ' vote');
    return { n, total, max };
  }
  function terminer() {
    if (!s || s.fini) return;
    s.fini = true;
    clearInterval(s.tic);
    const { n, total, max } = compter();
    const gagnants = n.map((v, i) => (v === max ? i : -1)).filter((i) => i >= 0);
    s.el.classList.add('fini');
    s.el.querySelector('.chrono b').textContent = 'Terminé';
    let texte;
    if (!total) texte = 'Personne n\'a voté…';
    else if (gagnants.length > 1) texte = 'Égalité ! ' + gagnants.map((i) => esc(s.choix[i])).join(' · ');
    else texte = '👑 ' + esc(s.choix[gagnants[0]]);
    if (total) s.el.querySelectorAll('.ligne').forEach((l, i) => l.classList.add(gagnants.includes(i) ? 'gagne' : 'perd'));
    s.el.querySelector('.verdict').innerHTML = `<small>Le chat a tranché</small>${texte}`;
    son(total ? [523, 659, 784] : [330, 262]);
    const el = s.el;
    s.sortie = setTimeout(() => { if (s && s.el === el) arreter(); }, cfg.apres * 1000);
  }
  function arreter(tout_de_suite) {
    if (!s) return;
    clearInterval(s.tic); clearTimeout(s.sortie);
    const el = s.el;
    s = null;
    if (tout_de_suite) { el.remove(); return; }
    el.classList.add('sort');
    setTimeout(() => el.remove(), 500);
  }
  function voter(login, i) {
    if (!s || s.fini || i < 0 || i >= s.choix.length) return;
    s.votes.set(login, i);
    compter();
  }

  /* Petits sons synthétisés (pas de fichier, pas de droits d'auteur) */
  let audio = null;
  function son(notes) {
    if (!cfg.vol) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const v = cfg.vol / 100, t0 = audio.currentTime + .02;
      notes.forEach((f, i) => {
        const o = audio.createOscillator(), g = audio.createGain(), t = t0 + i * .11;
        o.type = cfg.theme === 'retro' ? 'square' : 'triangle';
        o.frequency.setValueAtTime(f, t);
        g.gain.setValueAtTime(0, t);
        g.gain.linearRampToValueAtTime(.22 * v, t + .01);
        g.gain.exponentialRampToValueAtTime(.0001, t + .3);
        o.connect(g).connect(audio.destination);
        o.start(t); o.stop(t + .35);
      });
    } catch (e) { /* pas de son */ }
  }

  /* ---------- Les commandes du chat ---------- */
  // « !sondage 2m Question | A | B » : une durée au début est possible (30s, 2m, 90…)
  function analyserLancement(reste) {
    let duree = cfg.duree;
    const m = /^(\d{1,3})\s*(s|sec|m|min)?\s+/i.exec(reste);
    // Un petit nombre sans unité fait partie de la question (« 2 équipes ? »), pas de la durée
    if (m && (m[2] || Number(m[1]) >= 10)) {
      const n = Number(m[1]), u = (m[2] || 's').toLowerCase();
      duree = Math.min(900, Math.max(10, u.startsWith('m') ? n * 60 : n));
      reste = reste.slice(m[0].length);
    }
    const morceaux = reste.split('|');
    return { question: morceaux.shift() || '', choix: morceaux, duree };
  }
  function peutLancer(m) {
    const b = P.parseBadges(m.tags.badges);
    return b.includes('broadcaster') || b.includes('moderator') || (cfg.vip && b.includes('vip'));
  }
  function message(m) {
    const texte = (m.params[1] || '').trim();
    const bas = texte.toLowerCase();
    const login = m.tags.login || (m.prefix || '').split('!')[0];
    if (bas === cfg.cmd || bas.startsWith(cfg.cmd + ' ')) {
      if (!peutLancer(m)) return;
      const reste = texte.slice(cfg.cmd.length).trim();
      const mot = reste.toLowerCase();
      if (mot === 'fin' || mot === 'end') terminer();
      else if (mot === 'stop' || mot === 'annuler') arreter();
      else if (reste) { const l = analyserLancement(reste); lancer(l.question, l.choix, l.duree); }
      return;
    }
    const v = (cfg.sans ? /^!?([1-6])$/ : /^!([1-6])$/).exec(bas);
    if (v) voter(login, Number(v[1]) - 1);
  }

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
        else if (m.command === 'PRIVMSG') message(m);
      }
    };
    ws.onclose = () => { setTimeout(chat, retry); retry = Math.min(retry * 2, 30000); };
  }

  /* ---------- Démo et tests depuis la page de réglages ---------- */
  const dq = (q.get('dq') || '').trim();
  const dc = (q.get('dc') || '').split('|').map((c) => c.trim()).filter(Boolean);
  const EXEMPLE = dq && dc.length >= 2 ? { question: dq, choix: dc } : { question: 'On joue à quoi après ?', choix: ['Minecraft', 'Rocket League', 'Fortnite'] };
  function simuler(duree) {
    lancer(EXEMPLE.question, EXEMPLE.choix, duree);
    const poids = EXEMPLE.choix.map((_, i) => [5, 3, 2, 2, 1, 1][i]);
    const somme = poids.reduce((a, b) => a + b, 0);
    let k = 0;
    const el = s.el;
    const vote = () => {
      if (!s || s.el !== el || s.fini) return;
      let r = Math.random() * somme, i = 0;
      while (r > poids[i]) r -= poids[i++];
      voter('viewer' + k++, i);
      setTimeout(vote, 180 + Math.random() * 420);
    };
    setTimeout(vote, 500);
  }
  window.addEventListener('message', (e) => {
    const d = e.data;
    if (!d || !d.verdict) return;
    if (d.verdict === 'lancer') simuler(d.duree || 12);
    else if (d.verdict === 'fin') terminer();
  });

  if (cfg.demo) {
    const tour = Math.min(cfg.duree, cfg.apercu ? 10 : 20);
    const boucle = () => { simuler(tour); setTimeout(boucle, (tour + Math.min(cfg.apres, 6) + 1.5) * 1000); };
    setTimeout(boucle, cfg.apercu ? 300 : 1200);
  } else if (cfg.channel) chat();
  else if (!cfg.apercu) document.getElementById('hint').hidden = false;
})();
