'use client';

import { useEffect, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { DEMO_CONFIG } from '@/config/demo';

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Role = 'client' | 'manager' | 'admin';

interface DemoRecord {
  id: string;
  title_en: string;
  title_ar: string;
  subtitle_en: string;
  subtitle_ar: string;
  status: string;
  amount: number;
}

interface WebhookLog {
  id: string;
  provider: string;
  event_type: string;
  idempotency_key: string;
  status: string;
}

export default function UpworkDemoPortal() {
  const [lang, setLang] = useState<'en' | 'ar'>(DEMO_CONFIG.defaultLang);
  const [role, setRole] = useState<Role>('admin');
  const [tab, setTab] = useState<'records' | 'webhooks'>('records');
  const [records, setRecords] = useState<DemoRecord[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookLog[]>([]);
  const [titleInput, setTitleInput] = useState('');
  const [amountInput, setAmountInput] = useState('250');
  const [loading, setLoading] = useState(true);

  const isAr = lang === 'ar';

  useEffect(() => {
    fetchData();
  }, []);

  async function fetchData() {
    setLoading(true);
    const [{ data: recData }, { data: hookData }] = await Promise.all([
      supabase.from('demo_records').select('*').order('created_at', { ascending: false }),
      supabase.from('demo_webhooks').select('*').order('created_at', { ascending: false }),
    ]);
    if (recData) setRecords(recData);
    if (hookData) setWebhooks(hookData);
    setLoading(false);
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!titleInput.trim()) return;

    const { error } = await supabase.from('demo_records').insert({
      preset_key: DEMO_CONFIG.preset,
      title_en: titleInput,
      title_ar: titleInput,
      subtitle_en: `Submitted via ${role.toUpperCase()} portal`,
      subtitle_ar: `تم الإرسال عبر بوابة ${role === 'admin' ? 'المشرف' : 'العميل'}`,
      status: 'pending',
      amount: Number(amountInput) || 0,
    });

    if (!error) {
      setTitleInput('');
      fetchData();
    }
  }

  async function updateStatus(id: string, nextStatus: string) {
    await supabase.from('demo_records').update({ status: nextStatus }).eq('id', id);
    fetchData();
  }

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-950 text-slate-100 font-sans">
      <div className="bg-slate-900 border-b border-slate-800 px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 font-semibold">
            {isAr ? 'معاينة حية' : 'LIVE STAGING PREVIEW'}
          </span>
          <span className="text-slate-400 hidden sm:inline">
            {isAr ? 'بدّل الدور أو اللغة لاختبار الصلاحيات فوراً' : 'Switch role or RTL/LTR layout to test RLS workflows'}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
            {(['client', 'manager', 'admin'] as Role[]).map((r) => (
              <button
                key={r}
                onClick={() => setRole(r)}
                className={`px-2.5 py-1 rounded-md capitalize transition ${
                  role === r ? 'bg-emerald-600 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                {r}
              </button>
            ))}
          </div>

          <button
            onClick={() => setLang(isAr ? 'en' : 'ar')}
            className="px-3 py-1 rounded-lg bg-slate-800 border border-slate-700 hover:border-emerald-500 font-semibold text-emerald-400"
          >
            {isAr ? 'English (LTR)' : 'العربية (RTL)'}
          </button>
        </div>
      </div>

      <header className="max-w-5xl mx-auto px-4 pt-8 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            {isAr ? DEMO_CONFIG.brandNameAr : DEMO_CONFIG.brandName}
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            {isAr ? DEMO_CONFIG.taglineAr : DEMO_CONFIG.taglineEn}
          </p>
        </div>

        {DEMO_CONFIG.showWebhooksTab && (
          <div className="flex gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start">
            <button
              onClick={() => setTab('records')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                tab === 'records' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              {isAr ? 'العمليات والسجلات' : 'Operations & Queue'}
            </button>
            <button
              onClick={() => setTab('webhooks')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                tab === 'webhooks' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              {isAr ? 'سجل المدفوعات (Webhooks)' : 'Payments & Webhooks'}
            </button>
          </div>
        )}
      </header>

      <main className="max-w-5xl mx-auto px-4 pb-16">
        {tab === 'records' ? (
          <div className="space-y-6">
            <form
              onSubmit={handleCreate}
              className="bg-slate-900/90 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder={isAr ? `أدخل عنوان ${DEMO_CONFIG.itemLabelAr}...` : `Enter ${DEMO_CONFIG.itemLabelEn} title...`}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
              />
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder="Amount ($)"
                className="w-full sm:w-32 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                style={{ backgroundColor: DEMO_CONFIG.accentHex }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-90 transition"
              >
                {isAr ? DEMO_CONFIG.actionLabelAr : DEMO_CONFIG.actionLabelEn}
              </button>
            </form>

            <div className="bg-slate-900/60 border border-slate-800 rounded-2xl divide-y divide-slate-800">
              {loading ? (
                <div className="p-8 text-center text-slate-400 text-sm">
                  {isAr ? 'جاري تحميل البيانات من Supabase...' : 'Loading live Supabase records...'}
                </div>
              ) : (
                records.map((item) => (
                  <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-base">{isAr ? item.title_ar : item.title_en}</div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        {isAr ? item.subtitle_ar : item.subtitle_en} • <span className="text-emerald-400 font-medium">${item.amount}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 text-slate-200 uppercase">
                        {item.status}
                      </span>

                      {role !== 'client' && (
                        <>
                          <button
                            onClick={() => updateStatus(item.id, 'approved')}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-emerald-600/20 text-emerald-400 hover:bg-emerald-600/30"
                          >
                            {isAr ? 'اعتماد' : 'Approve'}
                          </button>
                          <button
                            onClick={() => updateStatus(item.id, 'completed')}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-sky-600/20 text-sky-400 hover:bg-sky-600/30"
                          >
                            {isAr ? 'إكمال' : 'Complete'}
                          </button>
                        </>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="bg-slate-900/60 border border-slate-800 rounded-2xl divide-y divide-slate-800">
            {webhooks.map((hook) => (
              <div key={hook.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <span className="font-semibold text-emerald-400">{hook.provider}</span> — {hook.event_type}
                  <div className="text-xs text-slate-500 font-mono mt-0.5">Key: {hook.idempotency_key}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-500/20 text-emerald-400">
                  {hook.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
