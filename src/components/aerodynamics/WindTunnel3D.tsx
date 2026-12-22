'use client';

import React, { useEffect, useRef, useState, useMemo } from 'react';
import * as THREE from 'three';
import {
  Wind,
  Gauge,
  AlertTriangle,
  Eye,
  Layers,
  RotateCcw,
  Sliders,
  Zap,
  ArrowDown,
  Flame,
  Camera,
} from 'lucide-react';

type AeroMode = 'Z_MODE' | 'DRS_OPEN' | 'X_MODE_2026';
type RearWingTrim = 'MONZA_LOW' | 'SPA_MEDIUM' | 'SILVERSTONE_HIGH' | 'MONACO_MAX';
type CameraPreset = 'THREE_QUARTER' | 'SIDE_RAKE' | 'VENTURI_LOW' | 'TOP_DOWN' | 'REAR_WAKE';

const REAR_WING_SPECS: Record<
  RearWingTrim,
  { label: string; clRear: number; cdRear: number; pitchRad: number }
> = {
  MONZA_LOW: { label: 'Monza Low', clRear: 0.72, cdRear: 0.19, pitchRad: 0.14 },
  SPA_MEDIUM: { label: 'Spa Med', clRear: 1.02, cdRear: 0.27, pitchRad: 0.28 },
  SILVERSTONE_HIGH: { label: 'Silverstone High', clRear: 1.28, cdRear: 0.35, pitchRad: 0.42 },
  MONACO_MAX: { label: 'Monaco Max', clRear: 1.52, cdRear: 0.44, pitchRad: 0.56 },
};

const CAMERA_PRESETS: Record<
  CameraPreset,
  { label: string; theta: number; phi: number; radius: number; targetY: number }
> = {
  THREE_QUARTER: { label: '3/4 Aero', theta: 0.72, phi: 1.24, radius: 6.8, targetY: 0.45 },
  SIDE_RAKE: { label: 'Side Rake', theta: Math.PI / 2, phi: 1.44, radius: 6.4, targetY: 0.42 },
  VENTURI_LOW: { label: 'Venturi Floor', theta: 0.45, phi: 1.50, radius: 5.5, targetY: 0.28 },
  TOP_DOWN: { label: 'Top-Down CFD', theta: 0.01, phi: 0.18, radius: 7.4, targetY: 0.2 },
  REAR_WAKE: { label: 'Rear Diffuser', theta: Math.PI - 0.52, phi: 1.32, radius: 5.8, targetY: 0.5 },
};

interface AeroPhysicsOutput {
  clTotal: number;
  cdTotal: number;
  ldRatio: number;
  downforceKg: number;
  downforceKn: number;
  dragKg: number;
  dragKn: number;
  frontSharePct: number;
  floorSharePct: number;
  rearSharePct: number;
  estimatedVmaxKmh: number;
  lateralGPotential: number;
  porpoisingSeverity: number; // 0 to 1
  balanceLabel: 'OVERSTEER' | 'NEUTRAL' | 'UNDERSTEER';
}

function computeAeroPhysics(
  speedKmh: number,
  frontWingDeg: number,
  rearTrim: RearWingTrim,
  rideHeightMm: number,
  aeroMode: AeroMode
): AeroPhysicsOutput {
  const rho = 1.225; // kg/m^3 standard sea-level air
  const area = 1.45; // m^2 reference frontal area
  const v = speedKmh / 3.6; // m/s
  const q = 0.5 * rho * v * v;

  const rw = REAR_WING_SPECS[rearTrim];

  // Front wing Cl / Cd response
  let clFront = 0.65 + (frontWingDeg / 12) * 0.48;
  let cdFront = 0.12 + (frontWingDeg / 12) * 0.10;

  // Rear wing Cl / Cd
  let clRear = rw.clRear;
  let cdRear = rw.cdRear;

  // Venturi underfloor ground-effect curve: peaks around 18mm, stalls below 16mm at high speed
  const groundEffectPeak = Math.exp(-Math.pow((rideHeightMm - 19) / 14, 2));
  let clFloor = 1.45 + groundEffectPeak * 0.92;
  const cdChassisBase = 0.44;

  // Porpoising / Venturi stall onset at low ride height + high speed
  const speedFactor = Math.max(0, (speedKmh - 210) / 140);
  const lowHeightFactor = Math.max(0, (18 - rideHeightMm) / 6);
  const porpoisingSeverity = Math.min(1, speedFactor * lowHeightFactor);

  if (porpoisingSeverity > 0.05) {
    // Stall dumps part of floor suction cyclically
    clFloor *= 1 - porpoisingSeverity * 0.24;
  }

  // Aero mode reductions
  if (aeroMode === 'DRS_OPEN') {
    clRear *= 0.62;
    cdRear *= 0.48;
  } else if (aeroMode === 'X_MODE_2026') {
    // Active front + rear low drag trim
    clFront *= 0.56;
    cdFront *= 0.52;
    clRear *= 0.54;
    cdRear *= 0.40;
  }

  const clTotal = clFront + clFloor + clRear;
  const cdTotal = cdChassisBase + cdFront + cdRear;
  const ldRatio = clTotal / Math.max(0.1, cdTotal);

  const downforceN = q * clTotal * area;
  const dragN = q * cdTotal * area;

  const downforceKg = downforceN / 9.80665;
  const dragKg = dragN / 9.80665;

  const frontSharePct = ((clFront + clFloor * 0.44) / clTotal) * 100;
  const floorSharePct = (clFloor / clTotal) * 100;
  const rearSharePct = 100 - frontSharePct;

  // Estimate Vmax from ~760 kW net wheel power (P = 0.5 * rho * Cd * A * v^3 + rolling)
  const wheelPowerW = 745000;
  const vmaxMs = Math.cbrt((2 * wheelPowerW) / (rho * cdTotal * area * 1.12));
  const estimatedVmaxKmh = Math.min(378, Math.round(vmaxMs * 3.6));

  // Lateral G potential with 798 kg car + Pirelli slick mu ~ 1.65
  const massKg = 798;
  const normalForceN = massKg * 9.80665 + downforceN;
  const mu = 1.55;
  const lateralGPotential = Math.min(6.2, (mu * normalForceN) / (massKg * 9.80665));

  const balanceLabel =
    frontSharePct > 46.8 ? 'OVERSTEER' : frontSharePct < 43.2 ? 'UNDERSTEER' : 'NEUTRAL';

  return {
    clTotal,
    cdTotal,
    ldRatio,
    downforceKg,
    downforceKn: downforceN / 1000,
    dragKg,
    dragKn: dragN / 1000,
    frontSharePct,
    floorSharePct,
    rearSharePct,
    estimatedVmaxKmh,
    lateralGPotential,
    porpoisingSeverity,
    balanceLabel,
  };
}

