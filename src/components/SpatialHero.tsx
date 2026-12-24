'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  Volume2,
  VolumeX,
  RotateCw,
  ArrowRight,
  Lightbulb,
  Megaphone,
  Wrench,
  DoorOpen,
  AlertTriangle,
  ArrowUpDown,
} from 'lucide-react';

type ViewMode = 'solid' | 'xray' | 'aero' | 'paint';
type RideHeight = 'track' | 'street' | 'offroad';

const PAINT_SWATCHES = [
  { id: 'gold', name: 'Desert Gold', hex: '#C69749', num: 0xc69749, wire: 0xe2ba72 },
  { id: 'obsidian', name: 'Stealth Matte', hex: '#1E2422', num: 0x1e2422, wire: 0xc69749 },
  { id: 'emerald', name: 'Arabian Emerald', hex: '#0D4A3A', num: 0x0d4a3a, wire: 0x34d399 },
  { id: 'pearl', name: 'Glacier Pearl', hex: '#E5E1D8', num: 0xe5e1d8, wire: 0xffffff },
  { id: 'crimson', name: 'Track Crimson', hex: '#B91C1C', num: 0xb91c1c, wire: 0xfca5a5 },
  { id: 'cobalt', name: 'Hybrid Cobalt', hex: '#1D4ED8', num: 0x1d4ed8, wire: 0x93c5fd },
] as const;

export interface ShopSettings {
  shop_name: string;
  city: string;
  currency: string;
  whatsapp_number: string;
  bays_available: number;
  tagline?: string;
  subheadline?: string;
  primary_color?: string;
}

