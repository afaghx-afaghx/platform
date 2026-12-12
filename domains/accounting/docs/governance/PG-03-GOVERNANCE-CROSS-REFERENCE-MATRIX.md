# PG-03 — ماتریس تطبیق معماری و حاکمیت

- **دامنه:** AFAGHX Accounting / PostgreSQL PG-03
- **وضعیت:** BLOCKED — نیازمند تصمیم رسمی Architecture Governance و تصویب مالکان داده
- **نوع سند:** ممیزی تطبیقی و ثبت موانع؛ غیر اجرایی
- **شاخه:** `feat/accounting-adr-003-multibasis-ledger`
- **محدوده تغییر:** فقط مستندات؛ بدون DDL، Migration، API یا تغییر Runtime
- **معیار پذیرش:** هیچ Gate با امتیاز کمتر از 9.9/10 پذیرفته نمی‌شود؛ امتیاز اجرایی تا زمان وجود شواهد قابل بازتولید صادر نمی‌شود.

## 1. هدف و نتیجه مدیریتی

این سند تطبیق میان قانون اساسی معماری مخزن، ADRهای حسابداری و Gate جداسازی شخصیت حقوقی را ثبت می‌کند. هدف، انتخاب خودسرانه یک سند به‌عنوان مرجع یا تغییر Canon توسط دامنه Accounting نیست؛ هدف تعیین دقیق تعارض‌ها، مالک تصمیم، خروجی لازم و معیار بستن هر مانع است.

**نتیجه:** PG-03 همچنان BLOCKED است. ADR-ACC-001، ADR-ACC-002 و ADR-ACC-003 در وضعیت Proposed قرار دارند. هیچ‌یک از این اسناد به‌تنهایی مجوز DDL یا Migration اجرایی صادر نمی‌کند.

## 2. شواهد بررسی‌شده

| مرجع | وضعیت/نقش مشاهده‌شده | نکته مؤثر بر PG-03 |
|---|---|---|
| `docs/architecture/adr/ADR-001-canonical-architecture-baseline.md` | Accepted | مدل پنج‌لایه را Canonical baseline معرفی می‌کند؛ مالک تصمیم Architecture Governance است. |
| `AGENTS.md` | Engineering Constitution | مدل هفت‌لایه و قواعد امنیت، مالکیت و dependency را بیان می‌کند. |
| `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md` | Master Architecture / Constitutional claim | مدل یازده‌جزئی را معرفی می‌کند و خود را مرجع قانون اساسی معماری می‌خواند. |
| `domains/accounting/README.md` | Accounting foundation | اسناد حسابداری را Proposed و دامنه را documentation-only معرفی می‌کند. |
| `domains/accounting/docs/adr/ADR-ACC-001-accounting-domain-architecture.md` | Proposed | تعارض Canon را صریحاً مانع Accepted شدن می‌داند. |
| `domains/accounting/docs/adr/ADR-ACC-002-legal-entity-branch-organization.md` | Proposed | تفکیک Organization، Legal Entity، Book، Branch و Cost Center را تعریف می‌کند؛ مالکیت Branch/Organizational Unit و cardinality بعضی روابط نیازمند تصویب است. |
| `domains/accounting/docs/adr/ADR-ACC-003-multibasis-ledger-architecture.md` | Proposed | مبانی چندگانه، دفترکل، Posting و قواعد چندشرکتی را تعریف می‌کند؛ وابسته به تصمیمات بالادستی و ADR-002 است. |
| `domains/accounting/docs/postgresql/PG-03-LEGAL-ENTITY-ISOLATION-GATE.md` | BLOCKED / Non-executable | نقص‌های فنی و ۳۰ سناریوی پذیرش را ثبت کرده و اجرای SQL را مجاز نمی‌داند. |

این ممیزی، وضعیت فایل‌ها و محتوای قابل مشاهده در شاخه فوق را توصیف می‌کند؛ هیچ تأیید شفاهی یا تصویب خارج از مخزن فرض نشده است.

## 3. ماتریس تعارض‌ها و موانع

