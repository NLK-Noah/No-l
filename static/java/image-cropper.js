export function openImageCropper(file, { shape = "square", size = 600 } = {}) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Impossible de lire l'image."));
    reader.onload = (e) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Format d'image non supporté."));
      img.onload = () => {
        const modal = document.createElement("div");
        modal.style.cssText = "position:fixed;inset:0;background:rgba(0,0,0,0.88);z-index:99999;display:flex;flex-direction:column;align-items:center;justify-content:center;padding:16px;gap:14px;";

        const boxSize = Math.min(300, window.innerWidth - 48);
        const frame = document.createElement("div");
        frame.style.cssText = `width:${boxSize}px;height:${boxSize}px;border:2px solid #ffd700;border-radius:${shape === "circle" ? "50%" : "18px"};overflow:hidden;position:relative;background:#000;touch-action:none;cursor:grab;`;

        const previewCanvas = document.createElement("canvas");
        previewCanvas.width = boxSize;
        previewCanvas.height = boxSize;
        const pCtx = previewCanvas.getContext("2d");
        frame.appendChild(previewCanvas);

        const controls = document.createElement("div");
        controls.style.cssText = "width:100%;max-width:300px;display:flex;flex-direction:column;gap:10px;color:#fff;font-family:Poppins,sans-serif;";
        controls.innerHTML = `
          <label style="font-size:0.85rem;color:#ffd700;text-align:center;">🔍 Zoom & Déplacement au doigt</label>
          <input type="range" id="cropZoom" min="1" max="3" step="0.05" value="1" style="width:100%;accent-color:#ffd700;">
          <div style="display:flex;gap:10px;">
            <button type="button" id="cropCancel" style="flex:1;padding:10px;border-radius:999px;border:1px solid #ffd700;background:transparent;color:#fff;font-weight:700;cursor:pointer;">Annuler</button>
            <button type="button" id="cropConfirm" style="flex:1;padding:10px;border-radius:999px;border:none;background:#ffd700;color:#2c0707;font-weight:700;cursor:pointer;">✅ Valider</button>
          </div>
        `;

        modal.append(frame, controls);
        document.body.appendChild(modal);

        let zoom = 1;
        let offsetX = 0;
        let offsetY = 0;
        let dragging = false;
        let lastX = 0;
        let lastY = 0;

        const baseScale = Math.max(boxSize / img.width, boxSize / img.height);

        function draw() {
          pCtx.clearRect(0, 0, boxSize, boxSize);
          const s = baseScale * zoom;
          const w = img.width * s;
          const h = img.height * s;
          const x = (boxSize - w) / 2 + offsetX;
          const y = (boxSize - h) / 2 + offsetY;
          pCtx.drawImage(img, x, y, w, h);
        }

        draw();

        const zoomInput = controls.querySelector("#cropZoom");
        zoomInput.oninput = () => {
          zoom = parseFloat(zoomInput.value);
          draw();
        };

        frame.onpointerdown = (ev) => {
          dragging = true;
          lastX = ev.clientX;
          lastY = ev.clientY;
          frame.setPointerCapture(ev.pointerId);
        };
        frame.onpointermove = (ev) => {
          if (!dragging) return;
          offsetX += ev.clientX - lastX;
          offsetY += ev.clientY - lastY;
          lastX = ev.clientX;
          lastY = ev.clientY;
          draw();
        };
        frame.onpointerup = () => { dragging = false; };

        controls.querySelector("#cropCancel").onclick = () => {
          modal.remove();
          resolve(null);
        };

        controls.querySelector("#cropConfirm").onclick = () => {
          const out = document.createElement("canvas");
          out.width = size;
          out.height = size;
          const oCtx = out.getContext("2d");
          const ratio = size / boxSize;
          const s = baseScale * zoom * ratio;
          const w = img.width * s;
          const h = img.height * s;
          const x = (size - w) / 2 + offsetX * ratio;
          const y = (size - h) / 2 + offsetY * ratio;
          oCtx.drawImage(img, x, y, w, h);
          const dataUrl = out.toDataURL("image/jpeg", 0.85);
          modal.remove();
          resolve(dataUrl);
        };
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}
