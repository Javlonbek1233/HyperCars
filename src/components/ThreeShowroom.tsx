import React, { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { Supercar } from "../types";

interface ThreeShowroomProps {
  car: Supercar;
  selectedColor: string; // hex
  selectedAccent: string; // hex
  selectedNeon: string; // hex
  selectedWheel: string;
  hasSpoiler: boolean;
  carbonPackage: boolean;
}

export default function ThreeShowroom({
  car,
  selectedColor,
  selectedAccent,
  selectedNeon,
  selectedWheel,
  hasSpoiler,
  carbonPackage,
}: ThreeShowroomProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [isRotating, setIsRotating] = useState<boolean>(true);
  const [engineActive, setEngineActive] = useState<boolean>(true);

  // Keep references to WebGL objects to update them on prop changes
  const bodyMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const accentMaterialRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const neonLightRef = useRef<THREE.PointLight | null>(null);
  const underglowMeshRef = useRef<THREE.Mesh | null>(null);
  const spoilerGroupRef = useRef<THREE.Group | null>(null);
  const carbonMaterialsRef = useRef<THREE.MeshStandardMaterial[]>([]);
  const wheelGroup1Ref = useRef<THREE.Group | null>(null);
  const wheelGroup2Ref = useRef<THREE.Group | null>(null);
  const wheelGroup3Ref = useRef<THREE.Group | null>(null);
  const wheelGroup4Ref = useRef<THREE.Group | null>(null);

  // Mouse interaction variables
  const isDragging = useRef<boolean>(false);
  const previousMousePosition = useRef({ x: 0, y: 0 });
  const rotationAngleY = useRef<number>(0);
  const rotationAngleX = useRef<number>(0.2); // slight incline

  useEffect(() => {
    if (!containerRef.current) return;

    const width = containerRef.current.clientWidth || 800;
    const height = containerRef.current.clientHeight || 500;

    // 1. Scene setup with dark cyber grid theme
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x060608);
    scene.fog = new THREE.FogExp2(0x060608, 0.08);

    // 2. Camera setup facing the car
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 2.2, 5.8);

    // 3. Renderer setup
    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    // Clear previous canvas
    containerRef.current.innerHTML = "";
    containerRef.current.appendChild(renderer.domElement);

    // 4. Lights: Cinematic studio rig
    const ambientLight = new THREE.AmbientLight(0x0a0a0f, 0.6);
    scene.add(ambientLight);

    // Dynamic direct sunlight
    const dirLight1 = new THREE.DirectionalLight(0xff003c, 1.2); // Neon red glow side
    dirLight1.position.set(5, 5, 2);
    scene.add(dirLight1);

    const dirLight2 = new THREE.DirectionalLight(0x00d2ff, 0.8); // Cyber blue cold fill
    dirLight2.position.set(-5, 4, -3);
    scene.add(dirLight2);

    const topSpotlight = new THREE.SpotLight(0xffffff, 2.5);
    topSpotlight.position.set(0, 6, 0);
    topSpotlight.angle = Math.PI / 4;
    topSpotlight.penumbra = 0.8;
    topSpotlight.castShadow = true;
    scene.add(topSpotlight);

    // Real-time dynamic point light for underglow neon reflecting on road
    const neonPointLight = new THREE.PointLight(new THREE.Color(selectedNeon).getHex(), 3.5, 3);
    neonPointLight.position.set(0, 0.1, 0);
    scene.add(neonPointLight);
    neonLightRef.current = neonPointLight;

    // 5. Grid helper + circular pad decoration
    const gridHelper = new THREE.GridHelper(24, 24, 0xff003c, 0x1f1f2e);
    gridHelper.position.y = -0.5;
    if (Array.isArray(gridHelper.material)) {
      gridHelper.material.forEach((mat) => {
        mat.transparent = true;
        mat.opacity = 0.25;
      });
    } else {
      gridHelper.material.transparent = true;
      gridHelper.material.opacity = 0.25;
    }
    scene.add(gridHelper);

    // Dynamic platform disc
    const discGeo = new THREE.RingGeometry(2.2, 2.25, 48);
    const discMat = new THREE.MeshBasicMaterial({
      color: 0xff003c,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.3,
    });
    const platformRing = new THREE.Mesh(discGeo, discMat);
    platformRing.rotation.x = Math.PI / 2;
    platformRing.position.y = -0.49;
    scene.add(platformRing);

    // Outer cybernetic ring
    const discGeo2 = new THREE.RingGeometry(2.7, 2.72, 64);
    const discMat2 = new THREE.MeshBasicMaterial({
      color: new THREE.Color(selectedNeon).getHex(),
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.2,
    });
    const platformRing2 = new THREE.Mesh(discGeo2, discMat2);
    platformRing2.rotation.x = Math.PI / 2;
    platformRing2.position.y = -0.49;
    scene.add(platformRing2);
    underglowMeshRef.current = platformRing2;

    // 6. BUILD HIGH-FIDELITY PROCEDURAL SUPERCAR GROUP
    const carGroup = new THREE.Group();

    // Reusable Materials
    const bodyMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(selectedColor).getHex(),
      roughness: 0.12,
      metalness: 0.9,
    });
    bodyMaterialRef.current = bodyMat;

    const accentMat = new THREE.MeshStandardMaterial({
      color: new THREE.Color(selectedAccent).getHex(),
      roughness: 0.2,
      metalness: 0.8,
    });
    accentMaterialRef.current = accentMat;

    const carbonMat = new THREE.MeshStandardMaterial({
      color: carbonPackage ? 0x16161a : 0x4f4f5f,
      roughness: carbonPackage ? 0.45 : 0.2,
      metalness: carbonPackage ? 0.38 : 0.8,
    });
    if (carbonPackage) {
      carbonMaterialsRef.current.push(carbonMat);
    }

    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x111122,
      roughness: 0.05,
      metalness: 0.95,
      transparent: true,
      opacity: 0.85,
    });

    const jetFlameMat = new THREE.MeshBasicMaterial({
      color: new THREE.Color(selectedNeon).getHex(),
      transparent: true,
      opacity: 0.8,
    });

    // --- CAR SUB-COMPONENTS ENGINE BUILD ---
    
    // Chassis/Chamber platform (Base underbelly)
    const baseGeo = new THREE.BoxGeometry(1.2, 0.15, 3.4);
    const baseMesh = new THREE.Mesh(baseGeo, carbonMat);
    baseMesh.position.y = -0.15;
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    carGroup.add(baseMesh);

    // Main wedge nose cockpit (Aerodynamic Front body)
    const frontBodyGeo = new THREE.BoxGeometry(1.15, 0.3, 1.4);
    // Shearing / sloping front nose
    const pos = frontBodyGeo.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      const y = pos.getY(i);
      // Slope forward
      if (z > 0) {
        pos.setY(i, y - 0.15);
      }
    }
    frontBodyGeo.computeVertexNormals();
    const frontBodyMesh = new THREE.Mesh(frontBodyGeo, bodyMat);
    frontBodyMesh.position.set(0, 0, 0.7);
    frontBodyMesh.castShadow = true;
    frontBodyMesh.receiveShadow = true;
    carGroup.add(frontBodyMesh);

    // Main rear cabin engine bay
    const rearBodyGeo = new THREE.BoxGeometry(1.18, 0.45, 1.8);
    // Slope rear down
    const rearPos = rearBodyGeo.attributes.position;
    for (let i = 0; i < rearPos.count; i++) {
      const z = rearPos.getZ(i);
      const y = rearPos.getY(i);
      if (z < 0) {
        rearPos.setY(i, y - 0.15);
      }
    }
    rearBodyGeo.computeVertexNormals();
    const rearBodyMesh = new THREE.Mesh(rearBodyGeo, bodyMat);
    rearBodyMesh.position.set(0, 0.05, -0.6);
    rearBodyMesh.castShadow = true;
    rearBodyMesh.receiveShadow = true;
    carGroup.add(rearBodyMesh);

    // Pilot cockpit glass capsule
    const capsuleGeo = new THREE.SphereGeometry(0.48, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
    const capsuleMesh = new THREE.Mesh(capsuleGeo, glassMat);
    capsuleMesh.scale.set(1.1, 0.7, 2.0);
    capsuleMesh.position.set(0, 0.15, 0.15);
    carGroup.add(capsuleMesh);

    // Front headlights panels (Lasers LED)
    const lightBarGeo = new THREE.BoxGeometry(0.4, 0.04, 0.1);
    const headlightLeft = new THREE.Mesh(lightBarGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    headlightLeft.position.set(-0.4, -0.05, 1.38);
    headlightLeft.rotation.y = -0.15;
    carGroup.add(headlightLeft);

    const headlightRight = new THREE.Mesh(lightBarGeo, new THREE.MeshBasicMaterial({ color: 0xffffff }));
    headlightRight.position.set(0.4, -0.05, 1.38);
    headlightRight.rotation.y = 0.15;
    carGroup.add(headlightRight);

    // Accent line (Aggressive bonnet scoop or fin stripe)
    const scoopGeo = new THREE.BoxGeometry(0.2, 0.05, 0.9);
    const scoopMesh = new THREE.Mesh(scoopGeo, accentMat);
    scoopMesh.position.set(0, 0.16, 0.9);
    scoopMesh.rotation.x = -0.12;
    carGroup.add(scoopMesh);

    // Left and Right carbon side intakes
    const intakeLeftGeo = new THREE.BoxGeometry(0.12, 0.35, 0.8);
    const intakeLeft = new THREE.Mesh(intakeLeftGeo, carbonMat);
    intakeLeft.position.set(-0.62, 0, -0.5);
    intakeLeft.rotation.y = 0.25;
    carGroup.add(intakeLeft);

    const intakeRight = new THREE.Mesh(intakeLeftGeo.clone(), carbonMat);
    intakeRight.position.set(0.62, 0, -0.5);
    intakeRight.rotation.y = -0.25;
    carGroup.add(intakeRight);

    // Rear diffuser plates
    const diffGeo = new THREE.BoxGeometry(1.1, 0.15, 0.4);
    const diffuser = new THREE.Mesh(diffGeo, carbonMat);
    diffuser.position.set(0, -0.22, -1.6);
    carGroup.add(diffuser);

    // Exhaust tailpipes (Plasma Jet Thruster styled!)
    const exhGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.3, 12);
    exhGeo.rotateX(Math.PI / 2);
    const exhaustL = new THREE.Mesh(exhGeo, carbonMat);
    exhaustL.position.set(-0.25, -0.06, -1.5);
    carGroup.add(exhaustL);

    const exhaustR = new THREE.Mesh(exhGeo, carbonMat);
    exhaustR.position.set(0.25, -0.06, -1.5);
    carGroup.add(exhaustR);

    // Fire flame effect cylinders
    const flameGeo = new THREE.CylinderGeometry(0.01, 0.05, 0.4, 8);
    flameGeo.rotateX(Math.PI / 2);
    const flameL = new THREE.Mesh(flameGeo, jetFlameMat);
    flameL.position.set(-0.25, -0.06, -1.68);
    carGroup.add(flameL);

    const flameR = new THREE.Mesh(flameGeo, jetFlameMat);
    flameR.position.set(0.25, -0.06, -1.68);
    carGroup.add(flameR);

    // Dynamic spoiler group
    const spoilerGroup = new THREE.Group();
    const spoilerWingGeo = new THREE.BoxGeometry(1.4, 0.03, 0.35);
    const spoilerWing = new THREE.Mesh(spoilerWingGeo, accentMat);
    spoilerWing.castShadow = true;
    spoilerGroup.add(spoilerWing);

    // Left support strut
    const strutGeo = new THREE.BoxGeometry(0.04, 0.35, 0.08);
    const strutLeft = new THREE.Mesh(strutGeo, carbonMat);
    strutLeft.position.set(-0.45, -0.15, 0);
    strutLeft.rotation.x = -0.2;
    spoilerGroup.add(strutLeft);

    const strutRight = new THREE.Mesh(strutGeo, carbonMat);
    strutRight.position.set(0.45, -0.15, 0);
    strutRight.rotation.x = -0.2;
    spoilerGroup.add(strutRight);

    spoilerGroup.position.set(0, 0.48, -1.35); // back tail top
    carGroup.add(spoilerGroup);
    spoilerGroupRef.current = spoilerGroup;
    spoilerGroup.visible = hasSpoiler; // sync initial vis

    // WHEELS IMPLEMENTATION (Procedural futuristic turbine wheels)
    // Front wheels
    const wheelGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.32, 20);
    wheelGeo.rotateZ(Math.PI / 2);

    const spokesGeo = new THREE.BoxGeometry(0.05, 0.64, 0.34);
    const rimMat = new THREE.MeshStandardMaterial({ color: 0x111113, roughness: 0.1 });
    const spokesMat = new THREE.MeshStandardMaterial({ color: new THREE.Color(selectedAccent).getHex(), metalness: 0.95 });

    const createPremiumWheel = () => {
      const wheelGroup = new THREE.Group();
      // Outer tire rubber
      const tireMesh = new THREE.Mesh(wheelGeo, rimMat);
      wheelGroup.add(tireMesh);

      // Inner glowing geometric centerlock disc
      const spoke1 = new THREE.Mesh(spokesGeo, spokesMat);
      wheelGroup.add(spoke1);

      const spoke2 = new THREE.Mesh(spokesGeo, spokesMat);
      spoke2.rotation.x = Math.PI / 4;
      wheelGroup.add(spoke2);

      const spoke3 = new THREE.Mesh(spokesGeo, spokesMat);
      spoke3.rotation.x = Math.PI / 2;
      wheelGroup.add(spoke3);

      const spoke4 = new THREE.Mesh(spokesGeo, spokesMat);
      spoke4.rotation.x = (Math.PI * 3) / 4;
      wheelGroup.add(spoke4);

      // Add a center hub
      const capGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.35, 8);
      capGeo.rotateZ(Math.PI / 2);
      const capMesh = new THREE.Mesh(capGeo, spokesMat);
      wheelGroup.add(capMesh);

      return wheelGroup;
    };

    const w1 = createPremiumWheel();
    w1.position.set(-0.64, -0.1, 1.0);
    carGroup.add(w1);
    wheelGroup1Ref.current = w1;

    const w2 = createPremiumWheel();
    w2.position.set(0.64, -0.1, 1.0);
    carGroup.add(w2);
    wheelGroup2Ref.current = w2;

    const w3 = createPremiumWheel();
    w3.position.set(-0.65, -0.1, -1.0);
    carGroup.add(w3);
    wheelGroup3Ref.current = w3;

    const w4 = createPremiumWheel();
    w4.position.set(0.65, -0.1, -1.0);
    carGroup.add(w4);
    wheelGroup4Ref.current = w4;

    scene.add(carGroup);

    // Move camera back to focus on wide shot
    camera.lookAt(carGroup.position);

    // 7. RESPONSIVE WINDOW RESIZER
    const handleResize = () => {
      if (!containerRef.current) return;
      const w = containerRef.current.clientWidth;
      const h = containerRef.current.clientHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener("resize", handleResize);

    // 8. INTERACTIVE CLICK & DRAG TO SPIN SPATIAL MATRICES
    const handleMouseDown = (e: MouseEvent) => {
      isDragging.current = true;
      previousMousePosition.current = {
        x: e.clientX,
        y: e.clientY,
      };
      setIsRotating(false); // Stop auto-orbit during user drag
    };

    const handleMouseMove = (e: MouseEvent) => {
      if (!isDragging.current) return;

      const deltaMove = {
        x: e.clientX - previousMousePosition.current.x,
        y: e.clientY - previousMousePosition.current.y,
      };

      rotationAngleY.current += deltaMove.x * 0.007;
      rotationAngleX.current = Math.max(
        0.02,
        Math.min(1.1, rotationAngleX.current + deltaMove.y * 0.007)
      );

      previousMousePosition.current = {
        x: e.clientX,
        y: e.clientY,
      };
    };

    const handleMouseUp = () => {
      isDragging.current = false;
    };

    const elem = containerRef.current;
    elem.addEventListener("mousedown", handleMouseDown);
    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);

    // Contact platform shadows
    const shadowGeo = new THREE.PlaneGeometry(1.6, 3.6);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x000000,
      transparent: true,
      opacity: 0.6,
      side: THREE.DoubleSide,
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = Math.PI / 2;
    shadowMesh.position.set(0, -0.485, 0);
    scene.add(shadowMesh);

    // 9. ANIMATION LOOP
    let animationId: number;
    let clock = new THREE.Clock();

    const animate = () => {
      animationId = requestAnimationFrame(animate);
      const elapsedTime = clock.getElapsedTime();

      // Rotate camera around focal point
      if (isRotating) {
        rotationAngleY.current += 0.004; // slow sweep
      }

      // Calculate safe camera spherical coordinate limits
      const radius = 6.2;
      camera.position.x = carGroup.position.x + radius * Math.sin(rotationAngleY.current) * Math.cos(rotationAngleX.current);
      camera.position.z = carGroup.position.z + radius * Math.cos(rotationAngleY.current) * Math.cos(rotationAngleX.current);
      camera.position.y = radius * Math.sin(rotationAngleX.current) + 0.5;

      camera.lookAt(new THREE.Vector3(0, 0.15, 0));

      // Wheels rotation
      if (engineActive) {
        const spinSpeed = 15.0; // spin wheels
        const yaw = Math.sin(elapsedTime * 6) * 0.055; // vibration flutter
        
        carGroup.position.y = Math.sin(elapsedTime * 14) * 0.004; // engine idle rev vibration

        if (wheelGroup1Ref.current) wheelGroup1Ref.current.rotation.x += spinSpeed * 0.016;
        if (wheelGroup2Ref.current) wheelGroup2Ref.current.rotation.x += spinSpeed * 0.016;
        if (wheelGroup3Ref.current) wheelGroup3Ref.current.rotation.x += spinSpeed * 0.016;
        if (wheelGroup4Ref.current) wheelGroup4Ref.current.rotation.x += spinSpeed * 0.016;

        // Dynamic plasma exhaust flicker
        if (flameL && flameR) {
          const flScale = 0.8 + Math.sin(elapsedTime * 45) * 0.35;
          flameL.scale.set(flScale, flScale, flScale + 0.2);
          flameR.scale.set(flScale, flScale, flScale + 0.2);
        }
      } else {
        carGroup.position.y = 0;
        if (flameL && flameR) {
          flameL.scale.set(0.01, 0.01, 0.01);
          flameR.scale.set(0.01, 0.01, 0.01);
        }
      }

      renderer.render(scene, camera);
    };

    animate();

    // CLEANUPS
    return () => {
      window.removeEventListener("resize", handleResize);
      if (elem) {
        elem.removeEventListener("mousedown", handleMouseDown);
      }
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
      cancelAnimationFrame(animationId);
      renderer.dispose();
    };
  }, [car.id]);

  // Reactive updates for physical colors and spoiler options
  useEffect(() => {
    if (bodyMaterialRef.current) {
      bodyMaterialRef.current.color.setHex(new THREE.Color(selectedColor).getHex());
    }
  }, [selectedColor]);

  useEffect(() => {
    if (accentMaterialRef.current) {
      accentMaterialRef.current.color.setHex(new THREE.Color(selectedAccent).getHex());
    }
  }, [selectedAccent]);

  useEffect(() => {
    if (neonLightRef.current) {
      neonLightRef.current.color.setHex(new THREE.Color(selectedNeon).getHex());
    }
    if (underglowMeshRef.current) {
      if (Array.isArray(underglowMeshRef.current.material)) {
        (underglowMeshRef.current.material[0] as THREE.MeshBasicMaterial).color.setHex(
          new THREE.Color(selectedNeon).getHex()
        );
      } else {
        (underglowMeshRef.current.material as THREE.MeshBasicMaterial).color.setHex(
          new THREE.Color(selectedNeon).getHex()
        );
      }
    }
  }, [selectedNeon]);

  useEffect(() => {
    if (spoilerGroupRef.current) {
      spoilerGroupRef.current.visible = hasSpoiler;
    }
  }, [hasSpoiler]);

  useEffect(() => {
    carbonMaterialsRef.current.forEach((mat) => {
      mat.color.setHex(carbonPackage ? 0x111112 : 0x4f4f5f);
      mat.roughness = carbonPackage ? 0.38 : 0.2;
    });
  }, [carbonPackage]);

  return (
    <div className="relative w-full h-[380px] md:h-[460px] bg-neutral-950 rounded-xl overflow-hidden border border-neutral-900/50 group shadow-2xl">
      {/* 3D Container viewport */}
      <div ref={containerRef} className="w-full h-full cursor-grab active:cursor-grabbing" id="showroom_3d_viewport" />

      {/* Futuristic HUD overlay */}
      <div className="absolute top-4 left-4 pointer-events-none uppercase font-mono text-[10px] tracking-widest text-neutral-400 select-none bg-black/40 backdrop-blur-md px-3 py-1.5 rounded-md border border-neutral-800/40">
        <span className="inline-block w-2 h-2 rounded-full bg-red-600 animate-pulse mr-2"></span>
        Showroom Viewport: {car.codename} // Lidar Active
      </div>

      <div className="absolute top-4 right-4 flex space-x-1">
        <button
          onClick={() => setIsRotating(!isRotating)}
          className={`px-3 py-1.5 rounded text-[10px] uppercase font-mono tracking-wider border cursor-pointer transition-all ${
            isRotating
              ? "bg-red-950/40 border-red-500/50 text-red-500 hover:bg-red-950/70"
              : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:bg-neutral-800"
          }`}
          title="Toggle Auto Orbital Sweep"
        >
          {isRotating ? "Orbiting" : "Static View"}
        </button>
        <button
          onClick={() => setEngineActive(!engineActive)}
          className={`px-3 py-1.5 rounded text-[10px] uppercase font-mono tracking-wider border cursor-pointer transition-all ${
            engineActive
              ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-400 hover:bg-emerald-950/70"
              : "bg-neutral-900/60 border-neutral-800 text-neutral-400 hover:bg-neutral-800"
          }`}
          title="Toggle Core Ignition Mode"
        >
          {engineActive ? "Ignited" : "Cold Core"}
        </button>
      </div>

      {/* Manual hint */}
      <div className="absolute bottom-4 left-4 right-4 py-1 flex items-center justify-between pointer-events-none text-[10px] font-mono text-neutral-500">
        <span>[ Click & Drag to inspect frame ]</span>
        <span className="uppercase text-neutral-400 bg-red-950/20 px-2 py-0.5 rounded border border-red-900/30">
          Chassis: {car.chassis.split(" ")[0]}
        </span>
      </div>
    </div>
  );
}
