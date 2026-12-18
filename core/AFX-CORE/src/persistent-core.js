import { normalizeEmail, hashPassword, verifyPassword, randomToken, tokenDigest, SECURITY_PARAMETERS } from './security.js';

export class PersistentAfxCore {
  constructor({ repository, clock = () => Date.now(), audit = async () => {} }) {
    this.repository = repository;
    this.clock = clock;
    this.audit = audit;
  }

  async migrate() { return this.repository.migrate(); }

  async createUser({ email, password }) {
    const normalized = normalizeEmail(email);
    const existing = await this.repository.findUserByEmail(normalized);
    if (existing) throw new Error('user_exists');
    const user = { id: `usr_${randomToken()}`, email: normalized, passwordHash: hashPassword(password), status: 'active' };
    await this.repository.createUser(user);
    await this.audit({ type: 'identity.user.created', userId: user.id });
    return { id: user.id, email: user.email, status: user.status };
  }

  async addMembership({ userId, tenantId, roles = [] }) {
    if (!userId || !tenantId) throw new Error('invalid_membership');
    const membership = { userId, tenantId, roles: [...new Set(roles)], status: 'active' };
    await this.repository.createMembership(membership);
    await this.audit({ type: 'identity.membership.created', userId, tenantId });
    return membership;
  }

  async createOrganization({ id = `org_${randomToken()}`, tenantId, parentOrganizationId = null, kind = 'seller', legalEntityRef = null }) {
    if (typeof tenantId !== 'string' || !tenantId || !['seller','branch'].includes(kind) || (legalEntityRef !== null && typeof legalEntityRef !== 'string')) throw new Error('invalid_organization');
    if (kind === 'seller' && parentOrganizationId !== null) throw new Error('invalid_organization_hierarchy');
    if (kind === 'branch') {
      if (!parentOrganizationId) throw new Error('invalid_organization_hierarchy');
      const parent = await this.repository.findOrganization(parentOrganizationId, tenantId);
      if (!parent || parent.kind !== 'seller' || parent.status !== 'active') throw new Error('invalid_organization_parent');
    }
    const organization = { id, tenantId, parentOrganizationId, kind, legalEntityRef, status: 'active' };
    await this.repository.createOrganization(organization);
    await this.audit({ type: 'identity.organization.created', organizationId: id, tenantId, kind });
    return organization;
  }

  async addOrganizationMembership({ userId, tenantId, organizationId, roles = [] }) {
    if (!userId || !tenantId || !organizationId || !Array.isArray(roles) || roles.some(role => typeof role !== 'string' || !role)) throw new Error('invalid_organization_membership');
    const tenantMembership = await this.repository.findMembership(userId, tenantId);
    const organization = await this.repository.findOrganization(organizationId, tenantId);
    if (!tenantMembership || tenantMembership.status !== 'active' || !organization || organization.kind !== 'seller' || organization.status !== 'active') {
      throw new Error('organization_membership_denied');
    }
    const membership = {
      id: `omem_${randomToken()}`, userId, tenantId, organizationId,
      roles: [...new Set(roles)], status: 'active'
    };
    await this.repository.createOrganizationMembership(membership);
    await this.audit({ type: 'identity.organization_membership.created', userId, tenantId, organizationId, membershipId: membership.id });
    return membership;
  }

  async setOrganizationStatus({ id, tenantId, status }) {
    await this.repository.updateOrganizationStatus({ id, tenantId, status });
    await this.audit({ type: 'identity.organization.status_changed', organizationId: id, tenantId, status });
  }

  async setOrganizationMembershipStatus({ membershipId, tenantId, status }) {
    await this.repository.updateOrganizationMembershipStatus({ membershipId, tenantId, status });
    await this.audit({ type: 'identity.organization_membership.status_changed', membershipId, tenantId, status });
  }

  async grantOrganizationBranch({ membershipId, tenantId, branchId }) {
    await this.repository.grantOrganizationBranch({ membershipId, tenantId, branchId });
    await this.audit({ type: 'identity.organization_branch.granted', membershipId, tenantId, branchId });
  }

  async grantRolePermission(role, permission) { return this.repository.grantRolePermission(role, permission); }

