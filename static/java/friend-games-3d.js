import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.150.1/build/three.module.js";

const COLORS = {
  snow: 0xd9f1ff,
  ice: 0x8bc4e7,
  night: 0x102039,
  gold: 0xffc64a,
  red: 0xd8323c,
  green: 0x42a95a,
  blue: 0x438dde,
  purple: 0x8b66d8
};

const ROLE_COLORS = {
  saboteur: 0xd93145,
  voyante: 0x9d73ff,
  gardien: 0x47c9db,
  lutin: 0x52bb6d,
  imposteur: 0xd93145,
  joueur: 0x52bb6d
};

const FIGHTER_COLORS = {
  santa: { main: 0xc92236, trim: 0xffe6c1 },
  elf: { main: 0x22844c, trim: 0xffd24f },
  penguin: { main: 0x263e59, trim: 0xf1fbff },
  snowqueen: { main: 0x719ce6, trim: 0xffffff }
};

const clamp = (value, min, max) => Math.max(min, Math.min(max, value));

function material(color, roughness = 0.82, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness, ...extra });
}

function addMesh(parent, geometry, color, position, scale, extra = {}) {
  const mesh = new THREE.Mesh(geometry, material(color, 0.82, extra));
  mesh.position.set(...position);
  if (scale) mesh.scale.set(...scale);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

function addBox(parent, color, position, scale, extra) {
  return addMesh(parent, new THREE.BoxGeometry(1, 1, 1), color, position, scale, extra);
}

function addLabel(parent, text, color = "#ffffff") {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 128;
  const context = canvas.getContext("2d");
  context.clearRect(0, 0, canvas.width, canvas.height);
  context.fillStyle = "rgba(5, 16, 33, .78)";
  context.fillRect(16, 16, 480, 96);
  context.font = "bold 48px system-ui, sans-serif";
  context.textAlign = "center";
  context.textBaseline = "middle";
  context.fillStyle = color;
  const value = String(text || "Joueur");
  context.fillText(value.length > 17 ? `${value.slice(0, 15)}…` : value, 256, 64);
  const texture = new THREE.CanvasTexture(canvas);
  texture.encoding = THREE.sRGBEncoding;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({
    map: texture,
    transparent: true,
    depthWrite: false
  }));
  sprite.scale.set(2.4, 0.6, 1);
  sprite.position.y = 2.45;
  parent.add(sprite);
  return sprite;
}

