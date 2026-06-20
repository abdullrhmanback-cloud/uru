export const IRAQI_PROVINCES = [
  'بغداد',
  'البصرة',
  'نينوى',
  'أربيل',
  'النجف',
  'كربلاء',
  'الأنبار',
  'ديالى',
  'ذي قار',
  'كركوك',
  'بابل',
  'واسط',
  'صلاح الدين',
  'القادسية',
  'ميسان',
  'المثنى',
  'دهوك',
  'السليمانية',
] as const

export type IraqiProvince = (typeof IRAQI_PROVINCES)[number]

export const JOB_SPECIALTIES = [
  'مصور فوتوغرافي',
  'مونتير فيديو',
  'مصمم جرافيك',
  'مصمم موشن غرافيك',
  'مصور سينمائي',
  'مدير تصوير',
  'كاتب محتوى',
  'مدير إعلانات ممولة',
  'مطور واجهات أمامية',
] as const

export type JobSpecialty = (typeof JOB_SPECIALTIES)[number]

export const WHATSAPP_TEMPLATE = (jobTitle: string) =>
  `مرحباً، أنا مهتم بفرصة العمل المنشورة (${jobTitle}). هل يمكنني معرفة المزيد من التفاصيل؟`
