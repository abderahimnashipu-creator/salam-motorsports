'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, RotateCw, ArrowRight } from 'lucide-react';

type ViewMode = 'xray' | 'aero' | 'paint';

export default function SpatialHero({
  shopName = 'SALAM MOTORSPORTS',
  cities = 'LONDON • NEW YORK • DUBAI',
}: {
  shopName?: string;
  cities?: string;
}) {
  const mountRef = useRef<HTMLDivElement>(null);
  const modeRef = useRef<ViewMode>('xray');
  const rpmRef = useRef<number>(3800);

  const [mode, setMode] = useState<ViewMode>('xray');
  const [rpm, setRpm] = useState<number>(3800);
  const [audioOn, setAudioOn] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);

  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);

  useEffect(() => {
    rpmRef.current = rpm;
    if (oscRef.current && audioCtxRef.current) {
      const freq = 38 + (rpm / 8500) * 165;
      oscRef.current.frequency.setTargetAtTime(freq, audioCtxRef.current.currentTime, 0.06);
    }
  }, [rpm]);

  const toggleAudio = () => {
    if (!audioOn) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = 38 + (rpm / 8500) * 165;
      gain.gain.value = 0.045;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      audioCtxRef.current = ctx;
      oscRef.current = osc;
      gainRef.current = gain;
      setAudioOn(true);
    } else {
      oscRef.current?.stop();
      audioCtxRef.current?.close();
      oscRef.current = null;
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
    const camera = new THREE.PerspectiveCamera(36, width / height, 0.1, 100);
    camera.position.set(4.6, 2.1, 5.1);
    camera.lookAt(0, 0.65, 0);

    const renderer = new THREE.WebGLRenderer({
      antialias: true,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const ambient = new THREE.AmbientLight(0xffffff, 0.9);
    scene.add(ambient);

    const keyLight = new THREE.DirectionalLight(0xffd27d, 1.8);
    keyLight.position.set(5, 8, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 1.1);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    // Ground telemetry grid
    const grid = new THREE.GridHelper(10, 22, 0xc69749, 0x1d2b28);
    grid.position.y = 0;
    scene.add(grid);

    const carGroup = new THREE.Group();
    scene.add(carGroup);

    // 1. OUTER 3D TOYOTA RAV4 SUV BODY SHELL (Custom Sculpted Profile)
    const rav4Shape = new THREE.Shape();
    rav4Shape.moveTo(-2.15, 0.42); // Front bumper bottom
    rav4Shape.lineTo(-2.22, 0.78); // Front grille
    rav4Shape.lineTo(-2.05, 0.96); // Front hood edge
    rav4Shape.lineTo(-1.05, 1.05); // Base of windshield
    rav4Shape.lineTo(-0.42, 1.62); // Roofline front
    rav4Shape.lineTo(1.58, 1.60);  // Roofline rear SUV
    rav4Shape.lineTo(2.08, 1.04);  // Rear hatch glass
    rav4Shape.lineTo(2.18, 0.82);  // Rear tailgate
    rav4Shape.lineTo(2.12, 0.42);  // Rear bumper bottom
    rav4Shape.lineTo(-2.15, 0.42);

    const extrudeSettings = {
      steps: 2,
      depth: 1.56,
      bevelEnabled: true,
      bevelThickness: 0.14,
      bevelSize: 0.08,
      bevelSegments: 3,
    };

    const bodyGeo = new THREE.ExtrudeGeometry(rav4Shape, extrudeSettings);
    bodyGeo.translate(0, 0, -0.78);

    const bodyShellMat = new THREE.MeshPhysicalMaterial({
      color: 0xd4af37,
      transparent: true,
      opacity: 0.16,
      roughness: 0.25,
      metalness: 0.6,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    const bodyMesh = new THREE.Mesh(bodyGeo, bodyShellMat);
    carGroup.add(bodyMesh);

    const bodyWireMat = new THREE.LineBasicMaterial({
      color: 0xe2ba72,
      transparent: true,
      opacity: 0.55,
    });
    const bodyWire = new THREE.LineSegments(new THREE.EdgesGeometry(bodyGeo, 18), bodyWireMat);
    carGroup.add(bodyWire);

    // SUV Roof Rails
    [-0.64, 0.64].forEach((zPos) => {
      const rail = new THREE.Mesh(
        new THREE.BoxGeometry(1.75, 0.05, 0.05),
        new THREE.MeshStandardMaterial({ color: 0xe2ba72, metalness: 0.8, roughness: 0.2 })
      );
      rail.position.set(0.58, 1.69, zPos);
      carGroup.add(rail);
    });

    // Front LED Headlights & Rear Taillights
    [-0.62, 0.62].forEach((zPos) => {
      const headLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.12, 0.1, 0.28),
        new THREE.MeshBasicMaterial({ color: 0xfff3d1 })
      );
      headLight.position.set(-2.18, 0.88, zPos);
      carGroup.add(headLight);

      const tailLight = new THREE.Mesh(
        new THREE.BoxGeometry(0.1, 0.14, 0.32),
        new THREE.MeshBasicMaterial({ color: 0xff4d2d })
      );
      tailLight.position.set(2.16, 0.96, zPos);
      carGroup.add(tailLight);
    });

    // 2. INTERNAL SOLID 3D MECHANICAL PARTS (Visible Inside X-Ray Shell)
    const partsGroup = new THREE.Group();
    carGroup.add(partsGroup);

    // 2.5L Dynamic Force Hybrid Engine Block (Front Bay)
    const engineMat = new THREE.MeshStandardMaterial({
      color: 0xff9d2e,
      emissive: 0xb85d00,
      emissiveIntensity: 0.75,
      metalness: 0.7,
      roughness: 0.25,
    });
    const engineBlock = new THREE.Mesh(new THREE.BoxGeometry(0.78, 0.46, 0.68), engineMat);
    engineBlock.position.set(-1.45, 0.72, 0);
    partsGroup.add(engineBlock);

    // Cylinder Head / Intake Manifold Ribs
    for (let i = 0; i < 4; i++) {
      const cyl = new THREE.Mesh(
        new THREE.CylinderGeometry(0.06, 0.06, 0.48, 12),
        new THREE.MeshStandardMaterial({ color: 0xffe099, emissive: 0xc69749, emissiveIntensity: 0.6 })
      );
      cyl.rotation.z = Math.PI / 2;
      cyl.position.set(-1.45, 0.96, -0.22 + i * 0.145);
      partsGroup.add(cyl);
    }

    // Underfloor Hybrid Battery Pack (Emerald / Cyan Core)
    const batteryMat = new THREE.MeshStandardMaterial({
      color: 0x10b981,
      emissive: 0x059669,
      emissiveIntensity: 0.65,
      metalness: 0.5,
      roughness: 0.3,
    });
    const batteryPack = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.14, 1.05), batteryMat);
    batteryPack.position.set(0.15, 0.44, 0);
    partsGroup.add(batteryPack);

    // AWD Center Driveshaft + Front & Rear Axles
    const shaftMat = new THREE.MeshStandardMaterial({
      color: 0xfbbf24,
      emissive: 0x92400e,
      emissiveIntensity: 0.5,
      metalness: 0.85,
      roughness: 0.2,
    });
    const driveShaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.85, 16), shaftMat);
    driveShaft.rotation.z = Math.PI / 2;
    driveShaft.position.set(0.05, 0.42, 0);
    partsGroup.add(driveShaft);

    [-1.38, 1.42].forEach((xAxle) => {
      const axle = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 1.72, 16), shaftMat);
      axle.rotation.x = Math.PI / 2;
      axle.position.set(xAxle, 0.42, 0);
      partsGroup.add(axle);
    });

    // Dual Exhaust System
    const exhaustMat = new THREE.MeshStandardMaterial({
      color: 0xff6b35,
      emissive: 0x9a3412,
      emissiveIntensity: 0.6,
    });
    [-0.26, 0.26].forEach((zPipe) => {
      const pipe = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 3.3, 12), exhaustMat);
      pipe.rotation.z = Math.PI / 2;
      pipe.position.set(0.45, 0.34, zPipe);
      partsGroup.add(pipe);
    });

    // 4 SUV Wheels + Glowing Brake Rotors & Suspension Springs
    const wheelPositions: [number, number][] = [
      [-1.38, -0.84],
      [-1.38, 0.84],
      [1.42, -0.84],
      [1.42, 0.84],
    ];

    const wheels: THREE.Group[] = [];
    wheelPositions.forEach(([x, z]) => {
      const wGroup = new THREE.Group();
      wGroup.position.set(x, 0.42, z);

      // Tire Wireframe
      const tireGeo = new THREE.CylinderGeometry(0.42, 0.42, 0.26, 24);
      tireGeo.rotateX(Math.PI / 2);
      const tireWire = new THREE.LineSegments(
        new THREE.EdgesGeometry(tireGeo, 15),
        new THREE.LineBasicMaterial({ color: 0xc69749, transparent: true, opacity: 0.6 })
      );
      wGroup.add(tireWire);

      // Solid Glowing Brake Rotor Inside Wheel
      const rotorGeo = new THREE.CylinderGeometry(0.24, 0.24, 0.08, 20);
      rotorGeo.rotateX(Math.PI / 2);
      const rotor = new THREE.Mesh(
        rotorGeo,
        new THREE.MeshStandardMaterial({
          color: 0xff7b29,
          emissive: 0xc2410c,
          emissiveIntensity: 0.8,
        })
      );
      wGroup.add(rotor);

      // Coilover Suspension Strut
      const strut = new THREE.Mesh(
        new THREE.CylinderGeometry(0.055, 0.055, 0.48, 12),
        new THREE.MeshStandardMaterial({ color: 0xe2ba72, emissive: 0x78350f, emissiveIntensity: 0.5 })
      );
      strut.position.set(0, 0.34, z > 0 ? -0.14 : 0.14);
      wGroup.add(strut);

      carGroup.add(wGroup);
      wheels.push(wGroup);
    });

    // Aero Flow Streamlines (Visible in Aero Mode)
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

    // Touch & Mouse 360 Orbit Controls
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
      rotY += (clientX - prevX) * 0.01;
      rotX = Math.max(-0.25, Math.min(0.45, rotX + (clientY - prevY) * 0.006));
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
      if (e.touches[0]) onDown(e.touches[0].clientX, e.touches[0].clientY);
    };
    const handleTouchMove = (e: TouchEvent) => {
      if (e.touches[0]) onMove(e.touches[0].clientX, e.touches[0].clientY);
    };

    dom.addEventListener('mousedown', handleMouseDown);
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', onUp);
    dom.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('touchend', onUp);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);

      if (!isDragging) {
        rotY += 0.0045;
      }
      carGroup.rotation.y = rotY;
      carGroup.rotation.x = rotX;

      const currentMode = modeRef.current;
      const pulse = 0.55 + Math.sin(Date.now() * 0.004) * 0.2;

      if (currentMode === 'xray') {
        bodyShellMat.color.setHex(0xd4af37);
        bodyShellMat.opacity = 0.14;
        bodyWireMat.color.setHex(0xe2ba72);
        bodyWireMat.opacity = 0.65;
        partsGroup.visible = true;
        aeroGroup.visible = false;
        engineMat.emissiveIntensity = pulse + (rpmRef.current / 8500) * 0.7;
      } else if (currentMode === 'aero') {
        bodyShellMat.color.setHex(0x0ea5e9);
        bodyShellMat.opacity = 0.22;
        bodyWireMat.color.setHex(0x38bdf8);
        bodyWireMat.opacity = 0.5;
        partsGroup.visible = true;
        aeroGroup.visible = true;
      } else {
        // Paint Thickness / Ceramic PPF Solid Shell Mode
        bodyShellMat.color.setHex(0xc69749);
        bodyShellMat.opacity = 0.78;
        bodyWireMat.color.setHex(0xfaf8f3);
        bodyWireMat.opacity = 0.35;
        partsGroup.visible = false;
        aeroGroup.visible = false;
      }

      // Spin brake rotors with RPM
      const spinSpeed = 0.01 + (rpmRef.current / 8500) * 0.12;
      wheels.forEach((w) => {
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
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('touchend', onUp);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
    };
  }, []);

  return (
    <section className="relative overflow-hidden border-b border-[#C69749]/20 bg-[#080B0A] px-4 pb-12 pt-8 text-[#FAF8F3] sm:px-6">
      <div className="mx-auto max-w-5xl text-center">
        <p className="font-mono text-xs font-semibold uppercase tracking-[0.28em] text-[#E2BA72]">
          {cities}
        </p>
        <h1 className="mt-3 font-serif text-4xl font-bold leading-tight text-[#FAF8F3] sm:text-6xl">
          Where Mechanical Mastery Meets Digital Precision
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[#C7D4CD] sm:text-base">
          Interactive 3D RAV4 AWD X-Ray diagnostics, laser-scanned PPF aero protection, and bespoke hybrid powertrain calibration for collectors across London, New York, and Dubai.
        </p>

        {/* Telemetry Badges */}
        <div className="mt-6 grid grid-cols-2 gap-3 text-start sm:grid-cols-4">
          <div className="rounded-xl border border-[#C69749]/30 bg-[#0E1412]/90 p-3">
            <div className="text-xs font-semibold text-[#FAF8F3]">2.5L Dynamic Force</div>
            <div className="mt-0.5 font-mono text-[11px] text-[#E2BA72]">AWD Hybrid // 302 HP</div>
          </div>
          <div className="rounded-xl border border-[#C69749]/30 bg-[#0E1412]/90 p-3">
            <div className="text-xs font-semibold text-[#FAF8F3]">Self-Healing Matte</div>
            <div className="mt-0.5 font-mono text-[11px] text-[#E2BA72]">SUV PPF Map // 12 Mil</div>
          </div>
          <div className="rounded-xl border border-[#C69749]/30 bg-[#0E1412]/90 p-3">
            <div className="text-xs font-semibold text-[#FAF8F3]">Underfloor Hybrid Core</div>
            <div className="mt-0.5 font-mono text-[11px] text-[#34D399]">Li-Ion Thermal // Optimal</div>
          </div>
          <div className="rounded-xl border border-[#C69749]/30 bg-[#0E1412]/90 p-3">
            <div className="text-xs font-semibold text-[#FAF8F3]">Billet Coilover Struts</div>
            <div className="mt-0.5 font-mono text-[11px] text-[#E2BA72]">Laser Camber // +45mm</div>
          </div>
        </div>

        {/* True 3D Interactive Viewport */}
        <div className="relative mt-5 overflow-hidden rounded-2xl border border-[#C69749]/35 bg-[#070A09]">
          <div ref={mountRef} className="h-[320px] w-full cursor-grab active:cursor-grabbing sm:h-[380px]" />
          <div className="pointer-events-none absolute bottom-3 left-3 inline-flex items-center gap-1.5 rounded-lg border border-[#C69749]/40 bg-[#080B0A]/85 px-3 py-1.5 font-mono text-xs text-[#E2BA72]">
            <RotateCw className="h-3.5 w-3.5" />
            <span>Drag 360° to Inspect RAV4 3D Internals</span>
          </div>
        </div>

        {/* Interactive Mode Switcher + Acoustic Throttle */}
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
