import * as THREE from "https://unpkg.com/three@0.150.1/build/three.module.js";

const COLORS = {
  snow: 0xf3fbff,
  ice: 0x9edcf5,
  gold: 0xffcf48,
  red: 0xc52c3b,
  green: 0x18704b,
  wood: 0x71442d
};

function material(color, extra = {}) {
  return new THREE.MeshStandardMaterial({ color, roughness: 0.72, ...extra });
}

function mesh(geometry, color, extra = {}) {
  return new THREE.Mesh(geometry, material(color, extra));
}

function box(parent, size, color, position, extra = {}) {
  const item = mesh(new THREE.BoxGeometry(...size), color, extra);
  item.position.set(...position);
  parent.add(item);
  return item;
}

function sphere(parent, radius, color, position, scale = [1, 1, 1]) {
  const item = mesh(new THREE.SphereGeometry(radius, 16, 12), color);
  item.position.set(...position);
  item.scale.set(...scale);
  parent.add(item);
  return item;
}

function cylinder(parent, top, bottom, height, color, position, radial = 12) {
  const item = mesh(new THREE.CylinderGeometry(top, bottom, height, radial), color);
  item.position.set(...position);
  parent.add(item);
  return item;
}

function addLights(scene) {
  scene.add(new THREE.HemisphereLight(0xe4f7ff, 0x57736a, 2.0));
  const sun = new THREE.DirectionalLight(0xfff2d5, 2.1);
  sun.position.set(-5, 10, 7);
  scene.add(sun);
  const fill = new THREE.DirectionalLight(0x9bdcff, 0.8);
  fill.position.set(6, 5, -8);
  scene.add(fill);
}

function makeGift(parent, size = 0.72, color = COLORS.red) {
  const group = new THREE.Group();
  parent.add(group);
  box(group, [size, size * 0.75, size * 0.72], color, [0, size * 0.38, 0]);
  box(group, [size * 0.16, size * 0.78, size * 0.74], COLORS.gold, [0, size * 0.39, 0.01]);
  box(group, [size * 1.02, size * 0.13, size * 0.76], COLORS.gold, [0, size * 0.45, 0]);
  const loopA = sphere(group, size * 0.17, COLORS.gold, [-size * 0.14, size * 0.87, 0], [1.25, 0.5, 0.55]);
  const loopB = sphere(group, size * 0.17, COLORS.gold, [size * 0.14, size * 0.87, 0], [1.25, 0.5, 0.55]);
  loopA.rotation.z = -0.5;
  loopB.rotation.z = 0.5;
  return group;
}

function makeTree(parent, size = 1) {
  const group = new THREE.Group();
  parent.add(group);
  cylinder(group, size * 0.09, size * 0.13, size * 0.45, COLORS.wood, [0, size * 0.22, 0]);
  for (let tier = 0; tier < 3; tier++) {
    const height = size * (0.72 - tier * 0.09);
    const cone = mesh(new THREE.ConeGeometry(size * (0.48 - tier * 0.08), height, 7), tier === 1 ? 0x217c51 : COLORS.green);
    cone.position.y = size * (0.72 + tier * 0.42);
    group.add(cone);
    sphere(group, size * 0.065, [0xe44248, 0xffcf48, 0x63c7e9][tier], [size * (tier % 2 ? 0.18 : -0.19), cone.position.y - size * 0.1, size * 0.27]);
  }
  sphere(group, size * 0.12, COLORS.gold, [0, size * 1.92, 0]);
  return group;
}

