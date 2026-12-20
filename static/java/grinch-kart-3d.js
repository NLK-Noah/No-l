const THREE_MODULE_URL = "https://unpkg.com/three@0.150.1/build/three.module.js";

const CHARACTER_COLORS = {
  grinch: 0x72c832,
  santa: 0xe33b3b,
  rudolph: 0xa85d36,
  snowman: 0xb9e8ff,
  elf: 0x4caf50,
  penguin: 0x8fc6ff
};

const TRACKS = {
  "north-pole": {
    sky: 0x9bd5f1,
    ground: 0xdff4fd,
    road: 0x7d8994,
    treeCount: 20,
    route: progress => {
      const angle = progress * Math.PI * 2;
      return { x: 14 * Math.cos(angle), z: 9 * Math.sin(angle) };
    }
  },
  "enchanted-forest": {
    sky: 0xa5c7d0,
    ground: 0xc9e0cf,
    road: 0x5c6872,
    treeCount: 34,
    route: progress => {
      return {
        x: 12.5 * Math.cos(angle) * (1 + 0.13 * Math.sin(2 * angle)),
        z: 10.5 * Math.sin(angle) * (1 + 0.08 * Math.cos(3 * angle))
      };
    }
  },
  "christmas-village": {
    sky: 0x879fc8,
    ground: 0xe7e2dd,
    road: 0x525b68,
    treeCount: 16,
    route: progress => {
      const angle = progress * Math.PI * 2;
      return {
        x: 12.5 * Math.cos(angle) + 2.2 * Math.sin(2 * angle),
        z: 8.5 * Math.sin(angle) + 1.1 * Math.sin(2 * angle)
      };
    }
  }
};

function trackPoint(progress, lane = 0, trackId = "north-pole") {
  const route = TRACKS[trackId] || TRACKS["north-pole"];
  const point = route.route(progress);
  const before = route.route(progress - 0.001);
  const after = route.route(progress + 0.001);
  const tangentLength = Math.hypot(after.x - before.x, after.z - before.z) || 1;
  const tangentX = (after.x - before.x) / tangentLength;
  const tangentZ = (after.z - before.z) / tangentLength;
  const normalX = tangentZ;
  const normalZ = -tangentX;
  const angle = progress * Math.PI * 2;
  return {
    x: point.x + normalX * lane,
    z: point.z + normalZ * lane,
    tangentX,
    tangentZ,
    normalX,
    normalZ,
    rotation: Math.atan2(-tangentX, -tangentZ)
  };
}

function makeTree(THREE, scene, x, z, scale = 1) {
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.13 * scale, 0.2 * scale, 0.7 * scale, 7),
    new THREE.MeshStandardMaterial({ color: 0x68422b, roughness: 1 })
  );
  trunk.position.set(x, 0.35 * scale, z);
  scene.add(trunk);

  [0.8, 1.35, 1.85].forEach((height, index) => {
    const cone = new THREE.Mesh(
      new THREE.ConeGeometry((0.72 - index * 0.13) * scale, 1.1 * scale, 7),
      new THREE.MeshStandardMaterial({ color: index === 1 ? 0x198844 : 0x176b38, roughness: 0.9 })
    );
    cone.position.set(x, height * scale, z);
    scene.add(cone);
  });
}

