# PG-03 — PostgreSQL Legal-Entity Isolation Gate

- **Domain:** AFAGHX Accounting
- **Repository:** `afaghx-afaghx/platform`
- **Branch:** `feat/accounting-adr-003-multibasis-ledger`
- **Status:** BLOCKED — design remediation and governance approval required
- **Classification:** Design / acceptance specification; NON-EXECUTABLE
- **Quality target:** >= 9.9/10
- **Execution evidence:** NOT AVAILABLE — no PostgreSQL execution is asserted by this document

## 1. Executive finding

PG-03 is not implemented in the repository. The earlier SQL sketches circulated during design discussions are not committed migrations and have not been executed against PostgreSQL. They must not be treated as deployed schema, tested code, or accepted architecture.

The current accounting repository describes itself as documentation-only. ADR-ACC-001, ADR-ACC-002 and ADR-ACC-003 remain Proposed. ADR-ACC-002 explicitly leaves the ownership of Branch / Organizational Unit, cost-center cardinality, and some Legal Entity / Book decisions open. ADR-ACC-003 prohibits executable schema and migration work until its required governance approvals and upstream blockers are resolved.

Accordingly, this document records the remediation design and acceptance suite only. It does not authorize DDL, database changes, or production deployment.

## 2. Repository and governance blockers

### PG03-B01 — Canonical architecture conflict

The repository currently contains conflicting descriptions:
- `AGENTS.md` describes a seven-layer master architecture.
- `docs/architecture/AFX-MASTER-ARCH-001-v2.0.md` describes a ten-part / dimensional model.
- Accepted `docs/architecture/adr/ADR-001-canonical-architecture-baseline.md` adopts a five-layer baseline.

Accounting ADR-ACC-001 itself identifies this as a blocker. Architecture Governance must resolve the hierarchy and interpretation. PG-03 must not independently redefine the platform canon.

### PG03-B02 — Branch ownership unresolved

Accounting must not create a parallel organizational authority. The canonical owner of Branch / Organizational Unit must be confirmed as AFX-CORE or the approved organization domain. Accounting may retain only the financial reference, assignment, and snapshots necessary for its own records.

### PG03-B03 — Accounting ADRs remain Proposed

ADR-ACC-002 and ADR-ACC-003 are not Accepted. The physical model, database schema, migrations, and executable tests remain gated by the approvals explicitly required by those ADRs.

### PG03-B04 — No runtime execution evidence

No database endpoint, PostgreSQL version, migration runner, test database, CI run, or SQL execution transcript is attached to this work. All runtime claims remain NOT TESTED.

## 3. Defects in the previous PG-03 SQL sketches

| ID | Defect | Required correction |
|---|---|---|
| PG03-F01 | A local `operating_units` master table risks duplicating Core-owned branch identity and attributes. | Keep the canonical branch identity in its approved owner; Accounting stores a reference and financial assignment only. |
| PG03-F02 | Stable branch identity and time-bounded Legal Entity assignment were conflated in one row. | Separate stable external identity from temporal assignment records. |
| PG03-F03 | A single `operating_unit_id` on Cost Center forces one-to-one / many-to-one cardinality. | Model cost-center-to-operating-unit assignment as an explicit temporal relation; support company-level centers and approved many-to-many mappings. |
| PG03-F04 | Profit-center ownership and cardinality were assumed without a corresponding approved decision. | Treat profit center as an Accounting-owned dimension only after its scope and mapping rules are approved. |
| PG03-F05 | RLS based only on `current_setting('app.tenant_id')` and `app.legal_entity_id` is caller-spoofable when the runtime role can execute arbitrary SQL. | Treat these settings as defense-in-depth only; establish a trusted, validated context propagation design before claiming tenant isolation. |
| PG03-F06 | RLS policy alone does not define permitted DML. | Define explicit grants, role separation, immutable-record permissions, and fail-closed tests. |
| PG03-F07 | Audit table privileges alone do not make audit data tamper-proof against table owner, superuser, or privileged maintenance paths. | Define independent audit authority, restricted write path, external evidence export, and privileged-access monitoring. |
| PG03-F08 | Trigger-only temporal checks are not a complete concurrency proof. | Define transaction locking protocol and concurrent-session tests; consider serializable transactions or explicit parent-row locking where required. |
| PG03-F09 | Migration idempotency, extension privilege, preflight, rollback, and upgrade-from-existing-data were not fully specified. | Add versioned migration manifest, preflight assertions, explicit prerequisites, forward repair, and tested recovery procedure. |
| PG03-F10 | The prior proposal treated a design sketch as close to a passing gate. | Separate design review from executable acceptance; no score without reproducible evidence. |

## 4. Corrected logical ownership model

### 4.1 Ownership boundaries

- AFX-CORE / approved Organization domain owns canonical Organization, Tenant, Membership, and organizational identity.
- Accounting owns Legal Entity financial profiles, Accounting Books, Cost Centers, Profit Centers (if approved), and accounting records.
- A Branch is not automatically a Legal Entity or an independent ledger.
- A posted financial document is permanently associated with one Legal Entity and one Accounting Book.
- Branch assignment at transaction effective time is validated, while the posted document retains immutable Legal Entity / Book identity and the required branch reference snapshot.
- Consolidation reads approved company books and creates group-level adjustments without rewriting source ledgers.

