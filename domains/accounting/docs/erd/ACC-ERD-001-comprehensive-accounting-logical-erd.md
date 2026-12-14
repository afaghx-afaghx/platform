# ACC-ERD-001 — مدل مفهومی جامع داده و ERD حسابداری AFAGHX

- **شناسه:** ACC-ERD-001
- **نسخه:** 0.1
- **وضعیت:** Proposed — مدل مفهومی برای بازبینی؛ غیر اجرایی
- **مرحله نقشه راه:** 6 از 10
- **مبنای طراحی:** ADR-ACC-001، ADR-ACC-002، ADR-ACC-003 و مدل‌های استاندارد، گروه شرکت‌ها، کدینگ و چندارزی/چندزبانه
- **وابستگی شاخه‌ای:** بر مبنای head فعلی PR #300؛ این سند به‌تنهایی به معنی تصویب ADRهای وابسته نیست.
- **دامنه:** `domains/accounting`
- **هدف کیفیت:** 9.9/10؛ امتیاز نهایی فقط پس از تکمیل تصمیم‌های باز، بازبینی تخصصی و آزمون‌های قابل اثبات صادر می‌شود.
- **اثر اجرایی:** هیچ مجوزی برای DDL، Schema، Migration، API اجرایی، داده واقعی، اتصال مالیاتی یا استقرار تولیدی ایجاد نمی‌کند.

---

## 1. هدف و اصول طراحی

این مدل، نقشه مفهومی داده برای یک سامانه حسابداری جامع، چندشرکتی، چندکشوری، چنداستانداردی، چندارزی، چندتقویمی و چندزبانه است. طراحی باید استقلال مالی هر شخصیت حقوقی را حفظ کند و هم‌زمان گزارشگری گروه و تلفیق کنترل‌شده را ممکن سازد.

اصول قطعی طراحی در این پیشنهاد:

1. **Legal Entity مرز مسئولیت مالی است؛** Organization/Tenant، شعبه، کاربر و Accounting Book مفاهیم جدا هستند.
2. **هر شرکت دفترکل مستقل دارد.** گروه یا شرکت مادر نمی‌تواند سوابق قطعی زیرمجموعه را مستقیماً بازنویسی کند.
3. **Accounting Book با Accounting Basis یکی نیست.** دفتر، مرز ثبت و کنترل است؛ مبنا، مجموعه قواعد شناسایی، اندازه‌گیری، طبقه‌بندی و گزارشگری است.
4. **دفترکل دوطرفه است.** هر سند قطعی باید در ارز کارکردی دفتر متوازن باشد.
5. **ثبت قطعی تغییرناپذیر است.** اصلاح فقط با سند معکوس، اصلاحی یا تعدیلیِ ارجاع‌دار انجام می‌شود.
6. **تلفیق یک اجرای مستقل و بازتولیدپذیر است.** نتیجه تلفیق، دفترکل شرکت‌های عضو را تغییر نمی‌دهد.
7. **ارز معامله، ارز کارکردی و ارز ارائه گزارش جدا هستند.** نرخ، منبع، تاریخ اثر و سیاست تسعیرِ استفاده‌شده باید Snapshot شود.
8. **زبان داده از زبان رابط و زبان گزارش مستقل است.** ترجمه و Locale مقدار عددی، تاریخ canonical یا شناسه‌ها را تغییر نمی‌دهند.
9. **استانداردها و مقررات نسخه‌دار و تاریخ‌اثر‌دارند.** منطق دفترکل به کشور یا استاندارد خاص hard-code نمی‌شود.
10. **AFX-CORE مرجع هویت و امنیت است.** این دامنه فقط شناسه‌های مرجع و شواهد عملیاتی خود را نگه می‌دارد؛ مالکیت موازی کاربر، نقش، مجوز، Tenant یا Audit Security ایجاد نمی‌کند.

## 2. مرزبندی دامنه و مالکیت

| حوزه | مالکیت داده |
|---|---|
| Identity، Authentication، Authorization، Tenant Context، Membership، RBAC، Policy، Security Audit | AFX-CORE |
| شخصیت حقوقی، دفاتر، اسناد، دفترکل، کدینگ، دوره مالی، دریافتنی/پرداختنی، خزانه‌داری و گزارش مالی | Accounting Domain |
| قراردادها، سفارش‌ها، محصولات، انبار و فروش عملیاتی | دامنه کسب‌وکار مربوط؛ Accounting فقط شناسه مرجع و Snapshot مالی مجاز را نگه می‌دارد |
| اسناد باینری و فایل‌ها | سرویس اسناد/ذخیره‌سازی مصوب؛ Accounting فقط Document Reference، hash و metadata مجاز |
| نرخ ارز خارجی | منبع نرخ مجاز؛ Accounting نرخ دریافت‌شده، provenance و Snapshot مصرف‌شده را ثبت می‌کند |
| ارسال مالیاتی و دفاتر تجاری الکترونیکی | Adapter/Integration کنترل‌شده؛ سوابق مالی و بسته ارسال در Accounting قابل ردیابی می‌ماند |

**ممنوع:** اتصال مستقیم Experience به پایگاه داده حسابداری؛ دسترسی مستقیم یک دامنه به Persistence دامنه دیگر؛ ساخت User/RBAC/Auth موازی در Accounting.