function createActor(member, gameType, characterId = "") {
  const root = new THREE.Group();
  const group = new THREE.Group();
  root.add(group);
  const bodyColor = gameType === "duel"
    ? FIGHTER_COLORS[characterId]?.main || COLORS.red
    : gameType === "imposteur"
      ? 0x33465b
      : gameType === "mot_secret"
        ? 0x4f7fc3
        : 0x359a73;
  const trimColor = gameType === "duel"
    ? FIGHTER_COLORS[characterId]?.trim || COLORS.snow
    : gameType === "imposteur"
      ? 0xc8a260
      : gameType === "mot_secret"
        ? COLORS.gold
        : COLORS.snow;
  const penguin = gameType === "duel" && characterId === "penguin";
  const baseBody = addMesh(group, new THREE.CapsuleGeometry(0.42, 0.72, 4, 8), bodyColor, [0, 0.9, 0], [1, 1, 0.82]);
  const belly = penguin
    ? addMesh(group, new THREE.SphereGeometry(0.31, 16, 12), 0xf4fbff, [0, 0.9, 0.34], [0.85, 1.08, 0.5])
    : null;
  const head = addMesh(group, new THREE.SphereGeometry(0.36, 16, 12), 0xffd4bd, [0, 1.82, 0], [1, 1.06, 0.94]);
  const hat = new THREE.Group();
  group.add(hat);
  if (gameType === "duel" && characterId === "santa") {
    addMesh(hat, new THREE.CylinderGeometry(0.27, 0.38, 0.48, 12), 0xd32d3e, [0, 2.24, 0], [1, 1, 0.9]);
    addMesh(hat, new THREE.SphereGeometry(0.12, 10, 8), COLORS.snow, [0, 2.51, 0]);
    addMesh(hat, new THREE.TorusGeometry(0.32, 0.075, 8, 16), COLORS.snow, [0, 2.12, 0], [1, 0.7, 1]);
  } else if (gameType === "duel" && characterId === "elf") {
    addMesh(hat, new THREE.ConeGeometry(0.42, 0.62, 5), 0x238b4e, [0, 2.33, 0], [1, 1, 0.8]);
    addMesh(hat, new THREE.SphereGeometry(0.1, 10, 8), COLORS.gold, [0.27, 2.56, 0]);
    [-1, 1].forEach(side => addMesh(group, new THREE.ConeGeometry(0.15, 0.35, 5), trimColor, [side * 0.42, 1.82, 0], [1, 1, 0.5]));
  } else if (gameType === "duel" && characterId === "snowqueen") {
    [-0.24, 0, 0.24].forEach((x, index) =>
      addMesh(hat, new THREE.ConeGeometry(0.12, index === 1 ? 0.48 : 0.32, 5), COLORS.gold, [x, 2.25, 0])
    );
    addMesh(group, new THREE.ConeGeometry(0.54, 0.75, 12), 0x779ce5, [0, 0.36, 0], [1.15, 1, 0.9]);
  } else if (!penguin && gameType !== "duel") {
    addMesh(hat, new THREE.ConeGeometry(0.36, 0.54, 8), trimColor, [0, 2.18, 0], [1, 1, 0.8]);
  }

  const arms = new THREE.Group();
  arms.position.set(0, 1.18, 0);
  group.add(arms);
  const armParts = [-1, 1].map(side => {
    const arm = addMesh(arms, new THREE.CapsuleGeometry(0.13, 0.48, 3, 6), trimColor, [side * 0.52, -0.02, 0], [1, 1, 1]);
    arm.rotation.z = side * -0.38;
    return arm;
  });
  addMesh(group, new THREE.SphereGeometry(0.075, 8, 6), 0x172336, [-0.13, 1.86, 0.31]);
  addMesh(group, new THREE.SphereGeometry(0.075, 8, 6), 0x172336, [0.13, 1.86, 0.31]);
  const halo = addMesh(root, new THREE.TorusGeometry(0.68, 0.055, 8, 32), COLORS.gold, [0, 0.12, 0], [1, 0.8, 1], {
    emissive: COLORS.gold,
    emissiveIntensity: 0.35
  });
  halo.rotation.x = -Math.PI / 2;
  const nameplate = addLabel(root, member.name);
  const revealedMark = addMesh(root, new THREE.OctahedronGeometry(0.22, 0), COLORS.gold, [0, 3.02, 0], null, {
    emissive: COLORS.gold,
    emissiveIntensity: 0.55
  });
  revealedMark.visible = false;
  const roleMark = addMesh(root, new THREE.OctahedronGeometry(0.22, 0), COLORS.purple, [0, 3.02, 0], null, {
    emissive: COLORS.purple,
    emissiveIntensity: 0.7
  });
  roleMark.visible = false;
  const clueMark = addMesh(root, new THREE.OctahedronGeometry(0.17, 0), COLORS.gold, [0, 2.92, 0], null, {
    emissive: COLORS.gold,
    emissiveIntensity: 0.8
  });
  clueMark.visible = false;
  const healthHud = new THREE.Group();
  healthHud.position.y = 3.17;
  root.add(healthHud);
  const healthTrack = addBox(healthHud, 0x26374a, [0, 0, 0], [1.65, 0.13, 0.12]);
  const healthFill = addBox(healthHud, 0x55df83, [-0.79, 0, 0.08], [1.58, 0.085, 0.08], {
    emissive: 0x33b964,
    emissiveIntensity: 0.2
  });
  healthTrack.visible = gameType === "duel";
  healthFill.visible = gameType === "duel";
  return {
    root,
    group,
    head,
    baseBody,
    belly,
    arms,
    armParts,
    halo,
    nameplate,
    revealedMark,
    roleMark,
    clueMark,
    healthHud,
    healthFill,
    lastAction: "",
    characterId
  };
}

function addPine(parent, x, z, scale = 1) {
  const trunk = addMesh(parent, new THREE.CylinderGeometry(0.12, 0.2, 0.8, 8), 0x62452f, [x, 0.4 * scale, z], [scale, scale, scale]);
  trunk.castShadow = true;
  [0, 0.45, 0.9].forEach((y, index) => {
    addMesh(parent, new THREE.ConeGeometry(0.65 - index * 0.1, 1.05, 8), index === 1 ? 0x236b56 : 0x174d45, [x, (1.05 + y) * scale, z], [scale, scale, scale]);
  });
  addMesh(parent, new THREE.SphereGeometry(0.11, 8, 6), COLORS.gold, [x, 2.62 * scale, z], [scale, scale, scale], {
    emissive: COLORS.gold,
    emissiveIntensity: 0.7
  });
}

