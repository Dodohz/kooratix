# ⚽ كورة لايف — تطبيق ويب رياضي متكامل

تطبيق ويب لعرض النتائج الحية، جداول الترتيب، الإحصائيات والتشكيلات لحظة بلحظة — مشابه في الأداء والمميزات لمواقع مثل **365Scores** و **Goal**.

بُني باستخدام **Next.js 14 (App Router) + TypeScript + Tailwind CSS** للفرونت إند، وطبقة **API Routes (Node.js)** للباك إند، مع **PostgreSQL/Supabase** للكاش الدائم والمفضلة، ويتكامل مع **api-football.com** للبيانات الحية.

---

## 🔑 أهم نقطة: اسم المفتاح للربط على Vercel

> **اسم المفتاح الذي تربطه في إعدادات Vercel هو:**
>
> ```
> API_FOOTBALL_KEY
> ```

ضع هذا المتغير في **Vercel → Project → Settings → Environment Variables** وألصق فيه مفتاحك من api-football.

> ⚠️ التطبيق يعمل بدون المفتاح في **وضع العرض التوضيحي** (بيانات وهمية). بمجرد إضافة `API_FOOTBALL_KEY` يتحول تلقائياً لجلب البيانات الحقيقية.

---

## 📁 هيكلية المجلدات (Folder Structure)

```
webapp/
├── src/
│   ├── app/                          # طبقة Next.js App Router
│   │   ├── layout.tsx                # التخطيط العام (RTL + خط Cairo)
│   │   ├── page.tsx                  # الصفحة الرئيسية (جارية + قادمة)
│   │   ├── globals.css               # أنماط Tailwind العامة
│   │   ├── icon.svg                  # أيقونة التطبيق
│   │   ├── match/[id]/page.tsx       # صفحة تفاصيل المباراة
│   │   └── api/                      # الباك إند (Node.js Serverless)
│   │       └── fixtures/
│   │           ├── live/route.ts     # GET /api/fixtures/live
│   │           ├── upcoming/route.ts # GET /api/fixtures/upcoming
│   │           └── [id]/route.ts     # GET /api/fixtures/:id (تفاصيل كاملة)
│   │
│   ├── components/                   # مكونات الواجهة (UI)
│   │   ├── Header.tsx
│   │   ├── LiveBadge.tsx
│   │   ├── MatchCard.tsx             # بطاقة مباراة واحدة
│   │   ├── LiveMatchesList.tsx       # ⭐ جدول المباريات الجارية (المطلوب)
│   │   ├── UpcomingMatchesList.tsx   # جدول المباريات القادمة
│   │   └── match/                    # مكونات صفحة التفاصيل
│   │       ├── MatchDetailView.tsx   # العرض الكامل + التبويبات
│   │       ├── EventsTab.tsx         # أحداث المباراة لحظة بلحظة
│   │       ├── StatisticsTab.tsx     # الإحصائيات
│   │       └── LineupsTab.tsx        # التشكيلة
│   │
│   ├── services/                     # طبقة الخدمات (الاتصال بالمصادر)
│   │   ├── apiFootball.ts            # ⭐ خدمة api-football + معالجة الأخطاء
│   │   └── mockData.ts               # بيانات وهمية لوضع العرض التوضيحي
│   │
│   ├── lib/                          # أدوات أساسية
│   │   ├── cache.ts                  # ⭐ نظام الكاش في الذاكرة (TTL)
│   │   ├── supabase.ts               # عميل Supabase
│   │   ├── supabaseCache.ts          # كاش دائم مشترك عبر PostgreSQL
│   │   └── utils.ts                  # دوال مساعدة (cn, تنسيق الوقت)
│   │
│   ├── hooks/
│   │   └── useFixtures.ts            # ⭐ Hooks الـ SWR للتحديث اللحظي
│   │
│   └── types/
│       └── football.ts              # تعريفات TypeScript لكل بيانات الـ API
│
├── supabase/
│   └── schema.sql                   # مخطط قاعدة البيانات (كاش + مفضلة)
│
├── .env.example                     # نموذج متغيرات البيئة (انسخه إلى .env.local)
├── vercel.json                      # إعدادات النشر على Vercel
├── next.config.mjs
├── tailwind.config.ts
├── tsconfig.json
└── package.json
```

---

## 🛠️ خدمة الاتصال بـ api-football (Service)

الملف: `src/services/apiFootball.ts`

أبرز ما تتضمنه طبقة **معالجة الأخطاء (Error Handling)**:

| الحالة | المعالجة |
|--------|----------|
| `401 / 403` | خطأ مفتاح غير صالح — **لا يُعاد المحاولة** |
| `429` | تجاوز حد الطلبات (Rate Limit) — **لا يُعاد المحاولة فوراً** |
| أخطاء الشبكة | **إعادة محاولة تلقائية** (حتى مرتين) مع تأخير تصاعدي |
| `Timeout` | عبر `AbortController` بعد 10 ثوانٍ |
| أخطاء منطقية (200 مع حقل `errors`) | تُكتشف وتُرمى كـ `ApiFootballError` |

كل نداء يمر عبر `cache.wrap()` تلقائياً، فلا يُرسل طلب للـ API إذا كانت النتيجة محفوظة وصالحة.

دعم نوعي اتصال عبر المتغير `API_FOOTBALL_HOST_TYPE`:
- `direct` → اتصال مباشر (header: `x-apisports-key`)
- `rapidapi` → عبر RapidAPI (headers: `x-rapidapi-key` + `x-rapidapi-host`)

