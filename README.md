# URU

منصة توظيف "صفر احتكاك" للمبدعين العراقيين — بدون حسابات، بدون تسجيل دخول، تواصل مباشر عبر واتساب.

## التقنيات

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Supabase (Postgres + RLS)
- IBM Plex Sans Arabic / Plus Jakarta Sans عبر `next/font/google`

## الإعداد

### 1. تثبيت الحزم

```bash
npm install
```

### 2. متغيرات البيئة

انسخ `.env.local.example` إلى `.env.local` وعبّئ بيانات مشروع Supabase الخاص بك:

```bash
cp .env.local.example .env.local
```

```
NEXT_PUBLIC_SUPABASE_URL=https://YOUR_PROJECT.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR_ANON_PUBLIC_KEY
```

استخدم مفتاح **anon/public** فقط. لا تستخدم `service_role` في هذا التطبيق إطلاقاً —
كل عمليات الكتابة محمية بسياسات RLS الموجودة في `supabase/schema.sql`.

### 3. قاعدة البيانات

1. في لوحة Supabase: **Database → Extensions** وفعّل `pg_cron`.
2. افتح **SQL Editor** ونفّذ كامل محتوى `supabase/schema.sql` مرة واحدة.

هذا الملف ينشئ:
- جدول `jobs` مع قيود تحقق (`check`) على طول النص وصيغة رقم الهاتف العراقي.
- تفعيل RLS، مع سياسة `INSERT` عامة وسياسة `SELECT` محصورة بآخر 30 يوماً فقط.
- دالة وجدولة `pg_cron` يومية تحذف أي وظيفة تجاوزت 30 يوماً نهائياً.

لا توجد سياسات `UPDATE` أو `DELETE` لدور `anon`، أي أن RLS يرفضهما تلقائياً — لا يمكن لأي طرف خارجي تعديل أو حذف وظيفة بعد نشرها.

### 4. التشغيل محلياً

```bash
npm run dev
```

افتح `http://localhost:3000`.

## بنية المشروع

```
app/
  layout.tsx          الـ root layout، الخطوط، RTL، سكربت تهيئة الثيم
  globals.css          نظام التصميم الكامل (الألوان، الأنماط، الانتقالات)
  page.tsx             الصفحة الرئيسية (الهبوط)
  jobs/page.tsx         صفحة الوظائف (Server Component يجلب البيانات)
  post-job/page.tsx      صفحة نشر وظيفة جديدة

components/
  theme-provider.tsx     سياق الوضع الداكن/الفاتح
  theme-toggle.tsx        مفتاح تبديل الثيم
  job-feed-client.tsx     البحث + الفلترة + تقسيم نشط/أرشيف
  job-card.tsx            بطاقة الوظيفة
  whatsapp-button.tsx      زر التقديم — يبني رابط واتساب فقط عند الضغط الحقيقي
  job-form.tsx            نموذج نشر الوظيفة الديناميكي

lib/
  supabase/client.ts       عميل Supabase للمتصفح (anon key)
  supabase/server.ts        عميل Supabase لمكونات السيرفر
  constants.ts             المحافظات العراقية، التخصصات، قالب رسالة واتساب
  validation.ts             تحقق وتطبيع رقم الهاتف العراقي + تعقيم النصوص
  obfuscate.ts              تعمية رقم الهاتف قبل إرساله إلى المتصفح

types/job.ts                تعريفات TypeScript

supabase/schema.sql          مخطط قاعدة البيانات الكامل
```

## حماية أرقام واتساب من السكرابرز

رقم الهاتف لا يصل إلى المتصفح كنص خام أبداً:

1. في `app/jobs/page.tsx` (Server Component)، يتم تعمية كل رقم بدالة `obfuscatePhone` قبل تمريره إلى المكوّن العميل.
2. لا يوجد أي `href="https://wa.me/..."` ولا أي نص هاتف ظاهر في الـ HTML المُولَّد.
3. زر "تقديم عبر واتساب" يستخدم `onClick` فقط — يفكّ تعمية الرقم، يبني رابط `wa.me` مع رسالة جاهزة مُرمَّزة، ثم يفتحه — كل ذلك في لحظة الضغط الحقيقي فقط.
4. عند انتقال الوظيفة إلى الأرشيف (بعد 14 يوماً)، يُحذف زر واتساب بالكامل من DOM، ولا يُخفى بـ CSS فقط.

هذه التعمية ليست تشفيراً أمنياً، بل طبقة عملية لإيقاف السكرابرز التي تبحث عن أنماط أرقام أو روابط "wa.me" داخل الكود المصدري الثابت للصفحة.

---

Developed by Abdulrahman Falah
