export type LangCode = 'en' | 'ar' | 'fr' | 'es';

export interface TourStep {
  targetId: string;
  title: Record<LangCode, string>;
  script: Record<LangCode, string>;
}

export interface DemoConfig {
  brandName: Record<LangCode, string>;
  tagline: Record<LangCode, string>;
  accentHex: string;
  defaultLang: LangCode;
  preset: string;
  itemLabel: Record<LangCode, string>;
  actionLabel: Record<LangCode, string>;
  showWebhooksTab: boolean;
  tourSteps: TourStep[];
}

export const CLIENT_PRESETS: Record<string, DemoConfig> = {
  default: {
    brandName: {
      en: 'NexusFlow Portal',
      ar: 'بوابة نيكسوس فلو',
      fr: 'Portail NexusFlow',
      es: 'Portal NexusFlow',
    },
    tagline: {
      en: 'Real-Time Operations, Multilingual RTL/LTR & Automated Settlements',
      ar: 'إدارة العمليات الفورية والواجهات متعددة اللغات والتسويات الآلية',
      fr: 'Opérations en temps réel, interface multilingue et règlements automatisés',
      es: 'Operaciones en tiempo real, interfaz multilingüe y liquidaciones automatizadas',
    },
    accentHex: '#059669',
    defaultLang: 'en',
    preset: 'default',
    itemLabel: {
      en: 'Active Request / Record',
      ar: 'الطلب / السجل النشط',
      fr: 'Demande / Dossier actif',
      es: 'Solicitud / Registro activo',
    },
    actionLabel: {
      en: '+ Add New Entry',
      ar: '+ إضافة سجل جديد',
      fr: '+ Ajouter une entrée',
      es: '+ Agregar registro',
    },
    showWebhooksTab: true,
    tourSteps: [
      {
        targetId: 'tour-header',
        title: {
          en: 'Welcome & Live Architecture',
          ar: 'مرحباً بك في المعاينة الحية',
          fr: 'Bienvenue dans l’aperçu en direct',
          es: 'Bienvenido a la vista previa en vivo',
        },
        script: {
          en: 'Welcome! This is a live interactive staging preview built with Next.js and Supabase, tailored to show how your platform will look and feel in production.',
          ar: 'مرحباً بك! هذه معاينة تفاعلية حية مبنية بأحدث تقنيات الويب وقاعدة بيانات سوبابيس، مصممة لتوضح لك كيف ستعمل منصتك بكفاءة عالية.',
          fr: 'Bienvenue ! Voici un aperçu interactif en direct conçu avec Next.js et Supabase pour vous montrer le fonctionnement réel de votre future plateforme.',
          es: '¡Bienvenido! Esta es una vista previa interactiva en vivo construida con Next.js y Supabase para mostrarte cómo funcionará tu plataforma en producción.',
        },
      },
      {
        targetId: 'tour-controls',
        title: {
          en: '4-Language Switcher & Role Permissions',
          ar: 'تبديل اللغات وصلاحيات المستخدمين',
          fr: 'Sélecteur multilingue et rôles',
          es: 'Selector de idiomas y roles',
        },
        script: {
          en: 'At the top, you can switch instantly between English, Arabic right-to-left, French, and Spanish—and test Client, Manager, and Admin permissions with one click.',
          ar: 'في الأعلى، يمكنك التبديل فوراً بين العربية باتجاه من اليمين إلى اليسار، والإنجليزية، والفرنسية، والإسبانية، واختبار صلاحيات العميل والمدير والمشرف بنقرة واحدة.',
          fr: 'En haut, vous pouvez basculer instantanément entre le français, l’anglais, l’arabe et l’espagnol, et tester les permissions Client, Gestionnaire et Administrateur.',
          es: 'En la parte superior puedes cambiar al instante entre español, inglés, árabe y francés, y probar los permisos de Cliente, Gerente y Administrador con un clic.',
        },
      },
      {
        targetId: 'tour-operations',
        title: {
          en: 'Live Database & Approval Workflow',
          ar: 'قاعدة البيانات الحية وسير العمل',
          fr: 'Base de données et validation en direct',
          es: 'Base de datos y flujo de aprobación',
        },
        script: {
          en: 'Try adding a new entry right here. Every record saves directly to PostgreSQL with Row-Level Security, allowing managers and admins to approve or complete items in real time.',
          ar: 'جرّب إضافة سجل جديد هنا. يتم حفظ كل عملية مباشرة في قاعدة البيانات مع حماية كاملة للصلاحيات، مما يتيح للمشرفين اعتماد الطلبات أو إكمالها فوراً.',
          fr: 'Essayez d’ajouter une entrée ici. Chaque enregistrement est sauvegardé en direct dans PostgreSQL avec sécurité au niveau des lignes et validation immédiate.',
          es: 'Prueba agregar un registro aquí mismo. Cada entrada se guarda en vivo en PostgreSQL con seguridad a nivel de fila para aprobar o completar tareas al instante.',
        },
      },
      {
        targetId: 'tour-tabs',
        title: {
          en: 'Payment Gateways & Webhook Reliability',
          ar: 'بوابات الدفع وسجل العمليات المالية',
          fr: 'Paiements et fiabilité des webhooks',
          es: 'Pasarelas de pago y webhooks',
        },
        script: {
          en: 'Finally, switch to the Payments and Webhooks tab to inspect idempotent transaction logs ready for Stripe, PayTabs, or regional payment integrations. Let’s build yours next!',
          ar: 'أخيراً، انتقل إلى تبويب المدفوعات للاطلاع على سجل العمليات الموثوق والجاهز للربط مع سترايب أو بوابات الدفع الإقليمية. يسعدني البدء في بناء مشروعك!',
          fr: 'Enfin, ouvrez l’onglet Paiements et Webhooks pour voir les journaux de transactions sécurisés pour Stripe ou vos passerelles locales. Prêt à lancer votre projet !',
          es: 'Por último, cambia a la pestaña de Pagos y Webhooks para revisar los registros seguros listos para Stripe o pasarelas locales. ¡Listo para construir tu proyecto!',
        },
      },
    ],
  },
};

export const DEMO_CONFIG = CLIENT_PRESETS.default;

export function getClientConfig(slug?: string | null): DemoConfig {
  if (!slug) return CLIENT_PRESETS.default;
  return CLIENT_PRESETS[slug.toLowerCase().trim()] || CLIENT_PRESETS.default;
}
