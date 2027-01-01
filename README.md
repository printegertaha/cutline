# Cutline — الدليل الكامل للمشروع

منصة تصفح واكتشاف أفلام ومسلسلات مبنية بـ **Next.js 16** و **React 19** و **Tailwind CSS 4** ومعتمدة على **TMDB API** — بدون تسجيل دخول وبدون استضافة أي ملفات فيديو.

> الملف ده مكتوب كـ **مرجع كامل ليك** عشان تكون فاهم كل تفصيلة في المشروع، مكان كل ملف، وإزاي كل ميزة بتشتغل لو اتسألت فيها في أي انترفيو أو نقاش تقني.

---

## 1. فكرة المشروع ببساطة

- **Cutline** موقع استكشاف وفلترة وبحث للأفلام والمسلسلات والنجوم.

- **مفيش تسجيل دخول** ولا قاعدة بيانات (Backend DB) — أي قائمة خاصة بالمستخدم بتتحفظ محلياً في المتصفح (`localStorage`).
- **مفيش بث ولا تحميل أفلام** — الموقع بيعرض البيانات الرسمية فقط من **TMDB API**، والإعلانات بتشتغل من **YouTube Embed** الرسمي.
- **بيدعم لغتين**: عربي (**RTL**) وإنجليزي (**LTR**) — وكل المحتوى بيتجلب من TMDB بنفس اللغة المختارة.

---

## 2. التقنيات المستخدمة وليه اخترناها

| التقنية | استخدامها في المشروع |
| :--- | :--- |
| **Next.js 16 (App Router)** | تقسيم الصفحات، الـ Routing، تشغيل السيرفر (`Server Components`)، و **Route Handlers** للـ API. |
| **Cache Components (`"use cache"`)** | تخزين نتائج TMDB مؤقتاً في السيرفر عشان الموقع يفتح بسرعة ويقلل الضغط على الـ API. |
| **React 19** | بناء الواجهة التفاعلية، `useState` / `useEffect` / `useTransition` / `useContext`. |
| **Tailwind CSS 4** | تنسيق سريع ومتجاوب مع كل الشاشات (موبايل / تابلت / ديسكتوب). |
| **TMDB API** | المصدر الرسمي لكل بيانات الأفلام، المسلسلات، الحلقات، الصور، الشعارات، الممثلين، والمراجعات. |
| **YouTube No-Cookie Embed** | تشغيل التريلرز داخل الموقع بدون خروج المستخدم. |
| **Native `<dialog>`** | للنوافذ المنبثقة (البحث، المعاينة السريعة، التريلر) بدل مكتبات خارجية تقيلة. |
| **lucide-react** | الأيقونات. |
| **next/font/google** | تحميل الخطوط: `Cairo` (عربي)، `Outfit` (إنجليزي)، و `JetBrains Mono` (أرقام/تقييمات). |

---

## 3. خريطة الملفات (إيه موجود فين؟)

### أ) الصفحات (`app/`)
- [app/layout.js](app/layout.js): **الهيكل العام** لكل صفحات الموقع — فيه الخطوط، `CutlineProvider`، `IntroSplash`، `Navbar`، `Footer`، والنوافذ المنبثقة (`SearchModal`، `QuickViewModal`، `TrailerModal`).
- [app/globals.css](app/globals.css): **الألوان والتصميم العام**، أنيميشن الـ Intro، الـ Skeleton shimmer، شريط التمرير، تنسيق `<dialog>`، وتنسيق الـ Marquee بتاع لوجوهات التقنيات.
- [app/page.js](app/page.js): **الصفحة الرئيسية (`/`)** — بتجيب الداتا على السيرفر من `getHomeData()` وتعرضها بـ `<Suspense>` مع `HomePageSkeleton`.
- [app/browse/page.js](app/browse/page.js): **صفحة التصفح والفلترة (`/browse`)** للأفلام والمسلسلات.
- [app/search/page.js](app/search/page.js): **صفحة البحث الكاملة (`/search`)**.
- [app/title/[type]/[id]/page.js](app/title/[type]/[id]/page.js): **صفحة تفاصيل الفيلم أو المسلسل** (مثلاً `/title/movie/693134` أو `/title/tv/1399`).
- [app/person/[id]/page.js](app/person/[id]/page.js): **صفحة الفنان / المخرج**.
- [app/watchlist/page.js](app/watchlist/page.js): **صفحة قائمتي وسجل التصفح**.
- [app/about/page.js](app/about/page.js): **صفحة عن الموقع والمبرمج وإخلاء المسؤولية**.
- [app/icon.svg](app/icon.svg): أيقونة المتصفح (Favicon).

