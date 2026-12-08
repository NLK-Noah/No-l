export const PARTY_PHOTOS_COLLECTION = "party_photos";
export const SCORES_COLLECTION = "scores";
export const PARTY_STATE_DOC = "live";
export const PARTY_STATE_COLLECTION = "party_state";
export const PARTY_ROUNDS_COLLECTION = "party_rounds";
export const PARTY_REACTIONS_COLLECTION = "party_reactions";
export const DEFAULT_AVATAR = "static/png/naima.png";

/**
 * Normalizes a profile username into the Firestore user document ID
 * used across index.html and profile.html.
 */
export function getUserId(name) {
    return String(name || "").trim().toLowerCase().replace(/[^a-z0-9à-ÿ]/gi, "_") || "user";
}

/**
 * Exact userId normalization used in avent.html for the family leaderboard.
 */
export function getAventUserId(name) {
    return String(name || "").toLowerCase().replace(/[^a-z0-9]/g, "_") || "invite";
}

/**
 * Strips accents & normalizes text for fuzzy answer matching (e.g. Pictionary).
 */
export function normalizeGuessText(text) {
    return String(text || "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .toLowerCase()
        .replace(/[^a-z0-9\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();
}

export function escapeHtml(text) {
    if (!text) return "";
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

export const PARTY_FILTERS = [
    {
        id: "normal",
        label: "Normal",
        emoji: "✨",
        cssFilter: "none",
        hasFrame: false
    },
    {
        id: "bw",
        label: "N&B",
        emoji: "🖤",
        cssFilter: "grayscale(100%) contrast(1.15)",
        hasFrame: false
    },
    {
        id: "sepia",
        label: "Sépia",
        emoji: "📜",
        cssFilter: "sepia(90%) contrast(1.06) brightness(1.02)",
        hasFrame: false
    },
    {
        id: "festive",
        label: "Festif",
        emoji: "🎉",
        cssFilter: "saturate(1.65) contrast(1.12) brightness(1.07)",
        hasFrame: false
    },
    {
        id: "christmas_frame",
        label: "Cadre Noël",
        emoji: "🎄",
        cssFilter: "saturate(1.2) contrast(1.06) brightness(1.04)",
        hasFrame: true
    }
];

/**
 * Applies pixel-level fallback when CanvasRenderingContext2D.filter is unsupported
 * (e.g. older iOS Safari versions).
 */
export function applyPixelFilterFallback(ctx, width, height, filterId) {
    if (filterId === "normal" || filterId === "christmas_frame") {
        if (filterId === "christmas_frame") {
            applyColorBoost(ctx, width, height, 1.15, 1.04);
        }
        return;
    }

    const imageData = ctx.getImageData(0, 0, width, height);
    const d = imageData.data;

    for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];

        if (filterId === "bw") {
            let lum = 0.299 * r + 0.587 * g + 0.114 * b;
            lum = clampByte((lum - 128) * 1.15 + 128);
            d[i] = d[i + 1] = d[i + 2] = lum;
        } else if (filterId === "sepia") {
            const sr = r * 0.393 + g * 0.769 + b * 0.189;
            const sg = r * 0.349 + g * 0.686 + b * 0.168;
            const sb = r * 0.272 + g * 0.534 + b * 0.131;
            d[i] = clampByte((sr - 128) * 1.06 + 131);
            d[i + 1] = clampByte((sg - 128) * 1.06 + 131);
            d[i + 2] = clampByte((sb - 128) * 1.06 + 131);
        } else if (filterId === "festive") {
            const avg = 0.299 * r + 0.587 * g + 0.114 * b;
            const sat = 1.65;
            const cr = avg + (r - avg) * sat;
            const cg = avg + (g - avg) * sat;
            const cb = avg + (b - avg) * sat;
            d[i] = clampByte((cr - 128) * 1.12 + 138);
            d[i + 1] = clampByte((cg - 128) * 1.12 + 136);
            d[i + 2] = clampByte((cb - 128) * 1.12 + 132);
        }
    }

    ctx.putImageData(imageData, 0, 0);
}

function applyColorBoost(ctx, width, height, sat, brightness) {
    const imageData = ctx.getImageData(0, 0, width, height);
    const d = imageData.data;
    for (let i = 0; i < d.length; i += 4) {
        const r = d[i];
        const g = d[i + 1];
        const b = d[i + 2];
        const avg = 0.299 * r + 0.587 * g + 0.114 * b;
        d[i] = clampByte((avg + (r - avg) * sat) * brightness);
        d[i + 1] = clampByte((avg + (g - avg) * sat) * brightness);
        d[i + 2] = clampByte((avg + (b - avg) * sat) * brightness);
    }
    ctx.putImageData(imageData, 0, 0);
}

function clampByte(val) {
    return val < 0 ? 0 : val > 255 ? 255 : val | 0;
}

/**
 * Draws the festive Christmas frame directly onto a canvas.
 */
export function drawChristmasFrameOnCanvas(ctx, w, h) {
    const minSide = Math.min(w, h);
    const pad = Math.max(10, Math.round(minSide * 0.028));
    const borderW = Math.max(6, Math.round(minSide * 0.016));

    ctx.save();

    // Outer red-green festive vignette frame
    ctx.strokeStyle = "#8b0000";
    ctx.lineWidth = borderW * 1.8;
    ctx.strokeRect(borderW * 0.9, borderW * 0.9, w - borderW * 1.8, h - borderW * 1.8);

    // Inner gold frame
    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = borderW;
    ctx.strokeRect(pad, pad, w - pad * 2, h - pad * 2);

    // Corner holly triangles
    const cornerSize = Math.round(minSide * 0.12);
    ctx.fillStyle = "#1a5e2a";
    const corners = [
        [0, 0, cornerSize, 0, 0, cornerSize],
        [w, 0, w - cornerSize, 0, w, cornerSize],
        [0, h, cornerSize, h, 0, h - cornerSize],
        [w, h, w - cornerSize, h, w, h - cornerSize]
    ];
    for (const [x1, y1, x2, y2, x3, y3] of corners) {
        ctx.beginPath();
        ctx.moveTo(x1, y1);
        ctx.lineTo(x2, y2);
        ctx.lineTo(x3, y3);
        ctx.closePath();
        ctx.fill();
    }

    // Ornaments in corners
    const orbR = Math.max(8, Math.round(minSide * 0.024));
    const orbOffset = Math.round(pad + orbR * 1.15);
    const ornaments = [
        { x: orbOffset, y: orbOffset, color: "#e53935" },
        { x: w - orbOffset, y: orbOffset, color: "#ffd700" },
        { x: orbOffset, y: h - orbOffset, color: "#ffd700" },
        { x: w - orbOffset, y: h - orbOffset, color: "#e53935" }
    ];
    for (const orb of ornaments) {
        ctx.beginPath();
        ctx.arc(orb.x, orb.y, orbR, 0, Math.PI * 2);
        ctx.fillStyle = orb.color;
        ctx.fill();
        ctx.lineWidth = 2;
        ctx.strokeStyle = "#ffffff";
        ctx.stroke();
    }

    // Festive emojis along borders
    const iconSize = Math.max(20, Math.round(minSide * 0.055));
    ctx.font = `${iconSize}px "Apple Color Emoji", "Segoe UI Emoji", sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("⭐", w / 2, pad + iconSize * 0.55);
    ctx.fillText("❄️", pad + iconSize * 0.65, h / 2);
    ctx.fillText("❄️", w - pad - iconSize * 0.65, h / 2);

    // Bottom festive banner pill
    const pillW = Math.min(w * 0.56, Math.round(minSide * 0.52));
    const pillH = Math.max(30, Math.round(minSide * 0.075));
    const pillX = (w - pillW) / 2;
    const pillY = h - pad - pillH * 0.7;

    ctx.fillStyle = "rgba(131, 3, 3, 0.9)";
    ctx.strokeStyle = "#ffd700";
    ctx.lineWidth = Math.max(2, Math.round(borderW * 0.45));
    roundRect(ctx, pillX, pillY, pillW, pillH, pillH / 2);
    ctx.fill();
    ctx.stroke();

    const textSize = Math.max(13, Math.round(pillH * 0.48));
    ctx.font = `bold ${textSize}px "Poppins", "Comic Sans MS", sans-serif`;
    ctx.fillStyle = "#ffd700";
    ctx.fillText("🎄 Soirée de Noël ✨", w / 2, pillY + pillH / 2 + 1);

    ctx.restore();
}

function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.lineTo(x + width - radius, y);
    ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
    ctx.lineTo(x + width, y + height - radius);
    ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
    ctx.lineTo(x + radius, y + height);
    ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
    ctx.lineTo(x, y + radius);
    ctx.quadraticCurveTo(x, y, x + radius, y);
    ctx.closePath();
}

/**
 * Idempotently awards points to a player in the shared `scores` collection
 * so both avent.html and classement.html update in real time.
 */
export async function awardPartyPoints(db, firestoreMod, {
    awardId,
    username,
    avatar,
    points,
    gameType,
    label
}) {
    if (!username || !points || points <= 0) return false;
    const aventUserId = getAventUserId(username);
    const safeAwardId = String(awardId || `${Date.now()}`).replace(/[^a-z0-9_-]/gi, "_");
    const docId = `${aventUserId}_party_${safeAwardId}`;

    await firestoreMod.setDoc(firestoreMod.doc(db, SCORES_COLLECTION, docId), {
        userId: aventUserId,
        userName: username,
        userAvatar: avatar || DEFAULT_AVATAR,
        source: "party_game",
        gameType: gameType || "party",
        label: label || "Jeu de Soirée",
        pointsEarned: Number(points),
        timestamp: firestoreMod.serverTimestamp()
    });
    return true;
}

/**
 * Sends a live emoji reaction to appear on the Grand Écran.
 */
export async function sendLiveReaction(db, firestoreMod, { emoji, username }) {
    await firestoreMod.addDoc(firestoreMod.collection(db, PARTY_REACTIONS_COLLECTION), {
        emoji,
        username: username || "Invité",
        clientTimestamp: Date.now(),
        timestamp: firestoreMod.serverTimestamp()
    });
}
