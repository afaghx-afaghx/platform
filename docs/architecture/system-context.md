# AFAGHX System Context

**Authority:** This document describes system context and trust boundaries under [AFX-MASTER-ARCH-001 v2.0](AFX-MASTER-ARCH-001-v2.0.md). It does not define a competing layer taxonomy.

## Constitutional responsibility model

The eleven constitutional layers are responsibility groupings, not a sequential request pipeline:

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

## System boundary and runtime context

External actors and systems interact through governed experience and API boundaries. The diagram below shows a high-level runtime relationship, not the eleven-layer taxonomy or a mandatory traversal of every capability.

```text
Users / Partners / Administrators / External Systems
                    |
                    v
              AFX-EXPERIENCE
                    |
                    v
            Canonical API / Gateway
                    |
                    v
           AFX-CORE Security Authority
                    |
          Approved contracts / APIs
                    |
          +---------+----------+
          |                    |
     BUSINESS DOMAINS    Platform Capabilities
          |                    |
          +---------+----------+
                    |
          Domain-owned persistence

Infrastructure provides runtime support.
Data & Intelligence consumes governed contracts,
events and data products without bypassing domain ownership.
```

The canonical production authentication/runtime persistence path is:

`Gateway → PersistentAfxCore → AfxCoreRepository → PostgreSQL`

## Trust boundary

No component below the Gateway may treat authentication, tenant, membership, role, or policy information as trusted merely because it arrived in a request. Trust is established by AFX-CORE and propagated through explicit, validated security context.

## Tenant isolation

Tenant isolation applies to request authorization and, where relevant, database queries, cache keys, message routing, search indexes, files, logs, traces, and analytics. A tenant identifier is a security boundary, not a convenience field. Caller-supplied tenant context is not authoritative without Core validation.

## Data ownership

Each bounded context owns its business state and persistence. Cross-domain access uses approved APIs, application contracts, events or governed data products; direct cross-domain table access is prohibited.

## Failure posture

Security failures fail closed. Unknown identity, missing tenant context, inactive membership, expired/revoked sessions, invalid permissions, policy uncertainty, and integrity failures must not silently degrade into access.

## Operational posture

Production changes require automated validation, evidence collection, and explicit approval. Security evidence must be reproducible from CI rather than asserted manually. This document does not grant runtime, migration or production authorization.
