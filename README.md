# Entité — un bot Discord qui vit tout seul

Pas un bot de commandes de plus : une fois installé, **Entité** continue
d'agir sans qu'on lui parle. Il surveille l'humeur de vos conversations,
rêve, prophétise, scelle des capsules temporelles qui s'ouvrent toutes
seules, et bâtit en silence une mémoire émotionnelle de chaque membre.

## Ce qui le rend différent

- **Humeur collective réelle** : chaque message influence une jauge
  d'humeur par serveur, qui elle-même change le ton du bot.
- **Pensées spontanées** : toutes les 25 à 90 minutes (aléatoire), le bot
  publie une pensée de lui-même dans le canal que tu désignes — personne
  n'a rien demandé.
- **Prophéties qui se résolvent seules** (`/oracle`) : le bot prédit
  quelque chose, puis revient tout seul des jours plus tard pour juger si
  c'était vrai.
- **Capsules temporelles** (`/capsule`) : un message scellé s'ouvre tout
  seul à la date choisie, même si personne n'y pense plus.
- **Rituels collectifs** (`/rituel`) : plusieurs membres contribuent des
  mots, et l'effet modifie réellement l'humeur du serveur.
- **Empreinte émotionnelle passive** (`/empreinte`) : une "aura" par
  membre, construite sans aucune action de sa part.
- **Double génératif** (`/double`) : un écho de ta propre façon d'écrire,
  généré localement à partir de tes messages (opt-in).
- **Héritage transmis automatiquement** (`/heritage`) : des objets
  accumulés en discutant, redistribués tout seuls quand quelqu'un part.
- **Duel d'émotions** (`/duel-emotionnel`) : un pierre-feuille-ciseaux
  d'émotions avec des récits générés, pas de points de vie.

Tout fonctionne **100% en local** (aucune clé d'API externe nécessaire) :
la génération de texte, l'analyse de sentiment et la mémoire tournent sur
un simple fichier JSON (`data/entite.json`).

## Installation

Ce projet n'est pas lancé ici : tu dois l'exécuter sur ta propre machine
(ou un hébergeur comme Railway, Render, un VPS...) car il a besoin d'un
vrai jeton de bot Discord et d'une connexion réseau continue.

1. **Crée l'application** sur https://discord.com/developers/applications
   → "New Application".
2. Onglet **Bot** → "Reset Token" → copie le jeton.
3. Dans **Privileged Gateway Intents**, active :
   - `MESSAGE CONTENT INTENT`
   - `SERVER MEMBERS INTENT`
   (nécessaires pour l'humeur, l'empreinte et l'héritage).
4. Onglet **OAuth2 → URL Generator** : coche `bot` et `applications.commands`,
   puis dans permissions coche au minimum `Send Messages`, `Embed Links`,
   `Read Message History`. Ouvre l'URL générée pour inviter le bot sur
   ton serveur.
5. Sur ta machine :

   ```bash
   npm install
   cp .env.example .env
   # remplis DISCORD_TOKEN et CLIENT_ID dans .env (CLIENT_ID = Application ID)
   npm run deploy   # enregistre les commandes slash
   npm start        # lance le bot
   ```

6. Sur ton serveur Discord, tape `/ambiance` dans le canal où tu veux que
   l'entité vive, puis `/manuel` pour voir toutes les commandes.

## Structure

```
src/
  index.js              point d'entrée, charge commandes + événements
  deploy-commands.js    enregistre les slash commands sur Discord
  core/
    db.js               persistance JSON locale
    mood.js             moteur d'humeur collective
    sentiment.js        analyse de sentiment locale (FR)
    textgen.js          génération de texte (rêves, prophéties, pensées...)
    brain.js            boucle autonome : pensées, propheties, capsules
  commands/              une commande = un fichier
  events/                ready, messageCreate, interactionCreate, guildMemberRemove
data/
  entite.json           créé automatiquement, contient toute la mémoire du bot
```

## Aller plus loin

- `textgen.js` est entièrement local et volontairement simple (gabarits +
  mini chaîne de Markov). Tu peux y brancher une vraie API IA (OpenAI,
  Anthropic...) si tu veux des textes plus riches — il suffit de remplacer
  le contenu des fonctions `genererReve`, `genererProphetie`, `genererPensee`.
- Le réseau de cette session n'a pas pu installer `discord.js` pour toi :
  fais `npm install` sur ta propre machine, avec ta propre connexion.
