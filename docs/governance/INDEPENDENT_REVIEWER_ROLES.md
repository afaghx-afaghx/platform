# AFAGHX — System-Defined Review Gates

**Status:** Proposed automated governance controls.  
**Scope:** Defines four machine-executed review gates. It does not claim human independence, approve a merge, authorize database execution, or authorize production deployment.

## Decision

AFAGHX will not block progress merely because four external reviewers have not yet been appointed. The four review responsibilities are implemented as system-defined controls that run against an exact repository commit.

These controls are automated evidence producers, not independent human reviewers. Their results must never be represented as human approval or specialist certification.

## Four system review gates

| Gate ID | System role | Responsibility | Minimum evidence |
|---|---|---|---|
| SYS-ARCH | Architecture Gate | Validate dependency direction, layer boundaries, ADR/Canon consistency, domain isolation, contract compatibility, and prohibited imports | Static architecture checks, dependency graph/report, test results, exact commit SHA |
| SYS-SEC | Security Gate | Validate authentication and authorization enforcement, tenant isolation, immutable security context handling, secret exposure, dependency vulnerabilities, and security regression tests | Security tests, static analysis/dependency scan reports, threat-control results, exact commit SHA |
| SYS-ACC | Accounting Integrity Gate | Validate balanced double-entry vouchers, posting lifecycle, period controls, ledger reconstruction/reconciliation, entity isolation, currency precision, and standards/compliance separation | Accounting invariant tests, reconciliation results, migration tests, exact commit SHA |
| SYS-PG | PostgreSQL & Operations Gate | Validate schema constraints, migration reversibility/safety, transaction behavior, indexes/query plans where required, backup/restore evidence, and deployment safeguards | PostgreSQL integration tests, migration/rollback results, backup/restore drill evidence, exact commit SHA |

## Required execution contract

Each gate must:
1. Run from a trusted CI workflow on the exact commit SHA under review.
2. Use deterministic, version-controlled checks wherever practical.
3. Emit a machine-readable result and a human-readable report.
4. Record gate ID, repository, PR number (when applicable), commit SHA, workflow run, tool/check versions, timestamp, result, findings, and evidence references.
5. Fail closed: missing evidence, skipped required checks, stale results, or an unrecognized result must not be treated as PASS.
6. Re-run whenever the reviewed head SHA changes. Evidence from an earlier SHA cannot approve a later SHA.

Allowed gate results: `PASS`, `FAIL`, `BLOCKED`, `NOT_PROVEN`.

- `PASS`: all required checks for that gate ran successfully and evidence is attached.
- `FAIL`: one or more checks found a defect or violated invariant.
- `BLOCKED`: execution could not safely proceed because a prerequisite or permission is missing.
- `NOT_PROVEN`: required evidence or a required check is absent, incomplete, stale, or unverifiable.

## Merge and operational policy

- All four system gates must report `PASS` for the exact current head SHA.
- Required CI checks must be green for that same SHA.
- Any blocking/high-severity finding must be fixed and re-tested.
- The merge policy must reject stale or missing gate evidence.
- Database execution and production release remain separate, explicitly authorized stages; passing review gates alone does not grant either permission.
- Human specialist review may be added later for high-risk changes or regulatory sign-off. It must be recorded separately and must not be simulated by a system account or automated check.

## Independence and trust boundary

The four gates are logically separated by scope and produce distinct evidence. They are not four independent people and do not provide independent professional assurance. Their trust depends on protected workflow definitions, controlled permissions, pinned tool versions, auditable logs, and protection against changes by the code under review.

Where a change modifies a gate, its workflow, its policy, or its evidence verifier, that change requires an additional protected review path. A gate must not be allowed to weaken or bypass itself in the same untrusted change.

## Current implementation status

This document defines the target system roles and acceptance contract. It does not claim that the CI workflows, scanners, accounting tests, PostgreSQL integration tests, backup/restore drills, or merge protections have already been implemented or passed.

Until implementation and evidence are verified on the exact commit SHA, each unimplemented or unevidenced gate is `NOT_PROVEN`, and no merge, operational database execution, or production release is authorized by this document.


## Initial repository workflow inventory

A read-only inspection of the current branch found existing workflow files that provide partial building blocks:

- `.github/workflows/ai-architecture-gate.yml`: architecture/governance file checks and a limited boundary scan.
- `.github/workflows/afx-core-security.yml`: AFX-CORE security and PostgreSQL persistence test execution with evidence artifacts.
- `.github/workflows/domain-postgres-integration.yml`: domain PostgreSQL integration test.
- `.github/workflows/ai-evidence-gate.yml`: evidence-contract and AI control-plane inventory checks.

These files are not, by their presence alone, proof that SYS-ARCH, SYS-SEC, SYS-ACC, and SYS-PG are complete. In particular, this inspection did not establish a dedicated accounting-integrity gate or a complete PostgreSQL operations gate with verified backup/restore evidence. The existing workflows must be assessed, consolidated or extended, and run successfully before any gate can be marked PASS.
