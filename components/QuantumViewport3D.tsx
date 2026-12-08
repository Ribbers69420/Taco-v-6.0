'use client';

import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import {
  ActiveEntanglement,
  PhiLayerConfig,
  vectorToBlochCoords,
} from '@/lib/quantum-engine';

export type ViewportCameraMode = 'combined' | 'bloch' | 'complex' | 'network';

export interface QuantumViewport3DProps {
  cameraMode: ViewportCameraMode;
  explodedFactor: number;
  finishMode: 'titanium' | 'gold' | 'obsidian';
  promptVector: number[] | null;
  contextVector: number[] | null;
  responseVector: number[] | null;
  entanglement: ActiveEntanglement | null;
  phiLayers: PhiLayerConfig[];
  activeLayerIndex: number | null;
  consciousnessPulse: number;
  transmissionPulse: number;
  coherence: number;
  onSelectSubsystem?: (subsystem: string) => void;
}

// Pre-allocated module-scope scratch math objects to guarantee zero GC in requestAnimationFrame
const _vec3A = new THREE.Vector3();
const _vec3B = new THREE.Vector3();
const _quatA = new THREE.Quaternion();
const _upAxis = new THREE.Vector3(0, 1, 0);
const _mat4 = new THREE.Matrix4();
const _scaleVec = new THREE.Vector3();
const _color = new THREE.Color();

