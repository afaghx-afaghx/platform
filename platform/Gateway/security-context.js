export const SECURITY_CONTEXT_VERSION = 'AFX-SECURITY-CONTEXT-002';

export function createSecurityContext(principal) {
  if (!principal || typeof principal !== 'object') throw new Error('invalid_security_context');
  const { userId, tenantId, sessionId = null, roles = [], tenantRoles = roles, organizationId = null, organizationMembershipId = null, branchIds = [] } = principal;
  if (typeof userId !== 'string' || !userId) throw new Error('invalid_security_context');
  if (typeof tenantId !== 'string' || !tenantId) throw new Error('invalid_security_context');
  if (sessionId !== null && (typeof sessionId !== 'string' || !sessionId)) throw new Error('invalid_security_context');
  if (!Array.isArray(roles) || roles.some(role => typeof role !== 'string' || !role)) {
    throw new Error('invalid_security_context');
  }

  if (!Array.isArray(tenantRoles) || tenantRoles.some(role => typeof role !== 'string' || !role)) throw new Error('invalid_security_context');
  if (organizationId !== null && (typeof organizationId !== 'string' || !organizationId)) throw new Error('invalid_security_context');
  if (organizationMembershipId !== null && (typeof organizationMembershipId !== 'string' || !organizationMembershipId)) throw new Error('invalid_security_context');
  if ((organizationId === null) !== (organizationMembershipId === null)) throw new Error('invalid_security_context');
  if (!Array.isArray(branchIds) || branchIds.some(id => typeof id !== 'string' || !id)) throw new Error('invalid_security_context');

  return Object.freeze({
    version: SECURITY_CONTEXT_VERSION,
    userId,
    tenantId,
    sessionId,
    roles: Object.freeze([...new Set(roles)]),
    tenantRoles: Object.freeze([...new Set(tenantRoles)]),
    organizationId,
    organizationMembershipId,
    branchIds: Object.freeze([...new Set(branchIds)].sort())
  });
}