function makeSnowman(parent, size = 0.65) {
  const group = new THREE.Group();
  parent.add(group);
  sphere(group, size * 0.48, 0xf7fdff, [0, size * 0.48, 0]);
  sphere(group, size * 0.34, 0xffffff, [0, size * 1.1, 0]);
  cylinder(group, size * 0.26, size * 0.26, size * 0.1, COLORS.red, [0, size * 0.83, 0]);
  cylinder(group, size * 0.21, size * 0.16, size * 0.38, 0x26394b, [0, size * 1.42, 0]);
  box(group, [size * 0.62, size * 0.09, size * 0.58], 0x26394b, [0, size * 1.61, 0]);
  sphere(group, size * 0.045, 0x172b3b, [-size * 0.13, size * 1.15, size * 0.29]);
  sphere(group, size * 0.045, 0x172b3b, [size * 0.13, size * 1.15, size * 0.29]);
  const nose = mesh(new THREE.ConeGeometry(size * 0.07, size * 0.34, 6), 0xff853d);
  nose.rotation.x = Math.PI / 2;
  nose.rotation.z = -Math.PI / 2;
  nose.position.set(0, size * 1.06, size * 0.38);
  group.add(nose);
  return group;
}

function makeElf(parent, size = 0.8, feminine = false) {
  const group = new THREE.Group();
  parent.add(group);
  cylinder(group, size * 0.21, size * 0.28, size * 0.53, feminine ? 0x8c2775 : COLORS.green, [0, size * 0.43, 0]);
  sphere(group, size * 0.24, 0xf1c8a4, [0, size * 0.89, 0.01]);
  cylinder(group, size * 0.025, size * 0.025, size * 0.22, COLORS.gold, [0, size * 0.12, 0]);
  const hat = mesh(new THREE.ConeGeometry(size * 0.25, size * 0.63, 8), feminine ? 0xb83f9c : COLORS.red);
  hat.position.y = size * 1.31;
  hat.rotation.z = -0.14;
  group.add(hat);
  sphere(group, size * 0.09, COLORS.snow, [0, size * 1.62, -size * 0.03]);
  sphere(group, size * 0.055, 0x202935, [-size * 0.08, size * 0.91, size * 0.2]);
  sphere(group, size * 0.055, 0x202935, [size * 0.08, size * 0.91, size * 0.2]);
  const earL = mesh(new THREE.ConeGeometry(size * 0.12, size * 0.32, 5), 0xf1c8a4);
  earL.rotation.z = Math.PI / 2;
  earL.position.set(-size * 0.29, size * 0.95, 0);
  const earR = earL.clone();
  earR.rotation.z = -Math.PI / 2;
  earR.position.x = size * 0.29;
  group.add(earL, earR);
  return group;
}

function makeBell(parent) {
  const group = new THREE.Group();
  parent.add(group);
  const body = mesh(new THREE.SphereGeometry(0.42, 16, 12, 0, Math.PI * 2, 0.25, Math.PI * 0.72), 0xf4b51f, { metalness: 0.5 });
  body.scale.y = 0.9;
  body.position.y = 0.35;
  group.add(body);
  cylinder(group, 0.1, 0.1, 0.1, COLORS.gold, [0, 0.73, 0], 10);
  sphere(group, 0.13, 0xd8950a, [0, 0.05, 0]);
  return group;
}

function makeReindeer(parent) {
  const group = new THREE.Group();
  parent.add(group);
  sphere(group, 0.3, 0x9a6037, [0, 0.5, 0], [1.3, 0.8, 0.7]);
  sphere(group, 0.22, 0xa86a3c, [0.05, 0.93, 0.05]);
  sphere(group, 0.08, 0xc52632, [0.11, 0.9, 0.25]);
  for (const x of [-0.24, 0.24]) {
    cylinder(group, 0.045, 0.06, 0.4, 0x68442d, [x, 0.17, 0]);
    const antler = new THREE.Group();
    group.add(antler);
    cylinder(antler, 0.035, 0.04, 0.38, COLORS.wood, [x * 0.35, 1.2, 0], 7);
    cylinder(antler, 0.025, 0.03, 0.27, COLORS.wood, [x * 0.35 + (x < 0 ? -0.1 : 0.1), 1.35, 0], 7).rotation.z = x < 0 ? -0.55 : 0.55;
  }
  return group;
}