### ب) الـ API Routes (`app/api/`) — ليه عملناها؟
كل طلبات المتصفح لـ TMDB بتعدي من هنا عشان **الـ Token بتاع TMDB يفضل في السيرفر (`.env`) وما يتسربش أبداً في المتصفح**:
- `/api/discover`: بيجيب نتائج الفلترة (النوع، التصنيف، السنة، التقييم، اللغة، الترتيب، ورقم الصفحة).
- `/api/search`: البحث المباشر في الأفلام والمسلسلات والممثلين.
- `/api/details`: تفاصيل عمل معين (عشان `QuickViewModal` وجلب التريلر من الكارت).
- `/api/season`: حلقات موسم معين من مسلسل (بتتجلب فقط لما المستخدم يضغط على الموسم).
- `/api/genres`: قائمة التصنيفات (Genres).
- `/api/trending-searches`: الأعمال الرائجة اللي بتظهر أول ما تفتح نافذة البحث.

### ج) المكتبات والمساعدات (`lib/`)
- [lib/tmdb.js](lib/tmdb.js): **المخ بتاع الداتا** — كل دوال الاتصال بـ TMDB مع `"use cache"` و `cacheLife`، وتنسيق البيانات (`normalizeItem`) لتخفيف حجمها، ودمج fallback إنجليزي لو الوصف أو الصورة ناقصة بالعربي.
- [lib/i18n.js](lib/i18n.js): **قاموس الترجمة** (عربي / إنجليزي) لكل نصوص الواجهة.
- [lib/format.js](lib/format.js): دوال خفيفة لتنسيق المدة (`2 س 15 د`)، الميزانية/الإيرادات بالدولار، والسنة.
- [lib/dialog.js](lib/dialog.js): مساعدات للـ `<dialog>` الأصلي (قفل ناعم + fallback للنقر خارج النافذة في المتصفحات القديمة).
- [lib/getServerLang.js](lib/getServerLang.js): بيقرأ لغة المستخدم من الكوكي `cutline_lang` على السيرفر.

### د) المكونات (`components/`)
- [CutlineProvider.jsx](components/CutlineProvider.jsx): **الـ State العام** للموقع كله (`Context`): اللغة، قائمتي (`watchlist`)، سجل التصفح (`recent`)، حالة فتح البحث/المعاينة/التريلر، وإشعارات الـ Toast.
- [IntroSplash.jsx](components/IntroSplash.jsx): شاشة البداية وقت الفتح أو الريلود، وبتشتغل كمان وقت تبديل اللغة بحد أقصى ثانيتين.
- [Navbar.jsx](components/Navbar.jsx): الناف بار العلوي (تحديد الصفحة النشطة بدقة عبر `usePathname` + `useSearchParams`، زر البحث `Ctrl+K`، زر تغيير اللغة، وقائمة الموبايل).
- [CutlineLogo.jsx](components/CutlineLogo.jsx): عرض اسم الموقع `CUTLINE`.
- [Footer.jsx](components/Footer.jsx): الفوتر البسيط بروابط سريعة وإخلاء مسؤولية.
- [HeroBillboard.jsx](components/HeroBillboard.jsx): البانر الرئيسي المتغير تلقائياً مع شعارات الأعمال الشفافة، مؤشر التقدم، زر إيقاف/تشغيل، وأزرار الإعلان والتفاصيل وقائمتي.
- [Top10Rail.jsx](components/Top10Rail.jsx): صف أفضل 10 بأرقام عملاقة مفرغة (`-webkit-text-stroke`).
- [MediaRail.jsx](components/MediaRail.jsx): الصفوف الأفقية القابلة للسحب مع أسهم تنقل متوافقة مع RTL/LTR.
- [MovieCard.jsx](components/MovieCard.jsx): كارت الفيلم/المسلسل مع hover تفاعلي وأزرار سريعة (إعلان / إضافة لقائمتي / معاينة).
- [BrowseClient.jsx](components/BrowseClient.jsx): صفحة الفلترة الكاملة — الـ URL هو المصدر الوحيد للفلاتر (`?type=movie&genre=28&page=2`)، بانل الفلاتر مقفول افتراضياً ويقفل تلقائي لما تدوس بره أو تسكرول لتحت.
- [CustomSelect.jsx](components/CustomSelect.jsx): قوائم منسدلة مخصصة بألوان الموقع بدل `<select>` الافتراضي بتاع المتصفح.
- [PaginationBar.jsx](components/PaginationBar.jsx): شريط التنقل بين الصفحات (`السابقة`، أرقام الصفحات، `…`، `التالية`).
- [SearchModal.jsx](components/SearchModal.jsx): نافذة البحث السريع (`Ctrl+K` / `⌘K`) مع debounce `240ms` وتقفل تلقائياً لما الـ URL يتغير.
- [SearchPageClient.jsx](components/SearchPageClient.jsx): صفحة البحث الكاملة بتبويبات (الكل / أفلام / مسلسلات / فنانون) و Pagination.
- [QuickViewModal.jsx](components/QuickViewModal.jsx): نافذة المعاينة السريعة عند الضغط على أيقونة Info على الكارت.
- [TrailerModal.jsx](components/TrailerModal.jsx): مشغل إعلانات YouTube مع التبديل بين أكتر من فيديو.
- [TitleDetailClient.jsx](components/TitleDetailClient.jsx): صفحة التفاصيل الكاملة (القصة، حلقة التقييم، تبويبات، مواسم وحلقات مع كاش لكل موسم، الطاقم، الصور مع Lightbox، المراجعات، منصات العرض، وأجزاء السلسلة).
- [PersonClient.jsx](components/PersonClient.jsx): صفحة الفنان مع حساب العمر وفلترة أعماله.
- [AboutClient.jsx](components/AboutClient.jsx): صفحة عن الموقع وإخلاء المسؤولية وكارت المبرمج وشريط لوجوهات التقنيات المتحرك.
- [Skeletons.jsx](components/Skeletons.jsx): كل أشكال الـ Skeleton Loading.