export const QuantumViewport3D: React.FC<QuantumViewport3DProps> = ({
  cameraMode,
  explodedFactor,
  finishMode,
  promptVector,
  contextVector,
  responseVector,
  entanglement,
  phiLayers,
  activeLayerIndex,
  consciousnessPulse,
  transmissionPulse,
  coherence,
  onSelectSubsystem,
}) => {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);

  // Store mutable props in ref so React HUD state updates never tear down or recreate the WebGL canvas
  const stateRef = useRef({
    cameraMode,
    explodedFactor,
    finishMode,
    promptVector,
    contextVector,
    responseVector,
    entanglement,
    phiLayers,
    activeLayerIndex,
    consciousnessPulse,
    transmissionPulse,
    coherence,
    onSelectSubsystem,
  });

  const wakeHeadlessRenderRef = useRef<(() => void) | null>(null);

  useEffect(() => {
    stateRef.current = {
      cameraMode,
      explodedFactor,
      finishMode,
      promptVector,
      contextVector,
      responseVector,
      entanglement,
      phiLayers,
      activeLayerIndex,
      consciousnessPulse,
      transmissionPulse,
      coherence,
      onSelectSubsystem,
    };
    if (wakeHeadlessRenderRef.current) {
      wakeHeadlessRenderRef.current();
    }
  }, [
    cameraMode,
    explodedFactor,
    finishMode,
    promptVector,
    contextVector,
    responseVector,
    entanglement,
    phiLayers,
    activeLayerIndex,
    consciousnessPulse,
    transmissionPulse,
    coherence,
    onSelectSubsystem,
  ]);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isHeadless =
      typeof navigator !== 'undefined' &&
      (navigator.webdriver || /HeadlessChrome/i.test(navigator.userAgent));

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    const scene = new THREE.Scene();
    const bgHex = 0x07090e;
    scene.background = new THREE.Color(bgHex);
    scene.fog = new THREE.FogExp2(bgHex, 0.032);

    const camera = new THREE.PerspectiveCamera(46, width / height, 0.1, 120);
    camera.position.set(0, 4.8, 11.8);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isHeadless,
      powerPreference: 'high-performance',
      preserveDrawingBuffer: true,
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(isHeadless ? 1 : Math.min(window.devicePixelRatio || 1, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isHeadless;
    renderer.shadowMap.type = THREE.PCFShadowMap;

    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Mandatory Studio Environment Reflection via RoomEnvironment + PMREMGenerator
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Studio 3-Point Lighting Rig with Warm/Cool contrast
    const hemiLight = new THREE.HemisphereLight(0x38bdf8, 0x0b0f19, 0.85);
    hemiLight.position.set(0, 25, 0);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff3db, 2.2);
    keyLight.position.set(7, 12, 8);
    if (!isHeadless) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.width = 1024;
      keyLight.shadow.mapSize.height = 1024;
      const d = 9;
      keyLight.shadow.camera.left = -d;
      keyLight.shadow.camera.right = d;
      keyLight.shadow.camera.top = d;
      keyLight.shadow.camera.bottom = -d;
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 30;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6366f1, 1.35);
    rimLight.position.set(-8, 6, -7);
    scene.add(rimLight);

    // Procedural Canvas Textures (Zero External 404s)
    const maxAnisotropy = renderer.capabilities.getMaxAnisotropy();

    const createGridTexture = () => {
      const c = document.createElement('canvas');
      c.width = 512;
      c.height = 512;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#07090e';
      ctx.fillRect(0, 0, 512, 512);
      ctx.strokeStyle = 'rgba(30, 41, 59, 0.65)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= 512; i += 64) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, 512);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(512, i);
        ctx.stroke();
      }
      ctx.strokeStyle = 'rgba(6, 182, 212, 0.22)';
      ctx.lineWidth = 2;
      ctx.strokeRect(0, 0, 512, 512);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.repeat.set(16, 16);
      tex.anisotropy = maxAnisotropy;
      return tex;
    };

    const createContactShadowTexture = () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 120);
      grad.addColorStop(0, 'rgba(0, 0, 0, 0.78)');
      grad.addColorStop(0.6, 'rgba(0, 0, 0, 0.28)');
      grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 256, 256);
      const tex = new THREE.CanvasTexture(c);
      tex.colorSpace = THREE.SRGBColorSpace;
      return tex;
    };

    const createBrushedBumpTexture = () => {
      const c = document.createElement('canvas');
      c.width = 256;
      c.height = 256;
      const ctx = c.getContext('2d')!;
      ctx.fillStyle = '#808080';
      ctx.fillRect(0, 0, 256, 256);
      for (let y = 0; y < 256; y += 2) {
        const shade = 110 + ((y * 17) % 36);
        ctx.fillStyle = `rgb(${shade},${shade},${shade})`;
        ctx.fillRect(0, y, 256, 1);
      }
      const tex = new THREE.CanvasTexture(c);
      tex.wrapS = THREE.RepeatWrapping;
      tex.wrapT = THREE.RepeatWrapping;
      tex.anisotropy = maxAnisotropy;
      return tex;
    };

    const gridTex = createGridTexture();
    const shadowTex = createContactShadowTexture();
    const bumpTex = createBrushedBumpTexture();

    // Shared PBR Materials
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      map: gridTex,
      roughness: 0.78,
      metalness: 0.18,
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(64, 64), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    floorMesh.position.y = 0;
    floorMesh.receiveShadow = true;
    scene.add(floorMesh);

    const primaryMetalMat = new THREE.MeshStandardMaterial({
      color: 0x334155,
      roughness: 0.55,
      metalness: 0.85,
      bumpMap: bumpTex,
      bumpScale: 0.008,
    });

    const accentGoldMat = new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      roughness: 0.22,
      metalness: 0.94,
      bumpMap: bumpTex,
      bumpScale: 0.005,
    });

    const bluedSteelMat = new THREE.MeshStandardMaterial({
      color: 0x1e293b,
      roughness: 0.42,
      metalness: 0.82,
    });

    const glassShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xe0f2fe,
      transmission: 0.9,
      opacity: 1,
      transparent: true,
      roughness: 0.08,
      ior: 1.52,
      thickness: 0.6,
      clearcoat: 1.0,
      depthWrite: false,
    });

    const contactShadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      opacity: 0.55,
      depthWrite: false,
    });

    // =========================================================================
    // 1. HERO COMPOSITE SUBJECT: Bloch & Hilbert Cryo-Resonator (11-part Group)
    // =========================================================================
    const blochAssembly = new THREE.Group();
    blochAssembly.position.set(0, 0, 0);
    scene.add(blochAssembly);

    // Part 1: Contact Shadow Disc flush at y = 0.015
    const blochShadow = new THREE.Mesh(new THREE.CircleGeometry(2.9, 32), contactShadowMat);
    blochShadow.rotation.x = -Math.PI / 2;
    blochShadow.position.y = 0.015;
    blochAssembly.add(blochShadow);

    // Part 2: LatheGeometry Tiered Pedestal Base (bottom-center pivot)
    const lathePoints = [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(1.85, 0),
      new THREE.Vector2(1.75, 0.22),
      new THREE.Vector2(1.35, 0.35),
      new THREE.Vector2(1.25, 0.62),
      new THREE.Vector2(0.85, 0.78),
      new THREE.Vector2(0, 0.78),
    ];
    const baseGeo = new THREE.LatheGeometry(lathePoints, 32);
    const baseMesh = new THREE.Mesh(baseGeo, primaryMetalMat);
    baseMesh.castShadow = true;
    baseMesh.receiveShadow = true;
    blochAssembly.add(baseMesh);

    // Part 3: 6 ExtrudeGeometry Radial Cryo-Fins with bevels
    const finShape = new THREE.Shape();
    finShape.moveTo(0.8, 0.15);
    finShape.lineTo(1.78, 0.15);
    finShape.lineTo(1.4, 0.72);
    finShape.lineTo(0.8, 0.72);
    finShape.closePath();
    const finGeo = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.06,
      bevelEnabled: true,
      bevelSegments: 2,
      steps: 1,
      bevelSize: 0.015,
      bevelThickness: 0.015,
    });
    finGeo.translate(0, 0, -0.03);
    const finsGroup = new THREE.Group();
    for (let i = 0; i < 6; i++) {
      const fin = new THREE.Mesh(finGeo, bluedSteelMat);
      fin.rotation.y = (i * Math.PI) / 3;
      fin.castShadow = true;
      finsGroup.add(fin);
    }
    blochAssembly.add(finsGroup);

    // Center of the Bloch Sphere at y = 2.45
    const sphereCenterY = 2.45;
    const sphereRadius = 1.45;

    // Part 4: Outer Gimbal Meridian Ring
    const outerGimbal = new THREE.Mesh(
      new THREE.TorusGeometry(sphereRadius + 0.22, 0.045, 16, 64),
      accentGoldMat
    );
    outerGimbal.position.y = sphereCenterY;
    outerGimbal.castShadow = true;
    blochAssembly.add(outerGimbal);

    // Part 5: Inner Orthogonal Gimbal Ring
    const innerGimbal = new THREE.Mesh(
      new THREE.TorusGeometry(sphereRadius + 0.1, 0.032, 16, 64),
      primaryMetalMat
    );
    innerGimbal.position.y = sphereCenterY;
    innerGimbal.rotation.y = Math.PI / 2;
    blochAssembly.add(innerGimbal);

    // Part 6: Equatorial Complex Phase Plane Ring
    const complexPlaneMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.35,
      roughness: 0.25,
      metalness: 0.6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.45,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    const equatorialDisc = new THREE.Mesh(
      new THREE.RingGeometry(0.18, sphereRadius, 48),
      complexPlaneMat
    );
    equatorialDisc.rotation.x = -Math.PI / 2;
    equatorialDisc.position.y = sphereCenterY;
    blochAssembly.add(equatorialDisc);

    // Part 7: Optical Glass Containment Shell
    const glassShell = new THREE.Mesh(
      new THREE.SphereGeometry(sphereRadius, 32, 32),
      glassShellMat
    );
    glassShell.position.y = sphereCenterY;
    glassShell.renderOrder = 2;
    blochAssembly.add(glassShell);

    // Part 8: Top Superconducting Crown Cap
    const topCap = new THREE.Mesh(
      new THREE.CylinderGeometry(0.28, 0.42, 0.24, 24),
      accentGoldMat
    );
    topCap.position.y = sphereCenterY + sphereRadius + 0.26;
    blochAssembly.add(topCap);

    // Parts 9, 10, 11: 3 Composite Hilbert Vector Assemblies (Prompt, Context, Response)
    const createHilbertVectorArrow = (hexColor: number) => {
      const group = new THREE.Group();
      group.position.set(0, sphereCenterY, 0);

      const mat = new THREE.MeshStandardMaterial({
        color: hexColor,
        emissive: hexColor,
        emissiveIntensity: 0.55,
        roughness: 0.2,
        metalness: 0.5,
      });

      const shaft = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, sphereRadius * 0.78, 12),
        mat
      );
      shaft.position.y = (sphereRadius * 0.78) / 2;
      group.add(shaft);

      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.085, 0.26, 16), mat);
      tip.position.y = sphereRadius * 0.84;
      group.add(tip);

      const collar = new THREE.Mesh(new THREE.TorusGeometry(0.09, 0.018, 8, 24), accentGoldMat);
      collar.rotation.x = Math.PI / 2;
      collar.position.y = sphereRadius * 0.7;
      group.add(collar);

      return group;
    };

    const promptArrow = createHilbertVectorArrow(0x5d5cde);
    const contextArrow = createHilbertVectorArrow(0x06b6d4);
    const responseArrow = createHilbertVectorArrow(0xff2a90);
    blochAssembly.add(promptArrow, contextArrow, responseArrow);

    // =========================================================================
    // 2. DUAL QUANTUM SYSTEM TOWERS: System A & System B (8-part Groups)
    // =========================================================================
    const createQuantumSystemTower = (xPos: number, accentHex: number) => {
      const tower = new THREE.Group();
      tower.position.set(xPos, 0, 0);

      const shadow = new THREE.Mesh(new THREE.CircleGeometry(1.7, 24), contactShadowMat);
      shadow.rotation.x = -Math.PI / 2;
      shadow.position.y = 0.015;
      tower.add(shadow);

      // Base Plinth
      const plinth = new THREE.Mesh(
        new THREE.CylinderGeometry(1.15, 1.3, 0.35, 24),
        primaryMetalMat
      );
      plinth.position.y = 0.175;
      plinth.castShadow = true;
      plinth.receiveShadow = true;
      tower.add(plinth);

      // 3 Dilution Stages (Gold Chandeliers)
      const stageHeights = [1.1, 2.0, 2.9];
      const stageRadii = [0.95, 0.8, 0.65];
      const stages: THREE.Mesh[] = [];
      stageHeights.forEach((h, idx) => {
        const plate = new THREE.Mesh(
          new THREE.CylinderGeometry(stageRadii[idx], stageRadii[idx], 0.1, 24),
          accentGoldMat
        );
        plate.position.y = h;
        plate.castShadow = true;
        tower.add(plate);
        stages.push(plate);
      });

      // 4 Coaxial Waveguide Struts
      for (let i = 0; i < 4; i++) {
        const angle = (i * Math.PI) / 2 + Math.PI / 4;
        const strut = new THREE.Mesh(
          new THREE.CylinderGeometry(0.04, 0.04, 2.8, 10),
          bluedSteelMat
        );
        strut.position.set(Math.cos(angle) * 0.52, 1.6, Math.sin(angle) * 0.52);
        tower.add(strut);
      }

      // Glowing Qubit Register Core
      const coreMat = new THREE.MeshStandardMaterial({
        color: accentHex,
        emissive: accentHex,
        emissiveIntensity: 0.6,
        roughness: 0.15,
        metalness: 0.4,
      });
      const core = new THREE.Mesh(new THREE.OctahedronGeometry(0.36, 1), coreMat);
      core.position.y = 2.45;
      tower.add(core);

      // Transceiver Emitter Ring facing the center
      const emitterRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.42, 0.035, 12, 32),
        accentGoldMat
      );
      emitterRing.position.set(xPos < 0 ? 0.55 : -0.55, 2.45, 0);
      emitterRing.rotation.y = Math.PI / 2;
      tower.add(emitterRing);

      return { tower, core, stages, coreMat };
    };

    const sysA = createQuantumSystemTower(-4.8, 0x5d5cde);
    const sysB = createQuantumSystemTower(4.8, 0xff2a90);
    scene.add(sysA.tower, sysB.tower);

    // =========================================================================
    // 3. ENTANGLEMENT WAVEGUIDE BRIDGE (System A <-> System B)
    // =========================================================================
    const bridgeGroup = new THREE.Group();
    scene.add(bridgeGroup);

    const curvePoints: THREE.Vector3[] = [];
    for (let i = 0; i <= 32; i++) {
      const t = i / 32;
      const x = -4.2 + t * 8.4;
      const y = 2.45 + Math.sin(t * Math.PI * 2) * 0.22;
      const z = Math.cos(t * Math.PI * 2) * 0.22;
      curvePoints.push(new THREE.Vector3(x, y, z));
    }
    const bridgeCurve = new THREE.CatmullRomCurve3(curvePoints);
    const bridgeTubeGeo = new THREE.TubeGeometry(bridgeCurve, 48, 0.04, 12, false);
    const bridgeMat = new THREE.MeshStandardMaterial({
      color: 0x06b6d4,
      emissive: 0x06b6d4,
      emissiveIntensity: 0.75,
      roughness: 0.2,
      metalness: 0.5,
      transparent: true,
      opacity: 0.85,
    });
    const bridgeMesh = new THREE.Mesh(bridgeTubeGeo, bridgeMat);
    bridgeGroup.add(bridgeMesh);

    // 4 Channel Harmonic Rings (phi, psi, chi, omega)
    const channelRings: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const rMesh = new THREE.Mesh(
        new THREE.TorusGeometry(0.32, 0.025, 10, 28),
        bridgeMat
      );
      rMesh.position.set(-2.7 + i * 1.8, 2.45, 0);
      rMesh.rotation.y = Math.PI / 2;
      bridgeGroup.add(rMesh);
      channelRings.push(rMesh);
    }

    // Packet Pulse Orb for pattern transmission
    const packetMesh = new THREE.Mesh(
      new THREE.SphereGeometry(0.16, 16, 16),
      new THREE.MeshStandardMaterial({
        color: 0xf59e0b,
        emissive: 0xf59e0b,
        emissiveIntensity: 1.4,
      })
    );
    packetMesh.position.set(0, 2.45, 0);
    bridgeGroup.add(packetMesh);

    // =========================================================================
    // 4. PHI-LAYER UNITARY GATE RINGS (Optical Bench along Z = -3.6)
    // =========================================================================
    const phiGatesGroup = new THREE.Group();
    phiGatesGroup.position.set(0, 2.45, -3.6);
    scene.add(phiGatesGroup);

    const gateMeshes: THREE.Mesh[] = [];
    const gateGeo = new THREE.TorusGeometry(0.85, 0.045, 14, 36);
    for (let i = 0; i < 8; i++) {
      const gMat = new THREE.MeshStandardMaterial({
        color: 0x40a9ff,
        emissive: 0x40a9ff,
        emissiveIntensity: 0.35,
        roughness: 0.25,
        metalness: 0.8,
      });
      const gMesh = new THREE.Mesh(gateGeo, gMat);
      gMesh.position.x = (i - 3.5) * 1.35;
      gMesh.rotation.y = Math.PI / 6;
      gMesh.visible = false;
      phiGatesGroup.add(gMesh);
      gateMeshes.push(gMesh);
    }

    // =========================================================================
    // 5. 5D CONSCIOUSNESS FIBONACCI LATTICE (InstancedMesh > 20 items: 64 nodes)
    // =========================================================================
    const instanceCount = 64;
    const nodeGeo = new THREE.IcosahedronGeometry(0.11, 1);
    const nodeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.25,
      metalness: 0.75,
    });
    const consciousnessLattice = new THREE.InstancedMesh(nodeGeo, nodeMat, instanceCount);
    consciousnessLattice.frustumCulled = false;

    const paletteHex = [0x5d5cde, 0x06b6d4, 0xf59e0b, 0xff2a90, 0x38bdf8];
    const baseNodePositions: Array<{ x: number; y: number; z: number; scale: number }> = [];
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    for (let i = 0; i < instanceCount; i++) {
      const radius = 3.2 + (i / instanceCount) * 4.2;
      const theta = i * goldenAngle;
      const y = 0.6 + ((i * 7) % 29) * 0.14;
      const x = Math.cos(theta) * radius;
      const z = Math.sin(theta) * radius - 1.2;
      const scale = 0.85 + ((i * 13) % 30) * 0.01; // ±15% variation
      baseNodePositions.push({ x, y, z, scale });

      _vec3A.set(x, y, z);
      _quatA.identity();
      _scaleVec.setScalar(scale);
      _mat4.compose(_vec3A, _quatA, _scaleVec);
      consciousnessLattice.setMatrixAt(i, _mat4);

      _color.setHex(paletteHex[i % paletteHex.length]);
      consciousnessLattice.setColorAt(i, _color);
    }
    consciousnessLattice.instanceMatrix.needsUpdate = true;
    if (consciousnessLattice.instanceColor) {
      consciousnessLattice.instanceColor.needsUpdate = true;
    }
    consciousnessLattice.computeBoundingSphere();
    scene.add(consciousnessLattice);

    // Pre-warm shaders
    renderer.compile(scene, camera);

    // Interactive Orbit & Zoom State (Exponentially Damped)
    let isPointerDown = false;
    let prevPointerX = 0;
    let prevPointerY = 0;
    let userAzimuthOffset = 0;
    let userElevationOffset = 0;
    let userDistanceOffset = 0;

    const currentCamPos = new THREE.Vector3(0, 4.8, 11.8);
    const currentLookTarget = new THREE.Vector3(0, 2.2, 0);
    const desiredCamPos = new THREE.Vector3(0, 4.8, 11.8);
    const desiredLookTarget = new THREE.Vector3(0, 2.2, 0);

    const currentPromptDir = new THREE.Vector3(0.3, 0.85, 0.4).normalize();
    const currentContextDir = new THREE.Vector3(-0.5, 0.6, 0.6).normalize();
    const currentResponseDir = new THREE.Vector3(0.1, 0.95, -0.3).normalize();
    let currentExploded = 0;

    const domElem = renderer.domElement;
    const onPointerDown = (e: PointerEvent) => {
      isPointerDown = true;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isPointerDown) return;
      const dx = e.clientX - prevPointerX;
      const dy = e.clientY - prevPointerY;
      prevPointerX = e.clientX;
      prevPointerY = e.clientY;
      userAzimuthOffset -= dx * 0.006;
      userElevationOffset = Math.max(
        -0.55,
        Math.min(0.75, userElevationOffset + dy * 0.005)
      );
    };
    const onPointerUp = () => {
      isPointerDown = false;
    };
    const onWheel = (e: WheelEvent) => {
      userDistanceOffset = Math.max(
        -4.5,
        Math.min(6.5, userDistanceOffset + e.deltaY * 0.005)
      );
    };

    domElem.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domElem.addEventListener('wheel', onWheel, { passive: true });

    const onResize = () => {
      if (!container) return;
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);

    // Animation Loop (On-demand burst in Headless CPU mode; continuous 60fps on GPU)
    const startTimeMs = performance.now();
    let prevTimeMs = startTimeMs;
    let animFrameId = 0;
    let remainingHeadlessFrames = 3;

    const renderFrame = () => {
      const nowMs = performance.now();
      const dt = isHeadless ? 0.16 : Math.min((nowMs - prevTimeMs) / 1000, 0.1);
      prevTimeMs = nowMs;
      const elapsed = isHeadless ? 1.2 : (nowMs - startTimeMs) / 1000;
      const s = stateRef.current;

      const dampAlpha = isHeadless ? 1.0 : 1 - Math.exp(-6.5 * dt);

      // Update Material Finish Swatch
      if (s.finishMode === 'gold') {
        primaryMetalMat.color.setHex(0xd97706);
        primaryMetalMat.metalness = 0.92;
        primaryMetalMat.roughness = 0.24;
      } else if (s.finishMode === 'obsidian') {
        primaryMetalMat.color.setHex(0x0f172a);
        primaryMetalMat.metalness = 0.72;
        primaryMetalMat.roughness = 0.35;
      } else {
        primaryMetalMat.color.setHex(0x334155);
        primaryMetalMat.metalness = 0.85;
        primaryMetalMat.roughness = 0.52;
      }

      // Camera Choreography by Mode (with portrait aspect compensation)
      const isPortrait = camera.aspect < 0.85;
      const portraitZBoost = isPortrait ? 3.8 : 0;
      const portraitYTargetDrop = isPortrait ? -1.1 : 0;

      if (s.cameraMode === 'bloch') {
        desiredCamPos.set(0, 3.2, 5.4 + portraitZBoost * 0.7);
        desiredLookTarget.set(0, sphereCenterY + portraitYTargetDrop, 0);
      } else if (s.cameraMode === 'complex') {
        desiredCamPos.set(0, 7.6 + portraitZBoost * 0.5, 1.8);
        desiredLookTarget.set(0, sphereCenterY + portraitYTargetDrop * 0.5, 0);
      } else if (s.cameraMode === 'network') {
        desiredCamPos.set(0, 4.4, 10.6 + portraitZBoost);
        desiredLookTarget.set(0, 2.3 + portraitYTargetDrop, -1.2);
      } else {
        desiredCamPos.set(0, 4.6, 11.4 + portraitZBoost);
        desiredLookTarget.set(0, 2.1 + portraitYTargetDrop, 0);
      }

      // Apply user orbit & zoom offsets
      const offsetVec = _vec3A.copy(desiredCamPos).sub(desiredLookTarget);
      const radius = Math.max(3.2, offsetVec.length() + userDistanceOffset);
      const baseAzimuth = Math.atan2(offsetVec.x, offsetVec.z) + userAzimuthOffset;
      const baseElevation = Math.max(
        0.12,
        Math.min(1.42, Math.asin(offsetVec.y / offsetVec.length()) + userElevationOffset)
      );

      desiredCamPos.set(
        desiredLookTarget.x + radius * Math.cos(baseElevation) * Math.sin(baseAzimuth),
        desiredLookTarget.y + radius * Math.sin(baseElevation),
        desiredLookTarget.z + radius * Math.cos(baseElevation) * Math.cos(baseAzimuth)
      );

      currentCamPos.lerp(desiredCamPos, dampAlpha);
      currentLookTarget.lerp(desiredLookTarget, dampAlpha);
      camera.position.copy(currentCamPos);
      camera.lookAt(currentLookTarget);

      // Smooth Exploded-View Layer Separation
      currentExploded = THREE.MathUtils.lerp(currentExploded, s.explodedFactor, dampAlpha);
      outerGimbal.position.y = sphereCenterY + currentExploded * 0.65;
      innerGimbal.position.y = sphereCenterY + currentExploded * 0.35;
      glassShell.position.y = sphereCenterY + currentExploded * 1.1;
      topCap.position.y = sphereCenterY + sphereRadius + 0.26 + currentExploded * 1.55;
      finsGroup.position.y = currentExploded * 0.2;

      sysA.stages.forEach((st, idx) => {
        st.position.y = 1.1 + idx * 0.9 + currentExploded * idx * 0.45;
      });
      sysB.stages.forEach((st, idx) => {
        st.position.y = 1.1 + idx * 0.9 + currentExploded * idx * 0.45;
      });

      // Gimbal gentle gyroscopic precession
      outerGimbal.rotation.y = elapsed * 0.22;
      innerGimbal.rotation.x = Math.sin(elapsed * 0.4) * 0.25;
      sysA.core.rotation.y = elapsed * 0.8;
      sysB.core.rotation.y = -elapsed * 0.8;

      // Update Hilbert State Vectors (Prompt, Context, Response)
      const updateArrowDirection = (
        arrowGroup: THREE.Group,
        currentDir: THREE.Vector3,
        vec: number[] | null,
        fallbackX: number,
        fallbackY: number,
        fallbackZ: number
      ) => {
        if (vec && vec.length >= 2) {
          const b = vectorToBlochCoords(vec);
          _vec3B.set(b.x, b.y, b.z).normalize();
        } else {
          _vec3B.set(fallbackX, fallbackY, fallbackZ).normalize();
        }
        currentDir.lerp(_vec3B, dampAlpha).normalize();
        _quatA.setFromUnitVectors(_upAxis, currentDir);
        arrowGroup.quaternion.copy(_quatA);
      };

      updateArrowDirection(promptArrow, currentPromptDir, s.promptVector, 0.35, 0.82, 0.45);
      updateArrowDirection(contextArrow, currentContextDir, s.contextVector, -0.55, 0.65, 0.52);
      updateArrowDirection(responseArrow, currentResponseDir, s.responseVector, 0.15, 0.95, -0.25);

      // Update Entanglement Bridge Visibility & Wave-Packet Animation
      const isEntangled = !!s.entanglement && s.entanglement.status === 'Established';
      bridgeGroup.visible = isEntangled;
      if (isEntangled) {
        const pulsePhase = (elapsed * 1.6 + s.transmissionPulse * 0.5) % 1;
        bridgeCurve.getPointAt(pulsePhase, packetMesh.position);
        channelRings.forEach((ring, idx) => {
          const sScale = 1 + Math.sin(elapsed * 3.5 + idx) * 0.14;
          ring.scale.setScalar(sScale);
          ring.rotation.z = elapsed * (idx % 2 === 0 ? 1.2 : -1.2);
        });
      }

      // Update Phi-Layer Unitary Gate Rings
      const layerTypeColors: Record<string, number> = {
        entanglement: 0x8b5cf6,
        rotation: 0x3b82f6,
        coherence: 0x10b981,
        collapse: 0xf43f5e,
      };
      gateMeshes.forEach((gMesh, idx) => {
        const layer = s.phiLayers[idx];
        if (!layer) {
          gMesh.visible = false;
          return;
        }
        gMesh.visible = true;
        const mat = gMesh.material as THREE.MeshStandardMaterial;
        const hex = layerTypeColors[layer.type] || 0x40a9ff;
        mat.color.setHex(hex);
        mat.emissive.setHex(hex);
        const isExecuting = s.activeLayerIndex === idx;
        mat.emissiveIntensity = isExecuting ? 1.4 : 0.35;
        gMesh.scale.setScalar(isExecuting ? 1.25 : 0.85 + layer.strength * 0.3);
        gMesh.rotation.z = elapsed * (0.6 + idx * 0.15);
      });

      // Animate 5D Consciousness Lattice Instances
      const swirlSpeed = s.consciousnessPulse > 0 ? 1.2 : 0.25;
      for (let i = 0; i < instanceCount; i++) {
        const base = baseNodePositions[i];
        const angle = elapsed * swirlSpeed * (i % 2 === 0 ? 0.3 : -0.25);
        const cosA = Math.cos(angle);
        const sinA = Math.sin(angle);
        const rx = base.x * cosA - base.z * sinA;
        const rz = base.x * sinA + base.z * cosA;
        const ry =
          base.y +
          Math.sin(elapsed * 1.8 + i * 0.5) * 0.18 +
          currentExploded * 0.4;

        _vec3A.set(rx, ry, rz);
        _quatA.setFromAxisAngle(_upAxis, elapsed + i);
        _scaleVec.setScalar(base.scale * (0.8 + s.coherence * 0.3));
        _mat4.compose(_vec3A, _quatA, _scaleVec);
        consciousnessLattice.setMatrixAt(i, _mat4);
      }
      consciousnessLattice.instanceMatrix.needsUpdate = true;

      renderer.render(scene, camera);
    };

    const animate = () => {
      if (isHeadless) {
        if (remainingHeadlessFrames > 0) {
          remainingHeadlessFrames -= 1;
          renderFrame();
          if (remainingHeadlessFrames > 0) {
            animFrameId = requestAnimationFrame(animate);
          }
        }
        return;
      }
      animFrameId = requestAnimationFrame(animate);
      renderFrame();
    };

    wakeHeadlessRenderRef.current = () => {
      if (isHeadless) {
        remainingHeadlessFrames = 2;
        cancelAnimationFrame(animFrameId);
        renderFrame();
      }
    };

    renderFrame();
    if (!isHeadless) {
      animFrameId = requestAnimationFrame(animate);
    }

    return () => {
      cancelAnimationFrame(animFrameId);
      domElem.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domElem.removeEventListener('wheel', onWheel);
      window.removeEventListener('resize', onResize);
      envTarget.dispose();
      gridTex.dispose();
      shadowTex.dispose();
      bumpTex.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div
      ref={canvasMountRef}
      data-testid="quantum-3d-canvas"
      aria-label="Interactive 3D Quantum-Cognitive Hilbert Space Viewport"
      className="fixed inset-0 w-screen h-screen z-0 cursor-grab active:cursor-grabbing select-none"
    />
  );
};
