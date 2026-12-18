# AFX-CORE Organization Membership Implementation — Draft

**Status:** Candidate implementation on PR #308; pending independent review and exact-SHA evidence.
**Authority:** AFX-CORE-001 locked specification; this document does not amend Canon.
**Scope:** Seller organization membership and branch authorization prerequisite for Seller Dashboard APIs.

## 1. Invariants
1. Tenant and organization are distinct scopes.
2. A user can hold multiple organization memberships inside one tenant.
3. An organization belongs to exactly one tenant.
4. A seller organization is a root organization; a branch is a child of a seller organization.
5. Membership and organization lifecycle state is checked during access-token authentication, not only at login.
6. Client organization selectors are untrusted. A selector may request a context, but Core must resolve an active membership before issuing a scoped session.
7. Protected-request headers, query parameters and bodies cannot replace the organization scope embedded in the verified SecurityContext.
8. Organization-scoped permission checks use organization membership roles. Tenant roles remain separately represented.
9. Branch access is explicit and must be granted by an active membership to a direct child branch.
10. Gateway remains the enforcement boundary. Domain receives immutable SecurityContext, never a bearer token.

## 2. PostgreSQL model
- afx_organizations: tenant-bound seller/branch records, parent relationship, legal-entity reference and lifecycle.
- afx_organization_memberships: independent user-to-organization membership, role set and lifecycle.
- afx_organization_membership_branches: explicit branch grants tied to a membership and tenant.
- afx_sessions: optional organization and organization-membership identifiers for the authenticated session.

Constraints include tenant-bound composite foreign keys, organization kind/hierarchy checks, membership uniqueness, status checks, and indexes for tenant and user membership lookups. Existing tenant memberships are preserved. Session columns are added using idempotent ALTER TABLE ... ADD COLUMN IF NOT EXISTS statements after the session table exists.

## 3. Authentication and context resolution
At login, an optional organization selector is accepted. Core verifies active user and tenant membership, active organization in the same tenant, and active membership for the authenticated user in that organization.

The session stores the verified organization and membership IDs. On every access-token authentication, Core re-reads current membership and organization state. Disabled records invalidate the scoped token. Branch grants are loaded from active branch records.

SecurityContext v2 contains userId, tenantId, sessionId, effective roles, separate tenantRoles, nullable organizationId, nullable organizationMembershipId, and immutable branchIds. A partial organization scope (only one of organization ID or membership ID) is rejected.

## 4. Authorization
For tenant resources, the existing tenant membership and tenant roles remain in force. For organization resources, Core additionally requires an exact match between the resource organization and the verified context, a live matching membership record, and a permission granted to an organization role. For branch resources, the branch must also appear in the context's explicit active branch grants.

All missing, stale, mismatched or unavailable state fails closed.

## 5. Lifecycle and audit
Organization and membership enable/disable transitions are explicit Core operations and emit structured audit events without credentials. Authentication revalidates lifecycle state, so disablement takes effect on the next protected request without waiting for token expiry.

## 6. Deliberate non-goals
This candidate does not implement seller product CRUD, seller product ownership storage, promotion purchases, payment processing, marketing event ingestion, AI provider calls, production migrations or deployment. Those remain blocked until the organization scope passes review and evidence gates.

## 7. Required proof before acceptance
- Fresh PostgreSQL migration and idempotent rerun.
- Upgrade test against the prior tenant-only schema with existing memberships and sessions.
- Multiple organizations per user in one tenant.
- Cross-tenant and cross-organization denial.
- Invalid, disabled and revoked organization membership denial.
- Disabled organization denial.
- Branch direct-child grant and cross-branch denial.
- Organization roles versus tenant roles separation.
- Login selector verification and header/query/body spoof resistance.
- Exact-SHA green Gateway, Core, PostgreSQL, seller and regression workflows.
- Independent architecture, security and database review.

**No production migration or merge authorization is implied.**