function makeKart(THREE, characterId) {
  const group = new THREE.Group();
  const baseColor = CHARACTER_COLORS[characterId] || 0xffc72c;
  const paint = new THREE.MeshStandardMaterial({ color: baseColor, roughness: 0.42, metalness: 0.12 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x20232b, roughness: 0.85 });
  const skin = new THREE.MeshStandardMaterial({ color: characterId === "grinch" ? 0x83dc3b : 0xffdfb1, roughness: 0.75 });

  const chassis = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.32, 1.65), paint);
  chassis.position.y = 0.58;
  group.add(chassis);

  const nose = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.14, 0.5), paint);
  nose.position.set(0, 0.78, -0.57);
  group.add(nose);

  const seat = new THREE.Mesh(new THREE.BoxGeometry(0.47, 0.42, 0.48), dark);
  seat.position.set(0, 0.88, 0.25);
  group.add(seat);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.31, 12, 10), skin);
  head.position.set(0, 1.28, 0.05);
  group.add(head);

  if (characterId === "santa") {
    const hat = new THREE.Mesh(
      new THREE.ConeGeometry(0.24, 0.52, 8),
      new THREE.MeshStandardMaterial({ color: 0xf2f2f2, roughness: 0.8 })
    );
    hat.position.set(0, 1.65, 0.04);
    hat.rotation.z = -0.12;
    group.add(hat);
    const brim = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.06, 6, 12), dark);
    brim.position.set(0, 1.42, 0.05);
    group.add(brim);
  } else if (characterId === "rudolph") {
    [-1, 1].forEach(side => {
      const antler = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.42, 5), dark);
      antler.position.set(side * 0.2, 1.62, 0.03);
      antler.rotation.z = side * -0.35;
      group.add(antler);
    });
  } else if (characterId === "grinch") {
    [-1, 1].forEach(side => {
      const ear = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.38, 5), skin);
      ear.position.set(side * 0.27, 1.36, 0.02);
      ear.rotation.z = side * -1;
      group.add(ear);
    });
  }

  [-1, 1].forEach(side => {
    [-1, 1].forEach(axle => {
      const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.24, 0.16, 10), dark);
      wheel.rotation.z = Math.PI / 2;
      wheel.position.set(side * 0.57, 0.34, axle * 0.52);
      group.add(wheel);
    });
  });

  const lightMaterial = new THREE.MeshStandardMaterial({ color: 0xfff0a3, emissive: 0x664400 });
  [-1, 1].forEach(side => {
    const light = new THREE.Mesh(new THREE.SphereGeometry(0.09, 8, 8), lightMaterial);
    light.position.set(side * 0.29, 0.73, -0.77);
    group.add(light);
  });
  return group;
}

function makeGift(THREE, scene, progress, color, trackId) {
  const point = trackPoint(progress, 0, trackId);
  const gift = new THREE.Group();
  const box = new THREE.Mesh(
    new THREE.BoxGeometry(0.62, 0.62, 0.62),
    new THREE.MeshStandardMaterial({ color, roughness: 0.6 })
  );
  box.position.y = 0.43;
  gift.add(box);
  const ribbon = new THREE.Mesh(
    new THREE.BoxGeometry(0.68, 0.12, 0.14),
    new THREE.MeshStandardMaterial({ color: 0xffe66d, roughness: 0.5 })
  );
  ribbon.position.y = 0.45;
  gift.add(ribbon);
  gift.position.set(point.x, 0, point.z);
  gift.rotation.y = -point.rotation;
  scene.add(gift);
  return gift;
}

