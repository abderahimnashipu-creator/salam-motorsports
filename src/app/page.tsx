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

export default function HomePage() {
  const [settings, setSettings] = useState(DEFAULT_SETTINGS);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [activeZone, setActiveZone] = useState<string | null>(null);

  const studioUrl = ['https:/', ['salamdigitalstudio', 'com'].join('.')].join('/');

  useEffect(() => {
    async function fetchData() {
      const [{ data: s }, { data: srv }] = await Promise.all([
        supabase.from('shop_settings').select('*').eq('id', 1).single(),
        supabase.from('services').select('*').eq('active', true).order('category'),
      ]);
      if (s) setSettings(s);
      if (srv) setServices(srv);
    }
    fetchData();
  }, []);

  return (
    <main className="min-h-screen bg-[#090B0E] text-white">
      <SpatialHero
        settings={settings}
        activeZone={activeZone}
        onSelectZone={(zone) => setActiveZone((prev) => (prev === zone ? null : zone))}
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
