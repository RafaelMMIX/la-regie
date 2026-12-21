/* Strike a Pause — le son qui se joue quand on clique sur le titre.
   Pour changer le son : remplace le fichier son.mp3 du dossier regie (même nom).
   Pour choisir l'extrait : change « debut » et « duree » ci-dessous (en secondes). */
const SON = {
  fichier: '../son.mp3',   // le fichier est dans le dossier regie
  debut: 0,      // à quelle seconde du fichier l'extrait commence
  duree: 6,      // combien de secondes il dure (0 = jusqu'à la fin du fichier)
  volume: 0.8,   // de 0 (muet) à 1 (fort)
};

(function () {
  'use strict';
  const bouton = document.getElementById('titre-son');
  if (!bouton) return;
  const audio = new Audio(SON.fichier);
  audio.preload = 'none';
  audio.volume = SON.volume;
  let minuteur = null;

  function arreter() {
    audio.pause();
    clearTimeout(minuteur);
    bouton.classList.remove('joue');
    bouton.setAttribute('aria-pressed', 'false');
  }

  function message(texte) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = texte;
    t.classList.add('vu');
    setTimeout(() => t.classList.remove('vu'), 3000);
  }

  bouton.addEventListener('click', () => {
    if (bouton.classList.contains('joue')) { arreter(); return; }
    audio.currentTime = SON.debut;
    audio.play().then(() => {
      bouton.classList.add('joue');
      bouton.setAttribute('aria-pressed', 'true');
      if (SON.duree > 0) minuteur = setTimeout(arreter, SON.duree * 1000);
    }).catch(() => message('Pas encore de son ici. Ajoute un fichier son.mp3 dans le dossier regie.'));
  });
  audio.addEventListener('ended', arreter);
})();
