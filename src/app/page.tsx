'use client';

import { useEffect, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import { DEMO_CONFIG, LangCode } from '@/config/demo';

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
  created_at?: string;
}

interface WebhookLog {
  id: string;
  provider: string;
  event_type: string;
  idempotency_key: string;
  status: string;
}

const UI_TEXT: Record<
  LangCode,
  {
    badge: string;
    slaBadge: string;
    hint: string;
    roles: Record<Role, string>;
    opsTab: string;
    hooksTab: string;
    amountPlaceholder: string;
    saving: string;
    loading: string;
    empty: string;
    approve: string;
    complete: string;
    tourStart: string;
    tourStop: string;
    tourNext: string;
    stepOf: string;
  }
> = {
  en: {
    badge: 'LIVE STAGING PREVIEW',
    slaBadge: 'RLS ENFORCED • TLS 1.3 • IDEMPOTENT LEDGER',
    hint: 'Switch language or role to test permissions',
    roles: { client: 'Client', manager: 'Manager', admin: 'Admin' },
    opsTab: 'Operations & Queue',
    hooksTab: 'Payments & Webhooks',
    amountPlaceholder: 'Amount ($)',
    saving: 'Saving...',
    loading: 'Loading live PostgreSQL records...',
    empty: 'No records yet — add your first entry above.',
    approve: 'Approve',
    complete: 'Complete',
    tourStart: '▶ Guided Voice Tour',
    tourStop: '⏹ Stop Tour',
    tourNext: 'Next →',
    stepOf: 'Step',
  },
  ar: {
    badge: 'معاينة حية',
    slaBadge: 'حماية RLS • تشفير TLS 1.3 • سجل عمليات موثوق',
    hint: 'بدّل اللغة أو الدور لاختبار الصلاحيات فوراً',
    roles: { client: 'عميل', manager: 'مدير', admin: 'مشرف' },
    opsTab: 'العمليات والسجلات',
    hooksTab: 'سجل المدفوعات (Webhooks)',
    amountPlaceholder: 'المبلغ ($)',
    saving: 'جاري الحفظ...',
    loading: 'جاري تحميل البيانات من قاعدة البيانات...',
    empty: 'لا توجد سجلات حالياً — أضف أول سجل أعلاه.',
    approve: 'اعتماد',
    complete: 'إكمال',
    tourStart: '▶ جولة صوتية تفاعلية',
    tourStop: '⏹ إيقاف الجولة',
    tourNext: 'التالي ←',
    stepOf: 'خطوة',
  },
  fr: {
    badge: 'APERÇU EN DIRECT',
    slaBadge: 'SÉCURITÉ RLS • TLS 1.3 • REGISTRE IDEMPOTENT',
    hint: 'Changez de langue ou de rôle pour tester les permissions',
    roles: { client: 'Client', manager: 'Gestionnaire', admin: 'Admin' },
    opsTab: 'Opérations & File',
    hooksTab: 'Paiements & Webhooks',
    amountPlaceholder: 'Montant ($)',
    saving: 'Enregistrement...',
    loading: 'Chargement des données PostgreSQL...',
    empty: 'Aucun dossier — ajoutez votre première entrée ci-dessus.',
    approve: 'Approuver',
    complete: 'Terminer',
    tourStart: '▶ Visite vocale guidée',
    tourStop: '⏹ Arrêter',
    tourNext: 'Suivant →',
    stepOf: 'Étape',
  },
  es: {
    badge: 'VISTA PREVIA EN VIVO',
    slaBadge: 'SEGURIDAD RLS • TLS 1.3 • REGISTRO IDEMPOTENTE',
    hint: 'Cambia idioma o rol para probar permisos',
    roles: { client: 'Cliente', manager: 'Gerente', admin: 'Admin' },
    opsTab: 'Operaciones y Cola',
    hooksTab: 'Pagos y Webhooks',
    amountPlaceholder: 'Monto ($)',
    saving: 'Guardando...',
    loading: 'Cargando registros de PostgreSQL...',
    empty: 'Sin registros aún — agrega tu primera entrada arriba.',
    approve: 'Aprobar',
    complete: 'Completar',
    tourStart: '▶ Tour de voz guiado',
    tourStop: '⏹ Detener',
    tourNext: 'Siguiente →',
    stepOf: 'Paso',
  },
};

const SPEECH_LOCALE: Record<LangCode, string> = {
  en: 'en-US',
  ar: 'ar-SA',
  fr: 'fr-FR',
  es: 'es-ES',
};

function pickNaturalVoice(voices: SpeechSynthesisVoice[], lang: LangCode): SpeechSynthesisVoice | null {
  const prefix = lang.toLowerCase();
  const matching = voices.filter((v) => v.lang.toLowerCase().startsWith(prefix));
  if (matching.length === 0) return null;

  const preferredKeywords = ['natural', 'online', 'neural', 'google', 'premium', 'enhanced', 'siri'];
  for (const kw of preferredKeywords) {
    const found = matching.find((v) => v.name.toLowerCase().includes(kw));
    if (found) return found;
  }
  return matching[0];
}

