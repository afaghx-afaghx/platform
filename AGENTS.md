# AFAGHX Engineering Constitution

## Mission

Build AFAGHX as a secure, multi-tenant, extensible ecosystem platform with stable architectural boundaries, explicit ownership, reproducible operations, and evidence-backed security.

## Canonical architecture

The constitutional architecture authority is `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md`. It defines the eleven architectural layers:

1. **AFX-CORE** — identity, authentication, authorization, organization, membership, tenant context, RBAC, policy, audit, consent, trust and core security primitives.
2. **STAKEHOLDERS** — the people, organizations and institutional participants interacting with the ecosystem.
3. **BUSINESS DOMAINS** — independently bounded business capabilities with explicit ownership and contracts.
4. **DATA & INTELLIGENCE** — governed data capabilities, analytics, BI, AI and decision intelligence.
5. **AFX-EXPERIENCE** — web, mobile, administration and role-specific user-facing experiences.
6. **INFRASTRUCTURE** — cloud, containers/orchestration, network, CDN/WAF, observability, secrets, backup, disaster recovery and security operations.
7. **ENGINEERING & GOVERNANCE** — source, architecture specifications, contracts, databases, tests, documentation, CI/CD, IaC, security engineering and change governance.
8. **INTEGRATION & ECOSYSTEM** — controlled integration with external systems, partners and ecosystem participants through explicit contracts.
9. **CROSS-CUTTING CONCERNS** — capabilities and controls spanning multiple architectural areas without creating duplicate ownership.
10. **DATA GOVERNANCE & MASTER DATA** — stewardship, quality, lineage, reference/master data and governed data definitions.
11. **LIFECYCLE & EVOLUTION** — versioning, migration, compatibility, deprecation, operational evolution and controlled architectural change.

These are architectural responsibility layers, not a claim that every runtime request traverses all eleven in sequence. The detailed boundaries and interactions are governed by the constitutional master architecture and approved ADRs.

## Canonical trust and request boundaries

The protected request flow remains:

`Authentication → Identity → Tenant Context → Membership → RBAC/Permission → Policy → Resource State`

The canonical application boundary is `https://api.afaghx.com`. Gateway enforcement, Core authority, domain ownership and explicit contracts must remain consistent with the master architecture.

## Non-negotiable rules

1. AFX-CORE is the single authority for identity, authentication, authorization, tenant context, membership, policy, audit, consent and trust primitives.
2. User lifecycle belongs to Identity; no parallel user/credential authority may be introduced.
3. No domain service may introduce an independent authentication or authorization authority.
4. Every protected request must resolve and validate security context before resource access.
5. Tenant isolation is mandatory at applicable API, application, data, cache, messaging, search, file and observability boundaries.
6. Domain ownership is explicit; domains do not access other domains' persistence directly.
7. Experience applications never connect directly to Core or domain databases.
8. Public APIs and events are explicit, versioned contracts.
9. Events must be designed for idempotent consumption where duplicate delivery is possible.
10. Secrets, credentials, tokens, private keys and production configuration values never enter source control.
11. Cryptographic material and key rotation belong behind an explicit KMS/secrets boundary.
12. Shared-kernel contains only stable, domain-neutral primitives.
13. Security failures fail closed.
14. Production changes require automated validation, evidence collection and explicit approval.
15. Destructive migrations require rollback strategy and explicit review.
16. Structural architecture changes require an ADR before implementation.
17. Architectural layers do not grant ownership of another layer's data, security authority or runtime responsibilities.

## Dependency and ownership direction

Runtime dependencies must follow the explicit contracts and boundary rules in the constitutional master architecture. In particular:

- Experience consumes canonical APIs and never owns business or persistence truth.
- Business domains own their bounded-context data and communicate through approved contracts/events.
- AFX-CORE does not depend on business domains.
- Intelligence consumes approved contracts, events and governed data products; it does not bypass domain ownership.
- Infrastructure provides runtime support; it is not a business-truth owner.
- Engineering & Governance controls change, validation and evidence; it does not silently override domain or security ownership.
- Cross-cutting capabilities must not become hidden shared ownership or bypass boundaries.

## Security baseline

Authentication credentials are protected with memory-hard password hashing. Access tokens are short-lived and refresh tokens are rotated. Persisted tokens are represented by digests rather than raw bearer values. Refresh-token reuse revokes the compromised family. Session revocation invalidates its refresh family. Authorization is deny-by-default and tenant-aware.

## Evidence-first engineering

A feature is not considered complete merely because code or documentation exists. Completion requires relevant automated tests, CI evidence, security checks, reviewable documentation and required approvals. No GREEN status may be asserted without actual evidence.

## Canonical references

- `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md` — constitutional architecture authority.
- `docs/architecture/ARCH-CANON-LOCK-001.md` — hierarchy, change control and conflict-resolution rules.
- `docs/architecture/dependency-rules.md` — dependency constraints.
- `docs/architecture/system-context.md` — system context.
- `docs/architecture/adr/ADR-001-canonical-architecture-baseline.md` — superseded historical baseline retained for traceability.
