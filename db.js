// Base de donnees locale ultra simple, basee sur un fichier JSON.
// Pas besoin de serveur externe : tout vit dans data/entite.json
"use strict";

const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "..", "..", "data");
const DATA_FILE = path.join(DATA_DIR, "entite.json");

function defaultState() {
  return {
    guilds: {}, // guildId -> { mood, ambianceChannelId, dreams: [], prophecies: [], capsules: [], ritual: null }
    users: {}, // userId -> { sentiment, lastMessages: [], inventory: [], doubleActive }
  };
}

let state = null;
let saveTimer = null;

function ensureLoaded() {
  if (state) return;
  if (!fs.existsSync(DATA_DIR)) fs.mkdirSync(DATA_DIR, { recursive: true });
  if (fs.existsSync(DATA_FILE)) {
    try {
      state = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    } catch (e) {
      console.error("[db] fichier corrompu, reinitialisation :", e.message);
      state = defaultState();
    }
  } else {
    state = defaultState();
  }
  if (!state.guilds) state.guilds = {};
  if (!state.users) state.users = {};
}

function scheduleSave() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = null;
    try {
      fs.writeFileSync(DATA_FILE, JSON.stringify(state, null, 2));
    } catch (e) {
      console.error("[db] echec sauvegarde :", e.message);
    }
  }, 500);
}

function guild(guildId) {
  ensureLoaded();
  if (!state.guilds[guildId]) {
    state.guilds[guildId] = {
      mood: { valeur: 0, updatedAt: Date.now() },
      ambianceChannelId: null,
      dreams: [],
      prophecies: [],
      capsules: [],
      ritual: null,
      heritageLog: [],
    };
    scheduleSave();
  }
  return state.guilds[guildId];
}

function user(userId) {
  ensureLoaded();
  if (!state.users[userId]) {
    state.users[userId] = {
      sentimentHistory: [], // { valeur, ts }
      lastMessages: [],
      inventory: [],
      doubleActive: false,
    };
    scheduleSave();
  }
  return state.users[userId];
}

function save() {
  scheduleSave();
}

function all() {
  ensureLoaded();
  return state;
}

module.exports = { guild, user, save, all };
