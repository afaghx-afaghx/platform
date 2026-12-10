# ADR-001: AFAGHX Canonical Architecture Baseline

- **Status:** Superseded — retained for historical traceability
- **Original decision date:** 2026-09-05
- **Original decision owners:** AFAGHX Architecture Governance
- **Superseded by:** `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md`
- **Governance record:** `docs/architecture/ARCH-CANON-LOCK-001.md`

## Historical context

This ADR records the original five-layer AFAGHX architecture decision. It remains in the repository so that the evolution of the architecture is auditable. It is not the current canonical layer taxonomy and must not be used to override the constitutional master architecture.

## Historical decision

The original baseline adopted:

`AFX-CORE → AFX-PLATFORM → DOMAIN → INTELLIGENCE → EXPERIENCE`

It also established enduring security and ownership principles: AFX-CORE as the single security authority, deny-by-default authorization, tenant-aware request context, bounded-context persistence ownership, no direct Experience-to-database access, and explicit contracts between contexts.

## Current authority and supersession

The current constitutional architecture is defined by `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md`, which establishes the eleven-layer architectural responsibility model and the current system boundaries.

The eleven layers are:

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

The eleven layers describe architectural responsibilities. They do not imply that every runtime request traverses every layer in numerical order. Runtime dependency direction and request flows are defined by the master architecture and approved domain/security contracts.

## Principles retained

The following principles from the historical ADR remain valid unless explicitly amended through the constitutional change process:

- AFX-CORE is the sole authority for identity, authentication, authorization, tenant context, membership, policy and trust primitives.
- Protected requests resolve and validate security context before resource access.
- Domains own their persistence and do not access other domains' databases directly.
- Experience consumes canonical APIs and never connects directly to databases.
- Intelligence consumes approved contracts, events and governed data products.
- Shared-kernel remains minimal and domain-neutral.
- Structural changes require an ADR and evidence-based review.

## Consequences

- This ADR is historical and must not be cited as the current five-layer architecture authority.
- New architectural decisions must conform to the current constitutional master architecture or explicitly amend it through the approved governance process.
- Historical commits and prior implementation decisions remain auditable; this status change does not rewrite their history.
