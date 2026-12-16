import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { postJournalEntry } from '../src/posting-service.mjs';
const databaseUrl=process.env.DATABASE_URL;
test('double-entry posting is balanced, atomic and immutable in PostgreSQL', {skip:!databaseUrl}, async()=>{
 const {default:pg}=await import('../../core/AFX-CORE/node_modules/pg/lib/index.js');
 const pool=new pg.Pool({connectionString:databaseUrl});
 const company=randomUUID(),period=randomUUID(),cash=randomUUID(),income=randomUUID(),entry=randomUUID();
 const suffix=randomUUID().slice(0,8);
 try {
  const fs=await import('node:fs/promises');
  await pool.query(await fs.readFile(new URL('../db/schema.sql',import.meta.url),'utf8'));
  await pool.query('INSERT INTO accounting_company(id,legal_name,functional_currency) VALUES($1,$2,$3)',[company,'Test '+suffix,'USD']);
  await pool.query("INSERT INTO accounting_period(id,company_id,period_code,starts_on,ends_on) VALUES($1,$2,$3,'2026-01-01','2026-12-31')",[period,company,'FY-'+suffix]);
  await pool.query("INSERT INTO account(id,company_id,account_code,name,account_type,normal_balance) VALUES($1,$3,'1000','Cash','asset','debit'),($2,$3,'4000','Revenue','revenue','credit')",[cash,income,company]);
  await pool.query("INSERT INTO journal_entry(id,company_id,accounting_period_id,entry_number,entry_date,description,created_by) VALUES($1,$2,$3,$4,'2026-06-01','Customer receipt','test')",[entry,company,period,'JE-'+suffix]);
  await pool.query("INSERT INTO journal_line(id,company_id,journal_entry_id,line_number,account_id,transaction_currency,transaction_debit,functional_debit,exchange_rate) VALUES($1,$2,$3,1,$4,'USD',125,125,1)",[randomUUID(),company,entry,cash]);
  await pool.query("INSERT INTO journal_line(id,company_id,journal_entry_id,line_number,account_id,transaction_currency,transaction_credit,functional_credit,exchange_rate) VALUES($1,$2,$3,2,$4,'USD',125,125,1)",[randomUUID(),company,entry,income]);
  const result=await postJournalEntry(pool,{companyId:company,entryId:entry,actorId:'test-actor'});
  assert.equal(result.status,'posted'); assert.equal(result.lineCount,2);
  const postings=await pool.query('SELECT count(*)::int AS n FROM ledger_posting WHERE company_id=$1 AND journal_entry_id=$2',[company,entry]);
  assert.equal(postings.rows[0].n,2);
  await assert.rejects(pool.query("UPDATE journal_entry SET description='tampered' WHERE id=$1",[entry]),/immutable/);
  await assert.rejects(pool.query('DELETE FROM ledger_posting WHERE journal_entry_id=$1',[entry]),/immutable/);
  await assert.rejects(pool.query('DELETE FROM journal_line WHERE journal_entry_id=$1',[entry]),/only be changed while the entry is draft/);
  await assert.rejects(postJournalEntry(pool,{companyId:company,entryId:entry,actorId:'test-actor'}),/Only draft/);
 } finally {
  await pool.query('DELETE FROM ledger_posting WHERE company_id=$1',[company]).catch(()=>{});
  await pool.query('DELETE FROM journal_line WHERE company_id=$1',[company]).catch(()=>{});
  await pool.query('DELETE FROM journal_entry WHERE company_id=$1',[company]).catch(()=>{});
  await pool.query('DELETE FROM account WHERE company_id=$1',[company]).catch(()=>{});
  await pool.query('DELETE FROM accounting_period WHERE company_id=$1',[company]).catch(()=>{});
  await pool.query('DELETE FROM accounting_company WHERE id=$1',[company]).catch(()=>{});
  await pool.end();
 }
});