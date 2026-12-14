# AFX-ARCHITECTURE-100 — Historical Architecture Lock

**Status:** SUPERSEDED / HISTORICAL  
**Version:** 2.0.0  
**Original date:** 2026-09-07  
**Current authority:** `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md`  
**Current governance control:** `docs/architecture/ARCH-CANON-LOCK-001.md`

## Historical purpose

This document records the earlier architecture lock for historical traceability. Its seven-layer taxonomy is no longer the current constitutional taxonomy and must not be used to govern new implementation or review decisions.

The current constitutional architecture defines eleven responsibility layers:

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

These are responsibility groupings, not a mandatory sequential runtime chain.

## Enduring security and ownership invariants

The following principles remain in force under the current Constitution:

- AFX-CORE is the sole identity, authentication, authorization and trust authority.
- Experience never accesses persistence directly.
- Domains never access another domain's persistence.
- Core never depends on business domains.
- Data & Intelligence consumes approved contracts, events and governed data products.
- Security context is established and validated before protected resource access.
- Authorization is deny-by-default and tenant-aware.
- Secrets and cryptographic material remain behind an explicit KMS/secrets boundary.
- Public APIs and events are explicit and versioned.
- Security failures fail closed.
- Production readiness requires executable evidence; architecture documentation alone is not proof.

## Historical capability grouping

The former AFX-PLATFORM grouping remains a useful way to organize shared capabilities such as API, Gateway, events, queues, workflow, search, cache, storage, notification and integration. It is not a separate constitutional layer and does not own domain policy or security authority.

## Supersession and current references

For current architecture, dependency direction and implementation decisions, use:

- `AFX-MASTER-ARCH-001-v2.0.md` — constitutional master architecture.
- `ARCH-CANON-LOCK-001.md` — authority hierarchy and change control.
- `dependency-rules.md` — runtime dependencies and ownership.
- `system-context.md` — system and trust boundaries.
- `.ai/architecture/system-map.yaml` and `.ai/architecture/module-map.yaml` — machine-readable governed maps.

The earlier seven-layer acceptance criteria and any statement that the architecture is complete based on that taxonomy are historical only.

## Important separation

**Architecture definition is not production security proof.** Production security remains governed by the applicable security closure matrix and requires executable tests, CI, runtime evidence, infrastructure controls and environment-dependent acceptance. No architecture lock may be used to falsely mark those controls complete.

The sequence from Core specification through ERD/schema, API contracts, tests, CI, runtime evidence and security closure remains a roadmap only; each stage requires its own approval and evidence.
