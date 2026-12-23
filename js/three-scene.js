/**
 * three-scene.js
 * Lightweight interactive Three.js 3D geometric centerpiece for the hero section,
 * with a clean 2D Canvas fallback if WebGL is unavailable.
 */

(function () {
  'use strict';

  function initFallback2D(canvas) {
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let angleY = 0;
    let angleX = 0.35;
    let pointerX = 0;
    let pointerY = 0;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    // Generate 3D geodesic vertices & edges on a unit sphere
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ].map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });

    const edges = [];
    for (let i = 0; i < rawVerts.length; i++) {
      for (let j = i + 1; j < rawVerts.length; j++) {
        const d = Math.hypot(
          rawVerts[i][0] - rawVerts[j][0],
          rawVerts[i][1] - rawVerts[j][1],
          rawVerts[i][2] - rawVerts[j][2]
        );
        if (d < 1.15) edges.push([i, j]);
      }
    }

    function resize() {
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', (e) => {
      pointerX = (e.clientX / window.innerWidth - 0.5) * 0.6;
      pointerY = (e.clientY / window.innerHeight - 0.5) * 0.6;
    });

    function project(v, scale, cx, cy, rx, ry) {
      let [x, y, z] = v;
      // Rotate Y
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);
      const x1 = x * cosY - z * sinY;
      const z1 = z * cosY + x * sinY;
      // Rotate X
      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const y2 = y * cosX - z1 * sinX;
      const z2 = z1 * cosX + y * sinX;
      const persp = 3.2 / (3.2 - z2);
      return [cx + x1 * scale * persp, cy + y2 * scale * persp, z2];
    }

    function draw() {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.31;

      ctx.clearRect(0, 0, w, h);
      angleY += 0.007;

      const rx = angleX + pointerY;
      const ry = angleY + pointerX;

      // Outer Orbital Ring
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(ry * 0.3);
      ctx.scale(1, 0.42);
      ctx.beginPath();
      ctx.arc(0, 0, scale * 1.38, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(244, 217, 160, 0.48)';
      ctx.lineWidth = 1.4;
      ctx.stroke();
      ctx.restore();

      // Projected 3D Icosahedron
      const projOuter = rawVerts.map((v) => project(v, scale, cx, cy, rx, ry));
      const projInner = rawVerts.map((v) => project(v, scale * 0.54, cx, cy, -rx * 0.8, -ry * 1.4));

      edges.forEach(([a, b]) => {
        const p1 = projOuter[a];
        const p2 = projOuter[b];
        const depthAlpha = 0.25 + ((p1[2] + p2[2]) / 4 + 0.5) * 0.45;
        ctx.beginPath();
        ctx.moveTo(p1[0], p1[1]);
        ctx.lineTo(p2[0], p2[1]);
        ctx.strokeStyle = `rgba(244, 217, 160, ${Math.max(0.22, Math.min(0.88, depthAlpha))})`;
        ctx.lineWidth = 1.4;
        ctx.stroke();

        const q1 = projInner[a];
        const q2 = projInner[b];
        ctx.beginPath();
        ctx.moveTo(q1[0], q1[1]);
        ctx.lineTo(q2[0], q2[1]);
        ctx.strokeStyle = 'rgba(200, 121, 44, 0.72)';
        ctx.lineWidth = 1.2;
        ctx.stroke();
      });

      // Glowing vertices
      projOuter.forEach(([px, py, pz]) => {
        ctx.beginPath();
        ctx.arc(px, py, pz > 0 ? 3.2 : 2.1, 0, Math.PI * 2);
        ctx.fillStyle = pz > 0 ? '#F4D9A0' : 'rgba(200, 121, 44, 0.82)';
        ctx.fill();
      });

      requestAnimationFrame(draw);
    }

    draw();
  }

  function initHeroThreeScene() {
    const canvas = document.getElementById('hero-three-canvas');
    if (!canvas) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (typeof window.THREE === 'undefined') {
      initFallback2D(canvas);
      return;
    }

    let renderer;
    try {
      renderer = new window.THREE.WebGLRenderer({
        canvas,
        alpha: true,
        antialias: true,
        powerPreference: 'high-performance',
      });
    } catch (_err) {
      initFallback2D(canvas);
      return;
    }

    const THREE = window.THREE;
    const scene = new THREE.Scene();

    const width = canvas.clientWidth || 440;
    const height = canvas.clientHeight || 440;
    const camera = new THREE.PerspectiveCamera(45, width / height, 0.1, 100);
    camera.position.z = 5.2;

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);

    // Lighting
    const ambientLight = new THREE.AmbientLight(0xfaf2e1, 0.68);
    scene.add(ambientLight);

    const goldLight = new THREE.PointLight(0xc8792c, 2.8, 18);
    goldLight.position.set(3.2, 2.8, 4);
    scene.add(goldLight);

    const champagneLight = new THREE.PointLight(0xf4d9a0, 2.5, 18);
    champagneLight.position.set(-3.2, -2.4, 3.5);
    scene.add(champagneLight);

    // Main 3D Group
    const coreGroup = new THREE.Group();
    scene.add(coreGroup);

    // Outer Wireframe Icosahedron
    const outerGeo = new THREE.IcosahedronGeometry(1.48, 1);
    const outerMat = new THREE.MeshBasicMaterial({
      color: 0xf4d9a0,
      wireframe: true,
      transparent: true,
      opacity: 0.42,
    });
    const outerMesh = new THREE.Mesh(outerGeo, outerMat);
    coreGroup.add(outerMesh);

    // Inner Glowing Core
    const innerGeo = new THREE.OctahedronGeometry(0.84, 0);
    const innerMat = new THREE.MeshStandardMaterial({
      color: 0xc8792c,
      emissive: 0x8b4e18,
      emissiveIntensity: 0.55,
      metalness: 0.78,
      roughness: 0.24,
      flatShading: true,
    });
    const innerMesh = new THREE.Mesh(innerGeo, innerMat);
    coreGroup.add(innerMesh);

    // Orbital Ring
    const ringGeo = new THREE.TorusGeometry(1.92, 0.015, 16, 120);
    const ringMat = new THREE.MeshBasicMaterial({
      color: 0xf4d9a0,
      transparent: true,
      opacity: 0.58,
    });
    const ringMesh = new THREE.Mesh(ringGeo, ringMat);
    ringMesh.rotation.x = Math.PI * 0.34;
    ringMesh.rotation.y = Math.PI * 0.14;
    coreGroup.add(ringMesh);

    // Orbital Particle Cloud
    const particleCount = 110;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      const radius = 1.7 + Math.random() * 1.1;
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      positions[i * 3] = radius * Math.sin(phi) * Math.cos(theta);
      positions[i * 3 + 1] = radius * Math.sin(phi) * Math.sin(theta);
      positions[i * 3 + 2] = radius * Math.cos(phi);
    }
    const particlesGeo = new THREE.BufferGeometry();
    particlesGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particlesMat = new THREE.PointsMaterial({
      color: 0xf4d9a0,
      size: 0.044,
      transparent: true,
      opacity: 0.82,
    });
    const particleCloud = new THREE.Points(particlesGeo, particlesMat);
    coreGroup.add(particleCloud);

    // Mouse-reactive state
    let targetRotX = 0;
    let targetRotY = 0;
    let isDragging = false;
    let dragOffsetX = 0;
    let dragOffsetY = 0;
    let prevX = 0;
    let prevY = 0;

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    });

    window.addEventListener('pointerup', () => {
      isDragging = false;
    });

    window.addEventListener('pointermove', (e) => {
      if (isDragging) {
        dragOffsetY += (e.clientX - prevX) * 0.008;
        dragOffsetX += (e.clientY - prevY) * 0.008;
        prevX = e.clientX;
        prevY = e.clientY;
      } else {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        targetRotY = nx * 0.45;
        targetRotX = ny * 0.32;
      }
    });

    // Resize handling
    function handleResize() {
      const rect = canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height, false);
    }
    window.addEventListener('resize', handleResize);

    // Pause animation when tab is hidden or hero offscreen
    let isVisible = true;
    const observer = new IntersectionObserver(
      (entries) => {
        isVisible = entries[0].isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(canvas);

    const clock = new THREE.Clock();

    function animate() {
      requestAnimationFrame(animate);
      if (!isVisible || document.hidden) return;

      const t = clock.getElapsedTime();
      if (!prefersReducedMotion) {
        outerMesh.rotation.y = t * 0.24;
        outerMesh.rotation.x = t * 0.14;
        innerMesh.rotation.y = -t * 0.42;
        innerMesh.rotation.z = t * 0.28;
        ringMesh.rotation.z = t * 0.18;
        particleCloud.rotation.y = -t * 0.08;
        coreGroup.position.y = Math.sin(t * 1.4) * 0.08;
      }

      coreGroup.rotation.y += (targetRotY + dragOffsetY - coreGroup.rotation.y) * 0.06;
      coreGroup.rotation.x += (targetRotX + dragOffsetX - coreGroup.rotation.x) * 0.06;

      renderer.render(scene, camera);
    }

    animate();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initHeroThreeScene);
  } else {
    initHeroThreeScene();
  }
})();
