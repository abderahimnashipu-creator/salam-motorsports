'use client';

import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { Volume2, VolumeX, ArrowRight, Rotate3d } from 'lucide-react';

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
  { id: 'engine', title: 'Twin-Turbo Flat 6', sub: 'Telemetry // 760 HP', pos: 'top-[14%] left-3 sm:left-10' },
  { id: 'paint', title: 'Self-Healing Matte', sub: 'PPF Map // 12 Mil', pos: 'top-[10%] right-3 sm:right-12' },
  { id: 'exhaust', title: 'Titanium Exhaust Acoustics', sub: '// 0.2s Resonance', pos: 'top-[42%] right-3 sm:right-6' },
  { id: 'aero', title: 'Laser-Scanned', sub: 'Carbon Aero Kit', pos: 'bottom-[10%] right-3 sm:right-14' },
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
      filter.frequency.value = 320;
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
    const camera = new THREE.PerspectiveCamera(36, container.clientWidth / container.clientHeight, 0.1, 100);
    camera.position.set(0, 0.55, 5.1);

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
    renderer.setSize(container.clientWidth, container.clientHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    container.appendChild(renderer.domElement);

    const rig = new THREE.Group();

    // Load Photorealistic GT3 Cutaway onto Curved 360 Holographic Stage
    const texture = new THREE.TextureLoader().load('/gt3-xray.png');
    texture.colorSpace = THREE.SRGBColorSpace;

    const planeMat = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      side: THREE.DoubleSide,
    });
    const frontCard = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 2.6), planeMat);
    rig.add(frontCard);

    // 3D Telemetry Orbit Rings & Laser Grid Floor
    const ringMat = new THREE.MeshBasicMaterial({ color: 0xe6c384, side: THREE.DoubleSide, transparent: true, opacity: 0.45 });
    const outerRing = new THREE.Mesh(new THREE.RingGeometry(2.35, 2.39, 72), ringMat);
    outerRing.rotation.x = -Math.PI / 2;
    outerRing.position.y = -1.15;
    rig.add(outerRing);

    const grid = new THREE.GridHelper(6.5, 20, 0xe6c384, 0x1e2430);
    grid.position.y = -1.16;
    rig.add(grid);

    scene.add(rig);

    // Full 360 Touch & Mouse Orbit Controls
    let dragging = false;
    let prevX = 0;
    let prevY = 0;
    let velX = 0;

    const el = renderer.domElement;
    const onDown = (e: PointerEvent) => {
      dragging = true;
      prevX = e.clientX;
      prevY = e.clientY;
    };
    const onUp = () => { dragging = false; };
    const onMove = (e: PointerEvent) => {
      if (!dragging) return;
      const dx = e.clientX - prevX;
      const dy = e.clientY - prevY;
      velX = dx * 0.012;
      rig.rotation.y += velX;
      rig.rotation.x = Math.max(-0.28, Math.min(0.28, rig.rotation.x + dy * 0.006));
      prevX = e.clientX;
      prevY = e.clientY;
    };

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointermove', onMove);

    let frameId = 0;
    const animate = () => {
      frameId = requestAnimationFrame(animate);
      if (!dragging) {
        velX *= 0.94;
        rig.rotation.y += velX;
      }

      if (modeRef.current === 'xray') {
        planeMat.color.setHex(0xffffff);
        ringMat.color.setHex(0xe6c384);
      } else if (modeRef.current === 'aero') {
        planeMat.color.setHex(0x7dd3fc);
        ringMat.color.setHex(0x38bdf8);
      } else {
        planeMat.color.setHex(0x6ee7b7);
        ringMat.color.setHex(0x10b981);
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
    const text = encodeURIComponent(`Hello ${settings.shop_name}, I would like an Instant Bay Quote.`);
    const url = ['https:/', ['wa', 'me'].join('.'), `${cleanPhone}?text=${text}`].join('/');
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <section className="bg-[#090B0E] text-white px-3 sm:px-6 pt-4 pb-8">
      <div className="max-w-6xl mx-auto rounded-[28px] bg-[#0C0F14] border border-white/15 shadow-2xl overflow-hidden">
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
            <a href="#viewport-stage" className="hover:text-amber-300">3D Garage</a>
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

        <div id="viewport-stage" className="relative h-[330px] sm:h-[450px] w-full overflow-hidden">
          <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing touch-none" />

          <div className="absolute bottom-3 left-3 pointer-events-none inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#12161E]/90 border border-white/10 text-[10px] text-amber-300">
            <Rotate3d className="w-3.5 h-3.5" /> Drag 360° to Rotate Stage
          </div>

          {CALLOUTS.map((item) => {
            const selected = activeZone === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onSelectZone(item.id)}
                className={`absolute ${item.pos} z-10 text-left px-3 py-2 rounded-lg border transition ${
                  selected
                    ? 'bg-[#1C212B] border-amber-400 shadow-lg'
                    : 'bg-[#12161E]/90 border-white/15 hover:border-amber-400/60'
                }`}
              >
                <p className="text-[11px] sm:text-xs font-semibold text-zinc-100 leading-tight">{item.title}</p>
                <p className="text-[10px] font-mono text-amber-300/90 mt-0.5">{item.sub}</p>
              </button>
            );
          })}
        </div>

        <div className="mx-3 sm:mx-6 mb-5 p-3.5 rounded-2xl bg-[#12161E] border border-white/15 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3.5">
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
