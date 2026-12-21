const $ = s => document.querySelector(s);
let minuteur;
function dire(texte) {
  const t = $('#toast');
  t.textContent = texte;
  t.classList.add('vu');
  clearTimeout(minuteur);
  minuteur = setTimeout(() => t.classList.remove('vu'), 2800);
}
function confettis() {
  const couleurs = ['#e8553d', '#f2b632', '#3f9b6c', '#3d6fd9', '#3e3428'];
  for (let i = 0; i < 80; i++) {
    const c = document.createElement('i');
    c.className = 'confetti';
    c.style.left = Math.random() * 100 + 'vw';
    c.style.background = couleurs[i % couleurs.length];
    c.style.animationDuration = 1.5 + Math.random() * 2 + 's';
    document.body.append(c);
    setTimeout(() => c.remove(), 3600);
  }
}

// Pages pas encore créées
document.querySelectorAll('[data-bientot]').forEach(a => a.addEventListener('click', e => {
  e.preventDefault();
  dire('Cette page arrive bientôt.');
}));

// Accueil : les lettres du logo s'écartent quand la souris passe, puis reviennent
(() => {
  const logo = $('#logo');
  const svg = logo?.querySelector('svg');
  if (!svg) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const couleurs = ['#e8553d', '#f2b632', '#3f9b6c', '#3d6fd9'];

  const lettres = [...svg.querySelectorAll('.lettre')].map((g, i) => {
    const b = g.getBBox();
    const decale = (g.firstElementChild.getAttribute('transform') || '').match(/translate\((\d+)/);
    const dx = decale ? +decale[1] : 0;
    return { g, i, cx: b.x + b.width / 2 + dx, cy: b.y + b.height / 2, x: 0, y: 0, r: 0, vx: 0, vy: 0, vr: 0 };
  });

  let souris = null, anime = false;

  // Position du pointeur en unités du dessin
  function versDessin(e) {
    const m = svg.getScreenCTM();
    if (!m) return null;
    const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    return { x: p.x, y: p.y };
  }

  function boucle() {
    let energie = 0;
    for (const l of lettres) {
      if (l.attente > 0) {                // arrivée : chaque lettre attend son tour
        l.attente--; energie += 1;
        l.g.setAttribute('transform', `translate(0 ${l.y}) rotate(${l.r} ${l.cx} ${l.cy})`);
        continue;
      }
      if (souris) {
        const dx = l.cx + l.x - souris.x, dy = l.cy + l.y - souris.y;
        const d = Math.hypot(dx, dy) || 1;
        const portee = 150;
        if (d < portee) {
          const f = (1 - d / portee) ** 2 * 5;
          l.vx += dx / d * f;
          l.vy += dy / d * f;
          l.vr += (dx > 0 ? 1 : -1) * f * .35;
        }
      }
      // Ressort qui ramène chaque lettre à sa place (sans les laisser partir trop loin)
      if (souris) { l.x = Math.max(-120, Math.min(120, l.x)); l.y = Math.max(-110, Math.min(110, l.y)); }
      l.vx = (l.vx - l.x * .07) * .82;
      l.vy = (l.vy - l.y * .07) * .82;
      l.vr = (l.vr - l.r * .07) * .82;
      l.x += l.vx; l.y += l.vy; l.r += l.vr;
      l.g.setAttribute('transform', `translate(${l.x.toFixed(2)} ${l.y.toFixed(2)}) rotate(${l.r.toFixed(2)} ${l.cx} ${l.cy})`);
      energie += Math.abs(l.x) + Math.abs(l.y) + Math.abs(l.r) + Math.abs(l.vx) + Math.abs(l.vy);
    }
    if (energie > .3 || souris) requestAnimationFrame(boucle);
    else {
      anime = false;
      lettres.forEach(l => { l.x = l.y = l.r = 0; l.g.removeAttribute('transform'); });
    }
  }
  const lancer = () => { if (!anime) { anime = true; requestAnimationFrame(boucle); } };

  if (!calme) {
    // Arrivée : les lettres tombent une par une (après la grande intro s'il y en a une)
    const tomber = () => {
      lettres.forEach(l => { l.y = -300; l.r = (l.i % 2 ? 1 : -1) * 20; l.attente = l.i * 5; });
      lancer();
    };
    if (document.documentElement.classList.contains('grande-intro')) document.addEventListener('rflh:intro-fin', tomber, { once: true });
    else tomber();

    const terrain = logo.closest('.terrain');
    terrain.addEventListener('pointermove', e => { souris = versDessin(e); lancer(); });
    terrain.addEventListener('pointerleave', () => souris = null);
    ['pointerup', 'pointercancel'].forEach(n => terrain.addEventListener(n, e => { if (e.pointerType !== 'mouse') souris = null; }));
  }

  // Un clic sur une lettre la fait sauter et changer de couleur
  let clics = 0;
  svg.addEventListener('click', e => {
    const g = e.target.closest('.lettre');
    if (!g) return;
    const l = lettres.find(x => x.g === g);
    const chemin = g.firstElementChild;
    chemin.style.fill = couleurs[(clics + l.i) % couleurs.length];
    setTimeout(() => chemin.style.fill = '', 700);
    if (!calme) { l.vy -= 28; l.vr += (Math.random() < .5 ? -1 : 1) * 25; lancer(); }
    if (++clics === 5) { confettis(); dire('Secret trouvé : le logo est chatouilleux.'); clics = 0; }
  });
})();

// Accueil : des formes de couleur, comme sur mes visuels.
// Sur toute la page sur ordi, seulement en haut sur téléphone.
// Chacune se balade à sa façon et s'écarte quand la souris passe trop près.
(() => {
  const terrain = $('.terrain');
  if (!terrain) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const couleurs = ['var(--jaune)', 'var(--bleu)', 'var(--rouge)', 'var(--vert)'];
  // Le haut de la page : x et y en % de l'écran, taille, couleur, angle, et carré ou pas (comme sur mes visuels)
  const haut = [[5, 11, 78, 78, 0, 0], [14, 5, 130, 40, 1, -16], [80, 8, 150, 44, 2, 14], [91, 36, 60, 60, 3, 0], [6, 52, 72, 72, 3, 22, true],
    [8, 82, 44, 44, 1, 0], [90, 76, 86, 86, 0, -18, true], [16, 87, 120, 36, 2, -8], [75, 89, 36, 36, 2, 45, true], [50, 4, 26, 26, 3, 0]];
  const tailles = [[70, 70, true], [44, 44], [28, 28], [130, 40], [56, 56, true], [100, 34], [60, 60], [150, 44], [34, 34, true]];

  const couche = document.createElement('div');
  couche.className = 'formes';
  couche.setAttribute('aria-hidden', 'true');
  document.body.prepend(couche);

  let formes = [], souris = null;
  const hasard = (a, b) => a + Math.random() * (b - a);

  function creer() {
    couche.innerHTML = '';
    couche.style.height = '0';
    formes = [];
    const ordi = innerWidth > 760;
    const k = Math.min(1, innerWidth / 1200);
    const t = terrain.getBoundingClientRect();
    const hautTerrain = t.top + scrollY;
    couche.style.height = (ordi ? document.documentElement.scrollHeight : hautTerrain + t.height) + 'px';

    const ajouter = (x, y, w, h, c, a, n, carre) => {
      const el = document.createElement('i');
      w = Math.max(w * .45, w * k); h = Math.max(h * .45, h * k);
      Object.assign(el.style, { left: x - w / 2 + 'px', top: y - h / 2 + 'px', width: w + 'px', height: h + 'px', background: couleurs[c] });
      el.style.setProperty('--n', n);
      if (carre) el.classList.add('carre');
      couche.append(el);
      formes.push({
        el, cx: x, cy: y, a, x: 0, y: 0, vx: 0, vy: 0, r: 0, vr: 0,
        // sa balade à elle : amplitude, vitesse et départ différents
        ax: hasard(10, 34), ay: hasard(10, 34), fx: hasard(.15, .45), fy: hasard(.15, .45),
        px: hasard(0, 7), py: hasard(0, 7), ar: hasard(8, 28), fr: hasard(.1, .35), pr: hasard(0, 7)
      });
    };

    haut.forEach(([x, y, w, h, c, a, carre], i) => ajouter(x / 100 * innerWidth, hautTerrain + y / 100 * t.height, w, h, c, a, i, carre));

    if (ordi && innerWidth >= 1160) {              // le reste de la page, dans les marges sur les côtés
      const fin = document.documentElement.scrollHeight - 80;
      const marge = Math.max(70, (innerWidth - 960) / 2);
      let y = hautTerrain + t.height + 60, i = 0;
      while (y < fin) {
        const gauche = i % 2 === 0;
        const [w, h, carre] = tailles[i % tailles.length];
        const x = gauche ? hasard(30, marge - 30) : innerWidth - hasard(30, marge - 30);
        ajouter(x, y, w, h, i % 4, hasard(-30, 30), 10 + i, carre);
        y += hasard(110, 190);
        i++;
      }
    }
  }

  function boucle(temps) {
    const s = temps / 1000;
    for (const f of formes) {
      // la cible : là où sa balade l'emmène en ce moment
      const bx = Math.sin(s * f.fx + f.px) * f.ax, by = Math.cos(s * f.fy + f.py) * f.ay;
      const br = f.a + Math.sin(s * f.fr + f.pr) * f.ar;
      if (souris) {
        const dx = f.cx + f.x - souris.x, dy = f.cy + f.y - souris.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < 150) {
          const force = (1 - d / 150) ** 2 * 6;
          f.vx += dx / d * force; f.vy += dy / d * force; f.vr += (dx > 0 ? 1 : -1) * force * 2;
        }
      }
      f.vx = (f.vx + (bx - f.x) * .04) * .9;
      f.vy = (f.vy + (by - f.y) * .04) * .9;
      f.vr = (f.vr + (br - f.r) * .04) * .9;
      f.x += f.vx; f.y += f.vy; f.r += f.vr;
      f.el.style.transform = `translate(${f.x.toFixed(1)}px, ${f.y.toFixed(1)}px) rotate(${f.r.toFixed(1)}deg)`;
    }
    requestAnimationFrame(boucle);
  }

  const demarrer = () => {
    creer();
    if (calme) formes.forEach(f => f.el.style.transform = `rotate(${f.a}deg)`);
  };
  if (document.readyState === 'complete') demarrer(); else addEventListener('load', demarrer);
  let attente;
  addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(creer, 250); });

  if (!calme) {
    addEventListener('pointermove', e => souris = { x: e.clientX + scrollX, y: e.clientY + scrollY });
    document.addEventListener('pointerleave', () => souris = null);
    addEventListener('pointerup', e => { if (e.pointerType !== 'mouse') souris = null; });
    requestAnimationFrame(boucle);
  }
})();

