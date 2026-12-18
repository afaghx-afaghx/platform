export class AfxCoreRepository {
  async createUser() { throw new Error('not_implemented'); }
  async findUserByEmail() { throw new Error('not_implemented'); }
  async findUserById() { throw new Error('not_implemented'); }
  async createMembership() { throw new Error('not_implemented'); }
  async findMembership() { throw new Error('not_implemented'); }
  async createOrganization() { throw new Error('not_implemented'); }
  async findOrganization() { throw new Error('not_implemented'); }
  async createOrganizationMembership() { throw new Error('not_implemented'); }
  async findOrganizationMembership() { throw new Error('not_implemented'); }
  async grantOrganizationBranch() { throw new Error('not_implemented'); }
  async listOrganizationBranchIds() { throw new Error('not_implemented'); }
  async updateOrganizationStatus() { throw new Error('not_implemented'); }
  async updateOrganizationMembershipStatus() { throw new Error('not_implemented'); }
  async grantRolePermission() { throw new Error('not_implemented'); }
  async hasRolePermission() { throw new Error('not_implemented'); }
  async createSession() { throw new Error('not_implemented'); }
  async findSessionByAccessDigest() { throw new Error('not_implemented'); }
  async createRefreshFamily() { throw new Error('not_implemented'); }
  async getRefreshToken() { throw new Error('not_implemented'); }
  async rotateRefreshToken() { throw new Error('not_implemented'); }
  async revokeRefreshFamily() { throw new Error('not_implemented'); }
  async revokeSession() { throw new Error('not_implemented'); }
}

export const AFX_CORE_SCHEMA = `
CREATE TABLE IF NOT EXISTS afx_users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('active','disabled')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS afx_memberships (
  user_id TEXT NOT NULL REFERENCES afx_users(id),
  tenant_id TEXT NOT NULL,
  roles JSONB NOT NULL DEFAULT '[]'::jsonb,
  status TEXT NOT NULL CHECK (status IN ('active','disabled')),
  PRIMARY KEY (user_id, tenant_id)
);
CREATE TABLE IF NOT EXISTS afx_organizations (
 id TEXT PRIMARY KEY, tenant_id TEXT NOT NULL, parent_organization_id TEXT,
 kind TEXT NOT NULL CHECK (kind IN ('seller','branch')), legal_entity_ref TEXT,
 status TEXT NOT NULL CHECK (status IN ('active','disabled')),
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(id,tenant_id),
 FOREIGN KEY(parent_organization_id,tenant_id) REFERENCES afx_organizations(id,tenant_id),
 CHECK ((kind='seller' AND parent_organization_id IS NULL) OR (kind='branch' AND parent_organization_id IS NOT NULL)),
 CHECK (parent_organization_id IS NULL OR parent_organization_id <> id)
);
CREATE INDEX IF NOT EXISTS afx_organizations_tenant_idx ON afx_organizations(tenant_id,status);
CREATE TABLE IF NOT EXISTS afx_organization_memberships (
 id TEXT PRIMARY KEY, user_id TEXT NOT NULL REFERENCES afx_users(id), tenant_id TEXT NOT NULL,
 organization_id TEXT NOT NULL, roles JSONB NOT NULL DEFAULT '[]'::jsonb,
 status TEXT NOT NULL CHECK (status IN ('active','disabled')), created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(user_id,organization_id), UNIQUE(id,tenant_id),
 FOREIGN KEY(organization_id,tenant_id) REFERENCES afx_organizations(id,tenant_id),
 FOREIGN KEY(user_id,tenant_id) REFERENCES afx_memberships(user_id,tenant_id)
);
CREATE INDEX IF NOT EXISTS afx_org_memberships_user_tenant_idx ON afx_organization_memberships(user_id,tenant_id,status);
CREATE TABLE IF NOT EXISTS afx_organization_membership_branches (
 membership_id TEXT NOT NULL, tenant_id TEXT NOT NULL, branch_id TEXT NOT NULL,
 PRIMARY KEY(membership_id,branch_id),
 FOREIGN KEY(membership_id,tenant_id) REFERENCES afx_organization_memberships(id,tenant_id) ON DELETE CASCADE,
 FOREIGN KEY(branch_id,tenant_id) REFERENCES afx_organizations(id,tenant_id) ON DELETE CASCADE
);
CREATE TABLE IF NOT EXISTS afx_role_permissions (
  role TEXT NOT NULL,
  permission TEXT NOT NULL,
  PRIMARY KEY (role, permission)
);
CREATE TABLE IF NOT EXISTS afx_sessions (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES afx_users(id),
  tenant_id TEXT NOT NULL,
  family_id TEXT NOT NULL,
  access_digest TEXT NOT NULL UNIQUE,
  access_expires_at TIMESTAMPTZ NOT NULL,
  revoked BOOLEAN NOT NULL DEFAULT false,
  organization_id TEXT,
  organization_membership_id TEXT
);
ALTER TABLE afx_sessions ADD COLUMN IF NOT EXISTS organization_id TEXT;
ALTER TABLE afx_sessions ADD COLUMN IF NOT EXISTS organization_membership_id TEXT;
CREATE TABLE IF NOT EXISTS afx_refresh_families (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES afx_users(id),
  tenant_id TEXT NOT NULL,
  current_digest TEXT NOT NULL UNIQUE,
  expires_at TIMESTAMPTZ NOT NULL,
  revoked BOOLEAN NOT NULL DEFAULT false,
  version BIGINT NOT NULL DEFAULT 0
);
CREATE TABLE IF NOT EXISTS afx_refresh_tokens (
  digest TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES afx_refresh_families(id),
  used BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS afx_sessions_family_idx ON afx_sessions(family_id);
CREATE INDEX IF NOT EXISTS afx_memberships_tenant_idx ON afx_memberships(tenant_id);
`;