| ID | موضوع | شواهد/وضعیت فعلی | ریسک | تصمیم لازم | مرجع تصمیم |
|---|---|---|---|---|---|
| GOV-01 | سلسله‌مراتب Canon | ADR-001 پنج‌لایه Accepted؛ AGENTS هفت‌لایه؛ Master Architecture یازده‌جزئی و مدعی مرجعیت قانون اساسی | بحرانی | تعیین سند حاکم، نسخه معتبر، ترتیب تقدم، و اینکه مدل‌های ۵/۷/۱۱ لایه‌ای جایگزین یکدیگرند یا طبقه‌بندی‌های مکمل | Architecture Governance |
| GOV-02 | مرز مالکیت Organization و Branch | Core مالک Organization/Tenant/Membership است؛ مالک رسمی Branch/Organizational Unit هنوز تعیین نشده | بحرانی | تعیین یک مالک یکتا برای هویت، چرخه عمر، نام، کد، سلسله‌مراتب و وضعیت Branch/OU؛ Accounting فقط reference/assignment/snapshot مالی نگهداری کند مگر خلاف آن رسماً تصویب شود | Architecture Governance + مالک AFX-CORE/Organization |
| GOV-03 | تفکیک Branch identity از Legal Entity assignment | مدل قبلی PG-03 این دو مفهوم را در معرض ادغام قرار داده بود؛ Gate اصلاحی جداسازی را الزام می‌کند | بالا | هویت پایدار واحد سازمانی از رابطه تاریخ‌دار انتساب آن به Legal Entity جدا باشد؛ تغییر انتساب نباید هویت مرجع را بازنویسی کند | مالک سازمانی + Accounting Governance |
| GOV-04 | Cardinality مرکز هزینه و واحد عملیاتی | ADR-002 امکان اتصال Cost Center به یک Branch، چند Branch یا سطح شرکت را مطرح می‌کند؛ مدل تک‌فیلدی کافی نیست | بالا | تعیین cardinality، امکان تخصیص چندگانه، وزن/Allocation، بازه اعتبار، سطح Legal Entity/Book و قواعد جلوگیری از تخصیص مضاعف | مالک کسب‌وکار مالی + مدیر مالی کل |
| GOV-05 | مالکیت Profit Center | دامنه و cardinality آن در تصمیمات موجود به‌قدر کافی تثبیت نشده | بالا | تعیین مالک، scope، ارتباط با Legal Entity/Book/Branch و سیاست mapping؛ عدم فرض رابطه یک‌به‌یک | مدیر مالی کل + Architecture Governance |
| GOV-06 | Legal Entity و Accounting Book | قاعده پیشنهادی هر Book متعلق به دقیقاً یک Legal Entity است؛ حداقل یک Book برای هر Legal Entity پیشنهاد شده؛ سیاست چند Book نیازمند تصمیم است | بالا | تصویب قواعد تعداد/نوع Book، ارز پایه، تقویم، Basis و جلوگیری از ثبت دوباره/دفترکل موازی | مالک کسب‌وکار مالی + مدیر مالی کل |
| GOV-07 | امنیت و Tenant isolation در PostgreSQL | GUCهای قابل تنظیم توسط runtime role به‌تنهایی مرز اعتماد نیستند؛ RLS به‌تنهایی کافی نیست | بحرانی | طراحی و اثبات context propagation قابل اعتماد، نقش‌های least-privilege، grants، RLS، fail-closed و تهدید مدل SQL injection/arbitrary SQL | Security Architecture + AFX-CORE |
| GOV-08 | Audit tamper resistance | مجوز جدول و trigger به‌تنهایی مانع دستکاری توسط owner/superuser/مسیر نگهداری ممتاز نیست | بحرانی | تعریف مرجع مستقل Audit، مسیر نوشتن محدود، export شواهد، مانیتورینگ privileged access و retention | Security + Governance + Infrastructure |
| GOV-09 | چندمبنایی و گزارشگری گروه | Operational، Statutory، Tax، Group و Management basis باید مستقل و نسخه‌دار باشند؛ تعدد مبنا نباید به تکثیر کنترل‌نشده دفترکل منجر شود | بالا | تصویب semantics هر basis، رابطه آن با Book/ledger، روش adjustment، mapping، FX و بازتولید تاریخی | مدیر مالی کل + متخصص استانداردها |
| GOV-10 | اختیار اجرای Migration | ADRها Proposed هستند و PG-03 Gate اجرای DDL را منع می‌کند | بحرانی | ثبت تصویب ADRها، Data Ownership Map، threat model، نسخه PostgreSQL و برنامه migration/recovery پیش از هر DDL | Architecture Governance + Security + DBA/Platform |

