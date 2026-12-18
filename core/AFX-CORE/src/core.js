import { normalizeEmail, hashPassword, verifyPassword, randomToken, tokenDigest, SECURITY_PARAMETERS } from './security.js';

export class AfxCore {
  constructor({ clock = () => Date.now(), audit = () => {} } = {}) {
    this.clock = clock;
    this.audit = audit;
    this.users = new Map();
    this.memberships = new Map();
    this.organizations = new Map();
    this.organizationMemberships = new Map();
    this.organizationBranchGrants = new Map();
    this.permissions = new Map();
    this.sessions = new Map();
    this.refreshFamilies = new Map();
    this.refreshTokens = new Map();
  }

  createUser({ email, password }) {
    const normalized = normalizeEmail(email);
    if (this.users.has(normalized)) throw new Error('user_exists');
    const user = { id: `usr_${randomToken()}`, email: normalized, passwordHash: hashPassword(password), status: 'active' };
    this.users.set(normalized, user);
    this.audit({ type: 'identity.user.created', userId: user.id });
    return { id: user.id, email: user.email, status: user.status };
  }

  addMembership({ userId, tenantId, roles = [] }) {
    if (!userId || !tenantId) throw new Error('invalid_membership');
    const membership = { userId, tenantId, roles: [...new Set(roles)], status: 'active' };
    this.memberships.set(`${userId}:${tenantId}`, membership);
    this.audit({ type: 'identity.membership.created', userId, tenantId });
    return membership;
  }

  createOrganization({ id = `org_${randomToken()}`, tenantId, parentOrganizationId = null, kind = 'seller', legalEntityRef = null }) {
    if (typeof tenantId !== 'string' || !tenantId || !['seller','branch'].includes(kind) || (legalEntityRef !== null && typeof legalEntityRef !== 'string')) throw new Error('invalid_organization');
    if (kind === 'seller' && parentOrganizationId !== null) throw new Error('invalid_organization_hierarchy');
    if (kind === 'branch') {
      const parent = this.organizations.get(parentOrganizationId);
      if (!parent || parent.tenantId !== tenantId || parent.kind !== 'seller' || parent.status !== 'active') throw new Error('invalid_organization_parent');
    }
    const organization = { id, tenantId, parentOrganizationId, kind, legalEntityRef, status: 'active' };
    if (this.organizations.has(id)) throw new Error('organization_exists');
    this.organizations.set(id, organization);
    this.audit({ type: 'identity.organization.created', organizationId: id, tenantId, kind });
    return organization;
  }

  addOrganizationMembership({ userId, tenantId, organizationId, roles = [] }) {
    if (!Array.isArray(roles) || roles.some(role => typeof role !== 'string' || !role)) throw new Error('invalid_organization_membership');
    const tenantMembership = this.memberships.get(`${userId}:${tenantId}`);
    const organization = this.organizations.get(organizationId);
    if (!tenantMembership || tenantMembership.status !== 'active' || !organization || organization.tenantId !== tenantId || organization.kind !== 'seller' || organization.status !== 'active') throw new Error('organization_membership_denied');
    const key = `${userId}:${organizationId}`;
    if (this.organizationMemberships.has(key)) throw new Error('organization_membership_exists');
    const membership = { id: `omem_${randomToken()}`, userId, tenantId, organizationId, roles: [...new Set(roles)], status: 'active' };
    this.organizationMemberships.set(key, membership);
    this.audit({ type: 'identity.organization_membership.created', userId, tenantId, organizationId, membershipId: membership.id });
    return membership;
  }

  setOrganizationStatus({ id, tenantId, status }) {
    if (!['active','disabled'].includes(status)) throw new Error('invalid_organization_status');
    const organization = this.organizations.get(id);
    if (!organization || organization.tenantId !== tenantId) throw new Error('organization_not_found');
    organization.status = status;
    this.audit({ type: 'identity.organization.status_changed', organizationId: id, tenantId, status });
  }

