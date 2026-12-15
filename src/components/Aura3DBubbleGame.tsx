import React, { useEffect, useRef, useState, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import * as THREE from "three";
import { 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Compass, 
  CheckCircle2, 
  Flame, 
  Zap, 
  ShieldAlert, 
  ArrowRight,
  Radio,
  Eye,
  Crosshair
} from "lucide-react";
import { soundEngine } from "../lib/soundEngine";
import { useResonance } from "../context/ResonanceContext";

export interface BubbleColorDef {
  key: "cyan" | "pink" | "amber" | "emerald" | "violet";
  name: string;
  hex: number;
  cssColor: string;
  emissiveHex: number;
  emoji: string;
}

export const BUBBLE_COLORS: BubbleColorDef[] = [
  { key: "cyan", name: "Electric Cyan", hex: 0x06b6d4, cssColor: "#06b6d4", emissiveHex: 0x0891b2, emoji: "💎" },
  { key: "pink", name: "Neon Pink", hex: 0xf43f5e, cssColor: "#f43f5e", emissiveHex: 0xe11d48, emoji: "🌸" },
  { key: "amber", name: "Solar Amber", hex: 0xf59e0b, cssColor: "#f59e0b", emissiveHex: 0xd97706, emoji: "☀️" },
  { key: "emerald", name: "Emerald Green", hex: 0x10b981, cssColor: "#10b981", emissiveHex: 0x059669, emoji: "🌿" },
  { key: "violet", name: "Royal Violet", hex: 0x8b5cf6, cssColor: "#8b5cf6", emissiveHex: 0x7c3aed, emoji: "🔮" },
];

export interface Aura3DBubbleGameProps {
  onAllCleared?: () => void;
  className?: string;
}

export default function Aura3DBubbleGame({
  onAllCleared,
  className = ""
}: Aura3DBubbleGameProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const { triggerSanctuaryPulse } = useResonance();

  // Speed controls: 0.5x, 1.0x, 2.0x
  const [orbitSpeedMultiplier, setOrbitSpeedMultiplier] = useState<number>(1.0);

  // Universal 432Hz Solfeggio Audio State
  const [is432HzPlaying, setIs432HzPlaying] = useState<boolean>(false);

  // Game state
  const [colorSequence, setColorSequence] = useState<BubbleColorDef[]>([]);
  const [currentColorIndex, setCurrentColorIndex] = useState<number>(0);
  const [remainingByColor, setRemainingByColor] = useState<Record<string, number>>({});
  const [totalPopped, setTotalPopped] = useState<number>(0);
  const [isVictory, setIsVictory] = useState<boolean>(false);
  const [lockoutAlert, setLockoutAlert] = useState<{ active: boolean; message: string }>({
    active: false,
    message: ""
  });

  // Active target color
  const currentTargetColor = useMemo(() => {
    if (colorSequence.length === 0 || currentColorIndex >= colorSequence.length) return null;
    return colorSequence[currentColorIndex];
  }, [colorSequence, currentColorIndex]);

  // Three.js instances ref
  const sceneRef = useRef<THREE.Scene | null>(null);
  const cameraRef = useRef<THREE.PerspectiveCamera | null>(null);
  const rendererRef = useRef<THREE.WebGLRenderer | null>(null);
  const clusterGroupRef = useRef<THREE.Group | null>(null);
  const bubblesMeshMap = useRef<Map<THREE.Mesh, { id: number; colorKey: string; baseScale: number; pulseOffset: number }>>(new Map());
  const burstParticlesList = useRef<{ points: THREE.Points; velocities: Float32Array; life: number }[]>([]);

  // Drag & rotation controls
  const isDraggingRef = useRef<boolean>(false);
  const prevMousePosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rotationVelocityRef = useRef<{ x: number; y: number }>({ x: 0, y: 0.003 });
  const targetRotationRef = useRef<{ x: number; y: number }>({ x: 0.2, y: 0 });

  // Re-seed 3D Orbit Cluster
  const init3DGameCluster = () => {
    if (!sceneRef.current || !clusterGroupRef.current) return;

    // Clear existing meshes
    const group = clusterGroupRef.current;
    while (group.children.length > 0) {
      const obj = group.children[0];
      group.remove(obj);
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) {
          obj.material.forEach(m => m.dispose());
        } else {
          obj.material.dispose();
        }
      }
    }
    bubblesMeshMap.current.clear();

    // Pick 4 or 5 colors for sequence
    const shuffledColors = [...BUBBLE_COLORS].sort(() => Math.random() - 0.5);
    setColorSequence(shuffledColors);
    setCurrentColorIndex(0);
    setIsVictory(false);
    setTotalPopped(0);

    const counts: Record<string, number> = {};
    shuffledColors.forEach(c => { counts[c.key] = 0; });

    // Spawn 22-26 Glossy 3D Spheres in a 360° spherical orbital cloud
    const sphereCount = 24;
    const baseSphereGeo = new THREE.SphereGeometry(1.2, 32, 32);

    for (let i = 0; i < sphereCount; i++) {
      const colorDef = shuffledColors[i % shuffledColors.length];
      counts[colorDef.key] = (counts[colorDef.key] || 0) + 1;

      // Premium Glassy Physical Material with High Clarity & Neon Glow
      const sphereMat = new THREE.MeshPhysicalMaterial({
        color: colorDef.hex,
        emissive: colorDef.emissiveHex,
        emissiveIntensity: 0.75,
        roughness: 0.08,
        metalness: 0.1,
        transmission: 0.6,
        ior: 1.45,
        thickness: 1.8,
        transparent: true,
        opacity: 0.95,
        clearcoat: 0.9,
        clearcoatRoughness: 0.1,
      });

      const sphereMesh = new THREE.Mesh(baseSphereGeo.clone(), sphereMat);

      // Fibonacci sphere distribution for uniform 360° spherical orbit
      const phi = Math.acos(-1 + (2 * i) / sphereCount);
      const theta = Math.sqrt(sphereCount * Math.PI) * phi;
      const radius = 6.8 + (Math.random() - 0.5) * 2.2;

      sphereMesh.position.set(
        radius * Math.cos(theta) * Math.sin(phi),
        radius * Math.sin(theta) * Math.sin(phi),
        radius * Math.cos(phi)
      );

      const randomScale = 0.85 + Math.random() * 0.35;
      sphereMesh.scale.set(randomScale, randomScale, randomScale);

      group.add(sphereMesh);
      bubblesMeshMap.current.set(sphereMesh, {
        id: i,
        colorKey: colorDef.key,
        baseScale: randomScale,
        pulseOffset: Math.random() * Math.PI * 2,
      });
    }

    setRemainingByColor(counts);
    triggerSanctuaryPulse(shuffledColors[0].cssColor);
    soundEngine.playAuraHarmonic("positive", 0.7);
  };

  // Setup Three.js Scene
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // 1. Scene & Camera
    const scene = new THREE.Scene();
    sceneRef.current = scene;

    const camera = new THREE.PerspectiveCamera(
      55,
      container.clientWidth / container.clientHeight,
      0.1,
      1000
    );
    camera.position.z = 17;
    cameraRef.current = camera;

    // 2. High-Clarity WebGL Renderer
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: "high-performance",
    });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.35;
    container.appendChild(renderer.domElement);
    rendererRef.current = renderer;

    // 3. Ultra-Bright Lighting (1.8 Ambient + Dual Gold/White Directional Highlights)
    const ambientLight = new THREE.AmbientLight(0xffffff, 1.8);
    scene.add(ambientLight);

    const dirLight1 = new THREE.DirectionalLight(0xffffff, 2.2);
    dirLight1.position.set(12, 18, 15);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0xfef08a, 1.6); // Warm gold highlight
    dirLight2.position.set(-15, -12, 10);
    scene.add(dirLight2);

    const coreLight = new THREE.PointLight(0x38bdf8, 2.5, 40);
    coreLight.position.set(0, 0, 0);
    scene.add(coreLight);

    // 4. Central 3D Core Halo & Cluster Group
    const clusterGroup = new THREE.Group();
    scene.add(clusterGroup);
    clusterGroupRef.current = clusterGroup;

    // Central glowing anchor nucleus
    const nucleusGeo = new THREE.SphereGeometry(1.8, 24, 24);
    const nucleusMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      transparent: true,
      opacity: 0.15,
      wireframe: true,
    });
    const nucleus = new THREE.Mesh(nucleusGeo, nucleusMat);
    clusterGroup.add(nucleus);

    // Background Dust Sparkles
    const dustCount = 120;
    const dustGeo = new THREE.BufferGeometry();
    const dustPos = new Float32Array(dustCount * 3);
    for (let i = 0; i < dustCount; i++) {
      dustPos[i * 3] = (Math.random() - 0.5) * 35;
      dustPos[i * 3 + 1] = (Math.random() - 0.5) * 25;
      dustPos[i * 3 + 2] = (Math.random() - 0.5) * 20;
    }
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
    const dustMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.9,
      transparent: true,
      opacity: 0.5,
      blending: THREE.AdditiveBlending,
    });
    const dustPoints = new THREE.Points(dustGeo, dustMat);
    scene.add(dustPoints);

    // Initialize the bubbles
    init3DGameCluster();

    // 5. Mouse Drag & 360° Rotation Handlers
    const handleMouseDown = (e: MouseEvent) => {
      isDraggingRef.current = true;
      prevMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDraggingRef.current) return;
      const dx = e.clientX - prevMousePosRef.current.x;
      const dy = e.clientY - prevMousePosRef.current.y;

      targetRotationRef.current.y += dx * 0.008;
      targetRotationRef.current.x += dy * 0.008;

      prevMousePosRef.current = { x: e.clientX, y: e.clientY };
    };

    const handleMouseUp = () => {
      isDraggingRef.current = false;
    };

    // Touch Support for Mobile 360° Drag
    const handleTouchStart = (e: TouchEvent) => {
      if (e.touches.length === 1) {
        isDraggingRef.current = true;
        prevMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (!isDraggingRef.current || e.touches.length !== 1) return;
      const dx = e.touches[0].clientX - prevMousePosRef.current.x;
      const dy = e.touches[0].clientY - prevMousePosRef.current.y;

      targetRotationRef.current.y += dx * 0.009;
      targetRotationRef.current.x += dy * 0.009;

      prevMousePosRef.current = { x: e.touches[0].clientX, y: e.touches[0].clientY };
    };

    const handleTouchEnd = () => {
      isDraggingRef.current = false;
    };

    container.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    container.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchmove", handleTouchMove, { passive: true });
    window.addEventListener("touchend", handleTouchEnd);

    // 6. Window Resize
    const handleResize = () => {
      if (!container || !camera || !renderer) return;
      const w = container.clientWidth;
      const h = container.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, window.innerWidth < 768 ? 1.5 : 2));
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // 7. Animation Loop
    let animId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const elapsed = clock.getElapsedTime();

      // Continuous gentle auto-orbiting adjusted by orbitSpeedMultiplier
      if (!isDraggingRef.current) {
        targetRotationRef.current.y += 0.004 * orbitSpeedMultiplier;
      }

      if (clusterGroupRef.current) {
        // Smooth rotational lerp
        clusterGroupRef.current.rotation.y = THREE.MathUtils.lerp(
          clusterGroupRef.current.rotation.y,
          targetRotationRef.current.y,
          0.08
        );
        clusterGroupRef.current.rotation.x = THREE.MathUtils.lerp(
          clusterGroupRef.current.rotation.x,
          targetRotationRef.current.x,
          0.08
        );
      }

      // Gentle pulsing of bubbles
      bubblesMeshMap.current.forEach((data, mesh) => {
        const pulse = 1.0 + Math.sin(elapsed * 2.5 + data.pulseOffset) * 0.06;
        const scale = data.baseScale * pulse;
        mesh.scale.set(scale, scale, scale);
      });

      // Update Burst Particles
      for (let i = burstParticlesList.current.length - 1; i >= 0; i--) {
        const burst = burstParticlesList.current[i];
        const pos = burst.points.geometry.attributes.position as THREE.BufferAttribute;
        const vel = burst.velocities;

        for (let j = 0; j < pos.count; j++) {
          pos.setXYZ(
            j,
            pos.getX(j) + vel[j * 3],
            pos.getY(j) + vel[j * 3 + 1],
            pos.getZ(j) + vel[j * 3 + 2]
          );
        }
        pos.needsUpdate = true;
        burst.life -= 0.035;

        const mat = burst.points.material as THREE.PointsMaterial;
        mat.opacity = Math.max(0, burst.life);

        if (burst.life <= 0) {
          scene.remove(burst.points);
          burst.points.geometry.dispose();
          mat.dispose();
          burstParticlesList.current.splice(i, 1);
        }
      }

      nucleus.rotation.y = elapsed * 0.4;
      dustPoints.rotation.y = elapsed * 0.02;

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      container.removeEventListener("mousedown", handleMouseDown);
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      container.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("resize", handleResize);

      if (container.contains(renderer.domElement)) {
        container.removeChild(renderer.domElement);
      }
      renderer.dispose();
    };
  }, [orbitSpeedMultiplier]);

  // Trigger ASMR Spherical Particle Burst Visual FX
  const spawnBubbleBurst = (pos: THREE.Vector3, colorHex: number) => {
    if (!sceneRef.current) return;
    const particleCount = 28;
    const geo = new THREE.BufferGeometry();
    const positions = new Float32Array(particleCount * 3);
    const velocities = new Float32Array(particleCount * 3);

    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = pos.x;
      positions[i * 3 + 1] = pos.y;
      positions[i * 3 + 2] = pos.z;

      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(Math.random() * 2 - 1);
      const speed = Math.random() * 0.22 + 0.08;

      velocities[i * 3] = speed * Math.sin(phi) * Math.cos(theta);
      velocities[i * 3 + 1] = speed * Math.sin(phi) * Math.sin(theta);
      velocities[i * 3 + 2] = speed * Math.cos(phi);
    }

    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    const mat = new THREE.PointsMaterial({
      color: colorHex,
      size: 0.7,
      transparent: true,
      opacity: 0.95,
      blending: THREE.AdditiveBlending,
    });

    const points = new THREE.Points(geo, mat);
    sceneRef.current.add(points);
    burstParticlesList.current.push({ points, velocities, life: 1.0 });
  };

  // Color-Locked Raycasting Click Handler
  const handleCanvasClick = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !cameraRef.current || !clusterGroupRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const mouseX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    const mouseY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    const raycaster = new THREE.Raycaster();
    raycaster.setFromCamera(new THREE.Vector2(mouseX, mouseY), cameraRef.current);

    const meshes = Array.from(bubblesMeshMap.current.keys());
    const intersects = raycaster.intersectObjects(meshes, false);

    if (intersects.length > 0) {
      const hitMesh = intersects[0].object as THREE.Mesh;
      const data = bubblesMeshMap.current.get(hitMesh);

      if (!data || !currentTargetColor) return;

      // Check Color Lock Rule
      if (data.colorKey === currentTargetColor.key) {
        // VALID CLICK: Satisfying ASMR Bubble Pop
        soundEngine.playBubblePopASMR(1.0 + Math.random() * 0.3);
        triggerSanctuaryPulse(currentTargetColor.cssColor);

        // Get world position for burst particle FX
        const worldPos = new THREE.Vector3();
        hitMesh.getWorldPosition(worldPos);
        spawnBubbleBurst(worldPos, currentTargetColor.hex);

        // Remove from Three.js scene
        clusterGroupRef.current.remove(hitMesh);
        hitMesh.geometry.dispose();
        if (Array.isArray(hitMesh.material)) {
          hitMesh.material.forEach(m => m.dispose());
        } else {
          hitMesh.material.dispose();
        }
        bubblesMeshMap.current.delete(hitMesh);

        // Update counts
        setTotalPopped(prev => prev + 1);
        const nextRemaining = { ...remainingByColor };
        nextRemaining[currentTargetColor.key] = Math.max(0, (nextRemaining[currentTargetColor.key] || 1) - 1);
        setRemainingByColor(nextRemaining);

        // If all bubbles of current target color are cleared, advance sequence!
        if (nextRemaining[currentTargetColor.key] === 0) {
          const nextIndex = currentColorIndex + 1;
          if (nextIndex < colorSequence.length) {
            setCurrentColorIndex(nextIndex);
            soundEngine.playHaloChime();
            triggerSanctuaryPulse(colorSequence[nextIndex].cssColor);
          } else {
            // ALL CLEARED VICTORY!
            setIsVictory(true);
            soundEngine.playHaloChime();
            triggerSanctuaryPulse("#10b981");
            if (onAllCleared) onAllCleared();
          }
        }
      } else {
        // INVALID CLICK: Lockout Red Flash & Buzz
        soundEngine.playLockoutBuzz();
        const clickedDef = BUBBLE_COLORS.find(c => c.key === data.colorKey);
        setLockoutAlert({
          active: true,
          message: `LOCKED OUT: Please pop ${currentTargetColor.name.toUpperCase()} bubbles first! (Orbit 360° to find them)`
        });
        setTimeout(() => {
          setLockoutAlert({ active: false, message: "" });
        }, 1600);
      }
    }
  };

  // Toggle 432Hz Solfeggio Tone
  const handleToggle432Hz = () => {
    const isNowActive = soundEngine.toggleSolfeggio432Hz();
    setIs432HzPlaying(isNowActive);
    triggerSanctuaryPulse(isNowActive ? "#8b5cf6" : "#fbbf24");
  };

  return (
    <div className={`w-full space-y-6 select-none ${className}`}>
      
      {/* ========================================================================= */}
      {/* 1. TOP HEADER & UNIVERSAL 432HZ SOLFEGGIO AUDIO BAR                       */}
      {/* ========================================================================= */}
      <div className="p-6 sm:p-7 rounded-[36px] backdrop-blur-3xl bg-black/80 border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] flex flex-col md:flex-row items-start md:items-center justify-between gap-5 relative overflow-hidden">
        
        {/* Ambient Top Tone Shimmer */}
        <div 
          className="absolute top-0 right-1/4 w-72 h-32 rounded-full blur-3xl pointer-events-none opacity-20 transition-all duration-700"
          style={{ background: currentTargetColor ? currentTargetColor.cssColor : "#8b5cf6" }}
        />

        <div className="space-y-1.5 z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-purple-500/20 border border-purple-400/40 text-[9px] font-mono font-bold text-purple-300 uppercase tracking-widest flex items-center gap-1.5 shadow-sm">
              <Sparkles className="w-3.5 h-3.5 text-purple-300 animate-spin" style={{ animationDuration: "10s" }} />
              3D ORBITAL COLOR-LOCK CALIBRATION
            </span>
            <span className="text-[10px] font-mono text-stone-400">
              360° SPHERICAL CLUSTER
            </span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black text-white uppercase tracking-tight">
            Orb Dissolve • 3D Spherical Bubbles
          </h2>
          <p className="text-xs text-stone-300 font-light">
            Rotate the 3D space 360° to locate and pop all target-colored bubbles. No timers — calibrate at your own restorative pace.
          </p>
        </div>

        {/* 432Hz Solfeggio Master Toggle & Speed Presets */}
        <div className="flex flex-wrap items-center gap-3 z-10 w-full md:w-auto">
          
          {/* Prominent 432Hz Header Switch matching Reflecting Space */}
          <button
            onClick={handleToggle432Hz}
            className={`px-4 py-2.5 min-h-[44px] rounded-full border text-xs font-mono font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg ${
              is432HzPlaying
                ? "bg-purple-500/30 border-purple-400/60 text-purple-200 shadow-[0_0_25px_rgba(168,85,247,0.4)]"
                : "bg-white/5 hover:bg-white/10 border-white/15 text-stone-300"
            }`}
          >
            {is432HzPlaying ? <Volume2 className="w-4 h-4 text-purple-300 animate-pulse" /> : <VolumeX className="w-4 h-4 text-stone-400" />}
            <span>432Hz Solfeggio {is432HzPlaying ? "ACTIVE" : "OFF"}</span>
          </button>

          {/* Speed Presets */}
          <div className="flex items-center gap-1 p-1 rounded-2xl bg-black/60 border border-white/10">
            <button
              onClick={() => {
                soundEngine.playScribeTick();
                setOrbitSpeedMultiplier(0.5);
              }}
              className={`px-2.5 py-1.5 min-h-[38px] rounded-xl text-[10px] font-mono transition-all cursor-pointer ${
                orbitSpeedMultiplier === 0.5 ? "bg-white/20 text-white font-bold" : "text-stone-400 hover:text-stone-200"
              }`}
            >
              0.5x Slow
            </button>
            <button
              onClick={() => {
                soundEngine.playScribeTick();
                setOrbitSpeedMultiplier(1.0);
              }}
              className={`px-2.5 py-1.5 min-h-[38px] rounded-xl text-[10px] font-mono transition-all cursor-pointer ${
                orbitSpeedMultiplier === 1.0 ? "bg-white/20 text-white font-bold" : "text-stone-400 hover:text-stone-200"
              }`}
            >
              1.0x Normal
            </button>
            <button
              onClick={() => {
                soundEngine.playScribeTick();
                setOrbitSpeedMultiplier(2.0);
              }}
              className={`px-2.5 py-1.5 min-h-[38px] rounded-xl text-[10px] font-mono transition-all cursor-pointer ${
                orbitSpeedMultiplier === 2.0 ? "bg-white/20 text-white font-bold" : "text-stone-400 hover:text-stone-200"
              }`}
            >
              2.0x Fast
            </button>
          </div>

          <button
            onClick={() => init3DGameCluster()}
            className="p-2.5 min-w-[44px] min-h-[44px] flex items-center justify-center rounded-full bg-white/5 hover:bg-white/10 border border-white/15 text-stone-300 hover:text-white transition-all cursor-pointer"
            title="Re-seed 3D Orbit Cluster"
          >
            <RotateCcw className="w-4 h-4" />
          </button>

        </div>

      </div>

      {/* ========================================================================= */}
      {/* 2. 3D WEBGL INTERACTIVE CANVAS & COLOR TARGET HUD                         */}
      {/* ========================================================================= */}
      <div className="relative w-full rounded-[36px] overflow-hidden border border-white/10 shadow-[0_0_50px_rgba(0,0,0,0.9)] bg-[#04050a] min-h-[440px] sm:min-h-[540px]">
        
        {/* Three.js Canvas Container with 360° Drag Cursor */}
        <div
          ref={containerRef}
          onClick={handleCanvasClick}
          className="absolute inset-0 cursor-grab active:cursor-grabbing z-0 touch-none"
        />

        {/* Floating Glassmorphic HUD Overlays */}
        <div className="relative z-10 p-4 sm:p-8 flex flex-col justify-between min-h-[440px] sm:min-h-[540px] pointer-events-none">
          
          {/* Top Target Badge Bar */}
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pointer-events-auto">
            
            {/* ACTIVE COLOR TARGET INDICATOR */}
            {currentTargetColor && !isVictory ? (
              <motion.div
                key={currentTargetColor.key}
                initial={{ scale: 0.9, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                className="px-5 py-3 rounded-2xl backdrop-blur-2xl border flex items-center gap-3 shadow-2xl"
                style={{
                  background: `rgba(0, 0, 0, 0.75)`,
                  borderColor: currentTargetColor.cssColor,
                  boxShadow: `0 0 30px ${currentTargetColor.cssColor}40`
                }}
              >
                <div 
                  className="w-9 h-9 rounded-xl flex items-center justify-center text-lg shadow-md animate-pulse"
                  style={{ background: currentTargetColor.cssColor }}
                >
                  {currentTargetColor.emoji}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[9px] font-mono uppercase tracking-widest text-stone-300 font-bold block">
                      ACTIVE LOCK TARGET
                    </span>
                    <span className="text-[10px] font-mono font-bold px-2 py-0.2 rounded-full border text-white" style={{ background: currentTargetColor.cssColor + "40", borderColor: currentTargetColor.cssColor }}>
                      {remainingByColor[currentTargetColor.key] || 0} REMAINING
                    </span>
                  </div>
                  <span className="text-sm font-black uppercase text-white tracking-wide">
                    🎯 POP {currentTargetColor.name.toUpperCase()} ONLY
                  </span>
                </div>
              </motion.div>
            ) : null}

            {/* Popped Counter & 360 Guidance */}
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 rounded-2xl bg-black/70 border border-white/15 backdrop-blur-md text-right">
                <span className="text-[8px] font-mono text-stone-400 uppercase tracking-widest block">
                  BUBBLES DISSOLVED
                </span>
                <span className="text-sm font-mono font-bold text-amber-300">
                  {totalPopped} pops
                </span>
              </div>
            </div>

          </div>

          {/* Center Lockout Warning Banner */}
          <AnimatePresence>
            {lockoutAlert.active && (
              <motion.div
                initial={{ opacity: 0, y: 15, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -15, scale: 0.95 }}
                className="self-center p-4 rounded-2xl bg-rose-950/80 border border-rose-500/70 text-rose-200 text-xs font-mono font-bold flex items-center gap-2.5 shadow-[0_0_35px_rgba(244,63,94,0.5)] backdrop-blur-xl pointer-events-auto"
              >
                <ShieldAlert className="w-4 h-4 text-rose-400 animate-bounce" />
                <span>{lockoutAlert.message}</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Victory Overlay if all cleared */}
          <AnimatePresence>
            {isVictory && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="self-center max-w-md p-8 rounded-3xl bg-black/90 border border-emerald-400/60 text-center space-y-4 shadow-[0_0_60px_rgba(16,185,129,0.4)] backdrop-blur-2xl pointer-events-auto"
              >
                <div className="w-16 h-16 rounded-3xl bg-emerald-500/20 border border-emerald-400/40 text-emerald-300 flex items-center justify-center mx-auto text-3xl shadow-[0_0_30px_rgba(16,185,129,0.5)]">
                  ✨
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-300 font-bold px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-400/30">
                    HARMONIC EQUILIBRIUM ACHIEVED
                  </span>
                  <h3 className="text-2xl font-black text-white uppercase tracking-tight">
                    Cluster Fully Cleared!
                  </h3>
                  <p className="text-xs text-stone-300 font-light">
                    All 3D bubbles dissolved across all harmonic spectrums. Your autonomic resonance is balanced.
                  </p>
                </div>

                <button
                  onClick={() => init3DGameCluster()}
                  className="px-6 py-3 rounded-full bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-300 text-stone-950 font-bold text-xs uppercase tracking-wider shadow-[0_0_30px_rgba(16,185,129,0.5)] hover:scale-105 transition-all cursor-pointer flex items-center justify-center gap-2 mx-auto"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  <span>Re-seed 3D Orbit Cluster</span>
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Bottom Guidance & Rotation Helper */}
          <div className="flex items-center justify-between border-t border-white/10 pt-3 text-[10px] font-mono text-stone-400 pointer-events-auto">
            <div className="flex items-center gap-2">
              <Compass className="w-3.5 h-3.5 text-cyan-300 animate-spin" style={{ animationDuration: "14s" }} />
              <span>Drag / Swipe anywhere to rotate 360° in 3D orbit space</span>
            </div>

            <span>
              ASMR Acoustic Bubble Pops Active
            </span>
          </div>

        </div>

      </div>

    </div>
  );
}
