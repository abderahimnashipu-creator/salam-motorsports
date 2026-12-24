'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, RotateCw, ArrowRight } from 'lucide-react';

type ViewMode = 'xray' | 'aero' | 'paint';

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

  const [mode, setMode] = useState<ViewMode>('xray');
  const [rpm, setRpm] = useState<number>(3800);
  const [audioOn, setAudioOn] = useState<boolean>(false);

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

  const toggleAudio = () => {
    if (!audioOn) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const ratio = (rpm - 1000) / 7500;
      const baseHz = 28 + ratio * 95;

      // Deep engine block rumble
      const subOsc = ctx.createOscillator();
      subOsc.type = 'triangle';
      subOsc.frequency.value = baseHz;

      // Firing-order harmonic
      const mainOsc = ctx.createOscillator();
      mainOsc.type = 'sawtooth';
      mainOsc.frequency.value = baseHz * 2;

      // Warm exhaust low-pass filter
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 140 + ratio * 780;
      filter.Q.value = 3.2;

      const masterGain = ctx.createGain();
      masterGain.gain.value = 0.09;

      // Subtle high-RPM induction/turbo whine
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
    const camera = new THREE.PerspectiveCamera(35, width / height, 0.1, 100);
    camera.position.set(4.5, 2.0, 5.0);
    camera.lookAt(0, 0.68, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const keyLight = new THREE.DirectionalLight(0xffd27d, 2.0);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.2);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    const grid = new THREE.GridHelper(10, 22, 0xc69749, 0x1a2623);
    scene.add(grid);

    const carGroup = new THREE.Group();
    scene.add(carGroup);

    // 1. SCULPTED LOWER SUV BODY + FRONT BUMPER FASCIA
    const lowerShape = new THREE.Shape();
    lowerShape.moveTo(-2.16, 0.38);
    lowerShape.lineTo(-2.25, 0.62);
    lowerShape.lineTo(-2.18, 0.92);
    lowerShape.lineTo(-1.08, 1.04);
    lowerShape.lineTo(2.08, 1.04);
    lowerShape.lineTo(2.20, 0.78);
    lowerShape.lineTo(2.14, 0.38);
    lowerShape.lineTo(-2.16, 0.38);

    const lowerGeo = new THREE.ExtrudeGeometry(lowerShape, {
      steps: 2,
      depth: 1.54,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.08,
      bevelSegments: 4,
    });
    lowerGeo.translate(0, 0, -0.77);

    const bodyShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.16,
      roughness: 0.22,
      metalness: 0.65,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    carGroup.add(new THREE.Mesh(lowerGeo, bodyShellMat));

    const bodyWireMat = new THREE.LineBasicMaterial({
      color: 0xe2ba72,
      transparent: true,
      opacity: 0.6,
    });
    carGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(lowerGeo, 16), bodyWireMat));

    // 2. DARK SMOKED CABIN GREENHOUSE + WINDSHIELD + ROOF
    const cabinShape = new THREE.Shape();
    cabinShape.moveTo(-1.05, 1.03);
    cabinShape.lineTo(-0.42, 1.62);
    cabinShape.lineTo(1.56, 1.60);
    cabinShape.lineTo(2.06, 1.03);
    cabinShape.lineTo(-1.05, 1.03);

    const cabinGeo = new THREE.ExtrudeGeometry(cabinShape, {
      steps: 1,
      depth: 1.32,
      bevelEnabled: true,
      bevelThickness: 0.1,
      bevelSize: 0.06,
      bevelSegments: 3,
    });
    cabinGeo.translate(0, 0, -0.66);

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0x0b1917,
      transparent: true,
      opacity: 0.52,
      roughness: 0.12,
      metalness: 0.85,
      depthWrite: false,
    });
    carGroup.add(new THREE.Mesh(cabinGeo, glassMat));
    carGroup.add(new THREE.LineSegments(new THREE.EdgesGeometry(cabinGeo, 18), bodyWireMat));

    // Front Honeycomb Grille + Chrome Surround
    const grille = new THREE.Mesh(
      new THREE.BoxGeometry(0.08, 0.34, 0.96),
      new THREE.MeshStandardMaterial({ color: 0x111615, metalness: 0.7, roughness: 0.35 })
    );
    grille.position.set(-2.26, 0.72, 0);
    carGroup.add(grille);

    const grilleFrame = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(0.09, 0.36, 0.98)),
      new THREE.LineBasicMaterial({ color: 0xe2ba72 })
    );
    grilleFrame.position.set(-2.26, 0.72, 0);
    carGroup.add(grilleFrame);

    // Side Mirrors + Roof Rails + LED Headlights/Taillights
    [-0.92, 0.92].forEach((zMirror) => {
      const mirror = new THREE.Mesh(
        new THREE.BoxGeometry(0.16, 0.11, 0.2),
        new THREE.MeshStandardMaterial({ color: 0xc69749, metalness: 0.7, roughness: 0.25 })
      );
      mirror.position.set(-0.92, 1.12, zMirror);
      carGroup.add(mirror);
    });

    [-0.58, 0.58].forEach((zRail) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(1.72, 0.045, 0.045),
        new THREE.MeshStandardMaterial({ color: 0xe2ba72, metalness: 0.85, roughness: 0.2 })
      );
      rail.position.set(0.56, 1.69, zRail);
      carGroup.add(rail);

      const headLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.08, 0.32),
        new THREE.MeshBasicMaterial({ color: 0xfff5d6 })
      );
      headLight.position.set(-2.21, 0.89, zRail * 1.05);
      carGroup.add(headLight);

      const tailLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.12, 0.34),
        new THREE.MeshBasicMaterial({ color: 0xff3b1f })
      );
      tailLight.position.set(2.19, 0.95, zRail * 1.05);
      carGroup.add(tailLight);
    });

    // 3. INTERNAL SOLID MECHANICAL PARTS
    const partsGroup = new THREE.Group();
    carGroup.add(partsGroup);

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
      new THREE.BoxGeometry(1.42, 0.14, 1.02),
      new THREE.MeshStandardMaterial({
        color: 0x10b981,
        emissive: 0x059669,
        emissiveIntensity: 0.7,
        metalness: 0.5,
        roughness: 0.3,
      })
    );
    batteryPack.position.set(0.14, 0.44, 0);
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
    driveShaft.position.set(0.04, 0.42, 0);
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

    // 4. SCULPTED FENDER ARCHES + 10-SPOKE ALLOY RIMS + RED BRAKE CALIPERS
    const wheelPositions: [number, number][] = [
      [-1.38, -0.84],
      [-1.38, 0.84],
      [1.42, -0.84],
      [1.42, 0.84],
    ];

    const spinningWheels: THREE.Group[] = [];
    wheelPositions.forEach(([x, z]) => {
      // Sculpted Wheel Arch Flare on Body
      const archGeo = new THREE.TorusGeometry(0.47, 0.055, 10, 24, Math.PI);
      const arch = new THREE.Mesh(
        archGeo,
        new THREE.MeshStandardMaterial({ color: 0xc69749, metalness: 0.75, roughness: 0.25 })
      );
      arch.position.set(x, 0.42, z > 0 ? 0.86 : -0.86);
      carGroup.add(arch);

      const wheelContainer = new THREE.Group();
      wheelContainer.position.set(x, 0.42, z);

      // Fixed Red Brake Caliper + Coilover Strut
      const caliper = new THREE.Mesh(
        new THREE.BoxGeometry(0.11, 0.16, 0.11),
        new THREE.MeshStandardMaterial({ color: 0xef4444, emissive: 0x991b1b, emissiveIntensity: 0.6 })
      );
      caliper.position.set(0.16, 0.1, z > 0 ? 0.03 : -0.03);
      wheelContainer.add(caliper);

      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.05, 0.05, 0.46, 12),
        new THREE.MeshStandardMaterial({ color: 0xe2ba72, emissive: 0x78350f, emissiveIntensity: 0.55 })
      );
      strut.position.set(0, 0.34, z > 0 ? -0.14 : 0.14);
      wheelContainer.add(strut);

      // Rotating Tire + 10-Spoke Alloy Rim + Brake Rotor
      const spinGroup = new THREE.Group();

      const tireGeo = new THREE.TorusGeometry(0.35, 0.095, 14, 28);
      const tire = new THREE.Mesh(
        tireGeo,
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
    carGroup.add(aeroGroup);

    // 360 Orbit Controls with Touch-Scroll Prevention
    let isDragging = false;
    let prevX = 0;
    let prevY = 0;
    let rotY = 0.55;
    let rotX = 0.08;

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
        rotY += 0.004;
      }
      carGroup.rotation.y = rotY;
      carGroup.rotation.x = rotX;

      const currentMode = modeRef.current;
      const pulse = 0.55 + Math.sin(Date.now() * 0.004) * 0.2;

      if (currentMode === 'xray') {
        bodyShellMat.color.setHex(0xd4af37);
        bodyShellMat.opacity = 0.15;
        bodyWireMat.color.setHex(0xe2ba72);
        bodyWireMat.opacity = 0.65;
        partsGroup.visible = true;
        aeroGroup.visible = false;
        engineMat.emissiveIntensity = pulse + (rpmRef.current / 8500) * 0.7;
      } else if (currentMode === 'aero') {
        bodyShellMat.color.setHex(0x0ea5e9);
        bodyShellMat.opacity = 0.22;
        bodyWireMat.color.setHex(0x38bdf8);
        bodyWireMat.opacity = 0.52;
        partsGroup.visible = true;
        aeroGroup.visible = true;
      } else {
        bodyShellMat.color.setHex(0xc69749);
        bodyShellMat.opacity = 0.84;
        bodyWireMat.color.setHex(0xfaf8f3);
        bodyWireMat.opacity = 0.35;
        partsGroup.visible = false;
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
            <span>Drag 360° to Inspect RAV4 3D Internals</span>
          </div>
        </div>

        <div className="mt-4 rounded-2xl border border-[#C69749]/30 bg-[#0E1412] p-4">
          <div className="grid grid-cols-3 gap-2">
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