function makeObject(parent, id) {
  if (id === "elf") return makeElf(parent);
  if (id === "elf-woman") return makeElf(parent, 0.8, true);
  if (id === "gift") return makeGift(parent, 0.72, COLORS.red);
  if (id === "bell") return makeBell(parent);
  if (id === "snowman") return makeSnowman(parent);
  if (id === "reindeer") return makeReindeer(parent);
  if (id === "tree") return makeTree(parent, 0.84);
  if (id === "stocking") {
    const group = new THREE.Group();
    parent.add(group);
    sphere(group, 0.29, COLORS.red, [0, 0.42, 0], [0.65, 1.05, 0.5]);
    sphere(group, 0.24, COLORS.red, [0.15, 0.17, 0], [1.1, 0.6, 0.5]);
    box(group, [0.35, 0.13, 0.35], COLORS.snow, [0, 0.73, 0]);
    return group;
  }
  if (id === "candy") {
    const group = new THREE.Group();
    parent.add(group);
    const stick = cylinder(group, 0.16, 0.16, 0.85, 0xf9fbff, [0, 0.45, 0], 10);
    stick.rotation.z = 0.55;
    for (let index = 0; index < 4; index++) {
      const stripe = cylinder(group, 0.17, 0.17, 0.11, COLORS.red, [0, 0.12 + index * 0.2, 0], 10);
      stripe.rotation.z = 0.55;
    }
    return group;
  }
  return makeGift(parent);
}

function addEvergreen(scene, x, z, scale = 1) {
  const tree = makeTree(scene, scale);
  tree.position.set(x, 0, z);
  return tree;
}

function createScene(kind) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(kind === "delivery" ? 0xb5e7f8 : 0x9fd9f5);
  scene.fog = new THREE.Fog(0xc9efff, 18, 55);
  addLights(scene);
  let camera;
  if (kind === "slalom") {
    camera = new THREE.PerspectiveCamera(54, 1, 0.1, 100);
    camera.position.set(0, 7.3, 12.5);
    camera.lookAt(0, 0.2, -11);
  } else if (kind === "hidden") {
    camera = new THREE.PerspectiveCamera(43, 1, 0.1, 100);
    camera.position.set(0, 12, 13);
    camera.lookAt(0, 0, 0);
  } else if (kind === "memory") {
    camera = new THREE.PerspectiveCamera(44, 1, 0.1, 100);
    camera.position.set(0, 8.5, 12);
    camera.lookAt(0, 0.35, 0);
  } else {
    camera = new THREE.PerspectiveCamera(48, 1, 0.1, 100);
    camera.position.set(0, 8.3, 12);
    camera.lookAt(0, 0.2, 0);
  }
  return { scene, camera };
}

function addSnowTerrain(scene, width, depth, z = 0) {
  const ground = mesh(new THREE.PlaneGeometry(width, depth), 0xe9f8ff);
  ground.rotation.x = -Math.PI / 2;
  ground.position.set(0, -0.12, z);
  scene.add(ground);
  return ground;
}

