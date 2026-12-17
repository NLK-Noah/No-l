(() => {
  const mutedKey = "festinGameSoundMuted";
  const volumeKey = "festinGameSoundVolume";
  const defaultVolume = 0.45;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let context = null;
  let muted = localStorage.getItem(mutedKey) === "true";
  let volume = Number(localStorage.getItem(volumeKey));
  if (!Number.isFinite(volume)) volume = defaultVolume;
  volume = Math.min(1, Math.max(0, volume));
  let ambience = "";
  let ambienceTimer = null;
  let ambienceNodes = [];
  let ambienceIndex = 0;
  let panel = null;

  function getContext() {
    if (!AudioContextClass) return null;
    if (!context || context.state === "closed") context = new AudioContextClass();
    if (context.state === "suspended") {
      context.resume().catch(error => console.info("Le navigateur attend une interaction avant le son.", error));
    }
    return context;
  }

  function note(frequency, duration = 0.12, type = "sine", level = 0.12, delay = 0) {
    const audio = getContext();
    if (!audio || muted || volume <= 0) return;
    const start = audio.currentTime + delay;
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(Math.max(0.0002, volume * level), start + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start(start);
    oscillator.stop(start + duration + 0.025);
  }

  function play(effect = "tap") {
    if (muted) return;
    const patterns = {
      tap: [[620, 0.055, "sine", 0.055]],
      select: [[784, 0.08, "triangle", 0.08], [1047, 0.1, "sine", 0.07, 0.055]],
      step: [[260, 0.055, "triangle", 0.08], [190, 0.07, "sine", 0.04, 0.04]],
      swing: [[520, 0.09, "sawtooth", 0.09], [260, 0.12, "triangle", 0.08, 0.05]],
      guard: [[390, 0.11, "triangle", 0.09], [520, 0.13, "sine", 0.06, 0.06]],
      close: [[660, 0.07, "sine", 0.07], [440, 0.09, "triangle", 0.06, 0.05]],
      start: [[392, 0.16, "triangle", 0.11], [587, 0.22, "triangle", 0.12, 0.12], [784, 0.25, "sine", 0.1, 0.25]],
      success: [[523, 0.16, "sine", 0.11], [659, 0.18, "sine", 0.11, 0.11], [784, 0.3, "triangle", 0.12, 0.23]],
      wrong: [[220, 0.18, "triangle", 0.13], [165, 0.25, "sawtooth", 0.08, 0.1]],
      hit: [[180, 0.075, "square", 0.09], [110, 0.12, "triangle", 0.11, 0.045]],
      boost: [[440, 0.08, "square", 0.07], [660, 0.1, "triangle", 0.1, 0.06], [990, 0.22, "sine", 0.1, 0.13]],
      bell: [[880, 0.45, "sine", 0.12], [1320, 0.38, "sine", 0.06, 0.07]],
      paper: [[360, 0.055, "triangle", 0.045], [280, 0.07, "triangle", 0.035, 0.055]],
      win: [[523, 0.22, "triangle", 0.12], [659, 0.22, "triangle", 0.12, 0.16], [784, 0.35, "sine", 0.13, 0.32], [1047, 0.55, "sine", 0.12, 0.52]]
    };
    (patterns[effect] || patterns.tap).forEach(([frequency, duration, type, level, delay = 0]) =>
      note(frequency, duration, type, level, delay)
    );
    if (ambience && !ambienceTimer) startAmbience();
  }

  function stopAmbience() {
    if (ambienceTimer) clearInterval(ambienceTimer);
    ambienceTimer = null;
    ambienceNodes.forEach(node => {
      try {
        node.stop?.();
        node.disconnect?.();
      } catch (error) {
        console.info("Fin du son d’ambiance.", error);
      }
    });
    ambienceNodes = [];
  }

  function startAmbience() {
    stopAmbience();
    if (!ambience || muted || volume <= 0) return;
    const audio = getContext();
    if (!audio) return;

    const presets = {
      "north-pole": { notes: [659, 784, 988, 784], drone: 110, wave: "sine" },
      "enchanted-forest": { notes: [392, 494, 587, 494], drone: 82, wave: "triangle" },
      "christmas-village": { notes: [523, 659, 784, 1047], drone: 130, wave: "sine" }
    };
    const preset = presets[ambience] || presets["north-pole"];
    const drone = audio.createOscillator();
    const droneGain = audio.createGain();
    drone.type = preset.wave;
    drone.frequency.value = preset.drone;
    droneGain.gain.value = volume * 0.018;
    drone.connect(droneGain);
    droneGain.connect(audio.destination);
    drone.start();
    ambienceNodes.push(drone, droneGain);

    ambienceIndex = 0;
    ambienceTimer = window.setInterval(() => {
      if (muted || !ambience) return;
      const pitch = preset.notes[ambienceIndex % preset.notes.length];
      note(pitch, 0.42, "sine", 0.026);
      ambienceIndex++;
    }, ambience === "christmas-village" ? 740 : 1180);
  }

  function setAmbience(name) {
    ambience = name || "";
    if (context?.state === "running") startAmbience();
  }

  function setMuted(value) {
    muted = Boolean(value);
    localStorage.setItem(mutedKey, String(muted));
    if (panel) panel.querySelector("[data-audio-toggle]").textContent = muted ? "🔇" : "🔊";
    if (muted) stopAmbience();
    else {
      play("tap");
      if (ambience) startAmbience();
    }
  }

  function setVolume(value) {
    const nextVolume = Number(value);
    if (!Number.isFinite(nextVolume)) return;
    volume = Math.min(1, Math.max(0, nextVolume));
    localStorage.setItem(volumeKey, String(volume));
    if (panel) panel.querySelector("[data-audio-volume]").value = String(volume);
    if (ambience) startAmbience();
  }

  function initPanel() {
    const isGamePage = document.querySelector("#gameStage, #tvStage, .login-container, #drawPad, #soloSlalomCanvas, #calendarGrid, #podiumStage, .board-card");
    if (!isGamePage || document.querySelector(".game-audio-panel")) return;
    panel = document.createElement("aside");
    panel.className = "game-audio-panel";
    panel.innerHTML = `
      <button type="button" data-audio-toggle aria-label="${muted ? "Activer" : "Couper"} le son">${muted ? "🔇" : "🔊"}</button>
      <label><span>Son</span><input type="range" min="0" max="1" step="0.05" value="${volume}" data-audio-volume aria-label="Volume des jeux"></label>
    `;
    document.body.appendChild(panel);
    panel.querySelector("[data-audio-toggle]").addEventListener("click", () => setMuted(!muted));
    panel.querySelector("[data-audio-volume]").addEventListener("input", event => setVolume(event.target.value));
    const style = document.createElement("style");
    style.textContent = `
      .game-audio-panel { position:fixed; right:12px; bottom:12px; z-index:30001; display:flex; align-items:center; gap:9px; padding:7px 10px; border:1px solid rgba(255,215,0,.7); border-radius:999px; background:rgba(0,0,0,.72); color:#fff; font:600 12px Arial,sans-serif; backdrop-filter:blur(8px); }
      .game-audio-panel button { border:0; background:transparent; color:inherit; font-size:18px; cursor:pointer; padding:1px 3px; }
      .game-audio-panel label { display:flex; align-items:center; gap:6px; }
      .game-audio-panel input { width:82px; accent-color:#ffd700; }
      @media(max-width:480px) { .game-audio-panel { right:8px; bottom:8px; padding:6px 8px; } .game-audio-panel input { width:64px; } }
    `;
    document.head.appendChild(style);
  }

  document.addEventListener("click", event => {
    const target = event.target instanceof Element ? event.target : null;
    if (!target || target.closest(".game-audio-panel")) return;
    const control = target.closest([
      "[data-game-sound]",
      "[data-gameboy-exit]",
      "[data-friend-action]",
      "[data-kart-input]",
      ".button-item a",
      ".btn-noel",
      ".profile-badge",
      "#back",
      ".btn-gold",
      ".quiz-choice-btn",
      ".bingo-cell",
      ".day-card",
      ".memory-pad",
      "[data-memory-pad]",
      ".solo-control-btn",
      ".solo-mode-tab",
      ".friend-vote-button",
      ".game-modal-close",
      "#gameModal button",
      ".btn-validate-game",
      ".quick-step-btn",
      "#btnSubmitPrice",
      "#btnOkFinished",
      ".react-btn",
      ".player-game-tab",
      ".tv-ctrl-btn",
      ".dock-btn",
      ".giant-buzzer",
      "#username-btn",
      "#réponse-btn",
      "#pass",
      "#drawPad"
    ].join(","));
    if (!control) return;
    if (control.matches("[data-kart-input='boost']")) play("boost");
    else if (control.dataset.gameSound) play(control.dataset.gameSound);
    else if (control.matches("[data-friend-action='duel-action']")) {
      const action = control.dataset.duelAction;
      play(action === "left" || action === "right" ? "step" :
        action === "block" ? "guard" :
          action === "punch" || action === "kick" ? "swing" : "tap");
    } else if (control.matches("[data-friend-action='duel-character'], [data-friend-action='kart-character'], [data-friend-action='kart-track']")) {
      play("select");
    } else if (control.matches(".button-item a, .btn-noel, .profile-badge, #back")) {
      play("select");
    } else if (control.matches("[data-gameboy-exit]")) {
      play("close");
    }
    else {
      const label = (control.textContent || "").toLowerCase();
      if (/commencer|lancer|démarrer|départ/.test(label)) play("start");
      else if (/valider|envoyer|choisir|voter/.test(label)) play("tap");
      else play("tap");
    }
  });

  const gameStateTarget = document.querySelector("#gameStage, #tvStage, .login-container, #modalGameBody, #calendarGrid, #podiumStage, #rankList");
  if (gameStateTarget) {
    let lastToast = "";
    const resultObserver = new MutationObserver(() => {
      const toast = gameStateTarget.querySelector(".points-toast, .game-message, .winner");
      const text = toast?.textContent?.trim().toLowerCase() || "";
      if (!text || text === lastToast) return;
      lastToast = text;
      if (/victoire|gagné|gagne|bravo|trouvé|correct|bien joué|champion|remport/.test(text)) play("win");
      else if (/incorrect|mauvaise réponse|perdu|éliminé|erreur/.test(text)) play("wrong");
    });
    resultObserver.observe(gameStateTarget, { childList: true, subtree: true, characterData: true });
  }

  const rankingTarget = document.querySelector("#rankList");
  if (rankingTarget) {
    let lastScoreDeltas = "";
    const rankingObserver = new MutationObserver(() => {
      const scoreDeltas = [...rankingTarget.querySelectorAll(".delta-float")]
        .map(delta => delta.textContent?.trim() || "")
        .join("|");
      if (scoreDeltas && scoreDeltas !== lastScoreDeltas) play("success");
      lastScoreDeltas = scoreDeltas;
    });
    rankingObserver.observe(rankingTarget, { childList: true, subtree: true, characterData: true });
  }

  const api = Object.freeze({ play, setAmbience, setMuted, setVolume, isMuted: () => muted });
  window.gameSound = api;
  window.playSound = play;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPanel, { once: true });
  else initPanel();
})();