export default function UpworkDemoPortal() {
  const [lang, setLang] = useState<LangCode>(DEMO_CONFIG.defaultLang);
  const [role, setRole] = useState<Role>('admin');
  const [tab, setTab] = useState<'records' | 'webhooks'>('records');
  const [records, setRecords] = useState<DemoRecord[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookLog[]>([]);
  const [titleInput, setTitleInput] = useState('');
  const [amountInput, setAmountInput] = useState('250');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [tourActive, setTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const tourRunningRef = useRef(false);

  const isAr = lang === 'ar';
  const t = UI_TEXT[lang];
  const activeStep = tourActive ? DEMO_CONFIG.tourSteps[tourIndex] : null;

  useEffect(() => {
    fetchData();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.getVoices();
    }
    return () => stopTour();
  }, []);

  async function fetchData() {
    setLoading(true);
    const [{ data: recData, error: recErr }, { data: hookData }] = await Promise.all([
      supabase.from('demo_records').select('*').order('created_at', { ascending: false }),
      supabase.from('demo_webhooks').select('*').order('created_at', { ascending: false }),
    ]);

    if (recErr) setFeedback(`DB Notice: ${recErr.message}`);
    if (recData) setRecords(recData);
    if (hookData) setWebhooks(hookData);
    setLoading(false);
  }

  function stopTour() {
    tourRunningRef.current = false;
    setTourActive(false);
    setTourIndex(0);
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }

  function playTourStep(index: number, currentLang: LangCode) {
    const steps = DEMO_CONFIG.tourSteps;
    if (index >= steps.length) {
      stopTour();
      return;
    }

    tourRunningRef.current = true;
    setTourActive(true);
    setTourIndex(index);

    const step = steps[index];
    if (step.targetId === 'tour-tabs' && index === steps.length - 1 && DEMO_CONFIG.showWebhooksTab) {
      setTab('webhooks');
    } else if (step.targetId === 'tour-operations') {
      setTab('records');
    }

    const el = document.getElementById(step.targetId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }

    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(step.script[currentLang]);
      utterance.lang = SPEECH_LOCALE[currentLang];
      utterance.rate = 0.96;
      utterance.pitch = 1.02;

      const voice = pickNaturalVoice(window.speechSynthesis.getVoices(), currentLang);
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (tourRunningRef.current) {
          setTimeout(() => {
            if (tourRunningRef.current) playTourStep(index + 1, currentLang);
          }, 550);
        }
      };

      utterance.onerror = () => {};

      window.speechSynthesis.speak(utterance);
    }
  }

  function handleLanguageChange(nextLang: LangCode) {
    setLang(nextLang);
    if (tourActive) {
      playTourStep(tourIndex, nextLang);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!titleInput.trim()) return;

    setSaving(true);
    setFeedback(null);

    const { error } = await supabase.from('demo_records').insert({
      preset_key: DEMO_CONFIG.preset,
      title_en: titleInput.trim(),
      title_ar: titleInput.trim(),
      subtitle_en: `Submitted via ${UI_TEXT.en.roles[role]} portal`,
      subtitle_ar: `تم الإرسال عبر بوابة ${UI_TEXT.ar.roles[role]}`,
      status: 'pending',
      amount: Number(amountInput) || 0,
    });

    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setTitleInput('');
      await fetchData();
    }
    setSaving(false);
  }

  async function updateStatus(id: string, nextStatus: string) {
    const { error } = await supabase.from('demo_records').update({ status: nextStatus }).eq('id', id);
    if (!error) fetchData();
  }

  const spotlightClass = (id: string) =>
    activeStep?.targetId === id
      ? 'ring-2 ring-emerald-400 shadow-lg shadow-emerald-500/20 rounded-2xl transition-all duration-300'
      : 'transition-all duration-300';

  return (
    <div dir={isAr ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-950 text-slate-100 font-sans pb-28">
      {/* Institutional Security & Control Strip */}
      <div
        id="tour-controls"
        className={`bg-slate-900 border-b border-slate-800 px-4 py-2.5 text-xs flex flex-wrap items-center justify-between gap-2 ${spotlightClass(
          'tour-controls'
        )}`}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2 py-0.5 rounded bg-emerald-950 border border-emerald-700 text-emerald-400 font-semibold">
            {t.badge}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-slate-300 font-mono text-[11px] hidden lg:inline">
            {t.slaBadge}
          </span>
          <span className="text-slate-400 hidden sm:inline">{t.hint}</span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* 1-Click Role Switcher */}
          <div className="flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
            {(['client', 'manager', 'admin'] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`px-2.5 py-1 rounded-md transition ${
                  role === r ? 'bg-emerald-600 text-white font-medium' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.roles[r]}
              </button>
            ))}
          </div>

          {/* 4-Language Switcher (EN | AR | FR | ES) */}
          <div className="flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
            {(
              [
                { code: 'en', label: 'EN' },
                { code: 'ar', label: 'عربي' },
                { code: 'fr', label: 'FR' },
                { code: 'es', label: 'ES' },
              ] as { code: LangCode; label: string }[]
            ).map((item) => (
              <button
                key={item.code}
                type="button"
                onClick={() => handleLanguageChange(item.code)}
                className={`px-2 py-1 rounded-md font-semibold transition ${
                  lang === item.code ? 'bg-emerald-950 text-emerald-400 border border-emerald-700/60' : 'text-slate-400 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Header */}
      <header
        id="tour-header"
        className={`max-w-5xl mx-auto px-4 pt-8 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${spotlightClass(
          'tour-header'
        )}`}
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">{DEMO_CONFIG.brandName[lang]}</h1>
          <p className="text-slate-400 text-sm mt-1">{DEMO_CONFIG.tagline[lang]}</p>
        </div>

        {DEMO_CONFIG.showWebhooksTab && (
          <div
            id="tour-tabs"
            className={`flex gap-2 bg-slate-900 p-1 rounded-xl border border-slate-800 self-start ${spotlightClass(
              'tour-tabs'
            )}`}
          >
            <button
              type="button"
              onClick={() => setTab('records')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                tab === 'records' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              {t.opsTab}
            </button>
            <button
              type="button"
              onClick={() => setTab('webhooks')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium ${
                tab === 'webhooks' ? 'bg-slate-800 text-white' : 'text-slate-400'
              }`}
            >
              {t.hooksTab}
            </button>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="tour-operations" className={`max-w-5xl mx-auto px-4 pb-10 ${spotlightClass('tour-operations')}`}>
        {feedback && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-slate-900 border border-emerald-600/50 text-xs text-emerald-300">
            {feedback}
          </div>
        )}

        {tab === 'records' ? (
          <div className="space-y-6">
            <form
              onSubmit={handleCreate}
              className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder={`${DEMO_CONFIG.itemLabel[lang]}...`}
                className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
              />
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder={t.amountPlaceholder}
                className="w-full sm:w-32 bg-slate-950 border border-slate-800 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-emerald-500"
              />
              <button
                type="submit"
                disabled={saving}
                style={{ backgroundColor: DEMO_CONFIG.accentHex }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-95 transition disabled:opacity-50"
              >
                {saving ? t.saving : DEMO_CONFIG.actionLabel[lang]}
              </button>
            </form>

            <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800">
              {loading ? (
                <div className="p-8 text-center text-slate-400 text-sm">{t.loading}</div>
              ) : records.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">{t.empty}</div>
              ) : (
                records.map((item) => (
                  <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="font-semibold text-base text-white">{isAr ? item.title_ar : item.title_en}</div>
                      <div className="text-xs text-slate-400 mt-0.5 flex items-center gap-2 flex-wrap">
                        <span>{isAr ? item.subtitle_ar : item.subtitle_en}</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-semibold">${item.amount}</span>
                        <span>•</span>
                        <span className="font-mono text-[11px] text-slate-500">AUDIT-{item.id.slice(0, 6).toUpperCase()}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-800 border border-slate-700 text-slate-200 uppercase">
                        {item.status}
                      </span>

                      {role !== 'client' && (
                        <>
                          <button
                            type="button"
                            onClick={() => updateStatus(item.id, 'approved')}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-emerald-950 border border-emerald-700/70 text-emerald-400 hover:bg-emerald-900"
                          >
                            {t.approve}
                          </button>
                          <button
                            type="button"
                            onClick={() => updateStatus(item.id, 'completed')}
                            className="px-3 py-1 rounded-lg text-xs font-medium bg-sky-950 border border-sky-700/70 text-sky-400 hover:bg-sky-900"
                          >
                            {t.complete}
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
          <div className="bg-slate-900 border border-slate-800 rounded-2xl divide-y divide-slate-800">
            {webhooks.map((hook) => (
              <div key={hook.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <span className="font-semibold text-emerald-400">{hook.provider}</span> — {hook.event_type}
                  <div className="text-xs text-slate-500 font-mono mt-0.5">Idempotency Key: {hook.idempotency_key}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-950 border border-emerald-700/70 text-emerald-400">
                  {hook.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* Floating Human Voice Tour Bar */}
      <div className="fixed bottom-4 inset-x-4 z-50 max-w-2xl mx-auto">
        {activeStep ? (
          <div className="bg-slate-900 border border-emerald-500 rounded-2xl p-4 shadow-2xl space-y-2.5">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="font-semibold text-emerald-400">
                {t.stepOf} {tourIndex + 1}/{DEMO_CONFIG.tourSteps.length}: {activeStep.title[lang]}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => playTourStep(tourIndex + 1, lang)}
                  className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 hover:bg-slate-700 text-slate-200 font-medium"
                >
                  {t.tourNext}
                </button>
                <button
                  type="button"
                  onClick={stopTour}
                  className="px-2.5 py-1 rounded-lg bg-rose-950 border border-rose-700 text-rose-300 hover:bg-rose-900 font-medium"
                >
                  {t.tourStop}
                </button>
              </div>
            </div>
            <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">{activeStep.script[lang]}</p>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => playTourStep(0, lang)}
              style={{ backgroundColor: DEMO_CONFIG.accentHex }}
              className="px-5 py-3 rounded-full text-sm font-semibold text-white shadow-xl hover:opacity-95 transition flex items-center gap-2"
            >
              <span>{t.tourStart}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
