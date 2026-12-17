(() => {
  const menuPages = new Set(["", "index.html", "menu.html", "jeux.html"]);
  const currentPage = window.location.pathname.split("/").pop();
  if (!menuPages.has(currentPage)) return;

  const trackKey = "festinMenuMusicTrack";
  const volumeKey = "festinMenuMusicVolume";
  const tracks = [
    { title: "El Paso del Canguro", type: "file", src: "static/El%20Paso%20Del%20Canguro.mp3" },
    {
      title: "Carillon de Noël",
      type: "synth",
      bpm: 94,
      notes: [659, 784, 880, 784, 659, 587, 659, 784, 880, 988, 880, 784, 659, 587, 523, 659],
      bass: [220, 196, 165, 175]
    },
    {
      title: "Nuit au village",
      type: "synth",
      bpm: 82,
      notes: [392, 494, 587, 659, 587, 494, 440, 523, 659, 784, 659, 587, 494, 440, 392, 330],
      bass: [147, 165, 196, 175]
    }
  ];

  const savedTrack = Number(localStorage.getItem(trackKey));
  let trackIndex = Number.isInteger(savedTrack) ? Math.max(0, Math.min(tracks.length - 1, savedTrack)) : 0;
  const savedVolume = Number(localStorage.getItem(volumeKey));
  let volume = Number.isFinite(savedVolume) ? Math.max(0, Math.min(1, savedVolume)) : 0.22;
  let audioContext = null;
  let musicSource = null;
  let musicGain = null;
  let musicPlaying = false;
  let panel;
  const mp3 = new Audio();
  mp3.loop = true;
  mp3.preload = "none";

  function updatePanel(message) {
    if (!panel) return;
    panel.querySelector("[data-menu-music-toggle]").textContent = musicPlaying ? "⏸ Pause" : "▶ Musique";
    panel.querySelector("[data-menu-music-title]").textContent = message || tracks[trackIndex].title;
  }

  function stopMusic() {
    mp3.pause();
    mp3.currentTime = 0;
    if (musicSource) {
      try {
        musicSource.stop();
        musicSource.disconnect();
      } catch (error) {
        console.info("Fin de la piste musicale.", error);
      }
    }
    musicSource = null;
    musicGain?.disconnect();
    musicGain = null;
    musicPlaying = false;
  }

  function addTone(samples, sampleRate, startSeconds, duration, frequency, level, wave = "sine") {
    const start = Math.floor(startSeconds * sampleRate);
    const end = Math.min(samples.length, Math.floor((startSeconds + duration) * sampleRate));
    for (let frame = start; frame < end; frame++) {
      const time = (frame - start) / sampleRate;
      const attack = Math.min(1, time / 0.018);
      const release = Math.exp(-time * (wave === "sine" ? 2.7 : 3.8));
      const phase = 2 * Math.PI * frequency * time;
      const sample = wave === "triangle" ? (2 / Math.PI) * Math.asin(Math.sin(phase)) : Math.sin(phase);
      samples[frame] += sample * level * attack * release;
    }
  }

  function createMusicBuffer(track) {
    const sampleRate = audioContext.sampleRate;
    const beat = 60 / track.bpm;
    const duration = beat * track.notes.length;
    const buffer = audioContext.createBuffer(1, Math.ceil(duration * sampleRate), sampleRate);
    const samples = buffer.getChannelData(0);
    track.notes.forEach((frequency, index) => {
      addTone(samples, sampleRate, index * beat, beat * 0.7, frequency, 0.34, "sine");
      if (index % 4 === 0) {
        addTone(samples, sampleRate, index * beat, beat * 2.8, track.bass[index / 4], 0.12, "triangle");
      }
    });
    return buffer;
  }

  async function playTrack() {
    stopMusic();
    const track = tracks[trackIndex];
    try {
      if (track.type === "file") {
        mp3.src = track.src;
        mp3.volume = volume;
        await mp3.play();
      } else {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) throw new Error("La musique synthétique n’est pas prise en charge par ce navigateur.");
        if (!audioContext || audioContext.state === "closed") audioContext = new AudioContextClass();
        if (audioContext.state === "suspended") await audioContext.resume();
        musicSource = audioContext.createBufferSource();
        musicSource.buffer = createMusicBuffer(track);
        musicSource.loop = true;
        musicGain = audioContext.createGain();
        musicGain.gain.value = volume;
        musicSource.connect(musicGain);
        musicGain.connect(audioContext.destination);
        musicSource.start();
      }
      musicPlaying = true;
      updatePanel();
    } catch (error) {
      musicPlaying = false;
      updatePanel("Touchez ▶ pour réessayer");
      console.warn("La musique du menu n’a pas pu démarrer.", error);
    }
  }

  function initPanel() {
    panel = document.createElement("aside");
    panel.className = "menu-music-panel";
    panel.setAttribute("aria-label", "Musique des menus");
    panel.innerHTML = `
      <button type="button" data-menu-music-toggle aria-label="Lancer ou arrêter la musique">▶ Musique</button>
      <span data-menu-music-title></span>
      <button type="button" data-menu-music-next aria-label="Piste suivante">⏭</button>
      <input type="range" min="0" max="1" step="0.05" value="${volume}" data-menu-music-volume aria-label="Volume de la musique">
    `;
    document.body.appendChild(panel);
    const style = document.createElement("style");
    style.textContent = `
      .menu-music-panel { position:fixed; left:12px; bottom:12px; z-index:9998; display:flex; align-items:center; gap:8px; max-width:calc(100vw - 24px); padding:7px 10px; border:1px solid rgba(255,215,0,.7); border-radius:999px; background:rgba(0,0,0,.78); color:#fff; font:600 12px Arial,sans-serif; backdrop-filter:blur(8px); }
      .menu-music-panel button { border:0; border-radius:999px; padding:5px 8px; background:transparent; color:inherit; font:inherit; cursor:pointer; white-space:nowrap; }
      .menu-music-panel button:hover { background:rgba(255,255,255,.16); }
      .menu-music-panel span { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
      .menu-music-panel input { width:76px; accent-color:#ffd700; }
      @media(max-width:480px) { .menu-music-panel { left:8px; bottom:8px; gap:4px; padding:5px 7px; font-size:11px; } .menu-music-panel input { width:54px; } }
    `;
    document.head.appendChild(style);
    panel.querySelector("[data-menu-music-toggle]").addEventListener("click", () => {
      if (musicPlaying) {
        stopMusic();
        updatePanel();
      } else {
        void playTrack();
      }
    });
    panel.querySelector("[data-menu-music-next]").addEventListener("click", () => {
      trackIndex = (trackIndex + 1) % tracks.length;
      localStorage.setItem(trackKey, String(trackIndex));
      if (musicPlaying) void playTrack();
      else updatePanel();
    });
    panel.querySelector("[data-menu-music-volume]").addEventListener("input", event => {
      volume = Math.max(0, Math.min(1, Number(event.target.value)));
      localStorage.setItem(volumeKey, String(volume));
      mp3.volume = volume;
      if (musicGain) musicGain.gain.value = volume;
    });
    updatePanel();
  }

  window.addEventListener("pagehide", stopMusic);
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initPanel, { once: true });
  else initPanel();
})();
