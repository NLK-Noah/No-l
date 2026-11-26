import { db } from "./firebase-init.js";
import { collection, getDocs } 
from "https://www.gstatic.com/firebasejs/12.6.0/firebase-firestore.js";

const username = localStorage.getItem("username");

if (!username) {
  window.location.href = "index.html";
} else {
  initRules();
}

async function initRules() {
  const rulesEl = document.getElementById("rules");
  const startBtn = document.getElementById("start");

  try {
    const userUpper = username.trim().toUpperCase();
    const snapshot = await getDocs(collection(db, "results"));
    const alreadyDone = snapshot.docs.some(d => {
      const p = (d.data().player || "").trim().toUpperCase();
      return p === userUpper;
    });

    if (alreadyDone) {
      // Déjà tiré → aller directement au résultat
      window.location.href = "resultat.html";
      return;
    }

    // Sinon, afficher les règles
    if (rulesEl) rulesEl.style.display = "block";

    // Vérifier la date du tirage au sort (bloqué avant le 1er décembre 2026 00:00:00)
    const unlockDate = new Date("December 1, 2026 00:00:00").getTime();
    const countdownLockEl = document.getElementById("countdownLock");
    const lockTimerEl = document.getElementById("lockTimer");

    function checkUnlockStatus() {
      const now = Date.now();
      const diff = unlockDate - now;

      if (diff > 0) {
        // Bloqué jusqu'au 1er décembre
        if (countdownLockEl) countdownLockEl.style.display = "block";
        if (startBtn) startBtn.style.display = "none";

        const d = Math.floor(diff / (1000 * 60 * 60 * 24));
        const h = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
        const m = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        const s = Math.floor((diff % (1000 * 60)) / 1000);

        if (lockTimerEl) {
          lockTimerEl.textContent = `${d}j ${h.toString().padStart(2, '0')}h ${m.toString().padStart(2, '0')}m ${s.toString().padStart(2, '0')}s`;
        }
      } else {
        // 1er décembre atteint ou dépassé : accessible
        if (countdownLockEl) countdownLockEl.style.display = "none";
        if (startBtn) startBtn.style.display = "block";
      }
    }

    checkUnlockStatus();
    setInterval(checkUnlockStatus, 1000);
  } catch (err) {
    console.error("Erreur vérification tirage :", err);
    if (rulesEl) rulesEl.style.display = "block";
  }

  if (startBtn) {
    startBtn.onclick = () => {
      const unlockDate = new Date("December 1, 2026 00:00:00").getTime();
      if (Date.now() < unlockDate) {
        alert("Patience ! Le tirage au sort ouvrira le 1er décembre 2026 🎅🎁");
        return;
      }
      window.location.href = "tirage.html";
    };
  }
}