## 3. لایه‌های منطقی مدل

مدل به 12 زیرمدل منطقی تقسیم می‌شود:

1. Corporate Group & Legal Entity
2. Accounting Books & Accounting Basis
3. Standards, Jurisdiction & Compliance
4. Chart of Accounts & Dimensions
5. Fiscal Calendar & Period Control
6. Journal & Immutable General Ledger
7. Currency, FX & Valuation
8. Subledgers & Financial Operations
9. Intercompany & Consolidation
10. Tax, E-Invoice & Statutory Filing
11. Multilingual Content & Reporting
12. Audit Evidence, Approval & Integration References

## 4. ERD سطح دامنه — ارتباطات اصلی

نمودار زیر نقشه ارتباطات اصلی است؛ برای خوانایی، زیرمدل‌های عملیاتی و جزئیات چندزبانه در نمودارهای بعدی شکسته شده‌اند.

```mermaid
erDiagram
  CORPORATE_GROUP ||--o{ GROUP_MEMBERSHIP : contains
  LEGAL_ENTITY ||--o{ GROUP_MEMBERSHIP : participates
  LEGAL_ENTITY ||--o{ ACCOUNTING_BOOK : owns
  ACCOUNTING_BOOK ||--o{ BOOK_BASIS_ASSIGNMENT : applies
  ACCOUNTING_BASIS ||--o{ BOOK_BASIS_ASSIGNMENT : assigned
  ACCOUNTING_BOOK ||--o{ FISCAL_CALENDAR : uses
  FISCAL_CALENDAR ||--|{ FISCAL_PERIOD : contains
  ACCOUNTING_BOOK ||--o{ CHART_VERSION : adopts
  CHART_OF_ACCOUNTS ||--|{ CHART_VERSION : versions
  CHART_VERSION ||--|{ ACCOUNT : defines
  ACCOUNT ||--o{ ACCOUNT_TRANSLATION : translated
  ACCOUNTING_BOOK ||--o{ JOURNAL_ENTRY : records
  JOURNAL_ENTRY ||--|{ JOURNAL_LINE : contains
  ACCOUNT ||--o{ JOURNAL_LINE : posts_to
  FISCAL_PERIOD ||--o{ JOURNAL_ENTRY : dates
  JOURNAL_LINE ||--o{ JOURNAL_LINE_DIMENSION : analyzed_by
  DIMENSION_VALUE ||--o{ JOURNAL_LINE_DIMENSION : assigned
  CURRENCY ||--o{ JOURNAL_LINE : transaction_currency
  FX_RATE_SNAPSHOT ||--o{ JOURNAL_LINE : converts
  CORPORATE_GROUP ||--o{ CONSOLIDATION_SCOPE : defines
  CONSOLIDATION_SCOPE ||--|{ CONSOLIDATION_MEMBER : includes
  LEGAL_ENTITY ||--o{ CONSOLIDATION_MEMBER : included
  CONSOLIDATION_SCOPE ||--o{ CONSOLIDATION_RUN : executed
  CONSOLIDATION_RUN ||--o{ CONSOLIDATION_ADJUSTMENT : adjusts
  CONSOLIDATION_RUN ||--o{ CONSOLIDATION_ELIMINATION : eliminates
  LEGAL_ENTITY ||--o{ INTERCOMPANY_TRANSACTION : counterparty
  INTERCOMPANY_TRANSACTION ||--o{ INTERCOMPANY_MATCH : reconciles
  JOURNAL_ENTRY ||--o{ SOURCE_DOCUMENT_LINK : sourced_from
  SOURCE_DOCUMENT ||--o{ SOURCE_DOCUMENT_LINK : supports
```

## 5. زیرمدل A — گروه شرکت‌ها و شخصیت‌های حقوقی

### موجودیت‌ها

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `corporate_group` | group_id, group_code, name, status, effective_from/to | ظرف گزارشگری و حاکمیت گروه؛ لزوماً شخصیت حقوقی نیست |
| `legal_entity` | legal_entity_id, legal_name, registration_no_ref, jurisdiction_id, status, effective dates | شخصیت حقوقی مستقل؛ داده ثبتی حساس با دسترسی کنترل‌شده |
| `group_membership` | group_id, legal_entity_id, valid_from/to, membership_type | عضویت تاریخ‌دار؛ تاریخچه حذف نمی‌شود |
| `ownership_relationship` | investor_entity_id, investee_entity_id, ownership_pct, voting_pct, valid_from/to, evidence_ref | مالکیت اقتصادی و حق رأی جدا |
| `control_assessment` | assessment_id, investee_id, control_type, conclusion, rationale, approved_at, evidence_ref | کنترل صرفاً از درصد سهام استنتاج نمی‌شود |
| `branch` | branch_id, legal_entity_id, branch_code, location_ref, valid_from/to | شعبه به‌طور پیش‌فرض شخصیت حقوقی یا دفترکل مستقل نیست |
| `organization_link` | legal_entity_id, core_organization_ref, tenant_ref | فقط ارجاع به شناسه‌های AFX-CORE؛ مالکیت Identity/Tenant ایجاد نمی‌کند |

