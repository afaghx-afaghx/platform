# AFAGHX Seller Dashboard API Contract — v1.1 Draft

- Contract ID: `AFAGHX-SELLER-API-001`
- Version: `1.1-draft.1`
- Status: **Proposal only — not implemented, not an active API**
- Owning boundary: canonical Gateway → AFX-CORE SecurityContext → owning Domain services
- Consumer: `experience/seller`
- Related: `AFAGHX-SELLER-DASHBOARD-001-v1.1.md`, `docs/contracts/product-runtime-v1.yaml`, `docs/contracts/product-offer-entity-ownership-v1.json`

> This document is a design proposal to unblock domain/API review. The routes and permission identifiers below must not be called by the browser until implemented, registered in Gateway, authorized by AFX-CORE, tested and approved. The current Gateway product surface exposes only a protected single-product GET route; this document does not imply the remaining routes exist.

## 1. Non-negotiable boundary rules

1. Browser experience never connects to Core, Domain or PostgreSQL directly.
2. Gateway authenticates the access token and constructs the immutable SecurityContext. Domain handlers receive SecurityContext, never a raw browser token.
3. Tenant, seller organization, membership, role and permission scope are derived server-side. Login may accept a tenant/organization selector, but AFX-CORE must resolve an active tenant membership and active organization membership before issuing a scoped session. The selector is never authority. Ignore client-supplied seller IDs, organization IDs, tenant headers/query parameters, role claims and permission claims on subsequent protected requests.
4. Every product, offer and promotion read/write verifies resource ownership against the SecurityContext and the owning domain.
5. Product owns catalog identity/content/media. Offer owns commercial availability and price. Inventory owns stock. Order owns order state. Marketing Promotion owns paid placement and campaign attribution. No cross-domain table ownership.
6. All mutation commands require request validation, authorization, idempotency where retryable, audit events and concurrency control.
7. Fail closed on missing SecurityContext, unavailable authorization, stale policy, provider failure or malformed upstream responses.
8. All endpoints are versioned, no-store for private seller data, request-ID traced, rate-limited and covered by exact-SHA tests.

## 1.1 Current implementation blocker — seller organization scope

The default-branch implementation remains tenant-scoped. The current PR candidate adds an Organization / Membership persistence model and immutable organization-scoped SecurityContext v2, but it is **not merged, independently reviewed, or production-proven**.

- Login may submit organizationId only as a requested context selector. AFX-CORE verifies that the authenticated user has an active membership in that organization under the selected tenant before creating the session.
- The active organization, membership identity, effective organization roles and explicit branch grants are resolved from Core persistence on every access-token authentication. They are never accepted from headers, query parameters, or protected-request bodies.
- Disabled organization or membership state invalidates an existing organization-scoped access token on its next authentication.
- Organization-scoped authorization uses organization membership roles, not tenant roles. Branch authorization requires an explicit active branch grant.
- No seller product list/create/update/publish route is enabled by this work. Those routes remain blocked until the candidate model passes exact-SHA PostgreSQL and Gateway tests, review, and approval.