function decorateSlalom(scene) {
  addSnowTerrain(scene, 48, 90, -15);
  const track = mesh(new THREE.PlaneGeometry(10.2, 58), 0xb6e5f7, { roughness: 0.9 });
  track.rotation.x = -Math.PI / 2;
  track.position.set(0, 0.015, -15);
  scene.add(track);
  const leftEdge = box(scene, [0.1, 0.07, 58], 0xffffff, [-5.05, 0.06, -15]);
  const rightEdge = leftEdge.clone();
  rightEdge.position.x = 5.05;
  scene.add(rightEdge);
  for (const laneX of [-1.68, 1.68]) {
    const divider = box(scene, [0.035, 0.025, 58], 0xffffff, [laneX, 0.04, -15]);
    divider.material.transparent = true;
    divider.material.opacity = 0.5;
    scene.add(divider);
  }
  const trackMarkers = [];
  for (let i = 0; i < 24; i++) {
    const z = 10 - i * 2.1;
    for (const side of [-1, 1]) addEvergreen(scene, side * (6.2 + (i % 3) * 0.65), z, 0.8 + (i % 4) * 0.14);
    if (i % 3 === 0) {
      const marker = box(scene, [0.08, 0.15, 0.42], 0xffffff, [0, 0.13, z]);
      marker.material.transparent = true;
      marker.material.opacity = 0.4;
      marker.userData.trackMarker = true;
      trackMarkers.push(marker);
    }
  }
  const player = new THREE.Group();
  scene.add(player);
  const sled = box(player, [1.3, 0.28, 1.35], COLORS.red, [0, 0.35, 0.1]);
  box(player, [0.95, 0.09, 1.05], 0xe34b50, [0, 0.52, -0.02]);
  const elf = makeElf(player, 0.92);
  elf.position.set(0, 0.58, 0.05);
  elf.rotation.x = -0.18;
  for (const side of [-1, 1]) {
    const rail = mesh(new THREE.TorusGeometry(0.63, 0.045, 8, 20, Math.PI), COLORS.gold);
    rail.rotation.set(Math.PI / 2, 0, side > 0 ? Math.PI : 0);
    rail.position.set(side * 0.5, 0.13, 0.28);
    player.add(rail);
  }
  player.position.set(0, 0.06, 3.2);
  player.userData.sled = sled;
  return { player, trackMarkers };
}

function decorateMemory(scene) {
  addSnowTerrain(scene, 28, 25);
  for (const x of [-5, 5]) {
    addEvergreen(scene, x, -3, 1.25);
    addEvergreen(scene, x, 3, 0.95);
  }
  const colors = [0xc92e42, 0xf3b91b, 0x2698d0, 0x249654];
  const contents = ["gift", "bell", "snowflake", "tree"];
  const pads = [];
  for (let i = 0; i < 4; i++) {
    const x = (i % 2) * 4.2 - 2.1;
    const z = Math.floor(i / 2) * 3.45 - 1.45;
    const platform = new THREE.Group();
    platform.position.set(x, 0, z);
    platform.userData.action = { type: "pad", index: i };
    scene.add(platform);
    const rim = mesh(new THREE.BoxGeometry(3.55, 0.42, 2.85), 0xd4f5ff, { metalness: 0.16 });
    rim.position.y = 0.22;
    platform.add(rim);
    const plate = mesh(new THREE.BoxGeometry(3.33, 0.26, 2.63), colors[i], { emissive: colors[i], emissiveIntensity: 0.08 });
    plate.position.y = 0.52;
    plate.userData.action = { type: "pad", index: i };
    platform.add(plate);
    const item = contents[i] === "snowflake" ? (() => {
      const group = new THREE.Group();
      for (let arm = 0; arm < 3; arm++) {
        const bar = box(group, [0.1, 0.12, 1.28], 0xffffff, [0, 0.95, 0]);
        bar.rotation.y = arm * Math.PI / 3;
      }
      sphere(group, 0.22, 0xffffff, [0, 0.95, 0]);
      return group;
    })() : makeObject(platform, contents[i]);
    if (contents[i] === "snowflake") platform.add(item);
    item.position.y += contents[i] === "snowflake" ? 0 : 0.45;
    if (contents[i] === "tree") item.scale.setScalar(0.65);
    else if (contents[i] !== "snowflake") item.scale.setScalar(0.68);
    item.traverse(child => {
      if (child.isMesh) child.userData.action = { type: "pad", index: i };
    });
    pads.push({ platform, plate, item });
  }
  return pads;
}

function decorateHidden(scene) {
  addSnowTerrain(scene, 22, 22);
  addEvergreen(scene, -8, -8, 2);
  addEvergreen(scene, 8, -8, 2);
  const tiles = [];
  for (let i = 0; i < 25; i++) {
    const x = (i % 5 - 2) * 2.08;
    const z = (Math.floor(i / 5) - 2) * 2.05;
    const group = new THREE.Group();
    group.position.set(x, 0, z);
    group.userData.action = { type: "tile", index: i };
    scene.add(group);
    const plate = mesh(new THREE.BoxGeometry(1.86, 0.17, 1.82), i % 2 ? 0x2d8464 : 0x256d54, { roughness: 0.85 });
    plate.position.y = 0.1;
    plate.userData.action = { type: "tile", index: i };
    group.add(plate);
    const rim = mesh(new THREE.BoxGeometry(1.95, 0.12, 1.91), COLORS.gold, { transparent: true, opacity: 0.55 });
    rim.position.y = 0.04;
    rim.userData.action = { type: "tile", index: i };
    group.add(rim);
    tiles.push({ group, plate, rim, object: null, id: "" });
  }
  return tiles;
}