**قیود:** یک Legal Entity می‌تواند در طول زمان به گروه‌های مختلف متصل شود، اما عضویت‌های هم‌پوشان باید با قواعد گروه و تاریخ اثر اعتبارسنجی شوند. چرخه مالکیت، روابط خودارجاعی و درصدهای نامعتبر باید کنترل شوند. اطلاعات واقعی شرکت‌ها و درصد مالکیت تا زمان دریافت مدرک، Seed نمی‌شوند.

## 6. زیرمدل B — دفاتر حسابداری و مبناها

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `accounting_book` | book_id, legal_entity_id, book_code, book_type, functional_currency_id, status | هر دفتر متعلق به دقیقاً یک Legal Entity |
| `accounting_basis` | basis_id, basis_code, basis_type, framework_id, jurisdiction_id, version | مبنای عملیاتی، قانونی، مالیاتی یا گزارشگری گروه |
| `book_basis_assignment` | book_id, basis_id, valid_from/to, priority, approval_ref | رابطه تاریخ‌دار دفتر با مبنا؛ یک دفتر می‌تواند سیاست مبنای مشخص داشته باشد |
| `book_control_policy` | book_id, policy_version, posting_rules_ref, approval_matrix_ref, effective dates | تنظیمات ثبت و کنترل مالی در محدوده دفتر |
| `book_relationship` | source_book_id, target_book_id, relationship_type, source_of_truth_rule | رابطه دفتر اصلی/موازی و کنترل جلوگیری از ثبت دوباره |

**قاعده کلیدی:** برای هر Legal Entity حداقل یک Book اصلی تعریف می‌شود. Book موازی فقط در صورت نیاز قانونی/عملیاتی مستند، مالک مشخص، رابطه با دفتر اصلی، کنترل تکرار ثبت و تصویب مجاز است. تفاوت گزارش گروهی نباید به‌صورت پیش‌فرض باعث کپی‌کردن دفترکل شرکت‌ها شود؛ تعدیلات گروه در لایه تلفیق نگهداری می‌شوند.

## 7. زیرمدل C — استانداردها و انطباق چندکشوری

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `jurisdiction` | jurisdiction_id, country_code, subdivision_code | کشور/حوزه قضایی با شناسه استاندارد |
| `accounting_framework` | framework_id, framework_code, publisher, version_ref | چارچوب حسابداری؛ نام و نسخه مرجع |
| `jurisdictional_adoption` | framework_id, jurisdiction_id, adoption_version, effective_from/to, source_ref | نحوه پذیرش چارچوب در حوزه قضایی |
| `standard_requirement` | requirement_id, framework_id, topic, requirement_ref, effective dates | الزام استانداردی با ارجاع به متن مجاز |
| `tax_regime` | tax_regime_id, jurisdiction_id, regime_code, version | رژیم مالیاتی مستقل از چارچوب حسابداری |
| `regulatory_obligation` | obligation_id, jurisdiction_id, obligation_type, frequency, due_rule_ref | الزام گزارش/ارسال قانونی |
| `rule_pack` | rule_pack_id, rule_type, jurisdiction_id, version, effective dates, source_hash, approval_ref | بسته قواعد نسخه‌دار و قابل بازتولید |
| `rule_pack_item` | rule_pack_id, rule_key, rule_value_ref, validation_logic_ref | جزئیات قواعد بدون hard-code کردن کشور در Ledger |
| `filing_protocol` | protocol_id, jurisdiction_id, filing_type, version, endpoint_ref, schema_ref | قرارداد ارسال و نسخه مشخصات فنی |

**ممنوع:** ادعای انطباق ایران، عراق، امارات یا هر کشور بدون Rule Pack معتبر، تاریخ اثر، مرجع رسمی و آزمون. این ERD چارچوب داده را تعیین می‌کند، نه تفسیر حقوقی یا مالیاتی کشورها.

## 8. زیرمدل D — کدینگ حساب و ابعاد تحلیلی

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `chart_of_accounts` | chart_id, owner_scope_type, owner_scope_id, chart_code | مالکیت در سطح Book یا Group |
| `chart_version` | chart_version_id, chart_id, version_no, effective_from/to, status | نسخه کدینگ؛ نسخه استفاده‌شده در سند تاریخی حفظ می‌شود |
| `account` | account_id, chart_version_id, parent_account_id, account_code, account_type, normal_balance, posting_allowed | Account ID پایدار؛ کد حساب نسخه‌پذیر |
| `account_translation` | account_id, locale_id, name, description, review_status | ترجمه مستقل از هویت حساب |
| `account_mapping_set` | mapping_set_id, source_chart_version_id, target_chart_version_id, mapping_purpose, version | نگاشت استانداردی/گروهی/گزارشی |
| `account_mapping_rule` | mapping_rule_id, source_account_id, target_account_id, method, valid dates, approval_ref | نگاشت یک‌به‌یک، چندبه‌یک یا یک‌به‌چند با قاعده تخصیص |
| `dimension_type` | dimension_type_id, code, scope, required_policy | مرکز هزینه، پروژه، شعبه، محصول و ابعاد آتی |
| `dimension_value` | dimension_value_id, dimension_type_id, value_code, parent_id, valid dates | مقدار بُعد با تاریخ اثر |
| `account_dimension_rule` | account_id, dimension_type_id, requirement, validation_rule_ref | الزام بُعد برای حساب/نوع سند |
| `journal_line_dimension` | journal_line_id, dimension_value_id, allocation_pct/amount | تخصیص تحلیلی؛ مجموع تخصیص باید کنترل شود |