export default function SpatialHero({
  settings,
  cities = 'LONDON • NEW YORK • DUBAI',
  activeZone,
  onSelectZone,
}: {
  settings?: ShopSettings;
  cities?: string;
  activeZone?: string;
  onSelectZone?: (zone: string) => void;
}) {
  const displayCities = settings?.city ? settings.city.toUpperCase() : cities;
  const displayTitle = settings?.tagline || 'Where Mechanical Mastery Meets Digital Precision';
  const displaySub =
    settings?.subheadline ||
    'Interactive 3D RAV4 AWD X-Ray diagnostics, laser-scanned PPF aero protection, and bespoke hybrid powertrain calibration for collectors across London, New York, and Dubai.';

  const mountRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<ViewMode>('xray');
  const rpmRef = useRef<number>(3800);
  const lightsOnRef = useRef<boolean>(true);
  const hoodOpenRef = useRef<boolean>(false);
  const doorsOpenRef = useRef<boolean>(false);
  const hazardsOnRef = useRef<boolean>(false);
  const rideHeightRef = useRef<RideHeight>('street');
  const paintRef = useRef<(typeof PAINT_SWATCHES)[number]>(PAINT_SWATCHES[0]);

  const [mode, setMode] = useState<ViewMode>('xray');
  const [rpm, setRpm] = useState<number>(3800);
  const [audioOn, setAudioOn] = useState<boolean>(false);
  const [lightsOn, setLightsOn] = useState<boolean>(true);
  const [hoodOpen, setHoodOpen] = useState<boolean>(false);
  const [doorsOpen, setDoorsOpen] = useState<boolean>(false);
  const [hazardsOn, setHazardsOn] = useState<boolean>(false);
  const [rideHeight, setRideHeight] = useState<RideHeight>('street');
  const [paintIdx, setPaintIdx] = useState<number>(0);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const subOscRef = useRef<OscillatorNode | null>(null);
  const mainOscRef = useRef<OscillatorNode | null>(null);
  const turboOscRef = useRef<OscillatorNode | null>(null);
  const filterRef = useRef<BiquadFilterNode | null>(null);
  const turboGainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    lightsOnRef.current = lightsOn;
  }, [lightsOn]);

  useEffect(() => {
    hoodOpenRef.current = hoodOpen;
  }, [hoodOpen]);

  useEffect(() => {
    doorsOpenRef.current = doorsOpen;
  }, [doorsOpen]);

  useEffect(() => {
    hazardsOnRef.current = hazardsOn;
  }, [hazardsOn]);

  useEffect(() => {
    rideHeightRef.current = rideHeight;
  }, [rideHeight]);

  useEffect(() => {
    paintRef.current = PAINT_SWATCHES[paintIdx] || PAINT_SWATCHES[0];
  }, [paintIdx]);

  useEffect(() => {
    rpmRef.current = rpm;
    const ctx = audioCtxRef.current;
    if (ctx && subOscRef.current && mainOscRef.current && filterRef.current && turboOscRef.current && turboGainRef.current) {
      const ratio = (rpm - 1000) / 7500;
      const baseHz = 28 + ratio * 95;
      subOscRef.current.frequency.setTargetAtTime(baseHz, ctx.currentTime, 0.05);
      mainOscRef.current.frequency.setTargetAtTime(baseHz * 2, ctx.currentTime, 0.05);
      filterRef.current.frequency.setTargetAtTime(140 + ratio * 780, ctx.currentTime, 0.06);
      turboOscRef.current.frequency.setTargetAtTime(900 + ratio * 2600, ctx.currentTime, 0.08);
      turboGainRef.current.gain.setTargetAtTime(ratio > 0.35 ? (ratio - 0.35) * 0.014 : 0.0005, ctx.currentTime, 0.08);
    }
  }, [rpm]);

  const cycleRideHeight = () => {
    setRideHeight((prev) => (prev === 'street' ? 'offroad' : prev === 'offroad' ? 'track' : 'street'));
  };

  const playHorn = () => {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const now = ctx.currentTime;

    [349.23, 440.0].forEach((freq) => {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1350, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.03);
      gain.gain.setValueAtTime(0.08, now + 0.28);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    });

    const prev = lightsOnRef.current;
    lightsOnRef.current = true;
    setTimeout(() => {
      lightsOnRef.current = prev;
    }, 320);
  };

  const toggleAudio = () => {
    if (!audioOn) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const ratio = (rpm - 1000) / 7500;
      const baseHz = 28 + ratio * 95;

      const subOsc = ctx.createOscillator();
      subOsc.type = 'triangle';
      subOsc.frequency.value = baseHz;

      const mainOsc = ctx.createOscillator();
      mainOsc.type = 'sawtooth';
      mainOsc.frequency.value = baseHz * 2;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 140 + ratio * 780;
      filter.Q.value = 3.2;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.09;

      const turboOsc = ctx.createOscillator();
      turboOsc.type = 'sine';
      turboOsc.frequency.value = 900 + ratio * 2600;
      const turboGain = ctx.createGain();
      turboGain.gain.value = ratio > 0.35 ? (ratio - 0.35) * 0.014 : 0.0005;

      subOsc.connect(filter);
      mainOsc.connect(filter);
      filter.connect(masterGain);
      masterGain.connect(ctx.destination);

      turboOsc.connect(turboGain);
      turboGain.connect(ctx.destination);

      subOsc.start();
      mainOsc.start();
      turboOsc.start();

      audioCtxRef.current = ctx;
      subOscRef.current = subOsc;
      mainOscRef.current = mainOsc;
      filterRef.current = filter;
      turboOscRef.current = turboOsc;
      turboGainRef.current = turboGain;
      setAudioOn(true);
    } else {
      subOscRef.current?.stop();
      mainOscRef.current?.stop();
      turboOscRef.current?.stop();
      audioCtxRef.current?.close();
      subOscRef.current = null;
      mainOscRef.current = null;
      turboOscRef.current = null;
      audioCtxRef.current = null;
      setAudioOn(false);
    }
  };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const width = container.clientWidth || 360;
    const height = container.clientHeight || 340;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 100);
    camera.position.set(-4.3, 1.95, 4.9);
    camera.lookAt(0, 0.72, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    // Showroom Hemisphere + Studio Key/Rim Lighting for Realistic Clear-Coat Paint
    const hemiLight = new THREE.HemisphereLight(0xfff8e7, 0x141e1b, 1.15);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffdf9e, 2.4);
    keyLight.position.set(-5, 9, 6);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xffffff, 1.1);
    fillLight.position.set(6, 5, 4);
    scene.add(fillLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rimLight.position.set(5, 4, -6);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(11, 24, 0xc69749, 0x1a2623);
    scene.add(grid);

    const carGroup = new THREE.Group();
    scene.add(carGroup);

    const chassisGroup = new THREE.Group();
    carGroup.add(chassisGroup);

    // 1. SCULPTED LOWER SUV CHASSIS
    const lowerShape = new THREE.Shape();
    lowerShape.moveTo(-2.18, 0.36);
    lowerShape.lineTo(-2.28, 0.56);
    lowerShape.lineTo(-2.20, 0.90);
    lowerShape.lineTo(-1.10, 1.04);
    lowerShape.lineTo(2.08, 1.05);
    lowerShape.lineTo(2.22, 0.80);
    lowerShape.lineTo(2.14, 0.36);
    lowerShape.lineTo(-2.18, 0.36);

    const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
      steps: 2,
      depth: 1.56,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.08,
      bevelSegments: 5,
    });
    lowerGeo.translate(0, 0, -0.78);

    const bodyShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xc69749,
      transparent: true,
      opacity: 0.15,
      roughness: 0.18,
      metalness: 0.72,
      clearcoat: 1.0,
      clearcoatRoughness: 0.12,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    chassisGroup.add(new THREE.Mesh(lowerGeo, bodyShellMat));

    const bodyWireMat = new THREE.LineBasicMaterial({
      color: 0xe2ba72,
      transparent: true,
      opacity: 0.62,
    });
    const wireSegments: THREE.LineSegments[] = [];

    const addWire = (geo: THREE.BufferGeometry, parent: THREE.Object3D, offsetX = 0) => {
      const seg = new THREE.LineSegments(geo, bodyWireMat);
      if (offsetX) seg.translateX(offsetX);
      parent.add(seg);
      wireSegments.push(seg);
    };

    addWire(new THREE.EdgesGeometry(lowerGeo, 16), chassisGroup);

    // Articulated Front Hood Panel
    const hoodPivot = new THREE.Group();
    hoodPivot.position.set(-1.12, 1.03, 0);
    const hoodMesh = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.05, 1.48), bodyShellMat);
    hoodMesh.position.set(-0.52, -0.02, 0);
    hoodMesh.rotation.z = 0.09;
    hoodPivot.add(hoodMesh);
    addWire(new THREE.EdgesGeometry(new THREE.BoxGeometry(1.04, 0.05, 1.48)), hoodPivot, -0.52);
    chassisGroup.add(hoodPivot);

    // Articulated Left & Right Front Doors with Mirrors
    const leftDoorPivot = new THREE.Group();
    leftDoorPivot.position.set(-0.96, 0.72, 0.85);
    const leftDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.06), bodyShellMat);
    leftDoorPanel.position.set(0.48, 0, 0);
    leftDoorPivot.add(leftDoorPanel);
    addWire(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.96, 0.56, 0.06)), leftDoorPivot, 0.48);

    const mirrorMat = new THREE.MeshPhysicalMaterial({
      color: 0xc69749,
      metalness: 0.75,
      roughness: 0.2,
      clearcoat: 1.0,
    });
    const leftMirror = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.18), mirrorMat);
    leftMirror.position.set(0.08, 0.36, 0.08);
    leftDoorPivot.add(leftMirror);
    chassisGroup.add(leftDoorPivot);

    const rightDoorPivot = new THREE.Group();
    rightDoorPivot.position.set(-0.96, 0.72, -0.85);
    const rightDoorPanel = new THREE.Mesh(new THREE.BoxGeometry(0.96, 0.56, 0.06), bodyShellMat);
    rightDoorPanel.position.set(0.48, 0, 0);
    rightDoorPivot.add(rightDoorPanel);
    addWire(new THREE.EdgesGeometry(new THREE.BoxGeometry(0.96, 0.56, 0.06)), rightDoorPivot, 0.48);

    const rightMirror = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.1, 0.18), mirrorMat);
    rightMirror.position.set(0.08, 0.36, -0.08);
    rightDoorPivot.add(rightMirror);
    chassisGroup.add(rightDoorPivot);

    // 2. DARK SMOKED CABIN GLASS + ROOF CAP + SHARK-FIN ANTENNA + SPOILER + WIPERS
    const cabinShape = new THREE.Shape();
    cabinShape.moveTo(-1.06, 1.03);
    cabinShape.lineTo(-0.42, 1.62);
    cabinShape.lineTo(1.58, 1.60);
    cabinShape.lineTo(2.06, 1.03);
    cabinShape.lineTo(-1.06, 1.03);

    const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
      steps: 1,
      depth: 1.32,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.06,
      bevelSegments: 4,
    });
    cabinGeo.translate(0, 0, -0.66);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x091311,
      transparent: true,
      opacity: 0.34,
      roughness: 0.08,
      metalness: 0.9,
      clearcoat: 1.0,
      depthWrite: false,
    });
    chassisGroup.add(new THREE.Mesh(cabinGeo, glassMat));
    addWire(new THREE.EdgesGeometry(cabinGeo, 18), chassisGroup);

    // Solid Painted Roof Cap + Rear Pillars
    const roofCap = new THREE.Mesh(new THREE.BoxGeometry(2.06, 0.06, 1.36), bodyShellMat);
    roofCap.position.set(0.58, 1.64, 0);
    chassisGroup.add(roofCap);

    // Shark-Fin Roof Antenna
    const antenna = new THREE.Mesh(
      new THREE.ConeGeometry(0.07, 0.16, 4),
      new THREE.MeshStandardMaterial({ color: 0x161a19, metalness: 0.7, roughness: 0.3 })
    );
    antenna.position.set(1.25, 1.72, 0);
    antenna.rotation.z = -0.35;
    chassisGroup.add(antenna);

    // Rear Spoiler + Dual Chrome Exhaust Tips + Front Skid Plate
    const spoiler = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.05, 1.38), mirrorMat);
    spoiler.position.set(1.66, 1.63, 0);
    spoiler.rotation.z = -0.12;
    chassisGroup.add(spoiler);

    const skidPlate = new THREE.Mesh(
      new THREE.BoxGeometry(0.18, 0.12, 0.96),
      new THREE.MeshStandardMaterial({ color: 0x9ca3af, metalness: 0.85, roughness: 0.25 })
    );
    skidPlate.position.set(-2.22, 0.42, 0);
    chassisGroup.add(skidPlate);

    [-0.48, 0.48].forEach((zTip) => {
      const tip = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.16, 16),
        new THREE.MeshStandardMaterial({ color: 0xe5e7eb, metalness: 0.95, roughness: 0.15 })
      );
      tip.rotation.z = Math.PI / 2;
      tip.position.set(2.18, 0.37, zTip);
      chassisGroup.add(tip);
    });

    [-0.25, 0.25].forEach((zWiper) => {
      const wiper = new THREE.Mesh(
        new THREE.BoxGeometry(0.03, 0.02, 0.48),
        new THREE.MeshStandardMaterial({ color: 0x111514 })
      );
      wiper.position.set(-1.02, 1.07, zWiper);
      wiper.rotation.y = 0.28;
      chassisGroup.add(wiper);
    });

    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.36, 0.98),
      new THREE.MeshStandardMaterial({ color: 0x0e1312, metalness: 0.7, roughness: 0.35 })
    );
    grille.position.set(-2.28, 0.70, 0);
    chassisGroup.add(grille);

    const emblem = new THREE.Mesh(
      new THREE.TorusGeometry(0.075, 0.018, 10, 20),
      new THREE.MeshStandardMaterial({ color: 0xf5d487, metalness: 0.95, roughness: 0.15 })
    );
    emblem.rotation.y = Math.PI / 2;
    emblem.position.set(-2.33, 0.78, 0);
    chassisGroup.add(emblem);

    // LED Headlights + Volumetric Beams + Hazard Signal Strips + Rear Taillights
    const headlightMats: THREE.MeshBasicMaterial[] = [];
    const taillightMats: THREE.MeshBasicMaterial[] = [];
    const hazardMats: THREE.MeshBasicMaterial[] = [];
    const beamMeshes: THREE.Mesh[] = [];

    [-0.60, 0.60].forEach((zPos) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(1.74, 0.045, 0.045),
        new THREE.MeshStandardMaterial({ color: 0xe2ba72, metalness: 0.85, roughness: 0.2 })
      );
      rail.position.set(0.56, 1.69, zPos * 0.96);
      chassisGroup.add(rail);

      const hlMat = new THREE.MeshBasicMaterial({ color: 0xfff8e1 });
      headlightMats.push(hlMat);
      const headLight = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.08, 0.34), hlMat);
      headLight.position.set(-2.22, 0.89, zPos);
      chassisGroup.add(headLight);

      const hzFrontMat = new THREE.MeshBasicMaterial({ color: 0x3b280c });
      hazardMats.push(hzFrontMat);
      const hzFront = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.04, 0.34), hzFrontMat);
      hzFront.position.set(-2.22, 0.83, zPos);
      chassisGroup.add(hzFront);

      const hzRearMat = new THREE.MeshBasicMaterial({ color: 0x3b280c });
      hazardMats.push(hzRearMat);
      const hzRear = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.045, 0.36), hzRearMat);
      hzRear.position.set(2.21, 0.88, zPos);
      chassisGroup.add(hzRear);

      const beamGeo = new THREE.ConeGeometry(0.52, 2.8, 24, 1, true);
      beamGeo.rotateZ(Math.PI / 2);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xfff3c4,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(-3.62, 0.74, zPos);
      beam.rotation.z = 0.09;
      chassisGroup.add(beam);
      beamMeshes.push(beam);

      const tlMat = new THREE.MeshBasicMaterial({ color: 0xff3b1f });
      taillightMats.push(tlMat);
      const tailLight = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.12, 0.36), tlMat);
      tailLight.position.set(2.21, 0.95, zPos);
      chassisGroup.add(tailLight);
    });

    // 3. CABIN INTERIOR: DASHBOARD, INFOTAINMENT SCREEN, STEERING WHEEL & 4 BUCKET SEATS
    const interiorGroup = new THREE.Group();
    chassisGroup.add(interiorGroup);

    const dashMat = new THREE.MeshStandardMaterial({
      color: 0x1b2220,
      roughness: 0.45,
      metalness: 0.35,
    });
    const trimGoldMat = new THREE.MeshStandardMaterial({
      color: 0xd4af37,
      emissive: 0x6e5014,
      emissiveIntensity: 0.4,
      metalness: 0.8,
      roughness: 0.25,
    });

    const dashBoard = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.24, 1.32), dashMat);
    dashBoard.position.set(-0.88, 0.95, 0);
    interiorGroup.add(dashBoard);

    const centerConsole = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.18, 0.22), dashMat);
    centerConsole.position.set(-0.22, 0.68, 0);
    interiorGroup.add(centerConsole);

    const infoScreen = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.14, 0.24),
      new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
    );
    infoScreen.position.set(-0.74, 1.12, 0);
    infoScreen.rotation.z = -0.22;
    interiorGroup.add(infoScreen);

    const gaugeCluster = new THREE.Mesh(
      new THREE.BoxGeometry(0.05, 0.11, 0.26),
      new THREE.MeshBasicMaterial({ color: 0xe2ba72 })
    );
    gaugeCluster.position.set(-0.78, 1.09, 0.36);
    gaugeCluster.rotation.z = -0.2;
    interiorGroup.add(gaugeCluster);

    const steeringGroup = new THREE.Group();
    steeringGroup.position.set(-0.62, 1.06, 0.36);
    steeringGroup.rotation.z = -0.42;

    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.038, 0.26, 12), dashMat);
    column.rotation.z = Math.PI / 2;
    column.position.x = -0.12;
    steeringGroup.add(column);

    const wheelRim = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.02, 10, 24), trimGoldMat);
    wheelRim.rotation.y = Math.PI / 2;
    steeringGroup.add(wheelRim);

    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.03, 14), dashMat);
    hub.rotation.z = Math.PI / 2;
    steeringGroup.add(hub);

    const spokeBar = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.022, 0.26), trimGoldMat);
    steeringGroup.add(spokeBar);

    interiorGroup.add(steeringGroup);

    const seatLeatherMat = new THREE.MeshStandardMaterial({
      color: 0x262e2b,
      roughness: 0.5,
      metalness: 0.25,
    });

    const seatCoords: [number, number][] = [
      [-0.26, 0.36],
      [-0.26, -0.36],
      [0.64, 0.36],
      [0.64, -0.36],
    ];

    seatCoords.forEach(([sx, sz]) => {
      const seat = new THREE.Group();
      seat.position.set(sx, 0.62, sz);

      const cushion = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.09, 0.38), seatLeatherMat);
      seat.add(cushion);

      const cushionEdge = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.425, 0.092, 0.385)),
        new THREE.LineBasicMaterial({ color: 0xc69749, transparent: true, opacity: 0.65 })
      );
      seat.add(cushionEdge);

      const backrest = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.36), seatLeatherMat);
      backrest.position.set(0.18, 0.25, 0);
      backrest.rotation.z = -0.22;
      seat.add(backrest);

      const backrestEdge = new THREE.LineSegments(
        new THREE.EdgesGeometry(new THREE.BoxGeometry(0.105, 0.465, 0.365)),
        new THREE.LineBasicMaterial({ color: 0xc69749, transparent: true, opacity: 0.65 })
      );
      backrestEdge.position.copy(backrest.position);
      backrestEdge.rotation.copy(backrest.rotation);
      seat.add(backrestEdge);

      const headrest = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.13, 0.2), trimGoldMat);
      headrest.position.set(0.24, 0.53, 0);
      headrest.rotation.z = -0.15;
      seat.add(headrest);

      interiorGroup.add(seat);
    });

    // 4. INTERNAL SOLID MECHANICAL PARTS
    const partsGroup = new THREE.Group();
    chassisGroup.add(partsGroup);

    const engineMat = new THREE.MeshStandardMaterial({
      color: 0xff9d2e,
      emissive: 0xb85d00,
      emissiveIntensity: 0.8,
      metalness: 0.7,
      roughness: 0.25,
    });
    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.44, 0.66), engineMat);
    engineBlock.position.set(-1.46, 0.72, 0);
    partsGroup.add(engineBlock);

    for (let i = 0; i < 4; i++) {
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.46, 12),
        new THREE.MeshStandardMaterial({ color: 0xffe4a3, emissive: 0xc69749, emissiveIntensity: 0.65 })
      );
      cyl.rotation.z = Math.PI / 2;
      cyl.position.set(-1.46, 0.95, -0.21 + i * 0.14);
      partsGroup.add(cyl);
    }

    const batteryPack = new THREE.Mesh(
      new THREE.BoxGeometry(1.42, 0.12, 1.02),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.7,
        metalness: 0.5,
        roughness: 0.3,
      })
    );
    batteryPack.position.set(0.14, 0.42, 0);
    partsGroup.add(batteryPack);

    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x92400e,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.2,
    });
    const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.042, 2.8, 16), shaftMat);
    driveShaft.rotation.z = Math.PI / 2;
    driveShaft.position.set(0.04, 0.40, 0);
    partsGroup.add(driveShaft);

    [-0.25, 0.25].forEach((zPipe) => {
      const pipe = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 3.25, 12),
        new THREE.MeshStandardMaterial({ color: 0xff6b35, emissive: 0x9a3412, emissiveIntensity: 0.65 })
      );
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(0.45, 0.34, zPipe);
      partsGroup.add(pipe);
    });

    // 5. WHEEL ARCHES + 10-SPOKE ALLOY WHEELS + RED CALIPERS
    const wheelPositions: [number, number][] = [
      [-1.38, -0.84],
      [-1.38, 0.84],
      [1.42, -0.84],
      [1.42, 0.84],
    ];

    const archMat = new THREE.MeshPhysicalMaterial({
      color: 0xc69749,
      metalness: 0.78,
      roughness: 0.2,
      clearcoat: 1.0,
    });
    const spinningWheels: THREE.Group[] = [];

    wheelPositions.forEach(([x, z]) => {
      const arch = new THREE.Mesh(new THREE.TorusGeometry(0.48, 0.058, 10, 24, Math.PI), archMat);
      arch.position.set(x, 0.42, z > 0 ? 0.86 : -0.86);
      chassisGroup.add(arch);

      const wheelContainer = new THREE.Group();
      wheelContainer.position.set(x, 0.42, z);

      const caliper = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.16, 0.11),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.65 })
      );
      caliper.position.set(0.16, 0.1, z > 0 ? 0.03 : -0.03);
      wheelContainer.add(caliper);

      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.46, 12),
        new THREE.MeshStandardMaterial({ color: 0xe2ba72, emissive: 0x78350f, emissiveIntensity: 0.55 })
      );
      strut.position.set(0, 0.34, z > 0 ? -0.14 : 0.14);
      wheelContainer.add(strut);

      const spinGroup = new THREE.Group();
      const tire = new THREE.Mesh(
        new THREE.TorusGeometry(0.35, 0.095, 14, 28),
        new THREE.MeshStandardMaterial({ color: 0x161a19, roughness: 0.75, metalness: 0.15 })
      );
      spinGroup.add(tire);

      const rimRing = new THREE.Mesh(
        new THREE.TorusGeometry(0.25, 0.022, 10, 24),
        new THREE.MeshStandardMaterial({ color: 0xe2ba72, metalness: 0.9, roughness: 0.18 })
      );
      rimRing.position.z = z > 0 ? 0.07 : -0.07;
      spinGroup.add(rimRing);

      for (let s = 0; s < 5; s++) {
        const spoke = new THREE.Mesh(
          new THREE.BoxGeometry(0.48, 0.026, 0.025),
          new THREE.MeshStandardMaterial({ color: 0xf3d494, metalness: 0.9, roughness: 0.2 })
        );
        spoke.rotation.z = (s * Math.PI) / 5;
        spoke.position.z = z > 0 ? 0.065 : -0.065;
        spinGroup.add(spoke);
      }

      const rotorGeo = new THREE.CylinderGeometry(0.22, 0.22, 0.05, 20);
      rotorGeo.rotateX(Math.PI / 2);
      const rotor = new THREE.Mesh(
        rotorGeo,
        new THREE.MeshStandardMaterial({ color: 0xff7b29, emissive: 0xc2410c, emissiveIntensity: 0.75 })
      );
      spinGroup.add(rotor);

      wheelContainer.add(spinGroup);
      carGroup.add(wheelContainer);
      spinningWheels.push(spinGroup);
    });

    // Aero Streamlines
    const aeroGroup = new THREE.Group();
    aeroGroup.visible = false;
    [-0.45, 0, 0.45].forEach((zLane) => {
      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(-2.8, 0.75, zLane),
        new THREE.Vector3(-2.1, 1.08, zLane),
        new THREE.Vector3(-0.4, 1.75, zLane),
        new THREE.Vector3(1.6, 1.72, zLane),
        new THREE.Vector3(2.7, 1.15, zLane),
      ]);
      const tube = new THREE.Mesh(
        new THREE.TubeGeometry(curve, 32, 0.018, 8, false),
        new THREE.MeshBasicMaterial({ color: 0x38bdf8 })
      );
      aeroGroup.add(tube);
    });
    chassisGroup.add(aeroGroup);

    // 360 Orbit Controls with Touch-Scroll Lock
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = -0.58;
    let rotX = 0.06;

    const onDown = (clientX: number, clientY: number) => {
      isDragging = true;
      prevX = clientX;
      prevY = clientY;
    };
    const onMove = (clientX: number, clientY: number) => {
      if (!isDragging) return;
      rotY += (clientX - prevX) * 0.011;
      rotX = Math.max(-0.22, Math.min(0.42, rotX + (clientY - prevY) * 0.006));
      prevX = clientX;
      prevY = clientY;
    };
    const onUp = () => {
      isDragging = false;
    };

    const dom = renderer.domElement;
    const handleMouseDown = (e: MouseEvent) => onDown(e.clientX, e.clientY);
    const handleMouseMove = (e: MouseEvent) => onMove(e.clientX, e.clientY);
    const handleTouchStart = (e: TouchEvent) => {
      if (e.cancelable) e.preventDefault();
      if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (!isDragging) return;
      if (e.cancelable) e.preventDefault();
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    dom.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', onUp);
    dom.addEventListener('touchstart', handleTouchStart, { passive: false });
    dom.addEventListener('touchmove', handleTouchMove, { passive: false });
    window.addEventListener('touchend', onUp);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);

      if (!isDragging) {
        rotY += 0.0038;
      }
      carGroup.rotation.y = rotY;
      carGroup.rotation.x = rotX;

      const targetY =
        rideHeightRef.current === 'offroad'
          ? 0.09
          : rideHeightRef.current === 'track'
          ? -0.055
          : 0;
      chassisGroup.position.y += (targetY - chassisGroup.position.y) * 0.1;

      const targetHood = hoodOpenRef.current ? -0.58 : 0;
      hoodPivot.rotation.z += (targetHood - hoodPivot.rotation.z) * 0.12;

      const targetDoor = doorsOpenRef.current ? 0.88 : 0;
      leftDoorPivot.rotation.y += (-targetDoor - leftDoorPivot.rotation.y) * 0.12;
      rightDoorPivot.rotation.y += (targetDoor - rightDoorPivot.rotation.y) * 0.12;

      const hlActive = lightsOnRef.current;
      headlightMats.forEach((m) => m.color.setHex(hlActive ? 0xfff8e1 : 0x2c3330));
      taillightMats.forEach((m) => m.color.setHex(hlActive ? 0xff3b1f : 0x4a1612));
      beamMeshes.forEach((b) => {
        b.visible = hlActive;
      });

      const hzBlink = hazardsOnRef.current && Math.floor(Date.now() / 420) % 2 === 0;
      hazardMats.forEach((m) => m.color.setHex(hzBlink ? 0xffa500 : 0x3b280c));

      const activePaint = paintRef.current;
      const currentMode = modeRef.current;
      const pulse = 0.55 + Math.sin(Date.now() * 0.004) * 0.2;

      archMat.color.setHex(activePaint.num);
      mirrorMat.color.setHex(activePaint.num);

      if (currentMode === 'solid') {
        // 100% Opaque Realistic Showroom Car Mode (No Wireframe, No Bleed-Through)
        bodyShellMat.color.setHex(activePaint.num);
        bodyShellMat.transparent = false;
        bodyShellMat.opacity = 1.0;
        bodyShellMat.depthWrite = true;
        bodyShellMat.needsUpdate = true;
        wireSegments.forEach((w) => {
          w.visible = false;
        });
        glassMat.opacity = 0.68;
        interiorGroup.visible = true;
        partsGroup.visible = hoodOpenRef.current;
        aeroGroup.visible = false;
      } else if (currentMode === 'xray') {
        bodyShellMat.color.setHex(activePaint.num);
        bodyShellMat.transparent = true;
        bodyShellMat.opacity = 0.16;
        bodyShellMat.depthWrite = false;
        bodyShellMat.needsUpdate = true;
        bodyWireMat.color.setHex(activePaint.wire);
        bodyWireMat.opacity = 0.65;
        wireSegments.forEach((w) => {
          w.visible = true;
        });
        glassMat.opacity = 0.34;
        interiorGroup.visible = true;
        partsGroup.visible = true;
        aeroGroup.visible = false;
        engineMat.emissiveIntensity = pulse + (rpmRef.current / 8500) * 0.7;
      } else if (currentMode === 'aero') {
        bodyShellMat.color.setHex(activePaint.num);
        bodyShellMat.transparent = true;
        bodyShellMat.opacity = 0.24;
        bodyShellMat.depthWrite = false;
        bodyShellMat.needsUpdate = true;
        bodyWireMat.color.setHex(0x38bdf8);
        bodyWireMat.opacity = 0.55;
        wireSegments.forEach((w) => {
          w.visible = true;
        });
        glassMat.opacity = 0.42;
        interiorGroup.visible = true;
        partsGroup.visible = true;
        aeroGroup.visible = true;
      } else {
        bodyShellMat.color.setHex(activePaint.num);
        bodyShellMat.transparent = true;
        bodyShellMat.opacity = 0.94;
        bodyShellMat.depthWrite = true;
        bodyShellMat.needsUpdate = true;
        bodyWireMat.color.setHex(activePaint.wire);
        bodyWireMat.opacity = 0.35;
        wireSegments.forEach((w) => {
          w.visible = true;
        });
        glassMat.opacity = 0.55;
        interiorGroup.visible = true;
        partsGroup.visible = hoodOpenRef.current || doorsOpenRef.current;
        aeroGroup.visible = false;
      }

      const spinSpeed = 0.015 + (rpmRef.current / 8500) * 0.16;
      spinningWheels.forEach((w) => {
        w.rotation.z -= spinSpeed;
      });

      renderer.render(scene, camera);
    };
    animate();

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 360;
      const h = container.clientHeight || 340;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(frameId);
      dom.removeEventListener('mousedown', handleMouseDown);
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseup', onUp);
      dom.removeEventListener('touchstart', handleTouchStart);
      dom.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  const currentSwatch = PAINT_SWATCHES[paintIdx] || PAINT_SWATCHES[0];

  return (
    <section className="relative overflow-hidden border-b border-[#C69749]/20 bg-[#080B0A] px-4 pb-12 pt-8 text-[#FAF8F3] sm:px-6">
      <div className="mx-auto max-w-5xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#E2BA72]">
          {displayCities}
        </p>
        <h1 className="mt-3 font-serif text-4xl font-bold leading-tight text-[#FAF8F3] sm:text-6xl">
          {displayTitle}
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#C7D4CD] sm:text-base">
          {displaySub}
        </p>

        <div className="mt-6 grid grid-cols-2 gap-3 text-start sm:grid-cols-4">
          <button
            type="button"
            onClick={() => onSelectZone?.('engine')}
            className={`rounded-xl border p-3 text-start transition ${
              activeZone === 'engine'
                ? 'border-[#E2BA72] bg-[#1C1A12]'
                : 'border-[#C69749]/30 bg-[#0E1412]/90'
            }`}
          >
            <div className="text-xs font-semibold text-[#FAF8F3]">2.5L Dynamic Force</div>
            <div className="mt-0.5 font-mono text-[11px] text-[#E2BA72]">AWD Hybrid // 302 HP</div>
          </button>
          <button
            type="button"
            onClick={() => onSelectZone?.('ppf')}
            className={`rounded-xl border p-3 text-start transition ${
              activeZone === 'ppf'
                ? 'border-[#E2BA72] bg-[#1C1A12]'
                : 'border-[#C69749]/30 bg-[#0E1412]/90'
            }`}
          >
            <div className="text-xs font-semibold text-[#FAF8F3]">Self-Healing Matte</div>
            <div className="mt-0.5 font-mono text-[11px] text-[#E2BA72]">SUV PPF Map // 12 Mil</div>
          </button>
          <button
            type="button"
            onClick={() => onSelectZone?.('battery')}
            className={`rounded-xl border p-3 text-start transition ${
              activeZone === 'battery'
                ? 'border-[#34D399] bg-[#0F241D]'
                : 'border-[#C69749]/30 bg-[#0E1412]/90'
            }`}
          >
            <div className="text-xs font-semibold text-[#FAF8F3]">Underfloor Hybrid Core</div>
            <div className="mt-0.5 font-mono text-[11px] text-[#34D399]">Li-Ion Thermal // Optimal</div>
          </button>
          <button
            type="button"
            onClick={() => onSelectZone?.('suspension')}
            className={`rounded-xl border p-3 text-start transition ${
              activeZone === 'suspension'
                ? 'border-[#E2BA72] bg-[#1C1A12]'
                : 'border-[#C69749]/30 bg-[#0E1412]/90'
            }`}
          >
            <div className="text-xs font-semibold text-[#FAF8F3]">Billet Coilover Struts</div>
            <div className="mt-0.5 font-mono text-[11px] text-[#E2BA72]">Laser Camber // +45mm</div>
          </button>
        </div>

        <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#C69749]/35 bg-[#070A09]">
          <div
            ref={mountRef}
            style={{ touchAction: 'none' }}
            className="h-[320px] w-full cursor-grab touch-none select-none active:cursor-grabbing sm:h-[380px]"
          />
          <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg border border-[#C69749]/40 bg-[#080B0A]/85 px-3 py-1.5 font-mono text-xs text-[#E2BA72]">
            <RotateCw className="h-3.5 w-3.5" />
            <span>Drag 360° • {currentSwatch.name}</span>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-[#C69749]/30 bg-[#0E1412] p-4">
          {/* Bespoke PPF & Paint Color Swatches */}
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-[#26302D] bg-[#0B0F0E] px-3 py-2">
            <span className="font-mono text-[11px] uppercase tracking-wider text-[#9FB0A8]">
              PAINT / PPF: <strong className="text-[#E2BA72]">{currentSwatch.name}</strong>
            </span>
            <div className="flex items-center gap-2">
              {PAINT_SWATCHES.map((swatch, i) => (
                <button
                  key={swatch.id}
                  type="button"
                  onClick={() => setPaintIdx(i)}
                  aria-label={swatch.name}
                  title={swatch.name}
                  style={{ backgroundColor: swatch.hex }}
                  className={`h-6 w-6 rounded-full border-2 transition ${
                    paintIdx === i ? 'scale-110 border-[#FAF8F3] ring-2 ring-[#E2BA72]/60' : 'border-white/25'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Primary 4-Mode View Switcher: Real Car (Solid), X-Ray, Aero Flow, Paint Thickness */}
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <button
              type="button"
              onClick={() => setMode('solid')}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                mode === 'solid'
                  ? 'border-[#E2BA72] bg-[#E2BA72] text-[#080B0A]'
                  : 'border-[#26302D] bg-[#111715] text-[#FAF8F3]'
              }`}
            >
              Real Car
            </button>
            <button
              type="button"
              onClick={() => setMode('xray')}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                mode === 'xray'
                  ? 'border-[#E2BA72] bg-[#1C1A12] text-[#E2BA72]'
                  : 'border-[#26302D] bg-[#111715] text-[#C7D4CD]'
              }`}
            >
              X-Ray Wireframe
            </button>
            <button
              type="button"
              onClick={() => setMode('aero')}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                mode === 'aero'
                  ? 'border-[#38BDF8] bg-[#0F1E26] text-[#38BDF8]'
                  : 'border-[#26302D] bg-[#111715] text-[#C7D4CD]'
              }`}
            >
              Aero Flow
            </button>
            <button
              type="button"
              onClick={() => setMode('paint')}
              className={`rounded-xl border px-3 py-2.5 text-xs font-bold transition ${
                mode === 'paint'
                  ? 'border-[#E2BA72] bg-[#C69749] text-[#080B0A]'
                  : 'border-[#26302D] bg-[#111715] text-[#C7D4CD]'
              }`}
            >
              Paint Thickness
            </button>
          </div>

          {/* Hardware Controls Row 1: Lights, Horn, Open Hood */}
          <div className="mt-2.5 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setLightsOn((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                lightsOn
                  ? 'border-[#FDE68A] bg-[#1F1C11] text-[#FDE68A]'
                  : 'border-[#26302D] bg-[#111715] text-[#9FB0A8]'
              }`}
            >
              <Lightbulb className="h-3.5 w-3.5" />
              <span>{lightsOn ? 'Lights ON' : 'Lights OFF'}</span>
            </button>

            <button
              type="button"
              onClick={playHorn}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#C69749]/40 bg-[#141A18] px-3 py-2 text-xs font-semibold text-[#E2BA72] transition active:scale-95 active:bg-[#C69749] active:text-[#080B0A]"
            >
              <Megaphone className="h-3.5 w-3.5" />
              <span>Horn</span>
            </button>

            <button
              type="button"
              onClick={() => setHoodOpen((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                hoodOpen
                  ? 'border-[#34D399] bg-[#0F241D] text-[#34D399]'
                  : 'border-[#26302D] bg-[#111715] text-[#C7D4CD]'
              }`}
            >
              <Wrench className="h-3.5 w-3.5" />
              <span>{hoodOpen ? 'Close Hood' : 'Open Hood'}</span>
            </button>
          </div>

          {/* Hardware Controls Row 2: Open Doors, Hazards, Air Suspension */}
          <div className="mt-2 grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setDoorsOpen((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                doorsOpen
                  ? 'border-[#34D399] bg-[#0F241D] text-[#34D399]'
                  : 'border-[#26302D] bg-[#111715] text-[#C7D4CD]'
              }`}
            >
              <DoorOpen className="h-3.5 w-3.5" />
              <span>{doorsOpen ? 'Close Doors' : 'Open Doors'}</span>
            </button>

            <button
              type="button"
              onClick={() => setHazardsOn((v) => !v)}
              className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${
                hazardsOn
                  ? 'border-[#F59E0B] bg-[#241A0E] text-[#FBBF24]'
                  : 'border-[#26302D] bg-[#111715] text-[#C7D4CD]'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>{hazardsOn ? 'Hazards ON' : 'Hazards'}</span>
            </button>

            <button
              type="button"
              onClick={cycleRideHeight}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-[#26302D] bg-[#111715] px-3 py-2 text-xs font-semibold text-[#E2BA72] transition hover:border-[#C69749]"
            >
              <ArrowUpDown className="h-3.5 w-3.5" />
              <span className="capitalize">{rideHeight} Stance</span>
            </button>
          </div>

          <div className="mt-4 flex items-center justify-between font-mono text-xs">
            <span className="uppercase tracking-wider text-[#9FB0A8]">ACOUSTIC THROTTLE</span>
            <span className="font-bold text-[#E2BA72]">{rpm.toLocaleString()} / 8,500 RPM</span>
          </div>

          <div className="mt-2.5 flex items-center gap-3">
            <button
              type="button"
              onClick={toggleAudio}
              aria-label="Toggle engine sound"
              className="rounded-lg border border-[#C69749]/40 bg-[#141C19] p-2 text-[#E2BA72]"
            >
              {audioOn ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
            </button>
            <input
              type="range"
              min={1000}
              max={8500}
              step={100}
              value={rpm}
              onChange={(e) => setRpm(Number(e.target.value))}
              className="h-2 w-full accent-[#E2BA72]"
            />
          </div>

          <a
            href="#triage"
            className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-[#E2BA72] px-6 py-3.5 text-sm font-bold text-[#080B0A] transition hover:bg-[#F0CE8C]"
          >
            <span>Instant WhatsApp Bay Quote</span>
            <ArrowRight className="h-4 w-4" />
          </a>
        </div>
      </div>
    </section>
  );
}
