# AFAGHX Architecture

## Canonical repository

`afaghx-afaghx/platform` is the single canonical mother repository and Source of Truth for the AFAGHX Ecosystem Platform.

No production implementation, architecture decision, security control, contract, infrastructure definition, or operational evidence may be maintained in a parallel AFAGHX repository unless an explicit architecture decision authorizes a separately owned repository.

## Constitutional architecture

The sole current architectural authority is [AFX-MASTER-ARCH-001 v2.0](AFX-MASTER-ARCH-001-v2.0.md), governed by [ARCH-CANON-LOCK-001](ARCH-CANON-LOCK-001.md).

Its eleven layers are architectural responsibility groupings, not a mandatory linear runtime call chain:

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

## Runtime and dependency boundaries

The canonical production authentication/runtime path is:

`Gateway → PersistentAfxCore → AfxCoreRepository → PostgreSQL`

The protected request flow and application dependency rules are distinct from the eleven-layer responsibility taxonomy. `AFX-PLATFORM` remains a useful grouping of platform capabilities (API, Gateway, events, queues, workflow, search, cache, storage and integrations); it is not a separate twelfth constitutional layer.

See [dependency rules](dependency-rules.md) and [system context](system-context.md) for runtime boundaries, trust flow and permitted dependencies.

## Non-negotiable boundaries

1. AFX-CORE is the sole authority for identity, authentication, authorization, tenant context, membership, policy and core trust primitives.
2. Every protected request validates security context before resource access.
3. Domain services own their bounded-context state and business rules; direct cross-domain persistence access is prohibited.
4. Experience consumes canonical APIs and never connects directly to Core or domain databases.
5. API and event contracts are explicit and versioned.
6. Intelligence consumes approved contracts, events and governed data products.
7. Infrastructure is runtime support, not a business-truth owner.
8. Security failures fail closed; unknown evidence is not GREEN.

## Initial AFX-CORE bounded contexts

- identity
- authentication
- authorization
- organizations
- memberships
- tenant-context
- rbac
- policy
- audit
- consent
- trust
- configuration
- feature-flags
- module-registry

## Historical references

Superseded architecture documents remain available for audit/history only. They do not override the v2.0 Constitution or the current Architecture Lock.