کد حساب، نام حساب و جایگاه آن در درخت، هویت اصلی حساب نیستند. هیچ کدینگ ملی یا گروهی نباید با تغییر کد، تاریخچه اسناد را بازنویسی کند.

## 9. زیرمدل E — تقویم مالی و کنترل دوره

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `calendar_definition` | calendar_id, calendar_code, calendar_system, version | تقویم مرجع |
| `fiscal_calendar` | fiscal_calendar_id, book_id, calendar_id, fiscal_year_rule, effective dates | تقویم مالی متعلق به دفتر |
| `fiscal_period` | period_id, fiscal_calendar_id, period_code, start_date, end_date, status | دوره‌ها نباید هم‌پوشانی غیرمجاز داشته باشند |
| `period_control` | period_id, module_scope, open_status, close_version, closed_at | وضعیت باز/بسته به تفکیک دفتر و زیردامنه |
| `period_close_run` | close_run_id, book_id, period_id, checklist_version, status, evidence_ref | بستن دوره با شواهد و نسخه |
| `period_reopen_approval` | close_run_id, reason, approval_ref, approved_at | بازگشایی دوره نیازمند اختیار و ثبت دلیل |

تاریخ کسب‌وکاری سند، تاریخ وقوع، زمان ثبت فنی، تاریخ مالی و تاریخ نمایشی مستقل‌اند. Locale کاربر نباید دوره یا تاریخ canonical را تغییر دهد.

## 10. زیرمدل F — سند حسابداری و دفترکل تغییرناپذیر

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `journal_entry` | journal_id, book_id, journal_no, journal_type, accounting_date, document_date, period_id, status, source_key, idempotency_key | Header سند؛ Draft قابل اصلاح، Posted غیرقابل تغییر |
| `journal_line` | line_id, journal_id, line_no, account_id, transaction_currency_id, transaction_debit/credit, functional_debit/credit, fx_snapshot_id, description_ref | خطوط سند؛ مقادیر دقیق Decimal و ارز صریح |
| `posting_batch` | batch_id, book_id, posting_date, status, request_key, initiated_by_ref | گروه ثبت اتمیک و قابل رهگیری |
| `posting_validation` | journal_id, rule_pack_version, validation_code, result, evidence_ref | نتیجه اعتبارسنجی پیش از ثبت |
| `posting_event` | posting_event_id, journal_id, event_type, occurred_at, event_hash, previous_hash | رویداد append-only ثبت و اصلاح |
| `journal_reversal_link` | original_journal_id, reversal_journal_id, reversal_reason, approved_ref | سند معکوس، بدون حذف سند اولیه |
| `journal_adjustment_link` | original_journal_id, adjustment_journal_id, adjustment_reason | تعدیل ارجاع‌دار |
| `journal_source_link` | journal_id, source_domain, source_record_ref, source_event_ref, source_hash | منشأ سند در دامنه مبدأ |
| `source_document` | source_document_id, document_type, external_ref, content_hash, issued_at, issuer_ref | مرجع سند؛ فایل در سرویس اسناد باقی می‌ماند |

### قواعد ثبت قطعی

- هر Journal Entry دقیقاً به یک Legal Entity از طریق Book و به یک Book منتسب است.
- هر سند Posted باید حداقل دو خط معتبر داشته باشد و مجموع Functional Debit و Functional Credit آن دقیقاً برابر باشد.
- مقادیر مبلغ با Decimal/Fixed Precision ذخیره می‌شوند؛ Floating Point ممنوع است.
- ارز معامله در هر خط می‌تواند متفاوت باشد؛ توازن دفتر در Functional Currency کنترل می‌شود.
- Journal Line به نسخه Chart، Rule Pack، FX Snapshot و Period استفاده‌شده قابل ردیابی است.
- Posting باید اتمیک، idempotent و deny-by-default باشد.
- بعد از Posted شدن، UPDATE/DELETE مستقیم روی Header/Lines ممنوع است؛ برگشت/اصلاح فقط با سند جدید و رابطه صریح.
- هر سند قطعی باید provenance، زمان ثبت، مرجع کاربر/سیستم از AFX-CORE و شواهد کنترل را داشته باشد.
- شناسه کاربر/عامل، نقش و مجوز در Accounting بازتعریف نمی‌شود؛ فقط مرجع Core و نتیجه مجازسازی/Approval Reference ثبت می‌شود.

