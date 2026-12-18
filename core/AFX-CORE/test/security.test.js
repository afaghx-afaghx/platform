import test from 'node:test';
import assert from 'node:assert/strict';
import { AfxCore } from '../src/core.js';
import { hashPassword, verifyPassword } from '../src/security.js';

function setup() {
  const events = [];
  const core = new AfxCore({ audit: event => events.push(event) });
  const user = core.createUser({ email: 'Admin@Example.com', password: 'Correct Horse Battery Staple!' });
  core.addMembership({ userId: user.id, tenantId: 'tenant-a', roles: ['admin'] });
  core.grantRolePermission('admin', 'invoice.read');
  return { core, user, events };
}

test('passwords are salted and plaintext is not stored', () => {
  const a = hashPassword('Correct Horse Battery Staple!');
  const b = hashPassword('Correct Horse Battery Staple!');
  assert.notEqual(a, b);
  assert.match(a, /^scrypt\$/);
  assert.equal(verifyPassword('Correct Horse Battery Staple!', a), true);
  assert.equal(verifyPassword('wrong password', a), false);
});

test('login creates a short-lived access token and refresh family', () => {
  const { core, user } = setup();
  const tokens = core.authenticatePassword({ email: 'admin@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });
  assert.equal(typeof tokens.accessToken, 'string');
  assert.equal(typeof tokens.refreshToken, 'string');
  assert.equal(core.authenticateAccessToken(tokens.accessToken).userId, user.id);
});

test('wrong password is rejected without revealing identity state', () => {
  const { core } = setup();
  assert.throws(() => core.authenticatePassword({ email: 'admin@example.com', password: 'wrong password', tenantId: 'tenant-a' }), /invalid_credentials/);
  assert.throws(() => core.authenticatePassword({ email: 'missing@example.com', password: 'wrong password', tenantId: 'tenant-a' }), /invalid_credentials/);
});

test('cross-tenant authorization is denied', () => {
  const { core } = setup();
  const tokens = core.authenticatePassword({ email: 'admin@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });
  const context = core.authenticateAccessToken(tokens.accessToken);
  assert.equal(core.authorize(context, 'invoice.read', 'tenant-a'), true);
  assert.equal(core.authorize(context, 'invoice.read', 'tenant-b'), false);
});

test('authorization is deny-by-default', () => {
  const { core } = setup();
  const tokens = core.authenticatePassword({ email: 'admin@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });
  const context = core.authenticateAccessToken(tokens.accessToken);
  assert.equal(core.authorize(context, 'billing.delete', 'tenant-a'), false);
});

test('refresh tokens rotate and reuse revokes the family', () => {
  const { core } = setup();
  const first = core.authenticatePassword({ email: 'admin@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });
  const second = core.refresh(first.refreshToken);
  assert.notEqual(second.refreshToken, first.refreshToken);
  assert.throws(() => core.refresh(first.refreshToken), /refresh_reuse_detected/);
  assert.throws(() => core.authenticateAccessToken(second.accessToken), /unauthorized/);
});

test('session revocation invalidates access and refresh credentials', () => {
  const { core } = setup();
  const tokens = core.authenticatePassword({ email: 'admin@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });
  core.revokeSession(tokens.sessionId);
  assert.throws(() => core.authenticateAccessToken(tokens.accessToken), /unauthorized/);
  assert.throws(() => core.refresh(tokens.refreshToken), /refresh_reuse_detected|invalid_refresh_token/);
});

test('expired access tokens are rejected', () => {
  let now = 0;
  const core = new AfxCore({ clock: () => now });
  const user = core.createUser({ email: 'admin@example.com', password: 'Correct Horse Battery Staple!' });
  core.addMembership({ userId: user.id, tenantId: 'tenant-a', roles: ['admin'] });
  const tokens = core.authenticatePassword({ email: 'admin@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });
  now = 300_001;
  assert.throws(() => core.authenticateAccessToken(tokens.accessToken), /unauthorized/);
});

test('audit events contain identifiers but never credentials', () => {
  const { core, events } = setup();
  const tokens = core.authenticatePassword({ email: 'admin@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });
  core.refresh(tokens.refreshToken);
  const serialized = JSON.stringify(events);
  assert.equal(serialized.includes('Correct Horse Battery Staple!'), false);
  assert.equal(serialized.includes(tokens.accessToken), false);
  assert.equal(serialized.includes(tokens.refreshToken), false);
});


test('organization scope isolates two seller organizations inside one tenant', () => {
  const events = [];
  const core = new AfxCore({ audit: event => events.push(event) });
  const user = core.createUser({ email: 'seller@example.com', password: 'Correct Horse Battery Staple!' });
  core.addMembership({ userId: user.id, tenantId: 'tenant-a', roles: [] });
  core.createOrganization({ id: 'seller-a', tenantId: 'tenant-a', kind: 'seller' });
  core.createOrganization({ id: 'seller-b', tenantId: 'tenant-a', kind: 'seller' });
  const memberA = core.addOrganizationMembership({ userId: user.id, tenantId: 'tenant-a', organizationId: 'seller-a', roles: ['seller-admin'] });
  core.addOrganizationMembership({ userId: user.id, tenantId: 'tenant-a', organizationId: 'seller-b', roles: ['seller-viewer'] });
  core.grantRolePermission('seller-admin', 'seller.product.write');
  const tokens = core.authenticatePassword({ email: 'seller@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a', organizationId: 'seller-a' });
  const context = core.authenticateAccessToken(tokens.accessToken);
  assert.equal(context.organizationId, 'seller-a');
  assert.equal(context.organizationMembershipId, memberA.id);
  assert.deepEqual(context.roles, ['seller-admin']);
  assert.deepEqual(context.tenantRoles, []);
  assert.equal(core.authorize(context, 'seller.product.write', 'tenant-a', 'seller-a'), true);
  assert.equal(core.authorize(context, 'seller.product.write', 'tenant-a', 'seller-b'), false);
  const tokensB = core.authenticatePassword({ email: 'seller@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a', organizationId: 'seller-b' });
  assert.equal(core.authenticateAccessToken(tokensB.accessToken).organizationId, 'seller-b');
  assert.equal(core.authorize(context, 'seller.product.write', 'tenant-b', 'seller-a'), false);
});

test('organization branch scope is explicit and tenant-bound', () => {
  const core = new AfxCore();
  const user = core.createUser({ email: 'branch@example.com', password: 'Correct Horse Battery Staple!' });
  core.addMembership({ userId: user.id, tenantId: 'tenant-a' });
  core.createOrganization({ id: 'seller-root', tenantId: 'tenant-a', kind: 'seller' });
  core.createOrganization({ id: 'branch-a', tenantId: 'tenant-a', kind: 'branch', parentOrganizationId: 'seller-root' });
  core.createOrganization({ id: 'branch-b', tenantId: 'tenant-a', kind: 'branch', parentOrganizationId: 'seller-root' });
  const membership = core.addOrganizationMembership({ userId: user.id, tenantId: 'tenant-a', organizationId: 'seller-root', roles: ['branch-user'] });
  core.grantRolePermission('branch-user', 'branch.read');
  core.grantOrganizationBranch({ membershipId: membership.id, tenantId: 'tenant-a', branchId: 'branch-a' });
  assert.throws(() => core.grantOrganizationBranch({ membershipId: membership.id, tenantId: 'tenant-a', branchId: 'branch-b-other-tenant' }), /invalid_organization_branch_scope/);
  const tokens = core.authenticatePassword({ email: 'branch@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a', organizationId: 'seller-root' });
  const context = core.authenticateAccessToken(tokens.accessToken);
  assert.deepEqual(context.branchIds, ['branch-a']);
  assert.equal(core.authorize(context, 'branch.read', 'tenant-a', 'seller-root', 'branch-a'), true);
  assert.equal(core.authorize(context, 'branch.read', 'tenant-a', 'seller-root', 'branch-b'), false);
});


test('disabled organization membership invalidates an existing organization-scoped session', () => {
  const core = new AfxCore();
  const user = core.createUser({ email: 'disabled-org@example.com', password: 'Correct Horse Battery Staple!' });
  core.addMembership({ userId: user.id, tenantId: 'tenant-a' });
  core.createOrganization({ id: 'seller-disabled', tenantId: 'tenant-a', kind: 'seller' });
  const membership = core.addOrganizationMembership({ userId: user.id, tenantId: 'tenant-a', organizationId: 'seller-disabled', roles: ['seller-admin'] });
  const tokens = core.authenticatePassword({ email: 'disabled-org@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a', organizationId: 'seller-disabled' });
  core.setOrganizationMembershipStatus({ membershipId: membership.id, tenantId: 'tenant-a', status: 'disabled' });
  assert.throws(() => core.authenticateAccessToken(tokens.accessToken), /unauthorized/);
});

test('disabled organization invalidates all organization-scoped sessions', () => {
  const core = new AfxCore();
  const user = core.createUser({ email: 'disabled-seller@example.com', password: 'Correct Horse Battery Staple!' });
  core.addMembership({ userId: user.id, tenantId: 'tenant-a' });
  core.createOrganization({ id: 'seller-inactive', tenantId: 'tenant-a', kind: 'seller' });
  core.addOrganizationMembership({ userId: user.id, tenantId: 'tenant-a', organizationId: 'seller-inactive', roles: ['seller-admin'] });
  const tokens = core.authenticatePassword({ email: 'disabled-seller@example.com', password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a', organizationId: 'seller-inactive' });
  core.setOrganizationStatus({ id: 'seller-inactive', tenantId: 'tenant-a', status: 'disabled' });
  assert.throws(() => core.authenticateAccessToken(tokens.accessToken), /unauthorized/);
});
