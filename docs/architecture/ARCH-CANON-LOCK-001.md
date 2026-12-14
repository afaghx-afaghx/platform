# ARCH-CANON-LOCK-001 — AFAGHX Constitutional Architecture Lock

- **Document status:** Proposed for formal Architecture Governance ratification
- **Owner decision:** Eleven-layer master architecture approved by AFAGHX project owner on 2026-12-10
- **Constitutional reference:** `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md`
- **Scope:** Repository-wide architecture authority, documentation hierarchy and change control
- **Execution effect:** Documentation and governance alignment only; this document does not authorize runtime, schema, migration, deployment or production changes.

## 1. Purpose

Prevent contradictory architecture definitions, preserve one authoritative system model, and make architectural evolution controlled, traceable and reversible where technically possible.

## 2. Canonical authority

The current constitutional architecture authority is:

`docs/architecture/AFX-MASTER-ARCH-001-v2.0.md`

It defines the AFAGHX eleven-layer architecture:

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

The layers are responsibility groupings. They are not a mandatory linear execution pipeline. Runtime flows, dependency direction, trust boundaries and data ownership must be read from the master architecture and relevant approved ADRs.

## 3. Document hierarchy

When architectural documents appear inconsistent, apply this order:

1. Constitutional master architecture, currently AFX-MASTER-ARCH-001 v2.0.
2. Approved constitutional amendments and explicitly approved architecture ADRs that are consistent with, or formally amend, the master architecture.
3. Approved domain and platform ADRs.
4. Engineering instructions, agent profiles, implementation specifications and repository guidance.
5. Code, tests and historical documents as evidence of implementation, never as independent authority to redefine architecture.

A lower-level document cannot silently amend or override a higher-level authority. A conflict is a governance defect and must be recorded and resolved before affected implementation proceeds.

## 4. Security and ownership invariants

The following remain non-negotiable:

- AFX-CORE is the sole authority for identity, authentication, authorization, tenant context, membership, policy and core trust primitives.
- Every protected request validates security context before resource access.
- Tenant context supplied by a caller is not trusted without Core validation.
- Each bounded context owns its persistence; cross-domain direct database access is prohibited.
- Experience consumes canonical APIs and never connects directly to Core or domain databases.
- Intelligence consumes approved contracts, events and governed data products.
- Infrastructure is not a business-truth owner.
- Cross-cutting capabilities must not create duplicate authorities or hidden ownership.
- Security failures fail closed.

## 5. Change-control procedure

Any amendment to the constitutional architecture must include:

1. A uniquely identified ADR with problem statement, scope and alternatives.
2. Explicit impact analysis covering security, tenant isolation, data ownership, APIs/events, persistence, operations, migration, compatibility and affected domains.
3. A documented decision owner and required reviewers.
4. Migration/deprecation and rollback strategy where applicable.
5. Acceptance criteria and automated validation plan.
6. Evidence from CI and relevant security/architecture tests.
7. Explicit Architecture Governance approval before the amendment is treated as effective.

No agent, contractor, individual implementation PR or domain team may self-amend the constitutional architecture.

## 6. Conflict-resolution procedure

When a contradiction is found:

1. Stop only the work that depends on the disputed rule; do not silently choose a competing model.
2. Identify the conflicting files, statements, owners and affected runtime/engineering controls.
3. Compare them against the constitutional master architecture.
4. Propose a single correction through a reviewed change set.
5. Preserve historical documents and mark them superseded rather than deleting audit history.
6. Validate all references, agent instructions, CI rules and relevant tests.
7. Record formal approval and the resulting commit/PR evidence.

## 7. Repository alignment requirements

The following active guidance and architecture references must point to the eleven-layer Constitution and must not introduce a competing taxonomy or imply a different current authority:

- `README.md`
- `AGENTS.md`
- `.github/agents/afaghx-architect.agent.md`
- `docs/architecture/README.md`
- `docs/architecture/system-context.md`
- `docs/architecture/dependency-rules.md`
- `docs/architecture/AFX-CORE-001-SPEC.md`
- `docs/security/AFAGHX-FINAL-COMPLETION-PLAN.md`
- `docs/architecture/AFX-ARCHITECTURE-100-LOCK.md` (historical/superseded)
- `.ai/architecture/dependency-graph.yaml`
- `.ai/architecture/system-map.yaml`
- `.ai/architecture/module-map.yaml`
- `.ai/architecture/ownership-map.yaml`
- `docs/architecture/adr/ADR-001-canonical-architecture-baseline.md`

The historical `docs/architecture/AFX-MASTER-ARCH-001.md` must remain explicitly marked superseded and must not claim current implementation or governance authority.

Any future agent profile, architecture index, CI rule or engineering policy that defines the layer taxonomy must reference the constitutional master architecture and this lock. A platform capability grouping such as AFX-PLATFORM may remain in dependency documentation, but it must not be described as a separate constitutional layer.

## 8. Acceptance criteria

- [ ] Master architecture v2.0 is referenced as the sole current constitutional authority.
- [ ] AGENTS.md uses the eleven-layer model and preserves the trust, dependency and ownership invariants.
- [ ] Chief Architect agent instructions use the eleven-layer model and prohibit self-approval.
- [ ] Architecture index, system context, dependency rules, Core specification and machine-readable dependency/ownership maps align with the Constitution.
- [ ] Historical master architecture, AFX-ARCHITECTURE-100 lock and ADR-001 are explicitly superseded or historical while preserving traceability.
- [ ] Repository-wide scan of active text guidance and machine-readable architecture files finds no active competing canonical taxonomy; historical mentions are explicitly labelled historical/superseded.
- [ ] Relevant CI checks pass on the exact proposed head commit.
- [ ] Architecture Governance formally ratifies this lock and the repository alignment PR.

## 9. Current decision status

The AFAGHX project owner has approved the eleven-layer model as the intended canonical architecture on 2026-12-10. This records the owner's direction; it does not impersonate or replace the formal Architecture Governance review required by repository policy.

Until the governance ratification and PR review are recorded, this lock remains proposed. No runtime or production implementation authority is granted by this document.