export class PostgresAfxCoreRepository extends AfxCoreRepository {
  constructor(pool) { super(); this.pool = pool; }

  async migrate() { await this.pool.query(AFX_CORE_SCHEMA); }

  async createUser(user) {
    await this.pool.query('INSERT INTO afx_users(id,email,password_hash,status) VALUES($1,$2,$3,$4)', [user.id,user.email,user.passwordHash,user.status]);
  }
  async findUserByEmail(email) {
    const { rows } = await this.pool.query('SELECT id,email,password_hash AS "passwordHash",status FROM afx_users WHERE email=$1', [email]);
    return rows[0] ?? null;
  }
  async findUserById(id) {
    const { rows } = await this.pool.query('SELECT id,email,password_hash AS "passwordHash",status FROM afx_users WHERE id=$1', [id]);
    return rows[0] ?? null;
  }
  async createMembership(m) {
    await this.pool.query('INSERT INTO afx_memberships(user_id,tenant_id,roles,status) VALUES($1,$2,$3,$4) ON CONFLICT (user_id,tenant_id) DO UPDATE SET roles=EXCLUDED.roles,status=EXCLUDED.status', [m.userId,m.tenantId,JSON.stringify(m.roles),m.status]);
  }
  async findMembership(userId, tenantId) {
    const { rows } = await this.pool.query('SELECT user_id AS "userId",tenant_id AS "tenantId",roles,status FROM afx_memberships WHERE user_id=$1 AND tenant_id=$2', [userId,tenantId]);
    return rows[0] ?? null;
  }
  async createOrganization(org) {
    await this.pool.query(
      'INSERT INTO afx_organizations(id,tenant_id,parent_organization_id,kind,legal_entity_ref,status) VALUES($1,$2,$3,$4,$5,$6)',
      [org.id,org.tenantId,org.parentOrganizationId ?? null,org.kind,org.legalEntityRef ?? null,org.status]
    );
  }
  async findOrganization(id, tenantId) {
    const { rows } = await this.pool.query(
      'SELECT id,tenant_id AS "tenantId",parent_organization_id AS "parentOrganizationId",kind,legal_entity_ref AS "legalEntityRef",status FROM afx_organizations WHERE id=$1 AND tenant_id=$2',
      [id,tenantId]
    );
    return rows[0] ?? null;
  }
  async createOrganizationMembership(m) {
    await this.pool.query(
      'INSERT INTO afx_organization_memberships(id,user_id,tenant_id,organization_id,roles,status) VALUES($1,$2,$3,$4,$5,$6)',
      [m.id,m.userId,m.tenantId,m.organizationId,JSON.stringify(m.roles),m.status]
    );
  }
  async findOrganizationMembership(userId, tenantId, organizationId) {
    const { rows } = await this.pool.query(
      'SELECT id,user_id AS "userId",tenant_id AS "tenantId",organization_id AS "organizationId",roles,status FROM afx_organization_memberships WHERE user_id=$1 AND tenant_id=$2 AND organization_id=$3',
      [userId,tenantId,organizationId]
    );
    return rows[0] ?? null;
  }
  async updateOrganizationStatus({ id, tenantId, status }) {
    if (!['active','disabled'].includes(status)) throw new Error('invalid_organization_status');
    const { rowCount } = await this.pool.query('UPDATE afx_organizations SET status=$1 WHERE id=$2 AND tenant_id=$3', [status,id,tenantId]);
    if (rowCount !== 1) throw new Error('organization_not_found');
  }
  async updateOrganizationMembershipStatus({ membershipId, tenantId, status }) {
    if (!['active','disabled'].includes(status)) throw new Error('invalid_organization_membership_status');
    const { rowCount } = await this.pool.query('UPDATE afx_organization_memberships SET status=$1 WHERE id=$2 AND tenant_id=$3', [status,membershipId,tenantId]);
    if (rowCount !== 1) throw new Error('organization_membership_not_found');
  }