function decorateDelivery(scene) {
  addSnowTerrain(scene, 34, 25);
  for (const x of [-10, 10]) {
    addEvergreen(scene, x, -4, 1.7);
    addEvergreen(scene, x, 4, 1.1);
  }
  const conveyor = new THREE.Group();
  scene.add(conveyor);
  box(conveyor, [14, 0.46, 5.2], 0x405e6b, [0, 0.28, 0]);
  box(conveyor, [13.5, 0.12, 4.65], 0x7394a0, [0, 0.57, 0]);
  for (let i = 0; i < 20; i++) {
    const roller = cylinder(conveyor, 0.12, 0.12, 4.75, i % 2 ? 0x90aeba : 0x506f7b, [-6.25 + i * 0.66, 0.68, 0], 12);
    roller.rotation.x = Math.PI / 2;
    roller.userData.roll = true;
    roller.userData.roller = true;
  }
  const zoneColors = [0x9c202a, 0x2488b6, 0x4e5056];
  const zones = ["north", "fragile", "reject"].map((id, i) => {
    const x = (i - 1) * 4.65;
    const group = new THREE.Group();
    group.position.set(x, 0, 4.2);
    group.userData.action = { type: "zone", zone: id };
    scene.add(group);
    const base = mesh(new THREE.CylinderGeometry(1.3, 1.45, 0.42, 12), zoneColors[i]);
    base.position.y = 0.3;
    base.userData.action = { type: "zone", zone: id };
    group.add(base);
    cylinder(group, 0.6, 0.82, 0.55, 0xf1d575, [0, 0.75, 0], 8).userData.action = { type: "zone", zone: id };
    const emblem = i === 0 ? makeElf(group, 0.48) : i === 1 ? makeSnowman(group, 0.4) : makeGift(group, 0.55, 0x55545c);
    emblem.position.y = 0.95;
    emblem.scale.setScalar(0.8);
    emblem.traverse(child => { if (child.isMesh) child.userData.action = { type: "zone", zone: id }; });
    return group;
  });
  const parcel = new THREE.Group();
  scene.add(parcel);
  parcel.visible = false;
  const boxBody = mesh(new THREE.BoxGeometry(1.35, 0.9, 1.1), COLORS.red);
  boxBody.position.y = 0.68;
  boxBody.userData.action = { type: "parcel" };
  parcel.add(boxBody);
  const band = box(parcel, [0.18, 0.94, 1.13], COLORS.gold, [0, 0.68, 0]);
  band.userData.action = { type: "parcel" };
  const lid = box(parcel, [1.45, 0.16, 1.2], 0xe74d54, [0, 1.18, 0]);
  lid.userData.action = { type: "parcel" };
  const labelCanvas = document.createElement("canvas");
  labelCanvas.width = 512;
  labelCanvas.height = 128;
  const labelContext = labelCanvas.getContext("2d");
  const labelTexture = new THREE.CanvasTexture(labelCanvas);
  labelTexture.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Mesh(
    new THREE.PlaneGeometry(1.16, 0.4),
    new THREE.MeshBasicMaterial({ map: labelTexture, side: THREE.DoubleSide })
  );
  label.position.set(0, 0.7, 0.565);
  label.userData.action = { type: "parcel" };
  parcel.add(label);
  parcel.userData.action = { type: "parcel" };
  return { conveyor, parcel, zones, labelCanvas, labelContext, labelTexture, labelKind: "" };
}

