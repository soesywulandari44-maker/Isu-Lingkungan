import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { CHEST_POS, MISSIONS, getZoneName } from '../data/missions';

export interface NearestTarget {
  type: 'mission' | 'chest';
  id?: number;
  label: string;
}

interface NusantaraWorldProps {
  started: boolean;
  isModalOpen: boolean;
  completedMissions: number[];
  chestOpened: boolean;
  teleportTarget: { x: number; z: number; nonce: number } | null;
  joyVecRef: React.MutableRefObject<{ x: number; z: number }>;
  touchJumpRef: React.MutableRefObject<boolean>;
  onZoneChange: (zone: string) => void;
  onNearestChange: (target: NearestTarget | null) => void;
  onOpenMission: (id: number) => void;
  onOpenChest: () => void;
  onTriggerNearest: () => void;
}

function getGroundHeight(x: number, z: number): number {
  let y = -1.8 + Math.sin(x * 0.12) * 0.45 + Math.cos(z * 0.12) * 0.45;
  if (z < -25) {
    y += Math.min(8, (-25 - z) * 0.35) + Math.abs(Math.sin(x * 0.18)) * 1.4;
  }
  return y;
}

// Pre-allocated math helpers outside render loop
const _desiredCamPos = new THREE.Vector3();
const _desiredLookAt = new THREE.Vector3();
const _currentLookAt = new THREE.Vector3(0, 1, 16);

