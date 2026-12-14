# AFAGHX Master Architecture Specification

**Status:** SUPERSEDED / HISTORICAL BASELINE  
**Version:** 1.0.0  
**Original authority:** AFAGHX Architecture Governance  
**Original effective date:** 2026-09-05  
**Current authority:** [AFX-MASTER-ARCH-001 v2.0](AFX-MASTER-ARCH-001-v2.0.md)

## 1. Historical purpose

This document records the original v1 architectural baseline of the AFAGHX Ecosystem Platform for audit and historical traceability only.

It is not the current architecture authority and must not be used as the reference for current implementation, review, CI governance, security controls or deployment decisions. Current decisions are governed by AFX-MASTER-ARCH-001 v2.0 and ARCH-CANON-LOCK-001.

The historical model below is retained to explain the evolution of the architecture. Its terminology and groupings do not define the current constitutional layer taxonomy.

## 2. Historical architecture grouping

```text
AFX-EXPERIENCE
    ↓
PLATFORM / DOMAIN APPLICATION BOUNDARIES
    ↓
AFX-CORE
    ↓
OWNED PERSISTENCE / INFRASTRUCTURE
```

Cross-cutting intelligence consumes approved contracts, events, and governed data products; it does not bypass domain or security boundaries.

## 3. Historical capability descriptions

### AFX-CORE
Identity, User lifecycle, Credentials, Authentication, Sessions, Authorization, Tenant Context, Organization, Membership, RBAC, Policy, Audit, Consent, Trust, Configuration, Feature Flags, Registry.

### AFX-PLATFORM
API, Gateway, Events, Queue, Workflow, Search, Cache, Storage, Notification, Webhooks, Scheduler, Integration, Localization, Currency, Documents.

### DOMAIN
Product, Commerce, Supplier, Factory, Service, Order, Procurement, Logistics, Payment, Partner, Marketing, Advertising, Certification, Contract, Tender, Trade and future bounded contexts.

### INTELLIGENCE
Data Platform, Data Governance, Analytics, BI, AI, Recommendation, Forecasting, Risk, Fraud Detection, Pricing Intelligence, Decision Intelligence.

### AFX-EXPERIENCE
Web, Mobile, Admin, Customer, Business, Supplier, Factory, Service Provider, Partner, Marketer, Procurement, Logistics, Finance, Advertising, Product Intelligence, Analytics, AI, Developer, Trust.

## 4. Historical security and ownership principles

The following principles remain valid where consistent with the current Constitution:

- User lifecycle belongs to the canonical Identity authority.
- Authorization is deny-by-default and evaluates identity, tenant context, membership, permission, policy and resource state.
- Every bounded context owns its persistence; cross-context direct database access is prohibited.
- Experience applications never connect directly to Core or domain databases.
- Cross-context data access uses explicit application interfaces, versioned contracts, events or governed data products.
- Credentials and tokens must not be stored or logged in plaintext.
- Security-sensitive operations require auditability and explicit trust boundaries.

## 5. Supersession notice

This v1.0 baseline is retained for audit/history only. Current implementation, review, CI governance and security controls must conform to:

- [AFX-MASTER-ARCH-001 v2.0](AFX-MASTER-ARCH-001-v2.0.md)
- [ARCH-CANON-LOCK-001](ARCH-CANON-LOCK-001.md)
- [Current dependency rules](dependency-rules.md)

No historical statement in this file overrides the current Constitution.
