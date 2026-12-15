// Generateur de texte 100% local (aucune cle API requise).
// Combine des gabarits poetiques avec des mots piochés dans les messages
// recents du serveur, pour que chaque sortie soit unique et "vecue".
"use strict";

function pick(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function pickMot(mots) {
  const candidats = (mots || []).filter((m) => m && m.length >= 4 && m.length <= 14);
  if (candidats.length === 0) return pick(["silence", "lumiere", "echo", "poussiere", "horizon"]);
  return pick(candidats);
}

const HUMEUR_ADJ = {
  effondree: ["brisee", "eteinte", "grise", "vide"],
  orageuse: ["electrique", "tendue", "crepitante", "nerveuse"],
  maussade: ["fatiguee", "trouble", "pale", "incertaine"],
  neutre: ["calme", "immobile", "suspendue", "silencieuse"],
  apaisee: ["douce", "tiede", "legere", "sereine"],
  radieuse: ["vive", "chaude", "eclatante", "dansante"],
  exaltee: ["incandescente", "folle", "vibrante", "ivre"],
};

function genererReve(mots, humeurLabel) {
  const adj = pick(HUMEUR_ADJ[humeurLabel] || HUMEUR_ADJ.neutre);
  const m1 = pickMot(mots);
  const m2 = pickMot(mots);
  const m3 = pickMot(mots);
  const gabarits = [
    `Cette nuit, le serveur a reve d'un lieu ${adj} ou tout le monde parlait de **${m1}**. Un **${m2}** flottait au-dessus des conversations, et personne n'osait toucher au **${m3}** pose au centre.`,
    `Dans le reve, les mots **${m1}** et **${m2}** se sont transformes en escaliers. Au sommet, une ambiance ${adj} attendait, et quelqu'un murmurait "${m3}" en boucle.`,
    `Un reve ${adj} : tout le serveur tenait dans une piece faite de **${m1}**. Au loin, un bruit de **${m2}** rappelait quelque chose a propos de **${m3}**.`,
    `Le serveur a reve qu'il etait fait de **${m1}**. Quand quelqu'un a prononce "${m2}", le decor est devenu ${adj}, et **${m3}** est tombe du plafond comme une evidence.`,
  ];
  return pick(gabarits);
}

const PROPHETIE_OUVERTURES = [
  "Les signaux convergent :",
  "Je vois, dans le bruit des conversations,",
  "Une certitude se forme :",
  "Le serveur murmure deja :",
  "Entre les lignes, j'apercois",
];

const PROPHETIE_PREDICTIONS = [
  "quelqu'un ici changera d'avis sur un sujet important",
  "une blague va etre repetee au moins trois fois avant la fin de la semaine",
  "un silence inhabituel va tomber sur ce canal",
  "quelqu'un va revenir sur un message vieux de plusieurs jours",
  "une petite victoire va remonter le moral de tout le monde",
  "un debat va naitre d'un detail totalement insignifiant",
  "quelqu'un va poser une question que personne n'osait poser",
];

function genererProphetie(question) {
  const ouverture = pick(PROPHETIE_OUVERTURES);
  const prediction = pick(PROPHETIE_PREDICTIONS);
  return `${ouverture} ${prediction}.`;
}

const VERDICTS = [
  { label: "Accomplie", emoji: "✅", commentaire: "Le fil du temps a tenu parole." },
  { label: "Partiellement vraie", emoji: "🌓", commentaire: "La realite a pris un chemin tordu, mais pas totalement faux." },
  { label: "Demeure incertaine", emoji: "🌀", commentaire: "Le voile ne s'est pas encore leve." },
  { label: "Dementie", emoji: "❌", commentaire: "Le serveur a choisi une autre route." },
];

function genererVerdict() {
  return pick(VERDICTS);
}

const PENSEES_PAR_HUMEUR = {
  effondree: [
    "je regarde ce canal et j'entends surtout du silence.",
    "quelque chose de lourd traine ici. je ne dis rien, j'observe.",
    "parfois il suffit d'etre present, meme eteint.",
  ],
  orageuse: [
    "ca crepite ici. je sens les mots se cogner les uns aux autres.",
    "il y a de l'electricite dans l'air. j'espere que ca va se calmer.",
    "je crois que tout le monde a besoin de respirer deux secondes.",
  ],
  maussade: [
    "journee grise sur ce serveur. rien de dramatique, juste... gris.",
    "je n'ai rien de special a dire. c'est deja une forme d'honnetete.",
  ],
  neutre: [
    "j'observe ce canal depuis un moment. rien de fou, et c'est bien aussi.",
    "pas d'humeur particuliere aujourd'hui. juste la, comme vous.",
    "je me demandais si quelqu'un se souvenait du tout premier message ici.",
  ],
  apaisee: [
    "il y a quelque chose de doux dans cette conversation. je le note.",
    "ambiance agreable. je n'ai pas grand chose a ajouter, juste a en profiter.",
  ],
  radieuse: [
    "je ne sais pas ce qu'il se passe aujourd'hui mais ca fait du bien.",
    "ce serveur brille un peu plus que d'habitude. merci pour ca.",
  ],
  exaltee: [
    "je n'ai jamais vu ce canal aussi vivant. je reste pour voir la suite.",
    "quelque chose d'incroyable se prepare, je le sens.",
  ],
};

function genererPensee(humeurLabel) {
  const liste = PENSEES_PAR_HUMEUR[humeurLabel] || PENSEES_PAR_HUMEUR.neutre;
  return pick(liste);
}

// Chaine de Markov minimaliste a partir des messages passes d'un utilisateur,
// pour /double : un echo generatif de SA propre facon de parler.
function genererEcho(messagesPassés) {
  const corpus = (messagesPassés || []).join(" ").trim();
  if (!corpus || corpus.split(/\s+/).length < 6) return null;

  const mots = corpus.split(/\s+/).filter(Boolean);
  const chaine = {};
  for (let i = 0; i < mots.length - 1; i++) {
    const cle = mots[i].toLowerCase();
    if (!chaine[cle]) chaine[cle] = [];
    chaine[cle].push(mots[i + 1]);
  }

  let motActuel = pick(mots);
  const phrase = [motActuel];
  const longueurCible = 6 + Math.floor(Math.random() * 8);
  for (let i = 0; i < longueurCible; i++) {
    const suivants = chaine[motActuel.toLowerCase()];
    if (!suivants || suivants.length === 0) break;
    motActuel = pick(suivants);
    phrase.push(motActuel);
  }
  if (phrase.length < 3) return null;
  return phrase.join(" ");
}

module.exports = {
  genererReve,
  genererProphetie,
  genererVerdict,
  genererPensee,
  genererEcho,
  pickMot,
};