function addGift(parent, x, z, color, size = 0.75) {
  addBox(parent, color, [x, size / 2, z], [size, size, size]);
  addBox(parent, COLORS.gold, [x, size / 2, z], [size * 0.14, size * 1.03, size * 1.02]);
  addBox(parent, COLORS.gold, [x, size / 2, z], [size * 1.03, size * 0.14, size * 1.02]);
}

function addSnowman(parent, x, z, scale = 1) {
  addMesh(parent, new THREE.SphereGeometry(0.48, 12, 10), COLORS.snow, [x, 0.48 * scale, z], [scale, scale, scale]);
  addMesh(parent, new THREE.SphereGeometry(0.34, 12, 10), COLORS.snow, [x, 1.13 * scale, z], [scale, scale, scale]);
  addMesh(parent, new THREE.ConeGeometry(0.1, 0.5, 6), 0xe87538, [x, 1.11 * scale, z + 0.39], [1, 1, 1], { roughness: 0.5 });
  addBox(parent, 0x252b38, [x, 1.57 * scale, z], [0.62 * scale, 0.13 * scale, 0.62 * scale]);
  addBox(parent, 0x252b38, [x, 1.78 * scale, z], [0.4 * scale, 0.32 * scale, 0.4 * scale]);
}

function addFloor(scene, color, radius = 8) {
  const floor = addMesh(scene, new THREE.CircleGeometry(radius, 64), color, [0, -0.14, 0], null);
  floor.rotation.x = -Math.PI / 2;
  return floor;
}

function buildNorthPole(scene) {
  addFloor(scene, 0x9ed2ed, 10);
  addMesh(scene, new THREE.CylinderGeometry(2.8, 3.2, 0.24, 40), 0x77b9d6, [0, 0, 0], null, {
    metalness: 0.18,
    roughness: 0.3
  });
  addMesh(scene, new THREE.CylinderGeometry(1.7, 1.85, 0.2, 32), 0xdaf6ff, [0, 0.18, 0]);
  const factory = new THREE.Group();
  scene.add(factory);
  addBox(factory, 0x7d3445, [0, 1.15, -0.2], [2.4, 1.9, 1.7]);
  addMesh(factory, new THREE.ConeGeometry(1.45, 1.4, 4), 0x3e5368, [0, 2.8, -0.2], [1, 1, 0.8]);
  addMesh(factory, new THREE.CylinderGeometry(0.22, 0.28, 1.6, 10), 0xc7d7e2, [-0.58, 3.45, -0.2]);
  addMesh(factory, new THREE.CylinderGeometry(0.22, 0.28, 2, 10), 0xc7d7e2, [0.48, 3.65, -0.2]);
  [-0.72, 0, 0.72].forEach(x => addBox(factory, 0xffdc83, [x, 1.08, 0.68], [0.38, 0.52, 0.08], { emissive: 0xffaa44, emissiveIntensity: 0.35 }));
  const clock = new THREE.Group();
  clock.position.set(0, 0.78, 0.89);
  factory.add(clock);
  scene.userData.clock = clock;
  addMesh(clock, new THREE.CylinderGeometry(0.42, 0.42, 0.16, 32), 0xf4e7c2, [0, 0, 0], [1, 1, 1], { metalness: 0.3 });
  addMesh(clock, new THREE.BoxGeometry(0.05, 0.45, 0.06), 0x5d4651, [0, 0.12, 0.13]);
  addMesh(clock, new THREE.BoxGeometry(0.32, 0.05, 0.06), 0x5d4651, [0.13, 0, 0.13]);
  clock.userData.isClock = true;
  for (let index = 0; index < 14; index++) {
    const angle = index / 14 * Math.PI * 2;
    addPine(scene, Math.cos(angle) * 7.7, Math.sin(angle) * 7.7, 0.78 + (index % 3) * 0.12);
  }
  addGift(scene, -2.9, 1.5, 0xbe3e59, 0.8);
  addGift(scene, 3, -0.4, 0x367db2, 0.62);
  addSnowman(scene, -3.4, -2.1, 0.9);
  scene.userData.focus = new THREE.Vector3(0, 1.1, 0);
}

