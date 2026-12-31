'use client';

import { Suspense, useEffect, useRef, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import { CLIENT_PRESETS, getClientConfig, LangCode } from '@/config/demo';


const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);

type Role = 'client' | 'manager' | 'admin';
type StatusFilter = 'all' | 'pending' | 'approved' | 'completed';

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
    roles: Record<Role, string>;
    kpiVolume: string;
    kpiPending: string;
    kpiCleared: string;
    kpiSla: string;
    opsTab: string;
    hooksTab: string;
    searchPlaceholder: string;
    exportCsv: string;
    resetDemo: string;
    filters: Record<StatusFilter, string>;
    amountPlaceholder: string;
    saving: string;
    loading: string;
    empty: string;
    approve: string;
    complete: string;
    edit: string;
    save: string;
    cancel: string;
    del: string;
    tourHeader: string;
    of: string;
    mute: string;
    unmute: string;
    tourStart: string;
    tourBack: string;
    tourNext: string;
    tourFinish: string;
    tourEnd: string;
    lightMode: string;
    darkMode: string;
  }
> = {
  en: {
    badge: 'INSTITUTIONAL STAGING',
    slaBadge: 'RLS ENFORCED • TLS 1.3 • AUDIT LOGGED',
    roles: { client: 'Client', manager: 'Manager', admin: 'Admin' },
    kpiVolume: 'Total Volume',
    kpiPending: 'Pending Review',
    kpiCleared: 'Approved & Cleared',
    kpiSla: 'System SLA & RLS',
    opsTab: 'Operations & Ledger',
    hooksTab: 'Payments & Webhooks',
    searchPlaceholder: 'Search records or AUDIT ID...',
    exportCsv: 'Export CSV',
    resetDemo: 'Reset Sample Data',
    filters: { all: 'All', pending: 'Pending', approved: 'Approved', completed: 'Completed' },
    amountPlaceholder: 'Amount ($)',
    saving: 'Saving...',
    loading: 'Loading live PostgreSQL records...',
    empty: 'No matching records found.',
    approve: 'Approve',
    complete: 'Complete',
    edit: 'Edit',
    save: 'Save',
    cancel: 'Cancel',
    del: 'Delete',
    tourHeader: 'PLATFORM TOUR',
    of: 'OF',
    mute: 'Mute',
    unmute: 'Unmute',
    tourStart: '▶ Guided Voice Tour',
    tourBack: '← Back',
    tourNext: 'Next →',
    tourFinish: 'Finish ✓',
    tourEnd: 'End Tour',
    lightMode: 'Executive Light',
    darkMode: 'Sovereign Dark',
  },
  ar: {
    badge: 'معاينة مؤسسية حية',
    slaBadge: 'حماية RLS • تشفير TLS 1.3 • سجل تدقيق',
    roles: { client: 'عميل', manager: 'مدير', admin: 'مشرف' },
    kpiVolume: 'إجمالي القيمة',
    kpiPending: 'قيد المراجعة',
    kpiCleared: 'تمت الموافقة والتسوية',
    kpiSla: 'حالة النظام والأمان',
    opsTab: 'العمليات وسجل التدقيق',
    hooksTab: 'المدفوعات و Webhooks',
    searchPlaceholder: 'بحث في السجلات أو رمز التدقيق...',
    exportCsv: 'تصدير CSV',
    resetDemo: 'إعادة ضبط البيانات',
    filters: { all: 'الكل', pending: 'قيد الانتظار', approved: 'معتمد', completed: 'مكتمل' },
    amountPlaceholder: 'المبلغ ($)',
    saving: 'جاري الحفظ...',
    loading: 'جاري تحميل البيانات من PostgreSQL...',
    empty: 'لا توجد سجلات مطابقة.',
    approve: 'اعتماد',
    complete: 'إكمال',
    edit: 'تعديل',
    save: 'حفظ',
    cancel: 'إلغاء',
    del: 'حذف',
    tourHeader: 'جولة المنصة',
    of: 'من',
    mute: 'كتم الصوت',
    unmute: 'تشغيل الصوت',
    tourStart: '▶ جولة صوتية تفاعلية',
    tourBack: 'السابق →',
    tourNext: '← التالي',
    tourFinish: 'إنهاء ✓',
    tourEnd: 'إغلاق الجولة',
    lightMode: 'الوضع الفاتح',
    darkMode: 'الوضع الداكن',
  },
  fr: {
    badge: 'APERÇU INSTITUTIONNEL',
    slaBadge: 'SÉCURITÉ RLS • TLS 1.3 • AUDIT ACTIF',
    roles: { client: 'Client', manager: 'Gestionnaire', admin: 'Admin' },
    kpiVolume: 'Volume Total',
    kpiPending: 'En Attente',
    kpiCleared: 'Approuvés & Réglés',
    kpiSla: 'SLA & Sécurité RLS',
    opsTab: 'Opérations & Registre',
    hooksTab: 'Paiements & Webhooks',
    searchPlaceholder: 'Rechercher un dossier ou ID AUDIT...',
    exportCsv: 'Exporter CSV',
    resetDemo: 'Réinitialiser',
    filters: { all: 'Tous', pending: 'En attente', approved: 'Approuvé', completed: 'Terminé' },
    amountPlaceholder: 'Montant ($)',
    saving: 'Enregistrement...',
    loading: 'Chargement des données PostgreSQL...',
    empty: 'Aucun enregistrement trouvé.',
    approve: 'Approuver',
    complete: 'Terminer',
    edit: 'Modifier',
    save: 'Enregistrer',
    cancel: 'Annuler',
    del: 'Supprimer',
    tourHeader: 'VISITE GUIDÉE',
    of: 'SUR',
    mute: 'Muet',
    unmute: 'Activer le son',
    tourStart: '▶ Visite vocale guidée',
    tourBack: '← Retour',
    tourNext: 'Suivant →',
    tourFinish: 'Terminer ✓',
    tourEnd: 'Quitter',
    lightMode: 'Mode Clair',
    darkMode: 'Mode Sombre',
  },
  es: {
    badge: 'VISTA INSTITUCIONAL',
    slaBadge: 'SEGURIDAD RLS • TLS 1.3 • AUDITORÍA',
    roles: { client: 'Cliente', manager: 'Gerente', admin: 'Admin' },
    kpiVolume: 'Volumen Total',
    kpiPending: 'Pendientes',
    kpiCleared: 'Aprobados y Liquidados',
    kpiSla: 'SLA y Seguridad RLS',
    opsTab: 'Operaciones y Registro',
    hooksTab: 'Pagos y Webhooks',
    searchPlaceholder: 'Buscar registros o ID AUDIT...',
    exportCsv: 'Exportar CSV',
    resetDemo: 'Restablecer',
    filters: { all: 'Todos', pending: 'Pendiente', approved: 'Aprobado', completed: 'Completado' },
    amountPlaceholder: 'Monto ($)',
    saving: 'Guardando...',
    loading: 'Cargando registros de PostgreSQL...',
    empty: 'No se encontraron registros.',
    approve: 'Aprobar',
    complete: 'Completar',
    edit: 'Editar',
    save: 'Guardar',
    cancel: 'Cancelar',
    del: 'Eliminar',
    tourHeader: 'TOUR DE PLATAFORMA',
    of: 'DE',
    mute: 'Silenciar',
    unmute: 'Activar voz',
    tourStart: '▶ Tour de voz guiado',
    tourBack: '← Atrás',
    tourNext: 'Siguiente →',
    tourFinish: 'Finalizar ✓',
    tourEnd: 'Terminar',
    lightMode: 'Modo Claro',
    darkMode: 'Modo Oscuro',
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

function formatAuditTimestamp(iso?: string, lang: LangCode = 'en'): string {
  if (!iso) return 'Live';
  try {
    return new Intl.DateTimeFormat(SPEECH_LOCALE[lang], {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso.slice(0, 16).replace('T', ' ');
  }
}

function DemoPortalContent() {
  const searchParams = useSearchParams();
  const clientSlug = searchParams.get('client');
    const isStudioMode = searchParams.get('studio') === '1';
  const presetKeys = Object.keys(CLIENT_PRESETS);

  const config = getClientConfig(clientSlug);

  const [lang, setLang] = useState<LangCode>(config.defaultLang);
  const [theme, setTheme] = useState<'dark' | 'light'>('dark');
  const [role, setRole] = useState<Role>('admin');
  const [tab, setTab] = useState<'records' | 'webhooks'>('records');
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const [records, setRecords] = useState<DemoRecord[]>([]);
  const [webhooks, setWebhooks] = useState<WebhookLog[]>([]);
  const [titleInput, setTitleInput] = useState('');
  const [amountInput, setAmountInput] = useState('250');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editAmount, setEditAmount] = useState('');

  const [tourActive, setTourActive] = useState(false);
  const [tourIndex, setTourIndex] = useState(0);
  const [muted, setMuted] = useState(false);
  const tourRunningRef = useRef(false);
  const mutedRef = useRef(false);

  const isAr = lang === 'ar';
  const isLight = theme === 'light';
  const t = UI_TEXT[lang];
  const activeStep = tourActive ? config.tourSteps[tourIndex] : null;

  useEffect(() => {
    setLang(config.defaultLang);
  }, [config.defaultLang]);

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

  function toggleMute() {
    const nextMuted = !muted;
    setMuted(nextMuted);
    mutedRef.current = nextMuted;
    if (nextMuted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    } else if (!nextMuted && tourActive) {
      playTourStep(tourIndex, lang);
    }
  }

  function playTourStep(index: number, currentLang: LangCode) {
    const steps = config.tourSteps;
    if (index < 0) index = 0;
    if (index >= steps.length) {
      stopTour();
      return;
    }

    tourRunningRef.current = true;
    setTourActive(true);
    setTourIndex(index);

    const step = steps[index];
    if (step.targetId === 'tour-tabs' && index === steps.length - 1 && config.showWebhooksTab) {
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
      if (mutedRef.current) return;

      const utterance = new SpeechSynthesisUtterance(step.script[currentLang]);
      utterance.lang = SPEECH_LOCALE[currentLang];
      utterance.rate = 0.96;
      utterance.pitch = 1.02;

      const voice = pickNaturalVoice(window.speechSynthesis.getVoices(), currentLang);
      if (voice) utterance.voice = voice;

      utterance.onend = () => {
        if (tourRunningRef.current && !mutedRef.current) {
          setTimeout(() => {
            if (tourRunningRef.current) playTourStep(index + 1, currentLang);
          }, 650);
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
      preset_key: config.preset,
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

  function startEditing(item: DemoRecord) {
    setEditingId(item.id);
    setEditTitle(isAr ? item.title_ar : item.title_en);
    setEditAmount(String(item.amount));
  }

  async function saveEdit(id: string) {
    if (!editTitle.trim()) return;
    const { error } = await supabase
      .from('demo_records')
      .update({
        title_en: editTitle.trim(),
        title_ar: editTitle.trim(),
        amount: Number(editAmount) || 0,
      })
      .eq('id', id);

    if (error) {
      setFeedback(`Error: ${error.message}`);
    } else {
      setEditingId(null);
      fetchData();
    }
  }

  async function handleDelete(id: string) {
    const { error } = await supabase.from('demo_records').delete().eq('id', id);
    if (error) {
      setFeedback(`Delete Error: ${error.message}`);
    } else {
      fetchData();
    }
  }

  async function handleResetDemo() {
    setLoading(true);
    await supabase.from('demo_records').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    await supabase.from('demo_records').insert([
      {
        preset_key: config.preset,
        title_en: 'Riyadh Fleet Dispatch #104',
        title_ar: 'إرسالية أسطول الرياض #104',
        subtitle_en: 'Driver: Ahmed K. • Route A',
        subtitle_ar: 'السائق: أحمد ك. • المسار أ',
        status: 'pending',
        amount: 450,
      },
      {
        preset_key: config.preset,
        title_en: 'Vendor KYC & Settlement #209',
        title_ar: 'اعتماد وتسوية المورد #209',
        subtitle_en: 'Awaiting Compliance Sign-off',
        subtitle_ar: 'بانتظار موافقة الامتثال',
        status: 'approved',
        amount: 1200,
      },
      {
        preset_key: config.preset,
        title_en: 'Telehealth Consultation #312',
        title_ar: 'استشارة طبية عن بُعد #312',
        subtitle_en: 'Dr. Layla M. • WebRTC Session Verified',
        subtitle_ar: 'د. ليلى م. • جلسة فيديو موثقة',
        status: 'completed',
        amount: 180,
      },
    ]);
    await fetchData();
  }

  function exportCsv() {
    const headers = ['Audit_ID', 'Title_EN', 'Title_AR', 'Status', 'Amount_USD', 'Timestamp'];
    const rows = filteredRecords.map((r) => [
      `AUDIT-${r.id.slice(0, 6).toUpperCase()}`,
      `"${r.title_en.replace(/"/g, '""')}"`,
      `"${r.title_ar.replace(/"/g, '""')}"`,
      r.status,
      r.amount,
      r.created_at || '',
    ]);
    const csv = [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${config.brandName.en.toLowerCase().replace(/\s+/g, '-')}-audit.csv`;
    a.click();
    URL.revokeObjectURL(url);
  }

  const totalVolume = records.reduce((acc, r) => acc + (Number(r.amount) || 0), 0);
  const pendingCount = records.filter((r) => r.status === 'pending').length;
  const clearedCount = records.filter((r) => r.status === 'approved' || r.status === 'completed').length;

  const filteredRecords = records.filter((r) => {
    const matchesStatus = statusFilter === 'all' || r.status === statusFilter;
    const q = searchQuery.toLowerCase().trim();
    const auditCode = `audit-${r.id.slice(0, 6).toLowerCase()}`;
    const matchesSearch =
      !q ||
      r.title_en.toLowerCase().includes(q) ||
      r.title_ar.toLowerCase().includes(q) ||
      auditCode.includes(q);
    return matchesStatus && matchesSearch;
  });

  const spotlightClass = (id: string) =>
    activeStep?.targetId === id
      ? 'ring-2 ring-inset ring-amber-400 shadow-xl shadow-amber-500/20 rounded-2xl transition-all duration-300'
      : 'transition-all duration-300';

  const cardSurface = isLight
    ? 'bg-white border-slate-200 text-slate-900 shadow-sm'
    : 'bg-slate-900 border-slate-800 text-slate-100';

  return (
    <div
      dir={isAr ? 'rtl' : 'ltr'}
      className={`min-h-screen font-sans pb-52 transition-colors ${
        isLight ? 'bg-slate-100 text-slate-900' : 'bg-slate-950 text-slate-100'
      }`}
    >
      {/* Top Sovereign Telemetry & Controls Strip */}
            {isStudioMode && (
        <div className="bg-slate-950 border-b border-amber-500/40 px-4 py-2 text-xs flex items-center gap-2 overflow-x-auto">
          <span className="text-amber-400 font-bold shrink-0">STUDIO PRESETS:</span>
          {presetKeys.map((key) => {
            const active = (clientSlug?.toLowerCase().trim() || 'default') === key;
            return (
              <a
                key={key}
                href={`?client=${key}&studio=1`}
                className={`px-2.5 py-1 rounded-md font-mono shrink-0 border transition ${
                  active
                    ? 'bg-amber-500 text-slate-950 border-amber-400 font-bold'
                    : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-amber-400'
                }`}
              >
                {key}
              </a>
            );
          })}
        </div>
      )}
      
      <div
        id="tour-controls"
        className={`border-b bg-slate-900 text-slate-100 border-slate-800 px-4 py-3 text-xs flex flex-wrap items-center justify-between gap-2 ${spotlightClass(
          'tour-controls'
        )}`}
      >
        <div className="flex items-center gap-2 flex-wrap">
          <span className="px-2 py-0.5 rounded bg-amber-500/20 border border-amber-400/50 text-amber-300 font-bold tracking-wide">
            {t.badge}
          </span>
          <span className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700 text-emerald-400 font-mono text-[11px]">
            {t.slaBadge}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setTheme(isLight ? 'dark' : 'light')}
            className="px-2.5 py-1 rounded-lg bg-slate-800 border border-slate-700 text-slate-200 hover:border-amber-400 font-medium"
          >
            {isLight ? `🌙 ${t.darkMode}` : `☀️ ${t.lightMode}`}
          </button>

          <div className="flex rounded-lg bg-slate-800 p-0.5 border border-slate-700">
            {(['client', 'manager', 'admin'] as Role[]).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`px-2.5 py-1 rounded-md transition ${
                  role === r ? 'bg-emerald-600 text-white font-semibold' : 'text-slate-400 hover:text-white'
                }`}
              >
                {t.roles[r]}
              </button>
            ))}
          </div>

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
                  lang === item.code
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50'
                    : 'text-slate-400 hover:text-white'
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
        className={`max-w-5xl mx-auto px-4 pt-7 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${spotlightClass(
          'tour-header'
        )}`}
      >
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">{config.brandName[lang]}</h1>
          <p className={`text-sm mt-1 ${isLight ? 'text-slate-600' : 'text-slate-400'}`}>{config.tagline[lang]}</p>
        </div>

        {config.showWebhooksTab && (
          <div
            id="tour-tabs"
            className={`flex gap-1.5 p-1.5 rounded-xl border self-start ${
              isLight ? 'bg-slate-200 border-slate-300' : 'bg-slate-900 border-slate-800'
            } ${spotlightClass('tour-tabs')}`}
          >
            <button
              type="button"
              onClick={() => setTab('records')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition ${
                tab === 'records'
                  ? isLight
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'bg-slate-800 text-white'
                  : isLight
                    ? 'text-slate-600'
                    : 'text-slate-400'
              }`}
            >
              {t.opsTab}
            </button>
            <button
              type="button"
              onClick={() => setTab('webhooks')}
              className={`px-3.5 py-1.5 rounded-lg text-sm font-semibold transition ${
                tab === 'webhooks'
                  ? isLight
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'bg-slate-800 text-white'
                  : isLight
                    ? 'text-slate-600'
                    : 'text-slate-400'
              }`}
            >
              {t.hooksTab}
            </button>
          </div>
        )}
      </header>

      {/* Executive KPI Telemetry Grid */}
      <section className="max-w-5xl mx-auto px-4 pb-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className={`border rounded-2xl p-3.5 ${cardSurface}`}>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.kpiVolume}</div>
          <div className="text-xl sm:text-2xl font-bold mt-1 text-emerald-500">${totalVolume.toLocaleString()}</div>
        </div>
        <div className={`border rounded-2xl p-3.5 ${cardSurface}`}>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.kpiPending}</div>
          <div className="text-xl sm:text-2xl font-bold mt-1 text-amber-500">{pendingCount}</div>
        </div>
        <div className={`border rounded-2xl p-3.5 ${cardSurface}`}>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.kpiCleared}</div>
          <div className="text-xl sm:text-2xl font-bold mt-1 text-sky-500">{clearedCount}</div>
        </div>
        <div className={`border rounded-2xl p-3.5 ${cardSurface}`}>
          <div className="text-[11px] uppercase tracking-wider text-slate-400 font-semibold">{t.kpiSla}</div>
          <div className="text-xl sm:text-2xl font-bold mt-1 text-emerald-500">99.98%</div>
        </div>
      </section>

      {/* Main Content */}
      <main id="tour-operations" className={`max-w-5xl mx-auto px-4 py-4 ${spotlightClass('tour-operations')}`}>
        {feedback && (
          <div className="mb-4 px-4 py-2.5 rounded-xl bg-amber-950/80 border border-amber-500/50 text-xs text-amber-200">
            {feedback}
          </div>
        )}

        {tab === 'records' ? (
          <div className="space-y-4">
            <form
              onSubmit={handleCreate}
              className={`border rounded-2xl p-4 flex flex-col sm:flex-row gap-3 ${cardSurface}`}
            >
              <input
                type="text"
                value={titleInput}
                onChange={(e) => setTitleInput(e.target.value)}
                placeholder={`${config.itemLabel[lang]}...`}
                className={`flex-1 border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-400 ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                }`}
              />
              <input
                type="number"
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value)}
                placeholder={t.amountPlaceholder}
                className={`w-full sm:w-32 border rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:border-amber-400 ${
                  isLight ? 'bg-slate-50 border-slate-300 text-slate-900' : 'bg-slate-950 border-slate-800 text-white'
                }`}
              />
              <button
                type="submit"
                disabled={saving}
                style={{ backgroundColor: config.accentHex }}
                className="px-5 py-2.5 rounded-xl text-sm font-semibold text-white hover:opacity-95 transition disabled:opacity-50"
              >
                {saving ? t.saving : config.actionLabel[lang]}
              </button>
            </form>

            {/* Filter, Search & CSV Export Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex flex-wrap gap-1.5">
                {(['all', 'pending', 'approved', 'completed'] as StatusFilter[]).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() => setStatusFilter(st)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold border transition ${
                      statusFilter === st
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : isLight
                          ? 'bg-white border-slate-300 text-slate-700'
                          : 'bg-slate-900 border-slate-800 text-slate-400'
                    }`}
                  >
                    {t.filters[st]}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className={`border rounded-lg px-3 py-1 text-xs focus:outline-none focus:border-amber-400 ${
                    isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-800 text-slate-200'
                  }`}
                />
                <button
                  type="button"
                  onClick={exportCsv}
                  className={`px-3 py-1 rounded-lg text-xs font-semibold border ${
                    isLight
                      ? 'bg-white border-slate-300 text-slate-800 hover:bg-slate-50'
                      : 'bg-slate-900 border-slate-700 text-slate-200 hover:border-amber-400'
                  }`}
                >
                  ⬇ {t.exportCsv}
                </button>
                {role === 'admin' && (
                  <button
                    type="button"
                    onClick={handleResetDemo}
                    className="px-3 py-1 rounded-lg text-xs font-semibold bg-amber-500/15 border border-amber-500/40 text-amber-400 hover:bg-amber-500/25"
                  >
                    ↻ {t.resetDemo}
                  </button>
                )}
              </div>
            </div>

            {/* Records Audit Ledger */}
            <div className={`border rounded-2xl divide-y ${isLight ? 'divide-slate-200' : 'divide-slate-800'} ${cardSurface}`}>
              {loading ? (
                <div className="p-8 text-center text-slate-400 text-sm">{t.loading}</div>
              ) : filteredRecords.length === 0 ? (
                <div className="p-8 text-center text-slate-400 text-sm">{t.empty}</div>
              ) : (
                filteredRecords.map((item) => (
                  <div key={item.id} className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {editingId === item.id ? (
                      <div className="flex-1 flex flex-col sm:flex-row gap-2">
                        <input
                          type="text"
                          value={editTitle}
                          onChange={(e) => setEditTitle(e.target.value)}
                          className={`flex-1 border rounded-lg px-3 py-1.5 text-sm ${
                            isLight ? 'bg-slate-50 border-slate-300' : 'bg-slate-950 border-slate-700'
                          }`}
                        />
                        <input
                          type="number"
                          value={editAmount}
                          onChange={(e) => setEditAmount(e.target.value)}
                          className={`w-28 border rounded-lg px-3 py-1.5 text-sm ${
                            isLight ? 'bg-slate-50 border-slate-300' : 'bg-slate-950 border-slate-700'
                          }`}
                        />
                        <div className="flex gap-1.5">
                          <button
                            type="button"
                            onClick={() => saveEdit(item.id)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-emerald-600 text-white"
                          >
                            {t.save}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-slate-700 text-slate-200"
                          >
                            {t.cancel}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div>
                          <div className="font-semibold text-base">{isAr ? item.title_ar : item.title_en}</div>
                          <div className="text-xs text-slate-400 mt-1 flex items-center gap-2 flex-wrap">
                            <span>{isAr ? item.subtitle_ar : item.subtitle_en}</span>
                            <span>•</span>
                            <span className="text-emerald-500 font-bold">${Number(item.amount).toLocaleString()}</span>
                            <span>•</span>
                            <span className="font-mono text-[11px] text-amber-500">
                              AUDIT-{item.id.slice(0, 6).toUpperCase()}
                            </span>
                            <span>•</span>
                            <span className="text-[11px] text-slate-400">
                              {formatAuditTimestamp(item.created_at, lang)}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span
                            className={`px-2.5 py-1 rounded-full text-xs font-semibold uppercase border ${
                              item.status === 'approved'
                                ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                                : item.status === 'completed'
                                  ? 'bg-sky-500/15 border-sky-500/40 text-sky-400'
                                  : 'bg-amber-500/15 border-amber-500/40 text-amber-400'
                            }`}
                          >
                            {item.status}
                          </span>

                          {role !== 'client' && (
                            <>
                              <button
                                type="button"
                                onClick={() => updateStatus(item.id, 'approved')}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-emerald-600/20 border border-emerald-500/40 text-emerald-400 hover:bg-emerald-600/30"
                              >
                                {t.approve}
                              </button>
                              <button
                                type="button"
                                onClick={() => updateStatus(item.id, 'completed')}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-sky-600/20 border border-sky-500/40 text-sky-400 hover:bg-sky-600/30"
                              >
                                {t.complete}
                              </button>
                              <button
                                type="button"
                                onClick={() => startEditing(item)}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-slate-800 border border-slate-700 text-slate-300 hover:border-amber-400"
                              >
                                {t.edit}
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(item.id)}
                                className="px-2.5 py-1 rounded-lg text-xs font-medium bg-rose-950/60 border border-rose-700/50 text-rose-300 hover:bg-rose-900"
                              >
                                {t.del}
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className={`border rounded-2xl divide-y ${isLight ? 'divide-slate-200' : 'divide-slate-800'} ${cardSurface}`}>
            {webhooks.map((hook) => (
              <div key={hook.id} className="p-4 flex items-center justify-between text-sm">
                <div>
                  <span className="font-semibold text-emerald-500">{hook.provider}</span> — {hook.event_type}
                  <div className="text-xs text-slate-500 font-mono mt-0.5">Idempotency Key: {hook.idempotency_key}</div>
                </div>
                <span className="px-2.5 py-1 rounded-full text-xs bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-semibold">
                  {hook.status}
                </span>
              </div>
            ))}
          </div>
        )}
      </main>

      {/* GCE Pass-Style Sovereign Gold & Navy Guided Voice Tour */}
      <div className="fixed bottom-4 inset-x-4 z-50 max-w-xl mx-auto">
        {activeStep ? (
          <div className="bg-slate-900 border-2 border-amber-400/80 rounded-2xl p-4 shadow-2xl space-y-3 text-slate-100">
            <div className="flex items-center justify-between text-[11px] font-bold tracking-wider">
              <div className="flex items-center gap-2 text-amber-400 uppercase">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span>
                  {t.tourHeader} • {tourIndex + 1} {t.of} {config.tourSteps.length}
                </span>
              </div>
              <button
                type="button"
                onClick={toggleMute}
                className="underline text-slate-300 hover:text-amber-300 font-semibold"
              >
                {muted ? t.unmute : t.mute}
              </button>
            </div>

            <div>
              <h3 className="text-base font-bold text-white">{activeStep.title[lang]}</h3>
              <p className="text-xs sm:text-sm text-slate-300 mt-1 leading-relaxed">{activeStep.script[lang]}</p>
            </div>

            <div className="flex items-center justify-between pt-1">
              <div className="flex items-center gap-2">
                {tourIndex > 0 && (
                  <button
                    type="button"
                    onClick={() => playTourStep(tourIndex - 1, lang)}
                    className="px-3.5 py-1.5 rounded-xl bg-slate-800 border border-slate-700 hover:bg-slate-700 text-xs font-semibold text-slate-200"
                  >
                    {t.tourBack}
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => playTourStep(tourIndex + 1, lang)}
                  className="px-4 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-xs font-bold text-slate-950 shadow-md"
                >
                  {tourIndex + 1 === config.tourSteps.length ? t.tourFinish : t.tourNext}
                </button>
              </div>

              <button
                type="button"
                onClick={stopTour}
                className="text-xs font-semibold text-slate-400 hover:text-white"
              >
                {t.tourEnd}
              </button>
            </div>
          </div>
        ) : (
          <div className="flex justify-center">
            <button
              type="button"
              onClick={() => playTourStep(0, lang)}
              className="px-5 py-3 rounded-full text-sm font-bold bg-slate-900 border-2 border-amber-400 text-amber-300 shadow-2xl hover:bg-slate-800 transition flex items-center gap-2"
            >
              <span>{t.tourStart}</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function UpworkDemoPortal() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-slate-950 text-slate-300 p-8 text-sm">Loading institutional preview...</div>}>
      <DemoPortalContent />
    </Suspense>
  );
}
