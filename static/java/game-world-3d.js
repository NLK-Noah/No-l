const THREE_MODULE_URL = "https://unpkg.com/three@0.150.1/build/three.module.js";

const SCENE_THEMES = {
  default: { sky: 0x101f32, glow: 0x225a75 },
  quiz: { sky: 0x192039, glow: 0xb47d30 },
  bingo: { sky: 0x173b38, glow: 0x43b994 },
  art: { sky: 0x2d1f39, glow: 0xb76acb },
  memory: { sky: 0x172b4b, glow: 0x5987dc },
  mission: { sky: 0x193b2e, glow: 0x56b56c },
  snow: { sky: 0x20384b, glow: 0x84d8eb },
  calendar: { sky: 0x252044, glow: 0xffc857 },
  ranking: { sky: 0x162b22, glow: 0xffd75e }
};

function getModeText(target) {
  return target.querySelector(".mode-badge, .page-title, h1, h2")?.textContent?.trim().toLowerCase() || "";
}

function modeFromText(text) {
  if (/calendrier|avent/.test(text)) return "calendar";
  if (/classement|podium|score/.test(text)) return "ranking";
  if (/bingo/.test(text)) return "bingo";
  if (/pictionary|dessin|peinture/.test(text)) return "art";
  if (/mémoire|memory|séquence/.test(text)) return "memory";
  if (/mission|enquête|imposteur|défi/.test(text)) return "mission";
  if (/slalom|descente|neige/.test(text)) return "snow";
  if (/quiz|question|bac|réponse|devin/.test(text)) return "quiz";
  return "default";
}