function buildImposteur(scene) {
  addFloor(scene, 0x354459, 10);
  addMesh(scene, new THREE.CylinderGeometry(3.35, 3.5, 0.22, 48), 0x684d58, [0, 0, 0]);
  addMesh(scene, new THREE.CylinderGeometry(2.35, 2.5, 0.22, 48), 0x263a50, [0, 0.16, 0]);
  addMesh(scene, new THREE.CylinderGeometry(1.1, 1.2, 0.34, 32), 0x9a7046, [0, 0.36, -0.15]);
  addMesh(scene, new THREE.CylinderGeometry(0.12, 0.2, 1.1, 12), 0xc39c5e, [0, 0.9, -0.15]);
  addMesh(scene, new THREE.TorusGeometry(3.9, 0.07, 8, 48), 0xd8bd83, [0, 0.06, 0], null, { emissive: 0xb98c4b, emissiveIntensity: 0.3 });
  for (let index = 0; index < 8; index++) {
    const angle = index / 8 * Math.PI * 2;
    const x = Math.cos(angle) * 6.7;
    const z = Math.sin(angle) * 6.7;
    addMesh(scene, new THREE.CylinderGeometry(0.14, 0.18, 2.2, 10), 0x604c4b, [x, 1.1, z]);
    addMesh(scene, new THREE.SphereGeometry(0.25, 12, 10), 0xffd078, [x, 2.28, z], null, {
      emissive: 0xff9d42,
      emissiveIntensity: 0.8
    });
  }
  addMesh(scene, new THREE.TorusGeometry(1.22, 0.055, 8, 32), 0xf4d181, [0, 1.35, -0.15], [1, 1, 1], {
    emissive: 0xe6a348,
    emissiveIntensity: 0.55
  });
  scene.userData.focus = new THREE.Vector3(0, 1, 0);
}

function buildSecretWord(scene) {
  addFloor(scene, 0x8eb9db, 10);
  addMesh(scene, new THREE.CylinderGeometry(3.6, 3.9, 0.28, 48), 0x324764, [0, 0, 0]);
  addMesh(scene, new THREE.CylinderGeometry(2.6, 2.8, 0.2, 48), 0xe7bd66, [0, 0.2, 0]);
  const arch = new THREE.Group();
  scene.add(arch);
  addMesh(arch, new THREE.TorusGeometry(2.1, 0.16, 10, 36, Math.PI), 0xe4f6ff, [0, 2.05, -1.6]);
  addBox(arch, 0xc64554, [-2.04, 1, -1.6], [0.3, 2.1, 0.34]);
  addBox(arch, 0xc64554, [2.04, 1, -1.6], [0.3, 2.1, 0.34]);
  addMesh(scene, new THREE.BoxGeometry(0.95, 0.8, 0.76), 0xc33c51, [0, 0.78, -1.5]);
  addBox(scene, COLORS.gold, [0, 0.78, -1.5], [0.15, 0.85, 0.8]);
  addBox(scene, COLORS.gold, [0, 0.78, -1.5], [1, 0.15, 0.8]);
  addMesh(scene, new THREE.TorusGeometry(3.8, 0.05, 8, 48), 0xffffff, [0, 0.11, 0], null, {
    emissive: 0x98d9ff,
    emissiveIntensity: 0.4
  });
  const timer = addMesh(scene, new THREE.TorusGeometry(3, 0.09, 8, 64, Math.PI * 1.96), 0x78bfff, [0, 0.24, 0], null, {
    emissive: 0x69b9ff,
    emissiveIntensity: 0.8
  });
  timer.rotation.x = -Math.PI / 2;
  timer.rotation.z = -Math.PI / 2;
  scene.userData.timerRing = timer;
  for (let index = 0; index < 6; index++) {
    const angle = index / 6 * Math.PI * 2;
    addGift(scene, Math.cos(angle) * 5.2, Math.sin(angle) * 5.2, [0x345f9a, 0xa43d52, 0x48a876][index % 3], 0.46);
  }
  scene.userData.focus = new THREE.Vector3(0, 1.15, 0);
}

function buildDuel(scene) {
  addFloor(scene, 0x92c9e8, 10);
  addMesh(scene, new THREE.CylinderGeometry(6.6, 6.8, 0.28, 48), 0xe8f7ff, [0, -0.05, 0]);
  addMesh(scene, new THREE.TorusGeometry(6.4, 0.13, 10, 48), 0x74a9d0, [0, 0.13, 0], null, {
    emissive: 0x60baff,
    emissiveIntensity: 0.4
  });
  for (let index = 0; index < 12; index++) {
    const angle = index / 12 * Math.PI * 2;
    const x = Math.cos(angle) * 6.4;
    const z = Math.sin(angle) * 6.4;
    addMesh(scene, new THREE.CylinderGeometry(0.075, 0.11, 1.6, 8), index % 2 ? 0xc9384c : 0x4c79b6, [x, 0.9, z]);
    addMesh(scene, new THREE.SphereGeometry(0.12, 10, 8), 0xffe283, [x, 1.75, z], null, {
      emissive: 0xffb345,
      emissiveIntensity: 0.7
    });
  }
  [-1, 1].forEach(side => {
    addPine(scene, side * 8, -3.8, 0.9);
    addPine(scene, side * 8.3, 0, 1.15);
    addSnowman(scene, side * 7.9, 3.4, 0.7);
  });
  scene.userData.focus = new THREE.Vector3(0, 1.1, 0);
}

