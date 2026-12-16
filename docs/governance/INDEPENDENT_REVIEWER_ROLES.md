# AFAGHX — Independent Reviewer Roles

**Status:** Proposed governance process; not an appointment of reviewers.  
**Scope:** Review-role definition only. This document does not change the AFAGHX Canon, authorize infrastructure execution, authorize production deployment, or permit merging.

## Required independent review roles

| Role | English title | Scope of review | Required evidence |
|---|---|---|---|
| Architecture | Software Architecture Reviewer | Dependency direction, boundaries, ADR consistency, domain isolation, extensibility | Written review tied to the exact commit SHA; findings and disposition |
| Security | Security Reviewer | Authentication, authorization, tenant isolation, secrets, threat model, auditability | Written review tied to the exact commit SHA; findings and disposition |
| Accounting | Accounting & IFRS Reviewer | Double-entry correctness, posting lifecycle, periods, multi-entity and multi-currency behavior, standards separation | Written review tied to the exact commit SHA; findings and disposition |
| Infrastructure | Infrastructure & PostgreSQL Reviewer | PostgreSQL schema/migrations, constraints, transactions, backups, deployment and recovery controls | Written review tied to the exact commit SHA; findings and disposition |

## Independence and identity requirements

1. Each role must be filled by a real, identifiable reviewer using their own GitHub account.
2. A role title is not a GitHub username and must never be entered as though it were an account.
3. Reviewers must be independent of the implementation being reviewed and must disclose relevant conflicts of interest.
4. One person must not be counted as four independent approvals. Any exception requires an explicit governance decision and must not be represented as four independent reviews.
5. A requested review is not an approval. Only a submitted review on the target pull request, from the identified reviewer account, counts as review evidence.
6. Review evidence must identify the repository, pull request, exact head commit SHA, reviewer identity, review decision, date, findings, and resolution status.

## Acceptance gate

- Four independent reviews are recorded against the same exact head SHA.
- All blocking and high-severity findings are resolved and verified.
- Documentation and implementation are consistent.
- Required automated checks are green for that SHA.
- Evidence is retained in the project governance record.

Until every applicable condition is proven, the change remains unapproved for merge and does not authorize operational database execution or production release.

## Current status

The four roles are defined here as governance positions. This file does not claim that four people have been appointed or that any review has been completed. The security role's appearance in repository access settings, if applicable, is not itself evidence of a completed security review.