// Accueil : les chiffres du site, calculés en direct
(() => {
  if (typeof SITE === 'undefined' || !$('.chiffres')) return;
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const nombre = n => n.toLocaleString('fr-FR');

  // Un chiffre qui monte jusqu'à sa valeur
  function compter(el, fin, suffixe = '') {
    if (calme) { el.textContent = nombre(fin) + suffixe; return; }
    const debut = performance.now(), duree = 1400;
    const pas = t => {
      const p = Math.min(1, (t - debut) / duree);
      el.textContent = nombre(Math.round(fin * (1 - (1 - p) ** 3))) + suffixe;
      if (p < 1) requestAnimationFrame(pas);
    };
    requestAnimationFrame(pas);
  }

  // Le serveur compte tous les fichiers de code du site (stats-site.php) ;
  // s'il ne répond pas, le site lit lui-même sa petite liste de fichiers.
  async function calculer() {
    try {
      const r = await fetch('stats-site.php', { cache: 'no-cache' });
      const s = r.ok ? await r.json() : null;
      if (s && s.fichiers) {
        compter($('#stat-pages'), s.pages);
        compter($('#stat-lignes'), s.lignes);
        compter($('#stat-poids'), Math.round(s.octets / 1024), ' Ko');
        compter($('#stat-fichiers'), s.fichiers);
        if (s.maj) $('#stat-maj').textContent = new Date(s.maj).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
        return;
      }
    } catch (e) { /* on passe au plan B */ }
    let lignes = 0, octets = 0, dernier = 0, lus = 0;
    await Promise.all(SITE.fichiers.map(async f => {
      try {
        const r = await fetch(f, { cache: 'no-cache' });
        if (!r.ok) return;
        const texte = await r.text();
        lignes += texte.split('\n').filter(l => l.trim()).length;
        octets += new Blob([texte]).size;
        const modif = Date.parse(r.headers.get('Last-Modified') || '');
        if (modif > dernier) dernier = modif;
        lus++;
      } catch (e) {}
    }));
    if (!lus) return;
    const pages = SITE.fichiers.filter(f => f.endsWith('.html')).length;
    compter($('#stat-pages'), pages);
    compter($('#stat-lignes'), lignes);
    compter($('#stat-poids'), Math.round(octets / 1024), ' Ko');
    compter($('#stat-fichiers'), lus);
    if (dernier) $('#stat-maj').textContent = new Date(dernier).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short' });
  }

  // On compte quand les chiffres arrivent à l'écran
  const chiffres = $('.chiffres');
  if (!chiffres) return;
  if (!('IntersectionObserver' in window)) return calculer();
  const vu = new IntersectionObserver(e => {
    if (e[0].isIntersecting) { vu.disconnect(); calculer(); }
  }, { threshold: .3 });
  vu.observe(chiffres);
})();