export async function mountGrinchKart(viewport, { players, localPlayerId, laps, trackId, onProgress }) {
  const THREE = await import(THREE_MODULE_URL);
  const trackData = TRACKS[trackId] || TRACKS["north-pole"];
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(trackData.sky);
  scene.fog = new THREE.Fog(trackData.sky, 32, 78);

  const camera = new THREE.PerspectiveCamera(54, 1, 0.1, 150);
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "low-power" });
  const pixelRatioLimit = window.matchMedia?.("(pointer: coarse)").matches ? 1.25 : 1.6;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelRatioLimit));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  viewport.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xe9f8ff, 0x557252, 2.2));
  const sun = new THREE.DirectionalLight(0xfff1d0, 2.1);
  sun.position.set(-12, 22, -9);
  sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  scene.add(sun);

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(120, 120),
    new THREE.MeshStandardMaterial({ color: trackData.ground, roughness: 0.96 })
  );
  ground.rotation.x = -Math.PI / 2;
  ground.position.y = -0.08;
  ground.receiveShadow = true;
  scene.add(ground);

  const trackSteps = 320;
  const roadVertices = [];
  const roadIndices = [];
  const roadEdges = [[], []];
  for (let index = 0; index < trackSteps; index++) {
    const progress = index / trackSteps;
    const left = trackPoint(progress, -3.8, trackId);
    const right = trackPoint(progress, 3.8, trackId);
    roadVertices.push(left.x, 0.035, left.z, right.x, 0.035, right.z);
    roadEdges[0].push(new THREE.Vector3(left.x, 0.065, left.z));
    roadEdges[1].push(new THREE.Vector3(right.x, 0.065, right.z));
    const next = ((index + 1) % trackSteps) * 2;
    const current = index * 2;
    roadIndices.push(current, next, current + 1, current + 1, next, next + 1);
  }
  const roadGeometry = new THREE.BufferGeometry();
  roadGeometry.setAttribute("position", new THREE.Float32BufferAttribute(roadVertices, 3));
  roadGeometry.setIndex(roadIndices);
  roadGeometry.computeVertexNormals();
  const track = new THREE.Mesh(
    roadGeometry,
    new THREE.MeshStandardMaterial({ color: trackData.road, roughness: 0.92, side: THREE.DoubleSide })
  );
  track.receiveShadow = true;
  scene.add(track);

  roadEdges.forEach((edge, index) => {
    scene.add(new THREE.LineLoop(
      new THREE.BufferGeometry().setFromPoints(edge),
      new THREE.LineBasicMaterial({ color: index ? 0xf7fbff : 0xe9f3f6, transparent: true, opacity: 0.82 })
    ));
  });

  const centerLinePoints = Array.from({ length: trackSteps }, (_, index) => {
    const point = trackPoint(index / trackSteps, 0, trackId);
    return new THREE.Vector3(point.x, 0.055, point.z);
  });
  const centerLine = new THREE.LineLoop(
    new THREE.BufferGeometry().setFromPoints(centerLinePoints),
    new THREE.LineBasicMaterial({ color: 0xf3e7d2, transparent: true, opacity: 0.72 })
  );
  scene.add(centerLine);

  const finishLine = new THREE.Group();
  for (let column = 0; column < 8; column++) {
    for (let row = 0; row < 2; row++) {
      const progress = 0;
      const center = trackPoint(progress, (column - 3.5) * 0.85, trackId);
      const forward = trackPoint(progress, 0, trackId);
      const forwardOffset = (row - 0.5) * 0.65;
      const tile = new THREE.Mesh(
        new THREE.BoxGeometry(0.85, 0.035, 0.65),
        new THREE.MeshStandardMaterial({ color: (column + row) % 2 ? 0xf7f7f2 : 0x30333a, roughness: 0.8 })
      );
      tile.position.set(center.x + forward.tangentX * forwardOffset, 0.055, center.z + forward.tangentZ * forwardOffset);
      tile.rotation.y = forward.rotation;
      finishLine.add(tile);
    }
  }
  scene.add(finishLine);

  for (let index = 0; index < trackData.treeCount; index++) {
    const angle = (index / trackData.treeCount) * Math.PI * 2;
    const distance = trackId === "enchanted-forest" ? 22 : 24;
    makeTree(THREE, scene, Math.cos(angle) * distance, Math.sin(angle) * distance * 0.74, 0.78 + (index % 3) * 0.14);
  }

  if (trackId === "christmas-village") {
    for (let index = 0; index < 6; index++) {
      const angle = (index / 6) * Math.PI * 2;
      const cabin = new THREE.Group();
      const walls = new THREE.Mesh(
        new THREE.BoxGeometry(2.1, 1.65, 1.8),
        new THREE.MeshStandardMaterial({ color: index % 2 ? 0xad5a3f : 0x9b6845, roughness: 0.9 })
      );
      walls.position.y = 0.85;
      cabin.add(walls);
      const roof = new THREE.Mesh(
        new THREE.ConeGeometry(1.7, 1.35, 4),
        new THREE.MeshStandardMaterial({ color: index % 2 ? 0x823c39 : 0x36554a, roughness: 0.9 })
      );
      roof.position.y = 2.15;
      roof.rotation.y = Math.PI / 4;
      cabin.add(roof);
      cabin.position.set(Math.cos(angle) * 27, 0, Math.sin(angle) * 20);
      cabin.lookAt(0, 1, 0);
      scene.add(cabin);
    }
  } else if (trackId === "enchanted-forest") {
    const hillMaterial = new THREE.MeshStandardMaterial({ color: 0xe8f2e8, roughness: 1 });
    for (let index = 0; index < 10; index++) {
      const hill = new THREE.Mesh(new THREE.IcosahedronGeometry(3 + (index % 3), 1), hillMaterial);
      const angle = index * Math.PI * 0.2;
      hill.position.set(Math.cos(angle) * 31, -1.6, Math.sin(angle) * 24);
      hill.scale.y = 0.65;
      scene.add(hill);
    }
  } else {
    const glacierMaterial = new THREE.MeshStandardMaterial({ color: 0xb6e5f3, roughness: 0.8 });
    for (let index = 0; index < 8; index++) {
      const glacier = new THREE.Mesh(new THREE.IcosahedronGeometry(2 + (index % 2), 1), glacierMaterial);
      const angle = index * Math.PI / 4;
      glacier.position.set(Math.cos(angle) * 30, 0.3, Math.sin(angle) * 22);
      glacier.scale.y = 1.5;
      scene.add(glacier);
    }
  }

  const presents = [
    makeGift(THREE, scene, 0.16, 0xdb4545, trackId),
    makeGift(THREE, scene, 0.48, 0x359d60, trackId),
    makeGift(THREE, scene, 0.78, 0x507be5, trackId)
  ];

  const kartObjects = new Map();
  let latestPlayers = [];
  let localProgress = 0;
  let localLane = 0;
  let localSpeed = 0;
  let steer = 0;
  let accelerating = false;
  let braking = false;
  let boostUntil = 0;
  let collisionUntil = 0;
  let lastCollisionAt = 0;
  let lastSentAt = 0;
  let lastSentProgress = -1;
  let finishSubmitted = false;
  let lastFrameAt = performance.now();
  let lastHudAt = 0;
  let animationId = 0;
  let isDestroyed = false;
  let raceFinished = false;

  function resize() {
    if (isDestroyed) return;
    const { width, height } = viewport.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  function setControl(control, active) {
    if (raceFinished) return;
    if (control === "left") steer = active ? -1 : steer === -1 ? 0 : steer;
    if (control === "right") steer = active ? 1 : steer === 1 ? 0 : steer;
    if (control === "accelerate") accelerating = active;
    if (control === "brake") braking = active;
    if (control === "boost" && active && performance.now() > boostUntil) boostUntil = performance.now() + 1700;
  }

  const root = viewport.closest(".grinch-kart-game");
  function pointerDown(event) {
    const button = event.target.closest("[data-kart-input]");
    if (!button) return;
    event.preventDefault();
    button.setPointerCapture?.(event.pointerId);
    setControl(button.dataset.kartInput, true);
  }
  function pointerUp(event) {
    const button = event.target.closest("[data-kart-input]");
    if (button) setControl(button.dataset.kartInput, false);
  }
  function keyDown(event) {
    if (raceFinished) return;
    const keys = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "accelerate", KeyW: "accelerate", ArrowDown: "brake", KeyS: "brake", Space: "boost" };
    const control = keys[event.code];
    if (control) {
      event.preventDefault();
      setControl(control, true);
    }
  }
  function keyUp(event) {
    const keys = { ArrowLeft: "left", KeyA: "left", ArrowRight: "right", KeyD: "right", ArrowUp: "accelerate", KeyW: "accelerate", ArrowDown: "brake", KeyS: "brake", Space: "boost" };
    const control = keys[event.code];
    if (control) setControl(control, false);
  }

  root?.addEventListener("pointerdown", pointerDown);
  root?.addEventListener("pointerup", pointerUp);
  root?.addEventListener("pointercancel", pointerUp);
  window.addEventListener("keydown", keyDown);
  window.addEventListener("keyup", keyUp);
  window.addEventListener("resize", resize);
  resize();

  function update(nextPlayers) {
    latestPlayers = nextPlayers;
    const local = latestPlayers.find(player => player.id === localPlayerId);
    if (local && lastSentProgress < 0) {
      localProgress = local.progress || 0;
      localLane = local.lane || 0;
    }
    for (const player of latestPlayers) {
      if (!kartObjects.has(player.id)) {
        const kart = makeKart(THREE, player.characterId);
        kart.traverse(child => {
          if (child.isMesh) {
            child.castShadow = true;
            child.receiveShadow = true;
          }
        });
        scene.add(kart);
        kartObjects.set(player.id, kart);
      }
    }
    for (const [playerId, kart] of kartObjects) {
      if (!latestPlayers.some(player => player.id === playerId)) {
        scene.remove(kart);
        kartObjects.delete(playerId);
      }
    }
  }

  function animate(now) {
    if (isDestroyed) return;
    animationId = requestAnimationFrame(animate);
    if (document.hidden) {
      lastFrameAt = now;
      return;
    }
    const dt = Math.min((now - lastFrameAt) / 1000, 0.05);
    lastFrameAt = now;

    const boost = now < boostUntil ? 1.55 : 1;
    const targetSpeed = now < collisionUntil ? 0.008 : accelerating ? 0.074 * boost : braking ? 0.018 : 0.039;
    if (!raceFinished) {
      localSpeed += (targetSpeed - localSpeed) * Math.min(1, dt * 2.4);
      localLane = THREE.MathUtils.clamp(localLane + steer * dt * 4.2, -2.35, 2.35);
      localProgress += localSpeed * dt;
    }
    let ownLaps = Math.floor(localProgress);
    let ownPosition = trackPoint(localProgress % 1, localLane, trackId);

    if (!raceFinished && now >= collisionUntil && now - lastCollisionAt > 900) {
      const opponent = latestPlayers.find(player => {
        if (player.id === localPlayerId) return false;
        const remote = trackPoint((player.progress || 0) % 1, player.lane || 0, trackId);
        return Math.hypot(ownPosition.x - remote.x, ownPosition.z - remote.z) < 1.55;
      });
      if (opponent) {
        const laneDifference = localLane - (opponent.lane || 0);
        let pushDirection = laneDifference === 0
          ? (String(localPlayerId).localeCompare(String(opponent.id)) < 0 ? -1 : 1)
          : Math.sign(laneDifference);
        if (localLane >= 2.1) pushDirection = -1;
        else if (localLane <= -2.1) pushDirection = 1;
        localLane = THREE.MathUtils.clamp(localLane + pushDirection * 0.72, -2.35, 2.35);
        localSpeed = Math.min(localSpeed, 0.012);
        localProgress = Math.max(0, localProgress - 0.0025);
        collisionUntil = now + 480;
        lastCollisionAt = now;
        ownLaps = Math.floor(localProgress);
        ownPosition = trackPoint(localProgress % 1, localLane, trackId);
        window.gameSound?.play("hit");
      }
    }

    const localKart = kartObjects.get(localPlayerId);
    if (localKart) {
      localKart.position.set(ownPosition.x, 0, ownPosition.z);
      localKart.rotation.y = ownPosition.rotation;
      const reduceMotion = Boolean(window.gameSound?.isReducedMotion?.());
      const wobble = !reduceMotion && accelerating ? Math.sin(now / 70) * 0.018 : 0;
      localKart.position.y = Math.abs(wobble);
      localKart.rotation.z = !reduceMotion && now < collisionUntil ? Math.sin(now / 28) * 0.09 : 0;
    }

    latestPlayers.forEach(player => {
      if (player.id === localPlayerId) return;
      const kart = kartObjects.get(player.id);
      if (!kart) return;
      const remotePoint = trackPoint((player.progress || 0) % 1, player.lane || 0, trackId);
      kart.position.set(remotePoint.x, 0, remotePoint.z);
      kart.rotation.y = remotePoint.rotation;
    });

    presents.forEach((present, index) => {
      if (!window.gameSound?.isReducedMotion?.()) {
        present.rotation.y += dt * (index % 2 ? -1.2 : 1.2);
        present.position.y = 0.12 + Math.sin(now / 260 + index) * 0.12;
      }
      if (ownLaps > (present.userData.collectedLap ?? -1)) present.visible = true;
      const giftProgress = [0.16, 0.48, 0.78][index];
      const distanceFromGift = Math.abs(((localProgress % 1) - giftProgress + 1.5) % 1 - 0.5);
      if (present.visible && distanceFromGift < Math.max(localSpeed * dt, 0.003) && Math.abs(localLane) < 1.5) {
        present.visible = false;
        present.userData.collectedLap = ownLaps;
        boostUntil = now + 1900;
        window.gameSound?.play("boost");
      }
    });
    const cameraTarget = new THREE.Vector3(ownPosition.x, 0.7, ownPosition.z);
    const behind = new THREE.Vector3(
      ownPosition.x + Math.sin(ownPosition.rotation) * 7.5,
      6.8,
      ownPosition.z + Math.cos(ownPosition.rotation) * 7.5
    );
    camera.position.lerp(behind, 1 - Math.exp(-dt * 3.2));
    camera.lookAt(cameraTarget);

    if (!raceFinished && !finishSubmitted && localProgress > lastSentProgress && (now - lastSentAt > 500 || ownLaps >= laps)) {
      lastSentProgress = localProgress;
      lastSentAt = now;
      const finished = ownLaps >= laps;
      if (finished) finishSubmitted = true;
      onProgress({ progress: localProgress, lane: localLane, speed: localSpeed, finished });
    }
    if (now - lastHudAt >= 350) {
      lastHudAt = now;
      const hud = root?.querySelector("[data-kart-hud]");
      if (hud) hud.textContent = `Tour ${Math.min(laps, ownLaps + 1)} / ${laps} · ${Math.round(localSpeed * 1000)} km/h${now < boostUntil ? " · TURBO !" : ""}${now < collisionUntil ? " · 💥 CHOC !" : ""}`;
      const standings = root?.querySelector("[data-kart-standings]");
      if (standings) {
        const ordered = latestPlayers.slice().sort((a, b) => (b.id === localPlayerId ? localProgress : b.progress || 0) - (a.id === localPlayerId ? localProgress : a.progress || 0));
        standings.innerHTML = ordered.slice(0, 4).map((player, index) =>
          `<span>${index + 1}. ${String(player.name || "Pilote").replace(/[&<>"']/g, "")} · Tour ${Math.min(laps, Math.floor(player.id === localPlayerId ? localProgress : player.progress || 0) + 1)}</span>`
        ).join("");
      }
    }
    renderer.render(scene, camera);
  }

  update(players);
  animationId = requestAnimationFrame(animate);

  return {
    update,
    setFinished(value) {
      raceFinished = value;
      if (value) {
        localSpeed = 0;
        steer = 0;
        accelerating = false;
        braking = false;
      }
    },
    destroy() {
      isDestroyed = true;
      cancelAnimationFrame(animationId);
      root?.removeEventListener("pointerdown", pointerDown);
      root?.removeEventListener("pointerup", pointerUp);
      root?.removeEventListener("pointercancel", pointerUp);
      window.removeEventListener("keydown", keyDown);
      window.removeEventListener("keyup", keyUp);
      window.removeEventListener("resize", resize);
      renderer.dispose();
      scene.traverse(object => {
        if (object.geometry) object.geometry.dispose();
        if (object.material) {
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach(material => material.dispose());
        }
      });
      renderer.domElement.remove();
    }
  };
}
