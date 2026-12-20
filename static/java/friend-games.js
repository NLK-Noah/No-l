import {
  addDoc,
  arrayRemove,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  runTransaction,
  setDoc,
  updateDoc,
  writeBatch
} from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";
import {
  IMPOSTEUR_WORDS,
  SECRET_WORD_CARDS
} from "./party-games-data.js";
import {
  PARTY_STATE_COLLECTION,
  PARTY_STATE_DOC
} from "./party-wall-common.js";

const SESSION_COLLECTION = "party_sessions";
const MAX_PLAYERS = 8;
const MAX_NORTH_POLE_DAYS = 3;
const POWER_FOUR_ROWS = 6;
const POWER_FOUR_COLUMNS = 7;
const DUEL_MIN_X = 25;
const DUEL_MAX_X = 75;
const DUEL_CHARACTERS = [
  { id: "santa", name: "Père Noël", emoji: "🎅", color: "#e33b3b" },
  { id: "elf", name: "Lutin", emoji: "🧝", color: "#4caf50" },
  { id: "penguin", name: "Pingouin", emoji: "🐧", color: "#8fc6ff" },
  { id: "snowqueen", name: "Reine des Neiges", emoji: "👸", color: "#aabfff" }
];
const IMPOSTEUR_WORD_HINTS = {
  "Sapin": "On le décore souvent pendant les fêtes.",
  "Bonhomme de neige": "On peut le construire quand il fait froid.",
  "Traîneau": "Il sert à se déplacer sur la neige.",
  "Renne": "Cet animal est associé aux régions du nord.",
  "Guirlande": "C'est une décoration que l'on accroche.",
  "Chocolat chaud": "C'est une boisson réconfortante d'hiver.",
  "Bûche": "On la partage souvent à la fin du repas.",
  "Étoile": "On la place parfois tout en haut.",
  "Luge": "On l'utilise pour glisser sur une pente.",
  "Cheminée": "C'est un endroit où l'on fait un feu.",
  "Patinoire": "On y glisse avec des patins.",
  "Flocon": "Il tombe du ciel quand il neige.",
  "Cadeau": "On l'offre pour faire plaisir.",
  "Père Noël": "Il apparaît dans les histoires de fin d'année.",
  "Pull de Noël": "On le porte parfois avec des motifs amusants.",
  "Marché de Noël": "On y trouve des chalets et des décorations.",
  "Raclette": "C'est un repas convivial autour du fromage fondu.",
  "Couronne": "On peut l'accrocher à une porte.",
  "Cloche": "Elle produit un son quand on la fait bouger.",
  "Chaussette": "On peut en suspendre une près du feu."
};
const KART_CHARACTERS = [
  { id: "grinch", name: "Grinch", emoji: "👹", color: "#72c832" },
  { id: "santa", name: "Père Noël", emoji: "🎅", color: "#e33b3b" },
  { id: "rudolph", name: "Rudolphe", emoji: "🦌", color: "#a85d36" },
  { id: "snowman", name: "Bonhomme de neige", emoji: "⛄", color: "#b9e8ff" },
  { id: "elf", name: "Lutin", emoji: "🧝", color: "#4caf50" },
  { id: "penguin", name: "Pingouin", emoji: "🐧", color: "#8fc6ff" }
];
const KART_TRACKS = [
  { id: "north-pole", name: "Pôle Nord", description: "Banquise, sapins et cadeaux turbo" },
  { id: "enchanted-forest", name: "Forêt givrée", description: "Virages serrés sous les grands sapins" },
  { id: "christmas-village", name: "Village de Noël", description: "Course sinueuse entre les chalets" }
];
const FRIEND_GAME_RULES = [
  { id: "enquete", name: "Enquête au Pôle Nord", players: "5 à 8", description: "Chaque nuit, le Saboteur choisit une cible; la Voyante enquête et, à partir de 7 joueurs, le Gardien peut protéger quelqu’un. Le jour, les survivants discutent puis votent. Le rôle des joueurs éliminés est révélé; une égalité ne fait éliminer personne. Les Lutins gagnent s’ils éliminent le Saboteur. Le Saboteur gagne dès qu’il est au moins aussi nombreux que les autres survivants, ou s’il survit au 3e vote avant minuit." },
  { id: "imposteur", name: "Imposteur", players: "3 à 8", description: "Tout le monde sauf l’Imposteur reçoit le même mot. Donnez chacun un indice puis votez pour le démasquer." },
  { id: "mot_secret", name: "Mot secret", players: "2 à 8", description: "Un joueur fait deviner un mot sans prononcer les mots interdits. Les autres proposent leurs réponses avant la fin du chrono." },
  { id: "duel", name: "Duel Noël", players: "exactement 2", description: "Choisissez un champion, puis déplacez-vous, bloquez et attaquez jusqu’au K.-O." },
  { id: "kart", name: "Grinch Kart 3D", players: "2 à 8", description: "Choisissez un pilote et un circuit; utilisez les commandes tactiles pour terminer les trois tours." },
  { id: "puissance4", name: "Puissance 4", players: "exactement 2", description: "À tour de rôle, alignez quatre jetons horizontalement, verticalement ou en diagonale." }
];
const HOST_HEARTBEAT_MS = 30_000;
const HOST_STALE_MS = 90_000;
const HOST_MONITOR_MS = 10_000;

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;"
  })[char]);
}

function randomItem(items) {
  return items[Math.floor(Math.random() * items.length)];
}

function shuffled(items) {
  const result = items.slice();
  for (let index = result.length - 1; index > 0; index--) {
    const other = Math.floor(Math.random() * (index + 1));
    [result[index], result[other]] = [result[other], result[index]];
  }
  return result;
}

function sessionCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