// Accueil : mon entourage façon tableau d'enquêteur.
// Les polaroids sont punaisés en vrac sur du liège et reliés par des fils rouges.
// La disposition est tirée au hasard à chaque visite, et le tableau s'agrandit tout seul avec le nombre de potes.
(() => {
  const zone = $('#entourage');
  if (!zone) return;
  const liste = (typeof SITE !== 'undefined' && SITE.entourage) || [];
  if (!liste.length) { $('#entourage-bloc').hidden = true; return; }

  const melanger = tab => { const t = [...tab]; for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const entre = (a, b) => a + Math.random() * (b - a);
  const punaises = ['rouge', 'jaune', 'vert', 'bleu'];
  const SVG = 'http://www.w3.org/2000/svg';

  // Les fils rouges, dessinés par-dessus le liège
  const fils = document.createElementNS(SVG, 'svg');
  fils.setAttribute('class', 'tableau-fils');
  fils.setAttribute('aria-hidden', 'true');

  // La fiche « MOI » au milieu de l'enquête
  const moi = document.createElement('div');
  moi.className = 'tableau-moi';
  moi.setAttribute('aria-hidden', 'true');
  moi.innerHTML = '<span class="punaise rouge"></span><strong>MOI</strong><span>Rafael</span>';

  // Deux post-it pour l'ambiance
  const notes = ['Affaire classée&nbsp;?<br>Jamais.', 'Ils sont tous suce pets...', 'Fais genre t\'es detective', 'c\'est un d\'eux'].map(t => {
    const n = document.createElement('div');
    n.className = 'tableau-postit';
    n.setAttribute('aria-hidden', 'true');
    n.innerHTML = `<span class="punaise bleu"></span>${t}`;
    return n;
  });

  // Un polaroid par pote
  const cartes = liste.map(p => {
    const carte = document.createElement('div');
    carte.className = 'pote';
    const photo = document.createElement('span');
    photo.className = 'pote-photo';
    photo.textContent = (p.nom || '?').charAt(0).toUpperCase();
    const images = p.images || (p.image ? [p.image] : []);
    if (images[0]) {                                 // la photo, ou l'initiale si elle ne charge pas
      const img = document.createElement('img');
      img.src = images[0]; img.alt = ''; img.loading = 'lazy';
      img.addEventListener('error', () => img.remove());
      photo.append(img);
    }
    const nom = document.createElement('strong'); nom.textContent = p.nom;
    const role = document.createElement('span'); role.className = `pote-role ${p.couleur || 'jaune'}`; role.textContent = p.role || '';
    const punaise = document.createElement('span'); punaise.className = 'punaise';
    carte.append(punaise, photo, nom, role);
    if (images[1]) {                                 // une 2e photo : accrochée au coin avec un trombone
      carte.classList.add('double');
      const bis = document.createElement('span');
      bis.className = 'pote-bis';
      bis.innerHTML = '<span class="trombone"></span>';
      const img2 = document.createElement('img');
      img2.src = images[1]; img2.alt = ''; img2.loading = 'lazy';
      img2.addEventListener('error', () => bis.remove());
      bis.append(img2);
      carte.append(bis);
    }
    carte.donnees = p;
    carte.tabIndex = 0;                              // on peut l'ouvrir au clavier aussi
    carte.setAttribute('role', 'button');
    carte.setAttribute('aria-label', `${p.nom}, ${p.role || ''} : voir la carte en grand`);
    return carte;
  });

  // Range tout le monde sur le tableau : une grille cachée, mais chaque photo est décalée et penchée au hasard
  function disposer() {
    const large = zone.clientWidth;
    const telephone = large < 560;
    const colonnes = large >= 900 ? 5 : large >= 680 ? 4 : large >= 440 ? 3 : 2;
    const cellL = large / colonnes;
    const cellH = telephone ? 200 : 235;
    const elements = melanger([...cartes, moi, ...notes]);
    const lignes = Math.ceil(elements.length / colonnes);
    zone.style.height = `${lignes * cellH + 40}px`;
    zone.replaceChildren(fils, ...elements);

    const places = melanger([...Array(lignes * colonnes).keys()]).slice(0, elements.length).sort((x, y) => x - y);
    const centres = new Map();
    let bas = 0;
    elements.forEach((el, i) => {
      const c = places[i] % colonnes, l = Math.floor(places[i] / colonnes);
      const w = el.offsetWidth, h = el.offsetHeight;
      const x = c * cellL + cellL / 2 + entre(-.18, .18) * cellL;
      const y = l * cellH + cellH / 2 + 20 + entre(-.14, .14) * cellH;
      el.style.left = `${Math.max(6, Math.min(large - w - 6, x - w / 2))}px`;
      el.style.top = `${Math.max(14, y - h / 2)}px`;
      const angle = entre(-9, 9);
      el.style.rotate = `${angle.toFixed(1)}deg`;
      const punaise = el.querySelector('.punaise');
      if (el.classList.contains('pote')) punaise.className = `punaise ${punaises[Math.floor(Math.random() * 4)]}`;
      // la punaise tourne avec la photo : on calcule où elle se trouve vraiment
      const a = angle * Math.PI / 180, dy = 2 - h / 2;
      const cx = parseFloat(el.style.left) + w / 2, cy = parseFloat(el.style.top) + h / 2;
      centres.set(el, { x: cx - dy * Math.sin(a), y: cy + dy * Math.cos(a) });
      bas = Math.max(bas, parseFloat(el.style.top) + h);
    });
    zone.style.height = `${bas + 34}px`;              // le tableau s'agrandit pour que personne ne dépasse
    tendreFils(centres, Math.max(cellL, cellH));
  }

  // Les fils : chaque pote est relié à MOI ou à son voisin le plus proche
  function tendreFils(centres, cellule) {
    fils.replaceChildren();
    fils.setAttribute("viewBox", `0 0 ${zone.clientWidth} ${zone.clientHeight}`);
    const vus = new Set();
    const relier = (a, b) => {
      const cle = [cartes.indexOf(a), cartes.indexOf(b)].sort().join('-');
      if (a === b || vus.has(cle)) return;
      vus.add(cle);
      const p1 = centres.get(a), p2 = centres.get(b);
      const mx = (p1.x + p2.x) / 2, my = (p1.y + p2.y) / 2 + Math.hypot(p2.x - p1.x, p2.y - p1.y) * .12;   // le fil pend un peu
      const fil = document.createElementNS(SVG, 'path');
      fil.setAttribute('d', `M${p1.x} ${p1.y} Q${mx} ${my} ${p2.x} ${p2.y}`);
      fils.append(fil);
    };
    cartes.forEach(c => {
      const autres = cartes.filter(o => o !== c)
        .sort((o1, o2) => Math.hypot(centres.get(o1).x - centres.get(c).x, centres.get(o1).y - centres.get(c).y)
                        - Math.hypot(centres.get(o2).x - centres.get(c).x, centres.get(o2).y - centres.get(c).y));
      const d = o => Math.hypot(centres.get(o).x - centres.get(c).x, centres.get(o).y - centres.get(c).y);
      // pas de fils qui traversent tout le tableau : MOI seulement s'il est assez près, sinon le voisin
      if (!autres.length || (d(moi) < cellule * 1.6 && Math.random() < .7)) relier(c, moi);
      else relier(c, autres[0]);
    });
  }

  // Les fils se « tendent » petit à petit
  function animerFils(delai = 0) {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    [...fils.children].forEach((f, i) => {
      const l = f.getTotalLength();
      f.style.strokeDasharray = l;
      f.animate([{ strokeDashoffset: l }, { strokeDashoffset: 0 }], { duration: 500, delay: delai + i * 60, easing: 'ease-out', fill: 'backwards' });
    });
  }

  disposer();
  let attente;
  addEventListener('resize', () => { clearTimeout(attente); attente = setTimeout(disposer, 250); });
  // Une fois la police chargée, les polaroids ont leur vraie taille : on range à nouveau
  if (document.fonts) document.fonts.ready.then(disposer);
  new IntersectionObserver((e, o) => { if (e[0].isIntersecting) { o.disconnect(); animerFils(); } }, { threshold: .2 }).observe(zone);

  // ----- La carte en grand : elle vient au premier plan, et tout se remélange quand on la ferme -----
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const couleurs = ['rouge', 'jaune', 'vert', 'bleu'];
  let ouverte = null;

  function ouvrir(carte) {
    if (ouverte) return;
    const p = carte.donnees;
    const depart = carte.getBoundingClientRect();
    const fond = document.createElement('div');
    fond.className = 'zoom-fond';
    const fiche = document.createElement('div');
    fiche.className = `zoom ${p.couleur || ''}`;
    fiche.setAttribute('role', 'dialog');
    fiche.setAttribute('aria-modal', 'true');
    fiche.setAttribute('aria-label', p.nom);

    // Le texte, à gauche
    const texte = document.createElement('div');
    texte.className = 'zoom-texte';
    const titre = document.createElement('p');
    titre.className = 'zoom-titre';
    const nom = document.createElement('strong'); nom.textContent = p.nom;
    const role = document.createElement('span'); role.textContent = p.role || '';
    titre.append(nom, role);
    texte.append(titre);
    if (p.texte) { const d = document.createElement('p'); d.className = 'zoom-description'; d.textContent = p.texte; texte.append(d); }
    if ((p.liens || []).length) {
      const liens = document.createElement('p'); liens.className = 'personne-liens';
      p.liens.forEach(l => { const a = document.createElement('a'); a.href = l.url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = l.texte; liens.append(a); });
      texte.append(liens);
    }

    // La photo, à droite : un polaroid scotché, devant une forme qui tourne
    const photo = document.createElement('div');
    photo.className = 'zoom-photo';
    const autre = couleurs.filter(c => c !== p.couleur);
    photo.innerHTML = `<span class="zoom-forme ${autre[Math.floor(Math.random() * autre.length)]}"></span>`;
    const images = p.images || (p.image ? [p.image] : []);
    // Un polaroid par photo (au moins un, avec l'initiale si pas de photo)
    const polaroids = (images.length ? images : [null]).slice(0, 4).map((src, i) => {
      const pol = document.createElement('span');
      pol.className = 'zoom-polaroid';
      pol.innerHTML = '<span class="zoom-scotch"></span><span class="zoom-image"></span><span class="zoom-legende"></span>';
      pol.querySelector('.zoom-legende').textContent = images.length > 1 ? `${p.nom} ${i + 1}/${images.length}` : p.nom;
      const cadre = pol.querySelector('.zoom-image');
      cadre.textContent = (p.nom || '?').charAt(0).toUpperCase();
      if (src) {
        const img = document.createElement('img');
        img.src = src; img.alt = '';
        img.addEventListener('error', () => img.remove());
        cadre.append(img);
      }
      photo.append(pol);
      return pol;
    });
    // Plusieurs photos : posées en éventail, un clic sur celle de derrière la passe devant
    if (polaroids.length > 1) {
      photo.classList.add('eventail');
      const ranger = () => polaroids.forEach((pol, i) => { pol.style.setProperty('--rang', i); pol.style.zIndex = polaroids.length - i; });
      ranger();
      polaroids.forEach(pol => {
        pol.setAttribute('role', 'button');
        pol.tabIndex = 0;
        pol.setAttribute('aria-label', 'Passer cette photo devant');
        const devant = () => {
          const i = polaroids.indexOf(pol);
          if (i === 0) return;
          polaroids.splice(i, 1); polaroids.unshift(pol);
          ranger();
        };
        pol.addEventListener('click', e => { e.stopPropagation(); devant(); });
        pol.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); devant(); } });
      });
    }

    const fermer = document.createElement('button');
    fermer.className = 'zoom-fermer';
    fermer.type = 'button';
    fermer.setAttribute('aria-label', 'Fermer');
    fermer.textContent = '×';

    fiche.append(fermer, texte, photo);
    document.body.append(fond, fiche);
    document.documentElement.classList.add('zoom-ouvert');
    carte.style.visibility = 'hidden';
    ouverte = { carte, fond, fiche };

    // L'animation : la fiche part de la place exacte de la carte (technique « FLIP »)
    if (!calme) {
      const arrivee = fiche.getBoundingClientRect();
      const dx = (depart.left + depart.width / 2) - (arrivee.left + arrivee.width / 2);
      const dy = (depart.top + depart.height / 2) - (arrivee.top + arrivee.height / 2);
      fiche.animate([
        { transform: `translate(${dx}px, ${dy}px) scale(${depart.width / arrivee.width}, ${depart.height / arrivee.height}) rotate(${carte.style.rotate || '0deg'})` },
        { transform: 'translate(0, 0) scale(1.04) rotate(-1.5deg)', offset: .75 },
        { transform: 'none' }
      ], { duration: 550, easing: 'cubic-bezier(.2, .9, .3, 1)' });
      fond.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 300 });
      [titre, ...texte.children].slice(1).concat([photo]).forEach((el, i) => el.animate(
        [{ opacity: 0, transform: 'translateY(14px)' }, { opacity: 1, transform: 'none' }],
        { duration: 350, delay: 300 + i * 70, easing: 'ease-out', fill: 'backwards' }));
      titre.animate([{ opacity: 0, transform: 'translateX(-20px)' }, { opacity: 1, transform: 'none' }], { duration: 350, delay: 250, fill: 'backwards' });
      photo.animate([{ transform: 'scale(0) rotate(-30deg)' }, { transform: 'scale(1.1) rotate(4deg)', offset: .7 }, { transform: 'none' }],
        { duration: 600, delay: 350, easing: 'ease-out', fill: 'backwards' });
    }

    fermer.addEventListener('click', fermerFiche);
    fond.addEventListener('click', fermerFiche);
    fermer.focus();
  }

  async function fermerFiche() {
    if (!ouverte) return;
    const { carte, fond, fiche } = ouverte;
    ouverte = null;
    if (calme) {
      fond.remove(); fiche.remove();
      document.documentElement.classList.remove('zoom-ouvert');
      carte.style.visibility = '';
      disposer();
      carte.focus({ preventScroll: true });
      return;
    }

    // 1. La grande carte prend son élan, puis se plaque sur les autres
    const z = zone.getBoundingClientRect();
    const f = fiche.getBoundingClientRect();
    const cible = { x: z.left + z.width / 2, y: Math.min(z.top + z.height / 2, innerHeight * .6) };
    const dx = cible.x - (f.left + f.width / 2), dy = cible.y - (f.top + f.height / 2);
    fiche.querySelectorAll('.zoom-texte, .zoom-photo, .zoom-fermer').forEach(el => el.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, fill: 'forwards' }));
    await fiche.animate([
      { transform: 'none' },
      { transform: 'scale(1.08) rotate(-3deg)', offset: .3 },                       // l'élan
      { transform: `translate(${dx}px, ${dy}px) scale(.42) rotate(6deg)` }        // le plaquage
    ], { duration: 520, easing: 'cubic-bezier(.5, 0, .9, .4)', fill: 'forwards' }).finished;

    // 2. Le choc : tout tremble et les cartes s'envolent dans tous les sens
    carte.style.visibility = '';
    zone.animate([
      { transform: 'none' }, { transform: 'translate(-10px, 6px)' }, { transform: 'translate(9px, -7px)' },
      { transform: 'translate(-5px, 4px)' }, { transform: 'none' }
    ], { duration: 300 });
    fiche.animate([{ transform: `translate(${dx}px, ${dy}px) scale(.42) rotate(6deg)`, opacity: 1 },
      { transform: `translate(${dx}px, ${dy}px) scale(.55) rotate(6deg)`, opacity: 0 }], { duration: 220, fill: 'forwards' });
    fond.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 450, fill: 'forwards' });

    const centre = { x: cible.x, y: cible.y };
    fils.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 200, fill: 'forwards' });
    const volants = [...cartes, moi, ...notes];
    const envols = volants.map(c => {
      const r = c.getBoundingClientRect();
      let vx = r.left + r.width / 2 - centre.x, vy = r.top + r.height / 2 - centre.y;
      const n = Math.hypot(vx, vy) || 1;
      vx /= n; vy /= n;
      if (n < 40) { const a = Math.random() * Math.PI * 2; vx = Math.cos(a); vy = Math.sin(a); }
      const loin = 600 + Math.random() * 400;
      const tour = (Math.random() * 300 + 120) * (Math.random() < .5 ? -1 : 1);
      return c.animate([
        { transform: 'none', opacity: 1 },
        { transform: `translate(${vx * loin * .6}px, ${vy * loin * .6 - 100}px) rotate(${tour * .6}deg) scale(.9)`, opacity: 1, offset: .6 },
        { transform: `translate(${vx * loin}px, ${vy * loin - 60}px) rotate(${tour}deg) scale(.8)`, opacity: 0 }
      ], { duration: 600, easing: 'cubic-bezier(.2, .6, .4, 1)', fill: 'forwards' }).finished;
    });
    await Promise.all(envols);
    fond.remove(); fiche.remove();

    // 3. Nouvelle disposition : les cartes retombent du ciel, chacune à sa nouvelle place
    fils.getAnimations().forEach(a => a.cancel());
    disposer();
    animerFils(volants.length * 80 + 300);
    const enPlace = melanger(volants).map((c, i) => {
      c.getAnimations().forEach(a => a.cancel());
      const angle = Math.random() * Math.PI * 2;
      const loin = 700 + Math.random() * 300;
      const tour = (Math.random() * 240 + 60) * (Math.random() < .5 ? -1 : 1);
      return c.animate([
        { transform: `translate(${Math.cos(angle) * loin}px, ${Math.sin(angle) * loin * .6 - 300}px) rotate(${tour}deg) scale(.7)`, opacity: 0 },
        { transform: 'translate(0, 12px) rotate(-2deg) scale(1.04)', opacity: 1, offset: .75 },
        { transform: 'none', opacity: 1 }
      ], { duration: 700, delay: i * 80, easing: 'cubic-bezier(.2, .8, .3, 1)', fill: 'backwards' }).finished;
    });
    await Promise.all(enPlace);
    document.documentElement.classList.remove('zoom-ouvert');
    carte.focus({ preventScroll: true });
  }

  zone.addEventListener('click', e => {
    if (e.target.closest('a')) return;               // les liens « Voir sa chaîne » restent des liens
    const carte = e.target.closest('.pote');
    if (carte) ouvrir(carte);
  });
  zone.addEventListener('keydown', e => {
    if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('pote')) { e.preventDefault(); ouvrir(e.target); }
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') fermerFiche(); });
})();

