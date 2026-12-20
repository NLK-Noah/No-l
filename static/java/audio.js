(() => {
  const mutedKey = "festinGameSoundMuted";
  const volumeKey = "festinGameSoundVolume";
  const reducedMotionKey = "festinReducedMotion";
  const defaultVolume = 0.45;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  let context = null;
  let muted = localStorage.getItem(mutedKey) === "true";
  const savedMotionPreference = localStorage.getItem(reducedMotionKey);
  let reducedMotion = savedMotionPreference === null
    ? Boolean(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches)
    : savedMotionPreference === "true";
  let volume = Number(localStorage.getItem(volumeKey));
  if (!Number.isFinite(volume)) volume = defaultVolume;
  volume = Math.min(1, Math.max(0, volume));
  let ambience = "";
  let ambienceTimer = null;
  let ambienceNodes = [];
  let ambienceIndex = 0;
  let panel = null;
  document.documentElement.classList.toggle("user-reduced-motion", reducedMotion);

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
    if (panel) {
      const toggle = panel.querySelector("[data-audio-toggle]");
      if (toggle) {
        toggle.textContent = muted ? "🔇" : "🔊";
        toggle.setAttribute("aria-label", muted ? "Activer les effets sonores" : "Couper les effets sonores");
      }
    }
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

  function setReducedMotion(value) {
    reducedMotion = Boolean(value);
    localStorage.setItem(reducedMotionKey, String(reducedMotion));
    document.documentElement.classList.toggle("user-reduced-motion", reducedMotion);
    const toggle = panel?.querySelector("[data-reduced-motion]");
    if (toggle) toggle.checked = reducedMotion;
  }

  function initPanel() {
    if (document.querySelector(".game-audio-panel")) return;
    const menuMusic = window.menuMusic;
    panel = document.createElement("details");
    panel.className = "game-audio-panel";
    panel.innerHTML = `
      <summary>⚙️ Réglages</summary>
      <div class="game-audio-settings">
        <div class="settings-control-row">
          <button type="button" data-audio-toggle aria-label="${muted ? "Activer" : "Couper"} les effets sonores">${muted ? "🔇" : "🔊"}</button>
          <label><span>Effets sonores</span><input type="range" min="0" max="1" step="0.05" value="${volume}" data-audio-volume aria-label="Volume des effets sonores"></label>
        </div>
        <label class="motion-setting"><input type="checkbox" data-reduced-motion ${reducedMotion ? "checked" : ""}> Réduire les animations</label>
        ${menuMusic ? `
          <div class="settings-music">
            <div class="settings-music-heading">
              <button type="button" data-menu-music-toggle>${menuMusic.isPlaying() ? "⏸ Pause" : "▶ Musique"}</button>
              <button type="button" data-menu-music-next aria-label="Piste musicale suivante">⏭</button>
            </div>
            <span data-menu-music-title>${menuMusic.getTrackTitle()}</span>
            <label><span>Musique</span><input type="range" min="0" max="1" step="0.05" value="${menuMusic.getVolume()}" data-menu-music-volume aria-label="Volume de la musique"></label>
          </div>
        ` : ""}
      </div>
    `;
    document.body.appendChild(panel);
    panel.querySelector("[data-audio-toggle]").addEventListener("click", () => setMuted(!muted));
    panel.querySelector("[data-audio-volume]").addEventListener("input", event => setVolume(event.target.value));
    panel.querySelector("[data-reduced-motion]").addEventListener("change", event => setReducedMotion(event.target.checked));
    if (menuMusic) {
      panel.querySelector("[data-menu-music-toggle]").addEventListener("click", () => { void menuMusic.toggle(); });
      panel.querySelector("[data-menu-music-next]").addEventListener("click", () => { void menuMusic.nextTrack(); });
      panel.querySelector("[data-menu-music-volume]").addEventListener("input", event => menuMusic.setVolume(event.target.value));
      window.addEventListener("menu-music-state", event => {
        const title = panel.querySelector("[data-menu-music-title]");
        const toggle = panel.querySelector("[data-menu-music-toggle]");
        if (title) title.textContent = event.detail.title;
        if (toggle) toggle.textContent = event.detail.playing ? "⏸ Pause" : "▶ Musique";
      });
    }
    const style = document.createElement("style");
    style.textContent = `
      .game-audio-panel { position:fixed; right:12px; bottom:calc(12px + env(safe-area-inset-bottom)); z-index:30001; color:#fff; font:600 12px Arial,sans-serif; }
      .game-audio-panel summary { display:flex; align-items:center; justify-content:center; min-height:44px; padding:7px 13px; border:1px solid rgba(255,215,0,.78); border-radius:999px; background:rgba(0,0,0,.8); cursor:pointer; list-style:none; backdrop-filter:blur(8px); }
      .game-audio-panel summary::-webkit-details-marker { display:none; }
      .game-audio-panel[open] { width:min(320px,calc(100vw - 24px)); }
      .game-audio-settings { display:grid; gap:12px; margin-top:8px; padding:13px; border:1px solid rgba(255,215,0,.72); border-radius:18px; background:rgba(0,0,0,.88); box-shadow:0 12px 30px rgba(0,0,0,.45); backdrop-filter:blur(10px); }
      .settings-control-row, .settings-music-heading { display:flex; align-items:center; justify-content:space-between; gap:10px; }
      .game-audio-settings button { min-width:44px; min-height:44px; border:1px solid rgba(255,255,255,.3); border-radius:12px; background:rgba(255,255,255,.1); color:inherit; font:inherit; cursor:pointer; }
      .game-audio-settings label { display:flex; align-items:center; justify-content:space-between; gap:9px; }
      .game-audio-settings input[type="range"] { width:110px; height:44px; accent-color:#ffd700; }
      .game-audio-settings input[type="checkbox"] { width:20px; height:20px; accent-color:#ffd700; }
      .motion-setting { justify-content:flex-start !important; min-height:44px; }
      .settings-music { display:grid; gap:8px; padding-top:10px; border-top:1px solid rgba(255,215,0,.35); }
      .settings-music > span { overflow:hidden; color:#ffd700; text-overflow:ellipsis; white-space:nowrap; }
      .game-audio-settings { max-height:75vh; overflow-y:auto; overscroll-behavior:contain; }
      body.gameboy-open .game-audio-panel { z-index:29999; }
      @media(max-width:480px) { .game-audio-panel { right:8px; bottom:calc(8px + env(safe-area-inset-bottom)); } .game-audio-panel[open] { width:min(320px,calc(100vw - 16px)); } .game-audio-settings { padding:11px; } }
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

  const api = Object.freeze({ play, setAmbience, setMuted, setVolume, isMuted: () => muted, isReducedMotion: () => reducedMotion });
  window.gameSound = api;
  window.playSound = play;

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPanel, { once: true });
  else initPanel();
})();