function addAmbient(scene) {
  const hemi = new THREE.HemisphereLight(0xd9efff, 0x31445b, 1.4);
  scene.add(hemi);
  scene.userData.hemiLight = hemi;
  const key = new THREE.DirectionalLight(0xfff2d8, 2.2);
  key.position.set(-5, 9, 7);
  key.castShadow = true;
  key.shadow.mapSize.set(512, 512);
  scene.add(key);
  scene.userData.keyLight = key;
  const fill = new THREE.PointLight(0x87ceff, 1.5, 18);
  fill.position.set(4, 4, -3);
  scene.add(fill);
  scene.userData.fillLight = fill;
  const points = [];
  for (let index = 0; index < 150; index++) {
    points.push((Math.random() - 0.5) * 22, Math.random() * 8 + 1, (Math.random() - 0.5) * 22);
  }
  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
  const snow = new THREE.Points(geometry, new THREE.PointsMaterial({
    color: 0xffffff,
    size: 0.075,
    transparent: true,
    opacity: 0.8,
    depthWrite: false
  }));
  snow.userData.isSnow = true;
  scene.add(snow);
}

function disposeObject(object) {
  object.traverse(node => {
    if (node.geometry) node.geometry.dispose();
    if (node.material) {
      const materials = Array.isArray(node.material) ? node.material : [node.material];
      materials.forEach(item => {
        item.map?.dispose();
        item.dispose();
      });
    }
  });
}

