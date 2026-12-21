<div align="center">

<a href="https://www.rflh.fr/regie/"><img src="docs/la-regie.png" alt="La Régie, outils pour streamers" width="100%"></a>

**Les outils gratuits de [rflh.fr](https://www.rflh.fr) pour rendre ton live plus beau.**<br>
Tu règles, tu copies un lien, tu le colles dans OBS.

`Gratuit` · `Fait pour OBS` · `Rien à installer` · `Made in France`

### 👉 [Ouvrir La Régie](https://www.rflh.fr/regie/)

</div>

---

## 🎥 Les sources

Chaque outil a **son propre dossier** dans ce dépôt. Clique sur une carte pour voir son code.

<table>
<tr>
<td width="33%" align="center"><a href="regie/talkbox"><img src="docs/talkbox.png" alt="TalkBox"></a></td>
<td width="33%" align="center"><a href="queuebeat"><img src="docs/queuebeat.png" alt="QueueBeat"></a></td>
<td width="33%" align="center"><a href="regie/strike-a-pause"><img src="docs/strike-a-pause.png" alt="Strike a Pause"></a></td>
</tr>
<tr>
<td align="center"><a href="regie/ovation"><img src="docs/ovation.png" alt="Ovation"></a></td>
<td align="center"><a href="regie/pssst"><img src="docs/pssst.png" alt="Pssst"></a></td>
<td></td>
</tr>
</table>

| | Outil | Ce que ça fait | Plateformes | Code |
|---|---|---|---|---|
| 💬 | **TalkBox** | Ton chat Twitch affiché en stylé sur ton stream | Twitch | [`regie/talkbox`](regie/talkbox) |
| 🎵 | **QueueBeat** | La musique que tu écoutes sur Spotify, et ton chat qui choisit les sons | Twitch | [`queuebeat`](queuebeat) |
| ☕ | **Strike a Pause** | Tes écrans de début, de pause et de fin de live | Twitch, YouTube | [`regie/strike-a-pause`](regie/strike-a-pause) |
| 👏 | **Ovation** | Une alerte animée à chaque soutien de tes viewers | Twitch | [`regie/ovation`](regie/ovation) |
| 🤫 | **Pssst** | Tes messages qui surgissent au hasard pendant ton live | Twitch, YouTube | [`regie/pssst`](regie/pssst) |

> [!NOTE]
> **Tu streames sur YouTube ?** Strike a Pause et Pssst marchent déjà pour toi. TalkBox, QueueBeat et Ovation sont pour Twitch, pas encore disponibles sur YouTube.

## 🎚️ Comment ça marche

<img src="docs/comment-ca-marche.png" alt="Comment ça marche : choisis une source, règle-la, colle dans OBS" width="100%">

1. **Choisis une source** sur [rflh.fr/regie](https://www.rflh.fr/regie/) : TalkBox pour ton chat, Strike a Pause pour tes écrans, Ovation pour tes alertes…
2. **Règle-la** : thème, couleurs, taille. Tu vois le résultat en direct.
3. **Colle dans OBS** : ajoute une source « Navigateur » avec ton lien. C'est tout.

## 🔍 Pourquoi le code est public

Pour que tu puisses vérifier qu'il n'y a **rien de bizarre** dedans. Ce sont de simples pages web en HTML, CSS et JavaScript, sans framework et sans code compressé : tout se lit.

- **Aucun compte, aucun mot de passe.** Le chat Twitch est lu en mode « invité », comme quand tu regardes un stream sans être connecté. Les outils ne peuvent **rien écrire** dans ton chat et n'ont **aucun accès** à ta chaîne.
- **Aucune donnée envoyée à rflh.fr.** Tes réglages sont dans le lien et dans ton navigateur, c'est tout. Pas de pub, pas de pisteur.
- **Seules exceptions, et toujours au choix :** QueueBeat se connecte à Spotify et Twitch pour lire ta musique et les demandes du chat. Ovation peut se connecter à Twitch pour les follows et les points de chaîne, avec 2 droits **en lecture** seulement. Dans les deux cas, la clé de connexion reste dans **ton** lien OBS.

<details>
<summary><b>Les seuls sites contactés par les outils</b></summary>

| Site | Pourquoi | Outils |
|---|---|---|
| `irc-ws.chat.twitch.tv` | lire le chat Twitch, en invité | TalkBox, Strike a Pause, Ovation |
| `static-cdn.jtvnw.net` | images des emotes et badges Twitch | TalkBox, Strike a Pause |
| `api.betterttv.net`, `cdn.betterttv.net`, `7tv.io`, `api.frankerfacez.com` | les emotes BTTV, 7TV et FFZ de ta chaîne | TalkBox |
| `decapi.me` | la photo de profil dans les alertes (désactivable) | Ovation |
| `id.twitch.tv`, `api.twitch.tv`, `eventsub.wss.twitch.tv` | seulement si tu connectes Twitch | Ovation, QueueBeat |
| `accounts.spotify.com`, `api.spotify.com` | lire ta musique | QueueBeat |
| `fonts.googleapis.com` | les polices d'écriture | tous |

Pssst ne contacte **aucun** site à part les polices.

</details>

## 📺 Ils utilisent La Régie

Tu as mis un outil dans ton live ? Ajoute ta chaîne au bandeau sur [rflh.fr/regie](https://www.rflh.fr/regie/) avec le bouton **« + Ajoute ta chaîne »**. Chaque inscription est vérifiée à la main avant d'apparaître.

## ❓ Les questions qu'on me pose

<details>
<summary><b>C'est vraiment gratuit ?</b></summary>

Oui, à 100 %. Pas d'abonnement, pas de version payante cachée, pas de pub sur ton stream. Je fais ces outils parce que j'en avais besoin pour mes propres lives.
</details>

<details>
<summary><b>Il faut créer un compte ?</b></summary>

Non. Tu règles ton outil sur la page, tu copies le lien, et c'est tout. Tes réglages sont dans le lien lui-même. Seul QueueBeat te demande de connecter Spotify et Twitch. Ovation le propose en option pour les follows et les points de chaîne.
</details>

<details>
<summary><b>Ça marche avec Streamlabs ou un autre logiciel qu'OBS ?</b></summary>

Oui, avec tout logiciel qui sait ajouter une source « Navigateur » (ou « Browser Source ») : OBS Studio, Streamlabs Desktop, Meld Studio… Colle le lien, mets la taille indiquée, c'est prêt.
</details>

<details>
<summary><b>Et si je stream sur YouTube ?</b></summary>

Strike a Pause marche déjà pour toi (décoche juste la case du chat), et Pssst aussi. TalkBox, QueueBeat et Ovation sont faits pour Twitch et ne sont pas encore disponibles sur YouTube.
</details>

<details>
<summary><b>Qu'est-ce que vous enregistrez sur moi ?</b></summary>

Presque rien. Les outils lisent ton chat Twitch en simple spectateur, directement depuis OBS : rien ne passe par rflh.fr et rien n'est gardé. Si tu t'ajoutes au bandeau, on garde ton pseudo Twitch, ta photo de profil et les outils que tu as cochés, rien de plus. Tout le code est dans ce dépôt pour le vérifier.
</details>

<details>
<summary><b>Est-ce que ça va ralentir mon PC ou mon stream ?</b></summary>

Non, ce sont de petites pages web très légères. Si tu veux économiser encore un peu, coche « Arrêter la source quand elle n'est pas visible » dans les propriétés de la source.
</details>

<details>
<summary><b>J'ai trouvé un bug ou j'ai une idée d'outil</b></summary>

Ouvre une [issue](../../issues) ici, ou dis-le sur le [Discord rflh.fr](https://discord.gg/Qcf6BAZJ5z). Les idées des streamers décident des prochains outils de La Régie.
</details>

## 🗂️ Le dépôt

```
la-regie/
├── regie/
│   ├── index.html          la page de La Régie
│   ├── talkbox/            💬 TalkBox
│   ├── strike-a-pause/     ☕ Strike a Pause
│   ├── ovation/            👏 Ovation
│   ├── pssst/              🤫 Pssst
│   ├── ils-lutilisent/     le bandeau « Ils utilisent La Régie » (PHP)
│   └── img/                logo et icônes
├── queuebeat/              🎵 QueueBeat (son propre dépôt, relié ici)
├── style.css, script.js    le style et le menu de rflh.fr
└── docs/                   les images de ce README
```

Les dossiers sont rangés comme sur le site : `regie/talkbox/` ici, c'est [rflh.fr/regie/talkbox](https://www.rflh.fr/regie/talkbox/) en ligne.

**Tester chez toi :**

```bash
git clone --recursive https://github.com/RafaelMMIX/la-regie.git
cd la-regie
python3 -m http.server 8000
```

Puis ouvre `http://localhost:8000/regie/`. Le bandeau « Ils l'utilisent » demande un serveur PHP. Le son du titre de Strike a Pause (`regie/son.mp3`) n'est pas inclus : mets le tien.

---

<div align="center">

La Régie, par **[rflh.fr](https://www.rflh.fr)** · [twitch.tv/rflhz](https://www.twitch.tv/rflhz) · Pas affilié à Twitch, YouTube ni Spotify.

</div>