export function NusantaraWorld({
  started,
  isModalOpen,
  completedMissions,
  chestOpened,
  teleportTarget,
  joyVecRef,
  touchJumpRef,
  onZoneChange,
  onNearestChange,
  onOpenMission,
  onOpenChest,
  onTriggerNearest,
}: NusantaraWorldProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Sync latest React state/callbacks into refs so WebGL scene never tears down
  const stateRef = useRef({
    started,
    isModalOpen,
    completedMissions,
    chestOpened,
  });
  stateRef.current = { started, isModalOpen, completedMissions, chestOpened };

  const callbacksRef = useRef({
    onZoneChange,
    onNearestChange,
    onOpenMission,
    onOpenChest,
    onTriggerNearest,
  });
  callbacksRef.current = {
    onZoneChange,
    onNearestChange,
    onOpenMission,
    onOpenChest,
    onTriggerNearest,
  };

  const playerPosRef = useRef<THREE.Vector3 | null>(null);
  const lastTeleportNonceRef = useRef<number>(-1);

  useEffect(() => {
    if (
      teleportTarget &&
      teleportTarget.nonce !== lastTeleportNonceRef.current &&
      playerPosRef.current
    ) {
      lastTeleportNonceRef.current = teleportTarget.nonce;
      const gy = getGroundHeight(teleportTarget.x, teleportTarget.z);
      playerPosRef.current.set(teleportTarget.x, Math.max(gy + 0.2, 0.4), teleportTarget.z);
    }
  }, [teleportTarget]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    // Detect software WebGL cleanly via GPU renderer string
    const isSoftwareGl = (() => {
      try {
        const probeCanvas = document.createElement('canvas');
        const gl = probeCanvas.getContext('webgl2');
        if (!gl) return true;
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
        const gpu = String(gl.getParameter(param));
        gl.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x092944);
    scene.fog = new THREE.FogExp2(0x092944, 0.0125);

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 220);
    camera.position.set(0, 7.2, 27);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    // Procedural studio environment reflection for metals & visors
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
    scene.environment = envTex;
    roomEnv.dispose();
    pmremGenerator.dispose();

    // WebGL context loss/restored handling
    const handleContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const handleContextRestored = () => {
      setContextLost(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // 3-Point + Hemisphere Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x93c5fd, 0x0f3b52, 0.95);
    scene.add(hemiLight);

    const sunLight = new THREE.DirectionalLight(0xfffbeb, 1.45);
    sunLight.position.set(24, 38, 22);
    if (!isSoftwareGl) {
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.set(1024, 1024);
      sunLight.shadow.camera.left = -45;
      sunLight.shadow.camera.right = 45;
      sunLight.shadow.camera.top = 45;
      sunLight.shadow.camera.bottom = -45;
      sunLight.shadow.bias = -0.0005;
      sunLight.shadow.normalBias = 0.02;
    }
    scene.add(sunLight);

    const underRimLight = new THREE.PointLight(0x22d3ee, 1.5, 48);
    underRimLight.position.set(-14, 3.5, -10);
    scene.add(underRimLight);

    // Terrain: seabed rising into Nusantara coastal mountains
    const seabedGeo = new THREE.PlaneGeometry(150, 150, 56, 56);
    seabedGeo.rotateX(-Math.PI / 2);
    const posAttr = seabedGeo.attributes.position;
    for (let i = 0; i < posAttr.count; i++) {
      const x = posAttr.getX(i);
      const z = posAttr.getZ(i);
      posAttr.setY(i, getGroundHeight(x, z));
    }
    seabedGeo.computeVertexNormals();
    const seabedMat = new THREE.MeshStandardMaterial({
      color: 0x1a5368,
      roughness: 0.88,
      metalness: 0.04,
    });
    const seabed = new THREE.Mesh(seabedGeo, seabedMat);
    seabed.receiveShadow = true;
    scene.add(seabed);

    // Water surface
    const waterGeo = new THREE.PlaneGeometry(150, 150, 24, 24);
    waterGeo.rotateX(-Math.PI / 2);
    const waterMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      transparent: true,
      opacity: 0.38,
      roughness: 0.14,
      metalness: 0.25,
      depthWrite: false,
    });
    const waterMesh = new THREE.Mesh(waterGeo, waterMat);
    waterMesh.position.y = 1.65;
    scene.add(waterMesh);

    // Nusantara coastal mountains & rocky natural perimeter
    const mountainMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.9 });
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.85 });
    const mountainSpecs = [
      { x: -38, z: -50, r: 13, h: 16, rocky: false },
      { x: -12, z: -54, r: 16, h: 21, rocky: true },
      { x: 18, z: -52, r: 14, h: 17, rocky: false },
      { x: 42, z: -48, r: 12, h: 14, rocky: false },
      { x: -48, z: 8, r: 8, h: 8, rocky: true },
      { x: 48, z: -4, r: 9, h: 9, rocky: true },
    ];
    mountainSpecs.forEach((m) => {
      const cone = new THREE.Mesh(
        new THREE.ConeGeometry(m.r, m.h, 7),
        m.rocky ? rockMat : mountainMat
      );
      cone.position.set(m.x, getGroundHeight(m.x, m.z) + m.h * 0.42, m.z);
      cone.receiveShadow = true;
      scene.add(cone);
    });

    // Coral reefs & swaying sea plants grounded at terrain height
    const coralColors = [0xf43f5e, 0xfb923c, 0xfacc15, 0xa855f7, 0x2dd4bf];
    const seaPlants: { group: THREE.Group; phase: number }[] = [];
    for (let i = 0; i < 40; i++) {
      const cx = ((i * 21) % 72) - 36;
      const cz = ((i * 31) % 58) - 28;
      if (cz < -26) continue;
      const gy = getGroundHeight(cx, cz);
      if (i % 2 === 0) {
        const coralGroup = new THREE.Group();
        coralGroup.position.set(cx, gy, cz);
        const base = new THREE.Mesh(
          new THREE.DodecahedronGeometry(0.55 + (i % 3) * 0.2, 0),
          new THREE.MeshStandardMaterial({
            color: coralColors[i % coralColors.length],
            roughness: 0.65,
          })
        );
        base.position.y = 0.35;
        coralGroup.add(base);
        const branch = new THREE.Mesh(
          new THREE.ConeGeometry(0.28, 0.8, 6),
          new THREE.MeshStandardMaterial({
            color: coralColors[(i + 2) % coralColors.length],
            roughness: 0.55,
          })
        );
        branch.position.set(0.25, 0.75, 0.1);
        branch.rotation.z = -0.3;
        coralGroup.add(branch);
        scene.add(coralGroup);
      } else {
        const plantGroup = new THREE.Group();
        plantGroup.position.set(cx, gy, cz);
        const stem = new THREE.Mesh(
          new THREE.CylinderGeometry(0.06, 0.12, 1.7, 6),
          new THREE.MeshStandardMaterial({ color: 0x10b981, roughness: 0.72 })
        );
        stem.position.y = 0.85;
        plantGroup.add(stem);
        const leaf = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.09, 1.1, 5),
          new THREE.MeshStandardMaterial({ color: 0x34d399, roughness: 0.65 })
        );
        leaf.position.set(0.18, 0.65, 0);
        leaf.rotation.z = -0.28;
        plantGroup.add(leaf);
        scene.add(plantGroup);
        seaPlants.push({ group: plantGroup, phase: i * 0.65 });
      }
    }

    // Multi-part swimming fish (nose points along local +X, tail at -X)
    const fishEyeMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
    const fishList: {
      group: THREE.Group;
      tail: THREE.Mesh;
      heading: number;
      speed: number;
      turnRate: number;
      yBase: number;
      phase: number;
    }[] = [];
    for (let i = 0; i < 18; i++) {
      const fishGroup = new THREE.Group();
      const fishColor = coralColors[(i + 1) % coralColors.length];
      const fishMat = new THREE.MeshStandardMaterial({ color: fishColor, roughness: 0.4, metalness: 0.15 });
      const body = new THREE.Mesh(new THREE.SphereGeometry(0.26, 8, 6), fishMat);
      body.scale.set(1.6, 0.85, 0.65);
      fishGroup.add(body);

      const tail = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.42, 4), fishMat);
      tail.rotation.z = -Math.PI / 2;
      tail.position.x = -0.45;
      fishGroup.add(tail);

      const dorsal = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.28, 4), fishMat);
      dorsal.position.set(-0.05, 0.24, 0);
      fishGroup.add(dorsal);

      const eyeL = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), fishEyeMat);
      eyeL.position.set(0.25, 0.06, 0.11);
      fishGroup.add(eyeL);

      const eyeR = new THREE.Mesh(new THREE.SphereGeometry(0.04, 6, 6), fishEyeMat);
      eyeR.position.set(0.25, 0.06, -0.11);
      fishGroup.add(eyeR);

      // Spread fish across underwater mission areas & reefs
      const startX = -26 + ((i * 11) % 52);
      const startZ = -18 + ((i * 9) % 38);
      const heading = ((i * 1.15) % (Math.PI * 2)) - Math.PI;
      const yBase = 0.05 + (i % 4) * 0.34;
      fishGroup.position.set(startX, yBase, startZ);
      fishGroup.rotation.y = -heading;
      scene.add(fishGroup);
      fishList.push({
        group: fishGroup,
        tail,
        heading,
        speed: 2.2 + (i % 4) * 0.55,
        turnRate: (i % 2 === 0 ? 1 : -1) * (0.12 + (i % 3) * 0.06),
        yBase,
        phase: i * 0.8,
      });
    }

    // Underwater bubbles
    const bubbleCount = 130;
    const bubbleGeo = new THREE.BufferGeometry();
    const bubblePositions = new Float32Array(bubbleCount * 3);
    for (let i = 0; i < bubbleCount; i++) {
      bubblePositions[i * 3] = (Math.random() - 0.5) * 68;
      bubblePositions[i * 3 + 1] = -1.8 + Math.random() * 3.4;
      bubblePositions[i * 3 + 2] = -28 + Math.random() * 54;
    }
    bubbleGeo.setAttribute('position', new THREE.BufferAttribute(bubblePositions, 3));
    const bubbles = new THREE.Points(
      bubbleGeo,
      new THREE.PointsMaterial({ color: 0xbae6fd, size: 0.18, transparent: true, opacity: 0.75 })
    );
    scene.add(bubbles);

    // Composite 8-part Eco-Diver Explorer Character (bottom-center pivot)
    const player = new THREE.Group();
    const suitMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.42, metalness: 0.1 });
    const trimMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.65, metalness: 0.2 });
    const tankMat = new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.25, metalness: 0.75 });
    const visorMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.6,
      roughness: 0.12,
      emissive: 0x0284c7,
      emissiveIntensity: 0.25,
    });

    const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.3, 0.88, 12), suitMat);
    torso.position.y = 0.72;
    torso.castShadow = true;
    player.add(torso);

    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.33, 0.33, 0.14, 12), trimMat);
    belt.position.y = 0.45;
    player.add(belt);

    const tankL = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.64, 10), tankMat);
    tankL.position.set(-0.13, 0.78, -0.32);
    player.add(tankL);

    const tankR = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.64, 10), tankMat);
    tankR.position.set(0.13, 0.78, -0.32);
    player.add(tankR);

    const head = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 14), suitMat);
    head.position.y = 1.42;
    head.castShadow = true;
    player.add(head);

    const visor = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.2, 0.22), visorMat);
    visor.position.set(0, 1.44, 0.22);
    player.add(visor);

    const legL = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.4, 8), trimMat);
    legL.position.set(-0.16, 0.2, 0);
    player.add(legL);

    const legR = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.4, 8), trimMat);
    legR.position.set(0.16, 0.2, 0);
    player.add(legR);

    const startY = getGroundHeight(0, 18) + 1.2;
    player.position.set(0, startY, 18);
    scene.add(player);
    playerPosRef.current = player.position;

    // 5 Composite Mission Stations grounded on terrain
    const missionNodes: {
      missionId: number;
      group: THREE.Group;
      beacon: THREE.Mesh;
      beaconMat: THREE.MeshStandardMaterial;
      ring: THREE.Mesh;
      rotor?: THREE.Group;
    }[] = [];

    MISSIONS.forEach((m) => {
      const gy = getGroundHeight(m.pos.x, m.pos.z);
      const nodeGroup = new THREE.Group();
      nodeGroup.position.set(m.pos.x, gy, m.pos.z);

      // Pedestal platform
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.4, 1.65, 0.35, 16),
        new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.6, metalness: 0.3 })
      );
      plinth.position.y = 0.175;
      nodeGroup.add(plinth);

      // Glowing ring
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(1.45, 0.08, 10, 28),
        new THREE.MeshStandardMaterial({
          color: 0x38bdf8,
          emissive: 0x0284c7,
          emissiveIntensity: 0.55,
          roughness: 0.25,
        })
      );
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.38;
      nodeGroup.add(ring);

      // Theme-specific 3D structure per mission
      let rotorGroup: THREE.Group | undefined;
      if (m.simType === 'coulomb') {
        const rod = new THREE.Mesh(
          new THREE.CylinderGeometry(0.08, 0.08, 1.5, 10),
          new THREE.MeshStandardMaterial({ color: 0xfbbf24, metalness: 0.85, roughness: 0.2 })
        );
        rod.position.y = 1.1;
        nodeGroup.add(rod);
        const sphere = new THREE.Mesh(
          new THREE.SphereGeometry(0.32, 14, 14),
          new THREE.MeshStandardMaterial({ color: 0x38bdf8, metalness: 0.7, roughness: 0.15 })
        );
        sphere.position.y = 1.9;
        nodeGroup.add(sphere);
      } else if (m.simType === 'circuit') {
        const post = new THREE.Mesh(
          new THREE.BoxGeometry(0.28, 1.3, 0.28),
          new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.6 })
        );
        post.position.y = 1.0;
        nodeGroup.add(post);
        const bulb = new THREE.Mesh(
          new THREE.SphereGeometry(0.26, 12, 12),
          new THREE.MeshStandardMaterial({
            color: 0xfef08a,
            emissive: 0xfacc15,
            emissiveIntensity: 0.7,
          })
        );
        bulb.position.set(0.32, 1.55, 0);
        nodeGroup.add(bulb);
      } else if (m.simType === 'magnet') {
        const coil = new THREE.Mesh(
          new THREE.CylinderGeometry(0.32, 0.32, 1.2, 14),
          new THREE.MeshStandardMaterial({ color: 0xd97706, metalness: 0.85, roughness: 0.25 })
        );
        coil.position.y = 1.05;
        nodeGroup.add(coil);
        const capN = new THREE.Mesh(
          new THREE.BoxGeometry(0.46, 0.22, 0.46),
          new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.4 })
        );
        capN.position.y = 1.72;
        nodeGroup.add(capN);
      } else if (m.simType === 'generator') {
        const stator = new THREE.Mesh(
          new THREE.CylinderGeometry(0.45, 0.45, 0.7, 14),
          new THREE.MeshStandardMaterial({ color: 0x475569, metalness: 0.7, roughness: 0.3 })
        );
        stator.rotation.x = Math.PI / 2;
        stator.position.y = 1.15;
        nodeGroup.add(stator);
        rotorGroup = new THREE.Group();
        rotorGroup.position.set(0, 1.15, 0.45);
        for (let b = 0; b < 3; b++) {
          const blade = new THREE.Mesh(
            new THREE.BoxGeometry(0.14, 0.95, 0.05),
            new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.3 })
          );
          blade.rotation.z = (b * Math.PI * 2) / 3;
          rotorGroup.add(blade);
        }
        nodeGroup.add(rotorGroup);
      } else if (m.simType === 'energy') {
        const mast = new THREE.Mesh(
          new THREE.CylinderGeometry(0.09, 0.14, 2.2, 10),
          new THREE.MeshStandardMaterial({ color: 0xe2e8f0, metalness: 0.5, roughness: 0.3 })
        );
        mast.position.y = 1.45;
        nodeGroup.add(mast);
        rotorGroup = new THREE.Group();
        rotorGroup.position.set(0, 2.5, 0.16);
        for (let b = 0; b < 3; b++) {
          const blade = new THREE.Mesh(
            new THREE.BoxGeometry(0.12, 1.1, 0.04),
            new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.35 })
          );
          blade.rotation.z = (b * Math.PI * 2) / 3;
          rotorGroup.add(blade);
        }
        nodeGroup.add(rotorGroup);
      }

      // Floating interactive beacon above station
      const beaconMat = new THREE.MeshStandardMaterial({
        color: 0xfbbf24,
        emissive: 0xd97706,
        emissiveIntensity: 0.55,
        metalness: 0.4,
        roughness: 0.2,
      });
      const beacon = new THREE.Mesh(new THREE.OctahedronGeometry(0.48, 0), beaconMat);
      beacon.position.y = 2.85;
      beacon.userData = { missionId: m.id };
      nodeGroup.add(beacon);

      scene.add(nodeGroup);
      missionNodes.push({
        missionId: m.id,
        group: nodeGroup,
        beacon,
        beaconMat,
        ring,
        rotor: rotorGroup,
      });
    });

    // Composite 6-part Treasure Chest grounded on terrain
    const chestY = getGroundHeight(CHEST_POS.x, CHEST_POS.z);
    const chestGroup = new THREE.Group();
    chestGroup.position.set(CHEST_POS.x, chestY, CHEST_POS.z);

    const chestPedestal = new THREE.Mesh(
      new THREE.CylinderGeometry(1.5, 1.75, 0.3, 16),
      new THREE.MeshStandardMaterial({ color: 0x0f2942, roughness: 0.6, metalness: 0.3 })
    );
    chestPedestal.position.y = 0.15;
    chestGroup.add(chestPedestal);

    const woodMat = new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.65, metalness: 0.1 });
    const goldMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.2, metalness: 0.85 });

    const chestBase = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.85, 1.0), woodMat);
    chestBase.position.y = 0.72;
    chestGroup.add(chestBase);

    const chestBandL = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 1.04), goldMat);
    chestBandL.position.set(-0.55, 0.72, 0);
    chestGroup.add(chestBandL);

    const chestBandR = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.88, 1.04), goldMat);
    chestBandR.position.set(0.55, 0.72, 0);
    chestGroup.add(chestBandR);

    const chestLock = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.3, 0.12), goldMat);
    chestLock.position.set(0, 0.9, 0.52);
    chestGroup.add(chestLock);

    const chestLidPivot = new THREE.Group();
    chestLidPivot.position.set(0, 1.15, -0.5);
    const chestLid = new THREE.Mesh(new THREE.BoxGeometry(1.66, 0.34, 1.04), goldMat);
    chestLid.position.set(0, 0.17, 0.5);
    chestLidPivot.add(chestLid);
    chestGroup.add(chestLidPivot);

    const innerGlow = new THREE.Mesh(
      new THREE.SphereGeometry(0.35, 12, 12),
      new THREE.MeshStandardMaterial({
        color: 0x34d399,
        emissive: 0x10b981,
        emissiveIntensity: 0.9,
      })
    );
    innerGlow.position.set(0, 1.05, 0);
    innerGlow.visible = false;
    chestGroup.add(innerGlow);

    scene.add(chestGroup);

    // Input handling (keyboard + pointer raycasting)
    const keys: Record<string, boolean> = {};
    const handleKeyDown = (e: KeyboardEvent) => {
      keys[e.code] = true;
      if (e.code === 'KeyE' && stateRef.current.started && !stateRef.current.isModalOpen) {
        callbacksRef.current.onTriggerNearest();
      }
    };
    const handleKeyUp = (e: KeyboardEvent) => {
      keys[e.code] = false;
    };
    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    const raycaster = new THREE.Raycaster();
    const pointer = new THREE.Vector2();
    const clickables: THREE.Object3D[] = [
      ...missionNodes.map((n) => n.beacon),
      chestBase,
      chestLid,
    ];

    const handlePointerDown = (e: PointerEvent) => {
      if (!stateRef.current.started || stateRef.current.isModalOpen) return;
      const rect = renderer.domElement.getBoundingClientRect();
      pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(pointer, camera);
      const hits = raycaster.intersectObjects(clickables, false);
      if (hits.length > 0) {
        const hitObj = hits[0].object;
        if (hitObj === chestBase || hitObj === chestLid) {
          callbacksRef.current.onOpenChest();
          return;
        }
        const mId = hitObj.userData?.missionId;
        if (typeof mId === 'number') {
          callbacksRef.current.onOpenMission(mId);
        }
      }
    };
    renderer.domElement.addEventListener('pointerdown', handlePointerDown);

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Animation loop with software WebGL pacing
    let frameId = 0;
    let disposed = false;
    let velY = 0;
    let lastZone = '';
    let lastNearestKey = '';
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      if (disposed) return;
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const st = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (st === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const elapsed = clock.elapsedTime;
      const { started: isStarted, isModalOpen: modalOpen, completedMissions: doneList, chestOpened: isChestOpen } =
        stateRef.current;

      if (isStarted && !modalOpen) {
        let moveX = joyVecRef.current.x;
        let moveZ = joyVecRef.current.z;

        if (keys['KeyA'] || keys['ArrowLeft']) moveX -= 1;
        if (keys['KeyD'] || keys['ArrowRight']) moveX += 1;
        if (keys['KeyW'] || keys['ArrowUp']) moveZ -= 1;
        if (keys['KeyS'] || keys['ArrowDown']) moveZ += 1;

        const mag = Math.hypot(moveX, moveZ);
        if (mag > 0) {
          moveX /= Math.max(1, mag);
          moveZ /= Math.max(1, mag);
        }

        const isRunning = keys['ShiftLeft'] || keys['ShiftRight'];
        const inWater = player.position.y < waterMesh.position.y - 0.15;
        const speed = (inWater ? 5.8 : 7.5) * (isRunning ? 1.55 : 1);

        player.position.x = THREE.MathUtils.clamp(player.position.x + moveX * speed * dt, -42, 42);
        player.position.z = THREE.MathUtils.clamp(player.position.z + moveZ * speed * dt, -36, 36);

        if (mag > 0.05) {
          const targetRot = Math.atan2(moveX, moveZ);
          player.rotation.y = THREE.MathUtils.damp(player.rotation.y, targetRot, 10, dt);
        }

        const groundY = getGroundHeight(player.position.x, player.position.z);
        const jumpPressed = Boolean(keys['Space'] || touchJumpRef.current);

        if (inWater) {
          let swimY = 0;
          if (jumpPressed) swimY += 4.5;
          if (keys['KeyC'] || keys['ControlLeft']) swimY -= 4.5;
          player.position.y = THREE.MathUtils.clamp(
            player.position.y + swimY * dt,
            groundY + 0.15,
            waterMesh.position.y + 0.35
          );
          velY = 0;
        } else {
          if (jumpPressed && player.position.y <= groundY + 0.12) {
            velY = 7.6;
          }
          velY -= 18 * dt;
          player.position.y += velY * dt;
          if (player.position.y <= groundY) {
            player.position.y = groundY;
            velY = 0;
          }
        }

        // Zone tracking
        const zone = getZoneName(player.position.x, player.position.z);
        if (zone !== lastZone) {
          lastZone = zone;
          callbacksRef.current.onZoneChange(zone);
        }

        // Nearest interactable check
        let best: NearestTarget | null = null;
        let bestDist = 4.6;
        for (const m of MISSIONS) {
          const d = Math.hypot(player.position.x - m.pos.x, player.position.z - m.pos.z);
          if (d < bestDist) {
            bestDist = d;
            best = {
              type: 'mission',
              id: m.id,
              label: `[E / Tap] Mulai ${m.code}: ${m.title}`,
            };
          }
        }
        const dChest = Math.hypot(player.position.x - CHEST_POS.x, player.position.z - CHEST_POS.z);
        if (dChest < bestDist) {
          best = {
            type: 'chest',
            label: '[E / Tap] Peti Harta Karun Masa Depan Indonesia',
          };
        }
        const nearestKey = best ? `${best.type}:${best.id ?? ''}` : '';
        if (nearestKey !== lastNearestKey) {
          lastNearestKey = nearestKey;
          callbacksRef.current.onNearestChange(best);
        }
      } else if (lastNearestKey !== '') {
        lastNearestKey = '';
        callbacksRef.current.onNearestChange(null);
      }

      // Smooth exponential camera follow (zero GC)
      const camGround = getGroundHeight(player.position.x, player.position.z + 9);
      _desiredCamPos.set(
        player.position.x,
        Math.max(camGround + 2.4, player.position.y + 5.2),
        player.position.z + 10.5
      );
      camera.position.x = THREE.MathUtils.damp(camera.position.x, _desiredCamPos.x, 6, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, _desiredCamPos.y, 6, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, _desiredCamPos.z, 6, dt);

      _desiredLookAt.set(player.position.x, player.position.y + 1.1, player.position.z - 1.5);
      _currentLookAt.lerp(_desiredLookAt, 1 - Math.exp(-8 * dt));
      camera.lookAt(_currentLookAt);

      // Animate fish moving forward nose-first across mission waters
      for (const f of fishList) {
        f.heading += (f.turnRate + Math.sin(elapsed * 0.7 + f.phase) * 0.12) * dt;
        const vx = Math.cos(f.heading) * f.speed;
        const vz = Math.sin(f.heading) * f.speed;

        f.group.position.x += vx * dt;
        f.group.position.z += vz * dt;

        // Smoothly steer inward if reaching basin boundaries
        if (
          f.group.position.x > 34 ||
          f.group.position.x < -34 ||
          f.group.position.z > 24 ||
          f.group.position.z < -21
        ) {
          const toCenterAngle = Math.atan2(-f.group.position.z, -f.group.position.x);
          const diff = Math.atan2(
            Math.sin(toCenterAngle - f.heading),
            Math.cos(toCenterAngle - f.heading)
          );
          f.heading += diff * Math.min(1, dt * 2.5);
        }

        const gy = getGroundHeight(f.group.position.x, f.group.position.z);
        const targetY = Math.max(gy + 0.55, Math.min(waterMesh.position.y - 0.35, f.yBase + Math.sin(elapsed * 2 + f.phase) * 0.22));
        f.group.position.y = targetY;

        // Align local +X (fish nose) strictly with forward velocity (vx, vz)
        f.group.rotation.y = Math.atan2(-vz, vx);
        f.tail.rotation.y = Math.sin(elapsed * 10 + f.phase) * 0.38;
      }

      for (const p of seaPlants) {
        p.group.rotation.z = Math.sin(elapsed * 1.7 + p.phase) * 0.12;
      }

      const bAttr = bubbles.geometry.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < bubbleCount; i++) {
        let by = bAttr.getY(i) + 0.85 * dt;
        if (by > waterMesh.position.y - 0.1) by = -1.7;
        bAttr.setY(i, by);
      }
      bAttr.needsUpdate = true;

      for (let idx = 0; idx < missionNodes.length; idx++) {
        const n = missionNodes[idx];
        n.beacon.rotation.y = elapsed * 1.5 + idx;
        n.beacon.position.y = 2.85 + Math.sin(elapsed * 2.4 + idx) * 0.18;
        if (n.rotor) {
          n.rotor.rotation.z += dt * 2.2;
        }
        const isDone = doneList.includes(n.missionId);
        n.beaconMat.color.setHex(isDone ? 0x10b981 : 0xfbbf24);
        n.beaconMat.emissive.setHex(isDone ? 0x059669 : 0xd97706);
      }

      const targetLidRot = isChestOpen ? -0.95 : 0;
      chestLidPivot.rotation.x = THREE.MathUtils.damp(chestLidPivot.rotation.x, targetLidRot, 6, dt);
      innerGlow.visible = isChestOpen;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }
    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('pointerdown', handlePointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      scene.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          const mesh = obj as THREE.Mesh;
          mesh.geometry.dispose();
          if (Array.isArray(mesh.material)) {
            mesh.material.forEach((m) => m.dispose());
          } else {
            mesh.material.dispose();
          }
        }
      });
      envTex.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [joyVecRef, touchJumpRef]);

  return (
    <div className="fixed inset-0 z-0 bg-[#061829]">
      <div ref={mountRef} className="w-full h-full" />
      {contextLost && (
        <div className="fixed inset-0 z-30 flex items-center justify-center bg-[#061829]/95 p-6 text-center">
          <div className="max-w-md rounded-xl border border-sky-400/30 bg-[#0b253d] p-6">
            <h2 className="text-lg font-bold text-sky-300">Konteks Grafis 3D Terjeda</h2>
            <p className="mt-2 text-sm text-sky-100/80">
              Browser sedang memulihkan konteks WebGL. Mohon tunggu sebentar atau muat ulang halaman jika tampilan belum kembali.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
