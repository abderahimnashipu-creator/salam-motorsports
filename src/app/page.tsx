'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import SpatialHero, { type ShopSettings } from '@/components/SpatialHero';
import ProblemTriage, { type ServiceItem } from '@/components/ProblemTriage';

const DEFAULT_SETTINGS: ShopSettings & { stripe_deposit_url?: string } = {
  shop_name: 'SALAM MOTORSPORTS',
  city: 'London · New York · Dubai',
  currency: '£',
  whatsapp_number: '237675557752',
  bays_available: 3,
  stripe_deposit_url: '',
};

const FALLBACK_SERVICES: ServiceItem[] = [
  { id: '1', category: 'Diagnostics', title: 'Full OBD-II & Boroscope Telemetry', symptom_tag: 'Check Engine / Misfire / 760 HP Calibration', hotspot_zone: 'engine', price_from: 180, duration_hrs: 1.5 },
  { id: '2', category: 'Performance', title: 'Stage 1–2 ECU & Titanium Exhaust Tune', symptom_tag: 'Throttle Lag / Valved Acoustic Resonance', hotspot_zone: 'exhaust', price_from: 850, duration_hrs: 4.0 },
  { id: '3', category: 'Protection', title: '12-Mil Self-Healing Matte PPF Wrap', symptom_tag: 'Stone Chips / Full Paint Thickness Shield', hotspot_zone: 'paint', price_from: 1650, duration_hrs: 8.0 },
  { id: '4', category: 'Maintenance', title: 'Laser-Scanned Carbon Aero & Alignment', symptom_tag: 'Track Camber / Carbon-Ceramic Brake Setup', hotspot_zone: 'aero', price_from: 420, duration_hrs: 2.5 },
];

export default function HomePage() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>(FALLBACK_SERVICES);
  const [activeZone, setActiveZone] = useState<string | null>(null);

  const studioUrl = ['https:/', ['salamdigitalstudio', 'com'].join('.')].join('/');

  useEffect(() => {
    async function fetchData() {
      const [{ data: s }, { data: srv }] = await Promise.all([
        supabase.from('shop_settings').select('*').eq('id', 1).single(),
        supabase.from('services').select('*').eq('active', true).order('category'),
      ]);
      if (s) setSettings(s);
      if (srv && srv.length > 0) setServices(srv);
    }
    fetchData();
  }, []);

  const handleSelectZone = (zone: string) => {
    setActiveZone((prev) => (prev === zone ? null : zone));
    const el = document.getElementById('booking-triage');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <main className="min-h-screen bg-[#090B0E] text-white">
      <SpatialHero
        settings={settings}
        activeZone={activeZone}
        onSelectZone={handleSelectZone}
      />

      <ProblemTriage
        settings={settings}
        services={services}
        activeZone={activeZone}
        onClearZone={() => setActiveZone(null)}
      />

      <footer className="border-t border-white/10 py-6 px-4 text-center text-xs text-zinc-400">
        <p>
          © {new Date().getFullYear()} {settings.shop_name} • Engineered by{' '}
          <a href={studioUrl} target="_blank" rel="noopener noreferrer" className="text-amber-400 hover:underline">
            Salam Digital Studio
          </a>
        </p>
      </footer>
    </main>
  );
}