export async function mountGameWorld3D(target, { fixedBackground = false } = {}) {
  const THREE = await import(THREE_MODULE_URL);
  const canvas = document.createElement("canvas");
  canvas.className = "game-world-3d-canvas";
  canvas.setAttribute("aria-hidden", "true");
  Object.assign(canvas.style, {
    position: fixedBackground ? "fixed" : "absolute",
    inset: "0",
    zIndex: "0",
    width: "100%",
    height: "100%",
    opacity: "0.3",
    pointerEvents: "none"
  });

  const originalPosition = target.style.position;
  if (getComputedStyle(target).position === "static") target.style.position = "relative";
  target.prepend(canvas);

  for (const child of target.children) {
    if (child === canvas || getComputedStyle(child).position === "fixed") continue;
    if (getComputedStyle(child).position === "static") child.style.position = "relative";
    child.style.zIndex = "1";
  }

  const scene = new THREE.Scene();
  const fog = new THREE.Fog(0x101f32, 12, 38);
  scene.fog = fog;
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 7.8, 18);
  camera.lookAt(0, 1.1, 0);
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.25));
  renderer.setClearColor(0x000000, 0);

  scene.add(new THREE.HemisphereLight(0xc9eaff, 0x17281d, 2));
  const light = new THREE.PointLight(0xffd77b, 16, 40);
  light.position.set(0, 9, 2);
  scene.add(light);

  const ground = new THREE.Mesh(
    new THREE.CircleGeometry(11, 48),
    new THREE.MeshStandardMaterial({ color: 0xd8f2f7, roughness: 0.96, transparent: true, opacity: 0.3 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.5;
  scene.add(ground);

  const treeMaterial = new THREE.MeshStandardMaterial({ color: 0x217647, roughness: 0.9 });
  const trunkMaterial = new THREE.MeshStandardMaterial({ color: 0x795335, roughness: 1 });
  for (let index = 0; index < 14; index++) {
    const angle = index * Math.PI * 2 / 14;
    const tree = new THREE.Group();
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.2, 0.7, 6), trunkMaterial);
    trunk.position.y = 0.35;
    tree.add(trunk);
    [0, 1, 2].forEach(tier => {
      const cone = new THREE.Mesh(new THREE.ConeGeometry(0.8 - tier * 0.2, 1.1, 7), treeMaterial);
      cone.position.y = 0.95 + tier * 0.62;
      tree.add(cone);
    });
    tree.position.set(Math.cos(angle) * 9.5, 0, Math.sin(angle) * 7.5);
    tree.scale.setScalar(0.72 + (index % 3) * 0.12);
    scene.add(tree);
  }

  const props = new THREE.Group();
  const colorMaterial = color => new THREE.MeshStandardMaterial({ color, roughness: 0.48, metalness: 0.08 });
  const propVariants = {
    default: [],
    quiz: [0xd84343, 0x377ac6, 0xe7a329, 0x33925a].map((color, index) => {
      const pillar = new THREE.Mesh(new THREE.BoxGeometry(1.05, 2.2 + index % 2, 1.05), colorMaterial(color));
      pillar.position.set((index - 1.5) * 1.35, 0.6 + (index % 2) * 0.4, -2);
      return pillar;
    }),
    bingo: Array.from({ length: 5 }, (_, index) => {
      const ball = new THREE.Mesh(new THREE.SphereGeometry(0.68, 16, 12), colorMaterial([0xe04b4b, 0x4288d0, 0x43ad67, 0xf1ad35, 0x9a62c2][index]));
      ball.position.set((index - 2) * 1.55, 1.3, -1.6);
      return ball;
    }),
    art: Array.from({ length: 3 }, (_, index) => {
      const pencil = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 3.2, 8), colorMaterial([0xe04b4b, 0x2e9b65, 0x4783d1][index]));
      pencil.position.set((index - 1) * 1.5, 1.15, -2);
      pencil.rotation.z = (index - 1) * 0.3;
      return pencil;
    }),
    memory: Array.from({ length: 4 }, (_, index) => {
      const tile = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.22, 1.15), colorMaterial([0x5279d3, 0xd44b4b, 0x4ca564, 0xe7a329][index]));
      tile.position.set((index % 2 ? 1 : -1) * 0.78, 1.1, (index < 2 ? -1 : 1) * 0.78);
      return tile;
    }),
    mission: Array.from({ length: 3 }, (_, index) => {
      const gift = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.05, 1.15), colorMaterial([0xd34545, 0x298e57, 0x467cce][index]));
      gift.position.set((index - 1) * 1.8, 0.9, -1.4);
      return gift;
    }),
    calendar: Array.from({ length: 4 }, (_, index) => {
      const gift = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.1), colorMaterial([0xd34545, 0x298e57, 0x467cce, 0xe7a329][index]));
      gift.position.set((index - 1.5) * 1.55, 0.75, -1.6);
      return gift;
    }),
    ranking: Array.from({ length: 3 }, (_, index) => {
      const pillar = new THREE.Mesh(
        new THREE.BoxGeometry(1.2, [1.1, 2.2, 0.8][index], 1.2),
        colorMaterial([0xb0bec5, 0xffd54f, 0xcd7f32][index])
      );
      pillar.position.set((index - 1) * 1.5, pillar.geometry.parameters.height / 2, -1.6);
      return pillar;
    }),
    snow: [new THREE.Mesh(new THREE.SphereGeometry(0.9, 12, 10), colorMaterial(0xe9f9ff))]
  };
  for (const [mode, objects] of Object.entries(propVariants)) {
    const group = new THREE.Group();
    objects.forEach(object => group.add(object));
    group.visible = false;
    group.userData.mode = mode;
    props.add(group);
  }
  scene.add(props);

  const snowCount = 320;
  const snowPositions = new Float32Array(snowCount * 3);
  for (let index = 0; index < snowCount; index++) {
    snowPositions[index * 3] = (Math.random() - 0.5) * 34;
    snowPositions[index * 3 + 1] = Math.random() * 18;
    snowPositions[index * 3 + 2] = (Math.random() - 0.5) * 26;
  }
  const snowGeometry = new THREE.BufferGeometry();
  snowGeometry.setAttribute("position", new THREE.BufferAttribute(snowPositions, 3));
  const snow = new THREE.Points(
    snowGeometry,
    new THREE.PointsMaterial({ color: 0xffffff, size: 0.11, transparent: true, opacity: 0.78 })
  );
  scene.add(snow);

  let mode = "";
  function setMode(nextMode) {
    if (mode === nextMode) return;
    mode = nextMode;
    const theme = SCENE_THEMES[mode] || SCENE_THEMES.default;
    light.color.setHex(theme.glow);
    fog.color.setHex(theme.sky);
    props.children.forEach(group => { group.visible = group.userData.mode === mode; });
  }

  function updateFromPage() {
    const kartActive = target.querySelector(".grinch-kart-game");
    canvas.style.display = kartActive ? "none" : "block";
    if (!kartActive) setMode(modeFromText(getModeText(target)));
  }

  const observer = new MutationObserver(updateFromPage);
  observer.observe(target, { childList: true, subtree: true, characterData: true });
  updateFromPage();

  function resize() {
    const bounds = fixedBackground
      ? { width: window.innerWidth, height: window.innerHeight }
      : target.getBoundingClientRect();
    const width = Math.max(1, bounds.width);
    const height = Math.max(1, bounds.height);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(target);
  if (fixedBackground) window.addEventListener("resize", resize);
  resize();

  let animationId = 0;
  let lastTime = performance.now();
  function animate(time) {
    animationId = requestAnimationFrame(animate);
    if (canvas.style.display === "none" || document.hidden) return;
    if (time - lastTime < 40) return;
    const dt = Math.min((time - lastTime) / 1000, 0.08);
    lastTime = time;
    props.rotation.y += dt * 0.08;
    snow.rotation.y += dt * 0.018;
    renderer.render(scene, camera);
  }
  animationId = requestAnimationFrame(animate);

  return function destroyGameWorld() {
    cancelAnimationFrame(animationId);
    observer.disconnect();
    resizeObserver.disconnect();
    if (fixedBackground) window.removeEventListener("resize", resize);
    scene.traverse(object => {
      object.geometry?.dispose();
      if (object.material) {
        const materials = Array.isArray(object.material) ? object.material : [object.material];
        materials.forEach(material => material.dispose());
      }
    });
    renderer.dispose();
    canvas.remove();
    target.style.position = originalPosition;
  };
}