export const WindTunnel3D: React.FC = () => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Interactive Wind Tunnel Engineering Parameters
  const [speedKmh, setSpeedKmh] = useState<number>(275);
  const [frontWingDeg, setFrontWingDeg] = useState<number>(6.5);
  const [rearTrim, setRearTrim] = useState<RearWingTrim>('SILVERSTONE_HIGH');
  const [rideHeightMm, setRideHeightMm] = useState<number>(21);
  const [aeroMode, setAeroMode] = useState<AeroMode>('Z_MODE');

  // Visual overlays
  const [showStreamlines, setShowStreamlines] = useState<boolean>(true);
  const [showPressureMap, setShowPressureMap] = useState<boolean>(true);
  const [wireframeMode, setWireframeMode] = useState<boolean>(false);
  const [activeCamera, setActiveCamera] = useState<CameraPreset>('THREE_QUARTER');
  const [webglError, setWebglError] = useState<string | null>(null);

  const physics = useMemo(
    () => computeAeroPhysics(speedKmh, frontWingDeg, rearTrim, rideHeightMm, aeroMode),
    [speedKmh, frontWingDeg, rearTrim, rideHeightMm, aeroMode]
  );

  // Store latest parameters in a ref so the Three.js RAF loop reads them with zero re-initialization
  const simRef = useRef({
    speedKmh,
    frontWingDeg,
    rearTrim,
    rideHeightMm,
    aeroMode,
    showStreamlines,
    showPressureMap,
    wireframeMode,
    porpoisingSeverity: physics.porpoisingSeverity,
    cameraTarget: { ...CAMERA_PRESETS.THREE_QUARTER },
  });

  useEffect(() => {
    simRef.current.speedKmh = speedKmh;
    simRef.current.frontWingDeg = frontWingDeg;
    simRef.current.rearTrim = rearTrim;
    simRef.current.rideHeightMm = rideHeightMm;
    simRef.current.aeroMode = aeroMode;
    simRef.current.showStreamlines = showStreamlines;
    simRef.current.showPressureMap = showPressureMap;
    simRef.current.wireframeMode = wireframeMode;
    simRef.current.porpoisingSeverity = physics.porpoisingSeverity;
  }, [
    speedKmh,
    frontWingDeg,
    rearTrim,
    rideHeightMm,
    aeroMode,
    showStreamlines,
    showPressureMap,
    wireframeMode,
    physics.porpoisingSeverity,
  ]);

  // Camera preset switcher
  const applyCameraPreset = (preset: CameraPreset) => {
    setActiveCamera(preset);
    simRef.current.cameraTarget = { ...CAMERA_PRESETS[preset] };
  };

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: 'high-performance' });
    } catch {
      setWebglError('WebGL context could not be initialized in this browser environment.');
      return;
    }

    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setClearColor(0x07080b, 1);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x07080b, 0.042);

    const camera = new THREE.PerspectiveCamera(
      40,
      container.clientWidth / Math.max(1, container.clientHeight),
      0.1,
      100
    );

    // Lighting — Wind Tunnel Overhead Studio Strips + Rim Lights
    const ambient = new THREE.AmbientLight(0xd4d4d8, 0.55);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.2);
    keyLight.position.set(4, 9, 5);
    scene.add(keyLight);

    const redRimLight = new THREE.PointLight(0xe10600, 4.5, 16);
    redRimLight.position.set(-4.5, 2.2, -3.5);
    scene.add(redRimLight);

    const cyanFillLight = new THREE.PointLight(0x06b6d4, 3.5, 16);
    cyanFillLight.position.set(4.5, 1.8, -3.5);
    scene.add(cyanFillLight);

    // Rolling-Road Wind Tunnel Floor & Grid
    const floorMat = new THREE.MeshStandardMaterial({
      color: 0x0b0c10,
      roughness: 0.72,
      metalness: 0.25,
    });
    const floorMesh = new THREE.Mesh(new THREE.PlaneGeometry(36, 20), floorMat);
    floorMesh.rotation.x = -Math.PI / 2;
    scene.add(floorMesh);

    // Animated rolling-road measurement strips
    const rollingStrips: THREE.Mesh[] = [];
    const stripGeo = new THREE.PlaneGeometry(0.06, 6.2);
    const stripMat = new THREE.MeshBasicMaterial({
      color: 0x27272a,
      transparent: true,
      opacity: 0.65,
    });
    for (let i = -8; i <= 8; i++) {
      const strip = new THREE.Mesh(stripGeo, stripMat);
      strip.rotation.x = -Math.PI / 2;
      strip.position.set(i * 1.2, 0.005, 0);
      scene.add(strip);
      rollingStrips.push(strip);
    }

    // Wind tunnel longitudinal guide lines
    const railGeo = new THREE.PlaneGeometry(24, 0.03);
    const railMat = new THREE.MeshBasicMaterial({ color: 0xe10600, transparent: true, opacity: 0.35 });
    [-2.4, 2.4].forEach((zPos) => {
      const rail = new THREE.Mesh(railGeo, railMat);
      rail.rotation.x = -Math.PI / 2;
      rail.position.set(0, 0.008, zPos);
      scene.add(rail);
    });

    // Overhead wind-tunnel light bars
    const lightBarGeo = new THREE.BoxGeometry(10, 0.06, 0.14);
    const lightBarMat = new THREE.MeshBasicMaterial({ color: 0xe4e4e7, transparent: true, opacity: 0.28 });
    [-1.6, 0, 1.6].forEach((zPos) => {
      const bar = new THREE.Mesh(lightBarGeo, lightBarMat);
      bar.position.set(0, 4.2, zPos);
      scene.add(bar);
    });

    // =========================================================================
    // PROCEDURAL 3D GROUND-EFFECT F1 CAR
    // Orientation: Front of car faces -X (into incoming airflow from -X to +X)
    // =========================================================================
    const carGroup = new THREE.Group();
    scene.add(carGroup);

    const carbonMat = new THREE.MeshStandardMaterial({
      color: 0x16171d,
      roughness: 0.36,
      metalness: 0.62,
    });
    const darkCarbonMat = new THREE.MeshStandardMaterial({
      color: 0x0d0e12,
      roughness: 0.5,
      metalness: 0.45,
    });
    const redAccentMat = new THREE.MeshStandardMaterial({
      color: 0xe10600,
      roughness: 0.28,
      metalness: 0.55,
      emissive: 0x3b0200,
      emissiveIntensity: 0.35,
    });
    const titaniumMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.22,
      metalness: 0.92,
    });
    const tyreRubberMat = new THREE.MeshStandardMaterial({
      color: 0x18181b,
      roughness: 0.85,
      metalness: 0.1,
    });
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x27272a,
      roughness: 0.3,
      metalness: 0.85,
    });

    const carMaterials: THREE.MeshStandardMaterial[] = [
      carbonMat,
      darkCarbonMat,
      redAccentMat,
      titaniumMat,
    ];

    // 1. Venturi Underfloor & Plank
    const floorBody = new THREE.Mesh(new THREE.BoxGeometry(3.55, 0.06, 1.66), darkCarbonMat);
    floorBody.position.set(0.18, 0.14, 0);
    carGroup.add(floorBody);

    // Floor edge strakes (left & right)
    [-0.84, 0.84].forEach((z) => {
      const edge = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.08, 0.04), redAccentMat);
      edge.position.set(0.05, 0.16, z);
      carGroup.add(edge);
    });

    // Rear Diffuser upward ramp
    const diffuser = new THREE.Mesh(new THREE.BoxGeometry(0.85, 0.24, 1.15), darkCarbonMat);
    diffuser.position.set(1.92, 0.24, 0);
    diffuser.rotation.z = 0.26;
    carGroup.add(diffuser);

    // 2. Monocoque Tub & Tapered Nose Cone
    const tub = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.42, 0.58), carbonMat);
    tub.position.set(-0.22, 0.42, 0);
    carGroup.add(tub);

    const noseGeo = new THREE.CylinderGeometry(0.07, 0.26, 1.65, 10);
    noseGeo.rotateZ(Math.PI / 2);
    const nose = new THREE.Mesh(noseGeo, carbonMat);
    nose.scale.set(1, 0.55, 1.12);
    nose.position.set(-1.95, 0.30, 0);
    carGroup.add(nose);

    // Racing red dorsal stripe along nose
    const noseStripe = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.025, 0.09), redAccentMat);
    noseStripe.position.set(-1.85, 0.39, 0);
    noseStripe.rotation.z = 0.09;
    carGroup.add(noseStripe);

    // 3. Sculpted Sidepods & Engine Cover + Shark Fin
    [-0.58, 0.58].forEach((z) => {
      const pod = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.36, 0.52), carbonMat);
      pod.position.set(0.22, 0.39, z);
      carGroup.add(pod);

      // Sidepod undercut red trim
      const podAccent = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.05, 0.03), redAccentMat);
      podAccent.position.set(0.24, 0.52, z + (z > 0 ? 0.26 : -0.26));
      carGroup.add(podAccent);

      // Radiator inlet dark aperture
      const inlet = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.22, 0.38), darkCarbonMat);
      inlet.position.set(-0.71, 0.42, z);
      carGroup.add(inlet);
    });

    // Engine cover spine & airbox roll hoop
    const engineCover = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.42, 0.42), carbonMat);
    engineCover.position.set(0.75, 0.60, 0);
    engineCover.rotation.z = -0.14;
    carGroup.add(engineCover);

    const airbox = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.34, 0.32), redAccentMat);
    airbox.position.set(0.02, 0.80, 0);
    carGroup.add(airbox);

    // Shark fin
    const sharkFin = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.32, 0.025), darkCarbonMat);
    sharkFin.position.set(0.95, 0.78, 0);
    carGroup.add(sharkFin);

    // 4. Cockpit, Driver Helmet & Grade 5 Titanium Halo
    const helmet = new THREE.Mesh(
      new THREE.SphereGeometry(0.14, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.2, metalness: 0.65 })
    );
    helmet.position.set(-0.22, 0.70, 0);
    carGroup.add(helmet);

    // Titanium Halo ring + central pillar
    const haloRingGeo = new THREE.TorusGeometry(0.29, 0.028, 10, 24, Math.PI * 1.15);
    const haloRing = new THREE.Mesh(haloRingGeo, titaniumMat);
    haloRing.rotation.x = Math.PI / 2;
    haloRing.rotation.z = -Math.PI * 0.58;
    haloRing.position.set(-0.26, 0.78, 0);
    carGroup.add(haloRing);

    const haloPillar = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.026, 0.28, 8), titaniumMat);
    haloPillar.position.set(-0.56, 0.66, 0);
    haloPillar.rotation.z = -0.52;
    carGroup.add(haloPillar);

    // 5. Adjustable Multi-Element Front Wing
    const frontWingGroup = new THREE.Group();
    frontWingGroup.position.set(-2.55, 0.16, 0);
    carGroup.add(frontWingGroup);

    const fwMainplane = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.035, 1.98), darkCarbonMat);
    frontWingGroup.add(fwMainplane);

    // Adjustable upper flap (rotates dynamically with Front Wing Angle & X-Mode!)
    const fwFlapPivot = new THREE.Group();
    fwFlapPivot.position.set(0.10, 0.045, 0);
    frontWingGroup.add(fwFlapPivot);

    const fwUpperFlap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.028, 1.88), redAccentMat);
    fwUpperFlap.position.set(0.08, 0.02, 0);
    fwFlapPivot.add(fwUpperFlap);

    // Front wing endplates
    [-0.99, 0.99].forEach((z) => {
      const endplate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.24, 0.03), carbonMat);
      endplate.position.set(0.02, 0.10, z);
      frontWingGroup.add(endplate);
    });

    // 6. Rear Wing Assembly + Beam Wing + Movable DRS / X-Mode Flap
    const rearWingGroup = new THREE.Group();
    rearWingGroup.position.set(2.15, 0.86, 0);
    carGroup.add(rearWingGroup);

    const rwMainplane = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.04, 1.06), darkCarbonMat);
    rearWingGroup.add(rwMainplane);

    // Movable upper DRS flap pivot
    const rwDrsPivot = new THREE.Group();
    rwDrsPivot.position.set(0.04, 0.15, 0);
    rearWingGroup.add(rwDrsPivot);

    const rwDrsFlap = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.032, 1.02), redAccentMat);
    rwDrsFlap.position.set(0.04, 0.02, 0);
    rwDrsPivot.add(rwDrsFlap);

    // Rear wing endplates + swan-neck pylon
    [-0.53, 0.53].forEach((z) => {
      const ep = new THREE.Mesh(new THREE.BoxGeometry(0.50, 0.52, 0.035), carbonMat);
      ep.position.set(0.04, -0.05, z);
      rearWingGroup.add(ep);
    });

    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.44, 0.04), titaniumMat);
    pylon.position.set(-0.08, -0.22, 0);
    rearWingGroup.add(pylon);

    // Beam wing
    const beamWing = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.03, 0.96), darkCarbonMat);
    beamWing.position.set(2.08, 0.48, 0);
    beamWing.rotation.z = 0.25;
    carGroup.add(beamWing);

    // 7. 18-Inch Pirelli Wheels + Suspension Wishbones
    const wheels: THREE.Group[] = [];
    const wheelConfigs = [
      { x: -1.62, z: -0.96, width: 0.34, radius: 0.35 },
      { x: -1.62, z: 0.96, width: 0.34, radius: 0.35 },
      { x: 1.56, z: -0.98, width: 0.42, radius: 0.36 },
      { x: 1.56, z: 0.98, width: 0.42, radius: 0.36 },
    ];

    wheelConfigs.forEach((wc) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(wc.x, wc.radius, wc.z);

      const tyreGeo = new THREE.CylinderGeometry(wc.radius, wc.radius, wc.width, 28);
      tyreGeo.rotateX(Math.PI / 2);
      const tyre = new THREE.Mesh(tyreGeo, tyreRubberMat);
      wGroup.add(tyre);

      const rimGeo = new THREE.CylinderGeometry(wc.radius * 0.62, wc.radius * 0.62, wc.width + 0.015, 18);
      rimGeo.rotateX(Math.PI / 2);
      const rim = new THREE.Mesh(rimGeo, rimMat);
      wGroup.add(rim);

      // Pirelli Soft Red sidewall ring
      const ringGeo = new THREE.RingGeometry(wc.radius * 0.68, wc.radius * 0.76, 28);
      const ringMat = new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide });
      const outerRing = new THREE.Mesh(ringGeo, ringMat);
      outerRing.position.z = (wc.z > 0 ? 1 : -1) * (wc.width / 2 + 0.008);
      wGroup.add(outerRing);

      // Spoke bar so rotation is visibly crisp
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(wc.radius * 1.1, 0.04, wc.width + 0.02), titaniumMat);
      wGroup.add(spoke);

      carGroup.add(wGroup);
      wheels.push(wGroup);

      // Upper & lower suspension wishbones
      const wishbone = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.03, Math.abs(wc.z) * 0.72), titaniumMat);
      wishbone.position.set(wc.x, wc.radius + 0.08, wc.z * 0.54);
      carGroup.add(wishbone);
    });

    // 8. Interactive Pressure Heatmap Planes (Venturi Suction + High-Pressure Wings)
    const pressureGroup = new THREE.Group();
    carGroup.add(pressureGroup);

    const venturiGlowMat = new THREE.MeshBasicMaterial({
      color: 0x06b6d4,
      transparent: true,
      opacity: 0.35,
      side: THREE.DoubleSide,
    });
    const venturiGlow = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 1.48), venturiGlowMat);
    venturiGlow.rotation.x = -Math.PI / 2;
    venturiGlow.position.set(0.15, 0.05, 0);
    pressureGroup.add(venturiGlow);

    const frontPressMat = new THREE.MeshBasicMaterial({
      color: 0xef4444,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    const frontPress = new THREE.Mesh(new THREE.PlaneGeometry(0.45, 1.92), frontPressMat);
    frontPress.rotation.x = -Math.PI / 2;
    frontPress.position.set(-2.55, 0.24, 0);
    pressureGroup.add(frontPress);

    const rearPressMat = new THREE.MeshBasicMaterial({
      color: 0xf59e0b,
      transparent: true,
      opacity: 0.4,
      side: THREE.DoubleSide,
    });
    const rearPress = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 1.05), rearPressMat);
    rearPress.rotation.x = -Math.PI / 2;
    rearPress.position.set(2.15, 1.06, 0);
    pressureGroup.add(rearPress);

    // =========================================================================
    // 9. LIVE 3D CFD STREAMLINES & REAR WINGTIP VORTEX PARTICLES
    // =========================================================================
    const streamlineGroup = new THREE.Group();
    scene.add(streamlineGroup);

    interface StreamRibbon {
      line: THREE.Line;
      baseZ: number;
      baseY: number;
      layer: 'UPPER' | 'VENTURI' | 'WAKE_VORTEX';
      phase: number;
    }

    const ribbons: StreamRibbon[] = [];
    const SEGMENTS = 48;

    const createRibbon = (
      baseZ: number,
      baseY: number,
      layer: 'UPPER' | 'VENTURI' | 'WAKE_VORTEX',
      colorHex: number,
      phase: number
    ) => {
      const geo = new THREE.BufferGeometry();
      const positions = new Float32Array(SEGMENTS * 3);
      geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      const mat = new THREE.LineBasicMaterial({
        color: colorHex,
        transparent: true,
        opacity: layer === 'VENTURI' ? 0.85 : 0.65,
      });
      const line = new THREE.Line(geo, mat);
      streamlineGroup.add(line);
      ribbons.push({ line, baseZ, baseY, layer, phase });
    };

    // Upper body & Halo streamlines
    for (let i = -3; i <= 3; i++) {
      createRibbon(i * 0.24, 0.42 + (Math.abs(i) % 2) * 0.14, 'UPPER', 0x38bdf8, i * 0.7);
    }
    // Venturi underfloor suction streamlines (glowing electric cyan)
    for (let i = -2; i <= 2; i++) {
      createRibbon(i * 0.26, 0.12, 'VENTURI', 0x06b6d4, i * 0.9);
    }
    // High-energy rear wingtip vortex ribbons (racing red/amber)
    [-0.58, -0.48, 0.48, 0.58].forEach((z, idx) => {
      createRibbon(z, 0.92, 'WAKE_VORTEX', idx % 2 === 0 ? 0xef4444 : 0xf59e0b, idx * 1.4);
    });

    // Moving CFD velocity tracer particles
    const PARTICLE_COUNT = 260;
    const particlePositions = new Float32Array(PARTICLE_COUNT * 3);
    const particleColors = new Float32Array(PARTICLE_COUNT * 3);
    const particleSeeds = Array.from({ length: PARTICLE_COUNT }, () => ({
      x: -5.5 + Math.random() * 11,
      y: 0.08 + Math.random() * 1.35,
      z: (Math.random() - 0.5) * 2.4,
      speedMul: 0.85 + Math.random() * 0.35,
    }));

    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(particlePositions, 3));
    particleGeo.setAttribute('color', new THREE.BufferAttribute(particleColors, 3));
    const particleMat = new THREE.PointsMaterial({
      size: 0.065,
      vertexColors: true,
      transparent: true,
      opacity: 0.9,
    });
    const particlePoints = new THREE.Points(particleGeo, particleMat);
    streamlineGroup.add(particlePoints);

    // =========================================================================
    // DAMPED ORBIT CAMERA & POINTER INTERACTION
    // =========================================================================
    const currentCam = { ...CAMERA_PRESETS.THREE_QUARTER };
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    const onPointerDown = (e: PointerEvent) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      simRef.current.cameraTarget.theta -= dx * 0.008;
      simRef.current.cameraTarget.phi = Math.max(
        0.14,
        Math.min(1.52, simRef.current.cameraTarget.phi - dy * 0.006)
      );
    };
    const onPointerUp = () => {
      isDragging = false;
    };
    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      simRef.current.cameraTarget.radius = Math.max(
        3.8,
        Math.min(11.5, simRef.current.cameraTarget.radius + e.deltaY * 0.004)
      );
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    domEl.addEventListener('wheel', onWheel, { passive: false });

    const resizeObserver = new ResizeObserver(() => {
      if (!container) return;
      const w = container.clientWidth;
      const h = Math.max(1, container.clientHeight);
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    });
    resizeObserver.observe(container);

    // =========================================================================
    // ANIMATION LOOP
    // =========================================================================
    let animId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, clock.getDelta());
      const elapsed = clock.getElapsedTime();
      const s = simRef.current;

      // Smoothly interpolate camera spherical coordinates
      const lerpFactor = 1 - Math.exp(-dt * 6);
      currentCam.theta += (s.cameraTarget.theta - currentCam.theta) * lerpFactor;
      currentCam.phi += (s.cameraTarget.phi - currentCam.phi) * lerpFactor;
      currentCam.radius += (s.cameraTarget.radius - currentCam.radius) * lerpFactor;
      currentCam.targetY += (s.cameraTarget.targetY - currentCam.targetY) * lerpFactor;

      camera.position.set(
        currentCam.radius * Math.sin(currentCam.phi) * Math.sin(currentCam.theta),
        currentCam.targetY + currentCam.radius * Math.cos(currentCam.phi),
        currentCam.radius * Math.sin(currentCam.phi) * Math.cos(currentCam.theta)
      );
      camera.lookAt(0, currentCam.targetY, 0);

      // Update wireframe toggle
      carMaterials.forEach((m) => {
        m.wireframe = s.wireframeMode;
      });

      // Rolling road & wheel spin velocity
      const vMs = s.speedKmh / 3.6;
      rollingStrips.forEach((strip) => {
        strip.position.x += vMs * dt * 0.14;
        if (strip.position.x > 10.2) strip.position.x -= 20.4;
      });
      wheels.forEach((w) => {
        w.rotation.z -= (vMs / 0.35) * dt * 0.22;
      });

      // Ride height + realistic Porpoising vertical oscillation when Venturi stalls
      const baseHeightOffset = (s.rideHeightMm - 20) * 0.004;
      const porpoiseBounce =
        s.porpoisingSeverity > 0.05
          ? Math.sin(elapsed * 32) * 0.045 * s.porpoisingSeverity
          : 0;
      carGroup.position.y = Math.max(-0.04, baseHeightOffset + porpoiseBounce);
      carGroup.rotation.z = -0.008 * (s.rideHeightMm - 15) * 0.15 + porpoiseBounce * 0.3;

      // Dynamic Front Wing Flap pitch (flattens in 2026 X-Mode)
      const targetFwPitch =
        s.aeroMode === 'X_MODE_2026' ? 0.06 : 0.12 + (s.frontWingDeg / 12) * 0.45;
      fwFlapPivot.rotation.z += (targetFwPitch - fwFlapPivot.rotation.z) * lerpFactor;

      // Dynamic Rear Wing Trim + DRS / X-Mode Flap opening
      const rwSpec = REAR_WING_SPECS[s.rearTrim];
      const targetDrsPitch =
        s.aeroMode === 'Z_MODE' ? rwSpec.pitchRad : 0.03;
      rwDrsPivot.rotation.z += (targetDrsPitch - rwDrsPivot.rotation.z) * lerpFactor;

      // Pressure Heatmap visualization intensity
      pressureGroup.visible = s.showPressureMap;
      const speedNorm = Math.min(1, Math.pow(s.speedKmh / 320, 2));
      venturiGlowMat.opacity = 0.12 + speedNorm * (0.55 - s.porpoisingSeverity * 0.25);
      venturiGlowMat.color.setHex(s.porpoisingSeverity > 0.35 ? 0xf59e0b : 0x06b6d4);
      frontPressMat.opacity =
        (s.aeroMode === 'X_MODE_2026' ? 0.12 : 0.18 + (s.frontWingDeg / 12) * 0.42) * speedNorm;
      rearPressMat.opacity =
        (s.aeroMode === 'Z_MODE' ? 0.20 + rwSpec.pitchRad * 0.65 : 0.12) * speedNorm;

      // Update Live CFD Streamlines
      streamlineGroup.visible = s.showStreamlines;
      if (s.showStreamlines) {
        const wakeIntensity = s.aeroMode === 'Z_MODE' ? rwSpec.pitchRad * 1.4 : 0.22;

        ribbons.forEach((r) => {
          const posArr = r.line.geometry.attributes.position.array as Float32Array;
          for (let i = 0; i < SEGMENTS; i++) {
            const t = i / (SEGMENTS - 1); // 0 upstream (-5.2) -> 1 downstream (+5.6)
            const x = -5.2 + t * 10.8;
            let y = r.baseY;
            let z = r.baseZ;

            if (r.layer === 'UPPER') {
              // Lift smoothly over front wing, Halo, and engine cover
              const noseLift = Math.exp(-Math.pow((x + 1.8) / 1.1, 2)) * 0.22;
              const haloLift = Math.exp(-Math.pow((x + 0.1) / 1.25, 2)) * 0.46;
              const rwUpwash =
                x > 1.8
                  ? Math.min(0.65, (x - 1.8) * 0.24 * wakeIntensity) +
                    Math.sin(x * 3.5 - elapsed * (vMs * 0.22) + r.phase) * 0.04 * wakeIntensity
                  : 0;
              y = r.baseY + noseLift + haloLift + rwUpwash;
              // Slight outwash around front tyres
              z = r.baseZ * (1 + Math.exp(-Math.pow((x + 1.5) / 0.9, 2)) * 0.18);
            } else if (r.layer === 'VENTURI') {
              // Dive under nose into Venturi tunnels, expand violently up through rear diffuser!
              const underCar = x > -2.3 && x < 1.8;
              const diffuserPlume = x >= 1.7 ? Math.min(0.78, (x - 1.7) * 0.34) : 0;
              const stallRipple =
                underCar && s.porpoisingSeverity > 0.1
                  ? Math.sin(x * 8 - elapsed * 26) * 0.05 * s.porpoisingSeverity
                  : 0;
              y = (underCar ? 0.08 : r.baseY) + diffuserPlume + stallRipple;
              z = r.baseZ * (underCar ? 0.85 : 1 + diffuserPlume * 0.35);
            } else {
              // WAKE_VORTEX: spirals into counter-rotating wingtip vortices behind rear wing
              if (x < 2.0) {
                y = 0.72 + Math.exp(-Math.pow((x - 0.5) / 1.5, 2)) * 0.2;
              } else {
                const distBehind = x - 2.0;
                const swirlAngle = distBehind * 4.2 - elapsed * (vMs * 0.28) + r.phase;
                const swirlRadius = (0.06 + distBehind * 0.055) * wakeIntensity;
                const sign = r.baseZ > 0 ? 1 : -1;
                y = 0.96 + distBehind * 0.08 * wakeIntensity + Math.sin(swirlAngle) * swirlRadius;
                z = r.baseZ + sign * distBehind * 0.05 + Math.cos(swirlAngle) * swirlRadius * sign;
              }
            }

            posArr[i * 3] = x;
            posArr[i * 3 + 1] = Math.max(0.03, y);
            posArr[i * 3 + 2] = z;
          }
          r.line.geometry.attributes.position.needsUpdate = true;
        });

        // Advance CFD tracer particles
        const pPos = particleGeo.attributes.position.array as Float32Array;
        const pCol = particleGeo.attributes.color.array as Float32Array;
        for (let i = 0; i < PARTICLE_COUNT; i++) {
          const ps = particleSeeds[i];
          const underFloorBoost = ps.x > -2.0 && ps.x < 1.8 && ps.y < 0.3 ? 1.45 : 1.0;
          ps.x += vMs * dt * 0.15 * ps.speedMul * underFloorBoost;
          if (ps.x > 5.6) {
            ps.x = -5.5;
            ps.y = 0.08 + Math.random() * 1.25;
            ps.z = (Math.random() - 0.5) * 2.2;
          }

          let py = ps.y;
          if (ps.x > -1.5 && ps.x < 1.5 && Math.abs(ps.z) < 0.7 && ps.y > 0.25) {
            py += Math.exp(-Math.pow(ps.x / 1.3, 2)) * 0.42;
          } else if (ps.x > 1.8) {
            py += (ps.x - 1.8) * 0.14 * wakeIntensity;
          }

          pPos[i * 3] = ps.x;
          pPos[i * 3 + 1] = Math.max(0.04, py);
          pPos[i * 3 + 2] = ps.z;

          // Color by local zone: cyan underfloor suction, red wake behind car, sky blue upstream
          if (ps.x > 1.9 && Math.abs(ps.z) < 0.95) {
            pCol[i * 3] = 0.94;
            pCol[i * 3 + 1] = 0.25;
            pCol[i * 3 + 2] = 0.25;
          } else if (underFloorBoost > 1.1) {
            pCol[i * 3] = 0.04;
            pCol[i * 3 + 1] = 0.85;
            pCol[i * 3 + 2] = 0.95;
          } else {
            pCol[i * 3] = 0.45;
            pCol[i * 3 + 1] = 0.75;
            pCol[i * 3 + 2] = 0.96;
          }
        }
        particleGeo.attributes.position.needsUpdate = true;
        particleGeo.attributes.color.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    animate();

    return () => {
      cancelAnimationFrame(animId);
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      domEl.removeEventListener('wheel', onWheel);
      renderer.dispose();
    };
  }, []);

  return (
    <div className="py-8 lg:py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 pb-4 border-b border-zinc-800">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2 font-mono text-xs">
          <div className="inline-flex items-center gap-2 uppercase tracking-widest text-red-500 font-semibold">
            <Wind className="w-3.5 h-3.5 text-red-500" />
            INTERACTIVE 3D WEBGL CFD WIND TUNNEL
          </div>
          <span className="text-[10px] text-cyan-300 bg-cyan-950/50 px-2.5 py-1 rounded border border-cyan-800/60 font-bold">
            REAL-TIME AERODYNAMIC PHYSICS MODEL (ρ = 1.225 KG/M³)
          </span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white">
          3D Aerodynamics & Active Aero Wind Tunnel
        </h2>
        <p className="text-sm text-zinc-400 mt-1 max-w-3xl">
          Orbit the ground-effect single-seater in 3D, tune front/rear wing trim and floor ride height, toggle 2026 X-Mode active aerodynamics, and inspect live Venturi suction, drag penalties, and floor-stall porpoising.
        </p>
      </div>

      {/* Main Viewport + Controls Split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* 3D WebGL Canvas Column */}
        <div className="lg:col-span-8 space-y-4">
          <div className="relative rounded-xl border border-zinc-800 bg-[#07080b] overflow-hidden shadow-2xl">
            {/* Top-left HUD Overlay */}
            <div className="absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2 pointer-events-none font-mono text-[10px]">
              <span className="px-2 py-1 rounded bg-black/75 border border-zinc-800 text-zinc-200 backdrop-blur-sm">
                ROLLING ROAD: <strong className="text-white">{speedKmh} KM/H</strong>
              </span>
              <span
                className={`px-2 py-1 rounded border backdrop-blur-sm font-bold ${
                  aeroMode === 'Z_MODE'
                    ? 'bg-red-950/75 border-red-700 text-red-300'
                    : aeroMode === 'DRS_OPEN'
                    ? 'bg-emerald-950/75 border-emerald-700 text-emerald-300'
                    : 'bg-cyan-950/75 border-cyan-700 text-cyan-300'
                }`}
              >
                {aeroMode === 'Z_MODE'
                  ? 'Z-MODE (HIGH DOWNFORCE)'
                  : aeroMode === 'DRS_OPEN'
                  ? 'DRS FLAP OPEN'
                  : '2026 X-MODE ACTIVE AERO'}
              </span>
            </div>

            {/* Porpoising Warning HUD */}
            {physics.porpoisingSeverity > 0.2 && (
              <div className="absolute top-3 right-3 z-10 px-2.5 py-1.5 rounded bg-amber-950/85 border border-amber-500 text-amber-300 font-mono text-[10px] font-bold flex items-center gap-1.5 animate-pulse">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                VENTURI FLOOR STALL / PORPOISING
              </div>
            )}

            {/* 3D Canvas Container */}
            {webglError ? (
              <div className="h-[420px] sm:h-[490px] flex items-center justify-center p-6 text-center font-mono text-xs text-zinc-400">
                {webglError}
              </div>
            ) : (
              <div
                ref={containerRef}
                className="w-full h-[420px] sm:h-[490px] cursor-grab active:cursor-grabbing"
              />
            )}

            {/* Bottom Camera Preset Bar */}
            <div className="px-3 py-2.5 bg-zinc-950/95 border-t border-zinc-800 flex flex-wrap items-center justify-between gap-2 font-mono text-[11px]">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-zinc-500 flex items-center gap-1 mr-1">
                  <Camera className="w-3.5 h-3.5" /> VIEW:
                </span>
                {(Object.keys(CAMERA_PRESETS) as CameraPreset[]).map((preset) => (
                  <button
                    key={preset}
                    onClick={() => applyCameraPreset(preset)}
                    className={`px-2.5 py-1 rounded border transition-colors ${
                      activeCamera === preset
                        ? 'bg-red-600 text-white border-red-500 font-bold'
                        : 'bg-zinc-900 text-zinc-400 hover:text-white border-zinc-800'
                    }`}
                  >
                    {CAMERA_PRESETS[preset].label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setShowStreamlines((v) => !v)}
                  className={`px-2 py-1 rounded border text-[10px] flex items-center gap-1 ${
                    showStreamlines
                      ? 'bg-cyan-950/60 border-cyan-600 text-cyan-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  <Wind className="w-3 h-3" /> CFD Flow
                </button>
                <button
                  onClick={() => setShowPressureMap((v) => !v)}
                  className={`px-2 py-1 rounded border text-[10px] flex items-center gap-1 ${
                    showPressureMap
                      ? 'bg-amber-950/60 border-amber-600 text-amber-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  <Layers className="w-3 h-3" /> Pressure
                </button>
                <button
                  onClick={() => setWireframeMode((v) => !v)}
                  className={`px-2 py-1 rounded border text-[10px] flex items-center gap-1 ${
                    wireframeMode
                      ? 'bg-red-950/60 border-red-600 text-red-300'
                      : 'bg-zinc-900 border-zinc-800 text-zinc-500'
                  }`}
                >
                  <Eye className="w-3 h-3" /> CAD Mesh
                </button>
              </div>
            </div>
          </div>

          {/* Live Aerodynamic Force Readout Strip */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 font-mono">
            <div className="p-3.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 flex items-center justify-between">
                <span>DOWNFORCE</span>
                <ArrowDown className="w-3 h-3 text-cyan-400" />
              </div>
              <div className="text-xl font-black text-white mt-1">
                {Math.round(physics.downforceKg).toLocaleString()}
                <span className="text-[11px] text-cyan-400 ml-1">kg</span>
              </div>
              <div className="text-[10px] text-zinc-500">{physics.downforceKn.toFixed(1)} kN (Cl {physics.clTotal.toFixed(2)})</div>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 flex items-center justify-between">
                <span>AERO DRAG</span>
                <Flame className="w-3 h-3 text-red-500" />
              </div>
              <div className="text-xl font-black text-white mt-1">
                {Math.round(physics.dragKg).toLocaleString()}
                <span className="text-[11px] text-red-400 ml-1">kg</span>
              </div>
              <div className="text-[10px] text-zinc-500">{physics.dragKn.toFixed(1)} kN (Cd {physics.cdTotal.toFixed(2)})</div>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
              <div className="text-[10px] text-zinc-500">EFFICIENCY (L/D)</div>
              <div className="text-xl font-black text-emerald-400 mt-1">
                {physics.ldRatio.toFixed(2)}
                <span className="text-[11px] text-zinc-500 ml-1">:1</span>
              </div>
              <div className="text-[10px] text-zinc-500">Floor: {physics.floorSharePct.toFixed(0)}% DF</div>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
              <div className="text-[10px] text-zinc-500">AERO BALANCE</div>
              <div className="text-xl font-black text-white mt-1">
                {physics.frontSharePct.toFixed(1)}
                <span className="text-[11px] text-amber-400 ml-0.5">% F</span>
              </div>
              <div
                className={`text-[10px] font-bold ${
                  physics.balanceLabel === 'NEUTRAL'
                    ? 'text-emerald-400'
                    : physics.balanceLabel === 'OVERSTEER'
                    ? 'text-amber-400'
                    : 'text-cyan-400'
                }`}
              >
                {physics.balanceLabel}
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 flex items-center justify-between">
                <span>EST. VMAX</span>
                <Zap className="w-3 h-3 text-amber-400" />
              </div>
              <div className="text-xl font-black text-white mt-1">
                {physics.estimatedVmaxKmh}
                <span className="text-[10px] text-zinc-400 ml-1">km/h</span>
              </div>
              <div className="text-[10px] text-zinc-500">At 745 kW wheel</div>
            </div>

            <div className="p-3.5 rounded-lg bg-zinc-950/90 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 flex items-center justify-between">
                <span>CORNER GRIP</span>
                <Gauge className="w-3 h-3 text-red-500" />
              </div>
              <div className="text-xl font-black text-white mt-1">
                {physics.lateralGPotential.toFixed(2)}
                <span className="text-[11px] text-red-500 ml-1">G</span>
              </div>
              <div className="text-[10px] text-zinc-500">@ {speedKmh} km/h</div>
            </div>
          </div>
        </div>

        {/* Right Column: Wind Tunnel Control Rack */}
        <div className="lg:col-span-4 space-y-4">
          <div className="p-5 rounded-xl bg-zinc-950/90 border border-zinc-800 space-y-5 font-mono text-xs">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <span className="text-zinc-200 font-bold flex items-center gap-2">
                <Sliders className="w-4 h-4 text-red-500" />
                TUNNEL SETUP CONSOLE
              </span>
              <button
                onClick={() => {
                  setSpeedKmh(275);
                  setFrontWingDeg(6.5);
                  setRearTrim('SILVERSTONE_HIGH');
                  setRideHeightMm(21);
                  setAeroMode('Z_MODE');
                }}
                className="text-zinc-500 hover:text-white flex items-center gap-1 text-[11px]"
              >
                <RotateCcw className="w-3 h-3" /> Reset
              </button>
            </div>

            {/* 1. Aero Mode */}
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase mb-2">
                1. Active Aerodynamics Mode
              </label>
              <div className="grid grid-cols-1 gap-1.5">
                {(
                  [
                    { id: 'Z_MODE' as AeroMode, title: 'Z-Mode (Cornering)', sub: 'Max downforce front & rear wings' },
                    { id: 'DRS_OPEN' as AeroMode, title: 'DRS Open (2024 Spec)', sub: 'Rear flap opens 85mm (-22% drag)' },
                    { id: 'X_MODE_2026' as AeroMode, title: '2026 X-Mode Active Aero', sub: 'Synchronized front + rear low-drag trim' },
                  ]
                ).map((m) => (
                  <button
                    key={m.id}
                    onClick={() => setAeroMode(m.id)}
                    className={`p-2.5 rounded-lg border text-left transition-all ${
                      aeroMode === m.id
                        ? 'bg-zinc-900 border-red-600 text-white'
                        : 'bg-zinc-900/40 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <div className="font-bold text-xs">{m.title}</div>
                    <div className="text-[10px] text-zinc-500">{m.sub}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* 2. Wind Speed Slider */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-zinc-400 uppercase text-[10px]">2. Airspeed Velocity</span>
                <span className="text-white font-bold">{speedKmh} km/h</span>
              </div>
              <input
                type="range"
                min={100}
                max={350}
                step={5}
                value={speedKmh}
                onChange={(e) => setSpeedKmh(Number(e.target.value))}
                className="w-full accent-red-600 bg-zinc-800 h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-zinc-500 mt-1">
                <span>100 (Hairpin)</span>
                <span>250 (Copse)</span>
                <span>350 (Monza)</span>
              </div>
            </div>

            {/* 3. Front Wing Flap Angle */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-zinc-400 uppercase text-[10px]">3. Front Wing Flap Trim</span>
                <span className="text-red-400 font-bold">{frontWingDeg.toFixed(1)}°</span>
              </div>
              <input
                type="range"
                min={0}
                max={12}
                step={0.5}
                value={frontWingDeg}
                onChange={(e) => setFrontWingDeg(Number(e.target.value))}
                className="w-full accent-red-600 bg-zinc-800 h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-zinc-500 mt-1">
                <span>0° (Understeer / Low Drag)</span>
                <span>12° (Sharp Turn-In)</span>
              </div>
            </div>

            {/* 4. Rear Wing Package */}
            <div>
              <label className="block text-[10px] text-zinc-400 uppercase mb-2">
                4. Rear Wing Downforce Package
              </label>
              <div className="grid grid-cols-2 gap-1.5">
                {(Object.keys(REAR_WING_SPECS) as RearWingTrim[]).map((trim) => (
                  <button
                    key={trim}
                    onClick={() => setRearTrim(trim)}
                    className={`py-2 px-2.5 rounded-lg border text-left transition-all ${
                      rearTrim === trim
                        ? 'bg-zinc-900 border-red-600 text-white font-bold'
                        : 'bg-zinc-900/40 border-zinc-800 text-zinc-400 hover:text-zinc-200'
                    }`}
                  >
                    <div className="text-[11px]">{REAR_WING_SPECS[trim].label}</div>
                    <div className="text-[9px] text-zinc-500">
                      Cl {REAR_WING_SPECS[trim].clRear.toFixed(2)} / Cd {REAR_WING_SPECS[trim].cdRear.toFixed(2)}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* 5. Underfloor Ride Height (Porpoising Trigger) */}
            <div>
              <div className="flex justify-between mb-1.5">
                <span className="text-zinc-400 uppercase text-[10px]">5. Venturi Ride Height</span>
                <span
                  className={`font-bold ${
                    rideHeightMm < 17 ? 'text-amber-400' : 'text-cyan-400'
                  }`}
                >
                  {rideHeightMm} mm
                </span>
              </div>
              <input
                type="range"
                min={12}
                max={38}
                step={1}
                value={rideHeightMm}
                onChange={(e) => setRideHeightMm(Number(e.target.value))}
                className="w-full accent-cyan-500 bg-zinc-800 h-2 rounded-lg cursor-pointer"
              />
              <div className="flex justify-between text-[9px] text-zinc-500 mt-1">
                <span className="text-amber-500">12 mm (Stall Risk)</span>
                <span>20 mm (Peak Suction)</span>
                <span>38 mm (Safe)</span>
              </div>
            </div>

            {/* Engineering Legend */}
            <div className="pt-3 border-t border-zinc-800 text-[10px] text-zinc-400 space-y-1.5 font-sans">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 flex-shrink-0" />
                <span>Cyan streamlines & glow: accelerated Venturi floor low-pressure suction</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-red-500 flex-shrink-0" />
                <span>Red/Amber spirals: rear wingtip vortices & high-pressure wing load</span>
              </div>
              <div className="text-[10px] text-zinc-500 pt-1">
                Tip: Drag to orbit 360°, scroll to zoom, or drop ride height below 16 mm at &gt;250 km/h to observe aerodynamic porpoising.
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