// Accueil : les questions qu'on me pose, à partir de site-infos.js
(() => {
  const zone = $('#faq');
  if (!zone) return;
  const liste = (typeof SITE !== 'undefined' && SITE.faq) || [];
  if (!liste.length) { $('#faq-bloc').hidden = true; return; }
  const couleurs = ['rouge', 'jaune', 'vert', 'bleu'];
  liste.forEach((q, i) => {
    const bloc = document.createElement('article');
    bloc.className = 'question';
    bloc.style.rotate = `${((i * 53) % 5 - 2) * .4}deg`;
    const badge = document.createElement('span');
    badge.className = `question-badge ${couleurs[i % 4]}`;
    badge.setAttribute('aria-hidden', 'true');
    badge.textContent = '?';
    const insecable = t => (t || '').replace(/ ([?!:;])/g, '\u00a0$1');   // pas de « ? » tout seul en début de ligne
    const titre = document.createElement('h3'); titre.textContent = insecable(q.question);
    const rep = document.createElement('p'); rep.textContent = insecable(q.reponse);
    bloc.append(badge, titre, rep);
    if ((q.liens || []).length) {
      const liens = document.createElement('p'); liens.className = 'personne-liens';
      q.liens.forEach(l => {
        const a = document.createElement('a');
        a.href = l.url; a.textContent = l.texte;
        if (/^https?:/.test(l.url)) { a.target = '_blank'; a.rel = 'noopener'; }
        liens.append(a);
      });
      bloc.append(liens);
    }
    zone.append(bloc);
  });
})();

// Accueil : des petites surprises à des moments au hasard.
// Toutes les 7 à 16 secondes, un élément visible à l'écran fait une petite animation.
(() => {
  if (!$('.terrain')) return;
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const hasard = t => t[Math.floor(Math.random() * t.length)];
  const visible = el => {
    if (!el || !el.isConnected) return false;
    const r = el.getBoundingClientRect();
    return r.bottom > 60 && r.top < innerHeight - 40 && r.width > 0;
  };
  const visibles = sel => [...document.querySelectorAll(sel)].filter(visible);
  const libre = () => !document.documentElement.classList.contains('zoom-ouvert') && !document.documentElement.classList.contains('grande-intro');

  const surprises = [
    // Une lettre du logo fait un petit saut
    () => {
      const l = visibles('#logo .lettre').filter(g => !g.getAttribute('transform'));
      if (!l.length) return false;
      hasard(l).animate([
        { transform: 'none' }, { transform: 'translateY(-38px)', offset: .35 },
        { transform: 'translateY(6px)', offset: .7 }, { transform: 'none' }
      ], { duration: 700, easing: 'ease-out' });
    },
    // Toutes les lettres font la vague
    () => {
      const l = visibles('#logo .lettre').filter(g => !g.getAttribute('transform'));
      if (l.length < 7) return false;
      l.forEach((g, i) => g.animate([{ transform: 'none' }, { transform: 'translateY(-18px)' }, { transform: 'none' }],
        { duration: 420, delay: i * 70, easing: 'ease-in-out' }));
    },
    // Un polaroid du tableau tremble, comme s'il y avait un courant d'air
    () => {
      const p = visibles('#entourage .pote');
      if (!p.length) return false;
      hasard(p).animate([
        { transform: 'none' }, { transform: 'rotate(6deg)' }, { transform: 'rotate(-5deg)' },
        { transform: 'rotate(3deg)' }, { transform: 'rotate(-1deg)' }, { transform: 'none' }
      ], { duration: 1100, easing: 'ease-out' });
    },
    // Un post-it du tableau se soulève et retombe
    () => {
      const n = visibles('.tableau-postit');
      if (!n.length) return false;
      hasard(n).animate([
        { transform: 'none' }, { transform: 'translateY(-10px) rotate(-6deg) scale(1.05)', offset: .4 }, { transform: 'none' }
      ], { duration: 800, easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
    },
    // Un « ? » de la FAQ tourne sur lui-même
    () => {
      const q = visibles('.question-badge');
      if (!q.length) return false;
      hasard(q).animate([{ transform: 'none' }, { transform: 'rotate(360deg) scale(1.3)', offset: .7 }, { transform: 'rotate(360deg)' }],
        { duration: 800, easing: 'ease-in-out' });
    },
    // Une carte réseau fait coucou
    () => {
      const r = visibles('.reseau');
      if (!r.length) return false;
      hasard(r).animate([
        { transform: 'none' }, { transform: 'translateY(-12px) rotate(-3deg)', offset: .3 },
        { transform: 'translateY(0) rotate(2deg)', offset: .6 }, { transform: 'none' }
      ], { duration: 700, easing: 'ease-out' });
    },
    // Une icône réseau saute
    () => {
      const i = visibles('.reseau-icone');
      if (!i.length) return false;
      hasard(i).animate([{ transform: 'none' }, { transform: 'translateY(-14px) rotate(20deg)', offset: .4 }, { transform: 'none' }],
        { duration: 600, easing: 'cubic-bezier(.3, 1.6, .5, 1)' });
    },
    // Une carte de présentation se penche pour dire bonjour
    () => {
      const c = visibles('.presentation .carte');
      if (!c.length) return false;
      hasard(c).animate([{ transform: 'none' }, { transform: 'rotate(-4deg) scale(1.04)', offset: .4 }, { transform: 'none' }],
        { duration: 700, easing: 'ease-in-out' });
    },
    // Un avion en papier traverse l'écran
    () => {
      const avion = document.createElement('div');
      avion.className = 'avion-surprise';
      avion.setAttribute('aria-hidden', 'true');
      avion.innerHTML = '<svg viewBox="0 0 48 32"><path d="M2 16 46 2 30 30 22 19z" fill="#fffaf0" stroke="#3e3428" stroke-width="2.5" stroke-linejoin="round"/><path d="M22 19 46 2" fill="none" stroke="#3e3428" stroke-width="2"/></svg>';
      document.body.append(avion);
      const versDroite = Math.random() < .5;
      const y = innerHeight * (.2 + Math.random() * .5);
      const w = innerWidth;
      const pts = versDroite ? [-80, w * .3, w * .6, w + 80] : [w + 80, w * .7, w * .4, -80];
      avion.style.top = `${y}px`;
      if (!versDroite) avion.style.scale = '-1 1';
      avion.animate([
        { transform: `translate(${pts[0]}px, 0) rotate(${versDroite ? 8 : -8}deg)` },
        { transform: `translate(${pts[1]}px, -60px) rotate(${versDroite ? -12 : 12}deg)` },
        { transform: `translate(${pts[2]}px, 30px) rotate(${versDroite ? 15 : -15}deg)` },
        { transform: `translate(${pts[3]}px, -40px) rotate(${versDroite ? -6 : 6}deg)` }
      ], { duration: 4200, easing: 'ease-in-out' }).finished.then(() => avion.remove());
    }
  ];

  function prochaine() {
    setTimeout(() => {
      if (!document.hidden && libre()) {
        // on essaie quelques surprises au hasard jusqu'à en trouver une qui a quelque chose à l'écran
        for (const s of [...surprises].sort(() => Math.random() - .5)) if (s() !== false) break;
      }
      prochaine();
    }, 7000 + Math.random() * 9000);
  }
  prochaine();
})();

// Accueil : mes réseaux, à partir de site-infos.js
(() => {
  const zone = $('#reseaux');
  if (!zone) return;
  const liste = (typeof SITE !== 'undefined' && SITE.reseaux) || [];
  if (!liste.length) { $('#reseaux-bloc').hidden = true; return; }

  // Mes petites icônes, dessinées à la main (pas les logos officiels)
  const icones = {
    discord: '<path d="M5 6h14a2 2 0 0 1 2 2v7a2 2 0 0 1-2 2h-7l-4 3v-3H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><circle cx="9" cy="11.5" r="1.3" class="plein"/><circle cx="15" cy="11.5" r="1.3" class="plein"/>',
    twitch: '<rect x="3" y="4" width="18" height="13" rx="2"/><path d="M8 21h8M12 17v4"/><path d="M10 8.5v5l4.5-2.5z" class="plein"/>',
    youtube: '<rect x="2.5" y="5.5" width="19" height="13" rx="4"/><path d="M10 9v6l5-3z" class="plein"/>',
    tiktok: '<path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5"/><path d="M14 4c.5 2.5 2.5 4 5 4"/>',
    x: '<path d="M5 5l14 14M19 5L5 19"/>',
    github: '<path d="M8 8l-4 4 4 4M16 8l4 4-4 4M13.5 6l-3 12"/>',
    mail: '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="M3.5 7l8.5 6.5L20.5 7"/>'
  };

  liste.forEach((r, i) => {
    const li = document.createElement('li');
    const a = document.createElement('a');
    a.className = `reseau ${r.couleur || ''}`;
    a.href = r.url;
    if (/^https?:/.test(r.url)) { a.target = '_blank'; a.rel = 'noopener'; }
    a.style.rotate = `${((i * 37) % 7 - 3) * .7}deg`;   // chacun penche à sa façon
    a.innerHTML = `<svg class="reseau-icone" viewBox="0 0 24 24" aria-hidden="true">${icones[r.icone] || icones.mail}</svg>`;
    const nom = document.createElement('strong'); nom.textContent = r.nom;
    const pseudo = document.createElement('span'); pseudo.className = 'reseau-pseudo'; pseudo.textContent = r.pseudo || '';
    const texte = document.createElement('span'); texte.className = 'reseau-texte'; texte.textContent = r.texte || '';
    a.append(nom, pseudo, texte);
    if (r.direct) {
      const d = document.createElement('span');
      d.className = 'reseau-direct';
      d.dataset.direct = r.direct;
      a.append(d);
    }
    li.append(a);
    zone.append(li);
  });

  const ecrire = (type, texte, vif) => {
    const d = zone.querySelector(`[data-direct="${type}"]`);
    if (!d) return;
    d.textContent = texte;
    d.classList.toggle('vif', !!vif);
  };

  // Discord : membres et connectés
  if (zone.querySelector('[data-direct="discord"]')) {
    fetch('https://discord.com/api/v10/invites/Qcf6BAZJ5z?with_counts=true')
      .then(r => r.ok ? r.json() : null)
      .then(j => {
        if (!j || !j.approximate_member_count) return;
        const m = j.approximate_member_count, c = j.approximate_presence_count;
        ecrire('discord', `${m} membre${m > 1 ? 's' : ''}, ${c} en ligne`, c > 0);
      }).catch(() => {});
  }

  // Twitch : le badge EN LIVE prévient quand il sait
  const twitch = d => ecrire('twitch', d.enLive ? (d.jeu ? 'En live sur ' + d.jeu : 'En live maintenant') : 'Hors ligne', d.enLive);
  if (window.rflhLive) twitch(window.rflhLive);
  document.addEventListener('rflh:live', e => twitch(e.detail));
})();

// Accueil : la carte Python s'enfuit trois fois
(() => {
  const carte = $('#python-carte');
  if (!carte) return;
  const texte = $('#python-texte');
  const phrases = ['Raté.', 'Encore raté.', 'Bon, d\'accord. Mais juste pour la NSI.'];
  let fuites = 0;
  carte.addEventListener('pointerenter', () => {
    if (fuites >= 3) return;
    const sens = fuites % 2 ? 1 : -1;
    carte.style.translate = fuites < 2 ? `${sens * 40}px ${-8 - fuites * 6}px` : '0 0';
    carte.style.rotate = fuites < 2 ? `${sens * -4}deg` : '';
    texte.textContent = phrases[fuites++];
  });
})();

// Secret 2 : haut haut bas bas gauche droite gauche droite B A
const code = ['arrowup','arrowup','arrowdown','arrowdown','arrowleft','arrowright','arrowleft','arrowright','b','a'];
let saisie = [];
addEventListener('keydown', e => {
  saisie = [...saisie, e.key.toLowerCase()].slice(-code.length);
  if (saisie.join() === code.join()) {
    const actif = document.body.classList.toggle('disco');
    dire(actif ? 'Mode disco activé.' : 'Mode disco coupé.');
  }
});

// Page Moi : le bouton Python s'enfuit trois fois
let fuites = 0;
$('#python')?.addEventListener('click', e => {
  const avis = $('#avis');
  if (fuites < 3) {
    const sens = fuites % 2 ? -1 : 1;
    e.currentTarget.style.translate = `${sens * 70}px 0`;
    avis.textContent = ['Non merci.', 'Toujours pas.', 'Bon, d\'accord...'][fuites++];
  } else {
    e.currentTarget.style.translate = '0 0';
    avis.textContent = 'import motivation : module introuvable.';
    fuites = 0;
  }
});

// Page Moi : fenêtre de chaque jeu
const fenetre = $('#fenetre');
document.querySelectorAll('.jeu').forEach(jeu => jeu.addEventListener('click', () => {
  $('#fenetre-nom').textContent = jeu.textContent;
  $('#fenetre-info').textContent = jeu.dataset.info;
  $('#fenetre-heures').textContent = jeu.dataset.heures || '';
  $('#fenetre-heures').hidden = !jeu.dataset.heures;
  $('#fenetre-lien').href = jeu.dataset.lien;
  $('#fenetre-bandeau').className = `fenetre-titre ${jeu.dataset.couleur}`;
  fenetre.showModal();
}));
// Un clic à côté de la fenêtre la ferme
fenetre?.addEventListener('click', e => { if (e.target === fenetre) fenetre.close(); });

// Page Contact : copier le pseudo Discord
$('#copier')?.addEventListener('click', () => {
  const echec = () => dire('Copie impossible. Le pseudo est : rflhz');
  if (!navigator.clipboard) return echec();
  navigator.clipboard.writeText($('#pseudo').textContent)
    .then(() => dire('Pseudo copié.'), echec);
});


// Le menu : catégories qui s'ouvrent, et burger sur téléphone
(() => {
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('menu');
  if (!burger || !menu) return;
  const titres = menu.querySelectorAll('.groupe-titre');

  const fermerCategories = (sauf) => titres.forEach(b => { if (b !== sauf) b.setAttribute('aria-expanded', 'false'); });

  titres.forEach(b => b.addEventListener('click', () => {
    const ouvert = b.getAttribute('aria-expanded') === 'true';
    fermerCategories(b);
    b.setAttribute('aria-expanded', String(!ouvert));
  }));
  document.addEventListener('click', e => { if (!e.target.closest('.groupe') && !menu.classList.contains('ouvert')) fermerCategories(); });

  function basculer(ouvrir, rendreFocus = true) {
    menu.classList.toggle('ouvert', ouvrir);
    document.body.classList.toggle('menu-ouvert', ouvrir);
    burger.setAttribute('aria-expanded', String(ouvrir));
    burger.setAttribute('aria-label', ouvrir ? 'Fermer le menu' : 'Ouvrir le menu');
    if (ouvrir) {
      const actif = menu.querySelector('.groupe.actif .groupe-titre');   // on ouvre la catégorie de la page affichée
      if (actif) actif.setAttribute('aria-expanded', 'true');
      setTimeout(() => { const l = menu.querySelector('.menu-lien'); if (l) l.focus({ preventScroll: true }); }, 450);
    } else {
      fermerCategories();
      if (rendreFocus) burger.focus();
    }
  }

  burger.addEventListener('click', () => basculer(!menu.classList.contains('ouvert')));
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (menu.classList.contains('ouvert')) basculer(false); else fermerCategories();
  });
  menu.addEventListener('click', e => { if (e.target.closest('a') && menu.classList.contains('ouvert')) basculer(false, false); });
  matchMedia('(min-width: 761px)').addEventListener('change', e => { if (e.matches && menu.classList.contains('ouvert')) basculer(false, false); });
})();


