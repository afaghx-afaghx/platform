import test from 'node:test';
import assert from 'node:assert/strict';
import pg from 'pg';
import { PostgresAfxCoreRepository } from '../src/repository.js';
import { PersistentAfxCore } from '../src/persistent-core.js';

const { Pool } = pg;
const databaseUrl = process.env.DATABASE_URL;

async function createTestCore(pool) {
  const repository = new PostgresAfxCoreRepository(pool);
  await repository.migrate();
  return new PersistentAfxCore({ repository });
}

test('postgres persistence survives service object recreation', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const core1 = await createTestCore(pool);
    const user = await core1.createUser({ email: `persist-${Date.now()}@example.com`, password: 'Correct Horse Battery Staple!' });
    await core1.addMembership({ userId: user.id, tenantId: 'tenant-a', roles: ['admin'] });
    await core1.grantRolePermission('admin', 'invoice.read');
    const tokens = await core1.authenticatePassword({ email: user.email, password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });

    const repository = new PostgresAfxCoreRepository(pool);
    const core2 = new PersistentAfxCore({ repository });
    const context = await core2.authenticateAccessToken(tokens.accessToken);
    assert.equal(context.userId, user.id);
    assert.equal(await core2.authorize(context, 'invoice.read', 'tenant-a'), true);
  } finally {
    await pool.end();
  }
});

test('persistent session revocation also revokes its refresh family', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl });
  try {
    const core = await createTestCore(pool);
    const user = await core.createUser({ email: `revoke-${Date.now()}@example.com`, password: 'Correct Horse Battery Staple!' });
    await core.addMembership({ userId: user.id, tenantId: 'tenant-a' });
    const tokens = await core.authenticatePassword({ email: user.email, password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });

    await core.revokeSession(tokens.sessionId);
    await assert.rejects(() => core.authenticateAccessToken(tokens.accessToken), /unauthorized/);
    await assert.rejects(() => core.refresh(tokens.refreshToken), /refresh_reuse_detected|invalid_refresh_token/);
  } finally {
    await pool.end();
  }
});

test('concurrent refresh allows exactly one winner', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl, max: 10 });
  try {
    const core = await createTestCore(pool);
    const user = await core.createUser({ email: `race-${Date.now()}@example.com`, password: 'Correct Horse Battery Staple!' });
    await core.addMembership({ userId: user.id, tenantId: 'tenant-a' });
    const tokens = await core.authenticatePassword({ email: user.email, password: 'Correct Horse Battery Staple!', tenantId: 'tenant-a' });
    const results = await Promise.allSettled([
      core.refresh(tokens.refreshToken),
      core.refresh(tokens.refreshToken),
    ]);
    const fulfilled = results.filter(x => x.status === 'fulfilled');
    const rejected = results.filter(x => x.status === 'rejected');
    assert.equal(fulfilled.length, 1);
    assert.equal(rejected.length, 1);
    assert.match(rejected[0].reason.message, /refresh_reuse_detected|invalid_refresh_token/);
  } finally {
    await pool.end();
  }
});


test('persistent organization memberships isolate sellers and explicit branch scopes', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl, max: 10 });
  try {
    const core = await createTestCore(pool);
    const email = `org-scope-${Date.now()}@example.com`;
    const user = await core.createUser({ email, password: 'Correct Horse Battery Staple!' });
    await core.addMembership({ userId: user.id, tenantId: 'org-tenant-a', roles: [] });
    const sellerA = `seller-a-${Date.now()}`;
    const sellerB = `seller-b-${Date.now()}`;
    await core.createOrganization({ id: sellerA, tenantId: 'org-tenant-a', kind: 'seller' });
    await core.createOrganization({ id: sellerB, tenantId: 'org-tenant-a', kind: 'seller' });
    const branchA = `branch-a-${Date.now()}`;
    await core.createOrganization({ id: branchA, tenantId: 'org-tenant-a', kind: 'branch', parentOrganizationId: sellerA });
    const membership = await core.addOrganizationMembership({ userId: user.id, tenantId: 'org-tenant-a', organizationId: sellerA, roles: ['seller-admin'] });
    await core.grantOrganizationBranch({ membershipId: membership.id, tenantId: 'org-tenant-a', branchId: branchA });
    await core.grantRolePermission('seller-admin', 'seller.product.write');
    const tokens = await core.authenticatePassword({ email, password: 'Correct Horse Battery Staple!', tenantId: 'org-tenant-a', organizationId: sellerA });
    const context = await core.authenticateAccessToken(tokens.accessToken);
    assert.equal(context.organizationId, sellerA);
    assert.equal(context.organizationMembershipId, membership.id);
    assert.deepEqual(context.branchIds, [branchA]);
    assert.equal(await core.authorize(context, 'seller.product.write', 'org-tenant-a', sellerA), true);
    assert.equal(await core.authorize(context, 'seller.product.write', 'org-tenant-a', sellerB), false);
  } finally {
    await pool.end();
  }
});


test('persistent disabled organization membership invalidates existing scoped access tokens', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl, max: 10 });
  try {
    const core = await createTestCore(pool);
    const suffix = Date.now();
    const email = `org-disable-${suffix}@example.com`;
    const user = await core.createUser({ email, password: 'Correct Horse Battery Staple!' });
    await core.addMembership({ userId: user.id, tenantId: 'org-tenant-disabled', roles: [] });
    const organizationId = `seller-disabled-${suffix}`;
    await core.createOrganization({ id: organizationId, tenantId: 'org-tenant-disabled', kind: 'seller' });
    const membership = await core.addOrganizationMembership({ userId: user.id, tenantId: 'org-tenant-disabled', organizationId, roles: ['seller-admin'] });
    const tokens = await core.authenticatePassword({ email, password: 'Correct Horse Battery Staple!', tenantId: 'org-tenant-disabled', organizationId });
    await core.setOrganizationMembershipStatus({ membershipId: membership.id, tenantId: 'org-tenant-disabled', status: 'disabled' });
    await assert.rejects(() => core.authenticateAccessToken(tokens.accessToken), /unauthorized/);
  } finally {
    await pool.end();
  }
});
