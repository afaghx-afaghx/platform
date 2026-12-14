# Accounting Domain

**Status:** Proposed foundation — documentation only  
**Repository:** `afaghx-afaghx/platform`  
**Branch:** `feat/accounting-domain-foundation`


## Architecture decisions

- [ADR-ACC-001 — معماری کلان دامنه حسابداری](docs/adr/ADR-ACC-001-accounting-domain-architecture.md): Proposed; defines bounded-context ownership and platform boundaries.
- [ADR-ACC-002 — مدل شخصیت حقوقی، شرکت و شعبه](docs/adr/ADR-ACC-002-legal-entity-branch-organization.md): Proposed; separates Organization, Legal Entity, Accounting Book and Branch.
- [ADR-ACC-003 — معماری دفترکل چندمبنایی و چندکشوری](docs/adr/ADR-ACC-003-multibasis-ledger-architecture.md): Proposed; defines independent company ledgers, operational vs group reporting bases, multi-currency, multilingual reporting and posting invariants.

- [ACC-STD-MODEL-001 — مدل استانداردهای حسابداری و موتور انطباق چندکشوری](docs/standards/ACCOUNTING-STANDARDS-COMPLIANCE-MODEL.md): Proposed; separates accounting frameworks, jurisdictional adoption, tax regimes, regulatory obligations and filing protocols, with versioned rule packs and evidence controls.

- [ACC-GROUP-MODEL-001 — مدل ساختار شرکت مادر، شرکت‌های تابعه و محدوده تلفیق](docs/group/CORPORATE-GROUP-STRUCTURE-MODEL.md): Proposed; models the legal ownership graph, control assessment, time-bounded relationships, group reporting scope and intercompany reconciliation without inventing actual entity data.

- [ACC-COA-MODEL-001 — معماری کدینگ حساب چنداستانداردی](docs/coa/CHART-OF-ACCOUNTS-MULTI-STANDARD-MODEL.md): Proposed; defines stable account identity, versioned charts, independent dimensions, multi-standard mappings and historical reproducibility.

- [ACC-MULTI-MODEL-001 — مدل چندارزی، چندتقویمی و چندزبانه](docs/multicurrency/MULTI-CURRENCY-MULTILINGUAL-MODEL.md): Proposed; defines currency identities, FX rate provenance, functional/presentation currency, precision, locale, calendars and reproducible multilingual reports.\n- [ACC-ERD-001 — مدل مفهومی جامع داده و ERD حسابداری](docs/erd/ACC-ERD-001-comprehensive-accounting-logical-erd.md): Proposed / Conceptual / Non-executable; integrates legal entities, books, standards, COA, periods, immutable ledger, currencies, subledgers, intercompany, consolidation, tax filing and multilingual reporting.

All ADRs remain non-executable proposals until the required business, security and architecture approvals are recorded. No schema, migration, runtime or production integration is authorized by these documents alone.

## Published specification

- [Accounting System RFP — Version 1.0](docs/RFP.md): final procurement document for receiving technical and commercial proposals. Internal document quality review: 9.9/10.
- The RFP does not authorize runtime implementation, database changes, tax production integration, or deployment. Those activities remain subject to approved ADRs, detailed discovery, security review, and the governance gates below.

## Purpose

The Accounting domain is the business capability for company finance and accounting workflows, including multi-branch accounting, general ledger, journals, receivables, payables, treasury, budgeting, financial reporting, and tax-compliance workflows.

The domain is intended to support the AFAGHX organization and its authorized legal entities and branches. Its exact product scope, legal-entity model, and rollout boundaries must be approved before implementation.

## Architectural boundaries

- This domain owns its accounting business rules and accounting records.
- It must use AFX-CORE for identity, authentication, authorization, tenant context, membership, policy, and audit primitives.
- It must not create a parallel user, identity, authentication, authorization, or tenant authority.
- It must not access another domain's persistence directly.
- Cross-domain interaction must use approved, versioned API or event contracts.
- Experience applications must not connect directly to this domain's database.
- Tax-platform integrations must use documented, authorized interfaces and must not store user passwords or private signing keys in source control.
- Financial records must be auditable; posted records must not be silently overwritten or deleted.

## Planned capability areas

1. General ledger and chart of accounts
2. Journal entries and accounting periods
3. Multi-company, branch, and cost-center accounting
4. Cash, bank, and treasury management
5. Accounts receivable and accounts payable
6. Sales and purchase invoice accounting
7. Fixed assets and depreciation
8. Payroll accounting integration
9. Budgeting and cost control
10. Financial statements and management reporting
11. Tax invoices and Taxpayer System integration
12. Electronic commercial books preparation and submission workflow
13. Document evidence and audit trail

These are planning areas, not implemented features or claims of legal compliance.

## Initial structure

- `docs/` — domain requirements, RFP, workflows, and decisions
- `contracts/` — versioned API and event contracts
- `src/` — domain application and business logic (only after architecture approval)
- `tests/` — unit, integration, contract, and security tests

## Governance gates before implementation

1. Create and approve an Architecture Decision Record (ADR) defining domain ownership, dependencies, and integration boundaries.
2. Confirm legal-entity, branch, fiscal-period, currency, and accounting-ledger models.
3. Approve the accounting data model and migration strategy.
4. Define tax integration methods against current official specifications; distinguish taxpayer e-invoice APIs from electronic commercial books submission workflows.
5. Define authorization, segregation-of-duties, audit, retention, backup, and recovery requirements.
6. Add automated tests and CI evidence before declaring any capability complete.

## Current implementation state

No accounting runtime, database schema, API, tax connector, or production integration is implemented by this foundation commit.