// Accueil : la grande intro, seulement quand on arrive sur le site
(() => {
  const html = document.documentElement;
  if (!html.classList.contains('grande-intro')) return;
  const svg = document.querySelector('#logo svg');
  const couleurs = ['var(--rouge)', 'var(--jaune)', 'var(--vert)', 'var(--bleu)'];

  const e = document.createElement('div');
  e.className = 'transition intro-ecran';
  e.setAttribute('aria-hidden', 'true');
  let formes = '';
  for (let i = 0; i < 12; i++) {
    const angle = i / 12 * Math.PI * 2 + Math.random() * .4;
    const loin = 34 + Math.random() * 14;                     // en vmin, depuis le centre
    const large = i % 3 === 0;
    formes += `<i style="--dx:${(Math.cos(angle) * loin).toFixed(1)}vmin;--dy:${(Math.sin(angle) * loin * .8).toFixed(1)}vmin;`
            + `--r:${Math.round(Math.random() * 80 - 40)}deg;--c:${couleurs[i % 4]};--n:${i};`
            + `width:${large ? 9 : 4.5}vmin;height:4.5vmin"></i>`;
  }
  e.innerHTML = '<div class="transition-bandes"><i></i><i></i><i></i><i></i><i></i></div>'
    + `<div class="intro-formes">${formes}</div>`
    + `<div class="intro-centre"><div class="intro-logo">${svg ? svg.outerHTML : ''}</div><p class="intro-sous">${html.classList.contains('depuis-ancien') ? 'Bienvenue sur le nouveau site !' : 'le site de Rafael'}</p></div>`;
  document.body.appendChild(e);

  let fini = false;
  const finir = () => {
    if (fini) return;
    fini = true;
    e.classList.replace('couvert', 'sortie');
    e.style.pointerEvents = 'none';
    html.classList.remove('grande-intro', 'depuis-ancien');
    document.dispatchEvent(new Event('rflh:intro-fin'));
    setTimeout(() => e.remove(), 900);
  };

  e.offsetWidth;                                  // l'écran crème s'affiche avant d'animer
  requestAnimationFrame(() => {
    e.classList.add('couvert');                    // les bandes arrivent, puis le logo et les formes
    setTimeout(finir, 2300);
  });
  addEventListener('keydown', finir, { once: true });  // une touche ou un clic pour passer
  e.addEventListener('pointerdown', finir);
  e.style.pointerEvents = 'auto';
})();