### 4.2 Required logical relations

The physical names below are proposed logical names, not approved SQL object names.

1. **LegalEntity** — Accounting-owned financial identity, linked to the canonical Core organization reference.
2. **AccountingBook** — belongs to exactly one LegalEntity; a LegalEntity has at least one primary book. Additional books require an approved use case and anti-duplication controls.
3. **OperatingUnitReference** — reference to an externally owned canonical organizational unit; no duplicate authority over its name, code, hierarchy, or lifecycle.
4. **LegalEntityOperatingUnitAssignment** — time-bounded relationship between a referenced operating unit and a LegalEntity. The relationship, not the canonical branch identity, is Accounting-owned.
5. **CostCenter** — Accounting-owned financial dimension scoped to a LegalEntity; book scope is optional only if policy explicitly requires it.
6. **CostCenterOperatingUnitAssignment** — optional, time-bounded relation allowing one Cost Center to map to multiple operating units and an operating unit to map to multiple cost centers, where approved.
7. **ProfitCenter** — separate Accounting-owned dimension with independently approved scope and mapping cardinality.
8. **ProfitCenterOperatingUnitAssignment** — optional temporal mapping, not an implicit one-to-one field.
9. **PostedDocumentReference** — immutable LegalEntity, Book, effective date, and approved organizational references required to reproduce historical reporting.

### 4.3 Temporal invariants

- Assignment intervals use half-open semantics: `[valid_from, valid_to)`.
- `valid_to = NULL` means unbounded future.
- Empty or reversed periods are rejected.
- For a given tenant and canonical operating-unit identity, overlapping Legal Entity responsibility assignments are rejected unless a separately approved relationship type explicitly allows shared responsibility.
- Historical assignment changes do not rewrite posted documents.
- Closing an assignment is controlled and auditable; closed history cannot be silently reopened or overwritten.
- Corrections use a separately authorized correction/supersession record with reason, actor, time, and evidence.
- A Cost Center mapping must be valid at the effective date of the financial line, not merely valid at current wall-clock time.

## 5. PostgreSQL design requirements — not yet executable

When the ADRs and ownership map are approved, the implementation must evaluate:

- PostgreSQL supported major version and extension policy.
- UUID identity strategy and composite foreign keys that prevent cross-tenant / cross-entity references.
- `daterange` half-open validity ranges and `btree_gist` exclusion constraints, if extension use is approved and supported by the hosting platform.
- Whether assignment history is modeled as immutable events plus current projection, or controlled temporal rows with auditable closure.
- Explicit indexes for referencing-side foreign keys and common tenant/entity/date predicates.
- RLS on every applicable tenant-scoped relation, paired with explicit grants and trusted security-context propagation.
- Role ownership separation: migration owner, runtime role, read-only reporting role, audit writer, and DBA break-glass role.
- No runtime `SUPERUSER`, `BYPASSRLS`, schema ownership, or unrestricted DDL.
- No claim that custom GUC values are unforgeable when set by a shared runtime database role.
- No direct user / Experience database connections.
- No cross-domain persistence access.
- Append-only posted ledger records and controlled correction entries.

## 6. PG-03 acceptance test matrix

All tests must run against the actual supported PostgreSQL major version using isolated fixtures and the same roles / grants used by the application.