Track the implementation and acceptance evidence in GitHub Issue [#309](https://github.com/afaghx-afaghx/platform/issues/309). This API contract remains design-only.

## 2. Product workspace API proposal

| Method and route | Purpose | Proposed permission | Owner |
|---|---|---|---|
| `GET /v1/seller/products` | Cursor-paginated products belonging to the authorized seller | `seller:product:read` | Product Domain + AFX-CORE ownership |
| `GET /v1/seller/products/{productId}` | Product detail projection | `seller:product:read` | Product Domain |
| `POST /v1/seller/products` | Create catalog product draft | `seller:product:create` | Product Domain |
| `PATCH /v1/seller/products/{productId}` | Update allowed catalog fields with version precondition | `seller:product:update` | Product Domain |

### Product DTO boundary

Product projection may contain catalog identity, localized title/description, category, attributes, media references, lifecycle state and timestamps. It must not absorb offer price, inventory quantity, payment state, order state or paid promotion state. Those are separately owned projections.

List filters must be bounded and validated. Cursor pagination is preferred; arbitrary unbounded page sizes and tenant selectors are forbidden. Draft, pending-review, active, rejected and archived states must have explicit transition policy. The client cannot activate or publish a product merely by setting a status field.

## 3. Five-tier product promotion model

The five stars represent a **paid promotion tier**, not product quality, seller reputation or customer review score.

| Tier | Display label | Meaning |
|---|---|---|
| 1 | Base | Lowest promotion priority |
| 2 | Enhanced | Higher promotion priority than tier 1 |
| 3 | Standard | Middle promotion tier |
| 4 | Featured | High promotion priority |
| 5 | Premium | Highest eligible promotion tier |

The exact ranking weight, inventory allocation, price, currency, duration, taxes, refund policy and commission are commercial-policy decisions. They must be versioned and approved by the platform; do not infer them from the star count.

### Promotion API proposal

| Method and route | Purpose | Proposed permission |
|---|---|---|
| `GET /v1/seller/products/{productId}/promotion` | Read current promotion and eligibility | `seller:promotion:read` |
| `POST /v1/seller/products/{productId}/promotion/quote` | Return server-calculated tier price, currency, duration, tax and policy version; no charge | `seller:promotion:quote` |
| `POST /v1/seller/products/{productId}/promotion/purchase` | Explicitly confirm a quoted promotion purchase | `seller:promotion:purchase` |

Purchase requirements:
- Quote has a short server-defined expiry and immutable policy version.
- Purchase command references the quote ID; the server recalculates eligibility and price.
- Require an idempotency key and explicit confirmation; repeated requests must not double-charge.
- Payment authorization/capture is owned by the payment boundary, not the Product Domain or browser.
- Promotion activation occurs only after authoritative payment success and audit recording.
- Ownership, active product state, seller entitlement, campaign limits and policy version are rechecked server-side.
- No UI star click is a purchase or activation command.

## 4. Click and impression attribution proposal

Proposed ingestion route: `POST /v1/marketing/events`, owned by Marketing/Attribution, not Product Domain.

Minimum event fields:
- `eventId`: unique event identifier for idempotent ingestion.
- `eventType`: `impression` or `click`.
- `productId`, `promotionId`, `placementId`.
- `impressionId`: required for a click and linked to its eligible impression.
- `occurredAt`: client timestamp is advisory only; server receipt time is authoritative.
- `sessionCorrelation`: privacy-reviewed pseudonymous correlation value, never a raw credential.

Server requirements:
- Validate that the product and promotion were eligible for the placement at event time.
- Deduplicate event IDs and suspicious repeated clicks.
- Detect bots, invalid traffic, self-click patterns and anomalous bursts; classify rather than silently inflate metrics.
- Define attribution windows and timezone rules centrally.
- Compute CTR as valid attributed clicks / valid eligible impressions for the same cohort and window. Do not mix unique and total counts.
- Expose aggregate seller metrics only after seller ownership authorization and privacy thresholds.
- Do not promise a fixed search position or guaranteed sales from a paid tier.

## 5. AI Business Copilot API proposal

The assistant is a shared capability across all nine dashboard groups, not a tenth business group. The UI sends an intent and minimum required content; the server decides what context can be retrieved.

Proposed routes:
- `POST /v1/ai/requests` — create a generation/rewrite/translation/analysis job.
- `GET /v1/ai/requests/{requestId}` — retrieve job status and draft output.

Proposed permission: `seller:ai:generate`; context-specific tools must additionally enforce the underlying read permission (for example product read, RFQ read, customer communication read or analytics read). AI permission alone never grants access to business data.

Supported initial task types:
- `product_content`: localized title, short/long description, attributes and SEO draft.
- `translation`: translate/rewrite seller-provided text into an explicitly selected language.
- `marketing_copy`: campaign and channel-specific copy draft.
- `rfq_response`: draft response based only on an authorized RFQ and approved offer facts.
- `customer_reply`: draft only; no message is sent.
- `analytics_explanation`: explain only aggregates the user is authorized to read.
- `workspace_help`: explain the current dashboard module using approved documentation.

Request body must not accept authoritative tenant/seller IDs, permissions, arbitrary SQL, provider names, provider credentials or unrestricted data-source URLs. Context is assembled server-side from SecurityContext and narrowly scoped domain queries.

### AI processing and output controls

1. Authenticate and authorize at Gateway and owning service.
2. Validate task type, input length, locale, quotas and content policy.
3. Retrieve only minimum necessary tenant-scoped context under the user's existing permissions.
4. Route through a provider-neutral adapter selected by server policy. Provider selection is not client-controlled.
5. Record model/provider identifier, prompt-template version, policy version, input/output hashes, token/cost usage, request ID and outcome; do not log secrets or unnecessary personal data.
6. Treat model output as untrusted draft. Validate structure, claims, prohibited content and factual consistency against authorized source data.
7. Return a draft with provenance/limitations; publishing, changing product data, changing price, sending messages, purchasing promotion or performing financial/security actions requires a separate authorized command and explicit human confirmation.
8. Apply retention, deletion, regional processing and provider data-use rules approved by governance. If policy or provider eligibility is unresolved, do not send data externally.

The provider-neutral design must not assume a particular cloud provider or move secrets into browser code. Existing AI provider governance for the engineering agent is not, by itself, approval to use the same provider configuration for seller-facing AI.

## 6. Nine-group capability map

| Dashboard group | Copilot tasks | Required data permission |
|---|---|---|
| 1. Workspace and overview | Explain authorized KPIs, summarize pending tasks | Relevant KPI/task read permissions |
| 2. Store, users and account security | Explain settings and approved help content only | No sensitive security context by default; specific read permission if required |
| 3. Products and inventory | Product copy, SEO, translation, attribute suggestions | Product read; inventory read only if task needs it |
| 4. Sales and orders | Draft order/customer explanations | Order read |
| 5. Purchase requests and RFQ | Draft RFQ responses and quotation text | RFQ read and offer read |
| 6. Customers and communications | Draft customer replies and segments summary | CRM/customer read; sending remains separate |
| 7. Operations and logistics | Explain shipment/return status and draft operational notices | Logistics read |
| 8. Marketing and advertising | Campaign copy, channel variants, performance explanation | Marketing read |
| 9. Reports and intelligence | Explain reports and summarize authorized aggregates | Report/analytics read |

The Copilot must not expose user-management secrets, active session tokens, payment credentials, unrelated tenant data or hidden internal policy. If the user lacks permission, provide general help without retrieving restricted records.

## 7. Error model and observability

Use stable machine-readable errors: `unauthenticated`, `forbidden`, `not_found`, `validation_failed`, `conflict`, `quote_expired`, `idempotency_conflict`, `rate_limited`, `provider_unavailable`, `policy_blocked`, `internal_error`. Responses include a request ID, never stack traces or provider secrets.

Audit records must identify actor from SecurityContext, tenant from server authority, resource, action, policy version, outcome, timestamp and request ID. Avoid logging full prompts or customer content unless explicitly approved under data-retention policy.

## 8. Implementation sequence and gates

1. Domain/API owners approve Product and Offer projections and seller membership/permission mapping.
2. Gateway route policies and AFX-CORE permission registry are implemented and tested.
3. Product list/detail/create/update API is implemented with tenant isolation and lifecycle tests.
4. Promotion tier policy, quote, purchase, payment handoff, idempotency and audit are implemented.
5. Marketing impression/click ingestion, deduplication, fraud classification and attribution are implemented.
6. AI orchestration, context retrieval, provider policy, validation, metering and retention are implemented.
7. Browser integration is enabled only against the reviewed contracts.
8. Independent architecture/security review, exact-head CI and evidence are recorded.

**Current status:** steps 1–8 are not claimed complete by this draft. No route in this document is represented as live. This proposal authorizes no merge, production deployment, payment collection, database migration or provider activation.


## 9. Candidate organization scope contract (PR #308; pending review)

The candidate SecurityContext v2 includes:
- tenantId: authenticated tenant membership scope.
- organizationId: selected, server-verified organization or null.
- organizationMembershipId: exact active membership record or null.
- roles: effective roles in the selected organization (tenant roles when no organization is selected).
- tenantRoles: separate tenant membership roles.
- branchIds: immutable, explicitly granted active branch IDs.

The persistence candidate models seller organizations and child branches, organization memberships, explicit branch grants, lifecycle status, legal-entity references, tenant-bound foreign keys and indexes. Existing tenant memberships remain intact. Session organization columns are added idempotently for existing PostgreSQL installations.

This is candidate implementation evidence, not a production migration approval. Before activating seller CRUD, reviewers must verify migration behavior on an existing schema, PostgreSQL integration tests, cross-tenant/cross-organization denial, membership/organization disablement, branch grants, role separation, audit behavior and exact-SHA CI.