## 4. تصمیمات معماری موقت که تا تصویب باید رعایت شوند

این قواعد برای جلوگیری از ایجاد بدهی معماری تا زمان تصویب نهایی لازم‌الاجرا در طراحی هستند؛ آن‌ها جایگزین ADR مصوب یا تعیین مالک رسمی نیستند:

1. AFX-CORE مرجع Organization، Tenant Context، Membership، Identity و مجوزهای پایه باقی می‌ماند.
2. Accounting مرجع مالی Legal Entity، Accounting Book، Cost Center، دفترکل و اسناد حسابداری خود است؛ اما نباید هویت سازمانی یا Branch master موازی ایجاد کند.
3. Branch به‌صورت پیش‌فرض شخصیت حقوقی یا دفترکل مستقل نیست.
4. هویت پایدار Branch/Organizational Unit باید از انتساب زمان‌دار آن به Legal Entity جدا باشد.
5. هر سند قطعی دقیقاً به یک Legal Entity و یک Accounting Book تعلق دارد؛ Branch، Cost Center و Project ابعاد مستقل‌اند.
6. رابطه Cost Center با Branch/Operating Unit باید در مدل مفهومی به‌صورت relation مستقل و قابل تاریخ‌گذاری بررسی شود؛ فیلد تک‌مقداری روی Cost Center پذیرفته نیست مگر با تصمیم مستدل و مصوب.
7. اسناد قطعی بازنویسی یا حذف نمی‌شوند؛ اصلاح با سند اصلاحی/معکوس و ردپای ممیزی انجام می‌شود.
8. RLS، custom GUC یا trigger منفرد به‌عنوان اثبات امنیت یا tamper-proof بودن پذیرفته نیست.
9. هیچ SQL، Migration، schema production یا اتصال runtime در این مرحله مجاز نیست.
10. استقلال مالی شرکت‌ها و امکان تلفیق گروهی در آینده باید بدون بازنویسی دفترکل‌های منبع حفظ شود.

## 5. ماتریس خروج از Gate

| Gate | شواهد الزامی برای PASS | وضعیت فعلی |
|---|---|---|
| G-01 Canon | تصمیم رسمی Architecture Governance، اصلاح/جایگزینی ADRهای متعارض، hierarchy روشن و لینک متقابل اسناد | BLOCKED |
| G-02 Ownership | Ownership Map مصوب برای Organization، Branch، OU، Legal Entity، Book، Cost Center و Profit Center | BLOCKED |
| G-03 Domain model | اصلاح ADR-ACC-002 و ADR-ACC-003 بر اساس مالکیت و cardinality مصوب؛ مدل زمانی و historical snapshot روشن | BLOCKED |
| G-04 Security | Threat model، trusted context design، role/grant matrix، RLS policy design و آزمون‌های منفی قابل اجرا | NOT TESTED |
| G-05 Accounting semantics | تصویب Book/Basis/Posting/Consolidation semantics و تأیید متخصص مالی | BLOCKED |
| G-06 PostgreSQL readiness | نسخه پشتیبانی‌شده، extension policy، migration runner، test DB، backup/restore و recovery plan | NOT TESTED |
| G-07 Executable acceptance | اجرای واقعی تمام سناریوهای PG03-T01..T30 با نقش‌های واقعی، concurrency و CI | NOT TESTED |
| G-08 Evidence integrity | خروجی تست، log امن، commit SHA، hash شواهد و نتیجه CI قابل بازتولید | NOT TESTED |

**قانون عبور:** همه Gateهای مسدود باید با سند مصوب و شواهد واقعی بسته شوند. وجود سند یا کد بدون اجرای آزمون، PASS محسوب نمی‌شود. وضعیت NOT TESTED با نظر کارشناسی به PASS تبدیل نمی‌شود.

## 6. معیارهای تکمیل تصمیم‌ها