  async grantOrganizationBranch({ membershipId, tenantId, branchId }) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const m = await client.query('SELECT organization_id AS "organizationId" FROM afx_organization_memberships WHERE id=$1 AND tenant_id=$2 AND status=$3 FOR UPDATE', [membershipId,tenantId,'active']);
      const b = await client.query('SELECT parent_organization_id AS "parentOrganizationId",kind,status FROM afx_organizations WHERE id=$1 AND tenant_id=$2 FOR UPDATE', [branchId,tenantId]);
      if (!m.rows[0] || !b.rows[0] || b.rows[0].kind !== 'branch' || b.rows[0].status !== 'active' || b.rows[0].parentOrganizationId !== m.rows[0].organizationId) throw new Error('invalid_organization_branch_scope');
      await client.query('INSERT INTO afx_organization_membership_branches(membership_id,tenant_id,branch_id) VALUES($1,$2,$3) ON CONFLICT DO NOTHING', [membershipId,tenantId,branchId]);
      await client.query('COMMIT');
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
  async listOrganizationBranchIds(membershipId, tenantId) {
    const { rows } = await this.pool.query(
      "SELECT b.branch_id AS id FROM afx_organization_membership_branches b JOIN afx_organizations o ON o.id=b.branch_id AND o.tenant_id=b.tenant_id WHERE b.membership_id=$1 AND b.tenant_id=$2 AND o.status='active' ORDER BY b.branch_id",
      [membershipId,tenantId]
    );
    return rows.map(row => row.id);
  }

