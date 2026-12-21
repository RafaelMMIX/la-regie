/* Pssst — fait surgir tes messages (« Abonne-toi ! », « Rejoins le Discord »…) à des moments au hasard.
   Aucun compte, aucune connexion : marche sur Twitch, YouTube, Kick… Réglages lus dans l'URL. */
(function () {
  'use strict';
  const q = new URLSearchParams(location.search);
  const num = (k, d, min, max) => { const v = Number(q.get(k)); return q.has(k) && Number.isFinite(v) ? Math.min(max, Math.max(min, v)) : d; };
  const pick = (k, list, d) => (list.includes(q.get(k)) ? q.get(k) : d);

  const COINS = ['hg', 'hd', 'bg', 'bd'];
  const cfg = {
    messages: q.getAll('m').map((m) => m.trim()).filter(Boolean).slice(0, 30).map((m) => m.slice(0, 160)),
    min: num('min', 3, .25, 120),            // minutes entre deux bulles (au moins)
    max: num('max', 8, .25, 180),            // … et au plus
    duree: num('duree', 9, 3, 30),           // secondes à l'écran
    theme: pick('theme', ['rflh', 'bulles', 'neon', 'retro', 'minimal'], 'rflh'),
    pos: pick('pos', ['hasard', ...COINS], 'hasard'),
    accent: /^#[0-9a-f]{6}$/i.test(q.get('accent') || '') ? q.get('accent') : '#9147ff',
    taille: num('taille', 100, 50, 160),
    vol: num('vol', 40, 0, 100),
    chut: q.has('chut') ? q.get('chut').slice(0, 24) : 'Pssst…',
    demo: q.get('demo') === '1',
    apercu: q.get('apercu') === '1',
  };
  if (cfg.max < cfg.min) cfg.max = cfg.min;
  if (!cfg.messages.length && cfg.demo) cfg.messages = ['💜 Abonne-toi si tu kiffes le live !', '💬 Rejoins le Discord : lien en description', '⭐ Laisse un follow, ça m\'aide énormément'];

  const root = document.documentElement;
  root.dataset.theme = cfg.theme;
  root.style.setProperty('--accent', cfg.accent);
  root.style.setProperty('--k', (cfg.taille / 100).toFixed(2));
  const scene = document.getElementById('scene');
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  // Un emoji en début de message devient la grosse icône de la bulle
  const EMOJI = /^(\p{Extended_Pictographic}(?:\uFE0F|\u200D\p{Extended_Pictographic}|\p{Emoji_Modifier})*)\s*/u;

  // Ordre au hasard, sans répéter avant d'avoir tout montré
  let sac = [];
  function prochainMessage() {
    if (!sac.length) {
      sac = cfg.messages.map((_, i) => i).sort(() => Math.random() - .5);
      if (sac.length > 1 && sac[0] === dernierMsg) sac.push(sac.shift());
    }
    dernierMsg = sac.shift();
    return cfg.messages[dernierMsg];
  }
  let dernierMsg = -1, dernierCoin = '';
  function coin() {
    if (cfg.pos !== 'hasard') return cfg.pos;
    const choix = COINS.filter((c) => c !== dernierCoin);
    return (dernierCoin = choix[Math.floor(Math.random() * choix.length)]);
  }

  /* Petit son « pop » synthétisé (pas de fichier, pas de droits d'auteur) */
  let audio = null;
  function pop() {
    if (!cfg.vol) return;
    try {
      audio = audio || new (window.AudioContext || window.webkitAudioContext)();
      const t = audio.currentTime + .02, v = cfg.vol / 100;
      const o = audio.createOscillator(), g = audio.createGain();
      o.type = cfg.theme === 'retro' ? 'square' : 'sine';
      o.frequency.setValueAtTime(420, t);
      o.frequency.exponentialRampToValueAtTime(980, t + .09);
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(.35 * v, t + .012);
      g.gain.exponentialRampToValueAtTime(.0001, t + .22);
      o.connect(g).connect(audio.destination);
      o.start(t); o.stop(t + .25);
    } catch (e) { /* pas de son */ }
  }

  let minuteurSortie = null;
  function montrer(texte) {
    clearTimeout(minuteurSortie);
    const m = EMOJI.exec(texte);
    const emo = m ? m[1] : '';
    const corps = m ? texte.slice(m[0].length) : texte;
    const b = document.createElement('div');
    b.className = 'bulle c-' + coin();
    b.style.setProperty('--r', (Math.random() * 6 - 3).toFixed(1) + 'deg');
    b.innerHTML = `<div class="corps">${cfg.chut ? `<span class="chut">${esc(cfg.chut)}</span>` : ''}${emo ? `<span class="emo">${emo}</span>` : ''}<span class="txt">${esc(corps)}</span><i class="queue"></i></div>`;
    scene.replaceChildren(b);
    pop();
    minuteurSortie = setTimeout(() => { b.classList.add('sort'); setTimeout(() => b.remove(), 420); }, cfg.duree * 1000);
  }

  function attendreEtMontrer(premiere) {
    let attente;
    if (cfg.demo) attente = (premiere ? (cfg.apercu ? .4 : 1.5) : cfg.duree + 1.2) * 1000;
    else {
      const minutes = cfg.min + Math.random() * (cfg.max - cfg.min);
      attente = (premiere ? Math.max(20, minutes * 60 / 2) : minutes * 60) * 1000;   // la 1re arrive plus vite
    }
    setTimeout(() => { montrer(prochainMessage()); attendreEtMontrer(false); }, attente);
  }

  // Tests depuis la page de réglages
  window.addEventListener('message', (e) => {
    if (e.data && e.data.pssst && cfg.messages.length) montrer(prochainMessage());
  });

  if (!cfg.messages.length) { if (!cfg.apercu) document.getElementById('hint').hidden = false; }
  else attendreEtMontrer(true);
})();