export function mountFriendGameScene(container, initialState) {
  let activeContainer = container;
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "low-power" });
  const pixelRatioLimit = window.matchMedia?.("(pointer: coarse)").matches ? 1.25 : 1.75;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioLimit));
  renderer.outputEncoding = THREE.sRGBEncoding;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.domElement.setAttribute("aria-hidden", "true");
  renderer.domElement.style.cssText = "display:block;width:100%;height:100%;";

  const scene = new THREE.Scene();
  const color = initialState.gameType === "imposteur" ? 0x172338 : 0x8cc2e2;
  scene.background = new THREE.Color(color);
  scene.fog = new THREE.Fog(color, 15, 34);
  addAmbient(scene);
  if (initialState.gameType === "enquete") buildNorthPole(scene);
  else if (initialState.gameType === "imposteur") buildImposteur(scene);
  else if (initialState.gameType === "mot_secret") buildSecretWord(scene);
  else buildDuel(scene);

  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 80);
  camera.position.set(0, 8.8, 14.8);
  camera.lookAt(scene.userData.focus || new THREE.Vector3(0, 1, 0));
  const group = new THREE.Group();
  scene.add(group);
  const evidenceGroup = new THREE.Group();
  scene.add(evidenceGroup);
  let state = initialState;
  let actors = new Map();
  let evidenceSignature = "";
  let resizeObserver = null;
  let animationId = 0;
  let destroyed = false;
  let lastFrame = 0;
  let actorKeys = "";

  function actorLayout(members) {
    if (state.gameType === "duel") return members.slice(0, 2).map((member, index) => ({
      member,
      x: 0,
      z: 0,
      angle: index === 0 ? Math.PI / 2 : -Math.PI / 2
    }));
    return members.map((member, index) => {
      const angle = Math.PI * 2 * index / Math.max(1, members.length) - Math.PI / 2;
      const radius = state.gameType === "enquete" ? 5.15 : state.gameType === "imposteur" ? 5.15 : 5.4;
      return {
        member,
        x: Math.cos(angle) * radius,
        z: Math.sin(angle) * radius,
        angle: angle + Math.PI / 2
      };
    });
  }

  function syncActors() {
    const members = state.members || [];
    const characterById = new Map();
    if (state.gameType === "duel") {
      characterById.set(state.fighter1?.playerId, state.fighter1Character || "santa");
      characterById.set(state.fighter2?.playerId, state.fighter2Character || "elf");
    }
    const keys = members.map(member => `${member.id}:${characterById.get(member.id) || ""}`).join("|");
    if (keys !== actorKeys) {
      actors.forEach(actor => {
        group.remove(actor.root);
        disposeObject(actor.root);
      });
      actors = new Map();
      actorKeys = keys;
      members.forEach(member => {
        actors.set(member.id, createActor(member, state.gameType, characterById.get(member.id)));
      });
      actors.forEach(actor => group.add(actor.root));
    }

    const roles = new Map();
    (state.revealedRoles || []).forEach(card => roles.set(card.playerId, card.role));
    const layouts = actorLayout(members);
    layouts.forEach(({ member, x, z, angle }, index) => {
      const actor = actors.get(member.id);
      if (!actor) return;
      actor.root.position.set(x, 0, z);
      actor.root.rotation.y = angle;
      actor.root.visible = true;
      actor.halo.material.color.set(member.alive === false ? 0x8192a3 : COLORS.gold);
      actor.halo.material.emissive.set(member.alive === false ? 0x202c3a : COLORS.gold);
      actor.halo.material.opacity = member.alive === false ? 0.35 : 0.9;
      actor.halo.material.transparent = member.alive === false;
      if (state.gameType === "mot_secret" && member.id === state.clueGiverId) {
        actor.halo.material.color.set(COLORS.gold);
        actor.halo.material.emissive.set(COLORS.gold);
        actor.halo.scale.set(1.35, 0.8, 1.35);
      } else {
        actor.halo.scale.set(1, 0.8, 1);
      }
      const submittedGuess = state.gameType === "mot_secret" &&
        (state.guesses || []).some(guess => guess.userId === member.id);
      if (state.gameType === "mot_secret" && state.phase === "found" && member.id === state.winnerId) {
        actor.halo.material.color.set(0x62e294);
        actor.halo.material.emissive.set(0x62e294);
      } else if (submittedGuess) {
        actor.halo.material.color.set(0x7dbaff);
        actor.halo.material.emissive.set(0x7dbaff);
      }
      actor.clueMark.visible = state.gameType === "mot_secret" && member.id === state.clueGiverId;
      actor.group.traverse(node => {
        if (node.isMesh && node !== actor.halo && node !== actor.revealedMark && node !== actor.roleMark) {
          node.material.transparent = member.alive === false;
          node.material.opacity = member.alive === false ? 0.48 : 1;
        }
      });
      const revealedRole = state.gameType === "enquete"
        ? roles.get(member.id) || (member.id === state.eliminatedId ? state.eliminatedRole : "")
        : state.gameType === "imposteur"
          ? roles.get(member.id)
          : "";
      actor.revealedMark.visible = Boolean(revealedRole);
      if (revealedRole) {
        actor.revealedMark.material.color.set(ROLE_COLORS[revealedRole] || COLORS.gold);
        actor.revealedMark.material.emissive.set(ROLE_COLORS[revealedRole] || COLORS.gold);
      }
      actor.roleMark.visible = state.gameType === "enquete" && member.id === state.ownPlayerId && Boolean(state.ownRole);
      if (actor.roleMark.visible) {
        const roleColor = ROLE_COLORS[state.ownRole] || COLORS.purple;
        actor.roleMark.material.color.set(roleColor);
        actor.roleMark.material.emissive.set(roleColor);
      }
      if (state.gameType === "duel") updateFighter(actor, member.id, index);
      else {
        actor.group.rotation.z = 0;
        actor.arms.rotation.x = 0;
        actor.arms.rotation.z = 0;
      }
    });
    if (state.gameType === "duel") {
      actors.forEach((actor, id) => {
        if (!layouts.some(item => item.member.id === id)) actor.root.visible = false;
      });
    }
  }

  function updateFighter(actor, id) {
    const isFirst = state.fighter1?.playerId === id;
    const fighter = isFirst ? state.fighter1 : state.fighter2;
    if (!fighter) return;
    const fighterX = clamp(Number(fighter.x) || (isFirst ? 30 : 70), 25, 75);
    actor.root.position.x = (fighterX - 50) * 0.105;
    actor.root.position.z = 0.25;
    actor.root.rotation.y = isFirst ? Math.PI / 2 : -Math.PI / 2;
    actor.healthHud.rotation.y = -actor.root.rotation.y;
    const action = fighter.action || "idle";
    const actionAt = isFirst ? state.fighter1ActionAt : state.fighter2ActionAt;
    const actionKey = `${action}:${actionAt}`;
    if (actionKey !== actor.lastAction) {
      actor.lastAction = actionKey;
      actor.group.rotation.z = action === "move"
        ? (isFirst ? -0.1 : 0.1)
        : action === "hit" ? (isFirst ? 0.16 : -0.16) : 0;
      actor.actionPose = {
        x: action === "block" ? -0.65 : action === "punch" ? -1.25 : action === "kick" ? -0.35 : action === "hit" ? -0.45 : 0,
        z: action === "punch" ? (isFirst ? -0.6 : 0.6) : action === "hit" ? (isFirst ? 0.28 : -0.28) : 0
      };
      actor.actionStartedAt = performance.now();
    }
    const health = clamp(Number(fighter.health) || 0, 0, 100);
    actor.healthFill.scale.x = Math.max(0.001, health / 100);
    actor.healthFill.position.x = -0.79 * (1 - health / 100);
    const healthColor = health > 50 ? 0x55df83 : health > 20 ? 0xf0bc54 : 0xf05a55;
    actor.healthFill.material.color.set(healthColor);
    actor.healthFill.material.emissive.set(healthColor);
  }

  function signalDetails() {
    if (state.gameType === "enquete") {
      return state.phase === "day"
        ? { count: state.voteCount || 0, color: 0xf1a44d }
        : { count: state.actionCount || 0, color: 0x65d8e8 };
    }
    if (state.gameType === "imposteur") {
      if (state.phase === "reveal") return { count: state.voteCount || 0, color: 0xd95360, word: state.reveal?.word || "" };
      return state.phase === "vote"
        ? { count: state.voteCount || 0, color: 0xdb5662 }
        : { count: state.clueCount || 0, color: 0xf3cb72 };
    }
    return {
      count: (state.guesses || []).length,
      color: state.phase === "found" ? 0x62e294 : 0x7dbaff
    };
  }

  function updateEvidence() {
    if (state.gameType === "duel") return;
    const details = signalDetails();
    const count = clamp(details.count || 0, 0, 8);
    const signature = `${state.gameType}:${state.phase}:${count}:${details.word || ""}:${state.winnerId || ""}`;
    if (signature === evidenceSignature) return;
    evidenceSignature = signature;
    while (evidenceGroup.children.length) {
      const child = evidenceGroup.children[evidenceGroup.children.length - 1];
      evidenceGroup.remove(child);
      disposeObject(child);
    }
    const tokenRadius = state.gameType === "enquete" ? 0.21 : 0.17;
    for (let index = 0; index < count; index++) {
      const angle = index / Math.max(1, count) * Math.PI * 2;
      const radius = state.gameType === "enquete" ? 1.15 : state.gameType === "imposteur" ? 0.85 : 1.1;
      const token = addMesh(
        evidenceGroup,
        new THREE.OctahedronGeometry(tokenRadius, 0),
        details.color,
        [Math.cos(angle) * radius, 0.68 + (index % 2) * 0.11, Math.sin(angle) * radius],
        null,
        { emissive: details.color, emissiveIntensity: 0.72, metalness: 0.15 }
      );
      token.userData.spin = index * 0.2;
    }
    if (details.word && state.gameType === "imposteur" && state.phase === "reveal") {
      const plaque = new THREE.Group();
      plaque.position.set(0, 1.7, 0.25);
      evidenceGroup.add(plaque);
      addBox(plaque, 0x273b50, [0, 0, 0], [3.4, 0.85, 0.12], { metalness: 0.25 });
      addLabel(plaque, details.word, "#ffe49a").position.z = 0.12;
    }
    if (state.gameType === "mot_secret" && state.phase === "found") {
      const prize = addMesh(evidenceGroup, new THREE.IcosahedronGeometry(0.52, 1), 0x75edab, [0, 1.1, 0.55], null, {
        emissive: 0x30c979,
        emissiveIntensity: 0.9,
        metalness: 0.3
      });
      prize.userData.float = true;
      if (state.winnerName) addLabel(evidenceGroup, state.winnerName, "#b8ffd5").position.set(0, 2.5, 0);
    }
  }

  function updateProps() {
    const now = performance.now();
    const reduceMotion = Boolean(window.gameSound?.isReducedMotion?.());
    const clock = scene.userData.clock;
    if (clock && !reduceMotion) clock.rotation.y = now * 0.00035;
    const snow = scene.children.find(child => child.userData.isSnow);
    if (snow && !reduceMotion) snow.position.y = Math.sin(now * 0.00045) * 0.16;
    const isNight = state.gameType === "enquete" && state.phase === "night";
    scene.background.set(isNight ? 0x0b1930 : state.gameType === "imposteur" ? 0x172338 : 0x8cc2e2);
    scene.fog.color.copy(scene.background);
    scene.userData.hemiLight.intensity = isNight ? 0.75 : 1.4;
    scene.userData.keyLight.intensity = isNight ? 0.9 : 2.2;
    scene.userData.fillLight.intensity = isNight ? 0.45 : 1.5;
    const clues = state.gameType === "imposteur" ? state.clueCount || 0 : 0;
    const guesses = state.gameType === "mot_secret" ? (state.guesses || []).length : 0;
    const actionCount = state.gameType === "enquete" ? state.actionCount || 0 : 0;
    const voteCount = state.gameType === "imposteur"
      ? state.voteCount || 0
      : state.gameType === "enquete"
        ? state.voteCount || 0
        : 0;
    const phaseSignal = (clues + guesses + actionCount + voteCount) % 8;
    scene.userData.focus.y = reduceMotion ? 1 : 1 + phaseSignal * 0.008;
    evidenceGroup.children.forEach(child => {
      if (!reduceMotion && child.userData.spin) child.rotation.y += 0.01;
      if (!reduceMotion && child.userData.float) child.position.y = 1.1 + Math.sin(now * 0.002) * 0.12;
    });
    if (state.gameType === "duel") {
      actors.forEach(actor => {
        if (!actor.actionPose) return;
        const progress = clamp((now - actor.actionStartedAt) / 360, 0, 1);
        actor.arms.rotation.x = actor.actionPose.x * (1 - progress);
        actor.arms.rotation.z = actor.actionPose.z * (1 - progress);
      });
    }
    if (state.gameType === "mot_secret" && state.deadlineAt) {
      const secondsLeft = Math.max(0, (state.deadlineAt - Date.now()) / 1000);
      const timerRing = scene.userData.timerRing;
      if (timerRing) {
        timerRing.rotation.z = -Math.PI / 2 + (secondsLeft / 60) * Math.PI * 2;
        const timerColor = secondsLeft < 10 ? 0xf05a55 : secondsLeft < 25 ? 0xf0bc54 : 0x78bfff;
        timerRing.material.color.set(timerColor);
        timerRing.material.emissive.set(timerColor);
      }
      scene.rotation.y = reduceMotion ? 0 : Math.sin(now * 0.00015) * 0.025 + (60 - secondsLeft) * 0.0005;
    } else {
      scene.rotation.y = reduceMotion ? 0 : Math.sin(now * 0.00012) * 0.025;
    }
  }

  function resize() {
    if (destroyed) return;
    const width = Math.max(1, activeContainer.clientWidth);
    const height = Math.max(1, activeContainer.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    const duel = state.gameType === "duel";
    camera.fov = duel ? 40 : 42;
    camera.updateProjectionMatrix();
    camera.position.set(0, duel ? 5.5 : 8.8, duel ? 12.5 : 14.8);
    camera.lookAt(duel ? new THREE.Vector3(0, 1.25, 0) : scene.userData.focus || new THREE.Vector3(0, 1, 0));
  }

  function animate(now) {
    if (destroyed) return;
    animationId = requestAnimationFrame(animate);
    if (document.hidden) return;
    if (now - lastFrame < 30) return;
    lastFrame = now;
    updateProps();
    renderer.render(scene, camera);
  }

  function attach(target) {
    if (!target) return;
    if (activeContainer !== target) {
      activeContainer = target;
      resizeObserver?.disconnect();
      resizeObserver?.observe(activeContainer);
    }
    if (renderer.domElement.parentElement !== target) target.appendChild(renderer.domElement);
    resize();
  }

  state.ownPlayerId = initialState.ownPlayerId;
  syncActors();
  updateEvidence();
  attach(container);
  if (typeof ResizeObserver !== "undefined") {
    resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(activeContainer);
  } else {
    window.addEventListener("resize", resize);
  }
  animate(0);

  return {
    update(nextState, target) {
      if (destroyed) return;
      state = nextState;
      syncActors();
      updateEvidence();
      attach(target);
    },
    destroy() {
      if (destroyed) return;
      destroyed = true;
      cancelAnimationFrame(animationId);
      resizeObserver?.disconnect();
      if (!resizeObserver) window.removeEventListener("resize", resize);
      renderer.dispose();
      disposeObject(scene);
      renderer.domElement.remove();
      actors.clear();
    }
  };
}
