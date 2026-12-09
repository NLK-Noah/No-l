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
  let hasRendered = false;
  let subscriptions = [];
  let countdownInterval = null;

  const memberRef = (code, userId) => doc(db, SESSION_COLLECTION, code, "players", userId);
  const secretRef = (code, userId) => doc(db, SESSION_COLLECTION, code, "private", userId);
  const movesCollection = code => collection(db, SESSION_COLLECTION, code, "moves");
  const guessesCollection = code => collection(db, SESSION_COLLECTION, code, "guesses");
  const roundRef = code => doc(db, SESSION_COLLECTION, code, "game", "current");
  const sessionRef = code => doc(db, SESSION_COLLECTION, code);

  function stopListening() {
    subscriptions.forEach(unsubscribe => unsubscribe());
    subscriptions = [];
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

  function notifyError(error) {
    errorMessage = error?.message || "Une erreur est survenue. Réessaie.";
    render();
  }

  function listenToSession(code) {
    stopListening();
    activeCode = code;
    session = null;
    members = [];
    ownSecret = null;
    round = null;
    moves = [];
    guesses = [];
    roleCardVisible = false;
    lastNorthPoleNight = 0;
    errorMessage = "";
    localStorage.setItem("friendGameSessionCode", code);

    subscriptions.push(onSnapshot(sessionRef(code), snapshot => {
      if (!snapshot.exists()) {
        errorMessage = "Cette session n’existe plus.";
        stopListening();
        activeCode = "";
        localStorage.removeItem("friendGameSessionCode");
        render();
        return;
      }
      session = { id: snapshot.id, ...snapshot.data() };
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
            gameType,
            status: "waiting",
            playerIds: [user.id],
            roundNumber: 0,
            createdAt: Date.now()
          });
          transaction.set(memberRef(code, user.id), {
            username: user.name,
            avatar: user.avatar,
            points: 0,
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
      if (!playerSnapshot.exists() && ids.length >= MAX_PLAYERS) {
        throw new Error(`Le salon est complet (${MAX_PLAYERS} joueurs maximum).`);
      }
      if (!playerSnapshot.exists()) {
        transaction.update(ref, { playerIds: [...ids, user.id] });
        transaction.set(memberRef(code, user.id), {
          username: user.name,
          avatar: user.avatar,
          points: 0,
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
      if (playerIds.length < minimum) {
        throw new Error(`Il faut au moins ${minimum} joueurs pour lancer cette partie.`);
      }

      const nextRound = (current.roundNumber || 0) + 1;
      if (current.gameType === "imposteur") {
        const secretWord = randomItem(IMPOSTEUR_WORDS);
        const impostorId = randomItem(playerIds);
        playerIds.forEach(playerId => {
          transaction.set(secretRef(activeCode, playerId), {
            roundNumber: nextRound,
            role: playerId === impostorId ? "imposteur" : "joueur",
            word: playerId === impostorId ? "" : secretWord
          });
        });
        transaction.set(roundRef(activeCode), {
          phase: "clues",
          roundNumber: nextRound,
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
      playerIds.forEach(playerId => {
        transaction.set(secretRef(activeCode, playerId), {
          roundNumber: nextRound,
          role: playerId === impostorId ? "imposteur" : "joueur",
          word: playerId === impostorId ? "" : secretWord
        });
      });
      transaction.set(roundRef(activeCode), { phase: "clues", roundNumber: nextRound, startedAt: Date.now() });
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
      if (moveSnapshot.exists() && moveSnapshot.data().roundNumber === snapshot.data().roundNumber) {
        throw new Error("Ton indice est déjà envoyé.");
      }
      transaction.set(moveRef, {
        roundNumber: snapshot.data().roundNumber,
        clue: value,
        username: user.name,
        voteFor: ""
      });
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
    localStorage.removeItem("friendGameSessionCode");
  }

  function renderLobby() {
    container.innerHTML = `
      <div class="mode-badge">🎲 Jeux entre amis</div>
      <p class="mission-note">Crée un salon privé ou rejoins tes amis avec leur code. De 2 à ${MAX_PLAYERS} joueurs.</p>
      <div class="friend-game-options">
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="enquete">❄️ Créer l’Enquête au Pôle Nord</button>
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="imposteur">🕵️ Créer une partie d’Imposteur</button>
        <button type="button" class="btn-gold friend-game-choice" data-friend-action="create" data-game="mot_secret">💬 Créer une partie de Mot secret</button>
      </div>
      <details class="friend-rules">
        <summary>📜 Règles de L’Enquête au Pôle Nord</summary>
        <div>
          <p>De 5 à ${MAX_PLAYERS} joueurs. Un Saboteur élimine un joueur chaque nuit. La Voyante enquête secrètement sur une personne; à partir de 7 joueurs, un Gardien peut en protéger une.</p>
          <p>Le jour, les joueurs encore en vie discutent et votent pour éliminer un suspect. Le rôle de la personne éliminée est révélé. Une égalité ne fait éliminer personne.</p>
          <p>Les Lutins gagnent s’ils éliminent le Saboteur. Le Saboteur gagne dès qu’il est aussi nombreux que les autres joueurs vivants, ou s’il survit au 3e vote avant minuit. Les cartes et actions secrètes sont consultables sur chaque téléphone.</p>
        </div>
      </details>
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

  function renderWaitingRoom() {
    const isHost = session.hostId === user.id;
    const gameName = session.gameType === "imposteur" ? "Imposteur" : session.gameType === "enquete" ? "L’Enquête au Pôle Nord" : "Mot secret";
    const minPlayers = session.gameType === "enquete" ? 5 : session.gameType === "imposteur" ? 3 : 2;
    return `
      <div class="friend-room-heading">
        <div class="mode-badge">${session.gameType === "imposteur" ? "🕵️" : "💬"} ${gameName}</div>
        <p class="mission-note">Partage ce code avec les joueurs que tu veux inviter.</p>
        <button type="button" class="friend-room-code" data-friend-action="copy-code" aria-label="Copier le code ${escapeHtml(activeCode)}">${escapeHtml(activeCode)} <span>📋</span></button>
        <small>${members.length}/${MAX_PLAYERS} joueurs • minimum ${minPlayers}</small>
      </div>
      ${session.gameType === "enquete" ? `<details class="friend-rules"><summary>📜 Lire les règles</summary><div><p>La nuit, le Saboteur choisit une cible, la Voyante enquête et le Gardien protège (à partir de 7 joueurs).</p><p>Le jour, les survivants discutent puis votent. Le rôle de la personne éliminée est révélé; en cas d’égalité, personne ne sort.</p><p>Les Lutins gagnent en éliminant le Saboteur. Le Saboteur gagne dès qu’il est au moins aussi nombreux que les autres survivants ou s’il survit au 3e vote avant minuit.</p></div></details>` : ""}
      ${renderMembers()}
      ${session.gameType === "enquete" ? `<button type="button" class="friend-tv-button" data-friend-action="display-tv">📺 Afficher sur le Grand Écran</button>` : ""}
      ${isHost ? `<button type="button" class="btn-gold" data-friend-action="start" ${members.length < minPlayers || busy ? "disabled" : ""}>🚀 Lancer la partie</button>` : `<p class="mission-note">⏳ En attente du lancement par l’hôte…</p>`}
      <button type="button" class="friend-text-button" data-friend-action="exit">Quitter le salon</button>
    `;
  }

  function renderImposteurGame() {
    if (!round || !ownSecret || ownSecret.roundNumber !== round.roundNumber) {
      return `<div class="points-toast">⏳ Distribution des rôles...</div>`;
    }
    const currentMoves = moves.filter(move => move.roundNumber === round.roundNumber);
    const memberById = new Map(members.map(member => [member.id, member]));
    const ownMove = currentMoves.find(move => move.id === user.id);
    const roleLabel = ownSecret.role === "imposteur" ? "Tu es l’imposteur" : `Ton mot : ${ownSecret.word}`;
    let phaseHtml = "";

    if (round.phase === "clues") {
      phaseHtml = ownMove?.clue
        ? `<div class="points-toast">✅ Ton indice est envoyé : « ${escapeHtml(ownMove.clue)} »</div>`
        : `<form id="friendClueForm"><label for="friendClue">Donne un indice sans révéler directement le mot</label><input id="friendClue" class="party-input" maxlength="60" required><button class="btn-gold" type="submit">Envoyer mon indice</button></form>`;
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
        ${session.hostId === user.id ? `<button type="button" class="btn-gold" data-friend-action="next-imposteur-round">🔄 Rejouer une manche</button>` : ""}
      `;
    }

    return `
      <div class="mode-badge">🕵️ Imposteur • Manche ${round.roundNumber}</div>
      <div class="friend-private-card">${escapeHtml(roleLabel)}</div>
      <p class="mission-note">${round.phase === "clues" ? "Chacun donne un indice. L’imposteur doit se fondre dans le groupe." : round.phase === "vote" ? "Qui n’a pas reçu le mot ?" : "Voici la révélation de la manche."}</p>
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
      ${session.hostId === user.id ? `<button type="button" class="btn-gold" data-friend-action="next-secret-round">🔄 Lancer le tour suivant</button>` : ""}
      <button type="button" class="friend-text-button" data-friend-action="exit">Quitter la partie</button>
    `;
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
      container.innerHTML = `<div class="mode-badge">🎲 Connexion au salon ${escapeHtml(activeCode)}...</div>`;
      return;
    }
    if (session.status === "closed") {
      container.innerHTML = `<div class="mode-badge">🎲 Session terminée</div><p class="mission-note">L’hôte a terminé cette partie.</p><button class="btn-gold" data-friend-action="exit">Retour aux salons</button>`;
      return;
    }
    const status = errorMessage ? `<div class="points-toast friend-error">${escapeHtml(errorMessage)}</div>` : "";
    if (session.status === "waiting") {
      container.innerHTML = `${status}${renderWaitingRoom()}`;
    } else if (session.gameType === "imposteur") {
      container.innerHTML = `${status}${renderImposteurGame()}`;
    } else if (session.gameType === "enquete") {
      container.innerHTML = `${status}${renderNorthPoleGame()}`;
    } else {
      container.innerHTML = `${status}${renderSecretWordGame()}`;
    }
  }

  function render() {
    if (!isActive()) return;
    hasRendered = true;
    if (!activeCode) renderLobby();
    else renderSession();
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
      }
    } catch (error) {
      notifyError(error);
    } finally {
      busy = false;
      render();
    }
  }

  container.addEventListener("click", event => {
    const button = event.target.closest("[data-friend-action]");
    if (!button) return;
    event.preventDefault();
    dispatch(button.dataset.friendAction, button);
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
