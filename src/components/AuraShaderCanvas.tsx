import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { soundEngine } from "../lib/soundEngine";

export type AuraShaderPreset = "celestial-vault" | "verdant-tide" | "aethel-prism";

export interface AuraShaderCanvasProps {
  preset?: AuraShaderPreset;
  cps?: number;
  className?: string;
  onClickCanvas?: (e: MouseEvent) => void;
}

export default function AuraShaderCanvas({
  preset = "celestial-vault",
  cps = 0,
  className = "",
  onClickCanvas,
}: AuraShaderCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mouseRef = useRef<{ x: number; y: number; normalizedX: number; normalizedY: number; velocity: number }>({
    x: 0,
    y: 0,
    normalizedX: 0,
    normalizedY: 0,
    velocity: 0,
  });
  const lastMouseTimeRef = useRef<number>(Date.now());
  const presetRef = useRef<AuraShaderPreset>(preset);
  const cpsRef = useRef<number>(cps);

  // Sync props to refs for high-frequency animation loop
  useEffect(() => {
    presetRef.current = preset;
  }, [preset]);

  useEffect(() => {
    cpsRef.current = cps;
  }, [cps]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene, Camera, Renderer Setup
    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x06070e, 0.025);

    const camera = new THREE.PerspectiveCamera(
      60,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 18;

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.2;
    container.appendChild(renderer.domElement);

    // Target background color for smooth THREE.Color.lerp()
    const currentBgColor = new THREE.Color(0x06070f);
    const targetBgColor = new THREE.Color(0x06070f);

    // =========================================================================
    // 2. PRESET 1: CELESTIAL VAULT (Twinkling Starfield & Crescent Moon Glow)
    // =========================================================================
    const celestialGroup = new THREE.Group();
    scene.add(celestialGroup);

    // 1500 Celestial Stars
    const starCount = 1200;
    const starGeometry = new THREE.BufferGeometry();
    const starPositions = new Float32Array(starCount * 3);
    const starColors = new Float32Array(starCount * 3);
    const starSizes = new Float32Array(starCount);

    const colorPalette = [
      new THREE.Color(0xffffff),
      new THREE.Color(0x38bdf8), // Cyan
      new THREE.Color(0xfbbf24), // Gold
      new THREE.Color(0xc084fc), // Soft purple
    ];

    for (let i = 0; i < starCount; i++) {
      starPositions[i * 3] = (Math.random() - 0.5) * 80;
      starPositions[i * 3 + 1] = (Math.random() - 0.5) * 60;
      starPositions[i * 3 + 2] = (Math.random() - 0.5) * 40 - 10;

      const chosenColor = colorPalette[Math.floor(Math.random() * colorPalette.length)];
      starColors[i * 3] = chosenColor.r;
      starColors[i * 3 + 1] = chosenColor.g;
      starColors[i * 3 + 2] = chosenColor.b;

      starSizes[i] = Math.random() * 2.5 + 1.0;
    }

    starGeometry.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
    starGeometry.setAttribute("color", new THREE.BufferAttribute(starColors, 3));
    starGeometry.setAttribute("size", new THREE.BufferAttribute(starSizes, 1));

    const starMaterial = new THREE.PointsMaterial({
      size: 1.8,
      vertexColors: true,
      transparent: true,
      opacity: 0.85,
      blending: THREE.AdditiveBlending,
    });
    const starPoints = new THREE.Points(starGeometry, starMaterial);
    celestialGroup.add(starPoints);

    // Glowing Crescent Moon Mesh
    const moonGeometry = new THREE.SphereGeometry(3.5, 32, 32);
    const moonMaterial = new THREE.MeshStandardMaterial({
      color: 0xfef3c7,
      emissive: 0xfbbf24,
      emissiveIntensity: 0.45,
      roughness: 0.8,
      metalness: 0.1,
    });
    const moonMesh = new THREE.Mesh(moonGeometry, moonMaterial);
    moonMesh.position.set(16, 9, -15);
    celestialGroup.add(moonMesh);

    // Moon Atmosphere Glow Halo
    const moonGlowGeo = new THREE.SphereGeometry(4.6, 24, 24);
    const moonGlowMat = new THREE.MeshBasicMaterial({
      color: 0xfde68a,
      transparent: true,
      opacity: 0.15,
      side: THREE.BackSide,
      blending: THREE.AdditiveBlending,
    });
    const moonGlow = new THREE.Mesh(moonGlowGeo, moonGlowMat);
    moonGlow.position.copy(moonMesh.position);
    celestialGroup.add(moonGlow);

    // =========================================================================
    // 3. PRESET 2: VERDANT TIDE (Fluid Wave Silk Geometry)
    // =========================================================================
    const verdantGroup = new THREE.Group();
    scene.add(verdantGroup);

    const waveWidth = 48;
    const waveHeight = 36;
    const waveSegW = 90;
    const waveSegH = 70;
    const waveGeometry = new THREE.PlaneGeometry(waveWidth, waveHeight, waveSegW, waveSegH);
    const posAttribute = waveGeometry.attributes.position;
    const originalPositions = posAttribute.array.slice();

    const waveMaterial = new THREE.MeshStandardMaterial({
      color: 0x0f766e, // Deep teal
      emissive: 0x042f2e,
      roughness: 0.25,
      metalness: 0.65,
      wireframe: false,
      side: THREE.DoubleSide,
    });
    const waveMesh = new THREE.Mesh(waveGeometry, waveMaterial);
    waveMesh.rotation.x = -Math.PI / 3;
    waveMesh.position.set(0, -5, -4);
    verdantGroup.add(waveMesh);

    // Accent Wireframe Wave Overlay
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0x2dd4bf,
      wireframe: true,
      transparent: true,
      opacity: 0.25,
    });
    const wireMesh = new THREE.Mesh(waveGeometry, wireMat);
    wireMesh.position.copy(waveMesh.position);
    wireMesh.rotation.copy(waveMesh.rotation);
    verdantGroup.add(wireMesh);

    // =========================================================================
    // 4. PRESET 3: AETHEL PRISM (Translucent 3D Glass Sphere & Pastel Glow)
    // =========================================================================
    const aethelGroup = new THREE.Group();
    scene.add(aethelGroup);

    const prismGeo = new THREE.IcosahedronGeometry(4.8, 4);
    const prismMat = new THREE.MeshPhysicalMaterial({
      color: 0xf472b6, // Pastel Rose
      emissive: 0x818cf8, // Indigo
      emissiveIntensity: 0.35,
      roughness: 0.1,
      metalness: 0.15,
      transmission: 0.85,
      ior: 1.5,
      thickness: 3.5,
      transparent: true,
      opacity: 0.9,
    });
    const prismMesh = new THREE.Mesh(prismGeo, prismMat);
    prismMesh.position.set(0, 0, 0);
    aethelGroup.add(prismMesh);

    // Outer Orbiting Pastel Rings
    const ringGeo = new THREE.TorusGeometry(7.2, 0.08, 16, 100);
    const ringMat1 = new THREE.MeshBasicMaterial({
      color: 0x38bdf8,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });
    const ring1 = new THREE.Mesh(ringGeo, ringMat1);
    ring1.rotation.x = Math.PI / 4;
    aethelGroup.add(ring1);

    const ringMat2 = new THREE.MeshBasicMaterial({
      color: 0xf472b6,
      transparent: true,
      opacity: 0.45,
      blending: THREE.AdditiveBlending,
    });
    const ring2 = new THREE.Mesh(ringGeo, ringMat2);
    ring2.rotation.y = Math.PI / 3;
    aethelGroup.add(ring2);

    // =========================================================================
    // 5. REACTIVE PARTICLE DUST (150 Organic Dust Particles clustering to cursor)
    // =========================================================================
    const dustCount = 150;
    const dustGeo = new THREE.BufferGeometry();
    const dustPositions = new Float32Array(dustCount * 3);
    const dustVelocities: { vx: number; vy: number; vz: number; baseSpeed: number }[] = [];

    for (let i = 0; i < dustCount; i++) {
      dustPositions[i * 3] = (Math.random() - 0.5) * 35;
      dustPositions[i * 3 + 1] = (Math.random() - 0.5) * 25;
      dustPositions[i * 3 + 2] = (Math.random() - 0.5) * 20;

      dustVelocities.push({
        vx: (Math.random() - 0.5) * 0.02,
        vy: (Math.random() - 0.5) * 0.02,
        vz: (Math.random() - 0.5) * 0.015,
        baseSpeed: Math.random() * 0.008 + 0.004,
      });
    }

    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPositions, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.8,
      transparent: true,
      opacity: 0.6,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Lights
    const ambientLight = new THREE.AmbientLight(0xffffff, 0.7);
    scene.add(ambientLight);

    const dirLight = new THREE.DirectionalLight(0xffffff, 1.2);
    dirLight.position.set(10, 20, 15);
    scene.add(dirLight);

    const pointLight = new THREE.PointLight(0x38bdf8, 2.5, 50);
    pointLight.position.set(-8, 5, 8);
    scene.add(pointLight);

    // Dynamic Burst Particles on click
    const burstParticles: { mesh: THREE.Mesh; vx: number; vy: number; vz: number; life: number }[] = [];

    // =========================================================================
    // 6. EVENT LISTENERS: MOUSE MOVE, CLICK, RESIZE
    // =========================================================================
    const handleMouseMove = (e: MouseEvent) => {
      const now = Date.now();
      const dt = Math.max(1, (now - lastMouseTimeRef.current) / 1000);
      const rect = container.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      const normX = (x / rect.width) * 2 - 1;
      const normY = -(y / rect.height) * 2 + 1;

      const dx = normX - mouseRef.current.normalizedX;
      const dy = normY - mouseRef.current.normalizedY;
      const velocity = Math.min(10, Math.sqrt(dx * dx + dy * dy) / dt);

      mouseRef.current = {
        x,
        y,
        normalizedX: normX,
        normalizedY: normY,
        velocity,
      };
      lastMouseTimeRef.current = now;
    };

    const handleClick = (e: MouseEvent) => {
      if (onClickCanvas) onClickCanvas(e);

      const targetPreset = presetRef.current;
      if (targetPreset === "aethel-prism") {
        soundEngine.playAuraHarmonic("positive", 0.6);
      } else {
        soundEngine.playScribeTick();
      }

      // Spawn 12 RGB burst particle sparks
      const isFast = cpsRef.current >= 2.5;
      const burstColors = isFast
        ? [0xec4899, 0xf59e0b, 0xa855f7, 0x10b981]
        : [0x38bdf8, 0x818cf8, 0xfbbf24];

      for (let i = 0; i < 12; i++) {
        const sparkGeo = new THREE.SphereGeometry(0.18, 8, 8);
        const colorHex = burstColors[Math.floor(Math.random() * burstColors.length)];
        const sparkMat = new THREE.MeshBasicMaterial({
          color: colorHex,
          transparent: true,
          opacity: 0.9,
          blending: THREE.AdditiveBlending,
        });
        const spark = new THREE.Mesh(sparkGeo, sparkMat);

        const worldX = mouseRef.current.normalizedX * 12;
        const worldY = mouseRef.current.normalizedY * 8;
        spark.position.set(worldX, worldY, 4);

        const angle = Math.random() * Math.PI * 2;
        const speed = (Math.random() * 0.2 + 0.1) * (isFast ? 1.8 : 1.0);

        burstParticles.push({
          mesh: spark,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          vz: (Math.random() - 0.5) * 0.15,
          life: 1.0,
        });
        scene.add(spark);
      }
    };

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
      renderer.setSize(w, h);
    };

    window.addEventListener("mousemove", handleMouseMove, { passive: true });
    container.addEventListener("click", handleClick);
    window.addEventListener("resize", handleResize);

    // =========================================================================
    // 7. ANIMATION RENDER LOOP (60FPS WebGL)
    // =========================================================================
    let clock = new THREE.Clock();
    let animFrameId: number;

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();
      const currentPreset = presetRef.current;
      const mouse = mouseRef.current;

      // 1. Camera Parallax Warp: shift camera based on mouse normalized coordinates
      camera.position.x += (mouse.normalizedX * 2.8 - camera.position.x) * 0.05;
      camera.position.y += (mouse.normalizedY * 2.0 - camera.position.y) * 0.05;
      camera.lookAt(0, 0, 0);

      // 2. Smooth Hex Color Lerp based on preset
      if (currentPreset === "celestial-vault") {
        targetBgColor.set(0x060714);
      } else if (currentPreset === "verdant-tide") {
        targetBgColor.set(0x031818);
      } else if (currentPreset === "aethel-prism") {
        targetBgColor.set(0x0f0b1a);
      }
      currentBgColor.lerp(targetBgColor, 0.05);
      scene.background = currentBgColor;

      // 3. Preset Visibility Crossfades
      const lerpSpeed = 0.08;
      celestialGroup.visible = currentPreset === "celestial-vault" || celestialGroup.position.y > -20;
      verdantGroup.visible = currentPreset === "verdant-tide" || verdantGroup.position.y > -20;
      aethelGroup.visible = currentPreset === "aethel-prism" || aethelGroup.position.y > -20;

      // Celestial Vault animation
      if (currentPreset === "celestial-vault") {
        starPoints.rotation.y = elapsedTime * 0.02;
        starPoints.rotation.x = elapsedTime * 0.008;
        moonMesh.rotation.y = elapsedTime * 0.05;
        celestialGroup.position.y = THREE.MathUtils.lerp(celestialGroup.position.y, 0, lerpSpeed);
      } else {
        celestialGroup.position.y = THREE.MathUtils.lerp(celestialGroup.position.y, -30, lerpSpeed);
      }

      // Verdant Tide Perlin-like Wave Vertex Displacement
      if (currentPreset === "verdant-tide") {
        verdantGroup.position.y = THREE.MathUtils.lerp(verdantGroup.position.y, 0, lerpSpeed);

        const pos = waveGeometry.attributes.position;
        const swellFactor = 1.0 + Math.min(2.5, mouse.velocity * 0.4) + (cpsRef.current > 2 ? 0.8 : 0);

        for (let i = 0; i < pos.count; i++) {
          const u = (originalPositions as Float32Array)[i * 3];
          const v = (originalPositions as Float32Array)[i * 3 + 1];

          // Compound sinusoidal displacement
          const waveZ =
            Math.sin(u * 0.35 + elapsedTime * 1.8) * 1.4 * swellFactor +
            Math.cos(v * 0.4 + elapsedTime * 1.2) * 1.1 +
            Math.sin((u + v) * 0.2 + elapsedTime * 2.2) * 0.6;

          pos.setZ(i, waveZ);
        }
        pos.needsUpdate = true;
        waveGeometry.computeVertexNormals();
      } else {
        verdantGroup.position.y = THREE.MathUtils.lerp(verdantGroup.position.y, -30, lerpSpeed);
      }

      // Aethel Prism Translucent Sphere & Orbiting Rings
      if (currentPreset === "aethel-prism") {
        aethelGroup.position.y = THREE.MathUtils.lerp(aethelGroup.position.y, 0, lerpSpeed);
        prismMesh.rotation.x = elapsedTime * 0.4;
        prismMesh.rotation.y = elapsedTime * 0.55;
        ring1.rotation.z = elapsedTime * 0.8;
        ring2.rotation.x = elapsedTime * 0.65;

        // Dynamic pulse on prism
        const scalePulse = 1.0 + Math.sin(elapsedTime * 3) * 0.05 + (cpsRef.current > 2 ? 0.15 : 0);
        prismMesh.scale.set(scalePulse, scalePulse, scalePulse);
      } else {
        aethelGroup.position.y = THREE.MathUtils.lerp(aethelGroup.position.y, -30, lerpSpeed);
      }

      // 4. Reactive Particle Dust (Organic drift & gentle cursor gravity cluster)
      const dustPos = dustGeo.attributes.position;
      const targetDustX = mouse.normalizedX * 10;
      const targetDustY = mouse.normalizedY * 7;

      for (let i = 0; i < dustCount; i++) {
        let px = dustPos.getX(i);
        let py = dustPos.getY(i);
        let pz = dustPos.getZ(i);

        const v = dustVelocities[i];
        px += v.vx + (targetDustX - px) * 0.003;
        py += v.vy + (targetDustY - py) * 0.003;
        pz += v.vz;

        if (Math.abs(px) > 22) px = -px * 0.9;
        if (Math.abs(py) > 16) py = -py * 0.9;
        if (Math.abs(pz) > 15) pz = -pz * 0.9;

        dustPos.setXYZ(i, px, py, pz);
      }
      dustPos.needsUpdate = true;

      // 5. Update Click Burst Particles
      for (let i = burstParticles.length - 1; i >= 0; i--) {
        const bp = burstParticles[i];
        bp.mesh.position.x += bp.vx;
        bp.mesh.position.y += bp.vy;
        bp.mesh.position.z += bp.vz;
        bp.life -= 0.035;

        const mat = bp.mesh.material as THREE.MeshBasicMaterial;
        mat.opacity = Math.max(0, bp.life);

        if (bp.life <= 0) {
          scene.remove(bp.mesh);
          bp.mesh.geometry.dispose();
          mat.dispose();
          burstParticles.splice(i, 1);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // Cleanup
    return () => {
      cancelAnimationFrame(animFrameId);
      window.removeEventListener("mousemove", handleMouseMove);
      container.removeEventListener("click", handleClick);
      window.removeEventListener("resize", handleResize);

      // Dispose Geometries and Materials
      starGeometry.dispose();
      starMaterial.dispose();
      moonGeometry.dispose();
      moonMaterial.dispose();
      waveGeometry.dispose();
      waveMaterial.dispose();
      prismGeo.dispose();
      prismMat.dispose();
      dustGeo.dispose();
      dustMat.dispose();

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={containerRef}
      className={`relative w-full h-full min-h-[420px] sm:min-h-[520px] rounded-[36px] overflow-hidden touch-none ${className}`}
    />
  );
}
