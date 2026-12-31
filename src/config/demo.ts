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

  surfaceprotect: {
    brandName: {
      en: 'SurfaceProtect AU',
      ar: 'سيرفس بروتكت أستراليا',
      fr: 'SurfaceProtect AU',
      es: 'SurfaceProtect AU',
    },
    tagline: {
      en: 'Automotive, Caravan & Marine Protection Portal',
      ar: 'بوابة حماية المركبات والقوارب والكرفانات',
      fr: 'Portail de protection automobile, caravane et marine',
      es: 'Portal de protección automotriz, caravanas y marina',
    },
    accentHex: '#0284C7',
    defaultLang: 'en',
    preset: 'surfaceprotect',
    itemLabel: {
      en: 'Protection Quote / Job',
      ar: 'عرض سعر / طلب حماية',
      fr: 'Devis / Intervention',
      es: 'Cotización / Trabajo',
    },
    actionLabel: {
      en: '+ New Protection Quote',
      ar: '+ إضافة عرض حماية',
      fr: '+ Nouveau devis',
      es: '+ Nueva cotización',
    },
    showWebhooksTab: true,
    tourSteps: [
      {
        targetId: 'tour-header',
        title: {
          en: 'Production Portal & RLS Security',
          ar: 'بوابة الإنتاج وأمان البيانات',
          fr: 'Portail de production et sécurité RLS',
          es: 'Portal de producción y seguridad RLS',
        },
        script: {
          en: 'Welcome to the SurfaceProtect operational portal—built on Next.js 15 and Supabase with strict row-level security and private storage enabled.',
          ar: 'مرحباً بك في بوابة سيرفس بروتكت التشغيلية المبنية على نيكست جي إس وسوبابيس مع حماية كاملة على مستوى الصفوف وتخزين خاص.',
          fr: 'Bienvenue sur le portail opérationnel SurfaceProtect, conçu avec Next.js 15 et Supabase avec sécurité RLS stricte et stockage privé.',
          es: 'Bienvenido al portal operativo SurfaceProtect, construido con Next.js 15 y Supabase con seguridad estricta a nivel de fila y almacenamiento privado.',
        },
      },
      {
        targetId: 'tour-controls',
        title: {
          en: 'Staff Auth & Role Permissions',
          ar: 'صلاحيات الموظفين والتحقق الثنائي',
          fr: 'Authentification et rôles du personnel',
          es: 'Autenticación y roles del personal',
        },
        script: {
          en: 'Switch between Client, Manager, and Admin roles at the top to inspect staff-only approval controls alongside instant multilingual support.',
          ar: 'بدّل بين صلاحيات العميل والمدير والمشرف في الأعلى لمعاينة أدوات الاعتماد الخاصة بالموظفين مع دعم فوري متعدد اللغات.',
          fr: 'Basculez entre les rôles Client, Gestionnaire et Administrateur en haut pour tester les contrôles réservés au personnel.',
          es: 'Cambia entre los roles de Cliente, Gerente y Administrador en la parte superior para probar los controles exclusivos del personal.',
        },
      },
      {
        targetId: 'tour-operations',
        title: {
          en: 'Quote-to-Job Pipeline',
          ar: 'تحويل عروض الأسعار إلى مهام',
          fr: 'Flux devis vers intervention',
          es: 'Flujo de cotización a trabajo',
        },
        script: {
          en: 'Create a protection quote here. Once approved, the portal creates the service job, writes to PostgreSQL, and logs an immutable audit trail.',
          ar: 'أنشئ عرض سعر هنا. فور الاعتماد، تقوم البوابة بإنشاء مهمة الخدمة وحفظها في قاعدة البيانات مع سجل تدقيق غير قابل للتعديل.',
          fr: 'Créez un devis ici. Une fois approuvé, le portail génère l’intervention dans PostgreSQL et enregistre une piste d’audit immuable.',
          es: 'Crea una cotización aquí. Una vez aprobada, el portal genera el trabajo en PostgreSQL y registra una pista de auditoría inmutable.',
        },
      },
      {
        targetId: 'tour-tabs',
        title: {
          en: 'Xero & WooCommerce Webhooks',
          ar: 'مزامنة زيرو و ووكومرس',
          fr: 'Webhooks Xero et WooCommerce',
          es: 'Webhooks de Xero y WooCommerce',
        },
        script: {
          en: 'Open the Payments and Webhooks tab to verify idempotent invoice syncing, webhook delivery logs, and CSV audit exports.',
          ar: 'افتح تبويب المدفوعات وسجل الويب هوك للتحقق من مزامنة الفواتير الموثوقة وسجلات الدفع وتصدير التقارير.',
          fr: 'Ouvrez l’onglet Paiements et Webhooks pour vérifier la synchronisation des factures et l’exportation CSV des journaux.',
          es: 'Abre la pestaña de Pagos y Webhooks para verificar la sincronización idempotente de facturas y la exportación de auditoría.',
        },
      },
    ],
  },
    changereq: {
    brandName: {
      en: 'ScopeFlow Studio Portal',
      ar: 'بوابة سكوب فلو لإدارة التعديلات',
      fr: 'Portail ScopeFlow Studio',
      es: 'Portal ScopeFlow Studio',
    },
    tagline: {
      en: 'Client Change Requests, Hourly Estimates, 1-Click CR Approval & Stripe Billing',
      ar: 'طلبات التعديل وتقدير الساعات والموافقة الفورية والفوترة عبر سترايب',
      fr: 'Demandes de modification, chiffrage horaire, validation CR et facturation Stripe',
      es: 'Solicitudes de cambio, estimación por horas, aprobación CR y cobro Stripe',
    },
    accentHex: '#4F46E5',
    defaultLang: 'en',
    preset: 'changereq',
    itemLabel: {
      en: 'Change Request (CR Scope & Hours)',
      ar: 'طلب تعديل (النطاق والساعات)',
      fr: 'Demande de modification (CR)',
      es: 'Solicitud de cambio (CR)',
    },
    actionLabel: {
      en: '+ Submit Change Request',
      ar: '+ إرسال طلب تعديل',
      fr: '+ Nouvelle demande CR',
      es: '+ Enviar solicitud CR',
    },
    showWebhooksTab: true,
    tourSteps: [
      {
        targetId: 'tour-header',
        title: {
          en: 'Client Change-Request & Billing Portal',
          ar: 'بوابة طلبات التعديل والفوترة',
          fr: 'Portail client de demandes de modification',
          es: 'Portal de solicitudes de cambio y cobro',
        },
        script: {
          en: 'Welcome to ScopeFlow—built on Next.js, Supabase, and Stripe to replace scattered Slack and Word change requests with structured client approvals.',
          ar: 'مرحباً بك في سكوب فلو، المبني على نيكست جي إس وسوبابيس وسترايب لتنظيم طلبات تعديل المشاريع واعتمادها بدلاً من الرسائل المتفرقة.',
          fr: 'Bienvenue sur ScopeFlow, conçu avec Next.js, Supabase et Stripe pour centraliser les demandes de modification et validations clients.',
          es: 'Bienvenido a ScopeFlow, construido con Next.js, Supabase y Stripe para centralizar las solicitudes de cambio y aprobaciones de clientes.',
        },
      },
      {
        targetId: 'tour-controls',
        title: {
          en: 'Client vs. Studio Manager Roles',
          ar: 'صلاحيات العميل ومدير المشروع',
          fr: 'Rôles Client et Gestionnaire Studio',
          es: 'Roles de Cliente y Gerente de Estudio',
        },
        script: {
          en: 'Switch between Client, Manager, and Admin at the top to test how clients submit scope changes while your studio team prices hours and manages project rates.',
          ar: 'بدّل بين صلاحيات العميل والمدير والمشرف في الأعلى لتجربة إرسال طلبات التعديل من العميل وتسعير الساعات من فريق الاستوديو.',
          fr: 'Basculez entre Client, Gestionnaire et Admin en haut pour tester la soumission client et le chiffrage horaire par votre équipe.',
          es: 'Cambia entre Cliente, Gerente y Admin en la parte superior para probar el envío del cliente y la cotización por horas del estudio.',
        },
      },
      {
        targetId: 'tour-operations',
        title: {
          en: '1-Click Approval, CR Numbering & Running Totals',
          ar: 'الموافقة الفورية وترقيم التعديلات والإجمالي التراكمي',
          fr: 'Validation en 1 clic, numérotation CR et totaux',
          es: 'Aprobación en 1 clic, numeración CR y totales',
        },
        script: {
          en: 'Submit a change request with its calculated price here. Each approved change logs an immutable CR audit ID, updates your running approved total, and exports cleanly.',
          ar: 'أضف طلب تعديل مع السعر المحسوب هنا. كل طلب معتمد يحصل على رمز تدقيق ثابت ويحدّث الإجمالي التراكمي للمشروع فوراً.',
          fr: 'Soumettez une demande chiffrée ici. Chaque validation génère un identifiant CR immuable, met à jour le total approuvé et s’exporte en un clic.',
          es: 'Envía una solicitud con su precio calculado aquí. Cada aprobación genera un ID CR inmutable, actualiza el total aprobado y se exporta al instante.',
        },
      },
      {
        targetId: 'tour-tabs',
        title: {
          en: 'Stripe Checkout & Invoice Sync',
          ar: 'الدفع عبر سترايب ومزامنة الفواتير',
          fr: 'Paiement Stripe et synchronisation des factures',
          es: 'Cobro con Stripe y sincronización de facturas',
        },
        script: {
          en: 'Switch to the Payments and Webhooks tab to inspect idempotent Stripe payment logs—ready for one-click card settlement or invoice roll-ups.',
          ar: 'انتقل إلى تبويب المدفوعات وسجل الويب هوك لمعاينة سجلات سترايب الموثوقة الجاهزة للدفع الفوري بالبطاقة أو الإضافة للفاتورة التالية.',
          fr: 'Ouvrez l’onglet Paiements et Webhooks pour vérifier les journaux Stripe idempotents prêts pour le paiement par carte ou la facturation.',
          es: 'Cambia a la pestaña de Pagos y Webhooks para revisar los registros idempotentes de Stripe listos para cobro con tarjeta o factura.',
        },
      },
    ],
  },
    zohobridge: {
    brandName: {
      en: 'ZohoBridge Industrial PWA',
      ar: 'بوابة زوهو بريدج الصناعية',
      fr: 'Portail Industriel ZohoBridge',
      es: 'Portal Industrial ZohoBridge',
    },
    tagline: {
      en: 'Multi-Company Zoho Desk, FSM Repairs & Books Unified Workspace',
      ar: 'مساحة عمل موحدة لتذاكر الصيانة وقطع الغيار والفواتير',
      fr: 'Espace unifié Zoho Desk, réparations FSM et factures Books',
      es: 'Espacio unificado Zoho Desk, reparaciones FSM y facturas Books',
    },
    accentHex: '#0F766E',
    defaultLang: 'en',
    preset: 'zohobridge',
    itemLabel: {
      en: 'Zoho Desk Ticket / FSM Repair Job',
      ar: 'تذكرة دعم / أمر صيانة FSM',
      fr: 'Ticket Zoho Desk / Réparation FSM',
      es: 'Ticket Zoho Desk / Reparación FSM',
    },
    actionLabel: {
      en: '+ Create FSM Repair / Ticket',
      ar: '+ إنشاء أمر صيانة / تذكرة',
      fr: '+ Créer réparation FSM / Ticket',
      es: '+ Crear reparación FSM / Ticket',
    },
    showWebhooksTab: true,
    tourSteps: [
      {
        targetId: 'tour-header',
        title: {
          en: 'Unified Multi-Company Workspace PWA',
          ar: 'مساحة عمل موحدة متعددة الشركات',
          fr: 'Espace de travail PWA multi-sociétés',
          es: 'Espacio de trabajo PWA multiempresa',
        },
        script: {
          en: 'Welcome to ZohoBridge—built with Next.js, TypeScript, and Supabase Row-Level Security to isolate data across your three industrial companies in one mobile and desktop screen.',
          ar: 'مرحباً بك في زوهو بريدج، المبني على نيكست جي إس وسوبابيس لعزل بيانات الشركات الثلاث في شاشة واحدة.',
          fr: 'Bienvenue sur ZohoBridge, conçu avec Next.js, TypeScript et Supabase RLS pour isoler les données de vos trois sociétés sur mobile et ordinateur.',
          es: 'Bienvenido a ZohoBridge, construido con Next.js, TypeScript y Supabase RLS para aislar datos de tus tres empresas en móvil y escritorio.',
        },
      },
      {
        targetId: 'tour-controls',
        title: {
          en: 'Company Isolation & Role-Gated Access',
          ar: 'عزل الشركات وصلاحيات الأدوار',
          fr: 'Isolation par société et contrôle des rôles',
          es: 'Aislamiento por empresa y roles',
        },
        script: {
          en: 'Switch between Client, Manager, and Admin permissions at the top to test role-gated access—ensuring technicians and managers only see tickets and repairs for their assigned company.',
          ar: 'بدّل بين صلاحيات العميل والمدير والمشرف في الأعلى لمعاينة تقييد الوصول حسب الشركة والدور الوظيفي.',
          fr: 'Basculez entre les rôles Client, Gestionnaire et Admin en haut pour tester le contrôle d’accès par société.',
          es: 'Cambia entre los roles de Cliente, Gerente y Admin arriba para probar el acceso restringido por empresa.',
        },
      },
      {
        targetId: 'tour-operations',
        title: {
          en: 'Today Priority Queue, Desk Inbox & FSM Repairs',
          ar: 'قائمة الأولويات والتذاكر وأوامر الصيانة',
          fr: 'File prioritaire, tickets Desk et réparations FSM',
          es: 'Cola prioritaria, tickets Desk y reparaciones FSM',
        },
        script: {
          en: 'Create or update a Desk ticket or FSM repair job here. Every status change writes to PostgreSQL with an immutable audit ID and supports offline queue syncing.',
          ar: 'أنشئ أو حدّث تذكرة دعم أو أمر صيانة هنا مع سجل تدقيق فوري ودعم المزامنة عند عودة الاتصال.',
          fr: 'Créez ou mettez à jour un ticket Desk ou une réparation FSM ici avec piste d’audit et synchronisation hors ligne.',
          es: 'Crea o actualiza un ticket Desk o reparación FSM aquí con registro de auditoría y sincronización sin conexión.',
        },
      },
      {
        targetId: 'tour-tabs',
        title: {
          en: 'Server-Side Zoho Webhooks & Books Sync',
          ar: 'مزامنة زوهو والويب هوك على الخادم',
          fr: 'Webhooks Zoho côté serveur et Books',
          es: 'Webhooks de Zoho en servidor y Books',
        },
        script: {
          en: 'Switch to the second tab to inspect idempotent webhook logs, retry tracking, and Zoho Books read-only quote and invoice syncing—with all OAuth tokens kept strictly on the server.',
          ar: 'افتح التبويب الثاني لمعاينة سجلات المزامنة الموثوقة ومحاولات إعادة الإرسال مع بقاء مفاتيح OAuth على الخادم فقط.',
          fr: 'Ouvrez le deuxième onglet pour inspecter les journaux webhooks idempotents et la synchronisation Zoho Books côté serveur.',
          es: 'Abre la segunda pestaña para revisar los registros webhooks idempotentes y la sincronización de Zoho Books en el servidor.',
        },
      },
    ],
  },
    smartdir: {
    brandName: {
      en: 'SmartDirectory AI Clone',
      ar: 'منصة دليل الأعمال الذكي',
      fr: 'Portail SmartDirectory AI',
      es: 'Portal SmartDirectory AI',
    },
    tagline: {
      en: 'Local Business Directory, Claim-a-Listing Portal & Monetization SaaS',
      ar: 'دليل الشركات المحلية وبوابة المطالبة بالقوائم والاشتراكات',
      fr: 'Annuaire local, revendication de fiches et monétisation SaaS',
      es: 'Directorio local, reclamo de fichas y monetización SaaS',
    },
    accentHex: '#10B981',
    defaultLang: 'en',
    preset: 'smartdir',
    itemLabel: {
      en: 'Business Listing / Category Entry',
      ar: 'قائمة شركة / تصنيف محلي',
      fr: 'Fiche entreprise / Catégorie',
      es: 'Ficha de negocio / Categoría',
    },
    actionLabel: {
      en: '+ Add / Claim Business Listing',
      ar: '+ إضافة / مطالبة بقائمة شركة',
      fr: '+ Ajouter / Revendiquer une fiche',
      es: '+ Agregar / Reclamar ficha',
    },
    showWebhooksTab: true,
    tourSteps: [
      {
        targetId: 'tour-header',
        title: {
          en: 'Next.js & Supabase Directory Architecture',
          ar: 'بنية الدليل على نيكست جي إس وسوبابيس',
          fr: 'Architecture Annuaire Next.js & Supabase',
          es: 'Arquitectura Directorio Next.js y Supabase',
        },
        script: {
          en: 'Welcome! This live staging engine demonstrates the core backend for your SmartDirectory.ai clone—built on Next.js, React, and Supabase with strict Row-Level Security.',
          ar: 'مرحباً! تستعرض هذه المعاينة الحية البنية الأساسية لمنصة الدليل المبنية على نيكست جي إس وسوبابيس.',
          fr: 'Bienvenue ! Cet aperçu démontre l’architecture complète de votre annuaire sur Next.js, React et Supabase avec sécurité RLS.',
          es: '¡Bienvenido! Esta vista previa muestra la arquitectura completa de tu directorio en Next.js, React y Supabase con seguridad RLS.',
        },
      },
      {
        targetId: 'tour-controls',
        title: {
          en: 'Visitor, Business Owner & Admin Roles',
          ar: 'صلاحيات الزوار وأصحاب الأعمال والمشرف',
          fr: 'Rôles Visiteur, Entreprise et Admin',
          es: 'Roles Visitante, Negocio y Admin',
        },
        script: {
          en: 'Switch between Client, Manager, and Admin at the top to test how business owners claim and edit their listings while your Admin team approves new submissions.',
          ar: 'بدّل بين الصلاحيات في الأعلى لاختبار مطالبة أصحاب الأعمال بقوائمهم واعتمادها من لوحة المشرف.',
          fr: 'Basculez entre les rôles en haut pour tester la revendication des fiches par les entreprises et la validation par l’administrateur.',
          es: 'Cambia entre los roles arriba para probar el reclamo de fichas por negocios y la aprobación del administrador.',
        },
      },
      {
        targetId: 'tour-operations',
        title: {
          en: 'Live Listings, Search, Filtering & CSV Export',
          ar: 'القوائم الحية والبحث والتصفية',
          fr: 'Fiches en direct, recherche et filtres',
          es: 'Fichas en vivo, búsqueda y filtros',
        },
        script: {
          en: 'Add or approve a business listing right here. Every listing writes to PostgreSQL with real-time search, status filtering, and one-click CSV lead export.',
          ar: 'أضف أو اعتمد قائمة شركة هنا مع بحث فوري وتصفية وتصدير بيانات العملاء بضغطة واحدة.',
          fr: 'Ajoutez ou approuvez une fiche entreprise ici avec recherche en direct, filtrage et export CSV des prospects.',
          es: 'Agrega o aprueba una ficha de negocio aquí con búsqueda en vivo, filtrado y exportación CSV.',
        },
      },
      {
        targetId: 'tour-tabs',
        title: {
          en: 'Featured Listing Plans & Stripe Webhooks',
          ar: 'خطط الترويج ومدفوعات سترايب',
          fr: 'Offres sponsorisées et webhooks Stripe',
          es: 'Planes destacados y webhooks de Stripe',
        },
        script: {
          en: 'Switch to the second tab to inspect idempotent Stripe payment logs—ready for recurring featured-listing subscriptions and AI lead upgrades.',
          ar: 'انتقل إلى التبويب الثاني لمعاينة سجلات سترايب الموثوقة الجاهزة لاشتراكات القوائم المميزة.',
          fr: 'Ouvrez le deuxième onglet pour voir les journaux Stripe idempotents prêts pour les abonnements de fiches sponsorisées.',
          es: 'Abre la segunda pestaña para revisar los registros Stripe idempotentes listos para suscripciones destacadas.',
        },
      },
    ],
  },
    lovablesec: {
    brandName: 'YouthSports Shield Audit',
    tagline: 'Supabase RLS, Tenant Isolation & Staging Sandbox Console',
    accentHex: '#059669',
    defaultLang: 'en',
    preset: 'enterprise',
    itemLabel: 'Security Finding & Policy Check',
    actionLabel: 'Verify Isolation',
    showWebhooksTab: true,
    tourSteps: [
      {
        targetId: 'tour-header',
        title: {
          en: 'Isolated Audit Workspace',
          ar: 'مساحة تدقيق معزولة',
          fr: 'Espace d’audit isolé',
          es: 'Espacio de auditoría aislado',
        },
        description: {
          en: 'Synthetic-only security console verifying multi-tenant isolation without touching production data.',
          ar: 'وحدة تحكم أمنية ببيانات اصطناعية للتحقق من عزل المستأجرين دون لمس الإنتاج.',
          fr: 'Console de sécurité synthétique vérifiant l’isolation multi-locataire sans toucher à la production.',
          es: 'Consola de seguridad sintética que verifica el aislamiento multiinquilino sin tocar producción.',
        },
      },
      {
        targetId: 'tour-controls',
        title: {
          en: 'Role-Based Access Simulation',
          ar: 'محاكاة الصلاحيات حسب الدور',
          fr: 'Simulation d’accès par rôle',
          es: 'Simulación de acceso por rol',
        },
        description: {
          en: 'Switch between Coach, Club Admin, and Anonymous roles to test Row-Level Security boundaries.',
          ar: 'بدّل بين أدوار المدرب ومدير النادي والمجهول لاختبار حدود أمان الصفوف.',
          fr: 'Basculez entre Coach, Admin Club et Anonyme pour tester les politiques RLS.',
          es: 'Cambia entre Entrenador, Admin de Club y Anónimo para probar los límites RLS.',
        },
      },
      {
        targetId: 'tour-operations',
        title: {
          en: 'Prioritized Evidence & Retest Queue',
          ar: 'سجل الأدلة وإعادة الاختبار',
          fr: 'Preuves priorisées et contre-audit',
          es: 'Evidencia priorizada y reprueba',
        },
        description: {
          en: 'Inspect severity-ranked RLS, RPC, and storage findings with immutable audit trail exports.',
          ar: 'افحص ثغرات الصلاحيات والدوال والتخزين مرتبة حسب الخطورة مع تصدير سجل التدقيق.',
          fr: 'Inspectez les failles RLS, RPC et stockage classées par gravité avec export d’audit.',
          es: 'Inspecciona hallazgos de RLS, RPC y almacenamiento por gravedad con exportación de auditoría.',
        },
      },
      {
        targetId: 'tour-tabs',
        title: {
          en: 'Egress & Webhook Sandbox Lock',
          ar: 'قفل الإشعارات والمدفوعات التجريبية',
          fr: 'Verrouillage des webhooks et sorties',
          es: 'Bloqueo de webhooks y salidas',
        },
        description: {
          en: 'Verify blocked live email, SMS, and Stripe calls inside the isolated Supabase staging clone.',
          ar: 'تأكد من حظر البريد والرسائل والمدفوعات الحية داخل بيئة الاختبار المعزولة.',
          fr: 'Vérifiez le blocage des e-mails, SMS et paiements réels dans le clone de test.',
          es: 'Verifica el bloqueo de correos, SMS y pagos reales en el clon aislado.',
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