  async authenticatePassword({ email, password, tenantId, organizationId = null }) {
    const normalized = normalizeEmail(email);
    const user = await this.repository.findUserByEmail(normalized);
    if (!user || user.status !== 'active' || !verifyPassword(password, user.passwordHash)) {
      await this.audit({ type: 'auth.login.failed', email: normalized });
      throw new Error('invalid_credentials');
    }
    const membership = await this.repository.findMembership(user.id, tenantId);
    if (!membership || membership.status !== 'active') throw new Error('tenant_access_denied');
    let organizationMembership = null;
    if (organizationId !== null) {
      organizationMembership = await this.repository.findOrganizationMembership(user.id, tenantId, organizationId);
      const organization = await this.repository.findOrganization(organizationId, tenantId);
      if (!organizationMembership || organizationMembership.status !== 'active' || !organization || organization.status !== 'active') {
        throw new Error('organization_access_denied');
      }
    }
    const accessToken = randomToken();
    const refreshToken = randomToken();
    const sessionId = `ses_${randomToken()}`;
    const familyId = `rtf_${randomToken()}`;
    const now = this.clock();
    await this.repository.createSession({ id: sessionId, userId: user.id, tenantId, familyId, revoked: false, organizationId, organizationMembershipId: organizationMembership?.id ?? null, accessDigest: tokenDigest(accessToken), accessExpiresAt: now + SECURITY_PARAMETERS.accessTokenTtlSeconds * 1000 });
    await this.repository.createRefreshFamily({ id: familyId, userId: user.id, tenantId, currentDigest: tokenDigest(refreshToken), expiresAt: now + SECURITY_PARAMETERS.refreshTokenTtlSeconds * 1000, revoked: false });
    await this.repository.createRefreshToken({ digest: tokenDigest(refreshToken), familyId, used: false });
    await this.audit({ type: 'auth.login.succeeded', userId: user.id, tenantId, sessionId, organizationId, organizationMembershipId: organizationMembership?.id ?? null });
    return { accessToken, refreshToken, tokenType: 'Bearer', expiresIn: SECURITY_PARAMETERS.accessTokenTtlSeconds, sessionId };
  }

  async authenticateAccessToken(token) {
    if (typeof token !== 'string' || token.length < 20) throw new Error('unauthorized');
    const session = await this.repository.findSessionByAccessDigest(tokenDigest(token));
    const now = this.clock();
    if (!session || session.revoked || session.accessExpiresAt <= now) throw new Error('unauthorized');
    const user = await this.repository.findUserById(session.userId);
    const membership = await this.repository.findMembership(session.userId, session.tenantId);
    if (!user || user.status !== 'active' || !membership || membership.status !== 'active') throw new Error('unauthorized');
    let organizationMembership = null;
    let branchIds = [];
    if (session.organizationId) {
      organizationMembership = await this.repository.findOrganizationMembership(session.userId, session.tenantId, session.organizationId);
      const organization = await this.repository.findOrganization(session.organizationId, session.tenantId);
      if (!organizationMembership || organizationMembership.status !== 'active' ||
          organizationMembership.id !== session.organizationMembershipId || !organization || organization.status !== 'active') {
        throw new Error('unauthorized');
      }
      branchIds = await this.repository.listOrganizationBranchIds(organizationMembership.id, session.tenantId);
    }
    return {
      userId: session.userId, tenantId: session.tenantId, sessionId: session.id,
      roles: organizationMembership?.roles ?? membership.roles, tenantRoles: membership.roles, organizationId: session.organizationId ?? null,
      organizationMembershipId: organizationMembership?.id ?? null, branchIds
    };
  }

  async refresh(refreshToken) {
    const digest = tokenDigest(refreshToken);
    const newRefresh = randomToken();
    const newAccess = randomToken();
    const now = this.clock();
    try {
      const family = await this.repository.rotateRefreshToken({ digest, newDigest: tokenDigest(newRefresh), newAccessDigest: tokenDigest(newAccess), now, accessExpiresAt: now + SECURITY_PARAMETERS.accessTokenTtlSeconds * 1000 });
      await this.audit({ type: 'auth.refresh.rotated', userId: family.userId, tenantId: family.tenantId });
      return { accessToken: newAccess, refreshToken: newRefresh, tokenType: 'Bearer', expiresIn: SECURITY_PARAMETERS.accessTokenTtlSeconds };
    } catch (error) {
      if (error.message === 'refresh_reuse_detected') {
        const token = await this.repository.getRefreshToken(digest);
        if (token) await this.repository.revokeRefreshFamily(token.familyId);
        await this.audit({ type: 'auth.refresh.reuse_detected' });
      }
      throw error;
    }
  }

  async revokeSession(sessionId) {
    await this.repository.revokeSession(sessionId);
    await this.audit({ type: 'auth.session.revoked', sessionId });
  }

  async authorize(context, permission, resourceTenantId, resourceOrganizationId = null, resourceBranchId = null) {
    if (!context?.userId || !context?.tenantId || context.tenantId !== resourceTenantId) return false;
    const tenantMembership = await this.repository.findMembership(context.userId, context.tenantId);
    if (!tenantMembership || tenantMembership.status !== 'active') return false;
    let roles = tenantMembership.roles;
    if (resourceOrganizationId !== null) {
      if (context.organizationId !== resourceOrganizationId || !context.organizationMembershipId) return false;
      const organizationMembership = await this.repository.findOrganizationMembership(context.userId, context.tenantId, resourceOrganizationId);
      if (!organizationMembership || organizationMembership.status !== 'active' || organizationMembership.id !== context.organizationMembershipId) return false;
      roles = organizationMembership.roles;
    }
    if (resourceBranchId !== null && !context.branchIds?.includes(resourceBranchId)) return false;
    for (const role of roles) if (await this.repository.hasRolePermission(role, permission)) return true;
    return false;
  }
}