---

## 💾 نظام الكاش (Caching) — تقليل تكلفة الـ API

طبقتان:

1. **كاش في الذاكرة** (`src/lib/cache.ts`) — سريع، لكل instance. مدد افتراضية:
   - مباريات جارية: `30s` · قادمة: `120s` · ترتيب/ثابت: `300s`
2. **كاش دائم عبر Supabase** (`src/lib/supabaseCache.ts`) — مشترك بين كل instances على Vercel (مهم لأن كل دالة Serverless لها ذاكرة منفصلة). يخزّن في جدول `api_cache`.

> النتيجة: حتى لو زار التطبيقَ آلافُ المستخدمين، عدد الطلبات الفعلية لـ api-football يبقى منخفضاً جداً.

---

## 🔄 التحديث اللحظي (Real-time Updates)

### الاستراتيجية المعتمدة: SWR Polling (الموصى بها)

الملف: `src/hooks/useFixtures.ts`

```ts
useSWR('/api/fixtures/live', fetcher, {
  refreshInterval: 15_000,    // إعادة جلب كل 15 ثانية
  revalidateOnFocus: true,    // تحديث عند عودة المستخدم للنافذة
  dedupingInterval: 5_000,    // منع الطلبات المكررة
})
```

| نوع البيانات | فترة التحديث |
|--------------|---------------|
| المباريات الجارية | 15 ثانية |
| تفاصيل مباراة جارية | 15 ثانية |
| المباريات القادمة | 60 ثانية |
| مباراة منتهية | بدون تحديث تلقائي |

**لماذا SWR Polling وليس WebSockets مباشرة؟**
- ✅ api-football **لا يوفّر WebSocket رسمياً**؛ البيانات تُجلب بالـ polling على أي حال.
- ✅ Vercel Serverless **لا يدعم اتصالات WebSocket طويلة الأمد** — غير مناسب لخادم socket دائم.
- ✅ الكاش لدينا يحمي حصة الـ API، فالـ polling آمن التكلفة.

### خيار WebSockets المتقدم (إن أردت لاحقاً)

إذا رغبت بتحديث لحظي حقيقي بدون polling من العميل:
1. أنشئ خادم WebSocket مستقلاً (مثل **socket.io**) على منصة تدعم الاتصالات الدائمة مثل **Railway / Render / Fly.io** (وليس Vercel).
2. يقوم هذا الخادم بـ polling مركزي واحد لـ api-football ثم **يبثّ** التغييرات لكل العملاء عبر `socket.emit('fixture:update', data)`.
3. في الفرونت إند استبدل `useSWR` بـ `useEffect + socket.on('fixture:update', ...)`.

> هذا يقلل الطلبات لطلب واحد مركزي مهما بلغ عدد المستخدمين، لكنه يضيف بنية تحتية إضافية.

---

## 🚀 خطوات النشر على Vercel

1. ارفع المشروع إلى مستودع GitHub.
2. في [vercel.com](https://vercel.com) اختر **New Project** ثم استورد المستودع (سيكتشف Next.js تلقائياً).
3. في **Settings → Environment Variables** أضف المتغيرات التالية:

   | اسم المفتاح | القيمة | إلزامي؟ |
   |-------------|--------|---------|
   | `API_FOOTBALL_KEY` | مفتاحك من api-football | ✅ **نعم (أهم مفتاح)** |
   | `API_FOOTBALL_BASE_URL` | `https://v3.football.api-sports.io` | اختياري |
   | `API_FOOTBALL_HOST_TYPE` | `direct` أو `rapidapi` | اختياري |
   | `NEXT_PUBLIC_SUPABASE_URL` | رابط مشروع Supabase | للكاش الدائم |
   | `NEXT_PUBLIC_SUPABASE_ANON_KEY` | المفتاح العام | للكاش الدائم |
   | `SUPABASE_SERVICE_ROLE_KEY` | مفتاح الخدمة | للكاش الدائم |

4. اضغط **Deploy**. انتهى! ✅

---

## 💻 التشغيل المحلي

```bash
# 1) ثبّت الحزم
npm install

# 2) جهّز متغيرات البيئة
cp .env.example .env.local
# عدّل .env.local وأضف API_FOOTBALL_KEY (اختياري — يعمل بدونه بوضع تجريبي)

# 3) شغّل التطوير
npm run dev      # http://localhost:3000

# أوامر أخرى
npm run build        # بناء الإنتاج
npm run start        # تشغيل الإنتاج
npm run type-check   # فحص الأنواع
```

---

## 🧩 نقاط النهاية (API Endpoints)

| الطريقة | المسار | الوصف |
|---------|--------|-------|
| `GET` | `/api/fixtures/live` | المباريات الجارية الآن |
| `GET` | `/api/fixtures/upcoming?count=20` | المباريات القادمة |
| `GET` | `/api/fixtures/:id` | تفاصيل مباراة (نتيجة + أحداث + إحصائيات + تشكيلة) |

> هذه الطبقة تعمل كوسيط آمن: المفتاح يبقى في الخادم ولا يصل المتصفح أبداً.

---

## 🧱 التقنيات

- **Next.js 14** (App Router) + **TypeScript**
- **Tailwind CSS** (تصميم تجاوبي + دعم RTL وخط Cairo)
- **SWR** للتحديث اللحظي والكاش في العميل
- **Supabase / PostgreSQL** للكاش الدائم والمفضلة
- **api-football v3** لمصدر البيانات الرياضية