## 11. زیرمدل G — ارز، نرخ و تسعیر

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `currency` | currency_id, iso_code, numeric_code, minor_unit, valid dates | رجیستری ارز؛ کدهای استاندارد تاریخ‌دار |
| `currency_display_unit` | unit_id, currency_id, unit_name, multiplier, locale_scope | واحد نمایشی مانند تومان؛ کد ارز جعلی تولید نمی‌کند |
| `functional_currency_assignment` | book_id, currency_id, effective dates, approval_ref | ارز کارکردی تاریخ‌دار در سطح دفتر |
| `fx_rate_source` | source_id, source_type, provider_ref, trust_level | منبع نرخ |
| `fx_rate` | fx_rate_id, base_currency_id, quote_currency_id, rate_type, rate_value, observed_at, effective_at, source_id, version | نرخ با جهت مظنه، منبع و زمان اثر |
| `fx_rate_approval` | fx_rate_id, submitted_by_ref, reviewed_by_ref, approved_at, evidence_ref | کنترل نرخ دستی/حساس |
| `fx_rate_snapshot` | snapshot_id, fx_rate_id, rate_value, source_hash, captured_at, rounding_policy_ref | Snapshot تغییرناپذیر مصرف‌شده در سند |
| `rounding_policy` | rounding_policy_id, precision, method, effective dates | قاعده گردکردن نسخه‌دار |
| `revaluation_run` | revaluation_run_id, book_id, period_id, rate_set_ref, policy_version, status | تسعیر مجدد مانده‌های پولی |
| `fx_conversion_run` | conversion_run_id, source_currency_id, target_currency_id, rate_path, result_hash | تبدیل چندمرحله‌ای قابل بازتولید |

سه دقت باید جدا باشند: Currency Minor Unit، Accounting Precision و Display Precision. نرخ بازار، رسمی، بانکی، قراردادی و مالیاتی یک نوع داده واحد نیستند. نرخ مصرف‌شده در سند قطعی Snapshot می‌شود و تغییر نرخ منبع، مبلغ سند Posted را عوض نمی‌کند.

## 12. زیرمدل H — دفاتر فرعی و عملیات مالی

دفاتر فرعی باید به دفترکل کنترل‌شده متصل باشند و هیچ مانده موازیِ بدون تطبیق ایجاد نکنند.

| حوزه | موجودیت‌های پیشنهادی | کنترل اصلی |
|---|---|---|
| دریافتنی | `customer_account`, `ar_invoice`, `ar_invoice_line`, `ar_receipt`, `receipt_allocation`, `ar_credit_note` | مانده مشتری، سررسید، تخصیص و تطبیق با GL |
| پرداختنی | `supplier_account`, `ap_bill`, `ap_bill_line`, `ap_payment`, `payment_allocation`, `ap_debit_note` | مانده تأمین‌کننده، تأیید پرداخت و تطبیق با GL |
| خزانه‌داری | `cash_account`, `bank_account_ref`, `cash_transaction`, `bank_statement`, `bank_statement_line`, `bank_reconciliation` | مغایرت‌گیری بانکی، دسترسی محدود و ثبت منشأ |
| دارایی ثابت | `fixed_asset`, `asset_component`, `depreciation_book`, `depreciation_run`, `asset_movement`, `asset_disposal` | بهای تمام‌شده، استهلاک، کاهش ارزش و واگذاری |
| بودجه | `budget_version`, `budget_line`, `budget_control_rule`, `budget_actual_link` | تفکیک بودجه مصوب، اصلاحیه و عملکرد |
| فروش/خرید | `commercial_document_ref`, `invoice_accounting_snapshot` | مرجع سند عملیاتی و Snapshot مالی؛ مالکیت سفارش/محصول در دامنه مبدأ |
| حقوق و دستمزد | `payroll_batch_ref`, `payroll_accounting_summary` | نگهداری خلاصه/مرجع حسابداری؛ اطلاعات محرمانه پرسنلی در دامنه تخصصی |

تمامی اسناد فرعی باید به Journal Entry از طریق Source Link و Posting Reference متصل شوند. ایجاد سند فرعی نباید به‌تنهایی به معنی ثبت قطعی GL تلقی شود.

## 13. زیرمدل I — بین‌شرکتی و تلفیق گروه

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `intercompany_agreement` | agreement_id, entity_a_id, entity_b_id, terms_ref, valid dates | توافق بین دو شخصیت حقوقی |
| `intercompany_transaction` | transaction_id, seller_entity_id, buyer_entity_id, source_doc_ref, currency_id, amount, transaction_date | شناسه مشترک معامله در دو طرف |
| `intercompany_match` | match_id, transaction_id, seller_entry_ref, buyer_entry_ref, matched_amount, difference_code | تطبیق دو سوی معامله |
| `consolidation_scope` | scope_id, group_id, reporting_basis_id, reporting_currency_id, scope_version, period_rule | دامنه و نسخه تلفیق |
| `consolidation_member` | scope_id, legal_entity_id, ownership/control_pct, consolidation_method, valid dates | عضویت شرکت در اجرای تلفیق |
| `consolidation_run` | run_id, scope_id, period_id, run_version, data_cutoff, status, result_hash | اجرای immutable و قابل بازتولید |
| `consolidation_source_snapshot` | run_id, entity_id, book_id, ledger_cutoff, source_hash | Snapshot داده شرکت عضو |
| `consolidation_mapping_snapshot` | run_id, mapping_set_id, mapping_version, mapping_hash | تثبیت نگاشت حساب |
| `consolidation_fx_snapshot` | run_id, fx_rate_snapshot_id, rate_type, rate_hash | تثبیت نرخ‌های تبدیل |
| `consolidation_adjustment` | adjustment_id, run_id, entity_id, adjustment_type, journal_ref, approval_ref | تعدیلات تلفیقی؛ بدون دستکاری دفتر شرکت |
| `consolidation_elimination` | elimination_id, run_id, intercompany_match_id, amount, currency_id, rule_ref | حذف معاملات/مانده‌های درون‌گروهی |
| `consolidated_result_line` | run_id, statement_line_id, amount, presentation_currency_id, lineage_ref | خروجی نهایی با منشأ داده |