---

## 4. إزاي الداتا بتتخزن وبتتنقل؟

1. **بيانات الأفلام والمسلسلات**: بتيجي من **TMDB API** ومخزنة مؤقتاً في السيرفر باستخدام `"use cache"` و `cacheLife('hours' | 'days' | 'minutes')` + هيدرات `Cache-Control` في `/api/*`.
2. **قائمتي (`watchlist`)**: متخزنة في المتصفح جوه `localStorage` بمفتاح `cutline_watchlist_v1`.
3. **تصفحتها مؤخراً (`recent`)**: متخزنة في `localStorage` بمفتاح `cutline_recent_v1` (آخر 18 عمل فقط).
4. **اللغة (`ar` / `en`)**: متخزنة في `cookie` باسم `cutline_lang` (عشان السيرفر يقدر يقرأها) وفي `localStorage`.
5. **الفلاتر ورقم الصفحة في `/browse`**: متخزنة في **رابط الصفحة (URL query params)** — فلو عملت Refresh أو بعت اللينك لصاحبك هيفتح على نفس الفلتر ونفس الصفحة بالظبط.

---

## 5. تفاصيل مهمة ممكن تتسأل فيها (Q&A)

**س: شعارات الأفلام (الخطوط المميزة) معمولة إزاي؟**
> مش خطوط مكتوبة بالـ CSS، دي **صور شفافة (`PNG`/`SVG`)** بتيجي رسمياً من TMDB عبر `append_to_response=images` (`images.logos`). لو العمل ملوش شعار، بنعرض اسمه تلقائياً بالخط العادي للموقع (`Cairo` أو `Outfit`).

**س: ليه استخدمت `app/api/*` ومكلمتش TMDB من المتصفح مباشرة؟**
> عشان **الأمان**: الـ `TMDB_READ_ACCESS_TOKEN` يفضل في السيرفر جوه `.env` وما يظهرش في كود المتصفح أو Network tab.

**س: إزاي بتضمن إن تغيير اللغة ما يعملش لغبطة في الاتجاه؟**
> بنحط `setLangState(next)` و `router.refresh()` جوه **`useTransition`** واحدة في `CutlineProvider`، وبنعرض شاشة `IntroSplash` لحد ما الترجمة والداتا الجديدة تجهز (بحد أقصى **ثانيتين** لو حصل أي تأخير في الشبكة).

**س: إزاي البحث سريع ومش بيعمل ضغط على الـ API؟**
> مستخدمين **Debounce (`240ms`)** مع **`AbortController`** — يعني لو كتبت بسرعة، أي طلب قديم بيتلغي ومش بيتبعت طلب جديد إلا لما تقف لحظة.

**س: إيه فايدة `use cache` و `Suspense`؟**
> `use cache` بتخلي الصفحات والـ APIs ترد أسرع بكتير لأن نفس البيانات بتتعاد استخدامها بدل ما تتطلب من TMDB كل ثانية. و `<Suspense>` بتخلي الصفحة تفتح فوراً بـ **Skeleton Loading** لحد ما الداتا توصل.

**س: إيه هو Fallback الإنجليزي؟**
> أحياناً TMDB ما بيبقاش فيه وصف عربي لبعض الأعمال، ففي `lib/tmdb.js` بنجيب نسخة إنجليزي ونستخدم وصفها أو خلفيتها لو العربي فاضي، عشان الصفحة عمرها ما تبان ناقصة.

---

## 6. التشغيل محلياً والرفع على Vercel

```bash
npm install
npm run dev
```

متغيرات البيئة المطلوبة في `.env` (وفي إعدادات **Vercel → Environment Variables**):

```env
TMDB_READ_ACCESS_TOKEN=your_tmdb_read_access_token
TMDB_API_KEY=your_tmdb_api_key
```

---

## 7. إخلاء مسؤولية

Cutline مشروع عرض وتصفح فقط (Portfolio). الموقع لا يستضيف أو يبث أي ملفات فيديو أو روابط مخالفة، ويعتمد بالكامل على البيانات الرسمية من TMDB API وروابط YouTube للإعلانات.

## المطوّر

**طه إبراهيم** — مبرمج ويب (Front-End) من مصر
- Instagram: [@t2tae](https://instagram.com/t2tae)
- WhatsApp: [+20 120 292 7710](https://wa.me/201202927710)
