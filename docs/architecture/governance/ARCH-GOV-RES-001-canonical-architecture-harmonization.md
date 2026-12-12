# ARCH-GOV-RES-001 — پیشنهاد رسمی یکپارچه‌سازی Canon معماری AFAGHX

- **شناسه:** ARCH-GOV-RES-001
- **عنوان:** Canonical Architecture Harmonization
- **وضعیت:** SUPERSEDED — پیشنهاد تاریخی؛ مرجع جاری تصمیم‌گیری PR #301 و سند ARCH-CANON-LOCK-001 است
- **نسخه:** 0.1
- **دامنه:** کل مخزن `afaghx-afaghx/platform`
- **شاخه تهیه:** `feat/accounting-adr-003-multibasis-ledger`
- **نوع تغییر:** پیشنهاد حاکمیتی؛ غیر اجرایی و بدون تغییر Canon فعلی
- **مرجع بازبینی:** Architecture / Core، Engineering / GitHub، AI Engineering، Governance / Evidence / Operations
- **وابستگی:** `docs/architecture/adr/ADR-001-canonical-architecture-baseline.md`، `AGENTS.md`، `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md`


> **تعیین تکلیف در 2026-12-12 — SUPERSEDED / HISTORICAL ONLY**
>
> این پیشنهاد در زمان تهیه، بر مبنای شواهد موجود در شاخه حسابداری نوشته شد. پس از آن، تصمیم صریح مالک پروژه درباره مدل یازده‌بخشی در PR [#301](https://github.com/afaghx-afaghx/platform/pull/301) و سند `docs/architecture/ARCH-CANON-LOCK-001.md` ثبت شد. بنابراین پیشنهاد قبلی این سند برای حفظ پنج لایه runtime و طبقه‌بندی یازده عنوان به‌عنوان Views دیگر مبنای اقدام نیست و نباید به‌عنوان تصمیم جاری استفاده شود.
>
> **مرجع جاری:** Master Architecture v2.0 و PR #301 با وضعیت باز/Draft. این ثبت، تصویب رسمی چهارگانه را جعل یا جایگزین نمی‌کند؛ تا زمان ثبت Review/Approvalهای معتبر، وضعیت تصویب حاکمیتی همچنان PENDING است.
>
> **اثر:** این سند صرفاً برای حفظ تاریخچه و قابلیت ممیزی نگهداری می‌شود. هیچ تغییری در Canon، Main یا مجوز اجرای Accounting/PostgreSQL ایجاد نمی‌کند. PR #301 باید مرجع اصلی ادامه بررسی Canon باشد.

---
## 1. خلاصه تصمیم پیشنهادی

سه سند مرجع فعلی، سه توصیف متفاوت از ساختار معماری ارائه می‌کنند:

1. ADR-001 پنج لایه اصلی را Canonical baseline معرفی کرده است.
2. AGENTS.md معماری هفت‌لایه را Canonical می‌خواند.
3. AFX-MASTER-ARCH-001 v2.0 یازده بخش/لایه معماری را در سندی با ادعای Constitutional Authority تعریف می‌کند.

این تفاوت‌ها بدون تعیین رابطه دقیق، باعث می‌شوند تیم‌ها یک واژه «لایه» را برای مفاهیم ناهمگون به‌کار ببرند. این سند پیشنهاد می‌کند مفاهیم از هم تفکیک شوند و یک سلسله‌مراتب واحد و قابل ممیزی به وجود آید.

**پیشنهاد اصلی:**

- `AFX-MASTER-ARCH-001 v2.0` مرجع قانون اساسی معماری باقی بماند، مشروط به تأیید رسمی Architecture Governance و ثبت نسخه/شناسه دقیق آن در رجیستری معماری.
- پنج لایه ADR-001 به‌عنوان **Primary Runtime / Product Architecture Layers** حفظ شوند.
- هفت عنوان AGENTS.md به‌عنوان **Architecture Responsibility Strata** یا نمای مسئولیت‌های اجرایی تعریف شوند؛ Infrastructure و Engineering & Governance لایه‌های وابستگی کسب‌وکار نیستند و جهت dependency را تغییر نمی‌دهند.
- یازده بخش Master Architecture به‌عنوان **Architecture Domains / Views** طبقه‌بندی شوند، نه یازده لایه هم‌سطح runtime.
- هر سند پایین‌دستی موظف باشد نوع طبقه‌بندی خود را صریحاً اعلام کند و از کاربرد مبهم واژه Layer اجتناب کند.

این پیشنهاد تا زمان تصویب، هیچ سند Accepted یا Canon فعلی را خودکار اصلاح یا لغو نمی‌کند.

## 2. شواهد و وضعیت موجود

### 2.1 ADR-001

`docs/architecture/adr/ADR-001-canonical-architecture-baseline.md`

- Status: Accepted
- Date: 2026-09-05
- Decision owner: AFAGHX Architecture Governance
- Canonical baseline:

```text
AFX-CORE → AFX-PLATFORM → DOMAIN → INTELLIGENCE → EXPERIENCE
```

- Dependency direction:

```text
EXPERIENCE → PLATFORM / DOMAIN → CORE
INTELLIGENCE → approved contracts / events / data products
```

این سند مرجع اصلی پنج‌لایه را تصویب کرده است، اما رابطه آن را با Infrastructure، Engineering & Governance، Integration، Cross-Cutting و Data Governance به‌صورت کامل تعیین نکرده است.

### 2.2 AGENTS.md

`AGENTS.md`

هفت عنوان را Canonical معرفی می‌کند:

1. AFX-CORE
2. AFX-PLATFORM
3. DOMAIN
4. INTELLIGENCE
5. EXPERIENCE
6. INFRASTRUCTURE
7. ENGINEERING & GOVERNANCE

همچنین dependency direction و قواعد غیرقابل مذاکره را تعریف می‌کند. مسئله این است که دو عنوان آخر از نظر ماهیت با پنج لایه اول یکسان نیستند: Infrastructure بستر پشتیبان همه لایه‌هاست و Engineering & Governance مجموعه کنترل‌ها و شواهد تغییر آن‌هاست.

### 2.3 AFX-MASTER-ARCH-001 v2.0

`docs/architecture/AFX-MASTER-ARCH-001-v2.0.md`

- Status: FINAL / CONSTITUTIONAL
- Effective Date: 2026-09-14
- Authority: Architecture + Engineering + Runtime + Security + Governance + Evidence

این سند صریحاً خود را مرجع قانون اساسی معماری معرفی می‌کند و یازده بخش را فهرست می‌کند:

1. AFX-CORE
2. STAKEHOLDERS
3. BUSINESS DOMAINS
4. DATA & INTELLIGENCE
5. AFX-EXPERIENCE
6. INFRASTRUCTURE
7. ENGINEERING & GOVERNANCE
8. INTEGRATION & ECOSYSTEM
9. CROSS-CUTTING CONCERNS
10. DATA GOVERNANCE & MASTER DATA
11. LIFECYCLE & EVOLUTION

همین سند در بخش 26 مقرر می‌کند تغییرات معماری مهم ADR داشته باشند و تغییرات قانون اساسی نیازمند بازبینی چهار تیم باشند.

## 3. ریشه تعارض

این سه سند الزاماً سه معماری ناسازگار را توصیف نمی‌کنند؛ اما از اصطلاح Layer برای دسته‌بندی‌های متفاوت استفاده می‌کنند:

- پنج‌لایه: عمدتاً لایه‌های اصلی runtime و محصول.
- هفت‌لایه: پنج لایه اصلی به‌اضافه زیرساخت و مهندسی/حاکمیت.
- یازده‌بخشی: لایه‌های اصلی، ذی‌نفعان، یکپارچه‌سازی، داده، نگرانی‌های فراگیر و چرخه عمر را در یک فهرست ترکیب می‌کند.

بنابراین مسئله اصلی، فقدان Taxonomy رسمی و رابطه تقدم/تکمیل اسناد است؛ نه ضرورتاً رد یکی از مدل‌ها.

## 4. گزینه‌های بررسی‌شده

### گزینه A — انتخاب پنج لایه و حذف مدل‌های دیگر

**مزایا:** سادگی، جهت وابستگی روشن و انطباق با ADR-001.

**معایب:** پوشش ناکافی مسئولیت‌های زیرساخت، حاکمیت، یکپارچه‌سازی و داده به‌عنوان views رسمی؛ حذف مفاهیم مهم Master Architecture.

**نتیجه:** توصیه نمی‌شود.

### گزینه B — انتخاب هفت لایه به‌عنوان تنها Canon

**مزایا:** پوشش مسئولیت‌های مهندسی و زیرساخت.

**معایب:** خطر تلقی Infrastructure و Engineering & Governance به‌عنوان لایه‌های هم‌نوع با Domain و ایجاد ابهام در dependency direction؛ عدم تعیین جایگاه یازده بخش Master Architecture.

**نتیجه:** بدون بازتعریف taxonomy توصیه نمی‌شود.

### گزینه C — انتخاب یازده لایه هم‌سطح

**مزایا:** پوشش گسترده قابلیت‌ها و دغدغه‌های کلان.

**معایب:** ذی‌نفعان، Integration، Cross-Cutting و Lifecycle همگی لزوماً لایه runtime نیستند؛ قرار دادن آن‌ها در زنجیره dependency می‌تواند مدل را مبهم و غیرقابل آزمون کند.

**نتیجه:** توصیه نمی‌شود.

### گزینه D — Canon چندنمایی با طبقه‌بندی صریح

**مزایا:**
- حفظ پنج لایه اصلی runtime؛
- حفظ پوشش مسئولیت‌های زیرساخت و حاکمیت؛
- حفظ یازده حوزه معماری به‌عنوان views/domains؛
- جلوگیری از dependency اشتباه؛
- امکان نگاشت هر تصمیم و کنترل به مالک مشخص.

**معایب:**
- نیازمند اصلاح مستندات و ساخت Architecture Registry؛
- نیازمند بازبینی چهارگانه و تست/لینت مستندات برای جلوگیری از drift.

**نتیجه:** گزینه منتخب پیشنهادی.

## 5. مدل Canon پیشنهادی

### 5.1 Primary Runtime / Product Layers

این پنج لایه، زنجیره اصلی ساخت و اجرای قابلیت‌های محصول را تشکیل می‌دهند:

1. **AFX-CORE** — هویت، احراز هویت، مجوز، سازمان، عضویت، Tenant Context، RBAC، Policy و primitiveهای اعتماد.
2. **AFX-PLATFORM** — Gateway، API، Event، Queue، Workflow، Search، Storage، Notification، Integration و قابلیت‌های مشترک پلتفرم.
3. **DOMAIN** — قابلیت‌های کسب‌وکار با مالکیت داده و قواعد مستقل.
4. **INTELLIGENCE** — Data Platform، Analytics، BI و AI مصرف‌کننده داده و قراردادهای حکمرانی‌شده.
5. **EXPERIENCE** — Web، Mobile، Admin و سایر تجربه‌های کاربری.

### 5.2 Dependency Direction

جهت مجاز وابستگی و جریان درخواست به‌صورت زیر حفظ شود:

```text
EXPERIENCE
    ↓
AFX-PLATFORM / DOMAIN (through approved contracts)
    ↓
AFX-CORE (canonical security and core contracts)
```

و برای Intelligence:

```text
INTELLIGENCE
    ↓
Approved APIs / Events / Governed Data Products
```

قواعد تکمیلی:
- CORE به Domain یا Experience وابسته نمی‌شود.
- Domain به persistence دامنه دیگر دسترسی مستقیم ندارد.
- Experience مستقیماً به پایگاه داده Core یا Domain وصل نمی‌شود.
- Gateway مرز ورودی و enforcement transport است؛ مرجع هویت و تصمیم مجوز AFX-CORE باقی می‌ماند.
- Integration adapterها قراردادهای رسمی را مصرف می‌کنند و مالک حقیقت مالی یا هویت دامنه مقصد نمی‌شوند.

### 5.3 Architecture Responsibility Strata

این هفت عنوان نمای مسئولیت‌های سازمان‌یافته معماری هستند، نه هفت لایه متوالی runtime:

| عنوان | رابطه با پنج لایه اصلی |
|---|---|
| AFX-CORE | Primary Runtime Layer |
| AFX-PLATFORM | Primary Runtime Layer |
| DOMAIN | Primary Runtime Layer |
| INTELLIGENCE | Primary Runtime Layer |
| EXPERIENCE | Primary Runtime Layer |
| INFRASTRUCTURE | بستر پشتیبان افقی برای runtime؛ بدون مالکیت حقیقت کسب‌وکار |
| ENGINEERING & GOVERNANCE | کنترل تغییر، تست، CI/CD، مستندات، شواهد و چرخه تصویب؛ بدون dependency runtime از Domain |

### 5.4 Architecture Domains / Views

یازده بخش Master Architecture به‌عنوان Views رسمی نگهداری شوند:

| View | هدف |
|---|---|
| AFX-CORE | مرز اعتماد و قابلیت‌های هسته |
| STAKEHOLDERS | بازیگران و ذی‌نفعان اکوسیستم |
| BUSINESS DOMAINS | قابلیت‌ها و مالکیت‌های کسب‌وکار |
| DATA & INTELLIGENCE | جریان داده و قابلیت‌های هوشمندی |
| AFX-EXPERIENCE | کانال‌ها و تجربه‌ها |
| INFRASTRUCTURE | زیرساخت اجرا و عملیات |
| ENGINEERING & GOVERNANCE | ساخت، کنترل تغییر و شواهد |
| INTEGRATION & ECOSYSTEM | ارتباطات داخلی و خارجی |
| CROSS-CUTTING CONCERNS | امنیت، چندمستاجری، چندزبانی، چندارزی، مقیاس و تداوم |
| DATA GOVERNANCE & MASTER DATA | مالکیت داده مرجع و کیفیت آن |
| LIFECYCLE & EVOLUTION | نسخه‌بندی، مهاجرت، تکامل و بازنشستگی |

این Views می‌توانند چند لایه را قطع کنند؛ هیچ View به‌تنهایی مجوز تغییر dependency یا انتقال مالکیت داده نیست.

## 6. سلسله‌مراتب اسناد پیشنهادی

در صورت تصویب، ترتیب تقدم اسناد چنین باشد:

1. **Master Architecture Constitution** — اصول حاکم، مالکیت، مرزها، امنیت، چرخه تغییر.
2. **Canonical Architecture ADRs** — تصمیمات ساختاری تصویب‌شده و نسخه‌دار.
3. **Domain ADRs** — تصمیمات دامنه‌ای که باید با سطوح بالاتر سازگار باشند.
4. **Contracts / Schemas / Data Ownership Maps** — قراردادهای اجرایی و مالکیت دقیق.
5. **Implementation / Tests / CI / Runtime Evidence** — شواهد پیاده‌سازی و اجرای واقعی.

قواعد:
- سند پایین‌تر نمی‌تواند سند بالاتر را ضمنی تغییر دهد.
- هر تناقض باید به‌صورت ADR/Constitution Amendment حل شود.
- تاریخ جدیدتر به‌تنهایی دلیل تقدم نیست؛ مرجع تصویب، دامنه اختیار و فرایند amendment تعیین‌کننده‌اند.
- وضعیت Accepted فقط برای تصمیمی معتبر است که مرجع تصویب مجاز آن را تأیید کرده باشد.
- کد یا تست نمی‌تواند تصمیم معماری تصویب‌نشده را به‌صورت ضمنی Canon کند.

## 7. اقدامات لازم پس از تصویب

پس از تأیید چهارگانه، در یک PR کنترل‌شده انجام شود:

1. افزودن ارجاع صریح به این Resolution در Master Architecture.
2. اصلاح بخش Canonical Architecture در AGENTS.md تا هفت عنوان را «مسئولیت‌ها/strata» معرفی کند، نه زنجیره هفت‌لایه runtime.
3. اصلاح ADR-001 با یک Amendment یا Superseding ADR که پنج لایه را Primary Runtime Layers و رابطه آن را با views/strata تعیین کند.
4. افزودن Architecture Registry شامل شناسه، عنوان، status، owner، supersedes/superseded-by و links.
5. افزودن consistency check مستندات برای جلوگیری از معرفی چند taxonomy متعارض به‌عنوان Canon.
6. بازبینی ADRهای دامنه‌ای، از جمله ADR-ACC-001/002/003، و اصلاح ارجاعات آن‌ها.
7. اجرای document lint / link checks و ارائه CI evidence برای همان commit.
8. فقط پس از این اقدامات، رفع مانع Governance در PG-03 را دوباره ارزیابی کنید.

هیچ‌یک از این اقدامات اجرایی/متنی در این سند به‌معنای تصویب پیشاپیش نیست.

## 8. بازبینی چهارگانه موردنیاز

| حوزه بازبینی | موارد لازم برای تأیید | وضعیت |
|---|---|---|
| Architecture / Core | صحت مدل پنج‌لایه، ownership، security boundary، dependency direction | PENDING |
| Engineering / GitHub | امکان اعمال تغییرات بدون شکستن مسیرها، tooling و repository conventions | PENDING |
| AI Engineering | سازگاری گردش توسعه و کنترل‌های AI با Canon و قراردادهای جدید | PENDING |
| Governance / Evidence / Operations | سلسله‌مراتب اسناد، فرایند amendment، نسخه‌بندی و شواهد قابل ممیزی | PENDING |

تصویب باید به یک commit یا PR مشخص، نسخه سند، تاریخ و هویت/نقش تأییدکنندگان متصل شود. نبود امضای هر حوزه به معنای عدم تصویب کامل است.

## 9. پیامدهای حسابداری و PG-03

با تصویب این Resolution:
- Accounting همچنان یک Domain مستقل در زنجیره اصلی خواهد بود.
- AFX-CORE مرجع Organization، Membership، Tenant Context و Security Policy باقی می‌ماند.
- Accounting مالک قواعد و داده‌های مالی در محدوده مصوب خود خواهد بود.
- Branch و Organizational Unit نباید بدون تصمیم Ownership Map به‌صورت master موازی در Accounting ایجاد شوند.
- PostgreSQL RLS و trusted context باید با Canon امنیتی Core سازگار شوند.
- تصویب Canon به‌تنهایی PG-03 را PASS نمی‌کند؛ مالکیت Branch، threat model، ERD، migration design و آزمون‌های واقعی همچنان Gateهای مستقل هستند.

## 10. معیار پذیرش و وضعیت

برای پذیرش نهایی همه موارد زیر لازم است:

- [ ] چهار حوزه بازبینی، تصمیم را تأیید کنند.
- [ ] Architecture Governance وضعیت سند را به ACCEPTED تغییر دهد.
- [ ] Master Architecture، AGENTS.md و ADR-001 با تصمیم مصوب هماهنگ شوند.
- [ ] Architecture Registry به‌روزرسانی شود.
- [ ] consistency checks و link checks اجرا و برای commit نهایی ثبت شوند.
- [ ] هیچ dependency direction یا ownership rule متناقض باقی نماند.
- [ ] سندهای دامنه‌ای وابسته، ارجاعات خود را اصلاح کنند.

**وضعیت فعلی این پیشنهاد:** SUPERSEDED / HISTORICAL ONLY  
**Canonical status:** تعیین مرجع جاری به Master Architecture v2.0 و PR #301 ارجاع شده است؛ تصویب رسمی چهارگانه هنوز اثبات نشده است.  
**PG-03:** BLOCKED  
**Implementation authorization:** NOT GRANTED  
**Score:** NOT SCORED — تصویب و شواهد اجرایی هنوز وجود ندارد.  
**Quality target:** 9.9/10؛ امتیاز واقعی فقط پس از بازبینی و evidence صادر می‌شود.

---

## 11. درخواست تصمیم رسمی — تاریخی و جایگزین‌شده

متن درخواست زیر بخشی از نسخه تاریخی این پیشنهاد است و دیگر درخواست جاری محسوب نمی‌شود. مرجع جاری بررسی و تصمیم‌گیری، PR #301 و ARCH-CANON-LOCK-001 است. درخواست تاریخی از Architecture Governance در زمان تهیه سند چنین بود:

1. آیا Master Architecture مرجع قانون اساسی معماری است؟
2. آیا پنج لایه ADR-001 به‌عنوان Primary Runtime / Product Layers حفظ می‌شوند؟
3. آیا هفت عنوان AGENTS.md به Responsibility Strata تبدیل می‌شوند؟
4. آیا یازده عنوان Master Architecture به Architecture Domains / Views تبدیل می‌شوند؟
5. آیا سلسله‌مراتب اسناد و فرایند amendment مندرج در این پیشنهاد تصویب می‌شود؟

تا ثبت تصمیم رسمی، همه وضعیت‌های موجود بدون تغییر باقی می‌مانند.
