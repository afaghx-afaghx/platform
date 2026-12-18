# AFAGHX Seller Dashboard Architecture v1.1

- **Document ID:** AFAGHX-SELLER-DASHBOARD-001
- **Version:** 1.1
- **Layer:** EXPERIENCE
- **Status:** Implementation candidate; not production-approved
- **Parent foundation:** `experience/seller/`, PR #306

## Scope

This increment extends the existing seller portal rather than creating a parallel application. It introduces:
1. A five-level product promotion selector and its measurement/financial requirements.
2. A global AI Business Copilot entry point and context-aware content-assistance workspace.
3. Explicit capability boundaries: this UI does not claim that promotion purchases, seller data APIs, or model inference are live.

## Nine navigation groups

1. Workspace and overview
2. Store, users and account security
3. Products and inventory
4. Sales and orders
5. Purchase requests and RFQ
6. Customers and communications
7. Operations and logistics
8. Marketing and advertising
9. Reports and intelligence

Unavailable modules remain visibly unavailable until their seller-specific API and permission contracts are approved. Do not populate operational metrics with fixture data.

## Product promotion levels

The seller may inspect/select a tier from 1 to 5 stars in the UI. The five tiers are promotion inventory levels, not customer ratings or product quality scores.

| Tier | Label |
|---|---|
| 1 | Base |
| 2 | Enhanced |
| 3 | Standard promotion |
| 4 | Featured |
| 5 | Premium |

A tier selection in this UI is a local preview only. It must not create a purchase, charge a seller, reserve inventory, or affect ranking until the promotion domain contract and a server-authorized purchase workflow exist.

### Required domain-owned concepts

- PromotionTier and versioned tier policy
- ProductPromotion
- PromotionEligibility
- PromotionPurchase / invoice reference
- PromotionSchedule
- PromotionEvent
- PromotionPerformance
- PromotionAuditLog

### Measurement definitions

- Impression: server-verifiable eligible product placement rendered to a user/session.
- Click: deduplicated interaction linked to an impression or eligible placement.
- CTR: valid clicks divided by valid impressions for the same attribution window.
- Product view, selection, conversion and attributed revenue must have explicit event definitions and attribution windows.
- Invalid, automated and suspicious traffic must be excluded or separately classified.
- Customer review score must remain separate from paid promotion tier.
- Billing currency, price, duration, refunds, tax treatment and commission are unresolved business-policy inputs; do not invent values in UI or API.

### Required safeguards

- Idempotent event ingestion and purchase commands.
- Tenant/seller/product ownership enforcement on the server.
- Immutable audit trail for tier, price, schedule and billing changes.
- No client-supplied seller identity or tenant context is trusted.
- Promotion ranking must not override relevance, safety, eligibility or platform policy.

## Global AI Business Copilot

The assistant entry point is present throughout the seller workspace. The current UI provides prompt composition and context selection only; it does not call a model or claim to generate AI content.

### Required capabilities

- Product title, short/long description, attributes and SEO drafts.
- Multilingual translation and rewriting.
- RFQ response and quotation drafts.
- Customer communication drafts.
- Marketing campaign and channel-specific copy.
- Report explanation and business insights from authorized data only.
- Context-aware help for all nine navigation groups.

### Required server-side components

- AI orchestration service
- Provider-neutral model adapter
- Prompt/template registry with versioning
- Tenant-scoped context retrieval
- Input/output safety and factuality validation
- Human approval workflow
- Usage, quota and cost metering
- Audit and retention controls

### Security and approval rules

- Every request is authenticated and authorized through the canonical Gateway and AFX-CORE SecurityContext.
- The server derives tenant, seller, membership and permissions; client-provided identifiers are not authoritative.
- Only minimum necessary, authorized context may be sent to a model provider.
- Secrets, credentials, payment data and unrelated tenant data are excluded.
- Model output is an untrusted draft. Publishing, messaging, pricing, financial actions and account/security changes require separate permission checks and explicit human confirmation.
- Provider outage, invalid output, policy rejection or authorization uncertainty fails closed.
- Provider selection is configurable; no provider credential is placed in browser code.

### Proposed API contracts (not active endpoints)

Potential versioned operations may be specified after the owning service and security review approve them:
- `POST /ai/v1/generate`
- `POST /ai/v1/rewrite`
- `POST /ai/v1/translate`
- `POST /ai/v1/analyze`
- `GET /ai/v1/jobs/{job_id}`

These are design candidates only. Do not call them from the browser or document them as deployed APIs.

## Experience architecture

- The seller portal remains an EXPERIENCE-only application.
- All business data access is through approved versioned APIs.
- The application must not connect to Core or Domain databases.
- No parallel authentication or authorization logic is introduced.
- Fail closed on 401/403, malformed responses, missing seller permission contracts and network errors.
- The assistant is a shared UI capability, not a tenth navigation group.
- Promotion tier is displayed separately from customer rating.

## Acceptance gates

1. All nine groups are represented; unavailable modules are clearly gated.
2. Five-tier selection is keyboard accessible and explicitly preview-only.
3. No price, impression, click, conversion or revenue values are fabricated.
4. AI entry point is available across seller workspace routes.
5. AI composition UI does not send requests until a reviewed server contract exists.
6. No token persistence or provider secrets in browser code.
7. Seller/tenant isolation is enforced server-side.
8. Static tests and exact-head CI pass.
9. Browser tests cover RTL, responsive behavior, accessibility and fail-closed states.
10. Independent architecture and security review is recorded before production approval.

## Release status

This document and UI increment do not authorize production deployment, database migration, DNS changes, payment collection, model-provider activation or merging to `main`. Completion requires exact-SHA CI, review, approved API/permission contracts and deployment evidence.