**قاعده حیاتی:** تلفیق به‌صورت Run نسخه‌دار انجام می‌شود و باید ورودی‌ها، Snapshot دفاتر، نسخه نگاشت، نرخ‌ها، قواعد، تعدیلات، حذف‌ها و خروجی hash شده را حفظ کند. اجرای مجدد، Run جدید می‌سازد؛ Run قبلی بازنویسی نمی‌شود.

## 14. زیرمدل J — مالیات، صورتحساب الکترونیکی و دفاتر تجاری

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `tax_code` | tax_code_id, tax_regime_id, code, tax_type, effective dates | کد مالیاتی نسخه‌دار |
| `tax_rate` | tax_rate_id, tax_code_id, rate, effective dates, source_ref | نرخ مالیاتی تاریخ‌اثر‌دار |
| `tax_determination` | determination_id, source_doc_ref, tax_code_id, taxable_base, tax_amount, rule_pack_ref | محاسبه مالیات با نسخه قواعد |
| `tax_return` | return_id, legal_entity_id, tax_period_id, tax_regime_id, status | اظهارنامه در محدوده شرکت/رژیم |
| `tax_return_line` | return_line_id, return_id, tax_code_id, amount, source_lineage_ref | ردیف اظهارنامه قابل ردیابی |
| `e_invoice_submission` | submission_id, legal_entity_id, invoice_ref, protocol_version, payload_hash, status | ارسال صورتحساب مالیاتی الکترونیکی |
| `filing_attempt` | attempt_id, submission_id, attempted_at, response_code, response_hash | هر تلاش ارسال append-only |
| `filing_package` | package_id, legal_entity_id, filing_type, period_id, schema_version, package_hash | بسته دفاتر/گزارش ارسالی |
| `filing_evidence` | evidence_id, package_id, receipt_ref, response_hash, submitted_at | رسید و نتیجه ارسال |

صورتحساب الکترونیکی مالیاتی و فرآیند ارسال دفاتر تجاری الکترونیکی دو جریان مستقل‌اند؛ نباید در یک جدول یا یک وضعیت عملیاتی ادغام شوند. هر Integration باید نسخه پروتکل، payload hash، پاسخ و تلاش‌های ارسال را ثبت کند. این مدل ادعای اتصال یا انطباق فعال با هیچ سامانه دولتی ندارد.

## 15. زیرمدل K — چندزبانه، Locale، تقویم و گزارش

| موجودیت | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `language` | language_id, bcp47_tag, script, default_direction | زبان/اسکریپت استاندارد |
| `locale` | locale_id, bcp47_tag, direction, number_format_ref, date_format_ref, calendar_ref | Locale نمایش مستقل |
| `localized_text` | text_id, owner_type, owner_id, locale_id, field_key, text_value, source_locale_id | ترجمه داده‌های مرجع |
| `translation_review` | translation_id, review_status, reviewer_ref, reviewed_at, source_ref | وضعیت اعتبار ترجمه |
| `document_language_snapshot` | document_ref, locale_id, language_id, template_version, rendered_hash | زبان و قالب خروجی صادرشده |
| `report_template` | template_id, report_type, version, reporting_basis_id | قالب گزارش نسخه‌دار |
| `report_template_line` | template_line_id, template_id, line_code, expression_ref, order_no | خطوط صورت مالی و گزارش |
| `report_line_mapping` | template_line_id, account_mapping_rule_id, valid dates | نگاشت حساب به سطر گزارش |
| `report_generation_run` | report_run_id, book_id/group_scope_id, period_id, locale_id, currency_id, data_hash | اجرای گزارش قابل بازتولید |
| `report_output_artifact` | artifact_id, report_run_id, format, content_hash, storage_ref | خروجی PDF/Excel/CSV در سرویس فایل |

حداقل زبان‌های آغازین پیشنهادی: فارسی، انگلیسی و عربی؛ معماری باید زبان‌های آینده را بدون تغییر هویت داده بپذیرد. BCP 47، RTL/LTR، متن ترکیبی، ارقام فارسی/عربی/لاتین، تقویم مالی، تقویم نمایشی و منطقه زمانی جدا مدیریت می‌شوند. ترجمه داخلی استاندارد، جایگزین متن رسمی یا ترجمه دارای مجوز نیست.

## 16. زیرمدل L — ممیزی، تأیید و اتصال به AFX-CORE

| موجودیت/مرجع | فیلدهای مفهومی کلیدی | قاعده |
|---|---|---|
| `core_actor_ref` | external_actor_id, actor_type, issuer_ref | فقط شناسه مرجع از AFX-CORE؛ بدون جدول User محلی |
| `core_authorization_ref` | decision_ref, policy_ref, scope_ref, evaluated_at | ارجاع به تصمیم مجوز Core؛ مجوز در Accounting بازتولید نمی‌شود |
| `approval_case` | approval_case_id, business_object_ref, approval_policy_ref, status | گردش تأیید کسب‌وکاری؛ Policy و اختیار پایه در Core |
| `approval_step` | approval_step_id, approval_case_id, approver_actor_ref, decision, decided_at | ثبت تصمیم و تفکیک وظایف |
| `accounting_audit_event` | event_id, aggregate_ref, event_type, actor_ref, occurred_at, payload_hash, previous_hash | رویداد دامنه‌ای append-only |
| `evidence_reference` | evidence_id, evidence_type, storage_ref, content_hash, captured_at, source_ref | مرجع شواهد با hash و منشأ |
| `integration_outbox` | event_id, aggregate_ref, event_type, schema_version, payload_ref, published_at | انتشار قابل اطمینان رویدادهای دامنه |
| `integration_inbox` | consumer_ref, external_event_id, received_at, processing_status, payload_hash | جلوگیری از پردازش تکراری |

