export interface DemoConfig {
  brandName: string;
  brandNameAr: string;
  taglineEn: string;
  taglineAr: string;
  accentHex: string;
  defaultLang: 'en' | 'ar';
  preset: string;
  itemLabelEn: string;
  itemLabelAr: string;
  actionLabelEn: string;
  actionLabelAr: string;
  showWebhooksTab: boolean;
}

export const DEMO_CONFIG: DemoConfig = {
  brandName: 'NexusFlow Portal',
  brandNameAr: 'بوابة نيكسوس فلو',
  taglineEn: 'Real-Time Operations, Bilingual RTL & Automated Settlements',
  taglineAr: 'إدارة العمليات الفورية والواجهات العربية والتسويات الآلية',
  accentHex: '#059669',
  defaultLang: 'en',
  preset: 'general',
  itemLabelEn: 'Active Request / Record',
  itemLabelAr: 'الطلب / السجل النشط',
  actionLabelEn: '+ Add New Entry',
  actionLabelAr: '+ إضافة سجل جديد',
  showWebhooksTab: true,
};