### GOV-01 — Canon
- یک سند به‌عنوان مرجع حاکم نهایی معرفی شود.
- جایگاه ADR-001 Accepted نسبت به Master Architecture و AGENTS.md صریحاً تعیین شود.
- مدل‌های پنج، هفت و یازده‌جزئی یا harmonize شوند یا به‌عنوان views با هدف و مرز مشخص تعریف شوند.
- فایل‌های مرجع و لینک‌های داخلی در یک تغییر کنترل‌شده اصلاح شوند.
- تغییر ساختاری با ADR رسمی و تأیید Architecture Governance ثبت شود.

### GOV-02/03 — Ownership و Branch
- یک مالک واحد برای هویت و lifecycle شعبه/واحد سازمانی تعیین شود.
- Accounting فقط شناسه مرجع و روابط مالی مجاز را مصرف/نگهداری کند.
- انتساب Branch به Legal Entity دارای valid-time و audit-time مشخص باشد.
- هم‌پوشانی غیرمجاز، انتقال، بسته‌شدن رابطه و اصلاح تاریخی تعریف شود.
- snapshot اسناد قطعی، Legal Entity و Book را مستقل از تغییرات ساختار حفظ کند.

### GOV-04/05 — ابعاد مالی
- Cost Center و Profit Center از Branch و OU متمایز بمانند.
- mappingهای چندگانه، company-level، allocation و تاریخ اثر در Data Dictionary تعریف شوند.
- قواعد تخصیص مجموع ۱۰۰٪ یا روش‌های مجاز دیگر فقط پس از تصویب سیاست مالی تعیین شوند؛ هیچ درصد یا cardinality ضمنی فرض نشود.
- تست‌های تاریخ مؤثر، هم‌پوشانی و تخصیص مضاعف طراحی شوند.

### GOV-07/08 — امنیت و Audit
- مرز اعتماد از لایه درخواست تا DB به‌صورت end-to-end مستند شود.
- توانایی runtime role برای جعل context یا دور زدن RLS در threat model بررسی شود.
- نقش runtime مالک schema نباشد و مجوز DDL، SUPERUSER یا BYPASSRLS نداشته باشد.
- مسیرهای DBA/break-glass محدود، ثبت‌شده و بازبینی‌پذیر باشند.
- ادعای tamper resistance فقط با کنترل مستقل و آزمون قابل دفاع مجاز است.

## 7. توالی اجرایی بعدی

1. Architecture Governance تصمیم GOV-01 را ثبت کند؛ تا آن زمان هیچ ADR حسابداری نمی‌تواند Canon را تفسیر یا اصلاح کند.
2. مالکیت Branch/Organizational Unit و Ownership Map در مرجع بالادستی تعیین شود.
3. ADR-ACC-001 و ADR-ACC-002 با تصمیمات مصوب هم‌راستا و برای بازبینی مجدد ارائه شوند.
4. ADR-ACC-003 بر اساس مدل نهایی Legal Entity/Book و معنای Basis بازبینی شود.
5. threat model و طراحی امنیت PostgreSQL مستقل از پیاده‌سازی تصویب شوند.
6. فقط پس از عبور از این تصمیمات، ERD فیزیکی و migration plan وارد مرحله بررسی اجرایی شوند.
7. PG-03 با test database واقعی، نقش‌های واقعی و CI اجرا شود؛ تمام آزمون‌های Gate باید evidence-backed PASS شوند.

این ترتیب عمداً از تولید DDL پیش از حل مالکیت و امنیت جلوگیری می‌کند.

## 8. نتیجه ممیزی

- **PG-03:** BLOCKED
- **Governance remediation:** OPEN
- **Executable implementation:** NOT AUTHORIZED
- **PostgreSQL tests:** NOT TESTED
- **Score:** NOT SCORED — شواهد اجرایی کافی وجود ندارد
- **Quality target:** 9.9/10
- **Merge to Main:** خارج از محدوده این مرحله؛ هیچ Merge یا تغییر Main انجام نشده است.

این سند یک ماتریس ممیزی و مسیر تصمیم‌گیری است؛ تصویب Architecture Governance، مالک کسب‌وکار مالی، Security یا AFX-CORE را جعل یا جایگزین نمی‌کند.