  setOrganizationMembershipStatus({ membershipId, tenantId, status }) {
    if (!['active','disabled'].includes(status)) throw new Error('invalid_organization_membership_status');
    const membership = [...this.organizationMemberships.values()].find(x => x.id === membershipId && x.tenantId === tenantId);
    if (!membership) throw new Error('organization_membership_not_found');
    membership.status = status;
    this.audit({ type: 'identity.organization_membership.status_changed', membershipId, tenantId, status });
  }

  grantOrganizationBranch({ membershipId, tenantId, branchId }) {
    const membership = [...this.organizationMemberships.values()].find(x => x.id === membershipId && x.tenantId === tenantId && x.status === 'active');
    const branch = this.organizations.get(branchId);
    if (!membership || !branch || branch.tenantId !== tenantId || branch.kind !== 'branch' || branch.status !== 'active' || branch.parentOrganizationId !== membership.organizationId) throw new Error('invalid_organization_branch_scope');
    const set = this.organizationBranchGrants.get(membershipId) ?? new Set();
    set.add(branchId);
    this.organizationBranchGrants.set(membershipId, set);
  }

  grantRolePermission(role, permission) {
    const set = this.permissions.get(role) ?? new Set();
    set.add(permission);
    this.permissions.set(role, set);
  }

  authenticatePassword({ email, password, tenantId, organizationId = null }) {
    const normalized = normalizeEmail(email);
    const user = this.users.get(normalized);
    if (!user || user.status !== 'active' || !verifyPassword(password, user.passwordHash)) {
      this.audit({ type: 'auth.login.failed', email: normalized });
      throw new Error('invalid_credentials');
    }
    const membership = this.memberships.get(`${user.id}:${tenantId}`);
    if (!membership || membership.status !== 'active') throw new Error('tenant_access_denied');

    let organizationMembership = null;
    if (organizationId !== null) {
      organizationMembership = this.organizationMemberships.get(`${user.id}:${organizationId}`);
      const organization = this.organizations.get(organizationId);
      if (!organizationMembership || organizationMembership.tenantId !== tenantId || organizationMembership.status !== 'active' || !organization || organization.status !== 'active') throw new Error('organization_access_denied');
    }
    const accessToken = randomToken();
    const refreshToken = randomToken();
    const sessionId = `ses_${randomToken()}`;
    const familyId = `rtf_${randomToken()}`;
    const now = this.clock();
    const refreshDigest = tokenDigest(refreshToken);
    this.sessions.set(sessionId, {
      id: sessionId, userId: user.id, tenantId, familyId, revoked: false,
      organizationId, organizationMembershipId: organizationMembership?.id ?? null,
      accessDigest: tokenDigest(accessToken),
      accessExpiresAt: now + SECURITY_PARAMETERS.accessTokenTtlSeconds * 1000
    });
    this.refreshFamilies.set(familyId, {
      id: familyId, userId: user.id, tenantId, currentDigest: refreshDigest,
      expiresAt: now + SECURITY_PARAMETERS.refreshTokenTtlSeconds * 1000, revoked: false
    });
    this.refreshTokens.set(refreshDigest, { familyId, used: false });
    this.audit({ type: 'auth.login.succeeded', userId: user.id, tenantId, sessionId });
    return { accessToken, refreshToken, tokenType: 'Bearer', expiresIn: SECURITY_PARAMETERS.accessTokenTtlSeconds, sessionId };
  }