function normalizeAnswer(value) {
  return String(value || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");
}

function renderFriendRules(gameType = "") {
  const rules = gameType
    ? FRIEND_GAME_RULES.filter(game => game.id === gameType)
    : FRIEND_GAME_RULES;
  const title = gameType
    ? `Règles de ${rules[0]?.name || "ce jeu"}`
    : "Règles et nombre de joueurs";
  return `
    <details class="friend-rules">
      <summary>📜 ${escapeHtml(title)}</summary>
      <div>
        ${rules.map(game => `<p><strong>${escapeHtml(game.name)} (${escapeHtml(game.players)} joueurs) :</strong> ${escapeHtml(game.description)}</p>`).join("")}
      </div>
    </details>
  `;
}

function getMatchWins(member, gameType) {
  return Math.max(0, Number(member?.matchWins?.[gameType]) || 0);
}

function hasPowerFour(board, row, column, playerId) {
  const directions = [[0, 1], [1, 0], [1, 1], [1, -1]];
  return directions.some(([rowStep, columnStep]) => {
    let count = 1;
    for (const direction of [-1, 1]) {
      let nextRow = row + rowStep * direction;
      let nextColumn = column + columnStep * direction;
      while (
        nextRow >= 0 && nextRow < POWER_FOUR_ROWS &&
        nextColumn >= 0 && nextColumn < POWER_FOUR_COLUMNS &&
        board[nextRow * POWER_FOUR_COLUMNS + nextColumn] === playerId
      ) {
        count++;
        nextRow += rowStep * direction;
        nextColumn += columnStep * direction;
      }
    }
    return count >= 4;
  });
}

const NORTH_POLE_ROLE_NAMES = {
  saboteur: "Saboteur",
  voyante: "Voyante",
  gardien: "Gardien",
  lutin: "Lutin"
};
const NORTH_POLE_ROLE_DESCRIPTIONS = {
  saboteur: "Chaque nuit, choisis un joueur à saboter. Les autres doivent te démasquer.",
  voyante: "Chaque nuit, enquête sur un joueur. Seule ta carte te révélera s’il est Saboteur.",
  gardien: "Chaque nuit, protège un joueur. Tu ne peux pas protéger la même personne deux nuits de suite.",
  lutin: "Survis à la nuit, échange avec les autres le jour et vote pour éliminer le Saboteur."
};

export function mountFriendGames({ db, container, user, isActive }) {
  let activeCode = "";
  let session = null;
  let members = [];
  let ownSecret = null;
  let round = null;
  let moves = [];
  let guesses = [];
  let roleCardVisible = false;
  let lastNorthPoleNight = 0;
  let errorMessage = "";
  let busy = false;
  let reconnecting = false;
  let hostDisconnected = false;
  let hasRendered = false;
  let subscriptions = [];
  let countdownInterval = null;
  let hostHeartbeatTimer = null;
  let hostMonitorTimer = null;
  let lastHostHeartbeatSentAt = 0;
  let kartRenderer = null;
  let kartRendererLoading = false;
  let kartRemounting = false;
  let kartMountCode = "";
  let kartAmbientTrack = "";
  let friend3DRenderer = null;
  let friend3DRendererLoading = false;
  let friend3DMountCode = "";
  let friend3DGeneration = 0;
  let dismissedGameboyKey = "";

  const memberRef = (code, userId) => doc(db, SESSION_COLLECTION, code, "players", userId);
  const secretRef = (code, userId) => doc(db, SESSION_COLLECTION, code, "private", userId);
  const movesCollection = code => collection(db, SESSION_COLLECTION, code, "moves");
  const guessesCollection = code => collection(db, SESSION_COLLECTION, code, "guesses");
  const roundRef = code => doc(db, SESSION_COLLECTION, code, "game", "current");
  const sessionRef = code => doc(db, SESSION_COLLECTION, code);

  async function recordMatchWin(transaction, gameType, playerId) {
    const ref = memberRef(activeCode, playerId);
    const snapshot = await transaction.get(ref);
    if (!snapshot.exists()) throw new Error("Le joueur gagnant n’existe plus dans ce salon.");
    const savedWins = snapshot.data().matchWins;
    const matchWins = savedWins && typeof savedWins === "object" && !Array.isArray(savedWins)
      ? savedWins
      : {};
    transaction.update(ref, {
      matchWins: {
        ...matchWins,
        [gameType]: (Number(matchWins[gameType]) || 0) + 1
      }
    });
  }

  function stopListening() {
    subscriptions.forEach(unsubscribe => unsubscribe());
    subscriptions = [];
    if (hostHeartbeatTimer) {
      clearInterval(hostHeartbeatTimer);
      hostHeartbeatTimer = null;
    }
    if (hostMonitorTimer) {
      clearInterval(hostMonitorTimer);
      hostMonitorTimer = null;
    }
    hostDisconnected = false;
    lastHostHeartbeatSentAt = 0;
    destroyFriend3DRenderer();
    friend3DRendererLoading = false;
    if (kartRenderer) {
      kartRenderer.destroy();
      kartRenderer = null;
    }
    kartRendererLoading = false;
    kartRemounting = false;
    kartMountCode = "";
    if (kartAmbientTrack) window.gameSound?.setAmbience("");
    kartAmbientTrack = "";
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
  }

  function startCountdown() {
    if (countdownInterval) {
      clearInterval(countdownInterval);
      countdownInterval = null;
    }
    if (session?.gameType !== "mot_secret" || session.status !== "playing") return;
    countdownInterval = setInterval(() => {
      const timer = container.querySelector("#friendTimer");
      if (timer && round?.deadlineAt) {
        timer.textContent = String(Math.max(0, Math.ceil((round.deadlineAt - Date.now()) / 1000)));
      }
    }, 1000);
  }

  async function writeHostHeartbeat() {
    if (!session || session.hostId !== user.id || session.status === "closed" || !navigator.onLine) return;
    const now = Date.now();
    if (now - lastHostHeartbeatSentAt < HOST_HEARTBEAT_MS - 1000) return;
    lastHostHeartbeatSentAt = now;
    try {
      await updateDoc(sessionRef(activeCode), { hostLastSeenAt: now });
    } catch (error) {
      notifyError(error);
    }
  }

  function refreshHostPresence() {
    const lastSeenAt = Number(session?.hostLastSeenAt);
    const disconnected = Boolean(
      navigator.onLine &&
      session &&
      session.hostId !== user.id &&
      Number.isFinite(lastSeenAt) &&
      lastSeenAt > 0 &&
      Date.now() - lastSeenAt > HOST_STALE_MS
    );
    if (disconnected !== hostDisconnected) {
      hostDisconnected = disconnected;
      render();
    }
  }

  function startHostPresenceMonitor() {
    if (!hostHeartbeatTimer) {
      hostHeartbeatTimer = setInterval(() => {
        if (session?.hostId === user.id) void writeHostHeartbeat();
      }, HOST_HEARTBEAT_MS);
    }
    if (!hostMonitorTimer) hostMonitorTimer = setInterval(refreshHostPresence, HOST_MONITOR_MS);
    refreshHostPresence();
    if (session?.hostId === user.id) void writeHostHeartbeat();
  }

  function friendlyErrorMessage(error) {
    const code = error?.code || "";
    if (code.endsWith("unavailable") || code.endsWith("network-request-failed") || !navigator.onLine) {
      return "Connexion perdue. Vérifie ton réseau puis réessaie.";
    }
    if (code.endsWith("permission-denied")) {
      return "Action refusée par le salon. Reconnecte-toi puis réessaie.";
    }
    if (code.endsWith("not-found")) return "Ce salon ou cette manche n’existe plus.";
    if (code.endsWith("deadline-exceeded")) return "Le serveur ne répond pas. Réessaie dans un instant.";
    return error?.message || "Une erreur est survenue. Réessaie.";
  }

  function notifyError(error) {
    reconnecting = false;
    errorMessage = friendlyErrorMessage(error);
    render();
  }

  function connectionNotice() {
    const notices = [];
    if (!navigator.onLine) {
      notices.push(`<div class="points-toast friend-offline" role="status">📡 Connexion perdue. Ton salon est conservé sur cet appareil et reprendra dès le retour du réseau.</div>`);
    } else if (reconnecting) {
      notices.push(`<div class="points-toast friend-offline" role="status">🔄 Reconnexion au salon en cours…</div>`);
    } else if (errorMessage && activeCode) {
      notices.push(`<div class="points-toast friend-error" role="alert">${escapeHtml(errorMessage)} <button type="button" class="friend-retry-button" data-friend-action="retry-session">Réessayer</button></div>`);
    } else if (errorMessage) {
      notices.push(`<div class="points-toast friend-error" role="alert">${escapeHtml(errorMessage)}</div>`);
    }
    if (hostDisconnected) {
      notices.push(`<div class="points-toast friend-offline" role="status">👑 L’hôte semble déconnecté. ${session?.status === "waiting"
        ? `<button type="button" class="friend-retry-button" data-friend-action="take-over-host">Prendre la relève</button>`
        : "La partie est conservée; l’hôte devra revenir pour les actions de gestion."}</div>`);
    }
    return notices.join("");
  }

  function listenToSession(code) {
    stopListening();
    activeCode = code;
    reconnecting = true;
    session = null;
    members = [];
    ownSecret = null;
    round = null;
    moves = [];
    guesses = [];
    roleCardVisible = false;
    lastNorthPoleNight = 0;
    errorMessage = "";
    hostDisconnected = false;
    lastHostHeartbeatSentAt = 0;
    localStorage.setItem("friendGameSessionCode", code);

    subscriptions.push(onSnapshot(sessionRef(code), snapshot => {
      if (!snapshot.exists()) {
        errorMessage = "Cette session n’existe plus.";
        reconnecting = false;
        stopListening();
        activeCode = "";
        localStorage.removeItem("friendGameSessionCode");
        render();
        return;
      }
      session = { id: snapshot.id, ...snapshot.data() };
      reconnecting = false;
      startHostPresenceMonitor();
      startCountdown();
      render();
    }, notifyError));

    subscriptions.push(onSnapshot(collection(db, SESSION_COLLECTION, code, "players"), snapshot => {
      members = snapshot.docs.map(item => ({ id: item.id, ...item.data() }))
        .sort((a, b) => (a.joinedOrder || 0) - (b.joinedOrder || 0));
      render();
    }, notifyError));

    subscriptions.push(onSnapshot(secretRef(code, user.id), snapshot => {
      ownSecret = snapshot.exists() ? snapshot.data() : null;
      render();
    }, notifyError));

    subscriptions.push(onSnapshot(roundRef(code), snapshot => {
      round = snapshot.exists() ? snapshot.data() : null;
      render();
    }, notifyError));

    subscriptions.push(onSnapshot(movesCollection(code), snapshot => {
      moves = snapshot.docs.map(item => ({ id: item.id, ...item.data() }));
      render();
    }, notifyError));

    subscriptions.push(onSnapshot(guessesCollection(code), snapshot => {
      guesses = snapshot.docs.map(item => ({ id: item.id, ...item.data() }))
        .sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
      render();
    }, notifyError));
  }

  async function createSession(gameType) {
    for (let attempt = 0; attempt < 8; attempt++) {
      const code = sessionCode();
      const ref = sessionRef(code);
      try {
        await runTransaction(db, async transaction => {
          const snapshot = await transaction.get(ref);
          if (snapshot.exists()) throw new Error("Ce code vient d’être pris, réessaie.");
          transaction.set(ref, {
            hostId: user.id,
            hostName: user.name,
            hostLastSeenAt: Date.now(),
            gameType,
            ...(gameType === "kart" ? { trackId: KART_TRACKS[0].id } : {}),
            status: "waiting",
            playerIds: [user.id],
            roundNumber: 0,
            createdAt: Date.now()
          });
          transaction.set(memberRef(code, user.id), {
            username: user.name,
            avatar: user.avatar,
            points: 0,
            matchWins: {},
            alive: true,
            joinedOrder: Date.now()
          });
        });
        listenToSession(code);
        return;
      } catch (error) {
        if (error?.message !== "Ce code vient d’être pris, réessaie.") throw error;
      }
    }
    throw new Error("Impossible de créer un code de session. Réessaie.");
  }

  async function joinSession(code) {
    const ref = sessionRef(code);
    await runTransaction(db, async transaction => {
      const [sessionSnapshot, playerSnapshot] = await Promise.all([
        transaction.get(ref),
        transaction.get(memberRef(code, user.id))
      ]);
      if (!sessionSnapshot.exists()) throw new Error("Code inconnu. Vérifie le code et réessaie.");
      const data = sessionSnapshot.data();
      if (data.status !== "waiting") throw new Error("Cette partie a déjà commencé ou est terminée.");
      const ids = Array.isArray(data.playerIds) ? data.playerIds : [];
      const maximum = ["duel", "puissance4"].includes(data.gameType) ? 2 : MAX_PLAYERS;
      if (!playerSnapshot.exists() && ids.length >= maximum) {
        throw new Error(`Le salon est complet (${maximum} joueurs maximum).`);
      }
      if (!playerSnapshot.exists()) {
        transaction.update(ref, { playerIds: [...ids, user.id] });
        transaction.set(memberRef(code, user.id), {
          username: user.name,
          avatar: user.avatar,
          points: 0,
          matchWins: {},
          alive: true,
          joinedOrder: Date.now()
        });
      }
    });
    listenToSession(code);
  }

  async function startSession() {
    if (!session || session.hostId !== user.id) return;
    await runTransaction(db, async transaction => {
      const ref = sessionRef(activeCode);
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists()) throw new Error("Le salon n’existe plus.");
      const current = snapshot.data();
      const playerIds = Array.isArray(current.playerIds) ? current.playerIds : [];
      const minimum = current.gameType === "enquete" ? 5 : current.gameType === "imposteur" ? 3 : 2;
      if (current.status !== "waiting") throw new Error("Cette partie a déjà commencé.");
      if (current.gameType === "puissance4" && playerIds.length !== 2) {
        throw new Error("Puissance 4 se joue à exactement deux joueurs.");
      }
      if (playerIds.length < minimum) {
        throw new Error(`Il faut au moins ${minimum} joueurs pour lancer cette partie.`);
      }

      const nextRound = (current.roundNumber || 0) + 1;
      if (current.gameType === "puissance4") {
        transaction.set(roundRef(activeCode), {
          phase: "playing",
          roundNumber: nextRound,
          player1Id: playerIds[0],
          player2Id: playerIds[1],
          currentPlayerId: playerIds[0],
          board: Array(POWER_FOUR_ROWS * POWER_FOUR_COLUMNS).fill(null),
          winnerId: "",
          isDraw: false,
          startedAt: Date.now()
        });
      } else if (current.gameType === "kart") {
        if (playerIds.length > MAX_PLAYERS) throw new Error(`Le circuit accepte ${MAX_PLAYERS} pilotes maximum.`);
        const characterSnapshots = await Promise.all(playerIds.map(playerId =>
          transaction.get(secretRef(activeCode, playerId))
        ));
        if (characterSnapshots.some(snapshot => !snapshot.exists() || !snapshot.data().characterId)) {
          throw new Error("Chaque pilote doit choisir son personnage avant le départ.");
        }
        playerIds.forEach((playerId, index) => {
          transaction.set(doc(db, SESSION_COLLECTION, activeCode, "moves", playerId), {
            characterId: characterSnapshots[index].data().characterId,
            progress: 0,
            lane: index % 2 === 0 ? -1.2 : 1.2,
            speed: 0,
            finishedAt: 0,
            updatedAt: Date.now()
          });
        });
        transaction.set(roundRef(activeCode), {
          phase: "race",
          roundNumber: nextRound,
          trackId: current.trackId || KART_TRACKS[0].id,
          laps: 3,
          startedAt: Date.now(),
          winnerId: ""
        });
      } else if (current.gameType === "imposteur") {
        const secretWord = randomItem(IMPOSTEUR_WORDS);
        const impostorId = randomItem(playerIds);
        const clueOrder = shuffled(playerIds);
        playerIds.forEach(playerId => {
          transaction.set(secretRef(activeCode, playerId), {
            roundNumber: nextRound,
            role: playerId === impostorId ? "imposteur" : "joueur",
            word: playerId === impostorId ? "" : secretWord,
            wordHint: playerId === impostorId ? IMPOSTEUR_WORD_HINTS[secretWord] || "Un objet ou une tradition de l'hiver." : ""
          });
        });
        transaction.set(roundRef(activeCode), {
          phase: "clues",
          roundNumber: nextRound,
          clueOrder,
          firstClueGiverId: clueOrder[0],
          nextClueIndex: 0,
          startedAt: Date.now()
        });
      } else if (current.gameType === "mot_secret") {
        const clueGiverId = playerIds[(nextRound - 1) % playerIds.length];
        const card = randomItem(SECRET_WORD_CARDS);
        playerIds.forEach(playerId => {
          transaction.set(secretRef(activeCode, playerId), {
            roundNumber: nextRound,
            role: playerId === clueGiverId ? "cluegiver" : "guesser",
            word: playerId === clueGiverId ? card.word : "",
            forbidden: playerId === clueGiverId ? card.forbidden : []
          });
        });
        transaction.set(roundRef(activeCode), {
          phase: "guessing",
          roundNumber: nextRound,
          clueGiverId,
          startedAt: Date.now(),
          deadlineAt: Date.now() + 60_000
        });
      } else if (current.gameType === "duel") {
        playerIds.forEach(playerId => {
          transaction.set(secretRef(activeCode, playerId), {
            roundNumber: nextRound,
            characterId: "",
            ready: false
          });
        });
        transaction.set(roundRef(activeCode), {
          phase: "select",
          roundNumber: nextRound,
          fighter1: { playerId: playerIds[0], health: 100, x: 30, action: "idle" },
          fighter2: { playerId: playerIds[1], health: 100, x: 70, action: "idle" },
          startedAt: Date.now(),
          winnerId: ""
        });
      } else {
        const roleIds = shuffled(playerIds);
        const assignedRoles = [
          { playerId: roleIds[0], role: "saboteur" },
          { playerId: roleIds[1], role: "voyante" }
        ];
        if (playerIds.length >= 7) assignedRoles.push({ playerId: roleIds[2], role: "gardien" });
        const roleById = new Map(assignedRoles.map(assignment => [assignment.playerId, assignment.role]));
        playerIds.forEach(playerId => {
          transaction.set(secretRef(activeCode, playerId), {
            role: roleById.get(playerId) || "lutin",
            alive: true,
            lastInvestigation: null
          });
          transaction.set(memberRef(activeCode, playerId), { alive: true }, { merge: true });
        });
        transaction.set(roundRef(activeCode), {
          phase: "night",
          nightNumber: 1,
          dayNumber: 0,
          expectedActions: playerIds.length >= 7 ? 3 : 2,
          lastProtectedId: "",
          startedAt: Date.now()
        });
      }
      transaction.update(ref, { status: "playing", roundNumber: nextRound });
    });
  }

  async function chooseKartCharacter(characterId) {
    if (!KART_CHARACTERS.some(character => character.id === characterId)) {
      throw new Error("Ce personnage n’existe pas.");
    }
    await Promise.all([
      setDoc(secretRef(activeCode, user.id), { characterId }, { merge: true }),
      updateDoc(memberRef(activeCode, user.id), { characterChosen: true, selectedCharacter: characterId })
    ]);
  }

  async function chooseKartTrack(trackId) {
    if (session?.hostId !== user.id) throw new Error("Seul l’hôte peut choisir le circuit.");
    if (!KART_TRACKS.some(track => track.id === trackId)) throw new Error("Ce circuit n’existe pas.");
    await updateDoc(sessionRef(activeCode), { trackId });
  }

  async function rematchKart() {
    if (session?.hostId !== user.id) throw new Error("Seul l’hôte peut relancer la course.");
    kartRemounting = true;
    try {
      await runTransaction(db, async transaction => {
        const currentRoundRef = roundRef(activeCode);
        const roundSnapshot = await transaction.get(currentRoundRef);
        if (!roundSnapshot.exists() || roundSnapshot.data().phase !== "finished") {
          throw new Error("La course n’est pas encore terminée.");
        }
        const playerIds = Array.isArray(session.playerIds) ? session.playerIds : [];
        const playerRefs = playerIds.map(playerId => doc(db, SESSION_COLLECTION, activeCode, "moves", playerId));
        const playerSnapshots = await Promise.all(playerRefs.map(ref => transaction.get(ref)));
        const nextRound = (roundSnapshot.data().roundNumber || 0) + 1;
        playerRefs.forEach((ref, index) => {
          const currentMove = playerSnapshots[index].data() || {};
          transaction.set(ref, {
            ...currentMove,
            progress: 0,
            lane: index % 2 === 0 ? -1.2 : 1.2,
            speed: 0,
            finishedAt: 0,
            updatedAt: Date.now()
          });
        });
        transaction.update(currentRoundRef, {
          phase: "race",
          roundNumber: nextRound,
          trackId: session.trackId || KART_TRACKS[0].id,
          startedAt: Date.now(),
          winnerId: ""
        });
      });
      if (kartRenderer) kartRenderer.destroy();
      kartRenderer = null;
      kartMountCode = "";
      errorMessage = "";
    } finally {
      kartRemounting = false;
    }
  }

  async function nextImposteurRound() {
    if (!session || session.hostId !== user.id) return;
    await runTransaction(db, async transaction => {
      const ref = sessionRef(activeCode);
      const [snapshot, roundSnapshot] = await Promise.all([
        transaction.get(ref),
        transaction.get(roundRef(activeCode))
      ]);
      if (!snapshot.exists() || snapshot.data().gameType !== "imposteur") {
        throw new Error("Cette partie n’est plus disponible.");
      }
      if (!roundSnapshot.exists() || roundSnapshot.data().phase !== "reveal") {
        throw new Error("Termine la manche avant d’en lancer une nouvelle.");
      }
      const playerIds = Array.isArray(snapshot.data().playerIds) ? snapshot.data().playerIds : [];
      if (playerIds.length < 3) throw new Error("Il faut au moins trois joueurs pour rejouer.");
      const nextRound = (snapshot.data().roundNumber || 0) + 1;
      const secretWord = randomItem(IMPOSTEUR_WORDS);
      const impostorId = randomItem(playerIds);
      const clueOrder = shuffled(playerIds);
      playerIds.forEach(playerId => {
        transaction.set(secretRef(activeCode, playerId), {
          roundNumber: nextRound,
          role: playerId === impostorId ? "imposteur" : "joueur",
          word: playerId === impostorId ? "" : secretWord,
          wordHint: playerId === impostorId ? IMPOSTEUR_WORD_HINTS[secretWord] || "Un objet ou une tradition de l'hiver." : ""
        });
      });
      transaction.set(roundRef(activeCode), {
        phase: "clues",
        roundNumber: nextRound,
        clueOrder,
        firstClueGiverId: clueOrder[0],
        nextClueIndex: 0,
        startedAt: Date.now()
      });
      transaction.update(ref, { roundNumber: nextRound });
    });
  }

  async function startImposteurVote() {
    if (session?.hostId !== user.id || round?.phase !== "clues") throw new Error("Seul l’hôte peut ouvrir le vote.");
    const clueCount = moves.filter(move =>
      move.roundNumber === round?.roundNumber && String(move.clue || "").trim()
    ).length;
    if (clueCount < members.length) throw new Error("Attends que tout le monde ait donné son indice.");
    await updateDoc(roundRef(activeCode), { phase: "vote" });
  }

  async function revealImposteur() {
    if (session?.hostId !== user.id || round?.phase !== "vote") throw new Error("Seul l’hôte peut révéler les rôles.");
    const [privateSnapshot, moveSnapshot] = await Promise.all([
      getDocs(collection(db, SESSION_COLLECTION, activeCode, "private")),
      getDocs(movesCollection(activeCode))
    ]);
    const secrets = privateSnapshot.docs.map(item => ({ id: item.id, ...item.data() }))
      .filter(item => item.roundNumber === round?.roundNumber);
    const currentMoves = moveSnapshot.docs.map(item => ({ id: item.id, ...item.data() }))
      .filter(item => item.roundNumber === round?.roundNumber);
    const impostor = secrets.find(item => item.role === "imposteur");
    if (!impostor || currentMoves.filter(move => move.voteFor).length < members.length) {
      throw new Error("Tous les votes doivent être enregistrés avant la révélation.");
    }

    const voteCounts = {};
    currentMoves.forEach(move => {
      if (move.voteFor) voteCounts[move.voteFor] = (voteCounts[move.voteFor] || 0) + 1;
    });
    const highestVotes = Math.max(...Object.values(voteCounts));
    const topCandidates = Object.entries(voteCounts)
      .filter(([, count]) => count === highestVotes)
      .map(([playerId]) => playerId);
    const caught = topCandidates.length === 1 && topCandidates[0] === impostor.id;
    const roles = secrets.map(item => ({
      playerId: item.id,
      role: item.role,
      username: members.find(member => member.id === item.id)?.username || "Joueur"
    }));

    await updateDoc(roundRef(activeCode), {
      phase: "reveal",
      reveal: {
        word: secrets.find(item => item.role === "joueur")?.word || "",
        impostorId: impostor.id,
        impostorName: members.find(member => member.id === impostor.id)?.username || "Imposteur",
        roles,
        voteCounts,
        winner: caught ? "joueurs" : "imposteur"
      }
    });
  }

  async function submitClue(clue) {
    const value = clue.trim().slice(0, 60);
    if (!value) throw new Error("Écris un indice avant de l’envoyer.");
    const moveRef = doc(db, SESSION_COLLECTION, activeCode, "moves", user.id);
    await runTransaction(db, async transaction => {
      const snapshot = await transaction.get(roundRef(activeCode));
      const moveSnapshot = await transaction.get(moveRef);
      if (!snapshot.exists() || snapshot.data().phase !== "clues") throw new Error("La phase des indices est terminée.");
      const roundState = snapshot.data();
      const clueOrder = Array.isArray(roundState.clueOrder) ? roundState.clueOrder : [];
      const nextClueIndex = Number.isInteger(roundState.nextClueIndex) ? roundState.nextClueIndex : 0;
      if (clueOrder.length && clueOrder[nextClueIndex] !== user.id) {
        const nextPlayer = members.find(member => member.id === clueOrder[nextClueIndex]);
        throw new Error(`Attends le tour de ${nextPlayer?.username || "la personne suivante"}.`);
      }
      if (moveSnapshot.exists() && moveSnapshot.data().roundNumber === snapshot.data().roundNumber) {
        throw new Error("Ton indice est déjà envoyé.");
      }
      transaction.set(moveRef, {
        roundNumber: roundState.roundNumber,
        clue: value,
        username: user.name,
        voteFor: ""
      });
      if (clueOrder.length) transaction.update(roundRef(activeCode), { nextClueIndex: nextClueIndex + 1 });
    });
  }

  async function submitVote(targetId) {
    if (targetId === user.id || !members.some(member => member.id === targetId)) {
      throw new Error("Choisis un autre joueur du salon.");
    }
    const moveRef = doc(db, SESSION_COLLECTION, activeCode, "moves", user.id);
    await runTransaction(db, async transaction => {
      const snapshot = await transaction.get(roundRef(activeCode));
      const moveSnapshot = await transaction.get(moveRef);
      if (!snapshot.exists() || snapshot.data().phase !== "vote") throw new Error("Le vote n’est pas ouvert.");
      if (moveSnapshot.exists() && moveSnapshot.data().roundNumber === snapshot.data().roundNumber && moveSnapshot.data().voteFor) {
        throw new Error("Tu as déjà voté.");
      }
      transaction.set(moveRef, {
        roundNumber: snapshot.data().roundNumber,
        username: user.name,
        voteFor: targetId
      }, { merge: true });
    });
  }

  async function submitGuess(guess) {
    const value = guess.trim().slice(0, 80);
    if (!value) throw new Error("Écris une proposition avant de l’envoyer.");
    if (round?.phase !== "guessing" || round.clueGiverId === user.id) {
      throw new Error("Tu ne peux pas proposer de réponse pendant cette phase.");
    }
    if (round?.deadlineAt && Date.now() > round.deadlineAt) throw new Error("Le temps est écoulé. Attends le prochain tour.");
    if (normalizeAnswer(value) === normalizeAnswer(ownSecret?.word)) {
      throw new Error("Tu es la personne qui fait deviner : laisse les autres répondre !");
    }
    await addDoc(guessesCollection(activeCode), {
      roundNumber: round.roundNumber,
      userId: user.id,
      username: user.name,
      guess: value,
      createdAt: Date.now()
    });
  }

  async function validateGuess(guess) {
    if (user.id !== round?.clueGiverId) throw new Error("Seule la personne qui fait deviner peut valider.");
    if (guess.userId === round.clueGiverId) throw new Error("La personne qui fait deviner ne peut pas gagner cette manche.");
    if (round?.deadlineAt && Date.now() > round.deadlineAt) throw new Error("Le temps est écoulé. Attends le prochain tour.");
    if (normalizeAnswer(guess.guess) !== normalizeAnswer(ownSecret?.word)) {
      throw new Error("Cette proposition ne correspond pas au mot secret.");
    }
    const ref = roundRef(activeCode);
    const winnerRef = memberRef(activeCode, guess.userId);
    await runTransaction(db, async transaction => {
      const [roundSnapshot, winnerSnapshot] = await Promise.all([
        transaction.get(ref),
        transaction.get(winnerRef)
      ]);
      if (!roundSnapshot.exists() || roundSnapshot.data().phase !== "guessing") {
        throw new Error("Cette manche est déjà terminée.");
      }
      transaction.update(ref, {
        phase: "found",
        winnerId: guess.userId,
        winnerName: guess.username
      });
      if (winnerSnapshot.exists()) {
        transaction.update(winnerRef, { points: (winnerSnapshot.data().points || 0) + 1 });
      }
    });
  }

  async function nextSecretRound() {
    if (!session || session.hostId !== user.id) return;
    await runTransaction(db, async transaction => {
      const ref = sessionRef(activeCode);
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists() || snapshot.data().status !== "playing") throw new Error("La partie n’est plus active.");
      const playerIds = Array.isArray(snapshot.data().playerIds) ? snapshot.data().playerIds : [];
      if (playerIds.length < 2) throw new Error("Il faut au moins deux joueurs pour continuer.");
      const nextRound = (snapshot.data().roundNumber || 0) + 1;
      const clueGiverId = playerIds[(nextRound - 1) % playerIds.length];
      const card = randomItem(SECRET_WORD_CARDS);
      playerIds.forEach(playerId => {
        transaction.set(secretRef(activeCode, playerId), {
          roundNumber: nextRound,
          role: playerId === clueGiverId ? "cluegiver" : "guesser",
          word: playerId === clueGiverId ? card.word : "",
          forbidden: playerId === clueGiverId ? card.forbidden : []
        });
      });
      transaction.set(roundRef(activeCode), {
        phase: "guessing",
        roundNumber: nextRound,
        clueGiverId,
        startedAt: Date.now(),
        deadlineAt: Date.now() + 60_000
      });
      transaction.update(ref, { roundNumber: nextRound });
    });
  }

  async function displayNorthPoleOnTv() {
    if (session?.gameType !== "enquete") throw new Error("Cette session n’est pas une Enquête au Pôle Nord.");
    await setDoc(doc(db, PARTY_STATE_COLLECTION, "north_pole"), {
      roundId: activeCode,
      updatedAt: Date.now()
    });
    await setDoc(doc(db, PARTY_STATE_COLLECTION, PARTY_STATE_DOC), {
      mode: "north_pole",
      roundId: activeCode
    });
  }

  async function submitNorthPoleNightAction(targetId) {
    const roleAction = {
      saboteur: "sabotage",
      voyante: "investigate",
      gardien: "protect"
    }[ownSecret?.role];
    if (round?.phase !== "night" || !roleAction || ownSecret?.alive === false) {
      throw new Error("Tu n’as pas d’action à faire cette nuit.");
    }
    if (!members.some(member => member.id === targetId && member.alive !== false)) {
      throw new Error("Choisis un joueur encore en jeu.");
    }
    if (roleAction !== "protect" && targetId === user.id) {
      throw new Error("Tu ne peux pas choisir ta propre personne.");
    }
    if (roleAction === "protect" && targetId === round.lastProtectedId) {
      throw new Error("Le Gardien ne peut pas protéger la même personne deux nuits de suite.");
    }
    const moveRef = doc(db, SESSION_COLLECTION, activeCode, "moves", user.id);
    await runTransaction(db, async transaction => {
      const [roundSnapshot, moveSnapshot] = await Promise.all([
        transaction.get(roundRef(activeCode)),
        transaction.get(moveRef)
      ]);
      if (!roundSnapshot.exists() || roundSnapshot.data().phase !== "night") {
        throw new Error("La nuit est déjà terminée.");
      }
      if (moveSnapshot.exists() && moveSnapshot.data().nightNumber === roundSnapshot.data().nightNumber && moveSnapshot.data().nightAction) {
        throw new Error("Ton action secrète est déjà envoyée.");
      }
      transaction.set(moveRef, {
        nightNumber: roundSnapshot.data().nightNumber,
        nightAction: { type: roleAction, targetId }
      }, { merge: true });
    });
  }

  async function resolveNorthPoleNight() {
    if (session?.hostId !== user.id || round?.phase !== "night") {
      throw new Error("Seul l’hôte peut révéler l’aube.");
    }
    const [privateSnapshot, moveSnapshot, playerSnapshot] = await Promise.all([
      getDocs(collection(db, SESSION_COLLECTION, activeCode, "private")),
      getDocs(movesCollection(activeCode)),
      getDocs(collection(db, SESSION_COLLECTION, activeCode, "players"))
    ]);
    const roleCards = privateSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    const livingCards = roleCards.filter(card => card.alive !== false);
    const currentMoves = moveSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    const nightMoves = currentMoves.filter(move => move.nightNumber === round.nightNumber && move.nightAction);
    const playerRecords = playerSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    const roleToAction = { saboteur: "sabotage", voyante: "investigate", gardien: "protect" };
    const activeActors = livingCards.filter(card => roleToAction[card.role]);
    if (activeActors.some(card => !nightMoves.some(move =>
      move.id === card.id && move.nightAction.type === roleToAction[card.role] && move.nightAction.targetId
    ))) {
      throw new Error("Attends que tous les rôles actifs aient choisi leur action.");
    }

    const actionByRole = role => {
      const actor = livingCards.find(card => card.role === role);
      return actor ? nightMoves.find(move => move.id === actor.id)?.nightAction : null;
    };
    const sabotage = actionByRole("saboteur");
    const investigation = actionByRole("voyante");
    const protection = actionByRole("gardien");
    const investigatorActor = livingCards.find(card => card.role === "voyante");
    if (!sabotage?.targetId) throw new Error("Le saboteur n’a pas encore choisi sa cible.");

    const playerById = new Map(playerRecords.map(player => [player.id, player]));
    const cardById = new Map(roleCards.map(card => [card.id, card]));
    const activePlayerIds = new Set(playerRecords.filter(player => player.alive !== false).map(player => player.id));
    const saboteur = livingCards.find(card => card.role === "saboteur");
    if (!activePlayerIds.has(sabotage.targetId) || sabotage.targetId === saboteur?.id) {
      throw new Error("La cible du sabotage n’est pas valide.");
    }
    if (investigation?.targetId && (!activePlayerIds.has(investigation.targetId) || investigation.targetId === investigatorActor?.id)) {
      throw new Error("La cible de l’enquête n’est pas valide.");
    }
    if (protection?.targetId && (!activePlayerIds.has(protection.targetId) || protection.targetId === round.lastProtectedId)) {
      throw new Error("La cible de protection n’est pas valide.");
    }
    const protectedTarget = protection?.targetId || "";
    const eliminatedId = sabotage.targetId === protectedTarget ? "" : sabotage.targetId;
    const eliminatedPlayer = eliminatedId ? playerById.get(eliminatedId) : null;
    const eliminatedCard = eliminatedId ? cardById.get(eliminatedId) : null;
    const nextLivingCards = livingCards.filter(card => card.id !== eliminatedId);
    const saboteurCount = nextLivingCards.filter(card => card.role === "saboteur").length;
    const innocentCount = nextLivingCards.length - saboteurCount;
    const winner = saboteurCount === 0 ? "lutins" : saboteurCount >= innocentCount ? "saboteurs" : "";
    const roleNames = { saboteur: "Saboteur", voyante: "Voyante", gardien: "Gardien", lutin: "Lutin" };
    const revealRoles = roleCards.map(card => ({
      playerId: card.id,
      username: playerById.get(card.id)?.username || "Joueur",
      role: card.role,
      roleName: roleNames[card.role] || "Lutin"
    }));
    const nightResult = eliminatedPlayer && eliminatedCard
      ? {
          text: `${eliminatedPlayer.username || "Un lutin"} a été retrouvé saboté.`,
          eliminatedId,
          eliminatedName: eliminatedPlayer.username || "Un lutin",
          eliminatedRole: eliminatedCard.role
        }
      : { text: "Personne n’a été éliminé cette nuit.", eliminatedId: "" };

    const batch = writeBatch(db);
    const privateUpdates = new Map();
    if (eliminatedId) {
      batch.update(memberRef(activeCode, eliminatedId), { alive: false });
      privateUpdates.set(eliminatedId, { alive: false });
    }
    if (investigation?.targetId) {
      const target = cardById.get(investigation.targetId);
      const targetName = playerById.get(investigation.targetId)?.username || "Joueur";
      if (investigatorActor) {
        privateUpdates.set(investigatorActor.id, {
          ...(privateUpdates.get(investigatorActor.id) || {}),
          lastInvestigation: {
            nightNumber: round.nightNumber,
            targetName,
            result: target?.role === "saboteur" ? "Saboteur" : "Innocent"
          }
        });
      }
    }
    privateUpdates.forEach((updates, playerId) => {
      batch.set(secretRef(activeCode, playerId), updates, { merge: true });
    });
    batch.update(roundRef(activeCode), {
      phase: winner ? "finished" : "day",
      dayNumber: round.dayNumber + 1,
      expectedActions: nextLivingCards.filter(card => roleToAction[card.role]).length,
      lastProtectedId: protectedTarget,
      lastDayResult: null,
      lastNightResult: nightResult,
      ...(winner ? { winner, revealRoles } : {})
    });
    if (winner) batch.update(sessionRef(activeCode), { status: "finished" });
    await batch.commit();
  }

  async function submitNorthPoleVote(targetId) {
    if (round?.phase !== "day") throw new Error("Le vote du village n’est pas ouvert.");
    if (targetId === user.id || !members.some(member => member.id === targetId && member.alive !== false)) {
      throw new Error("Choisis un autre joueur encore en jeu.");
    }
    const moveRef = doc(db, SESSION_COLLECTION, activeCode, "moves", user.id);
    await runTransaction(db, async transaction => {
      const [roundSnapshot, moveSnapshot] = await Promise.all([
        transaction.get(roundRef(activeCode)),
        transaction.get(moveRef)
      ]);
      if (!roundSnapshot.exists() || roundSnapshot.data().phase !== "day") {
        throw new Error("Le vote est déjà terminé.");
      }
      if (moveSnapshot.exists() && moveSnapshot.data().voteDay === roundSnapshot.data().dayNumber) {
        throw new Error("Tu as déjà voté aujourd’hui.");
      }
      transaction.set(moveRef, {
        voteDay: roundSnapshot.data().dayNumber,
        voteTargetId: targetId
      }, { merge: true });
    });
  }

  async function resolveNorthPoleDay() {
    if (session?.hostId !== user.id || round?.phase !== "day") {
      throw new Error("Seul l’hôte peut clore le vote du village.");
    }
    const [playerSnapshot, privateSnapshot, moveSnapshot] = await Promise.all([
      getDocs(collection(db, SESSION_COLLECTION, activeCode, "players")),
      getDocs(collection(db, SESSION_COLLECTION, activeCode, "private")),
      getDocs(movesCollection(activeCode))
    ]);
    const playerRecords = playerSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    const alivePlayers = playerRecords.filter(player => player.alive !== false);
    const currentMoves = moveSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    const todaysVotes = currentMoves.filter(move => move.voteDay === round.dayNumber && move.voteTargetId);
    if (alivePlayers.some(player => !todaysVotes.some(move => move.id === player.id))) {
      throw new Error("Attends les votes de tous les joueurs encore en vie.");
    }

    const aliveIds = new Set(alivePlayers.map(player => player.id));
    const voteCounts = {};
    todaysVotes.forEach(move => {
      if (aliveIds.has(move.voteTargetId)) {
        voteCounts[move.voteTargetId] = (voteCounts[move.voteTargetId] || 0) + 1;
      }
    });
    const highestVotes = Math.max(0, ...Object.values(voteCounts));
    const leaders = Object.entries(voteCounts)
      .filter(([, count]) => count === highestVotes && highestVotes > 0)
      .map(([playerId]) => playerId);
    const eliminatedId = leaders.length === 1 ? leaders[0] : "";
    const eliminatedPlayer = playerRecords.find(player => player.id === eliminatedId);
    const roleCards = privateSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
    const roleById = new Map(roleCards.map(card => [card.id, card]));
    const eliminatedRole = roleById.get(eliminatedId)?.role || "";
    const nextLivingCards = roleCards.filter(card => card.alive !== false && card.id !== eliminatedId);
    const saboteurCount = nextLivingCards.filter(card => card.role === "saboteur").length;
    const innocentCount = nextLivingCards.length - saboteurCount;
    const winner = saboteurCount === 0
      ? "lutins"
      : saboteurCount >= innocentCount || round.dayNumber >= MAX_NORTH_POLE_DAYS
        ? "saboteurs"
        : "";
    const roleNames = { saboteur: "Saboteur", voyante: "Voyante", gardien: "Gardien", lutin: "Lutin" };
    const revealRoles = roleCards.map(card => ({
      playerId: card.id,
      username: playerRecords.find(player => player.id === card.id)?.username || "Joueur",
      role: card.role,
      roleName: roleNames[card.role] || "Lutin"
    }));
    const batch = writeBatch(db);
    if (eliminatedId) {
      batch.update(memberRef(activeCode, eliminatedId), { alive: false });
      batch.set(secretRef(activeCode, eliminatedId), { alive: false }, { merge: true });
    }
    batch.update(roundRef(activeCode), {
      phase: winner ? "finished" : "night",
      nightNumber: round.nightNumber + 1,
      expectedActions: nextLivingCards.filter(card => ["saboteur", "voyante", "gardien"].includes(card.role)).length,
      lastDayResult: eliminatedId
        ? {
            eliminatedId,
            eliminatedName: eliminatedPlayer?.username || "Un joueur",
            eliminatedRole
          }
        : { eliminatedId: "", tied: leaders.length > 1 },
      ...(winner ? { winner, revealRoles } : {})
    });
    if (winner) batch.update(sessionRef(activeCode), { status: "finished" });
    await batch.commit();
  }

  async function exitSession() {
    if (!session) return;
    const code = activeCode;
    if (session.hostId === user.id) {
      if (session.status !== "finished") {
        await updateDoc(sessionRef(code), { status: "closed", closedAt: Date.now() });
      }
    } else if (session.gameType === "enquete" && session.status === "playing") {
      const [privateSnapshot, playerSnapshot] = await Promise.all([
        getDocs(collection(db, SESSION_COLLECTION, code, "private")),
        getDocs(collection(db, SESSION_COLLECTION, code, "players"))
      ]);
      const roleCards = privateSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
      const playerRecords = playerSnapshot.docs.map(item => ({ id: item.id, ...item.data() }));
      const remainingCards = roleCards.filter(card => card.id !== user.id && card.alive !== false);
      const saboteurCount = remainingCards.filter(card => card.role === "saboteur").length;
      const innocentCount = remainingCards.length - saboteurCount;
      const winner = saboteurCount === 0
        ? "lutins"
        : saboteurCount >= innocentCount
          ? "saboteurs"
          : "";
      const roleNames = { saboteur: "Saboteur", voyante: "Voyante", gardien: "Gardien", lutin: "Lutin" };
      const revealRoles = roleCards.map(card => ({
        playerId: card.id,
        username: playerRecords.find(player => player.id === card.id)?.username || "Joueur",
        role: card.role,
        roleName: roleNames[card.role] || "Lutin"
      }));
      const batch = writeBatch(db);
      batch.update(memberRef(code, user.id), { alive: false, hasLeft: true });
      batch.set(secretRef(code, user.id), { alive: false }, { merge: true });
      batch.update(roundRef(code), {
        expectedActions: remainingCards.filter(card => ["saboteur", "voyante", "gardien"].includes(card.role)).length,
        ...(winner ? { phase: "finished", winner, revealRoles } : {})
      });
      if (winner) batch.update(sessionRef(code), { status: "finished" });
      await batch.commit();
    } else {
      await updateDoc(sessionRef(code), { playerIds: arrayRemove(user.id) });
      await Promise.all([
        deleteDoc(memberRef(code, user.id)),
        deleteDoc(secretRef(code, user.id)),
        deleteDoc(doc(db, SESSION_COLLECTION, code, "moves", user.id))
      ]);
    }
    stopListening();
    activeCode = "";
    session = null;
    members = [];
    ownSecret = null;
    round = null;
    moves = [];
    guesses = [];
    roleCardVisible = false;
    lastNorthPoleNight = 0;
    errorMessage = "";
    reconnecting = false;
    localStorage.removeItem("friendGameSessionCode");
  }

  async function takeOverHost() {
    if (!session || session.status !== "waiting" || !activeCode) {
      throw new Error("La relève n’est possible que dans un salon en attente.");
    }
    const code = activeCode;
    await runTransaction(db, async transaction => {
      const ref = sessionRef(code);
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists()) throw new Error("Ce salon n’existe plus.");
      const current = snapshot.data();
      if (current.hostId === user.id) return;
      if (current.status !== "waiting") throw new Error("La partie a déjà commencé.");
      const lastSeenAt = Number(current.hostLastSeenAt);
      if (!lastSeenAt || Date.now() - lastSeenAt <= HOST_STALE_MS) {
        throw new Error("L’hôte est encore actif. Réessaie dans un instant.");
      }
      const playerSnapshot = await transaction.get(memberRef(code, user.id));
      const playerIds = Array.isArray(current.playerIds) ? current.playerIds : [];
      if (!playerSnapshot.exists() || !playerIds.includes(user.id)) {
        throw new Error("Tu ne fais plus partie de ce salon.");
      }
      transaction.update(ref, {
        hostId: user.id,
        hostName: user.name,
        hostLastSeenAt: Date.now()
      });
    });
    session = { ...session, hostId: user.id, hostName: user.name, hostLastSeenAt: Date.now() };
    lastHostHeartbeatSentAt = session.hostLastSeenAt;
    hostDisconnected = false;
    errorMessage = "";
  }

  function renderLobby() {
    container.innerHTML = `
      ${!navigator.onLine || errorMessage ? connectionNotice() : ""}
      <div class="mode-badge">🎲 Jeux entre amis</div>
      <p class="mission-note">Crée un salon privé ou rejoins tes amis avec leur code. De 2 à ${MAX_PLAYERS} joueurs.</p>
      <div class="friend-game-options">
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="enquete">❄️ Créer l’Enquête au Pôle Nord</button>
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="imposteur">🕵️ Créer une partie d’Imposteur</button>
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="mot_secret">💬 Créer une partie de Mot secret</button>
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="duel">🥊 Créer un duel Noël 1 contre 1</button>
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="kart">🏎️ Créer une course 3D Grinch Kart</button>
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="puissance4">🔴🟡 Créer une partie de Puissance 4</button>
      </div>
      ${renderFriendRules()}
      <form id="friendJoinForm" class="friend-join-form">
        <label for="friendJoinCode">Ou rejoindre avec un code</label>
        <input id="friendJoinCode" class="party-input" inputmode="numeric" autocomplete="one-time-code" maxlength="6" placeholder="Code à 6 chiffres" required>
        <button type="submit" class="btn-gold">Rejoindre le salon</button>
      </form>
      ${errorMessage ? `<div class="points-toast friend-error">${escapeHtml(errorMessage)}</div>` : ""}
    `;
  }

  function renderMembers() {
    return `
      <div class="friend-roster">
        ${members.map(member => `
          <div class="friend-roster-item">
            <img src="${escapeHtml(member.avatar || "static/png/naima.png")}" alt="">
            <span>${escapeHtml(member.username || "Joueur")}</span>
              ${member.alive === false ? `<small>${member.hasLeft ? "Parti" : "Éliminé"}</small>` : ""}
              ${session.status === "playing" && session.gameType !== "enquete" ? `<small>⭐ ${member.points || 0}</small>` : ""}
            ${member.id === session.hostId ? "<small>Hôte</small>" : ""}
          </div>
        `).join("")}
      </div>
    `;
  }

  function renderFriendScoreboard() {
    const scoreboard = members.slice().sort((a, b) =>
      (Number(b.points) || 0) - (Number(a.points) || 0)
    );
    return `
      <div class="friend-scoreboard">
        <strong>⭐ Points du salon</strong>
        ${scoreboard.map((member, index) => `
          <div><span>${index + 1}. ${escapeHtml(member.username || "Joueur")}</span><b>${Number(member.points) || 0}</b></div>
        `).join("")}
      </div>
    `;
  }

  function renderWaitingRoom() {
    const isHost = session.hostId === user.id;
    const gameName = session.gameType === "imposteur" ? "Imposteur" : session.gameType === "enquete" ? "L’Enquête au Pôle Nord" : session.gameType === "duel" ? "Duel Noël" : session.gameType === "kart" ? "Grinch Kart 3D" : session.gameType === "puissance4" ? "Puissance 4" : "Mot secret";
    const minPlayers = session.gameType === "enquete" ? 5 : session.gameType === "imposteur" ? 3 : session.gameType === "duel" ? 2 : 2;
    const selectedKart = ownSecret?.characterId || "";
    const allKartCharactersChosen = session.gameType !== "kart" || members.every(member => member.characterChosen === true);
    const hasEnoughPlayers = session.gameType === "puissance4" ? members.length === 2 : members.length >= minPlayers;
    return `
      <div class="friend-room-heading">
        <div class="mode-badge">${session.gameType === "imposteur" ? "🕵️" : session.gameType === "kart" ? "🏎️" : session.gameType === "puissance4" ? "🔴🟡" : "💬"} ${gameName}</div>
        <p class="mission-note">Partage ce code avec les joueurs que tu veux inviter.</p>
        <button type="button" class="friend-room-code" data-friend-action="copy-code" aria-label="Copier le code ${escapeHtml(activeCode)}">${escapeHtml(activeCode)} <span>📋</span></button>
        <small>${members.length}/${["duel", "puissance4"].includes(session.gameType) ? 2 : MAX_PLAYERS} joueurs • minimum ${minPlayers}</small>
      </div>
      ${session.gameType === "kart" ? `
        <p class="mission-note">Choisis ton pilote et un circuit complet de 3 tours !</p>
        <div class="kart-character-grid">
          ${KART_CHARACTERS.map(character => `
            <button type="button" class="kart-character-card ${selectedKart === character.id ? "selected" : ""}" data-friend-action="kart-character" data-character="${character.id}" style="--kart-color:${character.color}">
              <span>${character.emoji}</span><strong>${character.name}</strong>
            </button>
          `).join("")}
        </div>
        <p class="mission-note">${isHost ? "Choisis le circuit :" : `Circuit choisi : ${escapeHtml(KART_TRACKS.find(track => track.id === session.trackId)?.name || KART_TRACKS[0].name)}`}</p>
        <div class="kart-track-grid">
          ${KART_TRACKS.map(track => isHost ? `
            <button type="button" class="kart-track-card ${session.trackId === track.id ? "selected" : ""}" data-friend-action="kart-track" data-track="${track.id}">
              <strong>${track.name}</strong><small>${track.description}</small>
            </button>
          ` : `
            <div class="kart-track-card ${session.trackId === track.id ? "selected" : ""}">
              <strong>${track.name}</strong><small>${track.description}</small>
            </div>
          `).join("")}
        </div>
      ` : ""}
      ${renderFriendRules(session.gameType)}
      ${renderMembers()}
      ${session.gameType === "enquete" ? `<button type="button" class="friend-tv-button" data-friend-action="display-tv">📺 Afficher sur le Grand Écran</button>` : ""}
      ${isHost ? `<button type="button" class="btn-gold" data-friend-action="start" ${!hasEnoughPlayers || busy || !allKartCharactersChosen ? "disabled" : ""}>🚀 ${session.gameType === "kart" ? "Donner le départ" : "Lancer la partie"}</button>` : `<p class="mission-note">⏳ En attente du lancement par l’hôte…</p>`}
      ${session.gameType === "kart" && !allKartCharactersChosen ? `<p class="mission-note">⏳ Chaque pilote doit choisir son personnage pour démarrer.</p>` : ""}
      <button type="button" class="friend-text-button" data-friend-action="exit">Quitter le salon</button>
    `;
  }

  function friendSceneMarkup(label) {
    return `<div data-friend-3d role="img" aria-label="${escapeHtml(label)}" style="position:relative;width:100%;height:clamp(220px,38vw,340px);min-height:220px;margin:12px 0 18px;overflow:hidden;border:1px solid rgba(200,225,255,.3);border-radius:18px;background:linear-gradient(180deg,#07172d,#b7dff5);box-shadow:0 12px 32px rgba(0,0,0,.28);touch-action:none"></div>`;
  }

  function gameboyKey(gameType, roundNumber) {
    return `${activeCode}:${gameType}:${roundNumber}`;
  }

  function gameboyFullscreenClass(key, active) {
    return active && dismissedGameboyKey !== key ? "gameboy-fullscreen" : "";
  }

  function renderImposteurGame() {
    if (!round || !ownSecret || ownSecret.roundNumber !== round.roundNumber) {
      return `<div class="points-toast">⏳ Distribution des rôles...</div>`;
    }
    const currentMoves = moves.filter(move => move.roundNumber === round.roundNumber);
    const memberById = new Map(members.map(member => [member.id, member]));
    const ownMove = currentMoves.find(move => move.id === user.id);
    const roleLabel = ownSecret.role === "imposteur"
      ? `Tu es l’imposteur • Indice : ${ownSecret.wordHint || "Un objet ou une tradition de l'hiver."}`
      : `Ton mot : ${ownSecret.word}`;
    const clueOrder = Array.isArray(round.clueOrder) ? round.clueOrder : [];
    const nextClueGiverId = clueOrder[round.nextClueIndex || 0] || "";
    const firstClueGiverName = memberById.get(round.firstClueGiverId || clueOrder[0])?.username || "";
    let phaseHtml = "";

    if (round.phase === "clues") {
      phaseHtml = ownMove?.clue
        ? `<div class="points-toast">✅ Ton indice est envoyé : « ${escapeHtml(ownMove.clue)} »</div>`
        : !clueOrder.length || nextClueGiverId === user.id
          ? `<form id="friendClueForm"><label for="friendClue">Donne un indice sans révéler directement le mot</label><input id="friendClue" class="party-input" maxlength="60" required><button class="btn-gold" type="submit">Envoyer mon indice</button></form>`
          : `<div class="points-toast">⏳ ${escapeHtml(memberById.get(nextClueGiverId)?.username || "La personne suivante")} donne son indice en premier.</div>`;
      phaseHtml += `<div class="friend-clues">${currentMoves.filter(move => move.clue).map(move => `<div><strong>${escapeHtml(memberById.get(move.id)?.username || move.username || "Joueur")} :</strong> ${escapeHtml(move.clue)}</div>`).join("")}</div>`;
      if (session.hostId === user.id) {
        phaseHtml += `<button type="button" class="btn-gold" data-friend-action="open-vote" ${currentMoves.filter(move => move.clue).length < members.length ? "disabled" : ""}>🗳️ Ouvrir les votes</button>`;
      }
    } else if (round.phase === "vote") {
      phaseHtml = `<p class="mission-note">Vote pour la personne que tu soupçonnes. Ton vote ne peut pas être modifié.</p>
        <div class="friend-vote-list">${members.filter(member => member.id !== user.id).map(member => `
          <button type="button" class="friend-vote-button" data-friend-action="vote" data-target="${escapeHtml(member.id)}" ${ownMove?.voteFor ? "disabled" : ""}>
            ${escapeHtml(member.username)}${ownMove?.voteFor === member.id ? " • Ton vote" : ""}
          </button>
        `).join("")}</div>
        ${ownMove?.voteFor ? `<div class="points-toast">✅ Vote enregistré</div>` : ""}
        ${session.hostId === user.id ? `<button type="button" class="btn-gold" data-friend-action="reveal" ${currentMoves.filter(move => move.voteFor).length < members.length ? "disabled" : ""}>🎭 Révéler les rôles</button>` : ""}`;
    } else if (round.phase === "reveal") {
      const reveal = round.reveal || {};
      phaseHtml = `
        <div class="points-toast">${reveal.winner === "joueurs" ? "🎉 Les joueurs ont démasqué l’imposteur !" : "🕵️ L’imposteur a gagné !"}</div>
        <p class="friend-secret-reveal">Le mot était <strong>${escapeHtml(reveal.word || "")}</strong></p>
        <div class="friend-clues">${(reveal.roles || []).map(role => `<div>${escapeHtml(role.username)} — ${role.role === "imposteur" ? "🕵️ Imposteur" : "✅ Joueur"}</div>`).join("")}</div>
        <div class="friend-clues">${Object.entries(reveal.voteCounts || {}).map(([playerId, count]) => `<div>${escapeHtml(memberById.get(playerId)?.username || "Joueur")} : ${count} vote${count > 1 ? "s" : ""}</div>`).join("")}</div>
        ${session.hostId === user.id ? `<button type="button" class="btn-gold" data-friend-action="next-imposteur-round">🔄 Rejouer une manche</button>` : `<p class="mission-note">⏳ En attente de l’hôte pour lancer la manche suivante.</p>`}
      `;
    }

    return `
      <div class="mode-badge">🕵️ Imposteur • Manche ${round.roundNumber}</div>
      ${friendSceneMarkup("Scène 3D d’enquête avec les joueurs du salon")}
      <div class="friend-private-card">${escapeHtml(roleLabel)}</div>
      <p class="mission-note">${round.phase === "clues" ? `Chacun donne un indice. L’imposteur doit se fondre dans le groupe.${firstClueGiverName ? ` ${escapeHtml(firstClueGiverName)} commence cette manche.` : ""}` : round.phase === "vote" ? "Qui n’a pas reçu le mot ?" : "Voici la révélation de la manche."}</p>
      ${phaseHtml}
      ${session.hostId === user.id ? `<button type="button" class="friend-text-button" data-friend-action="exit">Terminer la partie</button>` : `<button type="button" class="friend-text-button" data-friend-action="exit">Quitter la partie</button>`}
    `;
  }

  function renderSecretWordGame() {
    if (!round || !ownSecret || ownSecret.roundNumber !== round.roundNumber) {
      return `<div class="points-toast">⏳ Préparation du mot secret...</div>`;
    }
    const isClueGiver = round.clueGiverId === user.id;
    const currentGuesses = guesses.filter(guess => guess.roundNumber === round.roundNumber);
    const timeLeft = Math.max(0, Math.ceil(((round.deadlineAt || Date.now()) - Date.now()) / 1000));
    let prompt = "";
    if (round.phase === "found") {
      prompt = `<div class="points-toast">🎉 ${escapeHtml(round.winnerName)} a trouvé le mot ! +1 point</div>`;
    } else if (isClueGiver) {
      prompt = `
        <p class="mission-note">Fais deviner le mot à voix haute, sans prononcer les mots interdits. Les autres proposent leurs réponses sur leur téléphone.</p>
        <div class="friend-private-card">${escapeHtml(ownSecret.word)}<small>Ne montre pas cet écran !</small></div>
        <div class="friend-forbidden-list">${(ownSecret.forbidden || []).map(word => `<span>${escapeHtml(word)}</span>`).join("")}</div>
      `;
    } else {
      prompt = `
        <p class="mission-note">Écoute les indices de ${escapeHtml(members.find(member => member.id === round.clueGiverId)?.username || "ton ami")} et propose le mot.</p>
        <form id="friendGuessForm"><input id="friendGuess" class="party-input" maxlength="80" placeholder="Ta proposition..." required><button class="btn-gold" type="submit">Envoyer ma réponse</button></form>
      `;
    }

    return `
      <div class="mode-badge">💬 Mot secret • Manche ${round.roundNumber}</div>
      ${friendSceneMarkup("Scène 3D de jeu de devinettes avec les joueurs du salon")}
      <div class="points-toast">⏱️ Temps restant : <strong id="friendTimer">${timeLeft}</strong> s</div>
      ${prompt}
      <div class="friend-guesses">
        <strong>Propositions</strong>
        ${currentGuesses.length ? currentGuesses.map(guess => `
          <div class="friend-guess-row">
            <span><b>${escapeHtml(guess.username)}</b> : ${escapeHtml(guess.guess)}</span>
            ${round.phase === "guessing" && isClueGiver ? `<button type="button" data-friend-action="validate-guess" data-guess-id="${escapeHtml(guess.id)}">✅ Trouvé</button>` : ""}
          </div>
        `).join("") : `<p class="mission-note">Les réponses apparaîtront ici.</p>`}
      </div>
      ${renderFriendScoreboard()}
      ${session.hostId === user.id ? `<button type="button" class="btn-gold" data-friend-action="next-secret-round">🔄 Lancer le tour suivant</button>` : ""}
      ${round.phase === "found" && session.hostId !== user.id ? `<p class="mission-note">⏳ En attente de l’hôte pour lancer le tour suivant.</p>` : ""}
      <button type="button" class="friend-text-button" data-friend-action="exit">Quitter la partie</button>
    `;
  }

  async function submitDuelCharacter(characterId) {
    if (!round || !session || round.phase !== "select") return;
    await runTransaction(db, async transaction => {
      const roundSnapshot = await transaction.get(roundRef(activeCode));
      transaction.set(secretRef(activeCode, user.id), {
        roundNumber: round.roundNumber,
        characterId,
        ready: true
      }, { merge: true });
      if (roundSnapshot.exists()) {
        const state = roundSnapshot.data();
        const characterKey = state.fighter1?.playerId === user.id ? "fighter1Character" : "fighter2Character";
        transaction.update(roundRef(activeCode), { [characterKey]: characterId });
      }
    });
    const privateSnapshot = await getDocs(collection(db, SESSION_COLLECTION, activeCode, "private"));
    const readyPlayers = privateSnapshot.docs
      .map(item => item.data())
      .filter(item => item.roundNumber === round.roundNumber && item.ready);
    if (readyPlayers.length === 2) {
      await updateDoc(roundRef(activeCode), { phase: "fight" });
    }
  }

  async function submitDuelAction(action) {
    if (!round || round.phase !== "fight") return;
    const result = await runTransaction(db, async transaction => {
      const [roundSnapshot, moveSnapshot] = await Promise.all([
        transaction.get(roundRef(activeCode)),
        transaction.get(doc(db, SESSION_COLLECTION, activeCode, "moves", user.id))
      ]);
      if (!roundSnapshot.exists()) return { message: "Le combat n’existe plus." };
      const state = roundSnapshot.data();
      if (state.phase !== "fight") return { message: "Cette manche est déjà terminée." };
      const cooldownUntil = moveSnapshot.exists() ? moveSnapshot.data().cooldownUntil || 0 : 0;
      if (cooldownUntil > Date.now()) {
        const seconds = Math.max(0.1, Math.ceil((cooldownUntil - Date.now()) / 100) / 10);
        return { message: `Récupération : attends ${seconds.toFixed(1)} s avant ta prochaine action.` };
      }

      const side = state.fighter1.playerId === user.id ? "fighter1" : "fighter2";
      const opponentSide = side === "fighter1" ? "fighter2" : "fighter1";
      const fighter = { ...state[side] };
      const opponent = { ...state[opponentSide] };
      const now = Date.now();
      let cooldown = 260;
      let landed = false;
      let blockedHit = false;
      let appliedDamage = 0;
      const minimumSeparation = 9;
      const currentX = Math.max(DUEL_MIN_X, Math.min(DUEL_MAX_X, Number(fighter.x) || (side === "fighter1" ? 30 : 70)));
      const opponentX = Math.max(DUEL_MIN_X, Math.min(DUEL_MAX_X, Number(opponent.x) || (side === "fighter1" ? 70 : 30)));
      fighter.x = currentX;
      opponent.x = opponentX;

      if (action === "left") {
        const nextX = currentX - 5;
        fighter.x = side === "fighter1"
          ? Math.max(DUEL_MIN_X, Math.min(DUEL_MAX_X, Math.min(nextX, opponentX - minimumSeparation)))
          : Math.max(DUEL_MIN_X, Math.min(DUEL_MAX_X, Math.max(nextX, opponentX + minimumSeparation)));
        fighter.action = "move";
      } else if (action === "right") {
        const nextX = currentX + 5;
        fighter.x = side === "fighter2"
          ? Math.max(DUEL_MIN_X, Math.min(DUEL_MAX_X, Math.max(nextX, opponentX + minimumSeparation)))
          : Math.max(DUEL_MIN_X, Math.min(DUEL_MAX_X, Math.min(nextX, opponentX - minimumSeparation)));
        fighter.action = "move";
      } else if (action === "block") {
        fighter.action = "block";
        cooldown = 500;
        fighter.blockUntil = now + 700;
      } else if (action === "punch" || action === "kick") {
        const range = action === "punch" ? 13 : 16;
        const damage = action === "punch" ? 9 : 14;
        const attackDirection = side === "fighter1" ? 1 : -1;
        const distance = opponentX - currentX;
        if (distance * attackDirection > 0 && Math.abs(distance) <= range) {
          landed = true;
          blockedHit = (opponent.blockUntil || 0) > now;
          appliedDamage = blockedHit ? Math.ceil(damage / 2) : damage;
          opponent.health = Math.max(0, opponent.health - appliedDamage);
          if (!blockedHit) opponent.action = "hit";
          const knockback = blockedHit ? 2 : action === "kick" ? 6 : 4;
          opponent.x = Math.max(DUEL_MIN_X, Math.min(DUEL_MAX_X, opponentX + attackDirection * knockback));
          opponent.x = side === "fighter1"
            ? Math.max(opponent.x, currentX + minimumSeparation)
            : Math.min(opponent.x, currentX - minimumSeparation);
          opponent.x = Math.max(DUEL_MIN_X, Math.min(DUEL_MAX_X, opponent.x));
        }
        fighter.action = action;
        cooldown = action === "punch" ? 420 : 650;
      }

      const finished = opponent.health <= 0;
      if (finished) await recordMatchWin(transaction, "duel", user.id);
      transaction.set(doc(db, SESSION_COLLECTION, activeCode, "moves", user.id), {
        action,
        at: now,
        cooldownUntil: now + cooldown
      });
      transaction.update(roundRef(activeCode), {
        [side]: fighter,
        [opponentSide]: opponent,
        phase: finished ? "finished" : "fight",
        winnerId: finished ? user.id : "",
        [`${side}ActionAt`]: now,
        ...(landed && !blockedHit ? { [`${opponentSide}ActionAt`]: now } : {}),
        lastAction: action,
        lastActionBy: user.id,
        lastActionHit: landed,
        lastActionBlocked: blockedHit,
        lastActionDamage: appliedDamage,
        lastActionAt: now
      });
      return { landedHit: landed };
    });
    if (result?.message) throw new Error(result.message);
    if (result?.landedHit) window.gameSound?.play("hit");
  }

  async function rematchDuel() {
    if (!session || session.hostId !== user.id) return;
    await runTransaction(db, async transaction => {
      const snapshot = await transaction.get(roundRef(activeCode));
      if (!snapshot.exists()) return;
      const state = snapshot.data();
      transaction.update(roundRef(activeCode), {
        phase: "fight",
        fighter1: { ...state.fighter1, health: 100, x: 30, action: "idle" },
        fighter2: { ...state.fighter2, health: 100, x: 70, action: "idle" },
        winnerId: "",
        lastAction: "",
        lastActionAt: 0,
        fighter1ActionAt: 0,
        fighter2ActionAt: 0
      });
    });
  }

  function renderDuelGame() {
    if (!round || !ownSecret) return `<div class="points-toast">⏳ Préparation du duel...</div>`;
    if (round.roundNumber !== ownSecret.roundNumber) return `<div class="points-toast">⏳ Préparation du duel...</div>`;
    const player1Member = members.find(member => member.id === round.fighter1?.playerId);
    const player2Member = members.find(member => member.id === round.fighter2?.playerId);
    const seriesScore = `${getMatchWins(player1Member, "duel")} – ${getMatchWins(player2Member, "duel")}`;

    if (round.phase === "select") {
      const selectedId = ownSecret.characterId || "";
      return `
        <div class="mode-badge">🥊 Duel Noël • Sélection</div>
        <p class="mission-note">Choisis ton champion. La manche commence dès que les deux joueurs sont prêts.</p>
        <p class="friend-series-score">Victoires en série : ${escapeHtml(seriesScore)}</p>
        ${friendSceneMarkup("Arène de combat 3D de Noël")}
        <div class="duel-character-grid">
          ${DUEL_CHARACTERS.map(character => `
            <button type="button" class="duel-character-card ${selectedId === character.id ? "selected" : ""}" data-friend-action="duel-character" data-character="${character.id}" style="--duel-color:${character.color}">
              <span>${character.emoji}</span>
              <strong>${character.name}</strong>
            </button>
          `).join("")}
        </div>
        ${ownSecret.ready ? `<div class="points-toast">✅ Champion prêt — en attente de l’autre joueur</div>` : ""}
      `;
    }

    const fighter1 = round.fighter1 || {};
    const fighter2 = round.fighter2 || {};
    const ownSide = fighter1.playerId === user.id ? "fighter1" : "fighter2";
    const opponentSide = ownSide === "fighter1" ? "fighter2" : "fighter1";
    const ownFighter = round[ownSide];
    const opponentFighter = round[opponentSide];
    const ownMember = members.find(member => member.id === user.id);
    const opponentMember = members.find(member => member.id === opponentFighter.playerId);
    const actionNames = { left: "se déplace vers la gauche", right: "se déplace vers la droite", block: "se protège", punch: "lance un coup de poing", kick: "lance un coup de pied" };
    const actionPlayer = members.find(member => member.id === round.lastActionBy)?.username || "Un joueur";
    const actionFeedback = round.lastAction
      ? round.lastActionHit
        ? `${actionPlayer} touche avec son ${round.lastAction === "kick" ? "coup de pied" : "coup de poing"}${round.lastActionBlocked ? ` — bloqué, ${round.lastActionDamage} dégâts` : ` — ${round.lastActionDamage} dégâts`} !`
        : `${actionPlayer} ${actionNames[round.lastAction] || "agit"}.`
      : "Bloque, déplace-toi et frappe quand l’adversaire est à portée.";

    const duelKey = gameboyKey("duel", round.roundNumber);
    const duelActive = round.phase === "fight" || round.phase === "finished";
    return `
      <div class="gameboy-shell gameboy-duel ${gameboyFullscreenClass(duelKey, duelActive)} ${round.phase === "finished" ? "gameboy-finished" : ""}" data-gameboy-shell data-gameboy-key="${escapeHtml(duelKey)}">
        <div class="gameboy-device">
          <button type="button" class="gameboy-exit" data-gameboy-exit aria-label="Quitter le plein écran">✕ EXIT</button>
          <div class="gameboy-brand">NOËL BOY <span>DUEL</span></div>
          <div class="gameboy-screen-frame">
            <div class="gameboy-screen-window">
              <div class="gameboy-screen-label">DUEL • PREMIER KO</div>
              <div class="duel-landscape-warning">↻ Tourne ton téléphone en paysage pour mieux jouer</div>
              <div class="duel-health-row">
                <div class="duel-health">
                  <span>${escapeHtml(ownMember?.username || "Toi")}</span>
                  <div><i style="width:${ownFighter.health}%"></i></div>
                </div>
                <strong>VS</strong>
                <div class="duel-health right">
                  <span>${escapeHtml(opponentMember?.username || "Adversaire")}</span>
                  <div><i style="width:${opponentFighter.health}%"></i></div>
                </div>
              </div>
              ${friendSceneMarkup("Arène de combat 3D de Noël")}
              ${round.phase === "fight" ? `<p class="duel-action-feedback ${round.lastActionHit ? "is-hit" : ""}" role="status" aria-live="polite">${escapeHtml(actionFeedback)}</p>` : ""}
              ${round.phase === "finished" ? `<div class="points-toast">${round.winnerId === user.id ? "🎉 Victoire ! Tu as remporté le duel !" : "❄️ Défaite... Ton adversaire remporte la manche !"}</div><p class="friend-series-score">Victoires en série : ${escapeHtml(seriesScore)} • PV restants : ${ownFighter.health}–${opponentFighter.health}</p>` : ""}
            </div>
          </div>
          ${round.phase === "finished" ? `
            ${session.hostId === user.id ? `<button type="button" class="btn-gold" data-friend-action="duel-rematch">🔄 Rejouer</button>` : `<p class="mission-note">⏳ En attente de l’hôte pour relancer le duel.</p>`}
          ` : `
            <div class="gameboy-controls" aria-label="Commandes du duel">
              <div class="gameboy-dpad">
                <button type="button" class="gameboy-dpad-up" data-friend-action="duel-action" data-duel-action="block" aria-label="Bloquer">▲</button>
                <button type="button" class="gameboy-dpad-left" data-friend-action="duel-action" data-duel-action="left" aria-label="Aller à gauche">◀</button>
                <span class="gameboy-dpad-center" aria-hidden="true"></span>
                <button type="button" class="gameboy-dpad-right" data-friend-action="duel-action" data-duel-action="right" aria-label="Aller à droite">▶</button>
                <button type="button" class="gameboy-dpad-down" data-friend-action="duel-action" data-duel-action="block" aria-label="Bloquer">▼</button>
              </div>
              <div class="gameboy-action-buttons">
                <button type="button" class="gameboy-action-button" data-friend-action="duel-action" data-duel-action="kick" aria-label="Coup de pied">B</button>
                <button type="button" class="gameboy-action-button" data-friend-action="duel-action" data-duel-action="punch" aria-label="Coup de poing">A</button>
              </div>
            </div>
            <div class="gameboy-mini-controls" aria-hidden="true"><span>SELECT</span><span>START</span></div>
            <p class="mission-note duel-help">Flèches : bouger/bloquer · A : poing · B : pied</p>
          `}
          <button type="button" class="friend-text-button" data-friend-action="exit">Quitter le duel</button>
        </div>
      </div>
    `;
  }

  async function submitPowerFourMove(column) {
    if (!Number.isInteger(column) || column < 0 || column >= POWER_FOUR_COLUMNS) {
      throw new Error("Cette colonne n’existe pas.");
    }

    await runTransaction(db, async transaction => {
      const snapshot = await transaction.get(roundRef(activeCode));
      if (!snapshot.exists()) throw new Error("La partie n’existe plus.");
      const state = snapshot.data();
      if (![state.player1Id, state.player2Id].includes(user.id)) throw new Error("Tu ne participes pas à cette partie.");
      if (state.phase !== "playing") throw new Error("Cette partie est déjà terminée.");
      if (state.currentPlayerId !== user.id) throw new Error("Ce n’est pas à toi de jouer.");
      if (!Array.isArray(state.board) || state.board.length !== POWER_FOUR_ROWS * POWER_FOUR_COLUMNS) {
        throw new Error("Le plateau de Puissance 4 est invalide.");
      }

      const board = state.board.slice();
      let row = -1;
      for (let candidate = POWER_FOUR_ROWS - 1; candidate >= 0; candidate--) {
        if (board[candidate * POWER_FOUR_COLUMNS + column] === null) {
          row = candidate;
          break;
        }
      }
      if (row === -1) throw new Error("Cette colonne est pleine.");

      board[row * POWER_FOUR_COLUMNS + column] = user.id;
      const won = hasPowerFour(board, row, column, user.id);
      const isDraw = !won && board.every(cell => cell !== null);
      const nextPlayerId = state.player1Id === user.id ? state.player2Id : state.player1Id;
      if (won) await recordMatchWin(transaction, "puissance4", user.id);
      transaction.update(roundRef(activeCode), {
        board,
        phase: won || isDraw ? "finished" : "playing",
        currentPlayerId: won || isDraw ? user.id : nextPlayerId,
        winnerId: won ? user.id : "",
        isDraw,
        lastMove: { row, column, playerId: user.id, at: Date.now() }
      });
    });
  }

  async function rematchPowerFour() {
    if (!session || session.hostId !== user.id) throw new Error("Seul l’hôte peut relancer la partie.");
    await runTransaction(db, async transaction => {
      const [sessionSnapshot, roundSnapshot] = await Promise.all([
        transaction.get(sessionRef(activeCode)),
        transaction.get(roundRef(activeCode))
      ]);
      if (!sessionSnapshot.exists() || !roundSnapshot.exists()) throw new Error("La partie n’existe plus.");
      const currentSession = sessionSnapshot.data();
      const state = roundSnapshot.data();
      if (currentSession.hostId !== user.id) throw new Error("Seul l’hôte peut relancer la partie.");
      if (state.phase !== "finished") throw new Error("Termine la manche avant de rejouer.");
      if (!state.player1Id || !state.player2Id || state.player1Id === state.player2Id) {
        throw new Error("Les deux joueurs de cette partie sont introuvables.");
      }

      const nextRound = (state.roundNumber || 0) + 1;
      const firstPlayerId = nextRound % 2 === 1 ? state.player1Id : state.player2Id;
      transaction.update(roundRef(activeCode), {
        phase: "playing",
        roundNumber: nextRound,
        currentPlayerId: firstPlayerId,
        board: Array(POWER_FOUR_ROWS * POWER_FOUR_COLUMNS).fill(null),
        winnerId: "",
        isDraw: false,
        lastMove: null,
        startedAt: Date.now()
      });
      transaction.update(sessionRef(activeCode), { roundNumber: nextRound });
    });
  }

  function renderPowerFourGame() {
    if (!round) return `<div class="points-toast">⏳ Préparation du plateau...</div>`;
    if (!Array.isArray(round.board) || round.board.length !== POWER_FOUR_ROWS * POWER_FOUR_COLUMNS) {
      return `<div class="points-toast friend-error">Le plateau de Puissance 4 est invalide. Quitte puis recrée le salon.</div>`;
    }
    if (!round.player1Id || !round.player2Id || ![round.player1Id, round.player2Id].includes(user.id)) {
      return `<div class="points-toast friend-error">Les joueurs de cette partie sont introuvables. Quitte puis recrée le salon.</div>`;
    }

    const player1 = members.find(member => member.id === round.player1Id);
    const player2 = members.find(member => member.id === round.player2Id);
    const isMyTurn = round.phase === "playing" && round.currentPlayerId === user.id;
    const activeName = members.find(member => member.id === round.currentPlayerId)?.username || "l’autre joueur";
    const status = round.phase === "finished"
      ? round.winnerId
        ? round.winnerId === user.id
          ? "🎉 Tu as gagné la manche !"
          : `🏆 ${escapeHtml(members.find(member => member.id === round.winnerId)?.username || "Ton adversaire")} a gagné !`
        : "🤝 Égalité ! Le plateau est plein."
      : isMyTurn
        ? "À toi de jouer ! Choisis une colonne."
        : `Au tour de ${escapeHtml(activeName)}.`;
    const columnFull = column => round.board[column] !== null;
    const cells = round.board.map((playerId, index) => {
      const row = Math.floor(index / POWER_FOUR_COLUMNS);
      const column = index % POWER_FOUR_COLUMNS;
      const discClass = playerId === round.player1Id
        ? "power4-disc-red"
        : playerId === round.player2Id ? "power4-disc-yellow" : "";
      const isLastMove = round.lastMove?.row === row && round.lastMove?.column === column;
      const ownerName = playerId === round.player1Id
        ? player1?.username || "Joueur rouge"
        : playerId === round.player2Id ? player2?.username || "Joueur jaune" : "case vide";
      return `<div class="power4-slot" role="gridcell" aria-label="Ligne ${row + 1}, colonne ${column + 1}, ${escapeHtml(ownerName)}"><span class="power4-disc ${discClass} ${isLastMove ? "power4-last-move" : ""}" aria-hidden="true"></span></div>`;
    }).join("");

    return `
      <div class="mode-badge">🔴🟡 Puissance 4 • Manche ${round.roundNumber}</div>
      <section class="power4-game" aria-label="Partie de Puissance 4">
        <div class="power4-players">
          ${[
            { member: player1, id: round.player1Id, color: "red", label: "Rouge" },
            { member: player2, id: round.player2Id, color: "yellow", label: "Jaune" }
          ].map(player => `
            <div class="power4-player ${round.phase === "playing" && round.currentPlayerId === player.id ? "is-current" : ""} ${round.phase === "finished" && round.winnerId === player.id ? "is-winner" : ""}">
              <span class="power4-token power4-token-${player.color}" aria-hidden="true"></span>
              <span class="power4-player-copy"><strong>${escapeHtml(player.member?.username || "Joueur")}</strong><small>${player.label}${player.id === user.id ? " • toi" : ""} • ${getMatchWins(player.member, "puissance4")} victoire(s)</small></span>
            </div>
          `).join("")}
        </div>
        <p class="power4-status" aria-live="polite">${status}</p>
        <div class="power4-column-controls" aria-label="Choisir une colonne">
          ${Array.from({ length: POWER_FOUR_COLUMNS }, (_, column) => `
            <button type="button" class="power4-column-button" data-friend-action="puissance4-drop" data-column="${column}" aria-label="Déposer un jeton dans la colonne ${column + 1}" ${!isMyTurn || columnFull(column) ? "disabled" : ""}>▼</button>
          `).join("")}
        </div>
        <div class="power4-board" role="grid" aria-label="Plateau de Puissance 4">
          ${cells}
        </div>
        ${round.phase === "finished" && session.hostId === user.id ? `<button type="button" class="btn-gold power4-rematch" data-friend-action="puissance4-rematch">🔄 Rejouer (l’autre joueur commence)</button>` : ""}
        ${round.phase === "finished" && session.hostId !== user.id ? `<p class="mission-note">⏳ En attente de l’hôte pour relancer la partie.</p>` : ""}
        <button type="button" class="friend-text-button" data-friend-action="exit">Quitter la partie</button>
      </section>
    `;
  }

  function kartPlayers() {
    return moves.map(move => ({
      id: move.id,
      name: members.find(member => member.id === move.id)?.username || "Pilote",
      characterId: move.characterId || "grinch",
      progress: move.progress || 0,
      lane: move.lane || 0
    }));
  }

  function kartSeriesScoreMarkup() {
    const scores = members.map(member =>
      `${escapeHtml(member.username || "Pilote")} : ${getMatchWins(member, "kart")}`
    ).join(" • ");
    return `<p class="friend-series-score kart-series-score">Victoires en série : ${scores}</p>`;
  }

  function renderKartGame() {
    const winnerName = members.find(member => member.id === round.winnerId)?.username || "Un pilote";
    const kartKey = gameboyKey("kart", round.roundNumber || round.startedAt || session.trackId);
    const kartActive = round.phase === "race" || round.phase === "finished";
    return `
      <div class="gameboy-shell gameboy-kart ${gameboyFullscreenClass(kartKey, kartActive)} ${round.phase === "finished" ? "gameboy-finished" : ""}" data-gameboy-shell data-gameboy-key="${escapeHtml(kartKey)}">
        <div class="gameboy-device grinch-kart-game">
          <button type="button" class="gameboy-exit" data-gameboy-exit aria-label="Quitter le plein écran">✕ EXIT</button>
          <div class="gameboy-brand">NOËL BOY <span>KART</span></div>
          <div class="gameboy-screen-frame">
            <div class="gameboy-screen-window">
              <div class="gameboy-screen-label">GRINCH KART • 3D</div>
              <div class="points-toast friend-error" data-kart-error ${errorMessage ? "" : "hidden"}>${escapeHtml(errorMessage)}</div>
              <div class="kart-hud">
                <strong data-kart-hud>Prépare-toi sur la ligne de départ...</strong>
                <div class="kart-standings" data-kart-standings></div>
              </div>
              <div class="kart-viewport" id="grinchKartViewport" aria-label="Circuit 3D enneigé"></div>
              ${round.phase === "finished" ? `<div class="points-toast kart-winner">🏆 ${escapeHtml(winnerName)} remporte la course !</div>` : ""}
              ${round.phase === "finished" ? kartSeriesScoreMarkup() : ""}
            </div>
          </div>
          ${round.phase === "finished" && session.hostId === user.id ? `
            <p class="mission-note">Choisis le prochain circuit :</p>
            <div class="kart-track-grid">
              ${KART_TRACKS.map(track => `
                <button type="button" class="kart-track-card ${session.trackId === track.id ? "selected" : ""}" data-friend-action="kart-track" data-track="${track.id}">
                  <strong>${track.name}</strong><small>${track.description}</small>
                </button>
              `).join("")}
            </div>
            <button type="button" class="btn-gold" data-friend-action="kart-rematch">🏁 Rejouer sur ce circuit</button>
          ` : ""}
          ${round.phase === "finished" && session.hostId !== user.id ? `<p class="mission-note">⏳ En attente de l’hôte pour choisir le prochain circuit.</p>` : ""}
          <div class="gameboy-controls kart-controls" aria-label="Commandes de conduite">
            <div class="gameboy-dpad">
              <button type="button" class="gameboy-dpad-up kart-accelerate" data-kart-input="accelerate" aria-label="Accélérer">▲</button>
              <button type="button" class="gameboy-dpad-left" data-kart-input="left" aria-label="Tourner à gauche">◀</button>
              <span class="gameboy-dpad-center" aria-hidden="true"></span>
              <button type="button" class="gameboy-dpad-right" data-kart-input="right" aria-label="Tourner à droite">▶</button>
              <button type="button" class="gameboy-dpad-down" data-kart-input="brake" aria-label="Freiner">▼</button>
            </div>
            <div class="gameboy-action-buttons">
              <button type="button" class="gameboy-action-button kart-boost" data-kart-input="boost" aria-label="Activer le turbo">A</button>
              <button type="button" class="gameboy-action-button" data-kart-input="brake" aria-label="Freiner">B</button>
            </div>
          </div>
          <div class="gameboy-mini-controls" aria-hidden="true"><span>SELECT</span><span>START</span></div>
          <p class="mission-note kart-help">Clavier : flèches ou WASD · Espace : turbo cadeau</p>
          <button type="button" class="friend-text-button" data-friend-action="exit">Quitter la course</button>
        </div>
      </div>
    `;
  }

  async function saveKartProgress(state) {
    if (!activeCode || !session || session.gameType !== "kart" || round?.phase !== "race") return;
    await updateDoc(doc(db, SESSION_COLLECTION, activeCode, "moves", user.id), {
      progress: state.progress,
      lane: state.lane,
      speed: state.speed,
      updatedAt: Date.now(),
      ...(state.finished ? { finishedAt: Date.now() } : {})
    });
    if (!state.finished) return;
    await runTransaction(db, async transaction => {
      const snapshot = await transaction.get(roundRef(activeCode));
      if (!snapshot.exists() || snapshot.data().phase !== "race") return;
      await recordMatchWin(transaction, "kart", user.id);
      transaction.update(roundRef(activeCode), { phase: "finished", winnerId: user.id, finishedAt: Date.now() });
    });
  }

  async function renderKartSession(status) {
    if (kartRemounting) return;
    if (session.status === "waiting") {
      if (kartAmbientTrack) window.gameSound?.setAmbience("");
      kartAmbientTrack = "";
      if (kartRenderer) kartRenderer.destroy();
      kartRenderer = null;
      kartMountCode = "";
      container.innerHTML = `${status}${renderWaitingRoom()}`;
      return;
    }

    if (!round || !["race", "finished"].includes(round.phase)) {
      container.innerHTML = `${status}<div class="mode-badge">🏎️ Préparation du circuit...</div>`;
      return;
    }
    const activeTrack = round.trackId || session.trackId || KART_TRACKS[0].id;
    const nextAmbience = round.phase === "race" ? activeTrack : "";
    if (kartAmbientTrack !== nextAmbience) {
      kartAmbientTrack = nextAmbience;
      window.gameSound?.setAmbience(nextAmbience);
    }

    const hasViewport = container.querySelector("#grinchKartViewport");
    if (kartMountCode !== activeCode || !hasViewport) {
      if (kartRenderer) kartRenderer.destroy();
      kartRenderer = null;
      kartMountCode = activeCode;
      container.innerHTML = `${status}${renderKartGame()}`;
    } else {
      const winner = container.querySelector(".kart-winner");
      if (round.phase === "finished" && !winner) {
        container.querySelector(".grinch-kart-game")?.insertAdjacentHTML(
          "afterbegin",
          `<div class="points-toast kart-winner">🏆 ${escapeHtml(members.find(member => member.id === round.winnerId)?.username || "Un pilote")} remporte la course !</div>`
        );
      }
      if (round.phase === "finished") {
        const score = container.querySelector(".kart-series-score");
        if (score) score.outerHTML = kartSeriesScoreMarkup();
        else container.querySelector(".kart-winner")?.insertAdjacentHTML("afterend", kartSeriesScoreMarkup());
      }
    }
    const controls = container.querySelector(".kart-controls");
    const help = container.querySelector(".kart-help");
    if (controls) controls.hidden = round.phase === "finished";
    if (help) help.hidden = round.phase === "finished";

    if (kartRenderer) {
      const errorNotice = container.querySelector("[data-kart-error]");
      if (errorNotice) {
        errorNotice.textContent = errorMessage;
        errorNotice.hidden = !errorMessage;
      }
      kartRenderer.update(kartPlayers());
      kartRenderer.setFinished(round.phase === "finished");
      return;
    }
    if (kartRendererLoading) return;

    kartRendererLoading = true;
    const mountCode = activeCode;
    try {
      const { mountGrinchKart } = await import("./grinch-kart-3d.js");
      if (activeCode !== mountCode || !isActive() || !container.querySelector("#grinchKartViewport")) return;
      kartRenderer = await mountGrinchKart(container.querySelector("#grinchKartViewport"), {
        players: kartPlayers(),
        localPlayerId: user.id,
        laps: round.laps || 3,
        trackId: activeTrack,
        onProgress: state => saveKartProgress(state).catch(notifyError)
      });
      if (round.phase === "finished") kartRenderer.setFinished(true);
    } catch (error) {
      if (activeCode === mountCode) {
        const viewport = container.querySelector("#grinchKartViewport");
        if (viewport) viewport.innerHTML = `<p class="points-toast friend-error">Le circuit 3D ne peut pas se charger : ${escapeHtml(error.message || "vérifie ta connexion.")}</p>`;
      }
      notifyError(error);
    } finally {
      kartRendererLoading = false;
    }
  }

  function renderNorthPoleGame() {
    if (!round || !ownSecret) {
      return `<div class="points-toast">⏳ Les cartes sont distribuées...</div>`;
    }
    if (round.nightNumber !== lastNorthPoleNight) {
      lastNorthPoleNight = round.nightNumber;
      roleCardVisible = false;
    }
    const roleName = NORTH_POLE_ROLE_NAMES[ownSecret.role] || "Lutin";
    const isAlive = ownSecret.alive !== false;
    const ownMove = moves.find(move => move.id === user.id);
    const nightSubmitted = ownMove?.nightNumber === round.nightNumber && ownMove.nightAction;
    const voteSubmitted = ownMove?.voteDay === round.dayNumber && ownMove.voteTargetId;
    const aliveMembers = members.filter(member => member.alive !== false);
    const nightActions = moves.filter(move => move.nightNumber === round.nightNumber && move.nightAction && aliveMembers.some(member => member.id === move.id));
    const dayVotes = moves.filter(move => move.voteDay === round.dayNumber && move.voteTargetId && aliveMembers.some(member => member.id === move.id));
    let phaseContent = "";

    if (round.phase === "night") {
      const actionLabel = {
        saboteur: "Choisir ma victime",
        voyante: "Enquêter sur ce joueur",
        gardien: "Protéger ce joueur"
      }[ownSecret.role];
      let actionContent = "";
      if (!isAlive) {
        actionContent = `<p class="mission-note">Tu as été éliminé. Observe la suite sans révéler les rôles.</p>`;
      } else if (actionLabel && !nightSubmitted) {
        const options = aliveMembers.map(member => {
          const disallowed = member.id === user.id && ownSecret.role !== "gardien";
          const repeatGuard = ownSecret.role === "gardien" && member.id === round.lastProtectedId;
          return `<option value="${escapeHtml(member.id)}" ${disallowed || repeatGuard ? "disabled" : ""}>${escapeHtml(member.username)}${member.id === user.id ? " (toi)" : ""}</option>`;
        }).join("");
        actionContent = `
          <form id="northNightForm">
            <label for="northNightTarget">${escapeHtml(actionLabel)}</label>
            <select id="northNightTarget" class="party-input" required>${options}</select>
            <button type="submit" class="btn-gold">🌙 Confirmer mon action secrète</button>
          </form>
        `;
      } else if (nightSubmitted) {
        actionContent = `<div class="points-toast">✅ Ton action secrète est enregistrée.</div>`;
      } else {
        actionContent = `<p class="mission-note">Cette nuit, attends les actions des rôles spéciaux.</p>`;
      }
      phaseContent = `
        ${round.lastDayResult?.eliminatedId ? `<div class="points-toast">⚖️ Le village a éliminé ${escapeHtml(round.lastDayResult.eliminatedName)} (${escapeHtml(NORTH_POLE_ROLE_NAMES[round.lastDayResult.eliminatedRole] || "Lutin")}).</div>` : round.lastDayResult?.tied ? `<div class="points-toast">⚖️ Égalité au dernier vote : personne n’a été éliminé.</div>` : ""}
        <div class="friend-phase-card">🌙 Nuit ${round.nightNumber}/${MAX_NORTH_POLE_DAYS}<small>Les actions sont secrètes. Ne montre pas ta carte aux autres.</small></div>
        ${actionContent}
        ${session.hostId === user.id ? `<button type="button" class="btn-gold" data-friend-action="north-dawn" ${nightActions.length < (round.expectedActions || 2) ? "disabled" : ""}>🌅 Révéler l’aube (${nightActions.length}/${round.expectedActions || 2})</button>` : `<p class="mission-note">⏳ L’hôte révélera l’aube quand les rôles auront agi.</p>`}
      `;
    } else if (round.phase === "day") {
      const lastNight = round.lastNightResult;
      const investigation = ownSecret.role === "voyante" ? ownSecret.lastInvestigation : null;
      const canVote = isAlive && !voteSubmitted;
      phaseContent = `
        <div class="friend-phase-card">☀️ Jour ${round.dayNumber}/${MAX_NORTH_POLE_DAYS}<small>${escapeHtml(lastNight?.text || "Le village se réveille.")}${lastNight?.eliminatedId ? ` Rôle révélé : ${escapeHtml(NORTH_POLE_ROLE_NAMES[lastNight.eliminatedRole] || "Lutin")}.` : ""}</small></div>
        ${investigation ? `<div class="points-toast">🔮 Enquête de la nuit ${investigation.nightNumber} : ${escapeHtml(investigation.targetName)} est ${escapeHtml(investigation.result)}.</div>` : ""}
        ${round.lastDayResult?.eliminatedId ? `<div class="points-toast">⚖️ Le village a éliminé ${escapeHtml(round.lastDayResult.eliminatedName)} (${escapeHtml(NORTH_POLE_ROLE_NAMES[round.lastDayResult.eliminatedRole] || "Lutin")}).</div>` : round.lastDayResult?.tied ? `<div class="points-toast">⚖️ Égalité : personne n’est éliminé.</div>` : ""}
        ${canVote ? `
          <form id="northVoteForm">
            <label for="northVoteTarget">Qui soupçonnes-tu ?</label>
            <select id="northVoteTarget" class="party-input" required>
              ${aliveMembers.filter(member => member.id !== user.id).map(member => `<option value="${escapeHtml(member.id)}">${escapeHtml(member.username)}</option>`).join("")}
            </select>
            <button type="submit" class="btn-gold">🗳️ Voter secrètement</button>
          </form>
        ` : isAlive ? `<div class="points-toast">✅ Ton vote est enregistré.</div>` : `<p class="mission-note">Tu as été éliminé et ne votes plus.</p>`}
        <p class="mission-note">Votes reçus : ${dayVotes.length}/${aliveMembers.length}</p>
        ${session.hostId === user.id ? `<button type="button" class="btn-gold" data-friend-action="north-resolve-day" ${dayVotes.length < aliveMembers.length ? "disabled" : ""}>📣 Clore le vote du village</button>` : ""}
      `;
    } else if (round.phase === "finished") {
      phaseContent = `
        <div class="points-toast">${round.winner === "lutins" ? "🎉 Les Lutins ont sauvé le Pôle Nord !" : "🎅 Le Saboteur a pris le contrôle de la fabrique !"}</div>
        <h3>Révélation des cartes</h3>
        <div class="friend-clues">${(round.revealRoles || []).map(card => `<div>${escapeHtml(card.username)} — ${escapeHtml(card.roleName)}</div>`).join("")}</div>
        <button type="button" class="friend-text-button" data-friend-action="exit">${session.hostId === user.id ? "Terminer la partie" : "Retour aux salons"}</button>
      `;
    }

    return `
      <div class="mode-badge">❄️ L’Enquête au Pôle Nord • ${aliveMembers.length} survivants</div>
      ${friendSceneMarkup("Village enneigé en 3D avec les joueurs encore en jeu")}
      <div class="friend-role-card ${roleCardVisible ? "is-revealed" : ""}">
        ${roleCardVisible
          ? `<span class="friend-role-emoji">${ownSecret.role === "saboteur" ? "🦹" : ownSecret.role === "voyante" ? "🔮" : ownSecret.role === "gardien" ? "🛡️" : "🧝"}</span><strong>${escapeHtml(roleName)}</strong><small>${escapeHtml(NORTH_POLE_ROLE_DESCRIPTIONS[ownSecret.role] || "")}</small>`
          : `<span class="friend-role-emoji">🎴</span><strong>Ta carte secrète</strong><small>Regarde-la discrètement, puis cache-la.</small>`}
        <button type="button" class="friend-card-flip" data-friend-action="toggle-role-card">${roleCardVisible ? "🙈 Cacher ma carte" : "👁️ Retourner ma carte"}</button>
      </div>
      <details class="friend-rules">
        <summary>📜 Règles rapides</summary>
        <div>
          <p>La nuit, le Saboteur choisit une cible, la Voyante enquête et le Gardien protège (à partir de 7 joueurs). Le jour, les survivants discutent et votent.</p>
          <p>Un joueur éliminé révèle son rôle. Les Lutins gagnent s’ils éliminent le Saboteur; le Saboteur gagne quand il est au moins aussi nombreux que les autres survivants.</p>
        </div>
      </details>
      ${phaseContent}
      <button type="button" class="friend-tv-button" data-friend-action="display-tv">📺 Afficher sur le Grand Écran</button>
      ${round.phase !== "finished" ? `<button type="button" class="friend-text-button" data-friend-action="exit">Quitter la partie</button>` : ""}
    `;
  }

  function renderSession() {
    if (!session) {
      destroyFriend3DRenderer();
      container.innerHTML = `${connectionNotice()}<div class="mode-badge">🎲 Connexion au salon ${escapeHtml(activeCode)}...</div>`;
      return;
    }
    if (session.status === "closed") {
      destroyFriend3DRenderer();
      if (kartRenderer) kartRenderer.destroy();
      kartRenderer = null;
      kartMountCode = "";
      if (kartAmbientTrack) window.gameSound?.setAmbience("");
      kartAmbientTrack = "";
      container.innerHTML = `<div class="mode-badge">🎲 Session terminée</div><p class="mission-note">L’hôte a terminé cette partie.</p><button class="btn-gold" data-friend-action="exit">Retour aux salons</button>`;
      return;
    }
    const status = connectionNotice();
    if (session.gameType === "kart") {
      destroyFriend3DRenderer();
      renderKartSession(status);
    } else if (session.status === "waiting") {
      destroyFriend3DRenderer();
      container.innerHTML = `${status}${renderWaitingRoom()}`;
    } else if (session.gameType === "imposteur") {
      container.innerHTML = `${status}${renderImposteurGame()}`;
      syncFriend3DScene();
    } else if (session.gameType === "enquete") {
      container.innerHTML = `${status}${renderNorthPoleGame()}`;
      syncFriend3DScene();
    } else if (session.gameType === "duel") {
      container.innerHTML = `${status}${renderDuelGame()}`;
      syncFriend3DScene();
    } else if (session.gameType === "puissance4") {
      destroyFriend3DRenderer();
      container.innerHTML = `${status}${renderPowerFourGame()}`;
    } else {
      container.innerHTML = `${status}${renderSecretWordGame()}`;
      syncFriend3DScene();
    }
  }

  function destroyFriend3DRenderer() {
    friend3DGeneration++;
    friend3DRendererLoading = false;
    if (friend3DRenderer) {
      friend3DRenderer.destroy();
      friend3DRenderer = null;
    }
    friend3DMountCode = "";
  }

  function friend3DState() {
    const publicMembers = members.map(member => ({
      id: member.id,
      name: member.username || "Joueur",
      alive: member.alive !== false
    }));
    const currentMoves = moves.filter(move => move.roundNumber === round?.roundNumber);
    if (session.gameType === "enquete") {
      return {
        gameType: session.gameType,
        phase: round?.phase || "night",
        roundNumber: round?.nightNumber || round?.dayNumber || 0,
        members: publicMembers,
        actionCount: moves.filter(move =>
          move.nightNumber === round?.nightNumber && move.nightAction &&
          publicMembers.some(member => member.id === move.id && member.alive)
        ).length,
        expectedActions: round?.expectedActions || 0,
        voteCount: moves.filter(move =>
          move.voteDay === round?.dayNumber && move.voteTargetId &&
          publicMembers.some(member => member.id === move.id && member.alive)
        ).length,
        revealedRoles: round?.phase === "finished" ? round.revealRoles || [] : [],
        eliminatedId: round?.lastNightResult?.eliminatedId || round?.lastDayResult?.eliminatedId || "",
        eliminatedRole: round?.lastNightResult?.eliminatedRole || round?.lastDayResult?.eliminatedRole || "",
        ownPlayerId: user.id,
        ownRole: roleCardVisible ? ownSecret?.role || "" : ""
      };
    }
    if (session.gameType === "imposteur") {
      return {
        gameType: session.gameType,
        phase: round?.phase || "clues",
        roundNumber: round?.roundNumber || 0,
        ownPlayerId: user.id,
        members: publicMembers,
        clueCount: currentMoves.filter(move => String(move.clue || "").trim()).length,
        voteCount: round?.phase === "reveal"
          ? Object.values(round.reveal?.voteCounts || {}).reduce((sum, count) => sum + count, 0)
          : 0,
        reveal: round?.phase === "reveal" ? round.reveal || {} : null,
        revealedRoles: round?.phase === "reveal" ? round.reveal?.roles || [] : []
      };
    }
    if (session.gameType === "mot_secret") {
      return {
        gameType: session.gameType,
        phase: round?.phase || "guessing",
        roundNumber: round?.roundNumber || 0,
        ownPlayerId: user.id,
        members: publicMembers,
        clueGiverId: round?.clueGiverId || "",
        deadlineAt: round?.deadlineAt || 0,
        winnerId: round?.winnerId || "",
        winnerName: round?.winnerName || "",
        guesses: guesses.filter(guess => guess.roundNumber === round?.roundNumber)
          .map(guess => ({ userId: guess.userId, username: guess.username, guess: guess.guess }))
      };
    }
    return {
      gameType: session.gameType,
      phase: round?.phase || "select",
      roundNumber: round?.roundNumber || 0,
      ownPlayerId: user.id,
      members: publicMembers,
      fighter1: round?.fighter1 || null,
      fighter2: round?.fighter2 || null,
      fighter1Character: round?.fighter1Character || "",
      fighter2Character: round?.fighter2Character || "",
      fighter1ActionAt: moves.find(move => move.id === round?.fighter1?.playerId)?.at || 0,
      fighter2ActionAt: moves.find(move => move.id === round?.fighter2?.playerId)?.at || 0,
      winnerId: round?.winnerId || ""
    };
  }

  async function syncFriend3DScene() {
    const viewport = container.querySelector("[data-friend-3d]");
    if (!viewport) {
      destroyFriend3DRenderer();
      return;
    }
    if (!friend3DRenderer && !friend3DRendererLoading) {
      friend3DRendererLoading = true;
      const mountCode = activeCode;
      const gameType = session?.gameType;
      const generation = friend3DGeneration;
      try {
        const { mountFriendGameScene } = await import("./friend-games-3d.js");
        if (generation !== friend3DGeneration || activeCode !== mountCode || session?.gameType !== gameType || !isActive()) return;
        const currentViewport = container.querySelector("[data-friend-3d]");
        if (!currentViewport) return;
        friend3DRenderer = mountFriendGameScene(currentViewport, friend3DState());
        friend3DMountCode = mountCode;
      } catch (error) {
        if (generation === friend3DGeneration) {
          const currentViewport = container.querySelector("[data-friend-3d]");
          if (currentViewport) {
            currentViewport.innerHTML = `<p role="status" style="padding:1rem;color:#fff;text-align:center">La scène 3D ne peut pas se charger. Vérifie ta connexion puis actualise la page.</p>`;
          }
          console.error("Impossible de charger la scène 3D du jeu entre amis.", error);
        }
      } finally {
        if (generation === friend3DGeneration) friend3DRendererLoading = false;
      }
      return;
    }
    if (friend3DRenderer) {
      if (friend3DMountCode !== activeCode) {
        destroyFriend3DRenderer();
        return syncFriend3DScene();
      }
      friend3DRenderer.update(friend3DState(), viewport);
    }
  }

  function render() {
    if (!isActive()) {
      destroyFriend3DRenderer();
      document.body.classList.remove("gameboy-open");
      return;
    }
    hasRendered = true;
    if (!activeCode) {
      destroyFriend3DRenderer();
      renderLobby();
    }
    else renderSession();
    document.body.classList.toggle("gameboy-open", Boolean(container.querySelector(".gameboy-fullscreen")));
  }

  async function dispatch(action, button) {
    if (busy) return;
    errorMessage = "";
    busy = true;
    button.disabled = true;
    try {
      if (action === "create") {
        await createSession(button.dataset.game);
      } else if (action === "start") {
        await startSession();
      } else if (action === "retry-session") {
        const code = activeCode || localStorage.getItem("friendGameSessionCode") || "";
        if (!/^\d{6}$/.test(code)) throw new Error("Aucun salon à reprendre n’a été trouvé.");
        listenToSession(code);
      } else if (action === "take-over-host") {
        await takeOverHost();
      } else if (action === "toggle-role-card") {
        roleCardVisible = !roleCardVisible;
      } else if (action === "display-tv") {
        await displayNorthPoleOnTv();
      } else if (action === "north-dawn") {
        await resolveNorthPoleNight();
      } else if (action === "north-resolve-day") {
        await resolveNorthPoleDay();
      } else if (action === "copy-code") {
        await navigator.clipboard.writeText(activeCode);
        errorMessage = "Code copié !";
      } else if (action === "exit") {
        await exitSession();
      } else if (action === "open-vote") {
        await startImposteurVote();
      } else if (action === "next-imposteur-round") {
        await nextImposteurRound();
      } else if (action === "vote") {
        await submitVote(button.dataset.target);
      } else if (action === "reveal") {
        await revealImposteur();
      } else if (action === "validate-guess") {
        const guess = guesses.find(item => item.id === button.dataset.guessId);
        if (!guess) throw new Error("Cette proposition n’est plus disponible.");
        await validateGuess(guess);
      } else if (action === "next-secret-round") {
        await nextSecretRound();
      } else if (action === "duel-character") {
        await submitDuelCharacter(button.dataset.character);
      } else if (action === "duel-action") {
        await submitDuelAction(button.dataset.duelAction);
      } else if (action === "duel-rematch") {
        dismissedGameboyKey = "";
        await rematchDuel();
      } else if (action === "puissance4-drop") {
        await submitPowerFourMove(Number(button.dataset.column));
      } else if (action === "puissance4-rematch") {
        await rematchPowerFour();
      } else if (action === "kart-character") {
        await chooseKartCharacter(button.dataset.character);
      } else if (action === "kart-track") {
        await chooseKartTrack(button.dataset.track);
      } else if (action === "kart-rematch") {
        dismissedGameboyKey = "";
        await rematchKart();
      }
    } catch (error) {
      notifyError(error);
    } finally {
      busy = false;
      render();
    }
  }

  container.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target) return;
    const gameboyExit = target.closest("[data-gameboy-exit]");
    if (gameboyExit) {
      event.preventDefault();
      const shell = gameboyExit.closest("[data-gameboy-shell]");
      dismissedGameboyKey = shell?.dataset.gameboyKey || "";
      shell?.classList.remove("gameboy-fullscreen");
      document.body.classList.remove("gameboy-open");
      return;
    }
    const button = target.closest("[data-friend-action]");
    if (!button) return;
    event.preventDefault();
    dispatch(button.dataset.friendAction, button);
  });

  window.addEventListener("keydown", event => {
    if (event.repeat || !isActive() || session?.gameType !== "duel" || round?.phase !== "fight") return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("input, textarea, select, a, [contenteditable='true']")) return;
    const actionByKey = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "block",
      ArrowDown: "block",
      KeyA: "punch",
      KeyB: "kick"
    };
    const action = actionByKey[event.code];
    if (!action) return;
    const button = container.querySelector(`[data-friend-action="duel-action"][data-duel-action="${action}"]`);
    if (!button || button.disabled) return;
    event.preventDefault();
    dispatch("duel-action", button);
  });

  container.addEventListener("submit", async event => {
    if (!["friendJoinForm", "friendClueForm", "friendGuessForm", "northNightForm", "northVoteForm"].includes(event.target.id)) return;
    event.preventDefault();
    if (busy) return;
    const form = event.target;
    const formId = form.id;
    const submittedValue = formId === "friendJoinForm"
      ? form.querySelector("#friendJoinCode").value.trim()
      : formId === "friendClueForm"
        ? form.querySelector("#friendClue").value
        : formId === "friendGuessForm"
          ? form.querySelector("#friendGuess").value
          : formId === "northNightForm"
            ? form.querySelector("#northNightTarget").value
            : form.querySelector("#northVoteTarget").value;
    errorMessage = "";
    busy = true;
    render();
    try {
      if (formId === "friendJoinForm") {
        if (!/^\d{6}$/.test(submittedValue)) throw new Error("Le code doit contenir 6 chiffres.");
        await joinSession(submittedValue);
      } else if (formId === "friendClueForm") {
        await submitClue(submittedValue);
      } else if (formId === "friendGuessForm") {
        await submitGuess(submittedValue);
      } else if (formId === "northNightForm") {
        await submitNorthPoleNightAction(submittedValue);
      } else {
        await submitNorthPoleVote(submittedValue);
      }
    } catch (error) {
      notifyError(error);
    } finally {
      busy = false;
      render();
    }
  });

  window.addEventListener("offline", () => {
    reconnecting = false;
    hostDisconnected = false;
    render();
  });
  window.addEventListener("online", () => {
    const savedCode = activeCode || localStorage.getItem("friendGameSessionCode") || "";
    if (isActive() && /^\d{6}$/.test(savedCode)) listenToSession(savedCode);
    else render();
  });

  return function renderFriendGames() {
    if (!hasRendered && !activeCode) {
      const savedCode = localStorage.getItem("friendGameSessionCode");
      if (savedCode && /^\d{6}$/.test(savedCode)) {
        listenToSession(savedCode);
      }
    }
    render();
  };
}