// Transitions entre les pages, façon transition de live
(() => {
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const logo = new URL('img/logo.svg', document.currentScript ? document.currentScript.src : location.href).href;
  let rideau = null;

  // Tropical Pub a sa propre transition : la jungle s'ouvre, les feuilles arrivent de partout, l'enseigne s'allume
  const racine = new URL('.', document.currentScript ? document.currentScript.src : location.href).href;
  const tropical = url => url.startsWith(racine + 'tropicalpub/');
  // raclette.html a la sienne aussi : une nappe de fromage fondu qui coule sur l'écran
  // studio.html : des blocs façon Roblox tombent et le logo de rflh Studio arrive au milieu
  // regie/ (La Régie, mes outils pour streamers) : une mosaïque d'écrans s'allume, puis la télé s'éteint à l'arrivée
  const regie = url => url.startsWith(racine + 'regie/') || url.startsWith(racine + 'queuebeat/');   // QueueBeat fait partie de La Régie
  const variante = url => (tropical(url) ? 'tropical' : regie(url) ? 'regie' : url.startsWith(racine + 'raclette.html') ? 'fromage' : url.startsWith(racine + 'studio.html') ? 'studio' : '');
  const ECRANS = ['var(--rouge)', '#9147ff', 'var(--jaune)', 'var(--bleu)', '#ff5fa2', 'mire', 'var(--vert)', 'var(--creme)', '#9147ff', 'var(--rouge)', 'var(--bleu)', 'var(--jaune)'];
  const ICONE_REGIE = '<svg viewBox="0 0 256 256" aria-hidden="true"><rect x="23.56" y="23.56" width="226" height="226" rx="54.239999999999995" fill="#9147ff"/><rect x="15.65" y="15.65" width="214.7" height="214.7" rx="54.239999999999995" fill="#f5ead9" stroke="#3e3428" stroke-width="11.3"/><line x1="77.8" y1="55.2" x2="77.8" y2="190.8" stroke="#3e3428" stroke-width="11.3" stroke-linecap="round"/><line x1="123.0" y1="55.2" x2="123.0" y2="190.8" stroke="#3e3428" stroke-width="11.3" stroke-linecap="round"/><line x1="168.2" y1="55.2" x2="168.2" y2="190.8" stroke="#3e3428" stroke-width="11.3" stroke-linecap="round"/><g class="curseur c1"><rect x="58.589999999999996" y="137.69" width="38.42" height="24.86" rx="5.65" fill="#9147ff" stroke="#3e3428" stroke-width="6.779999999999999"/><line x1="65.36999999999999" y1="150.12" x2="90.22999999999999" y2="150.12" stroke="#3e3428" stroke-width="4.068"/></g><g class="curseur c2"><rect x="103.78999999999999" y="69.89000000000001" width="38.42" height="24.86" rx="5.65" fill="#ff5fa2" stroke="#3e3428" stroke-width="6.779999999999999"/><line x1="110.57" y1="82.32000000000001" x2="135.43" y2="82.32000000000001" stroke="#3e3428" stroke-width="4.068"/></g><g class="curseur c3"><rect x="148.98999999999998" y="115.09" width="38.42" height="24.86" rx="5.65" fill="#ffd23f" stroke="#3e3428" stroke-width="6.779999999999999"/><line x1="155.76999999999998" y1="127.52000000000001" x2="180.63" y2="127.52000000000001" stroke="#3e3428" stroke-width="4.068"/></g></svg>';
  const BLOCS = [['6%', '8%', 13, -18, 'rouge'], ['78%', '6%', 16, 20, 'bleu'], ['18%', '64%', 12, 24, 'vert'], ['84%', '58%', 14, -14, 'rouge'],
                 ['40%', '2%', 9, 12, 'creme'], ['62%', '76%', 11, -26, 'creme'], ['2%', '40%', 10, 30, 'bleu'], ['90%', '32%', 9, -8, 'vert'],
                 ['30%', '82%', 8, 16, 'rouge'], ['70%', '22%', 7, 34, 'creme']];
  const TUILE = '<svg viewBox="0 0 256 256" aria-hidden="true"><rect x="8" y="8" width="240" height="240" rx="40" fill="#3e3428"/>'
              + '<path transform="translate(62 42) scale(.85)" fill="#f5ead9" d="M0 0H72C112 0 136 27 136 63C136 89 124 108 106 118L136 200H82L61 128H54V200H0Z"/>'
              + '<circle cx="190" cy="190" r="22" fill="#e8553d"/></svg>';

  // Une nappe de fromage : le bord du bas fait des coulures, toutes différentes à chaque fois
  function nappe(couleur, trous) {
    const W = 1000, BAS = 720;
    let d = 'M0 40';
    for (let x = 0; x < W; x += 125) d += ` Q${x + 62} ${10 + Math.random() * 25} ${x + 125} 40`;   // le haut, un peu ondulé
    d += ` V${BAS}`;
    let bord = `M${W} ${BAS}`;
    for (let x = W; x > 0;) {
      const w = 45 + Math.random() * 70, L = Math.random() < .25 ? 10 + Math.random() * 20 : 40 + Math.random() * 230;
      const a = x - w;
      const morceau = ` C${x - w * .12} ${BAS} ${x - w * .26} ${BAS + L * .55} ${x - w * .3} ${BAS + L}`
        + ` C${x - w * .34} ${BAS + L + 24} ${x - w * .62} ${BAS + L + 24} ${x - w * .66} ${BAS + L}`
        + ` C${x - w * .72} ${BAS + L * .55} ${x - w * .88} ${BAS} ${Math.max(0, a)} ${BAS}`;
      d += morceau; bord += morceau;
      x = a;
    }
    d += ' Z';
    // Les trous sont posés à part, pour rester bien ronds même sur un écran étroit
    let rond = '';
    if (trous) for (let i = 0; i < 14; i++) {
      rond += `<i class="fr-trou" style="left:${(4 + Math.random() * 92).toFixed(1)}%;top:${(9 + Math.random() * 58).toFixed(1)}%;--t:${(1.5 + Math.random() * 4).toFixed(1)}vmax"></i>`;
    }
    return `<svg viewBox="0 0 1000 1000" preserveAspectRatio="none"><path d="${d}" fill="${couleur}"/>`
      + `<path d="${bord}" fill="none" stroke="#3e3428" stroke-width="5" vector-effect="non-scaling-stroke" stroke-linejoin="round"/></svg>${rond}`;
  }
  const POELON = '<svg class="fr-poelon" viewBox="0 0 120 90" aria-hidden="true">'
    + '<path class="fr-vapeur" d="M40 22q-6-8 0-14t0-14M60 20q-6-8 0-14t0-14M80 22q-6-8 0-14t0-14" fill="none" stroke="#3e3428" stroke-width="4" stroke-linecap="round"/>'
    + '<path d="M22 40q4-14 18-12 8-10 22-4 14-6 24 6 14 0 14 12l-4 4q2 14-6 18-2-10-6-6l-62 2q-4 0-4-6z" fill="#ffd25e" stroke="#3e3428" stroke-width="4" stroke-linejoin="round"/>'
    + '<path d="M14 44h80l-8 22q-2 6-8 6H30q-6 0-8-6z" fill="#4a4a4f" stroke="#3e3428" stroke-width="4" stroke-linejoin="round"/>'
    + '<path d="M94 48l22-4" stroke="#3e3428" stroke-width="11" stroke-linecap="round"/><path d="M94 48l22-4" stroke="#c07a3c" stroke-width="5" stroke-linecap="round"/></svg>';
  const JUNGLE = "<svg width=\"0\" height=\"0\" style=\"position:absolute\"><defs><symbol id=\"t-fronde\" viewBox=\"-10 0 360 320\" overflow=\"visible\"><path d=\"M15.4 143.1Q45.2 178.1 82.8 212.5Q53 165.5 15.4 143.1ZM15.4 143.1Q31.5 114 33.1 93.6Q17 110.7 15.4 143.1ZM30.7 137Q62.3 177.1 102.7 216.1Q71.1 164.1 30.7 137ZM30.7 137Q49.7 106.3 53.6 83.6Q34.6 102.2 30.7 137ZM46 131.6Q78.6 176.4 121 219.9Q88.4 163.2 46 131.6ZM46 131.6Q68.1 100 74.4 75.4Q52.3 95 46 131.6ZM61.2 127Q93.9 176 137.5 223.7Q104.8 162.7 61.2 127ZM61.2 127Q86.3 95.1 95.3 69.1Q70.1 89.1 61.2 127ZM76.2 123.2Q108.4 175.9 152.5 227.1Q120.3 162.5 76.2 123.2ZM76.2 123.2Q104.4 91.5 116.1 64.8Q87.9 84.5 76.2 123.2ZM91.2 120.1Q122 175.8 165.8 230.2Q135 162.6 91.2 120.1ZM91.2 120.1Q122.3 89.3 136.6 62.4Q105.6 81.3 91.2 120.1ZM106.2 117.8Q134.9 175.7 177.7 232.6Q148.9 162.8 106.2 117.8ZM106.2 117.8Q139.8 88.4 156.6 61.9Q123 79.3 106.2 117.8ZM121 116.3Q147.2 175.5 188.4 234.3Q162.2 163.1 121 116.3ZM121 116.3Q156.8 88.8 175.9 63.2Q140.2 78.7 121 116.3ZM135.7 115.5Q158.9 175.2 197.9 235.1Q174.7 163.4 135.7 115.5ZM135.7 115.5Q173.2 90.4 194.4 66.1Q156.9 79.2 135.7 115.5ZM150.4 115.5Q170.2 174.7 206.6 234.9Q186.8 163.7 150.4 115.5ZM150.4 115.5Q189 93.1 211.7 70.5Q173.2 81 150.4 115.5ZM165 116.2Q181.3 174.1 214.7 233.8Q198.5 163.9 165 116.2ZM165 116.2Q204.1 96.7 227.9 76.2Q188.9 83.8 165 116.2ZM179.5 117.8Q192.2 173.4 222.5 231.7Q209.8 164.1 179.5 117.8ZM179.5 117.8Q218.4 101.2 242.9 83Q203.9 87.5 179.5 117.8ZM193.9 120.1Q203 172.5 230.1 228.8Q221 164.3 193.9 120.1ZM193.9 120.1Q232 106.5 256.5 90.7Q218.4 92.2 193.9 120.1ZM208.3 123.1Q214 171.7 237.8 225.1Q232.1 164.5 208.3 123.1ZM208.3 123.1Q244.9 112.5 268.8 99.1Q232.2 97.7 208.3 123.1ZM222.5 126.9Q225.2 170.9 245.9 220.8Q243.2 164.8 222.5 126.9ZM222.5 126.9Q257 119 279.9 108Q245.4 103.9 222.5 126.9ZM236.7 131.5Q236.6 170.4 254.4 216.2Q254.5 165.3 236.7 131.5ZM236.7 131.5Q268.5 126 289.7 117.3Q257.9 110.8 236.7 131.5ZM250.8 136.8Q248.4 170.2 263.6 211.4Q265.9 166.1 250.8 136.8ZM250.8 136.8Q279.4 133.4 298.6 126.7Q269.9 118.2 250.8 136.8ZM264.8 142.9Q260.6 170.4 273.4 206.7Q277.6 167.3 264.8 142.9ZM264.8 142.9Q289.9 141.2 306.5 136.3Q281.5 126.1 264.8 142.9ZM278.7 149.8Q273.2 171.2 284 202.4Q289.5 169 278.7 149.8ZM278.7 149.8Q299.9 149.3 313.8 146Q292.6 134.5 278.7 149.8ZM292.6 157.4Q286.1 172.7 295.3 198.6Q301.7 171.3 292.6 157.4ZM292.6 157.4Q309.7 157.7 320.5 155.7Q303.4 143.4 292.6 157.4ZM306.3 165.8Q299.4 175.1 307.4 195.7Q314.3 174.4 306.3 165.8ZM306.3 165.8Q319.4 166.6 326.9 165.5Q313.9 152.7 306.3 165.8Z\" fill=\"currentColor\" style=\"stroke:var(--trait)\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M0 150Q170 70 320 175\" fill=\"none\" style=\"stroke:var(--trait,#3e3428)\" stroke-width=\"6\" stroke-linecap=\"round\"/><\/symbol><symbol id=\"t-monstera\" viewBox=\"0 0 300 300\" overflow=\"visible\"><path d=\"M150 107.7 L151.1 107.7 L152.2 107.7 L153.3 107.6 L154.5 107.5 L160.2 72.6 L162.3 72.3 L164.4 72 L166.6 71.7 L168.9 71.4 L171.2 71 L173.5 70.7 L175.9 70.3 L178.4 69.9 L180.9 69.5 L183.5 69.1 L186.2 68.7 L188.9 68.3 L191.8 68 L194.7 67.7 L197.6 67.5 L200.7 67.3 L203.8 67.2 L207 67.1 L210.2 67.1 L213.5 67.3 L215.8 68.7 L205.7 84.7 L194.4 100.7 L187.6 110.3 L204.7 95.3 L223.1 80.6 L237.6 71.2 L241 72.2 L244.5 73.5 L247.9 74.9 L251.3 76.4 L254.7 78.1 L258 79.9 L261.2 81.9 L264.3 84 L267.3 86.3 L270.3 88.7 L273.1 91.3 L275.8 94 L278.4 96.8 L260.8 107.5 L239.6 118.3 L217.6 128 L242.4 122.6 L267.7 118.5 L290.6 116.2 L292.1 119.8 L293.3 123.4 L294.5 127.1 L295.4 130.9 L296.2 134.6 L296.8 138.5 L297.2 142.3 L297.4 146.1 L297.5 150 L297.4 153.9 L297.2 157.7 L296.8 161.6 L296.2 165.4 L295.5 169.2 L294.6 172.9 L287.3 175.4 L263.9 174.2 L240.8 171.8 L235.5 172.9 L256 181.4 L276 190.9 L284.3 197.6 L282.3 200.8 L280.2 203.9 L277.9 207 L275.6 209.9 L273.2 212.8 L270.6 215.5 L268 218.1 L265.3 220.6 L262.5 223.1 L259.7 225.4 L256.8 227.6 L253.8 229.6 L250.8 231.6 L247.7 233.5 L244.6 235.2 L232.9 228.7 L217.8 217.8 L203.5 206.4 L208.4 214.8 L217.1 228.5 L224.9 242.5 L222.6 244.5 L219.4 245.5 L216.2 246.4 L213.1 247.2 L210 247.9 L206.9 248.5 L203.8 249.1 L200.7 249.6 L197.7 250 L194.7 250.4 L191.7 250.8 L188.8 251.1 L185.9 251.3 L183 251.6 L180.1 251.8 L177.3 251.9 L174.5 252.1 L171.7 252.2 L169 252.3 L166.2 252.3 L163.5 252.4 L160.8 252.4 L158.1 252.5 L155.4 252.5 L152.7 252.5 L150 252.5 L147.3 252.5 L144.6 252.5 L141.9 252.5 L139.2 252.4 L136.5 252.4 L133.8 252.3 L131 252.3 L128.3 252.2 L125.5 252.1 L122.7 251.9 L119.9 251.8 L117 251.6 L114.1 251.3 L111.2 251.1 L108.3 250.8 L105.3 250.4 L102.3 250 L99.3 249.6 L96.2 249.1 L93.1 248.5 L90 247.9 L86.9 247.2 L83.8 246.4 L80.6 245.5 L77.4 244.5 L75.1 242.5 L82.9 228.5 L91.6 214.8 L96.5 206.4 L82.2 217.8 L67.1 228.7 L55.4 235.2 L52.3 233.5 L49.2 231.6 L46.2 229.6 L43.2 227.6 L40.3 225.4 L37.5 223.1 L34.7 220.6 L32 218.1 L29.4 215.5 L26.8 212.8 L24.4 209.9 L22.1 207 L19.8 203.9 L17.7 200.8 L15.7 197.6 L24 190.9 L44 181.4 L64.5 172.9 L59.2 171.8 L36.1 174.2 L12.7 175.4 L5.4 172.9 L4.5 169.2 L3.8 165.4 L3.2 161.6 L2.8 157.7 L2.6 153.9 L2.5 150 L2.6 146.1 L2.8 142.3 L3.2 138.5 L3.8 134.6 L4.6 130.9 L5.5 127.1 L6.7 123.4 L7.9 119.8 L9.4 116.2 L32.3 118.5 L57.6 122.6 L82.4 128 L60.4 118.3 L39.2 107.5 L21.6 96.8 L24.2 94 L26.9 91.3 L29.7 88.7 L32.7 86.3 L35.7 84 L38.8 81.9 L42 79.9 L45.3 78.1 L48.7 76.4 L52.1 74.9 L55.5 73.5 L59 72.2 L62.4 71.2 L76.9 80.6 L95.3 95.3 L112.4 110.3 L105.6 100.7 L94.3 84.7 L84.2 68.7 L86.5 67.3 L89.8 67.1 L93 67.1 L96.2 67.2 L99.3 67.3 L102.4 67.5 L105.3 67.7 L108.2 68 L111.1 68.3 L113.8 68.7 L116.5 69.1 L119.1 69.5 L121.6 69.9 L124.1 70.3 L126.5 70.7 L128.8 71 L131.1 71.4 L133.4 71.7 L135.6 72 L137.7 72.3 L139.8 72.6 L145.5 107.5 L146.7 107.6 L147.8 107.7 L148.9 107.7 L150 107.7ZM157.5 206.4a11 6 0 1 0 22 0a11 6 0 1 0 -22 0ZM120.5 206.4a11 6 0 1 0 22 0a11 6 0 1 0 -22 0ZM157.5 93.6a11 6 0 1 0 22 0a11 6 0 1 0 -22 0ZM120.5 93.6a11 6 0 1 0 22 0a11 6 0 1 0 -22 0ZM199.3 213.6a8 5 0 1 0 16 0a8 5 0 1 0 -16 0ZM199.3 86.4a8 5 0 1 0 16 0a8 5 0 1 0 -16 0Z\" fill=\"currentColor\" fill-rule=\"evenodd\" style=\"stroke:var(--trait)\" stroke-width=\"3\" stroke-linejoin=\"round\"/><path d=\"M150 80 L150 270\" fill=\"none\" style=\"stroke:var(--trait,#3e3428)\" stroke-width=\"4\" stroke-linecap=\"round\"/><\/symbol><symbol id=\"t-hibiscus\" viewBox=\"0 0 100 100\" overflow=\"visible\"><g fill=\"#f0567a\" stroke=\"#3e3428\" stroke-width=\"3\" stroke-linejoin=\"round\"><path d=\"M50 50C30 34 28 8 50 4C72 8 70 34 50 50Z\" transform=\"rotate(0 50 50)\"/><path d=\"M50 50C30 34 28 8 50 4C72 8 70 34 50 50Z\" transform=\"rotate(72 50 50)\"/><path d=\"M50 50C30 34 28 8 50 4C72 8 70 34 50 50Z\" transform=\"rotate(144 50 50)\"/><path d=\"M50 50C30 34 28 8 50 4C72 8 70 34 50 50Z\" transform=\"rotate(216 50 50)\"/><path d=\"M50 50C30 34 28 8 50 4C72 8 70 34 50 50Z\" transform=\"rotate(288 50 50)\"/><\/g><circle cx=\"50\" cy=\"50\" r=\"9\" fill=\"#ffd56a\" stroke=\"#3e3428\" stroke-width=\"3\"/><path d=\"M50 50L66 26\" stroke=\"#3e3428\" stroke-width=\"3\" stroke-linecap=\"round\"/><circle cx=\"67\" cy=\"24\" r=\"4\" fill=\"#f2b632\" stroke=\"#3e3428\" stroke-width=\"2\"/><\/symbol><\/defs><\/svg><div class=\"tf-fond\"><\/div><svg class=\"tf\" style=\"left:-2%;top:8%;width:62vmax;--r:25deg;--r0:-40deg;--dx:-108vmax;--dy:-78vmax;--d:0.000s;color:#66be3d;\" viewBox=\"-10 0 360 320\"><use href=\"#t-fronde\"/><\/svg><svg class=\"tf\" style=\"left:102%;top:4%;width:62vmax;--r:155deg;--r0:220deg;--dx:108vmax;--dy:-78vmax;--d:0.025s;color:#1f9832;\" viewBox=\"-10 0 360 320\"><use href=\"#t-fronde\"/><\/svg><svg class=\"tf\" style=\"left:-2%;top:96%;width:62vmax;--r:-25deg;--r0:40deg;--dx:-108vmax;--dy:78vmax;--d:0.050s;color:#1f9832;\" viewBox=\"-10 0 360 320\"><use href=\"#t-fronde\"/><\/svg><svg class=\"tf\" style=\"left:102%;top:98%;width:62vmax;--r:205deg;--r0:140deg;--dx:108vmax;--dy:78vmax;--d:0.075s;color:#66be3d;\" viewBox=\"-10 0 360 320\"><use href=\"#t-fronde\"/><\/svg><svg class=\"tf\" style=\"left:6%;top:52%;width:40vmax;--r:-25deg;--r0:-90deg;--dx:-108vmax;--dy:0vmax;--d:0.100s;color:#0b7a33;\" viewBox=\"0 0 300 300\"><use href=\"#t-monstera\"/><\/svg><svg class=\"tf\" style=\"left:94%;top:50%;width:40vmax;--r:25deg;--r0:90deg;--dx:108vmax;--dy:0vmax;--d:0.125s;color:#0b7a33;\" viewBox=\"0 0 300 300\"><use href=\"#t-monstera\"/><\/svg><svg class=\"tf\" style=\"left:50%;top:-8%;width:56vmax;--r:95deg;--r0:30deg;--dx:0vmax;--dy:-108vmax;--d:0.150s;color:#26b43c;\" viewBox=\"-10 0 360 320\"><use href=\"#t-fronde\"/><\/svg><svg class=\"tf\" style=\"left:50%;top:108%;width:56vmax;--r:-85deg;--r0:-30deg;--dx:0vmax;--dy:108vmax;--d:0.175s;color:#26b43c;\" viewBox=\"-10 0 360 320\"><use href=\"#t-fronde\"/><\/svg><svg class=\"tf\" style=\"left:28%;top:2%;width:30vmax;--r:170deg;--r0:90deg;--dx:-62vmax;--dy:-93vmax;--d:0.200s;color:#66be3d;\" viewBox=\"0 0 300 300\"><use href=\"#t-monstera\"/><\/svg><svg class=\"tf\" style=\"left:72%;top:98%;width:30vmax;--r:-10deg;--r0:-90deg;--dx:62vmax;--dy:93vmax;--d:0.225s;color:#66be3d;\" viewBox=\"0 0 300 300\"><use href=\"#t-monstera\"/><\/svg><svg class=\"tf\" style=\"left:18%;top:30%;width:9vmax;--r:10deg;--r0:-180deg;--dx:-78vmax;--dy:-46vmax;--d:0.250s;\" viewBox=\"0 0 100 100\"><use href=\"#t-hibiscus\"/><\/svg><svg class=\"tf\" style=\"left:84%;top:70%;width:8vmax;--r:-20deg;--r0:180deg;--dx:78vmax;--dy:46vmax;--d:0.275s;\" viewBox=\"0 0 100 100\"><use href=\"#t-hibiscus\"/><\/svg><svg class=\"tf\" style=\"left:72%;top:16%;width:6vmax;--r:30deg;--r0:120deg;--dx:62vmax;--dy:-78vmax;--d:0.300s;\" viewBox=\"0 0 100 100\"><use href=\"#t-hibiscus\"/><\/svg><svg class=\"tf\" style=\"left:26%;top:82%;width:7vmax;--r:-10deg;--r0:-120deg;--dx:-62vmax;--dy:78vmax;--d:0.325s;\" viewBox=\"0 0 100 100\"><use href=\"#t-hibiscus\"/><\/svg>";

  function creer(couvert, sorte) {
    const t = document.createElement('div');
    t.className = 'transition' + (couvert ? ' couvert' : '');
    t.setAttribute('aria-hidden', 'true');
    if (sorte === 'fromage') {
      t.classList.add('transition-fromage');
      t.innerHTML = `<div class="fr-nappe fr-dessous">${nappe('#e9a21f', false)}</div>`
                  + `<div class="fr-nappe fr-dessus">${nappe('#ffc93c', true)}</div>`
                  + `<div class="fr-enseigne">${POELON}<b>Raclette&nbsp;!</b></div>`;
    } else if (sorte === 'studio') {
      t.classList.add('transition-studio');
      t.innerHTML = '<div class="st-fond"></div>'
                  + BLOCS.map(([x, y, taille, r, c], i) => `<i class="st-bloc" style="--x:${x};--y:${y};--t:${taille}vmin;--r:${r}deg;--c:var(--${c});--d:${(i * .035).toFixed(3)}s"></i>`).join('')
                  + `<div class="st-enseigne"><span class="st-tuile">${TUILE}</span><b>rflh Studio</b></div>`;
    } else if (sorte === 'regie') {
      t.classList.add('transition-regie');
      t.innerHTML = '<div class="rg-scene"><div class="rg-mosaique">'
                  + ECRANS.map((c, i) => `<i class="rg-ecran${c === 'mire' ? ' rg-mire' : ''}${i === 5 ? ' rg-pgm' : ''}" style="--c:${c};--d:${((i * 7) % 12 * .025).toFixed(3)}s"></i>`).join('')
                  + `</div><div class="rg-enseigne"><span class="rg-logo">${ICONE_REGIE}</span><b>La Régie</b><small>● ANTENNE</small></div></div>`;
    } else if (sorte === 'tropical') {
      t.classList.add('transition-tropicale');
      t.innerHTML = JUNGLE
                  + '<div class="tf-enseigne"><img src="' + racine + 'tropicalpub/img/icone.webp" alt=""><b>Tropical</b><b>Pub</b></div>';
    } else {
      t.innerHTML = '<div class="transition-bandes"><i></i><i></i><i></i><i></i><i></i></div>'
                  + '<div class="transition-logo"><img src="' + logo + '" alt=""></div>';
    }
    document.body.appendChild(t);
    return t;
  }

  // Arrivée sur une page : on enlève le rideau
  function devoiler() {
    try { sessionStorage.removeItem('rflh-transition'); } catch (e) {}
    const arrivee = document.documentElement.classList.contains('arrivee');
    if (rideau) { rideau.remove(); rideau = null; }
    if (!arrivee) return;
    if (calme) { document.documentElement.classList.remove('arrivee'); return; }
    const t = creer(true, variante(location.href));
    t.offsetWidth;                                         // affiche l'état couvert avant d'animer
    document.documentElement.classList.remove('arrivee');
    requestAnimationFrame(() => {
      t.classList.add('sortie');
      setTimeout(() => t.remove(), 1500);
    });
  }
  devoiler();
  // Retour en arrière : la page peut revenir de la mémoire du navigateur, encore couverte
  addEventListener('pageshow', e => { if (e.persisted) { document.documentElement.classList.remove('arrivee'); if (rideau) { rideau.remove(); rideau = null; } } });

  // Départ : on couvre l'écran, puis on change de page
  document.addEventListener('click', e => {
    if (calme || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    const a = e.target.closest('a[href]');
    if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
    const url = new URL(a.href, location.href);
    if (url.origin !== location.origin || !/^https?:|^file:/.test(url.protocol)) return;
    if (url.pathname === location.pathname && url.search === location.search) return;   // ancre sur la même page
    e.preventDefault();
    try { sessionStorage.setItem('rflh-transition', '1'); } catch (er) {}
    rideau = creer(false, variante(url.href));
    if (e.clientX || e.clientY) { rideau.style.setProperty('--cx', e.clientX + 'px'); rideau.style.setProperty('--cy', e.clientY + 'px'); }
    rideau.offsetWidth;
    rideau.classList.add('couvert');
    setTimeout(() => { location.href = url.href; }, variante(url.href) ? 950 : 620);
  });
})();


// Badge « EN LIVE » : il apparaît tout seul quand je stream sur Twitch
(() => {
  const menu = document.querySelector('.menu');
  if (!menu) return;
  const CHAINE = 'rflhz';
  const LIEN = 'https://www.twitch.tv/' + CHAINE;
  const CLE = 'rflh-live';
  const force = new URLSearchParams(location.search).has('live');   // rflh.fr/?live pour voir le badge

  function afficher(enLive, jeu) {
    window.rflhLive = { enLive, jeu };
    document.dispatchEvent(new CustomEvent('rflh:live', { detail: window.rflhLive }));
    document.querySelectorAll('.live-badge').forEach(el => el.remove());
    const twitch = menu.querySelector('a[href*="twitch.tv"] small');
    if (twitch) twitch.textContent = enLive ? 'En live maintenant !' : 'Mes lives';
    if (!enLive) return;

    const titre = jeu ? 'En live sur ' + jeu : 'En live sur Twitch';
    const badge = (tag, classe) => {
      const el = document.createElement(tag);
      el.className = 'live-badge ' + classe;
      return el;
    };
    const lien = () => {
      const a = document.createElement('a');
      a.href = LIEN; a.target = '_blank'; a.rel = 'noopener';
      a.title = titre;
      a.innerHTML = '<span class="live-point" aria-hidden="true"></span>EN LIVE';
      a.setAttribute('aria-label', 'Je suis en live ! ' + titre + ' (Twitch)');
      return a;
    };

    const li = badge('li', 'live-ordi');          // dans le menu, sur ordi
    li.style.setProperty('--i', 5);
    li.append(lien());
    menu.append(li);

    const tel = lien();                            // à côté du burger, sur téléphone
    tel.className = 'live-badge live-tel';
    document.querySelector('.entete')?.append(tel);
  }

  async function verifier() {
    if (force) return afficher(true, 'un jeu (aperçu)');
    try {
      const cache = JSON.parse(sessionStorage.getItem(CLE) || 'null');
      if (cache && Date.now() - cache.t < 120000) return afficher(cache.live, cache.jeu);
    } catch (e) {}
    try {
      const txt = await fetch('https://decapi.me/twitch/uptime/' + CHAINE, { cache: 'no-store' }).then(r => r.ok ? r.text() : '');
      const live = !!txt && !/offline|error|not found/i.test(txt);
      let jeu = '';
      if (live) jeu = (await fetch('https://decapi.me/twitch/game/' + CHAINE, { cache: 'no-store' }).then(r => r.ok ? r.text() : '')).trim();
      try { sessionStorage.setItem(CLE, JSON.stringify({ t: Date.now(), live, jeu })); } catch (e) {}
      afficher(live, jeu);
    } catch (e) { /* pas de réseau : pas de badge */ }
  }

  verifier();
  setInterval(() => { try { sessionStorage.removeItem(CLE); } catch (e) {} verifier(); }, 120000);
})();

// Accueil : en décembre, un encart mène à la case du jour du calendrier de l'Avent
(() => {
  const encart = document.getElementById('avent-accueil');
  if (!encart) return;
  const d = new Date();
  if (d.getMonth() !== 11) return;
  const j = d.getDate();
  if (j <= 24) {
    document.getElementById('avent-accueil-case').textContent = j;
    document.getElementById('avent-accueil-texte').textContent = j === 24
      ? 'Dernière case, la plus grosse. Joyeux Noël !'
      : `La case ${j} est ouverte. Plus que ${24 - j} jour${24 - j > 1 ? 's' : ''} avant Noël.`;
  } else {
    document.getElementById('avent-accueil-case').textContent = '🎄';
    document.getElementById('avent-accueil-texte').textContent = 'Toutes les cases sont ouvertes : rattrape celles que tu as ratées.';
  }
  encart.hidden = false;
})();

// Le compte : un bouton « Se connecter » avec Discord en haut de chaque page.
// window.compteRflh donne aux autres scripts la personne connectée (ou null).
window.compteRflh = (() => {
  const racine = new URL('.', document.currentScript ? document.currentScript.src : location.href).href;
  const page = racine + 'compte/';
  const CLE = 'rflh-compte';
  const DISCORD = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20 5.3A17 17 0 0 0 15.8 4l-.5 1a15.6 15.6 0 0 0-6.6 0l-.5-1A17 17 0 0 0 4 5.3C1.4 9.2.7 13 1 16.8a17 17 0 0 0 5.2 2.6l1.1-1.8-1.8-.9.5-.4a12 12 0 0 0 12 0l.5.4-1.8.9 1.1 1.8a17 17 0 0 0 5.2-2.6c.4-4.4-.7-8.2-3-11.5zM8.7 14.5c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2zm6.6 0c-1 0-1.8-.9-1.8-2s.8-2 1.8-2 1.8.9 1.8 2-.8 2-1.8 2z"/></svg>';
  const ROBLOX = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M5.2 1.5 22.5 5.2 18.8 22.5 1.5 18.8Zm5.4 7.4-.9 4.2 4.2.9.9-4.2Z"/></svg>';
  const PROFIL = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4.5" fill="currentColor"/><path fill="currentColor" d="M3.5 21c.8-4.4 4.3-7 8.5-7s7.7 2.6 8.5 7z"/></svg>';
  const menu = document.querySelector('.entete .menu');
  let ordi = null, tel = null;

  function bouton(classe) {
    const a = document.createElement('a');
    a.className = classe;
    a.href = page;
    if (location.href.startsWith(page)) a.setAttribute('aria-current', 'page');
    return a;
  }
  function afficher(infos) {
    if (!menu || !infos || !infos.ouvert) { ordi?.parentElement.remove(); tel?.remove(); ordi = tel = null; return; }
    if (!ordi) {
      const li = document.createElement('li');
      li.className = 'compte-li';
      ordi = bouton('compte-bouton');
      li.append(ordi);
      menu.append(li);
      tel = bouton('compte-bouton compte-tel');
      document.querySelector('.entete').append(tel);
    }
    const u = infos.connecte ? infos.utilisateur : null;
    for (const a of [ordi, tel]) {
      a.classList.toggle('connecte', !!u);
      a.replaceChildren();
      a.href = page;
      if (u) {
        const img = document.createElement('img');
        img.src = u.avatar;
        img.alt = '';
        img.width = img.height = 30;
        img.referrerPolicy = 'no-referrer';
        const nom = document.createElement('span');
        nom.textContent = u.nom;
        a.append(img, nom);
        a.title = `Connecté : ${u.nom} (@${u.pseudo})`;
        a.setAttribute('aria-label', `Mon compte : ${u.nom}`);
      } else {
        // Après la connexion, on revient sur la page où on était
        if (!location.href.startsWith(page)) a.href = page + '?depuis=' + encodeURIComponent(location.pathname + location.search);
        // Discord seul : son logo ; Discord et Roblox : une petite silhouette
        const lesDeux = infos.discord !== false && infos.roblox;
        const qui = infos.roblox && infos.discord === false ? 'Roblox' : lesDeux ? 'Discord ou Roblox' : 'Discord';
        a.classList.toggle('neutre', !!lesDeux);
        a.insertAdjacentHTML('beforeend', (lesDeux ? PROFIL : infos.discord === false ? ROBLOX : DISCORD) + '<span>Se connecter</span>');
        a.title = 'Se connecter avec ' + qui;
        a.setAttribute('aria-label', 'Se connecter avec ' + qui);
      }
    }
  }

  // D'abord ce qu'on sait déjà (pas de clignotement), puis on demande au serveur
  try { afficher(JSON.parse(sessionStorage.getItem(CLE))); } catch (e) {}
  return fetch(racine + 'compte/moi.php', { cache: 'no-store', credentials: 'same-origin' })
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(infos => {
      try { sessionStorage.setItem(CLE, JSON.stringify({ ouvert: infos.ouvert, discord: infos.discord, roblox: infos.roblox, connecte: infos.connecte, utilisateur: infos.utilisateur })); } catch (e) {}
      afficher(infos);
      return infos;
    })
    .catch(() => null);
})();