  async grantRolePermission(role, permission) {
    await this.pool.query('INSERT INTO afx_role_permissions(role,permission) VALUES($1,$2) ON CONFLICT DO NOTHING', [role,permission]);
  }
  async hasRolePermission(role, permission) {
    const { rowCount } = await this.pool.query('SELECT 1 FROM afx_role_permissions WHERE role=$1 AND permission=$2', [role,permission]);
    return rowCount === 1;
  }
  async createSession(s) {
    await this.pool.query('INSERT INTO afx_sessions(id,user_id,tenant_id,family_id,access_digest,access_expires_at,revoked,organization_id,organization_membership_id) VALUES($1,$2,$3,$4,$5,to_timestamp($6/1000.0),$7,$8,$9)', [s.id,s.userId,s.tenantId,s.familyId,s.accessDigest,s.accessExpiresAt,s.revoked,s.organizationId ?? null,s.organizationMembershipId ?? null]);
  }
  async findSessionByAccessDigest(digest) {
    const { rows } = await this.pool.query('SELECT id,user_id AS "userId",tenant_id AS "tenantId",family_id AS "familyId",access_digest AS "accessDigest",EXTRACT(EPOCH FROM access_expires_at)*1000 AS "accessExpiresAt",revoked,organization_id AS "organizationId",organization_membership_id AS "organizationMembershipId" FROM afx_sessions WHERE access_digest=$1', [digest]);
    return rows[0] ? {...rows[0], accessExpiresAt:Number(rows[0].accessExpiresAt)} : null;
  }
  async createRefreshFamily(f) {
    await this.pool.query('INSERT INTO afx_refresh_families(id,user_id,tenant_id,current_digest,expires_at,revoked) VALUES($1,$2,$3,$4,to_timestamp($5/1000.0),$6)', [f.id,f.userId,f.tenantId,f.currentDigest,f.expiresAt,f.revoked]);
  }
  async getRefreshToken(digest) {
    const { rows } = await this.pool.query('SELECT digest,family_id AS "familyId",used FROM afx_refresh_tokens WHERE digest=$1', [digest]);
    return rows[0] ?? null;
  }
  async createRefreshToken(r) {
    await this.pool.query('INSERT INTO afx_refresh_tokens(digest,family_id,used) VALUES($1,$2,$3)', [r.digest,r.familyId,r.used]);
  }
  async rotateRefreshToken({digest,newDigest,newAccessDigest,now,accessExpiresAt}) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query('SELECT family_id AS "familyId",used FROM afx_refresh_tokens WHERE digest=$1 FOR UPDATE', [digest]);
      if (!rows[0]) throw new Error('invalid_refresh_token');
      const { rows: families } = await client.query('SELECT id,current_digest AS "currentDigest",revoked,expires_at AS "expiresAt" FROM afx_refresh_families WHERE id=$1 FOR UPDATE', [rows[0].familyId]);
      const family = families[0];
      if (!family || new Date(family.expiresAt).getTime() <= now) throw new Error('invalid_refresh_token');
      if (family.revoked || rows[0].used || family.currentDigest !== digest) throw new Error('refresh_reuse_detected');

      const { rowCount: activeSessions } = await client.query('SELECT 1 FROM afx_sessions WHERE family_id=$1 AND revoked=false FOR UPDATE', [family.id]);
      if (activeSessions !== 1) throw new Error('unauthorized');

      await client.query('UPDATE afx_refresh_tokens SET used=true WHERE digest=$1', [digest]);
      await client.query('INSERT INTO afx_refresh_tokens(digest,family_id,used) VALUES($1,$2,false)', [newDigest,family.id]);
      await client.query('UPDATE afx_refresh_families SET current_digest=$1,version=version+1 WHERE id=$2', [newDigest,family.id]);
      await client.query('UPDATE afx_sessions SET access_digest=$1,access_expires_at=to_timestamp($2/1000.0) WHERE family_id=$3 AND revoked=false', [newAccessDigest,accessExpiresAt,family.id]);
      await client.query('COMMIT');
      return family;
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
  async revokeRefreshFamily(familyId) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      await client.query('UPDATE afx_refresh_families SET revoked=true WHERE id=$1', [familyId]);
      await client.query('UPDATE afx_sessions SET revoked=true WHERE family_id=$1', [familyId]);
      await client.query('COMMIT');
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
  async revokeSession(sessionId) {
    const client = await this.pool.connect();
    try {
      await client.query('BEGIN');
      const { rows } = await client.query('SELECT family_id AS "familyId" FROM afx_sessions WHERE id=$1 FOR UPDATE', [sessionId]);
      if (!rows[0]) { await client.query('COMMIT'); return; }
      await client.query('UPDATE afx_sessions SET revoked=true WHERE id=$1', [sessionId]);
      await client.query('UPDATE afx_refresh_families SET revoked=true WHERE id=$1', [rows[0].familyId]);
      await client.query('COMMIT');
    } catch (error) { await client.query('ROLLBACK'); throw error; } finally { client.release(); }
  }
}
