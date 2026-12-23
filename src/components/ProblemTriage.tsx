'use client';

import React, { useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { CheckCircle2, Clock, Wrench, Calendar, Send, CreditCard } from 'lucide-react';
import type { ShopSettings } from './SpatialHero';

export interface ServiceItem {
  id: string;
  category: string;
  title: string;
  symptom_tag: string;
  hotspot_zone: string;
  price_from: number;
  duration_hrs: number;
}

interface ProblemTriageProps {
  settings: ShopSettings & { stripe_deposit_url?: string };
  services: ServiceItem[];
  activeZone: string | null;
  onClearZone: () => void;
}

const TIME_SLOTS = ['08:30 AM', '11:00 AM', '02:00 PM', '04:30 PM'];

export default function ProblemTriage({ settings, services, activeZone, onClearZone }: ProblemTriageProps) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [vehicleInfo, setVehicleInfo] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [preferredDate, setPreferredDate] = useState('');
  const [preferredSlot, setPreferredSlot] = useState(TIME_SLOTS[0]);
  const [submitting, setSubmitting] = useState(false);
  const [booked, setBooked] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const filteredServices = useMemo(() => {
    if (!activeZone) return services;
    return services.filter((s) => s.hotspot_zone === activeZone);
  }, [services, activeZone]);

  const toggleService = (id: string) => {
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const selectedList = useMemo(
    () => services.filter((s) => selectedIds.includes(s.id)),
    [services, selectedIds]
  );

  const totalEstimate = useMemo(
    () => selectedList.reduce((sum, s) => sum + Number(s.price_from), 0),
    [selectedList]
  );

  const totalHours = useMemo(
    () => selectedList.reduce((sum, s) => sum + Number(s.duration_hrs), 0),
    [selectedList]
  );

  const buildWhatsAppUrl = () => {
    const cleanPhone = settings.whatsapp_number.replace(/\D/g, '');
    const serviceNames = selectedList.map((s) => `• ${s.title} (${settings.currency}${s.price_from})`).join('\n');
    const msg = [
      `*${settings.shop_name} — Bay Reservation Request*`,
      `Vehicle: ${vehicleInfo || 'Not specified'}`,
      `Client: ${customerName || 'Guest'} (${customerPhone || 'No phone'})`,
      `Date/Slot: ${preferredDate || 'Flexible'} at ${preferredSlot}`,
      `Selected Protocols:\n${serviceNames || '• General Diagnostic Inspection'}`,
      `Estimated Total: ${settings.currency}${totalEstimate.toLocaleString()} (~${totalHours} hrs)`,
    ].join('\n');
    return ['https:/', ['wa', 'me'].join('.'), `${cleanPhone}?text=${encodeURIComponent(msg)}`].join('/');
  };

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!vehicleInfo.trim() || !customerName.trim() || !customerPhone.trim() || !preferredDate) {
      setErrorMsg('Please enter your vehicle, name, phone, and preferred date.');
      return;
    }

    setSubmitting(true);
    const { error } = await supabase.from('bookings').insert({
      customer_name: customerName.trim(),
      customer_phone: customerPhone.trim(),
      vehicle_info: vehicleInfo.trim(),
      selected_services: selectedList.map((s) => ({ id: s.id, title: s.title, price: s.price_from })),
      estimated_total: totalEstimate,
      preferred_date: preferredDate,
      preferred_slot: preferredSlot,
      status: 'pending',
    });
    setSubmitting(false);

    if (error) {
      setErrorMsg('Could not lock bay right now. Please tap Send via WhatsApp below.');
      return;
    }
    setBooked(true);
  };
    return (
    <section id="booking-triage" className="bg-[#090B0E] text-white py-12 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
          <div>
            <span className="text-xs uppercase tracking-[0.22em] text-amber-400 font-semibold">
              PRECISION DIAGNOSTIC TRIAGE
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold mt-1">Select Your Vehicle Symptoms & Protocols</h2>
          </div>
          {activeZone && (
            <button
              onClick={onClearZone}
              className="text-xs bg-[#11141A] border border-amber-400/50 text-amber-300 px-3 py-1.5 rounded-full"
            >
              Filtered by 3D Pin: {activeZone.toUpperCase()} ✕ Show All
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left: Selectable Symptom & Protocol Cards */}
          <div className="lg:col-span-7 space-y-3">
            {filteredServices.map((srv) => {
              const active = selectedIds.includes(srv.id);
              return (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => toggleService(srv.id)}
                  className={`w-full text-left p-4 rounded-2xl border transition flex items-start justify-between gap-4 ${
                    active
                      ? 'bg-[#161B24] border-amber-400 shadow-lg'
                      : 'bg-[#11141A] border-white/10 hover:border-white/25'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] uppercase tracking-wider px-2 py-0.5 rounded bg-amber-500/15 text-amber-400 font-semibold">
                        {srv.category}
                      </span>
                      <span className="text-xs text-zinc-400 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {srv.duration_hrs} hrs
                      </span>
                    </div>
                    <h3 className="text-base font-bold mt-1.5">{srv.title}</h3>
                    <p className="text-xs text-zinc-400 mt-0.5 flex items-center gap-1.5">
                      <Wrench className="w-3.5 h-3.5 text-amber-400" /> {srv.symptom_tag}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-base font-bold text-amber-400">
                      {settings.currency}
                      {Number(srv.price_from).toLocaleString()}
                    </p>
                    <span
                      className={`inline-block mt-2 text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                        active ? 'bg-amber-500 text-black' : 'bg-white/10 text-zinc-300'
                      }`}
                    >
                      {active ? 'Selected ✓' : '+ Add'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>

          {/* Right: Live Quote & Bay Reservation Card */}
          <div className="lg:col-span-5">
            <form onSubmit={handleBooking} className="bg-[#11141A] border border-white/10 rounded-2xl p-5 space-y-4">
              <div className="flex items-center justify-between border-b border-white/10 pb-3">
                <div>
                  <p className="text-xs text-zinc-400">Estimated Bay Total</p>
                  <p className="text-2xl font-bold text-amber-400">
                    {settings.currency}
                    {totalEstimate.toLocaleString()}
                  </p>
                </div>
                <div className="text-right text-xs text-zinc-400">
                  <p>{selectedList.length} Protocol(s)</p>
                  <p className="text-zinc-200 font-medium">~{totalHours} hrs bay time</p>
                </div>
              </div>

              <div className="space-y-3 text-sm">
                <input
                  type="text"
                  placeholder="Vehicle Year, Make & Model (e.g. 2023 Porsche GT3)"
                  value={vehicleInfo}
                  onChange={(e) => setVehicleInfo(e.target.value)}
                  className="w-full bg-[#090B0E] border border-white/15 rounded-xl px-3.5 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <input
                    type="text"
                    placeholder="Your Full Name"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-[#090B0E] border border-white/15 rounded-xl px-3.5 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                  />
                  <input
                    type="tel"
                    placeholder="WhatsApp / Mobile Number"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    className="w-full bg-[#090B0E] border border-white/15 rounded-xl px-3.5 py-2.5 text-white placeholder:text-zinc-500 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-400 flex items-center gap-1.5 mb-1.5">
                    <Calendar className="w-3.5 h-3.5 text-amber-400" /> Preferred Bay Date & Arrival Window
                  </label>
                  <input
                    type="date"
                    value={preferredDate}
                    onChange={(e) => setPreferredDate(e.target.value)}
                    className="w-full bg-[#090B0E] border border-white/15 rounded-xl px-3.5 py-2.5 text-white focus:outline-none focus:border-amber-400 mb-2"
                  />
                  <div className="grid grid-cols-2 gap-2">
                    {TIME_SLOTS.map((slot) => (
                      <button
                        key={slot}
                        type="button"
                        onClick={() => setPreferredSlot(slot)}
                        className={`py-2 rounded-xl text-xs font-semibold border transition ${
                          preferredSlot === slot
                            ? 'bg-amber-500 text-black border-amber-400'
                            : 'bg-[#090B0E] text-zinc-300 border-white/10'
                        }`}
                      >
                        {slot}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {errorMsg && <p className="text-xs text-rose-400">{errorMsg}</p>}

              {booked ? (
                <div className="bg-emerald-500/15 border border-emerald-400/40 rounded-xl p-3.5 text-xs text-emerald-200 space-y-2">
                  <p className="font-bold flex items-center gap-1.5 text-sm text-emerald-300">
                    <CheckCircle2 className="w-4 h-4" /> Bay Slot Reserved in System!
                  </p>
                  <p>Tap below to send your ticket directly to our Lead Engineer on WhatsApp.</p>
                  <a
                    href={buildWhatsAppUrl()}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center gap-2 w-full bg-emerald-500 text-black font-bold py-2.5 rounded-xl mt-1"
                  >
                    <Send className="w-4 h-4" /> Dispatch Ticket on WhatsApp
                  </a>
                </div>
              ) : (
                <div className="space-y-2.5 pt-1">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full bg-amber-500 hover:bg-amber-400 text-black font-bold text-sm py-3 rounded-xl transition disabled:opacity-50"
                  >
                    {submitting ? 'Locking Service Bay...' : 'Lock Service Bay Reservation'}
                  </button>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <a
                      href={buildWhatsAppUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-1.5 bg-[#090B0E] hover:bg-white/5 border border-white/15 text-xs font-semibold py-2.5 rounded-xl"
                    >
                      <Send className="w-3.5 h-3.5 text-amber-400" /> WhatsApp Quote
                    </a>
                    {settings.stripe_deposit_url && (
                      <a
                        href={settings.stripe_deposit_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center justify-center gap-1.5 bg-[#090B0E] hover:bg-white/5 border border-amber-400/40 text-amber-300 text-xs font-semibold py-2.5 rounded-xl"
                      >
                        <CreditCard className="w-3.5 h-3.5" /> Pay Bay Deposit
                      </a>
                    )}
                  </div>
                </div>
              )}
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