  authenticateAccessToken(token) {
    if (typeof token !== 'string' || token.length < 20) throw new Error('unauthorized');
    const digest = tokenDigest(token);
    const now = this.clock();
    for (const session of this.sessions.values()) {
      if (session.revoked || session.accessExpiresAt <= now || session.accessDigest !== digest) continue;
      const user = [...this.users.values()].find(x => x.id === session.userId);
      const membership = this.memberships.get(`${session.userId}:${session.tenantId}`);
      if (!user || user.status !== 'active' || !membership || membership.status !== 'active') throw new Error('unauthorized');
      let organizationMembership = null;
      let branchIds = [];
      if (session.organizationId) {
        organizationMembership = this.organizationMemberships.get(`${session.userId}:${session.organizationId}`);
        const organization = this.organizations.get(session.organizationId);
        if (!organizationMembership || organizationMembership.id !== session.organizationMembershipId ||
            organizationMembership.status !== 'active' || !organization || organization.status !== 'active') throw new Error('unauthorized');
        branchIds = [...(this.organizationBranchGrants.get(organizationMembership.id) ?? [])].sort();
      }
      return {
        userId: session.userId, tenantId: session.tenantId, sessionId: session.id,
        roles: organizationMembership?.roles ?? membership.roles, tenantRoles: membership.roles, organizationId: session.organizationId ?? null,
        organizationMembershipId: organizationMembership?.id ?? null, branchIds
      };
    }
    throw new Error('unauthorized');
  }

  refresh(refreshToken) {
    const digest = tokenDigest(refreshToken);
    const now = this.clock();
    const tokenRecord = this.refreshTokens.get(digest);
    if (!tokenRecord) throw new Error('invalid_refresh_token');
    const family = this.refreshFamilies.get(tokenRecord.familyId);
    if (!family || family.expiresAt <= now) throw new Error('invalid_refresh_token');
    if (family.revoked || tokenRecord.used || family.currentDigest !== digest) {
      family.revoked = true;
      for (const session of this.sessions.values()) if (session.familyId === family.id) session.revoked = true;
      this.audit({ type: 'auth.refresh.reuse_detected', familyId: family.id, userId: family.userId, tenantId: family.tenantId });
      throw new Error('refresh_reuse_detected');
    }

    const newRefresh = randomToken();
    const newAccess = randomToken();
    tokenRecord.used = true;
    const newDigest = tokenDigest(newRefresh);
    family.currentDigest = newDigest;
    this.refreshTokens.set(newDigest, { familyId: family.id, used: false });
    const session = [...this.sessions.values()].find(x => x.familyId === family.id && !x.revoked);
    if (!session) throw new Error('unauthorized');
    session.accessDigest = tokenDigest(newAccess);
    session.accessExpiresAt = now + SECURITY_PARAMETERS.accessTokenTtlSeconds * 1000;
    this.audit({ type: 'auth.refresh.rotated', userId: family.userId, tenantId: family.tenantId, sessionId: session.id });
    return { accessToken: newAccess, refreshToken: newRefresh, tokenType: 'Bearer', expiresIn: SECURITY_PARAMETERS.accessTokenTtlSeconds };
  }

  revokeSession(sessionId) {
    const session = this.sessions.get(sessionId);
    if (!session) return;
    session.revoked = true;
    const family = this.refreshFamilies.get(session.familyId);
    if (family) family.revoked = true;
    this.audit({ type: 'auth.session.revoked', sessionId, userId: session.userId, tenantId: session.tenantId });
  }

  authorize(context, permission, resourceTenantId, resourceOrganizationId = null, resourceBranchId = null) {
    if (!context?.userId || !context?.tenantId || context.tenantId !== resourceTenantId) return false;
    const tenantMembership = this.memberships.get(`${context.userId}:${context.tenantId}`);
    if (!tenantMembership || tenantMembership.status !== 'active') return false;
    let roles = tenantMembership.roles;
    if (resourceOrganizationId !== null) {
      if (context.organizationId !== resourceOrganizationId || !context.organizationMembershipId) return false;
      const organizationMembership = this.organizationMemberships.get(`${context.userId}:${resourceOrganizationId}`);
      if (!organizationMembership || organizationMembership.status !== 'active' || organizationMembership.id !== context.organizationMembershipId || organizationMembership.tenantId !== context.tenantId) return false;
      roles = organizationMembership.roles;
    }
    if (resourceBranchId !== null && !context.branchIds?.includes(resourceBranchId)) return false;
    return roles.some(role => this.permissions.get(role)?.has(permission));
  }
}
