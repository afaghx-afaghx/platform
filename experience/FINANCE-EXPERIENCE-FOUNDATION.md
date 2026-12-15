# AFAGHX Finance Experience Foundation

**Status:** IMPLEMENTED AS A UI FOUNDATION; NOT PRODUCTION ACCOUNTING  
**Branch:** `feat/finance-experience-foundation`  
**Entry point:** `experience/web/public/finance.html`

## Purpose

Provide the first navigable finance workspace based on the approved AFAGHX finance experience direction and the 14-area reference dashboard. This work is limited to the Experience layer.

## Included

- Dedicated finance entry page linked from the existing Experience dashboard.
- Responsive desktop/mobile layout.
- Persian/English language switch and RTL/LTR layout.
- Fourteen navigation areas: financial overview; finance access and settings; receipts and payments; accounting and general ledger; order financial flows; seller settlements; marketer commissions; treasury and banking; refunds and adjustments; receivables and payables; financial reports and analytics; tax and internal control; guides and training; AI finance assistant.
- Explicit unavailable-data states. No sample balances, fabricated transactions, or simulated successful financial operations are presented as real data.
- Static contract tests for entrypoint assets, module count, syntax, data-integrity messaging and dashboard navigation.

## Architectural boundaries

- The browser remains an untrusted Experience client.
- The Experience layer does not connect directly to PostgreSQL, AFX-CORE or Domain persistence.
- No finance API endpoint is assumed or fabricated. The refresh control remains disabled until an approved, versioned API contract exists.
- Authentication, authorization, tenant context, membership, policy and audit authority remain with AFX-CORE and the canonical API boundary.
- The finance interface does not create, approve, post, reverse or settle accounting records.
- AI is presented only as a future decision-support capability; it is not an accounting authority and cannot independently post or approve records.

## Explicit non-goals

This branch does not implement the accounting Domain, PostgreSQL schema, journal posting engine, tax submission, bank integrations, settlement execution, production credentials, or deployment configuration. It does not claim production readiness.

## Required next gates

1. Complete the repository's canonical runtime Gate 0 with PostgreSQL persistence and exact-commit runtime evidence.
2. Complete the required constitutional and independent reviews for the relevant architecture PRs. This UI branch does not waive those reviews.
3. Approve finance Domain ownership, contracts, accounting invariants and the applicable ADRs before production Domain implementation.
4. Design and review the multi-company, multi-currency, multilingual accounting model and PostgreSQL migrations.
5. Implement journal/voucher lifecycle, immutable posting controls, period close, subledgers, reconciliation and audit evidence behind approved API boundaries.
6. Add domain, integration, security, concurrency, migration and recovery tests; require green CI tied to the exact reviewed SHA.
7. Only then enable operational data and state-changing actions in the Experience layer.

## Validation

Run from `experience/web`:

```bash
npm test
```

The test source is committed in `test/finance-experience.test.js`. A passing local or CI result must be observed and tied to the reviewed commit before this work is marked verified.