export function createSoloGame3D(kind, host, { onInteract = () => {} } = {}) {
  if (!host) throw new Error("Missing 3D scene host");
  const { scene, camera } = createScene(kind);
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
  } catch (error) {
    throw new Error(`WebGL indisponible : ${error.message}`);
  }
  const pixelRatioLimit = window.matchMedia?.("(pointer: coarse)").matches ? 1.25 : 1.7;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioLimit));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.1;
  renderer.domElement.className = "solo-3d-canvas";
  renderer.domElement.setAttribute("aria-hidden", "true");
  host.replaceChildren(renderer.domElement);
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let disposed = false;
  let frame = 0;
  let gameState = null;
  let slalomPlayer = null;
  let slalomTrackMarkers = [];
  let slalomObstacles = new Map();
  let memoryPads = [];
  let hiddenTiles = [];
  let deliveryParts = null;
  let selectedTile = -1;
  let flashUntil = new Map();
  const feedbackTimeouts = new Set();
  let pointerDown = null;
  const clock = new THREE.Clock();

  if (kind === "slalom") {
    const slalom = decorateSlalom(scene);
    slalomPlayer = slalom.player;
    slalomTrackMarkers = slalom.trackMarkers;
  }
  if (kind === "memory") memoryPads = decorateMemory(scene);
  if (kind === "hidden") hiddenTiles = decorateHidden(scene);
  if (kind === "delivery") deliveryParts = decorateDelivery(scene);

  function resize() {
    if (disposed || !host.isConnected) return;
    const width = Math.max(1, host.clientWidth);
    const height = Math.max(1, host.clientHeight);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function findAction(intersections) {
    for (const intersection of intersections) {
      let item = intersection.object;
      while (item && item !== scene) {
        if (item.userData.action) return item.userData.action;
        item = item.parent;
      }
    }
    return null;
  }

  function cast(event) {
    const rect = renderer.domElement.getBoundingClientRect();
    pointer.set(
      ((event.clientX - rect.left) / rect.width) * 2 - 1,
      -((event.clientY - rect.top) / rect.height) * 2 + 1
    );
    raycaster.setFromCamera(pointer, camera);
    return findAction(raycaster.intersectObjects(scene.children, true));
  }

  function pointerStart(event) {
    pointerDown = { x: event.clientX, y: event.clientY, action: cast(event) };
  }

  function pointerEnd(event) {
    if (!pointerDown) return;
    const start = pointerDown;
    pointerDown = null;
    if (Math.hypot(event.clientX - start.x, event.clientY - start.y) > 24) {
      if (kind === "slalom") onInteract({ type: "swipe", direction: event.clientX < start.x ? -1 : 1 });
      if (kind === "delivery" && start.action?.type === "parcel") {
        const target = cast(event);
        if (target?.type === "zone") onInteract({ type: "sort", zone: target.zone });
        else onInteract({ type: "select-parcel" });
      }
      return;
    }
    const action = cast(event) || start.action;
    if (action) onInteract(action);
  }

  function pointerCancel() {
    pointerDown = null;
  }

  renderer.domElement.addEventListener("pointerdown", pointerStart);
  renderer.domElement.addEventListener("pointerup", pointerEnd);
  renderer.domElement.addEventListener("pointercancel", pointerCancel);

  function syncSlalom(state, delta) {
    if (!slalomPlayer) return;
    const lane = state?.visualLane ?? 1;
    slalomPlayer.position.x += ((lane - 1) * 3.05 - slalomPlayer.position.x) * Math.min(delta * 9, 1);
    slalomPlayer.rotation.y = (slalomPlayer.position.x - (lane - 1) * 3.05) * 0.14;
    slalomPlayer.children[0].rotation.z = ((state?.lane ?? lane) - lane) * 0.12;
    const active = new Set(state?.obstacles || []);
    for (const [obstacle, group] of slalomObstacles) {
      if (!active.has(obstacle)) {
        scene.remove(group);
        disposeObject(group);
        slalomObstacles.delete(obstacle);
      }
    }
    for (const obstacle of active) {
      let group = slalomObstacles.get(obstacle);
      if (!group) {
        group = new THREE.Group();
        const object = obstacle.kind === "gift" ? makeGift(group, 1.05, COLORS.red) : makeSnowman(group, 0.88);
        object.position.y = 0.04;
        scene.add(group);
        slalomObstacles.set(obstacle, group);
      }
      group.position.set((obstacle.lane - 1) * 3.05, 0.04, -28 + obstacle.z * 31);
      const size = 0.48 + obstacle.z * 0.65;
      group.scale.setScalar(size);
    }
  }

  function syncHiddenTiles(items) {
    if (!Array.isArray(items) || items.length !== 25) return;
    selectedTile = -1;
    hiddenTiles.forEach((tile, index) => {
      tile.rim.material.color.set(COLORS.gold);
      tile.rim.material.opacity = 0.55;
      tile.group.position.y = 0;
      if (tile.object) {
        tile.group.remove(tile.object);
        disposeObject(tile.object);
      }
      tile.id = items[index].id;
      tile.object = makeObject(tile.group, tile.id);
      tile.object.position.y = 0.23;
      tile.object.scale.setScalar(tile.id === "tree" || tile.id === "reindeer" ? 0.52 : 0.58);
      tile.object.traverse(child => {
        if (child.isMesh) child.userData.action = { type: "tile", index };
      });
    });
  }

  function setHiddenSelection(index, correct) {
    selectedTile = index;
    const tile = hiddenTiles[index];
    if (!tile) return;
    tile.rim.material.color.set(correct ? 0x54f084 : 0xff4b54);
    tile.rim.material.opacity = 1;
    tile.group.position.y = 0.12;
    const timer = window.setTimeout(() => {
      feedbackTimeouts.delete(timer);
      if (disposed || selectedTile !== index) return;
      tile.rim.material.color.set(COLORS.gold);
      tile.rim.material.opacity = 0.55;
      tile.group.position.y = 0;
    }, 420);
    feedbackTimeouts.add(timer);
  }

  function setMemoryFlash(index, active) {
    const pad = memoryPads[index];
    if (!pad) return;
    if (active) {
      flashUntil.set(index, performance.now() + 260);
      pad.plate.material.emissiveIntensity = 1.2;
      pad.platform.scale.setScalar(1.07);
    } else {
      flashUntil.delete(index);
      pad.plate.material.emissiveIntensity = 0.08;
      pad.platform.scale.setScalar(1);
    }
  }

  function setParcel(data) {
    if (!deliveryParts) return;
    const { parcel } = deliveryParts;
    if (!data || !data.parcel) {
      parcel.visible = false;
      return;
    }
    parcel.visible = true;
    const beltWidth = Math.max(1, host.clientWidth);
    const normalized = THREE.MathUtils.clamp((data.x + 118) / (beltWidth + 118), 0, 1);
    parcel.position.set(-5.65 + normalized * 11.3, 0, 0.4);
    parcel.scale.setScalar(data.selected ? 1.16 : 1);
    const color = data.parcel.kind === "fragile" ? 0x258dbb : data.parcel.kind === "trap" ? 0x55545c : COLORS.red;
    parcel.children[0].material.color.set(color);
    if (deliveryParts.labelKind !== data.parcel.kind) {
      deliveryParts.labelKind = data.parcel.kind;
      const { labelCanvas, labelContext, labelTexture } = deliveryParts;
      labelContext.fillStyle = data.parcel.kind === "trap" ? "#383840" : data.parcel.kind === "fragile" ? "#176895" : "#9e182b";
      labelContext.fillRect(0, 0, labelCanvas.width, labelCanvas.height);
      labelContext.fillStyle = "#fff7db";
      labelContext.font = "bold 48px sans-serif";
      labelContext.textAlign = "center";
      labelContext.textBaseline = "middle";
      labelContext.fillText(data.parcel.label, labelCanvas.width / 2, labelCanvas.height / 2, labelCanvas.width - 20);
      labelTexture.needsUpdate = true;
    }
    const reduceMotion = Boolean(window.gameSound?.isReducedMotion?.());
    const phase = performance.now() / 1000;
    parcel.position.y = reduceMotion ? 0.05 : 0.05 + Math.sin(phase * 5) * 0.04;
  }

  function update(state = null) {
    gameState = state;
    if (kind === "slalom") syncSlalom(state, 1 / 60);
    if (kind === "hidden" && Array.isArray(state?.board)) syncHiddenTiles(state.board);
    if (kind === "delivery") setParcel(state);
  }

  function render(time) {
    if (disposed) return;
    frame = requestAnimationFrame(render);
    if (!host.isConnected) {
      dispose();
      return;
    }
    if (document.hidden) return;
    const delta = Math.min(clock.getDelta(), 0.05);
    const reduceMotion = Boolean(window.gameSound?.isReducedMotion?.());
    if (kind === "slalom") syncSlalom(gameState, delta);
    if (kind === "slalom") {
      slalomTrackMarkers.forEach(item => {
        item.position.z += delta * 14;
        if (item.position.z > 10) item.position.z = -40;
      });
      if (slalomPlayer) slalomPlayer.position.y = reduceMotion ? 0.06 : 0.06 + Math.sin(time / 180) * 0.025;
    }
    if (kind === "memory") {
      for (const [index, until] of flashUntil) {
        if (time > until) setMemoryFlash(index, false);
      }
      if (!reduceMotion) {
        memoryPads.forEach((pad, index) => {
          pad.item.rotation.y += delta * (index % 2 ? -0.16 : 0.16);
        });
      }
    }
    if (kind === "hidden") {
      if (!reduceMotion) {
        hiddenTiles.forEach((tile, index) => {
          tile.object.rotation.y += delta * (index % 2 ? -0.2 : 0.2);
        });
      }
    }
    if (kind === "delivery" && deliveryParts) {
      if (!reduceMotion) {
        deliveryParts.conveyor.children.forEach(child => {
          if (child.userData.roll) child.rotation.z += delta * 3;
        });
        deliveryParts.zones.forEach((zone, index) => { zone.rotation.y = Math.sin(time / 900 + index) * 0.06; });
      }
      if (gameState) setParcel(gameState);
    }
    renderer.render(scene, camera);
  }

  const observer = new ResizeObserver(resize);
  observer.observe(host);
  const onVisibilityChange = () => { if (!document.hidden) resize(); };
  document.addEventListener("visibilitychange", onVisibilityChange);
  resize();
  frame = requestAnimationFrame(render);

  function dispose() {
    if (disposed) return;
    disposed = true;
    for (const timer of feedbackTimeouts) window.clearTimeout(timer);
    feedbackTimeouts.clear();
    cancelAnimationFrame(frame);
    observer.disconnect();
    document.removeEventListener("visibilitychange", onVisibilityChange);
    renderer.domElement.removeEventListener("pointerdown", pointerStart);
    renderer.domElement.removeEventListener("pointerup", pointerEnd);
    renderer.domElement.removeEventListener("pointercancel", pointerCancel);
    renderer.dispose();
    scene.traverse(item => {
      if (item.geometry) item.geometry.dispose();
      if (item.material?.map) item.material.map.dispose();
      if (Array.isArray(item.material)) item.material.forEach(entry => entry.dispose());
      else if (item.material) item.material.dispose();
    });
    renderer.domElement.remove();
    host.replaceChildren();
  }

  return {
    update,
    flashPad(index, active = true) { setMemoryFlash(index, active); },
    setBoard(items) { syncHiddenTiles(items); },
    setTileResult(index, correct) { setHiddenSelection(index, correct); },
    setParcel,
    dispose
  };
}

function disposeObject(object) {
  object.traverse(item => {
    if (item.geometry) item.geometry.dispose();
    if (item.material?.map) item.material.map.dispose();
    if (Array.isArray(item.material)) item.material.forEach(entry => entry.dispose());
    else if (item.material) item.material.dispose();
  });
}
