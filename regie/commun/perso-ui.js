/* La Régie — le panneau « Personnaliser » des pages de réglages.
   Usage : Perso.monter(élément, { cle: 'talkbox', ecran: false, accent: () => '#9147ff', changer: maj })
           Perso.params()  → [[clé, valeur], …] à ajouter au lien de l'overlay
   Chaque réglage reste « comme le thème » tant que sa case n'est pas cochée. */
window.Perso = (function () {
  'use strict';
  const POLICES = [['nunito', 'Nunito (Bulles)'], ['fredoka', 'Fredoka (rflh)'], ['poppins', 'Poppins'], ['inter', 'Inter (Minimal)'], ['rajdhani', 'Rajdhani (Néon)'],
    ['bagel', 'Bagel Fat One'], ['patrick', 'Patrick Hand'], ['comic', 'Comic Neue'], ['vt323', 'VT323 (Rétro)'], ['pixel', 'Press Start 2P (pixel)']];
  const DEF = { pfont: 'nunito', pfond: '#12121c', pop: '85', ptexte: '#ffffff', parr: '16', pbord: '3', pbordc: '#9147ff', pombre: 'douce', pecran: '#12121c' };
  let opts = null, racine = null, etat = {};

  const CSS = `
  .pz { display: grid; gap: 10px; }
  .pz-ligne { display: grid; grid-template-columns: 190px 1fr; align-items: center; gap: 12px; padding: 8px 10px; border-radius: 12px; border: 2px dashed transparent; }
  .pz-ligne.on { border-color: currentColor; border-style: solid; border-width: 2px; background: rgba(145, 71, 255, .07); }
  .pz-ligne > label { display: flex; align-items: center; gap: 9px; font-weight: 700; cursor: pointer; }
  .pz-ligne > label input { width: 18px; height: 18px; accent-color: #9147ff; }
  .pz-ctl { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; min-width: 0; }
  .pz-ligne:not(.on) .pz-ctl { opacity: .38; pointer-events: none; }
  .pz-ctl select { font: inherit; padding: 6px 10px; border-radius: 10px; border: 2px solid currentColor; background: #fff; color: #222; max-width: 100%; }
  .pz-ctl input[type=color] { width: 46px; height: 34px; padding: 0; border: 2px solid currentColor; border-radius: 10px; background: none; cursor: pointer; }
  .pz-ctl input[type=range] { flex: 1; min-width: 90px; accent-color: #9147ff; }
  .pz-ctl output { min-width: 52px; font-weight: 700; font-variant-numeric: tabular-nums; }
  .pz-ctl .pz-choix { display: flex; gap: 6px; flex-wrap: wrap; }
  .pz-ctl .pz-choix label { padding: 5px 11px; border: 2px solid currentColor; border-radius: 999px; cursor: pointer; font-weight: 600; font-size: .92em; }
  .pz-ctl .pz-choix input { display: none; }
  .pz-ctl .pz-choix input:checked + span { color: #9147ff; }
  .pz-ctl .pz-choix label:has(input:checked) { background: #9147ff; color: #fff; border-color: #9147ff; }
  .pz-ctl .pz-choix label:has(input:checked) span { color: #fff; }
  .pz-bas { display: flex; justify-content: space-between; align-items: center; gap: 10px; flex-wrap: wrap; margin-top: 4px; }
  .pz-raz { font: inherit; font-weight: 700; background: none; border: 2px solid currentColor; border-radius: 999px; padding: 6px 14px; cursor: pointer; color: inherit; }
  .pz-note { font-size: .88em; opacity: .75; }
  @media (max-width: 560px) { .pz-ligne { grid-template-columns: 1fr; } }`;

  function ligne(id, titre, ctl) {
    return `<div class="pz-ligne" data-pz="${id}"><label><input type="checkbox" data-pz-on="${id}"> ${titre}</label><div class="pz-ctl">${ctl}</div></div>`;
  }
  function html() {
    const choixOmbre = ['aucune', 'douce', 'dure'].map((v) => `<label><input type="radio" name="pz-ombre" value="${v}"><span>${v[0].toUpperCase() + v.slice(1)}</span></label>`).join('');
    return `<div class="pz">
      ${ligne('pfont', 'Police', `<select data-pz-in="pfont">${POLICES.map(([v, l]) => `<option value="${v}">${l}</option>`).join('')}</select>`)}
      ${ligne('pfond', 'Couleur du fond', `<input type="color" data-pz-in="pfond"><input type="range" min="0" max="100" step="5" data-pz-in="pop" aria-label="Opacité du fond"><output data-pz-out="pop"></output>`)}
      ${ligne('ptexte', 'Couleur du texte', `<input type="color" data-pz-in="ptexte">`)}
      ${ligne('parr', 'Arrondi des coins', `<input type="range" min="0" max="60" data-pz-in="parr"><output data-pz-out="parr"></output>`)}
      ${ligne('pbord', 'Bordure', `<input type="range" min="0" max="12" data-pz-in="pbord" aria-label="Épaisseur de la bordure"><output data-pz-out="pbord"></output><input type="color" data-pz-in="pbordc" aria-label="Couleur de la bordure">`)}
      ${ligne('pombre', 'Ombre', `<div class="pz-choix">${choixOmbre}</div>`)}
      ${opts.ecran ? ligne('pecran', 'Fond de l\'écran', `<input type="color" data-pz-in="pecran">`) : ''}
      <div class="pz-bas"><span class="pz-note">Coche un réglage pour remplacer celui du thème.</span><button type="button" class="pz-raz">Tout remettre comme le thème</button></div>
    </div>`;
  }

  const sauver = () => { try { localStorage.setItem('perso-' + opts.cle, JSON.stringify(etat)); } catch (e) { /* rien */ } };
  function lireUI() {
    etat = { on: {}, v: {} };
    racine.querySelectorAll('[data-pz-on]').forEach((c) => { etat.on[c.dataset.pzOn] = c.checked; c.closest('.pz-ligne').classList.toggle('on', c.checked); });
    racine.querySelectorAll('[data-pz-in]').forEach((i) => { etat.v[i.dataset.pzIn] = i.value; });
    const o = racine.querySelector('input[name="pz-ombre"]:checked');
    etat.v.pombre = o ? o.value : DEF.pombre;
    racine.querySelector('[data-pz-out="pop"]').textContent = etat.v.pop + ' %';
    racine.querySelector('[data-pz-out="parr"]').textContent = etat.v.parr + ' px';
    racine.querySelector('[data-pz-out="pbord"]').textContent = etat.v.pbord + ' px';
  }
  function ecrireUI(e) {
    const v = Object.assign({}, DEF, (e && e.v) || {});
    v.pbordc = (e && e.v && e.v.pbordc) || (opts.accent ? opts.accent() : DEF.pbordc);
    racine.querySelectorAll('[data-pz-in]').forEach((i) => { if (v[i.dataset.pzIn] != null) i.value = v[i.dataset.pzIn]; });
    racine.querySelectorAll('input[name="pz-ombre"]').forEach((r) => { r.checked = r.value === v.pombre; });
    racine.querySelectorAll('[data-pz-on]').forEach((c) => { c.checked = !!(e && e.on && e.on[c.dataset.pzOn]); });
    lireUI();
  }

  function monter(el, o) {
    opts = o; racine = el;
    if (!document.getElementById('pz-css')) { const s = document.createElement('style'); s.id = 'pz-css'; s.textContent = CSS; document.head.appendChild(s); }
    el.insertAdjacentHTML('beforeend', html());
    let sauve = null;
    try { sauve = JSON.parse(localStorage.getItem('perso-' + o.cle) || 'null'); } catch (e) { /* rien */ }
    ecrireUI(sauve);
    const quandChange = () => { lireUI(); sauver(); if (opts.changer) opts.changer(); };
    el.addEventListener('input', quandChange);
    el.addEventListener('change', quandChange);
    // Toucher un réglage coche sa case tout seul
    el.addEventListener('input', (e) => {
      const l = e.target.closest('.pz-ligne');
      if (l && !e.target.matches('[data-pz-on]')) { const c = l.querySelector('[data-pz-on]'); if (!c.checked) { c.checked = true; quandChange(); } }
    }, true);
    el.querySelector('.pz-raz').addEventListener('click', () => { ecrireUI(null); quandChange(); });
  }

  function params() {
    if (!racine) return [];
    const out = [];
    const on = etat.on || {}, v = etat.v || {};
    if (on.pfont) out.push(['pfont', v.pfont]);
    if (on.pfond) { out.push(['pfond', v.pfond.replace('#', '')]); out.push(['pop', v.pop]); }
    if (on.ptexte) out.push(['ptexte', v.ptexte.replace('#', '')]);
    if (on.parr) out.push(['parr', v.parr]);
    if (on.pbord) { out.push(['pbord', v.pbord]); out.push(['pbordc', v.pbordc.replace('#', '')]); }
    if (on.pombre) { out.push(['pombre', v.pombre]); if (!on.pbord) out.push(['pbordc', v.pbordc.replace('#', '')]); }
    if (on.pecran && opts.ecran) out.push(['pecran', v.pecran.replace('#', '')]);
    return out;
  }

  return { monter, params };
})();
