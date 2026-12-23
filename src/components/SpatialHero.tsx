'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, ArrowRight } from 'lucide-react';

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

const CALLOUTS = [
  { id: 'engine', title: 'Twin-Turbo Flat 6', sub: 'Telemetry // 760 HP', pos: 'top-[22%] left-3 sm:left-8' },
  { id: 'paint', title: 'Self-Healing Matte', sub: 'PPF Map // 12 Mil', pos: 'top-[16%] right-3 sm:right-10' },
  { id: 'exhaust', title: 'Titanium Exhaust Acoustics', sub: '// 0.2s Resonance', pos: 'top-[44%] right-3 sm:right-6' },
  { id: 'aero', title: 'Laser-Scanned', sub: 'Carbon Aero Kit', pos: 'bottom-[14%] right-3 sm:right-12' },
];

export default function SpatialHero({ settings, activeZone, onSelectZone }: SpatialHeroProps) {
  const mountRef = useRef<HTMLDivElement>(null);
  const [viewMode, setViewMode] = useState<'xray' | 'aero' | 'paint'>('xray');
  const [rpm, setRpm] = useState<number>(3800);
  const [audioOn, setAudioOn] = useState<boolean>(false);

  const audioCtxRef = useRef<AudioContext | null>(null);
  const osc1Ref = useRef<OscillatorNode | null>(null);
  const osc2Ref = useRef<OscillatorNode | null>(null);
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
      filter.frequency.value = 300;
      gain.gain.value = 0.06;
      osc1.frequency.value = (rpm / 60) * 2.2;
      osc2.frequency.value = (rpm / 60) * 4.4;
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc1.start();
      osc2.start();
      audioCtxRef.current = ctx;
      osc1Ref.current = osc1;
      osc2Ref.current = osc2;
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
    const camera = new THREE.PerspectiveCamera(35, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(3.2, 1.35, 4.3);
    camera.lookAt(0, 0.25, 0);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const car = new THREE.Group();

    // Sculpted GT3 Fastback Silhouette
    const pts = [
      new THREE.Vector2(-2.15, 0.16), new THREE.Vector2(-2.22, 0.34),
      new THREE.Vector2(-1.85, 0.56), new THREE.Vector2(-1.15, 0.68),
      new THREE.Vector2(-0.45, 1.04), new THREE.Vector2(0.35, 1.06),
      new THREE.Vector2(1.35, 0.74), new THREE.Vector2(1.98, 0.64),
      new THREE.Vector2(2.12, 0.32), new THREE.Vector2(1.85, 0.16),
    ];
    const bodyShape = new THREE.Shape(pts);
    const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
      depth: 1.44, bevelEnabled: true, bevelThickness: 0.22, bevelSize: 0.16, bevelSegments: 6,
    });
    bodyGeo.center();

    const shellMat = new THREE.MeshPhysicalMaterial({
      color: 0x181c24, metalness: 0.9, roughness: 0.22, transparent: true, opacity: 0.42,
    });
    car.add(new THREE.Mesh(bodyGeo, shellMat));

    const wireMat = new THREE.LineBasicMaterial({ color: 0x94a3b8, transparent: true, opacity: 0.45 });
    car.add(new THREE.LineSegments(new THREE.WireframeGeometry(bodyGeo), wireMat));

    // Rear GT3 Swan-Neck Wing
    const wing = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.04, 1.56),
      new THREE.MeshStandardMaterial({ color: 0x27272a, metalness: 0.8, roughness: 0.3 })
    );
    wing.position.set(1.88, 0.72, 0);
    car.add(wing);

    // Internal X-Ray Flat-6 Engine & Exhaust Core
    const engineCore = new THREE.Mesh(
      new THREE.BoxGeometry(0.85, 0.36, 0.68),
      new THREE.MeshBasicMaterial({ color: 0xf59e0b, wireframe: true })
    );
    engineCore.position.set(1.05, 0.05, 0);
    car.add(engineCore);

    // Multi-Spoke Wheels + Amber Ceramic Calipers
    const tireGeo = new THREE.CylinderGeometry(0.39, 0.39, 0.28, 28);
    tireGeo.rotateX(Math.PI / 2);
    const rimGeo = new THREE.CylinderGeometry(0.27, 0.27, 0.3, 14);
    rimGeo.rotateX(Math.PI / 2);

    [[-1.32, -0.34, 0.82], [1.32, -0.34, 0.82], [-1.32, -0.34, -0.82], [1.32, -0.34, -0.82]].forEach(([x, y, z]) => {
      const tire = new THREE.Mesh(tireGeo, new THREE.MeshStandardMaterial({ color: 0x0f1115, roughness: 0.6 }));
      const rim = new THREE.Mesh(rimGeo, new THREE.MeshBasicMaterial({ color: 0xd4a359, wireframe: true }));
      tire.position.set(x, y, z);
      rim.position.set(x, y, z);
      car.add(tire, rim);
    });

    // Studio Floor Reflection Ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(2.3, 2.34, 64),
      new THREE.MeshBasicMaterial({ color: 0xd4a359, side: THREE.DoubleSide, transparent: true, opacity: 0.25 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.y = -0.73;
    scene.add(ring);

    car.rotation.y = -0.45;
    scene.add(car);
    scene.add(new THREE.AmbientLight(0xffffff, 1.4));
    const keyLight = new THREE.DirectionalLight(0xfbbf24, 3.2);
    keyLight.position.set(5, 7, 5);
    scene.add(keyLight);

    let drag = false;
    let prevX = 0;
    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => { drag = true; prevX = e.clientX; };
    const onUp = () => { drag = false; };
    const onMove = (e: PointerEvent) => {
      if (!drag) return;
      car.rotation.y += (e.clientX - prevX) * 0.008;
      prevX = e.clientX;
    };
    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointermove', onMove);

    let id = 0;
    const animate = () => {
      id = requestAnimationFrame(animate);
      if (!drag) car.rotation.y += 0.0022;
      if (modeRef.current === 'xray') {
        shellMat.opacity = 0.36;
        wireMat.color.setHex(0xd4a359);
      } else if (modeRef.current === 'aero') {
        shellMat.opacity = 0.72;
        wireMat.color.setHex(0x38bdf8);
      } else {
        shellMat.opacity = 0.94;
        wireMat.color.setHex(0x10b981);
      }
      renderer.render(scene, camera);
    };
    animate();

    return () => {
      cancelAnimationFrame(id);
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointermove', onMove);
      renderer.dispose();
      if (container.contains(el)) container.removeChild(el);
    };
  }, []);

  const openWhatsApp = () => {
    const cleanPhone = settings.whatsapp_number.replace(/\D/g, '');
    const text = encodeURIComponent(`Hello ${settings.shop_name}, I would like an Instant Bay Quote.`);
    const url = ['https:/', ['wa', 'me'].join('.'), `${cleanPhone}?text=${text}`].join('/');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="bg-[#090B0E] text-white px-3 sm:px-6 pt-4 pb-8">
      {/* Main Architectural Viewport Frame */}
      <div className="max-w-6xl mx-auto rounded-[28px] bg-[#0D1015] border border-white/15 shadow-2xl overflow-hidden">
        {/* Top Glass Navigation Bar */}
        <header className="px-4 sm:px-7 py-4 border-b border-white/10 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg border border-amber-400/60 flex items-center justify-center text-amber-400 font-bold text-xs">
              SM
            </div>
            <div className="leading-tight">
              <p className="text-xs sm:text-sm font-bold tracking-[0.18em]">{settings.shop_name}</p>
              <p className="text-[10px] tracking-[0.22em] text-zinc-400 uppercase">{settings.bays_available} BAYS LIVE</p>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-6 text-xs text-zinc-300">
            <a href="#viewport-3d" className="hover:text-amber-300">3D Garage</a>
            <a href="#booking-triage" className="hover:text-amber-300">Telemetry & Dyno</a>
            <a href="#booking-triage" className="hover:text-amber-300">PPF & Aero</a>
          </nav>

          <div className="flex items-center gap-3">
            <span className="hidden sm:inline text-[11px] tracking-[0.18em] text-zinc-400 uppercase">
              {settings.city}
            </span>
            <a
              href="#booking-triage"
              className="inline-flex items-center gap-1.5 bg-[#E6C384] hover:bg-amber-300 text-black font-semibold text-xs px-3.5 py-2 rounded-full transition"
            >
              <span>Reserve Bay</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </a>
          </div>
        </header>

        {/* Centered Editorial Headline Block */}
        <div className="text-center px-4 pt-8 pb-2 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#131720] border border-amber-400/30 text-[10px] tracking-[0.22em] text-amber-300 uppercase mb-4">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            WEBGL INTERACTIVE EXPERIENCE // {settings.city}
          </div>

          <h1
            style={{ fontFamily: 'var(--font-serif), Georgia, serif' }}
            className="text-3xl sm:text-5xl md:text-6xl font-semibold tracking-tight leading-[1.08] text-zinc-100"
          >
            Where Mechanical Mastery Meets Digital Precision
          </h1>

          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl mx-auto mt-3.5 leading-relaxed">
            Interactive 3D vehicle diagnostics, laser-scanned PPF aero protection, and bespoke powertrain calibration for collectors across London, New York, and Dubai.
          </p>
        </div>

        {/* Interactive 3D Stage + Technical Leader Cards */}
        <div id="viewport-3d" className="relative h-[340px] sm:h-[430px] w-full">
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />

          {CALLOUTS.map((item) => {
            const selected = activeZone === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectZone(item.id)}
                className={`absolute ${item.pos} z-10 text-left px-3 py-2 rounded-lg border transition ${
                  selected
                    ? 'bg-[#1C212B] border-amber-400 shadow-lg'
                    : 'bg-[#12161E]/95 border-white/15 hover:border-amber-400/60'
                }`}
              >
                <p className="text-[11px] sm:text-xs font-semibold text-zinc-100 leading-tight">{item.title}</p>
                <p className="text-[10px] font-mono text-amber-300/90 mt-0.5">{item.sub}</p>
              </button>
            );
          })}
        </div>

        {/* Unified Bottom Spatial Telemetry Dock */}
        <div className="mx-3 sm:mx-6 mb-5 p-3.5 rounded-2xl bg-[#12161E] border border-white/15 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
          {/* Layer Mode Buttons */}
          <div className="grid grid-cols-3 gap-1.5">
            {[
              { id: 'xray', label: 'X-Ray Wireframe' },
              { id: 'aero', label: 'Aero Flow' },
              { id: 'paint', label: 'Paint Thickness' },
            ].map((m) => (
              <button
                key={m.id}
                onClick={() => setViewMode(m.id as 'xray' | 'aero' | 'paint')}
                className={`px-3 py-2 rounded-xl text-[11px] sm:text-xs font-medium border transition ${
                  viewMode === m.id
                    ? 'bg-[#1E2430] border-amber-400 text-amber-300'
                    : 'bg-[#0B0E13] border-white/10 text-zinc-400 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          {/* Acoustic Throttle Slider */}
          <div className="flex-1 px-1">
            <div className="flex items-center justify-between text-[10px] tracking-wider uppercase text-zinc-400 mb-1">
              <span>Acoustic Throttle</span>
              <span className="font-mono text-amber-300">{rpm.toLocaleString()} / 8,500 RPM</span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                onClick={toggleAudio}
                className="p-1.5 rounded-lg bg-[#0B0E13] border border-white/15 text-amber-300"
                title="Toggle Exhaust Audio"
              >
                {audioOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
              </button>
              <input
                type="range"
                min={900}
                max={8500}
                step={100}
                value={rpm}
                onChange={(e) => setRpm(Number(e.target.value))}
                className="w-full accent-[#E6C384] cursor-pointer"
              />
            </div>
          </div>

          {/* Scan Status + Instant WhatsApp CTA */}
          <div className="flex items-center justify-between sm:justify-end gap-3">
            <div className="hidden xl:block text-[10px] font-mono text-zinc-400 leading-tight">
              <p>3D SCAN ACCURACY:</p>
              <p className="text-zinc-200">±0.05mm // WEBGL 120 FPS</p>
            </div>
            <button
              onClick={openWhatsApp}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[#E6C384] hover:bg-amber-300 text-black font-bold text-xs px-4 py-2.5 rounded-full transition"
            >
              <span>Instant WhatsApp Bay Quote</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
