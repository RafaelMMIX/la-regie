<div align="center">

<a href="https://www.rflh.fr/regie/"><img src="docs/banniere.png" alt="La Régie : des outils gratuits pour ton live" width="100%"></a>

<br>

[![Gratuit](https://img.shields.io/badge/100%25-gratuit-2ecc71?style=for-the-badge)](https://www.rflh.fr/regie/)
[![OBS](https://img.shields.io/badge/fait_pour-OBS-302e31?style=for-the-badge&logo=obsstudio&logoColor=white)](https://obsproject.com)
[![Twitch](https://img.shields.io/badge/Twitch-9146FF?style=for-the-badge&logo=twitch&logoColor=white)](https://www.twitch.tv/rflhz)
[![Sans compte](https://img.shields.io/badge/sans-compte-ffd23f?style=for-the-badge)](#-rien-de-caché)

### [🎛️ Ouvrir La Régie](https://www.rflh.fr/regie/) · [❓ FAQ](#-faq) · [💬 Discord](https://discord.gg/Qcf6BAZJ5z) · [💌 Contact](#-une-question-un-souci-)

</div>

<br>

## 🎥 Les outils

<a href="regie/talkbox"><img src="docs/outil-talkbox.png" alt="TalkBox : ton chat Twitch affiché en stylé" width="100%"></a>
<a href="queuebeat"><img src="docs/outil-queuebeat.png" alt="QueueBeat : ta musique Spotify et les demandes du chat" width="100%"></a>
<a href="regie/strike-a-pause"><img src="docs/outil-strike-a-pause.png" alt="Strike a Pause : écrans de début, de pause et de fin" width="100%"></a>
<a href="regie/ovation"><img src="docs/outil-ovation.png" alt="Ovation : des alertes pour chaque soutien" width="100%"></a>
<a href="regie/pssst"><img src="docs/outil-pssst.png" alt="Pssst : des messages qui surgissent au hasard" width="100%"></a>
<a href="regie/big-up"><img src="docs/outil-big-up.png" alt="Big Up : tes partenaires sur ton live" width="100%"></a>
<a href="regie/crescendo"><img src="docs/outil-crescendo.png" alt="Crescendo : une jauge d'objectif qui monte toute seule" width="100%"></a>
<a href="regie/verdict"><img src="docs/outil-verdict.png" alt="Verdict : un sondage lancé depuis ton chat" width="100%"></a>

### 🛠️ Hors antenne

Deux outils pour préparer ta chaîne, en dehors du live :

<a href="regie/line-up"><img src="docs/outil-line-up.png" alt="Line-up : l'image du planning de tes lives" width="100%"></a>
<a href="regie/pancarte"><img src="docs/outil-pancarte.png" alt="Pancarte : les panneaux de ta page Twitch" width="100%"></a>

<div align="center">

**Clique sur un outil pour voir son code.** Chacun a son propre dossier.

</div>

> [!TIP]
> **Tu streames sur YouTube ?** Strike a Pause, Pssst et Big Up marchent déjà pour toi.

<br>

## 🎨 Ton style

<img src="docs/bulles.png" alt="Le thème Bulles dans TalkBox, Strike a Pause, Ovation, Pssst et QueueBeat" width="100%">

- **5 thèmes dans chaque outil** : rflh, **Bulles**, Néon, Rétro et Minimal (QueueBeat : Verre ou Bulles).
- **Un panneau « Personnaliser »** pour aller plus loin : 10 polices, couleur et transparence du fond, couleur du texte, arrondi, bordure, ombre… et le fond de l'écran pour Strike a Pause.
- Chaque réglage reste celui du thème tant que tu ne le changes pas. Le code est dans [`regie/commun`](regie/commun).

<br>

## 🎚️ Comment ça marche

<img src="docs/etapes.png" alt="1. Choisis un outil, 2. Règle-le, 3. Colle le lien dans OBS" width="100%">

<br>

## 🔍 Rien de caché

Le code est public pour que tu puisses vérifier toi-même. Ce sont de **simples pages web** (HTML, CSS, JavaScript), sans framework et sans code compressé.

|  | |
|:---:|---|
| 🙈 | **Aucun compte.** Le chat Twitch est lu en mode invité, comme quand tu regardes un stream sans être connecté. Les outils ne peuvent rien écrire dans ton chat. |
| 📭 | **Aucune donnée envoyée à rflh.fr.** Tes réglages sont dans ton lien OBS. Pas de pub, pas de pisteur. |
| 🔑 | **Connexions seulement si tu veux :** QueueBeat (Spotify + Twitch), Ovation (follows et points) et Crescendo (nombre de followers), en lecture seule. La clé reste dans **ton** lien. |

<details>
<summary><b>Voir la liste des sites contactés</b></summary>
<br>

| Site | Pourquoi | Outils |
|---|---|---|
| `irc-ws.chat.twitch.tv` | lire le chat, en invité | TalkBox, Strike a Pause, Ovation, Crescendo, Verdict, Big Up (commande, si tu l'actives) |
| `static-cdn.jtvnw.net` | emotes et badges Twitch | TalkBox, Strike a Pause |
| `betterttv.net`, `7tv.io`, `frankerfacez.com` | emotes BTTV, 7TV, FFZ | TalkBox |
| `decapi.me` | photo de profil Twitch (alertes, partenaires sans logo) | Ovation, Big Up |
| `id.twitch.tv`, `api.twitch.tv`, `eventsub.wss.twitch.tv` | seulement si tu connectes Twitch | Ovation, Crescendo (followers), QueueBeat |
| `accounts.spotify.com`, `api.spotify.com` | lire ta musique | QueueBeat |
| `fonts.googleapis.com` | les polices | tous |

Pssst, Line-up et Pancarte ne contactent **aucun** site à part les polices : les images sont dessinées dans ton navigateur. Big Up charge en plus les logos que **tu** as choisis.
</details>

<br>

## ❓ FAQ

<details>
<summary><b>C'est vraiment gratuit ?</b></summary>
<br>
Oui, à 100 %. Pas d'abonnement, pas de version payante cachée, pas de pub sur ton stream. Je fais ces outils parce que j'en avais besoin pour mes propres lives.
</details>

<details>
<summary><b>Il faut créer un compte ?</b></summary>
<br>
Non. Tu règles ton outil, tu copies le lien, c'est tout. Seul QueueBeat demande de connecter Spotify et Twitch. Ovation le propose en option pour les follows et les points de chaîne.
</details>

<details>
<summary><b>Ça marche avec Streamlabs ou un autre logiciel ?</b></summary>
<br>
Oui, avec tout logiciel qui a une source « Navigateur » (ou « Browser Source ») : OBS Studio, Streamlabs Desktop, Meld Studio…
</details>

<details>
<summary><b>Et sur YouTube ?</b></summary>
<br>
Strike a Pause (sans la case du chat), Pssst et Big Up marchent déjà. TalkBox, QueueBeat, Ovation, Crescendo et Verdict sont pour Twitch.
</details>

<details>
<summary><b>Ça va ralentir mon PC ?</b></summary>
<br>
Non, ce sont de petites pages web très légères. Pour économiser encore plus, coche « Arrêter la source quand elle n'est pas visible » dans OBS.
</details>

<details>
<summary><b>J'utilise La Régie, je peux apparaître sur le site ?</b></summary>
<br>
Oui ! Clique sur <b>« + Ajoute ta chaîne »</b> sur <a href="https://www.rflh.fr/regie/">rflh.fr/regie</a> pour être dans le bandeau des streamers.
</details>

<details>
<summary><b>Un bug, une idée d'outil ?</b></summary>
<br>
Ouvre une <a href="../../issues">issue</a> ou viens sur le <a href="https://discord.gg/Qcf6BAZJ5z">Discord rflh.fr</a>. Les idées des streamers décident des prochains outils.
</details>

<br>

## 💌 Une question, un souci ?

Un outil qui bug, un réglage introuvable, une idée ou juste un petit mot : **envoie-moi un mail** à `contact (arobase) rflh.fr` ou **rejoins le Discord**, je te réponds dès que je peux.

<p align="center">
  <a href="https://discord.gg/Qcf6BAZJ5z"><img alt="Rejoindre le Discord" src="https://img.shields.io/badge/Rejoindre_le_Discord-5865F2?style=for-the-badge&logo=discord&logoColor=white"></a>
  <a href="https://www.rflh.fr/contact.html"><img alt="M'écrire un mail" src="https://img.shields.io/badge/M'écrire_un_mail-FFD23F?style=for-the-badge&logo=maildotru&logoColor=black"></a>
</p>

<br>

## 🗂️ Dans ce dépôt

| Dossier | |
|---|---|
| [`regie/talkbox`](regie/talkbox) | 💬 TalkBox |
| [`queuebeat`](queuebeat) | 🎵 QueueBeat (son propre dépôt) |
| [`regie/strike-a-pause`](regie/strike-a-pause) | ☕ Strike a Pause |
| [`regie/ovation`](regie/ovation) | 👏 Ovation |
| [`regie/pssst`](regie/pssst) | 🤫 Pssst |
| [`regie/big-up`](regie/big-up) | 🙌 Big Up |
| [`regie/crescendo`](regie/crescendo) | 📈 Crescendo |
| [`regie/verdict`](regie/verdict) | 🗳️ Verdict |
| [`regie/line-up`](regie/line-up) | 📅 Line-up (hors antenne) |
| [`regie/pancarte`](regie/pancarte) | 🪧 Pancarte (hors antenne) |
| [`regie/commun`](regie/commun) | 🎨 la personnalisation et le dessin des images, partagés par les outils |
| [`regie/ils-lutilisent`](regie/ils-lutilisent) | 📺 le bandeau « Ils utilisent La Régie » (PHP) |
| [`regie/index.html`](regie/index.html) | 🎛️ la page de La Régie |

Rangé comme sur le site : `regie/talkbox` ici, c'est [rflh.fr/regie/talkbox](https://www.rflh.fr/regie/talkbox/) en ligne.

<details>
<summary><b>Tester chez toi</b></summary>
<br>

```bash
git clone --recursive https://github.com/RafaelMMIX/la-regie.git
cd la-regie
python3 -m http.server 8000
```

Puis ouvre `http://localhost:8000/regie/`.
</details>

<br>

<div align="center">

Fait avec 💜 par **[Rafael](https://www.rflh.fr)** · [rflh.fr](https://www.rflh.fr) · [twitch.tv/rflhz](https://www.twitch.tv/rflhz)

<sub>La Régie n'est pas affiliée à Twitch, YouTube ni Spotify.</sub>

</div>