**تفکیک وظایف (SoD):** ایجاد، ثبت قطعی، تأیید، پرداخت، بستن دوره، بازگشایی دوره، تغییر نرخ دستی و تغییر کدینگ باید قابل تفکیک و محدودسازی باشند. جدول‌های این دامنه گردش کار و شواهد مالی را نگه می‌دارند؛ هویت، نقش و مجوز نهایی در AFX-CORE ارزیابی می‌شود.

## 17. قیود یکپارچگی و قواعد کلیدی

1. تمام موجودیت‌های مالی دارای شناسه پایدار، مالکیت محدوده‌ای، وضعیت و زمان‌های ایجاد/اثر هستند.
2. Legal Entity، Accounting Book، Currency، Fiscal Period و Chart Version در سند Posted باید به‌صورت ارجاع معتبر و قابل بازسازی ثبت شوند.
3. یک Journal Entry فقط به یک Book تعلق دارد؛ بین‌شرکتی در دو Book مستقل ثبت و با شناسه مشترک تطبیق داده می‌شود.
4. مجموع Functional Debit و Functional Credit هر سند Posted برابر است؛ کنترل در دقت canonical و قبل از گردکردن نمایشی انجام می‌شود.
5. هر خط باید حساب مجاز برای ثبت، دوره باز، ارز معتبر و قواعد ابعاد لازم را داشته باشد.
6. کلید یکتای idempotency برای درخواست ثبت و شناسه منبع برای جلوگیری از ثبت دوباره الزامی است.
7. شماره سند در محدوده‌ای صریح (حداقل Book + Fiscal Year + Journal Type) یکتا و غیرقابل بازاستفاده است؛ الگوی دقیق با سیاست کشور/شرکت تعیین می‌شود.
8. تاریخچه نسخه کدینگ، قواعد، نرخ‌ها، ترجمه‌ها و عضویت گروهی حذف یا بازنویسی نمی‌شود.
9. داده‌های Posted و نتایج Runهای تلفیق/گزارش به نسخه‌های ورودی و hash خروجی متصل‌اند.
10. تاریخ‌های اثر باید بازه‌های معتبر و غیرمتعارض داشته باشند؛ هم‌پوشانی فقط در صورت مجاز بودن مدل رابطه پذیرفته می‌شود.
11. هر تبدیل ارز باید نوع نرخ، جهت مظنه، منبع، تاریخ اثر، دقت و سیاست گردکردن مشخص داشته باشد.
12. مجموع تخصیص ابعاد و نگاشت‌های یک‌به‌چند باید طبق قاعده مصوب دقیقاً کنترل شود.
13. حذف فیزیکی سوابق مالی قطعی ممنوع؛ نگهداری/آرشیو مطابق قانون و سیاست retention مصوب.
14. داده حساس ثبتی، بانکی، مالیاتی و اسناد اشخاص با least privilege و masking مناسب حفاظت می‌شود.
15. هر خروجی قانونی باید نسخه قالب، زبان مرجع، داده ورودی و مرجع مقررات مورد استفاده را ثبت کند.

## 18. نمونه سناریوهای End-to-End که ERD باید پوشش دهد

- ثبت خرید ارزی یک شرکت با ارز معامله متفاوت از ارز کارکردی و تثبیت نرخ در سند قطعی.
- ثبت فاکتور فروش و تولید سند حسابداری یکپارچه با مرجع سند مبدأ و جلوگیری از ثبت تکراری.
- ارائه صورتحساب فروش، دفتر روزنامه، دفتر کل، معین و ترازنامه از یک منبع داده حسابداری با گزارش‌های نسخه‌دار.
- بستن دوره شرکت A بدون بستن یا تغییر دوره شرکت B.
- اصلاح سند قطعی از طریق سند معکوس/اصلاحی با حفظ پیوند به سند اولیه.
- تغییر کدینگ یا استاندارد عملیاتی از تاریخ اثر مشخص بدون تغییر تاریخچه.
- تهیه گزارش مالیاتی و بسته دفاتر تجاری الکترونیکی با دو پروتکل و دو جریان وضعیت مستقل.
- تلفیق شرکت‌های چندکشوری با ارزهای کارکردی متفاوت و ارز ارائه گروه، با ثبت نرخ‌ها، نگاشت‌ها و حذف معاملات درون‌گروهی.
- اجرای مجدد تلفیق پس از اصلاح نرخ یا نگاشت، بدون بازنویسی Run قبلی.
- نمایش یک گزارش واحد به فارسی RTL، عربی RTL و انگلیسی LTR بدون تغییر مبلغ، شناسه یا تاریخ canonical.
- کنترل SoD برای جلوگیری از اینکه یک عامل تمام مراحل ایجاد، ثبت، تأیید و پرداخت یک سند حساس را به‌تنهایی انجام دهد.
- بازیابی منشأ هر رقم صورت مالی تا حساب، خطوط سند، سند مبدأ، نرخ و قاعده اعمال‌شده.

