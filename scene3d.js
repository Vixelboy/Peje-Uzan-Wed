/**
 * ============================================================================
 * 3D WATERCOLOR PETALS, BUTTERFLIES & PARTING FOLIAGE OVER AWAL.PNG
 * ============================================================================
 */
(function () {
  const canvas = document.getElementById("three-canvas");
  const introOverlay = document.getElementById("intro-overlay");

  function showIntroFallback() {
    if (introOverlay) introOverlay.classList.add("is-ready");
  }

  if (!canvas || typeof THREE === "undefined") {
    showIntroFallback();
    window.Wedding3D = {
      enterInvitation: (cb) => {
        if (cb) cb();
      },
    };
    return;
  }

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
  } catch (err) {
    showIntroFallback();
    window.Wedding3D = {
      enterInvitation: (cb) => {
        if (cb) cb();
      },
    };
    return;
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  renderer.outputEncoding = THREE.sRGBEncoding;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(
    52,
    window.innerWidth / window.innerHeight,
    0.1,
    100
  );
  camera.position.set(0, 2.0, 11.5);

  // ==========================================================================
  // LIGHTING
  // ==========================================================================
  const hemiLight = new THREE.HemisphereLight(0xffffff, 0x8ea7c2, 1.35);
  scene.add(hemiLight);

  const dirLight = new THREE.DirectionalLight(0xfff4f7, 0.95);
  dirLight.position.set(5, 12, 10);
  scene.add(dirLight);

  // ==========================================================================
  // PROCEDURAL WATERCOLOR TEXTURES (Kelopak Bunga & Sayap Kupu-kupu Asli)
  // ==========================================================================
  function createPetalTexture(fillStyle) {
    const c = document.createElement("canvas");
    c.width = 64;
    c.height = 64;
    const ctx = c.getContext("2d");

    // Teardrop / Sakura petal silhouette
    ctx.beginPath();
    ctx.moveTo(32, 6);
    ctx.bezierCurveTo(50, 18, 54, 42, 32, 58);
    ctx.bezierCurveTo(10, 42, 14, 18, 32, 6);
    ctx.closePath();

    const grad = ctx.createRadialGradient(32, 28, 4, 32, 32, 28);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.45, fillStyle);
    grad.addColorStop(1, fillStyle);
    ctx.fillStyle = grad;
    ctx.fill();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  function createButterflyWingTexture() {
    const c = document.createElement("canvas");
    c.width = 128;
    c.height = 128;
    const ctx = c.getContext("2d");

    // Draw right butterfly wing (upper + lower lobe) anchored on left edge x=6
    ctx.beginPath();
    ctx.moveTo(6, 56);
    // Upper forewing
    ctx.bezierCurveTo(32, 10, 108, 8, 118, 42);
    ctx.bezierCurveTo(122, 62, 86, 74, 46, 74);
    // Lower hindwing
    ctx.bezierCurveTo(88, 82, 96, 114, 58, 118);
    ctx.bezierCurveTo(30, 120, 12, 94, 6, 74);
    ctx.closePath();

    const grad = ctx.createLinearGradient(6, 20, 116, 110);
    grad.addColorStop(0, "#2c4359");
    grad.addColorStop(0.55, "#5c7c9e");
    grad.addColorStop(1, "#9ab6d4");
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.lineWidth = 2.5;
    ctx.strokeStyle = "rgba(255, 255, 255, 0.55)";
    ctx.stroke();

    const tex = new THREE.CanvasTexture(c);
    tex.encoding = THREE.sRGBEncoding;
    return tex;
  }

  // ==========================================================================
  // 1. FOREGROUND PARTING FOLIAGE (Membuka awal.png di 0s -> 1.7s)
  // ==========================================================================
  const foliageMats = [
    new THREE.MeshStandardMaterial({
      color: 0x6c8ead,
      roughness: 0.72,
      flatShading: true,
      transparent: true,
      opacity: 0.94,
    }),
    new THREE.MeshStandardMaterial({
      color: 0x9ab0c7,
      roughness: 0.68,
      flatShading: true,
      transparent: true,
      opacity: 0.94,
    }),
    new THREE.MeshStandardMaterial({
      color: 0xf2a7b8,
      roughness: 0.55,
      flatShading: true,
      transparent: true,
      opacity: 0.94,
    }),
  ];

  const partingTrees = [];

  function createPartingCanopy(side) {
    const group = new THREE.Group();
    group.position.set(side * 0.45, 2.0, 8.6);

    for (let i = 0; i < 16; i++) {
      const radius = 0.85 + (i % 3) * 0.34;
      const geo = new THREE.IcosahedronGeometry(radius, 1);
      const mat = foliageMats[i % foliageMats.length];
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(
        side * ((i % 3) * 0.85),
        ((i % 5) - 2) * 1.1,
        (Math.random() - 0.5) * 1.4
      );
      mesh.rotation.set(i * 0.4, i * 0.7, 0);
      group.add(mesh);
    }

    scene.add(group);
    partingTrees.push({ group, side });
  }

  createPartingCanopy(-1);
  createPartingCanopy(1);

  // ==========================================================================
  // 2. DELICATE WATERCOLOR BLUE BUTTERFLIES (Sayap Kupu-kupu Asli)
  // ==========================================================================
  const butterflies = [];
  const wingTex = createButterflyWingTexture();
  const wingGeo = new THREE.PlaneGeometry(0.28, 0.28);
  // Shift pivot to inner edge so wing flaps cleanly from the body
  wingGeo.translate(0.14, 0, 0);

  const butterflyMat = new THREE.MeshBasicMaterial({
    map: wingTex,
    transparent: true,
    alphaTest: 0.05,
    side: THREE.DoubleSide,
    opacity: 0.88,
  });

  for (let b = 0; b < 5; b++) {
    const group = new THREE.Group();
    const rightWing = new THREE.Mesh(wingGeo, butterflyMat);
    const leftWing = new THREE.Mesh(wingGeo, butterflyMat);
    leftWing.scale.x = -1;

    group.add(rightWing);
    group.add(leftWing);
    group.rotation.x = 0.35;
    group.position.set(
      (b % 2 === 0 ? -1 : 1) * (1.5 + b * 0.4),
      2.0 + (b % 3) * 0.55,
      4.2 - b * 0.8
    );
    scene.add(group);
    butterflies.push({
      group,
      leftWing,
      rightWing,
      baseX: group.position.x,
      baseY: group.position.y,
      phase: b * 1.7,
    });
  }

  // ==========================================================================
  // 3. SOFT WATERCOLOR SAKURA PETALS (Kelopak Bunga Melayang Halus)
  // ==========================================================================
  const petals = [];
  const petalGeo = new THREE.PlaneGeometry(0.18, 0.18);
  const petalMats = [
    "#f2a7b8",
    "#f9cdd7",
    "#fbcfe0",
    "#b7cde0",
  ].map(
    (col) =>
      new THREE.MeshBasicMaterial({
        map: createPetalTexture(col),
        transparent: true,
        alphaTest: 0.05,
        side: THREE.DoubleSide,
        opacity: 0.85,
      })
  );

  for (let i = 0; i < 85; i++) {
    const mesh = new THREE.Mesh(petalGeo, petalMats[i % petalMats.length]);
    mesh.position.set(
      (Math.random() - 0.5) * 16,
      Math.random() * 10 - 1,
      Math.random() * 22 - 12
    );
    scene.add(mesh);
    petals.push({
      mesh,
      fallSpeed: 0.007 + Math.random() * 0.01,
      swayAmp: 0.009 + Math.random() * 0.012,
      rotSpeed: 0.01 + Math.random() * 0.018,
      phase: Math.random() * Math.PI * 2,
    });
  }

  // ==========================================================================
  // 4. INTERACTIVE PARALLAX & CAMERA CHOREOGRAPHY
  // ==========================================================================
  let pointerX = 0;
  let pointerY = 0;

  window.addEventListener("pointermove", (e) => {
    pointerX = (e.clientX / window.innerWidth - 0.5) * 2;
    pointerY = (e.clientY / window.innerHeight - 0.5) * 2;
  });

  window.addEventListener("resize", () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  let mode = "intro-glide";
  let introProgress = 0;
  let flyProgress = 0;
  let flyCallback = null;
  let overlayRevealed = false;
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.getElapsedTime();

    // Flap & glide butterflies
    for (let i = 0; i < butterflies.length; i++) {
      const bf = butterflies[i];
      const flap = Math.sin(elapsed * 10 + bf.phase) * 0.85;
      bf.rightWing.rotation.y = flap;
      bf.leftWing.rotation.y = -flap;
      bf.group.position.x = bf.baseX + Math.sin(elapsed * 0.55 + bf.phase) * 0.9;
      bf.group.position.y = bf.baseY + Math.cos(elapsed * 0.9 + bf.phase) * 0.25;
    }

    // Drift petals
    for (let i = 0; i < petals.length; i++) {
      const p = petals[i];
      p.mesh.position.y -= p.fallSpeed;
      p.mesh.position.x += Math.sin(elapsed * 1.3 + p.phase) * p.swayAmp;
      p.mesh.rotation.x += p.rotSpeed;
      p.mesh.rotation.y += p.rotSpeed * 0.8;

      if (p.mesh.position.y < -1.8) {
        p.mesh.position.y = 8.5;
        p.mesh.position.x = (Math.random() - 0.5) * 16;
      }
    }

    if (mode === "intro-glide") {
      introProgress = Math.min(introProgress + dt * 0.55, 1);
      const ease = 1 - Math.pow(1 - introProgress, 3);

      partingTrees.forEach((b) => {
        b.group.position.x = b.side * (0.45 + ease * 5.8);
        b.group.rotation.y = b.side * ease * 0.6;
      });
      foliageMats.forEach((m) => {
        m.opacity = Math.max(0, 0.94 - Math.max(0, (ease - 0.55) / 0.45) * 0.94);
      });

      camera.position.z = 11.5 - ease * 2.5;
      camera.position.x += (pointerX * 0.28 - camera.position.x) * 0.05;
      camera.position.y += (2.0 - pointerY * 0.18 - camera.position.y) * 0.05;

      if (introProgress > 0.5 && !overlayRevealed) {
        overlayRevealed = true;
        showIntroFallback();
      }

      if (introProgress >= 1) {
        mode = "idle-forest";
        partingTrees.forEach((b) => {
          b.group.visible = false;
        });
      }
    } else if (mode === "idle-forest") {
      camera.position.x += (pointerX * 0.32 - camera.position.x) * 0.05;
      camera.position.y += (2.0 - pointerY * 0.18 - camera.position.y) * 0.05;
      camera.position.z = 9.0 + Math.sin(elapsed * 0.5) * 0.12;
    } else if (mode === "fly-through") {
      flyProgress = Math.min(flyProgress + dt * 1.15, 1);
      const easeInOut =
        flyProgress < 0.5
          ? 4 * flyProgress * flyProgress * flyProgress
          : 1 - Math.pow(-2 * flyProgress + 2, 3) / 2;

      camera.position.z = 9.0 - easeInOut * 20;
      camera.position.x += (0 - camera.position.x) * 0.08;

      if (flyProgress >= 1) {
        mode = "ambient";
        butterflies.forEach((bf, idx) => {
          bf.group.visible = true;
          bf.group.position.z = -9.5 - idx * 1.1;
          bf.baseX = (idx % 2 === 0 ? -1 : 1) * (1.2 + idx * 0.55);
          bf.baseY = 1.6 + (idx % 3) * 0.6;
        });
        if (flyCallback) {
          flyCallback();
          flyCallback = null;
        }
      }
    } else if (mode === "ambient") {
      camera.position.x = Math.sin(elapsed * 0.18) * 0.6 + pointerX * 0.2;
      camera.position.y = 2.4 + Math.cos(elapsed * 0.22) * 0.15;
      camera.position.z = -4 + Math.sin(elapsed * 0.12) * 1.2;
    }

    camera.lookAt(0, 2.0, camera.position.z - 12);
    renderer.render(scene, camera);
  }

  animate();

  window.Wedding3D = {
    enterInvitation(onComplete) {
      if (mode === "fly-through" || mode === "ambient") {
        if (onComplete) onComplete();
        return;
      }
      flyCallback = onComplete || null;
      mode = "fly-through";
    },
  };
})();
