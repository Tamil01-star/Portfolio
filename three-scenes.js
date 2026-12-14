/**
 * Three.js 3D Interactive Scenes for Tamilselvan B Portfolio
 * Includes: Global Ambient WebGL Background, Hero 3D Cyber Core, Contact 3D Network Globe
 * Respects prefers-reduced-motion, mobile budgets, and pauses off-screen canvases.
 */
(function initPortfolio3DScenes() {
  const prefersReduced =
    window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (prefersReduced || typeof window.THREE === 'undefined') {
    return;
  }

  const THREE = window.THREE;
  const isMobile = window.innerWidth <= 768;
  const maxDpr = isMobile ? 1.25 : 1.75;

  function supportsWebGL(canvas) {
    try {
      return !!(
        canvas &&
        (canvas.getContext('webgl2', { alpha: true, antialias: true }) ||
          canvas.getContext('webgl', { alpha: true, antialias: true }))
      );
    } catch (_) {
      return false;
    }
  }

  function createSafeRenderer(canvas) {
    if (!supportsWebGL(canvas)) return null;
    try {
      const renderer = new THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: !isMobile,
        powerPreference: 'high-performance',
      });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, maxDpr));
      renderer.setClearColor(0x000000, 0);
      return renderer;
    } catch (_) {
      return null;
    }
  }

  const pointer = { x: 0, y: 0 };
  window.addEventListener(
    'pointermove',
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = -(e.clientY / window.innerHeight) * 2 + 1;
    },
    { passive: true }
  );

  // ==========================================================================
  // 1. GLOBAL INTERACTIVE 3D BACKGROUND
  // ==========================================================================
  const bgCanvas = document.getElementById('globalWebglBg');
  const bgRenderer = createSafeRenderer(bgCanvas);
  if (bgRenderer) {
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
      55,
      window.innerWidth / window.innerHeight,
      0.1,
      120
    );
    camera.position.z = 22;

    const particleCount = isMobile ? 220 : 520;
    const positions = new Float32Array(particleCount * 3);
    const colors = new Float32Array(particleCount * 3);
    const cyan = new THREE.Color(0x00e5ff);
    const violet = new THREE.Color(0x7b2fbe);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 48;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 44;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 28;
      const c = i % 3 === 0 ? violet : cyan;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const pGeo = new THREE.BufferGeometry();
    pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    pGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
    const pMat = new THREE.PointsMaterial({
      size: isMobile ? 0.14 : 0.11,
      vertexColors: true,
      transparent: true,
      opacity: 0.65,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const starField = new THREE.Points(pGeo, pMat);
    scene.add(starField);

    // Subtle floating wireframe geometry accents
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.08,
    });
    const geo1 = new THREE.Mesh(new THREE.IcosahedronGeometry(3.2, 1), wireMat);
    geo1.position.set(-13, 6, -6);
    const geo2 = new THREE.Mesh(new THREE.OctahedronGeometry(2.6, 0), wireMat);
    geo2.position.set(14, -7, -8);
    const geo3 = new THREE.Mesh(new THREE.TorusGeometry(2.2, 0.45, 10, 28), wireMat);
    geo3.position.set(10, 9, -12);
    scene.add(geo1, geo2, geo3);

    const resizeBg = () => {
      bgRenderer.setSize(window.innerWidth, window.innerHeight, false);
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resizeBg);
    resizeBg();

    const clock = new THREE.Clock();
    const animateBg = () => {
      const t = clock.getElapsedTime();
      const scrollRatio =
        window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

      starField.rotation.y = t * 0.025 + pointer.x * 0.08;
      starField.rotation.x = pointer.y * 0.05 + scrollRatio * 0.35;

      geo1.rotation.x = t * 0.12;
      geo1.rotation.y = t * 0.16;
      geo1.position.y = 6 - scrollRatio * 6;

      geo2.rotation.x = -t * 0.14;
      geo2.rotation.z = t * 0.1;
      geo2.position.y = -7 + scrollRatio * 8;

      geo3.rotation.x = t * 0.09;
      geo3.rotation.y = -t * 0.13;

      camera.position.x += (pointer.x * 1.1 - camera.position.x) * 0.03;
      camera.position.y += (pointer.y * 0.8 - camera.position.y) * 0.03;
      camera.lookAt(0, 0, 0);

      bgRenderer.render(scene, camera);
      requestAnimationFrame(animateBg);
    };
    animateBg();
  }

  // ==========================================================================
  // 2. HERO INTERACTIVE 3D DIGITAL SPHERE & PARTICLE CORE
  // ==========================================================================
  const heroCanvas = document.getElementById('hero3dCanvas');
  const heroRenderer = createSafeRenderer(heroCanvas);
  if (heroRenderer) {
    const heroScene = new THREE.Scene();
    const heroCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    heroCamera.position.z = 8.4;

    const ambient = new THREE.AmbientLight(0x66ccff, 0.7);
    const keyLight = new THREE.PointLight(0x00e5ff, 2.4, 25);
    keyLight.position.set(5, 5, 6);
    const rimLight = new THREE.PointLight(0x7b2fbe, 2.0, 25);
    rimLight.position.set(-5, -4, 4);
    heroScene.add(ambient, keyLight, rimLight);

    const coreGroup = new THREE.Group();
    heroScene.add(coreGroup);

    // Inner faceted metallic core
    const innerGeo = new THREE.IcosahedronGeometry(1.75, 1);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0x072642,
      emissive: 0x004466,
      emissiveIntensity: 0.7,
      metalness: 0.75,
      roughness: 0.22,
      flatShading: true,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    // Outer futuristic geodesic wireframe
    const outerGeo = new THREE.IcosahedronGeometry(2.35, 2);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    coreGroup.add(outerMesh);

    // Orbital rings
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x00e5ff,
      transparent: true,
      opacity: 0.45,
    });
    const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.95, 0.025, 12, 96), ringMat1);
    ring1.rotation.x = Math.PI / 2.4;
    ring1.rotation.y = 0.35;

    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0x7b2fbe,
      transparent: true,
      opacity: 0.5,
    });
    const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.3, 0.02, 12, 96), ringMat2);
    ring2.rotation.x = -Math.PI / 3;
    ring2.rotation.z = 0.5;
    coreGroup.add(ring1, ring2);

    // Surrounding interactive particle cloud
    const haloCount = isMobile ? 140 : 320;
    const haloPos = new Float32Array(haloCount * 3);
    for (let i = 0; i < haloCount; i++) {
      const r = 2.7 + Math.random() * 1.4;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      haloPos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      haloPos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      haloPos[i * 3 + 2] = r * Math.cos(phi);
    }
    const haloGeo = new THREE.BufferGeometry();
    haloGeo.setAttribute('position', new THREE.BufferAttribute(haloPos, 3));
    const haloMat = new THREE.PointsMaterial({
      color: 0x00f5ff,
      size: 0.065,
      transparent: true,
      opacity: 0.8,
      blending: THREE.AdditiveBlending,
    });
    const haloPoints = new THREE.Points(haloGeo, haloMat);
    coreGroup.add(haloPoints);

    const resizeHero = () => {
      const w = heroCanvas.clientWidth || 440;
      const h = heroCanvas.clientHeight || 440;
      heroRenderer.setSize(w, h, false);
      heroCamera.aspect = w / h;
      heroCamera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resizeHero);
    resizeHero();

    let heroVisible = true;
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          heroVisible = entries[0].isIntersecting;
        },
        { threshold: 0.05 }
      );
      obs.observe(heroCanvas);
    }

    const heroClock = new THREE.Clock();
    const animateHero = () => {
      requestAnimationFrame(animateHero);
      if (!heroVisible) return;

      const t = heroClock.getElapsedTime();
      innerMesh.rotation.y = t * 0.25;
      innerMesh.rotation.x = t * 0.14;
      outerMesh.rotation.y = -t * 0.16;
      ring1.rotation.z = t * 0.35;
      ring2.rotation.z = -t * 0.28;
      haloPoints.rotation.y = t * 0.1;

      coreGroup.rotation.y += (pointer.x * 0.65 - coreGroup.rotation.y) * 0.05;
      coreGroup.rotation.x += (-pointer.y * 0.45 - coreGroup.rotation.x) * 0.05;
      coreGroup.position.y = Math.sin(t * 1.4) * 0.16;

      heroRenderer.render(heroScene, heroCamera);
    };
    animateHero();
  }

  // ==========================================================================
  // 3. CONTACT 3D DIGITAL CONNECTION NETWORK GLOBE
  // ==========================================================================
  const contactCanvas = document.getElementById('contact3dCanvas');
  const contactRenderer = createSafeRenderer(contactCanvas);
  if (contactRenderer && !isMobile) {
    const cScene = new THREE.Scene();
    const cCamera = new THREE.PerspectiveCamera(45, 1, 0.1, 100);
    cCamera.position.z = 7.2;

    const globeGroup = new THREE.Group();
    cScene.add(globeGroup);

    const globeWire = new THREE.Mesh(
      new THREE.SphereGeometry(2.2, 22, 16),
      new THREE.MeshBasicMaterial({
        color: 0x00e5ff,
        wireframe: true,
        transparent: true,
        opacity: 0.18,
      })
    );
    globeGroup.add(globeWire);

    // Network nodes on sphere surface
    const nodeCount = 65;
    const nodePos = new Float32Array(nodeCount * 3);
    for (let i = 0; i < nodeCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2.24;
      nodePos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      nodePos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      nodePos[i * 3 + 2] = r * Math.cos(phi);
    }
    const nodeGeo = new THREE.BufferGeometry();
    nodeGeo.setAttribute('position', new THREE.BufferAttribute(nodePos, 3));
    const nodeMat = new THREE.PointsMaterial({
      color: 0x00f5ff,
      size: 0.1,
      transparent: true,
      opacity: 0.9,
      blending: THREE.AdditiveBlending,
    });
    globeGroup.add(new THREE.Points(nodeGeo, nodeMat));

    const orbitRing = new THREE.Mesh(
      new THREE.TorusGeometry(2.75, 0.015, 8, 84),
      new THREE.MeshBasicMaterial({
        color: 0x7b2fbe,
        transparent: true,
        opacity: 0.45,
      })
    );
    orbitRing.rotation.x = Math.PI / 2.3;
    globeGroup.add(orbitRing);

    const resizeContact = () => {
      const w = contactCanvas.clientWidth || 560;
      const h = contactCanvas.clientHeight || 560;
      contactRenderer.setSize(w, h, false);
      cCamera.aspect = w / h;
      cCamera.updateProjectionMatrix();
    };
    window.addEventListener('resize', resizeContact);
    resizeContact();

    let contactVisible = false;
    if ('IntersectionObserver' in window) {
      const obs = new IntersectionObserver(
        (entries) => {
          contactVisible = entries[0].isIntersecting;
        },
        { threshold: 0.05 }
      );
      obs.observe(contactCanvas);
    }

    const cClock = new THREE.Clock();
    const animateContact = () => {
      requestAnimationFrame(animateContact);
      if (!contactVisible) return;

      const t = cClock.getElapsedTime();
      globeGroup.rotation.y = t * 0.22 + pointer.x * 0.4;
      globeGroup.rotation.x += (-pointer.y * 0.25 - globeGroup.rotation.x) * 0.04;
      orbitRing.rotation.z = t * 0.3;

      contactRenderer.render(cScene, cCamera);
    };
    animateContact();
  }
})();
