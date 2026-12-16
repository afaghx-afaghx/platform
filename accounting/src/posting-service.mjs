function toMicros(value) {
 const raw=String(value);
 if(!/^\\d+(?:\\.\\d{1,6})?$/.test(raw)) throw new Error('Invalid monetary amount or unsupported precision');
 const [whole,fraction='']=raw.split('.');
 return BigInt(whole)*1000000n+BigInt((fraction+'000000').slice(0,6));
}
export async function postJournalEntry(pool,{companyId,entryId,actorId}) {
 if(!companyId||!entryId||!actorId) throw new Error('companyId, entryId and actorId are required');
 const client=await pool.connect();
 try {
  await client.query('BEGIN');
  const found=await client.query(
   'SELECT e.id,e.company_id,e.accounting_period_id,e.entry_date,e.status,p.status AS period_status,p.starts_on,p.ends_on FROM journal_entry e JOIN accounting_period p ON p.company_id=e.company_id AND p.id=e.accounting_period_id WHERE e.company_id=$1 AND e.id=$2 FOR UPDATE OF e,p',
   [companyId,entryId]);
  const entry=found.rows[0];
  if(!entry) throw new Error('Journal entry not found for this company');
  if(entry.status!=='draft') throw new Error('Only draft journal entries can be posted');
  if(entry.period_status!=='open') throw new Error('Accounting period is not open');
  if(entry.entry_date<entry.starts_on||entry.entry_date>entry.ends_on) throw new Error('Journal date is outside the accounting period');
  const result=await client.query(
   'SELECT l.*,a.is_active,a.is_postable FROM journal_line l JOIN account a ON a.company_id=l.company_id AND a.id=l.account_id WHERE l.company_id=$1 AND l.journal_entry_id=$2 ORDER BY l.line_number FOR UPDATE OF l',
   [companyId,entryId]);
  const lines=result.rows;
  if(lines.length<2) throw new Error('A journal entry requires at least two lines');
  if(lines.some(x=>!x.is_active||!x.is_postable)) throw new Error('All journal accounts must be active and postable');
  const debit=lines.reduce((s,x)=>s+toMicros(x.functional_debit),0n);
  const credit=lines.reduce((s,x)=>s+toMicros(x.functional_credit),0n);
  if(debit<=0n||debit!==credit) throw new Error('Journal entry is not balanced in functional currency');
  const postedAt=new Date().toISOString();
  await client.query("UPDATE journal_entry SET status='posted',posted_by=$3,posted_at=$4 WHERE company_id=$1 AND id=$2",[companyId,entryId,actorId,postedAt]);
  for(const line of lines) {
   await client.query(
    'INSERT INTO ledger_posting(id,company_id,journal_entry_id,journal_line_id,accounting_period_id,account_id,entry_date,functional_debit,functional_credit,transaction_currency,transaction_debit,transaction_credit,posted_at) VALUES(gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12)',
    [companyId,entryId,line.id,entry.accounting_period_id,line.account_id,entry.entry_date,line.functional_debit,line.functional_credit,line.transaction_currency,line.transaction_debit,line.transaction_credit,postedAt]);
  }
  await client.query('COMMIT');
  return {companyId,entryId,status:'posted',lineCount:lines.length,functionalDebit:(Number(debit)/1e6).toFixed(6),functionalCredit:(Number(credit)/1e6).toFixed(6),postedAt};
 } catch(error) { await client.query('ROLLBACK'); throw error; }
 finally { client.release(); }
}