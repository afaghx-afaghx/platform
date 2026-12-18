import test from 'node:test';
import assert from 'node:assert/strict';
import http from 'node:http';
import { createRequire } from 'node:module';
const require = createRequire(new URL('../../core/AFX-CORE/package.json', import.meta.url));
const pg = require('pg');
import { PersistentAfxCore } from '../../core/AFX-CORE/src/persistent-core.js';
import { PostgresAfxCoreRepository } from '../../core/AFX-CORE/src/repository.js';
import { createCanonicalRuntime } from './runtime.mjs';

const { Pool } = pg;
const databaseUrl = process.env.DATABASE_URL;

async function request(base, path, { method='GET', body, token, headers={} } = {}) {
  return new Promise((resolve, reject) => {
    const payload = body === undefined ? null : JSON.stringify(body);
    const req = http.request(new URL(path, base), {
      method,
      headers: {
        ...(payload ? {'content-type':'application/json','content-length':Buffer.byteLength(payload)} : {}),
        ...(token ? {authorization:`Bearer ${token}`} : {}),
        ...headers
      }
    }, res => {
      const chunks = [];
      res.on('data', c => chunks.push(c));
      res.on('end', () => resolve({ status: res.statusCode, body: JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}') }));
    });
    req.on('error', reject);
    if (payload) req.write(payload);
    req.end();
  });
}

test('canonical runtime Gateway -> PersistentAfxCore -> PostgreSQL enforces authentication, tenant isolation, and authorization at the Gateway boundary', { skip: !databaseUrl }, async () => {
  const pool = new Pool({ connectionString: databaseUrl, max: 10 });
  const repository = new PostgresAfxCoreRepository(pool);
  const core = new PersistentAfxCore({ repository });
  await core.migrate();

  const email = `runtime-${Date.now()}@example.com`;
  const password = 'Correct Horse Battery Staple!';
  const user = await core.createUser({ email, password });
  await core.addMembership({ userId: user.id, tenantId: 'tenant-a', roles: ['agent-admin'] });
  await core.addMembership({ userId: user.id, tenantId: 'tenant-b', roles: ['agent-admin'] });
  const sellerA = `runtime-seller-a-${Date.now()}`;
  const sellerB = `runtime-seller-b-${Date.now()}`;
  const sellerBranch = `runtime-branch-a-${Date.now()}`;
  await core.createOrganization({ id: sellerA, tenantId: 'tenant-a', kind: 'seller', legalEntityRef: 'legal-entity-a' });
  await core.createOrganization({ id: sellerB, tenantId: 'tenant-a', kind: 'seller', legalEntityRef: 'legal-entity-b' });
  await core.createOrganization({ id: sellerBranch, tenantId: 'tenant-a', kind: 'branch', parentOrganizationId: sellerA });
  const sellerMembership = await core.addOrganizationMembership({ userId: user.id, tenantId: 'tenant-a', organizationId: sellerA, roles: ['seller-admin'] });
  await core.grantOrganizationBranch({ membershipId: sellerMembership.id, tenantId: 'tenant-a', branchId: sellerBranch });

  await core.grantRolePermission('agent-admin', 'agent.execute');
  await core.grantRolePermission('agent-admin', 'domain:product:read');

  await pool.query(`
    CREATE TABLE IF NOT EXISTS domain_product (
      id TEXT PRIMARY KEY,
      state TEXT NOT NULL,
      name TEXT NOT NULL,
      payload JSONB NOT NULL DEFAULT '{}'::jsonb,
      created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);
  await pool.query(
    `INSERT INTO domain_product (id, state, name, payload)
      VALUES
        ('b2c-product-a', 'active', 'Copper Cable', $1::jsonb),
        ('b2c-product-draft', 'draft', 'Draft Cable', $2::jsonb),
        ('b2c-product-b', 'active', 'Other Tenant Cable', $3::jsonb)
      ON CONFLICT (id) DO UPDATE SET state=EXCLUDED.state, name=EXCLUDED.name, payload=EXCLUDED.payload, updated_at=now()`,
    [
      JSON.stringify({ tenantId: 'tenant-a', slug: 'copper-cable', category: 'electrical-equipment', description: 'Real Product A', price: 999, stock: 17, paymentState: 'captured', orderState: 'fulfilled' }),
      JSON.stringify({ tenantId: 'tenant-a' }),
      JSON.stringify({ tenantId: 'tenant-b' })
    ]
  );

  const runtime = createCanonicalRuntime({ core, pool, allowedOrigins: [] });
  const server = runtime.createServer();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  const address = server.address();
  const base = `http://127.0.0.1:${address.port}`;

  try {
    const health = await request(base, '/v1/health/core');
    assert.equal(health.status, 200);
    assert.equal(health.body.runtime, 'Gateway -> PersistentAfxCore -> PostgreSQL');

    const missing = await request(base, '/v1/auth/context');
    assert.equal(missing.status, 401);

    const login = await request(base, '/v1/auth/login', { method:'POST', body:{email,password,tenantId:'tenant-a'} });
    assert.equal(login.status, 200);
    assert.equal(typeof login.body.accessToken, 'string');

    const context = await request(base, '/v1/auth/context', { token:login.body.accessToken });
    assert.equal(context.status, 200);
    assert.equal(context.body.userId, user.id);
    assert.equal(context.body.tenantId, 'tenant-a');
    assert.equal(context.body.version, 'AFX-SECURITY-CONTEXT-002');
    assert.equal(context.body.organizationId, null);
    assert.equal(context.body.organizationMembershipId, null);
    assert.deepEqual(context.body.branchIds, []);


    const sellerLogin = await request(base, '/v1/auth/login', {
      method:'POST',
      body:{ email, password, tenantId:'tenant-a', organizationId:sellerA }
    });
    assert.equal(sellerLogin.status, 200);
    const sellerContext = await request(base, '/v1/auth/context', { token:sellerLogin.body.accessToken });
    assert.equal(sellerContext.status, 200);
    assert.equal(sellerContext.body.organizationId, sellerA);
    assert.equal(sellerContext.body.organizationMembershipId, sellerMembership.id);
    assert.deepEqual(sellerContext.body.roles, ['seller-admin']);
    assert.deepEqual(sellerContext.body.tenantRoles, ['agent-admin']);
    assert.deepEqual(sellerContext.body.branchIds, [sellerBranch]);
    const organizationHeaderSpoof = await request(base, '/v1/auth/context', {
      token:sellerLogin.body.accessToken,
      headers:{ 'x-organization-id': sellerB }
    });
    assert.equal(organizationHeaderSpoof.status, 200);
    assert.equal(organizationHeaderSpoof.body.organizationId, sellerA);
    const crossOrganizationLogin = await request(base, '/v1/auth/login', {
      method:'POST',
      body:{ email, password, tenantId:'tenant-a', organizationId:sellerB }
    });
    assert.equal(crossOrganizationLogin.status, 403);
    const sellerBMembership = await core.addOrganizationMembership({ userId: user.id, tenantId: 'tenant-a', organizationId: sellerB, roles: ['seller-viewer'] });
    const sellerBLogin = await request(base, '/v1/auth/login', {
      method:'POST',
      body:{ email, password, tenantId:'tenant-a', organizationId:sellerB }
    });
    assert.equal(sellerBLogin.status, 200);
    const sellerBContext = await request(base, '/v1/auth/context', { token:sellerBLogin.body.accessToken });
    assert.equal(sellerBContext.body.organizationId, sellerB);
    assert.equal(sellerBContext.body.organizationMembershipId, sellerBMembership.id);
    assert.deepEqual(sellerBContext.body.roles, ['seller-viewer']);


    const tenantOverride = await request(base, '/v1/auth/context', {
      token: login.body.accessToken,
      headers: { 'x-tenant-id': 'tenant-b' }
    });
    assert.equal(tenantOverride.status, 200);
    assert.equal(tenantOverride.body.tenantId, 'tenant-a');

    const product = await request(base, '/v1/products/b2c-product-a', { token: login.body.accessToken });
    assert.equal(product.status, 200);
    assert.deepEqual(Object.keys(product.body).sort(), ['category','createdAt','description','id','name','requestId','slug','status','updatedAt'].sort());
    assert.equal('price' in product.body, false);
    assert.equal('stock' in product.body, false);
    assert.equal('paymentState' in product.body, false);
    assert.equal('orderState' in product.body, false);

    const draft = await request(base, '/v1/products/b2c-product-draft', { token: login.body.accessToken });
    assert.equal(draft.status, 404);

    const crossTenant = await request(base, '/v1/products/b2c-product-b', { token: login.body.accessToken });
    assert.equal(crossTenant.status, 404);

    const anonymous = await request(base, '/v1/products/b2c-product-a');
    assert.equal(anonymous.status, 401);

    const wrongTenantToken = await core.authenticatePassword({ email, password, tenantId:'tenant-b' });
    const deniedTenant = await request(base, '/v1/products/b2c-product-a', { token: wrongTenantToken.accessToken });
    assert.equal(deniedTenant.status, 404);

    const productRepository = {
      async findById(domain, id) {
        assert.equal(domain, 'product');
        return await new PostgresAfxCoreRepository(pool).findById(domain, id);
      }
    };
    const runtimeWithoutPermission = createCanonicalRuntime({
      core: {
        authenticateAccessToken: token => core.authenticateAccessToken(token),
        authorize: async () => false
      },
      pool,
      productRepository
    });
    const serverNoPermission = runtimeWithoutPermission.createServer();
    await new Promise(resolve => serverNoPermission.listen(0, '127.0.0.1', resolve));
    try {
      const deniedPermission = await request(`http://127.0.0.1:${serverNoPermission.address().port}`, '/v1/products/b2c-product-a', { token: login.body.accessToken });
      assert.equal(deniedPermission.status, 403);
    } finally {
      await new Promise(resolve => serverNoPermission.close(resolve));
    }

    server.close();
    const restarted = createCanonicalRuntime({ core:new PersistentAfxCore({ repository:new PostgresAfxCoreRepository(pool) }) });
    const server2 = restarted.createServer();
    await new Promise(resolve => server2.listen(0, '127.0.0.1', resolve));
    try {
      const address2 = server2.address();
      const reused = await request(`http://127.0.0.1:${address2.port}`, '/v1/auth/context', { token:login.body.accessToken });
      assert.equal(reused.status, 200);
      assert.equal(reused.body.userId, user.id);
    } finally {
      await new Promise(resolve => server2.close(resolve));
    }
  } finally {
    if (server.listening) await new Promise(resolve => server.close(resolve));
    await pool.end();
  }
});
