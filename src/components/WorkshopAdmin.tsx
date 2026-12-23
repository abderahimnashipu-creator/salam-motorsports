'use client';

import React, { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { LogOut, Save, Plus, Trash2, CheckCircle } from 'lucide-react';

export default function WorkshopAdmin() {
  const [session, setSession] = useState<unknown>(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');

  const [settings, setSettings] = useState({
    shop_name: 'SALAM MOTORSPORTS',
    city: 'London · New York · Dubai',
    currency: '£',
    whatsapp_number: '237675557752',
    bays_available: 3,
    stripe_deposit_url: '',
  });
  const [services, setServices] = useState<any[]>([]);
  const [bookings, setBookings] = useState<any[]>([]);
  const [savedToast, setSavedToast] = useState(false);

  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState('Diagnostics');
  const [newSymptom, setNewSymptom] = useState('');
  const [newZone, setNewZone] = useState('engine');
  const [newPrice, setNewPrice] = useState('250');

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      if (data.session) loadAll();
    });
  }, []);

  const loadAll = async () => {
    const [{ data: s }, { data: srv }, { data: bkg }] = await Promise.all([
      supabase.from('shop_settings').select('*').eq('id', 1).single(),
      supabase.from('services').select('*').order('category'),
      supabase.from('bookings').select('*').order('created_at', { ascending: false }),
    ]);
    if (s) setSettings(s);
    if (srv) setServices(srv);
    if (bkg) setBookings(bkg);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return setAuthError(error.message);
    setSession(data.session);
    loadAll();
  };

  const saveSettings = async () => {
    await supabase.from('shop_settings').update({
      shop_name: settings.shop_name,
      city: settings.city,
      currency: settings.currency,
      whatsapp_number: settings.whatsapp_number,
      bays_available: Number(settings.bays_available),
      stripe_deposit_url: settings.stripe_deposit_url,
    }).eq('id', 1);
    setSavedToast(true);
    setTimeout(() => setSavedToast(false), 2500);
  };

  const addService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;
    await supabase.from('services').insert({
      category: newCategory,
      title: newTitle.trim(),
      symptom_tag: newSymptom.trim() || 'Full Inspection',
      hotspot_zone: newZone,
      price_from: Number(newPrice) || 150,
      duration_hrs: 2,
    });
    setNewTitle('');
    setNewSymptom('');
    loadAll();
  };

  const updateBookingStatus = async (id: string, status: string) => {
    await supabase.from('bookings').update({ status }).eq('id', id);
    loadAll();
  };

  if (!session) {
    return (
      <div className="min-h-screen bg-[#090B0E] text-white flex items-center justify-center px-4">
        <form onSubmit={handleLogin} className="w-full max-w-sm bg-[#11141A] border border-white/10 rounded-2xl p-6 space-y-4">
          <h1 className="text-lg font-bold text-amber-400">Workshop Command Login</h1>
          <input
            type="email"
            placeholder="Admin Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full bg-[#090B0E] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full bg-[#090B0E] border border-white/15 rounded-xl px-3.5 py-2.5 text-sm"
          />
          {authError && <p className="text-xs text-rose-400">{authError}</p>}
          <button type="submit" className="w-full bg-amber-500 text-black font-bold py-2.5 rounded-xl text-sm">
            Sign In to Dashboard
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090B0E] text-white px-4 py-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <h1 className="text-xl font-bold text-amber-400">Workshop Mobile Admin</h1>
          <button
            onClick={async () => { await supabase.auth.signOut(); setSession(null); }}
            className="flex items-center gap-1.5 text-xs bg-[#11141A] border border-white/15 px-3 py-2 rounded-xl"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>

        {/* Shop Branding & Demo Rebrand Config */}
        <div className="bg-[#11141A] border border-white/10 rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Shop Identity & Live Bays</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
            <input value={settings.shop_name} onChange={(e) => setSettings({ ...settings, shop_name: e.target.value })} placeholder="Shop Name" className="bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
            <input value={settings.city} onChange={(e) => setSettings({ ...settings, city: e.target.value })} placeholder="City / Hubs" className="bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
            <input value={settings.currency} onChange={(e) => setSettings({ ...settings, currency: e.target.value })} placeholder="Currency (£, $, AED)" className="bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
            <input value={settings.whatsapp_number} onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })} placeholder="WhatsApp Digits" className="bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
            <input type="number" value={settings.bays_available} onChange={(e) => setSettings({ ...settings, bays_available: Number(e.target.value) })} placeholder="Available Bays" className="bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
            <input value={settings.stripe_deposit_url || ''} onChange={(e) => setSettings({ ...settings, stripe_deposit_url: e.target.value })} placeholder="Optional Stripe Deposit URL" className="bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
          </div>
          <button onClick={saveSettings} className="inline-flex items-center gap-1.5 bg-amber-500 text-black font-bold text-xs px-4 py-2.5 rounded-xl">
            <Save className="w-3.5 h-3.5" /> {savedToast ? 'Saved ✓' : 'Save Shop Settings'}
          </button>
        </div>

        {/* Incoming Bay Bookings */}
        <div className="bg-[#11141A] border border-white/10 rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Bay Reservations ({bookings.length})</h2>
          {bookings.length === 0 && <p className="text-xs text-zinc-500">No bookings yet.</p>}
          {bookings.map((b) => (
            <div key={b.id} className="bg-[#090B0E] border border-white/10 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div>
                <p className="font-bold text-sm text-white">{b.vehicle_info} — {b.customer_name}</p>
                <p className="text-zinc-400">{b.customer_phone} • {b.preferred_date} ({b.preferred_slot}) • <span className="text-amber-400 font-semibold">{settings.currency}{b.estimated_total}</span></p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded bg-white/10 uppercase text-[10px]">{b.status}</span>
                {b.status !== 'confirmed' && (
                  <button onClick={() => updateBookingStatus(b.id, 'confirmed')} className="bg-emerald-500 text-black font-bold px-2.5 py-1 rounded-lg flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Confirm
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Manage Diagnostic & Service Protocols */}
        <div className="bg-[#11141A] border border-white/10 rounded-2xl p-4 space-y-3">
          <h2 className="text-sm font-bold uppercase tracking-wider text-zinc-300">Services & Prices</h2>
          <form onSubmit={addService} className="grid grid-cols-1 sm:grid-cols-5 gap-2 text-xs">
            <input value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder="Service Title" className="sm:col-span-2 bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
            <input value={newSymptom} onChange={(e) => setNewSymptom(e.target.value)} placeholder="Symptom Tag" className="bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
            <select value={newZone} onChange={(e) => setNewZone(e.target.value)} className="bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2">
              <option value="engine">Pin: Engine</option>
              <option value="aero">Pin: Aero/Brake</option>
              <option value="paint">Pin: PPF/Paint</option>
              <option value="exhaust">Pin: Exhaust/Tune</option>
            </select>
            <div className="flex gap-1.5">
              <input type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} placeholder="Price" className="w-full bg-[#090B0E] border border-white/15 rounded-xl px-3 py-2" />
              <button type="submit" className="bg-amber-500 text-black font-bold px-3 rounded-xl"><Plus className="w-4 h-4" /></button>
            </div>
          </form>

          <div className="space-y-2 pt-2">
            {services.map((srv) => (
              <div key={srv.id} className="flex items-center justify-between bg-[#090B0E] border border-white/10 rounded-xl px-3 py-2 text-xs">
                <span><strong>{srv.title}</strong> ({srv.hotspot_zone}) — {settings.currency}{srv.price_from}</span>
                <button onClick={async () => { await supabase.from('services').delete().eq('id', srv.id); loadAll(); }} className="text-rose-400 p-1">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