| Test | Scenario | Expected result |
|---|---|---|
| PG03-T01 | Create two Legal Entities under an authorized organization scope | PASS |
| PG03-T02 | Create the primary Accounting Book for each Legal Entity | PASS |
| PG03-T03 | Create a second Book only with approved book policy | PASS |
| PG03-T04 | Reference a Legal Entity outside the caller's authorized scope | DENY |
| PG03-T05 | Attach a Book belonging to Entity B to a document for Entity A | FK / domain validation rejection |
| PG03-T06 | Create a branch assignment with a valid effective interval | PASS |
| PG03-T07 | Create overlapping responsibility assignments for the same canonical unit | EXCLUSION / domain rejection |
| PG03-T08 | Close an assignment and create a later non-overlapping assignment | PASS |
| PG03-T09 | Attempt to rewrite a closed historical assignment | DENY |
| PG03-T10 | Create an empty or reversed validity interval | CHECK rejection |
| PG03-T11 | Create a Cost Center scoped to Entity A and map it to an Entity B unit | FK / domain rejection |
| PG03-T12 | Map one Cost Center to multiple valid operating units where approved | PASS |
| PG03-T13 | Map multiple Cost Centers to one operating unit where approved | PASS |
| PG03-T14 | Use a mapping outside its effective interval for a journal line | REJECT |
| PG03-T15 | Access Entity B rows from Entity A runtime context | ZERO ROWS / DENY |
| PG03-T16 | Attempt cross-entity INSERT / UPDATE | RLS / constraint rejection |
| PG03-T17 | Attempt to alter tenant/entity context through arbitrary SQL under the runtime role | Security boundary test must demonstrate the documented threat model; spoofable context cannot be called secure |
| PG03-T18 | Runtime role attempts DDL, TRUNCATE, ownership change, or RLS bypass | DENY |
| PG03-T19 | Concurrent overlapping branch assignments in two sessions | At most one transaction commits |
| PG03-T20 | Concurrent parent assignment closure and child mapping creation | Serialized or one transaction rejected; no invalid committed state |
| PG03-T21 | Delete Legal Entity / Book / assignment referenced by posted history | RESTRICT / DENY |
| PG03-T22 | Attempt direct UPDATE / DELETE of posted ledger records | DENY |
| PG03-T23 | Audit write records actor, reason, time, transaction, and correlation reference | PASS |
| PG03-T24 | Privileged audit tampering attempt is detected / exported evidence remains verifiable | PASS |
| PG03-T25 | Apply migration to clean database | PASS |
| PG03-T26 | Apply migration to supported prior schema with representative data | PASS |
| PG03-T27 | Preflight detects overlapping legacy data and aborts before DDL | FAIL CLOSED |
| PG03-T28 | Migration failure and documented recovery / restore drill | PASS |
| PG03-T29 | Re-run migration / deployment pipeline according to migration framework rules | No duplicate or partial state |
| PG03-T30 | CI test suite runs using least-privilege roles | PASS with retained evidence |

### Mandatory concurrency cases

T19 and T20 must use at least two independent PostgreSQL sessions with controlled barriers. Sequential unit tests are not sufficient. The suite must assert committed database state after both sessions complete.

### Mandatory security cases

The security suite must distinguish:
- application authorization failure;
- RLS row filtering;
- RLS write rejection;
- foreign-key / check / exclusion enforcement;
- privileged DBA operations;
- context spoofing by a compromised shared runtime role.

Passing an RLS test with a manually selected GUC is not proof that the GUC itself is trusted.

## 7. Migration and release controls

No executable migration is approved until all of the following are recorded:

1. ADR-ACC-001/002/003 governance state and upstream architecture conflict are resolved.
2. Canonical Branch / Organizational Unit owner is identified.
3. Cost Center and Profit Center cardinality is approved by Finance and Architecture Governance.
4. PostgreSQL major version, extension policy, hosting constraints, and migration tool are fixed.
5. Physical ERD and Data Dictionary are approved.
6. Migration preflight and representative data fixtures are reviewed.
7. Forward migration, recovery, and rollback strategy are tested in disposable environments.
8. RLS, grants, and trusted context propagation threat model are approved by Security.
9. T01–T30 tests are automated and produce retained CI evidence.
10. Independent review confirms no critical/high defects remain.

Destructive migrations require explicit review and a tested recovery path. A rollback that deletes posted financial history is not an acceptable rollback.

## 8. Quality gate and scoring

Target: **>= 9.9/10**.

Scoring dimensions:
- Legal Entity / Book correctness: 20%
- ownership boundaries and Core alignment: 15%
- temporal integrity and history: 15%
- cross-entity referential integrity: 10%
- security, RLS, grants, and context threat model: 15%
- concurrency and transaction integrity: 10%
- auditability and recovery: 5%
- automated tests / CI reproducibility: 5%
- documentation and migration operability: 5%

Hard-fail conditions override the numeric average:
- unresolved canonical architecture blocker;
- unresolved Branch ownership;
- any cross-entity data leakage;
- spoofable security context represented as trusted;
- overlapping legal responsibility committed;
- historical posted records can be silently rewritten or deleted;
- migration has no tested recovery plan;
- any critical or high defect remains open.

No score is awarded for an unexecuted test. Design review score and execution acceptance score must be reported separately.

## 9. Current gate status

| Area | Status |
|---|---|
| Repository inspected | VERIFIED |
| Accounting branch inspected | VERIFIED |
| ADR-ACC-002 / ADR-ACC-003 state | PROPOSED |
| Canonical architecture conflict | BLOCKED |
| Branch ownership | BLOCKED |
| Corrected logical model | DOCUMENTED / PROPOSED |
| Physical ERD approval | NOT APPROVED |
| PostgreSQL migration | NOT IMPLEMENTED |
| PostgreSQL integration tests | NOT IMPLEMENTED |
| CI evidence | NOT AVAILABLE |
| PG-03 Gate | BLOCKED |
| Verified score | NOT SCORED |

## 10. Exit condition

PG-03 may move to Accepted only when all governance prerequisites are approved, the physical model and migration are committed, all mandatory tests pass on the supported PostgreSQL version, CI artifacts are retained, security review is complete, and the independently evidenced score is at least 9.9/10.

Until then, PG-03 remains BLOCKED. PG-04 physical Chart of Accounts implementation must not be used to bypass this gate. Conceptual documentation may continue only where it does not assume unapproved PG-03 decisions.

---

**End of PG-03 Gate Specification — non-executable**