## 19. تصمیم‌های باز — نباید با فرض یا داده ساختگی پر شوند

| شناسه | تصمیم باز | مالک تصمیم |
|---|---|---|
| D-01 | فهرست واقعی Legal Entityها، کشور ثبت و شناسه‌های ثبتی | مالک کسب‌وکار/حقوقی |
| D-02 | ارز کارکردی هر شرکت و Book | مدیر مالی همان شرکت |
| D-03 | استاندارد عملیاتی و استاندارد قانونی هر شرکت | مدیر مالی/حسابدار خبره |
| D-04 | چارچوب گزارشگری تلفیقی گروه | مدیر مالی گروه/هیئت حاکمیت |
| D-05 | نیاز واقعی به Bookهای موازی statutory/tax/management | مدیر مالی و متخصص مقررات |
| D-06 | ساختار کدینگ هر شرکت و Group CoA | مدیر مالی و حسابدار خبره |
| D-07 | تقویم مالی، سال مالی و سیاست بستن دوره هر شرکت | مدیر مالی |
| D-08 | منابع نرخ مجاز و سیاست نرخ خرید/فروش/مالیات/گمرک/تسعیر | خزانه‌داری و مدیر مالی |
| D-09 | دقت محاسبات داخلی و روش گردکردن | مدیر مالی/متخصص سیستم |
| D-10 | زبان مرجع حقوقی اسناد و زبان‌های گزارش رسمی | حقوقی/مدیر مالی |
| D-11 | حوزه‌های قضایی و نسخه Rule Packهای موردنیاز در Release اول | مالیات/حقوقی |
| D-12 | دامنه دفاتر فرعی در Release اول (AR/AP/Bank/Assets/Payroll/Budget) | مالک محصول و مدیر مالی |
| D-13 | الزامات نگهداری، محرمانگی و محل داده | حقوقی/امنیت |
| D-14 | سیاست مالکیت، کنترل، روش تلفیق و تاریخ ورود/خروج اعضای گروه | حاکمیت گروه |

## 20. برنامه اعتبارسنجی و معیار پذیرش ERD

پیش از تبدیل این مدل به Schema باید موارد زیر انجام شوند:

- [ ] بازبینی تطبیق با ADR-ACC-001، ADR-ACC-002 و ADR-ACC-003.
- [ ] تأیید مدل Legal Entity، Group Membership و Control Assessment.
- [ ] تأیید مرز Accounting Book در برابر Accounting Basis و قاعده دفتر موازی.
- [ ] تأیید مدل چندمبنایی بدون کپی غیرضروری دفترکل.
- [ ] بازبینی دفترکل دوطرفه، Posting Atomicity، Idempotency و Immutability.
- [ ] تأیید مدل ارز معامله/کارکردی/ارائه، FX Snapshot و Revaluation.
- [ ] تأیید Chart Version، Mapping و Dimension Allocation.
- [ ] تأیید Fiscal Calendar، Period Close و Reopen Control.
- [ ] تأیید Intercompany Matching و Consolidation Reproducibility.
- [ ] تأیید جریان‌های مستقل Tax E-Invoice و Electronic Commercial Books.
- [ ] تأیید مدل چندزبانه، RTL/LTR، Locale، تقویم و Snapshot خروجی.
- [ ] تأیید AFX-CORE Boundary و عدم ایجاد هویت/مجوز موازی.
- [ ] بازبینی امنیت، SoD، Audit، Retention و Evidence.
- [ ] تهیه Data Dictionary، Cardinality Matrix و Constraints Catalog.
- [ ] اجرای سناریوهای مالی نمونه با حسابدار خبره و تطبیق نتایج.
- [ ] تصویب رسمی مدل توسط مالک کسب‌وکار مالی، Architecture Governance و Security.
- [ ] پس از تصویب، طراحی Physical ERD و سپس Schema در مرحله جداگانه.

## 21. خارج از محدوده این نسخه

این نسخه موارد زیر را پیاده‌سازی یا تصویب نمی‌کند:

- DDL، SQL Schema، ORM Model یا Migration؛
- API و Event Contract اجرایی؛
- اتصال واقعی به سامانه مالیاتی/بانکی یا منبع نرخ؛
- انتخاب استاندارد یا نرخ برای شرکت واقعی؛
- Seed کردن شرکت‌ها، درصد مالکیت یا حساب‌های واقعی؛
- تفسیر حقوقی مقررات یا ادعای انطباق قانونی؛
- مجوز دسترسی به داده تولید یا استقرار.

## 22. ارزیابی کیفیت

هدف طراحی حداقل **9.9/10** است. امتیاز فعلی به‌صورت رسمی صادر نمی‌شود؛ زیرا تصمیم‌های باز، بازبینی مستقل، سناریوهای عددی، تطبیق استانداردی و شواهد آزمون تکمیل نشده‌اند. تکمیل پوشش موجودیت‌ها به‌تنهایی اثبات کیفیت یا آمادگی تولید نیست.

---

**پایان ACC-ERD-001 — نسخه 0.1 — Proposed / Conceptual / Non-executable**
