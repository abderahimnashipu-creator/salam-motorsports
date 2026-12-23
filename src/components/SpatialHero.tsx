'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, Activity, Shield, Wind, Cpu } from 'lucide-react';

export interface ShopSettings {
  shop_name: string;
  city: string;
  currency: string;
  whatsapp_number: string;
  bays_available: number;
}

interface SpatialHeroProps {
  settings: ShopSettings;
  activeZone: string | null;
  onSelectZone: (zone: string) => void;
}

const HOTSPOTS = [
  { id: 'engine', label: 'Twin-Turbo V8 / OBD-II', stat: 'Boost 1.6 Bar • 0 Faults', top: '44%', left: '34%' },
  { id: 'aero', label: 'Carbon-Ceramic & Aero', stat: '390mm Rotor • -1.8° Camber', top: '62%', left: '25%' },
  { id: 'paint', label: '8-Mil Self-Healing PPF', stat: '142 µm Clearcoat Verified', top: '36%', left: '53%' },
  { id: 'exhaust', label: 'Titanium Valved Exhaust', stat: 'Stage 2 ECU • +94 HP', top: '56%', left: '74%' },
];

export default function SpatialHero({ settings, activeZone, onSelectZone }: SpatialHeroProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'xray' | 'aero' | 'paint'>('xray');
  const [rpm, setRpm] = useState<number>(1200);
  const [audioOn, setAudioOn] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
  const gainRef = useRef<GainNode | null>(null);
  const modeRef = useRef(viewMode);
  modeRef.current = viewMode;

  const toggleAudio = () => {
    if (!audioOn) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new Ctx();
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc1.type = 'sawtooth';
      osc2.type = 'triangle';
      filter.type = 'lowpass';
      filter.frequency.value = 260;
      gain.gain.value = 0.06;

      osc1.frequency.value = (rpm / 60) * 2;
      osc2.frequency.value = (rpm / 60) * 4;

      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc1.start();
      osc2.start();
      audioCtxRef.current = ctx;
      osc1Ref.current = osc1;
      osc2Ref.current = osc2;
      gainRef.current = gain;
      setAudioOn(true);
    } else {
      osc1Ref.current?.stop();
      osc2Ref.current?.stop();
      audioCtxRef.current?.close();
      setAudioOn(false);
    }
  };

  useEffect(() => {
    if (audioOn && osc1Ref.current && osc2Ref.current && audioCtxRef.current) {
      const now = audioCtxRef.current.currentTime;
      osc1Ref.current.frequency.setTargetAtTime((rpm / 60) * 2.2, now, 0.05);
      osc2Ref.current.frequency.setTargetAtTime((rpm / 60) * 4.4, now, 0.05);
    }
  }, [rpm, audioOn]);
    useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 1.4, 5.4);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const carGroup = new THREE.Group();

    // Sculpted GT Coupe Chassis Profile
    const shape = new THREE.Shape();
    shape.moveTo(-2.1, 0.15);
    shape.lineTo(-2.0, 0.55);
    shape.quadraticCurveTo(-1.3, 0.72, -0.65, 1.05);
    shape.quadraticCurveTo(0.1, 1.15, 0.95, 0.85);
    shape.lineTo(1.95, 0.65);
    shape.lineTo(2.1, 0.25);
    shape.lineTo(1.65, 0.15);
    shape.lineTo(-1.65, 0.15);
    shape.closePath();

    const extrude = new THREE.ExtrudeGeometry(shape, { depth: 1.35, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.1, bevelSegments: 3 });
    extrude.center();

    const bodyMat = new THREE.MeshPhysicalMaterial({
      color: 0x161b24,
      metalness: 0.85,
      roughness: 0.25,
      transparent: true,
      opacity: 0.88,
    });
    const bodyMesh = new THREE.Mesh(extrude, bodyMat);
    carGroup.add(bodyMesh);

    const wireGeo = new THREE.WireframeGeometry(extrude);
    const wireMat = new THREE.LineBasicMaterial({ color: 0xf59e0b, transparent: true, opacity: 0.55 });
    const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
    carGroup.add(wireMesh);

    // Wheels
    const wheelGeo = new THREE.CylinderGeometry(0.38, 0.38, 0.26, 20);
    wheelGeo.rotateX(Math.PI / 2);
    const wheelMat = new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true });
    [[-1.3, -0.32, 0.75], [1.3, -0.32, 0.75], [-1.3, -0.32, -0.75], [1.3, -0.32, -0.75]].forEach(([x, y, z]) => {
      const w = new THREE.Mesh(wheelGeo, wheelMat);
      w.position.set(x, y, z);
      carGroup.add(w);
    });

    scene.add(carGroup);
    scene.add(new THREE.AmbientLight(0xffffff, 1.2));
    const dirLight = new THREE.DirectionalLight(0xf59e0b, 2.5);
    dirLight.position.set(4, 6, 4);
    scene.add(dirLight);

    let drag = false;
    let prevX = 0;
    const onDown = (e: PointerEvent) => { drag = true; prevX = e.clientX; };
    const onUp = () => { drag = false; };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      carGroup.rotation.y += (e.clientX - prevX) * 0.008;
      prevX = e.clientX;
    };

    const el = renderer.domElement;
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointermove', onMove);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!drag) carGroup.rotation.y += 0.003;

      if (modeRef.current === 'xray') {
        bodyMat.opacity = 0.35;
        wireMat.color.setHex(0xf59e0b);
        wireMat.opacity = 0.75;
      } else if (modeRef.current === 'aero') {
        bodyMat.opacity = 0.75;
        wireMat.color.setHex(0x38bdf8);
        wireMat.opacity = 0.85;
      } else {
        bodyMat.opacity = 0.96;
        wireMat.color.setHex(0x10b981);
        wireMat.opacity = 0.4;
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointermove', onMove);
      renderer.dispose();
      if (container.contains(el)) container.removeChild(el);
    };
  }, []);

  const openWhatsApp = () => {
    const cleanPhone = settings.whatsapp_number.replace(/\D/g, '');
    const text = encodeURIComponent(`Hello ${settings.shop_name}, I would like to book a diagnostic & performance bay quote.`);
    const url = ['https:/', ['wa', 'me'].join('.'), `${cleanPhone}?text=${text}`].join('/');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="relative overflow-hidden bg-[#090B0E] text-white border-b border-white/10">
      {/* Top Spatial Header */}
      <div className="max-w-6xl mx-auto px-4 pt-5 pb-3 flex flex-wrap items-center justify-between gap-3">
        <div>
          <span className="text-[11px] uppercase tracking-[0.25em] text-amber-400 font-semibold">
            {settings.city}
          </span>
          <h1 className="text-xl sm:text-2xl font-bold tracking-wider">{settings.shop_name}</h1>
        </div>
        <div className="flex items-center gap-2 bg-[#11141A] border border-white/10 px-3 py-1.5 rounded-full text-xs">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-zinc-300">{settings.bays_available} Bays Live Today</span>
        </div>
      </div>

      {/* Main 3D Viewport + Hotspots */}
      <div className="max-w-6xl mx-auto px-4 py-4">
        <div className="relative h-[340px] sm:h-[430px] rounded-2xl bg-[#11141A] border border-white/10 overflow-hidden shadow-2xl">
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />

          {/* Interactive Diagnostic Hotspots */}
          {HOTSPOTS.map((spot) => {
            const selected = activeZone === spot.id;
            return (
              <button
                key={spot.id}
                onClick={() => onSelectZone(spot.id)}
                style={{ top: spot.top, left: spot.left }}
                className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border transition ${
                  selected
                    ? 'bg-amber-500 text-black border-amber-300 scale-105'
                    : 'bg-[#090B0E]/90 text-white border-amber-400/50 hover:border-amber-400'
                }`}
              >
                <span className="w-2 h-2 rounded-full bg-amber-400" />
                <span className="hidden sm:inline">{spot.label}</span>
              </button>
            );
          })}

          {/* Active Hotspot Telemetry Pill */}
          <div className="absolute top-3 left-3 bg-[#090B0E]/90 border border-white/10 rounded-xl px-3 py-2 text-xs">
            <p className="text-zinc-400">Drag 3D Chassis • Tap Pins to Filter Services</p>
            {activeZone && (
              <p className="text-amber-400 font-semibold mt-0.5">
                {HOTSPOTS.find((h) => h.id === activeZone)?.label} — {HOTSPOTS.find((h) => h.id === activeZone)?.stat}
              </p>
            )}
          </div>

          {/* Mode Toggle Pills */}
          <div className="absolute top-3 right-3 flex gap-1.5 bg-[#090B0E]/90 p-1 rounded-xl border border-white/10">
            {[
              { id: 'xray', label: 'X-Ray', icon: Cpu },
              { id: 'aero', label: 'Aero', icon: Wind },
              { id: 'paint', label: 'PPF', icon: Shield },
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setViewMode(id as 'xray' | 'aero' | 'paint')}
                className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium transition ${
                  viewMode === id ? 'bg-amber-500 text-black' : 'text-zinc-300 hover:text-white'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Floating Telemetry & Acoustic RPM Dock */}
        <div className="mt-4 bg-[#11141A] border border-white/10 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="flex items-center gap-1.5 text-amber-400 font-semibold">
                <Activity className="w-4 h-4" /> LIVE DYNO ACOUSTIC THROTTLE
              </span>
              <span className="font-mono text-zinc-200">{rpm.toLocaleString()} RPM</span>
            </div>
            <input
              type="range"
              min={900}
              max={8500}
              step={100}
              value={rpm}
              onChange={(e) => setRpm(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer"
            />
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={toggleAudio}
              className={`flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold border transition ${
                audioOn ? 'bg-amber-500/20 border-amber-400 text-amber-300' : 'bg-[#090B0E] border-white/15 text-zinc-300'
              }`}
            >
              {audioOn ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{audioOn ? 'Engine Audio ON' : 'Test Exhaust'}</span>
            </button>

            <button
              onClick={openWhatsApp}
              className="flex-1 sm:flex-initial bg-amber-500 hover:bg-amber-400 text-black font-bold text-xs px-4 py-2.5 rounded-xl transition"
            >
              Instant WhatsApp Bay Quote
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
