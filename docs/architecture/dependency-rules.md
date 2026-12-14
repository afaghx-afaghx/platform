# AFAGHX Dependency Rules

**Authority:** These rules implement dependency constraints under [AFX-MASTER-ARCH-001 v2.0](AFX-MASTER-ARCH-001-v2.0.md) and [ARCH-CANON-LOCK-001](ARCH-CANON-LOCK-001.md).

## Layer taxonomy versus runtime dependencies

The Constitution defines eleven architectural responsibility layers. They are not a mandatory linear runtime chain. Dependency direction is determined by explicit contracts, ownership and trust boundaries—not by layer numbering.

`AFX-PLATFORM` is a grouping of platform capabilities (such as API, Gateway, events, queues, workflow, search, cache and storage), not a separate constitutional layer. A capability's grouping does not grant it ownership of domain policy, identity or business truth.

## Allowed runtime dependency direction

```text
AFX-EXPERIENCE → canonical APIs / application contracts
Application boundary → approved domain capabilities
Domain → owned repository / persistence boundary
Domain → AFX-CORE contracts for validated identity and security decisions
DATA & INTELLIGENCE → approved contracts / events / governed data products
AFX-CORE → no business-domain dependency
Infrastructure → runtime support; never business-truth ownership
```

The canonical production authentication/runtime path is:

`Gateway → PersistentAfxCore → AfxCoreRepository → PostgreSQL`

## Rules

1. AFX-CORE is the only authority for identity, authentication, tenant context, membership, authorization, policy, audit, consent and core trust primitives.
2. No domain may implement or own a competing authentication or authorization authority.
3. Experience code accesses business data only through approved canonical APIs/application boundaries.
4. Domains own their business rules and persistence. No direct cross-domain table access or cross-domain writes.
5. Platform capabilities are consumed through explicit interfaces; platform code must not absorb domain policy or become a parallel security authority.
6. Data & Intelligence reads approved data products/events/contracts and must not mutate transactional domain state without an explicit application command boundary.
7. Shared-kernel dependencies must remain domain-neutral, acyclic and free of business workflow ownership.
8. Public APIs and events are versioned contracts. Breaking changes require explicit migration and ADR.
9. Tenant context is mandatory for tenant-scoped operations and cannot be reconstructed from untrusted request fields after authorization.
10. Security-sensitive operations must emit structured audit events without secrets or raw tokens.
11. Persistence implementations are hidden behind repository/application boundaries.
12. Infrastructure concerns (KMS, secrets, network, observability, deployment) are injected through explicit ports; business code does not embed environment-specific credentials.
13. Architectural responsibility layers do not grant ownership of another layer's data, security authority or runtime responsibilities.

## Forbidden shortcuts

- Experience → database
- Domain → another domain's tables or private persistence
- Domain → private token/session store
- Domain → independent user/identity store
- Client-supplied role/tenant → authorization decision without AFX-CORE validation
- Shared-kernel → business workflow
- Data & Intelligence → transactional database bypass
- Platform capability → duplicate identity, authorization or domain policy authority
- Infrastructure → business-truth ownership

## Enforcement

These rules are architectural requirements. CI and architecture review should progressively automate detection of forbidden imports, direct database access, contract drift, secret exposure, and unauthorized boundary crossings. A rule is not considered enforced merely because it is documented; enforcement requires executable checks and evidence.
