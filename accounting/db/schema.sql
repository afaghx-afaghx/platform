BEGIN;
CREATE TABLE IF NOT EXISTS accounting_company (
 id UUID PRIMARY KEY, legal_name TEXT NOT NULL CHECK(length(trim(legal_name))>0),
 functional_currency CHAR(3) NOT NULL CHECK(functional_currency ~ '^[A-Z]{3}$'),
 accounting_standard TEXT NOT NULL DEFAULT 'IFRS', created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS accounting_period (
 id UUID PRIMARY KEY, company_id UUID NOT NULL REFERENCES accounting_company(id),
 period_code TEXT NOT NULL, starts_on DATE NOT NULL, ends_on DATE NOT NULL,
 status TEXT NOT NULL DEFAULT 'open' CHECK(status IN ('open','closed','locked')),
 UNIQUE(company_id,id), UNIQUE(company_id,period_code), CHECK(starts_on<=ends_on)
);
CREATE TABLE IF NOT EXISTS account (
 id UUID PRIMARY KEY, company_id UUID NOT NULL REFERENCES accounting_company(id),
 parent_account_id UUID, account_code TEXT NOT NULL, name TEXT NOT NULL,
 account_type TEXT NOT NULL CHECK(account_type IN ('asset','liability','equity','revenue','expense')),
 normal_balance TEXT NOT NULL CHECK(normal_balance IN ('debit','credit')),
 is_postable BOOLEAN NOT NULL DEFAULT TRUE, is_active BOOLEAN NOT NULL DEFAULT TRUE,
 UNIQUE(company_id,id), UNIQUE(company_id,account_code),
 FOREIGN KEY(company_id,parent_account_id) REFERENCES account(company_id,id),
 CHECK(parent_account_id IS NULL OR parent_account_id<>id)
);
CREATE TABLE IF NOT EXISTS journal_entry (
 id UUID PRIMARY KEY, company_id UUID NOT NULL REFERENCES accounting_company(id),
 accounting_period_id UUID NOT NULL, entry_number TEXT NOT NULL, entry_date DATE NOT NULL,
 description TEXT NOT NULL, source_type TEXT NOT NULL DEFAULT 'manual', source_reference TEXT,
 status TEXT NOT NULL DEFAULT 'draft' CHECK(status IN ('draft','posted','reversed')),
 reversal_of_entry_id UUID, created_by TEXT NOT NULL, posted_by TEXT, posted_at TIMESTAMPTZ,
 created_at TIMESTAMPTZ NOT NULL DEFAULT now(), UNIQUE(company_id,id), UNIQUE(company_id,entry_number),
 FOREIGN KEY(company_id,accounting_period_id) REFERENCES accounting_period(company_id,id),
 FOREIGN KEY(company_id,reversal_of_entry_id) REFERENCES journal_entry(company_id,id),
 CHECK((status='draft' AND posted_at IS NULL AND posted_by IS NULL) OR
       (status IN ('posted','reversed') AND posted_at IS NOT NULL AND posted_by IS NOT NULL)),
 CHECK(reversal_of_entry_id IS NULL OR reversal_of_entry_id<>id)
);
CREATE TABLE IF NOT EXISTS journal_line (
 id UUID PRIMARY KEY, company_id UUID NOT NULL, journal_entry_id UUID NOT NULL,
 line_number INTEGER NOT NULL CHECK(line_number>0), account_id UUID NOT NULL, description TEXT,
 transaction_currency CHAR(3) NOT NULL CHECK(transaction_currency ~ '^[A-Z]{3}$'),
 transaction_debit NUMERIC(24,6) NOT NULL DEFAULT 0 CHECK(transaction_debit>=0),
 transaction_credit NUMERIC(24,6) NOT NULL DEFAULT 0 CHECK(transaction_credit>=0),
 functional_debit NUMERIC(24,6) NOT NULL DEFAULT 0 CHECK(functional_debit>=0),
 functional_credit NUMERIC(24,6) NOT NULL DEFAULT 0 CHECK(functional_credit>=0),
 exchange_rate NUMERIC(24,12) NOT NULL CHECK(exchange_rate>0), created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(journal_entry_id,line_number), UNIQUE(company_id,journal_entry_id,id),
 FOREIGN KEY(company_id,journal_entry_id) REFERENCES journal_entry(company_id,id),
 FOREIGN KEY(company_id,account_id) REFERENCES account(company_id,id),
 CHECK((transaction_debit>0 AND transaction_credit=0) OR (transaction_credit>0 AND transaction_debit=0)),
 CHECK((functional_debit>0 AND functional_credit=0) OR (functional_credit>0 AND functional_debit=0))
);
CREATE TABLE IF NOT EXISTS ledger_posting (
 id UUID PRIMARY KEY, company_id UUID NOT NULL, journal_entry_id UUID NOT NULL, journal_line_id UUID NOT NULL,
 accounting_period_id UUID NOT NULL, account_id UUID NOT NULL, entry_date DATE NOT NULL,
 functional_debit NUMERIC(24,6) NOT NULL CHECK(functional_debit>=0),
 functional_credit NUMERIC(24,6) NOT NULL CHECK(functional_credit>=0),
 transaction_currency CHAR(3) NOT NULL, transaction_debit NUMERIC(24,6) NOT NULL,
 transaction_credit NUMERIC(24,6) NOT NULL, posted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
 UNIQUE(journal_line_id),
 FOREIGN KEY(company_id,journal_entry_id) REFERENCES journal_entry(company_id,id),
 FOREIGN KEY(company_id,journal_entry_id,journal_line_id) REFERENCES journal_line(company_id,journal_entry_id,id),
 FOREIGN KEY(company_id,accounting_period_id) REFERENCES accounting_period(company_id,id),
 FOREIGN KEY(company_id,account_id) REFERENCES account(company_id,id),
 CHECK((functional_debit>0 AND functional_credit=0) OR (functional_credit>0 AND functional_debit=0)),
 CHECK((transaction_debit>0 AND transaction_credit=0) OR (transaction_credit>0 AND transaction_debit=0))
);
CREATE INDEX IF NOT EXISTS ix_je_company_date ON journal_entry(company_id,entry_date);
CREATE INDEX IF NOT EXISTS ix_je_company_period_status ON journal_entry(company_id,accounting_period_id,status);
CREATE INDEX IF NOT EXISTS ix_jl_company_account ON journal_line(company_id,account_id);
CREATE INDEX IF NOT EXISTS ix_lp_company_account_date ON ledger_posting(company_id,account_id,entry_date);
CREATE OR REPLACE FUNCTION accounting_guard_posted_entry() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
 IF OLD.status IN ('posted','reversed') THEN RAISE EXCEPTION 'Posted journal entries are immutable; create a reversal entry'; END IF;
 RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS trg_accounting_guard_posted_entry ON journal_entry;
CREATE TRIGGER trg_accounting_guard_posted_entry BEFORE UPDATE OR DELETE ON journal_entry
FOR EACH ROW EXECUTE FUNCTION accounting_guard_posted_entry();
CREATE OR REPLACE FUNCTION accounting_guard_journal_line() RETURNS trigger LANGUAGE plpgsql AS $$
DECLARE entry_status TEXT; v_company UUID; v_entry UUID;
BEGIN
 v_company:=COALESCE(OLD.company_id,NEW.company_id); v_entry:=COALESCE(OLD.journal_entry_id,NEW.journal_entry_id);
 SELECT status INTO entry_status FROM journal_entry WHERE company_id=v_company AND id=v_entry FOR UPDATE;
 IF entry_status IS DISTINCT FROM 'draft' THEN RAISE EXCEPTION 'Journal lines can only be changed while the entry is draft'; END IF;
 RETURN COALESCE(NEW,OLD);
END $$;
DROP TRIGGER IF EXISTS trg_accounting_guard_journal_line ON journal_line;
CREATE TRIGGER trg_accounting_guard_journal_line BEFORE INSERT OR UPDATE OR DELETE ON journal_line
FOR EACH ROW EXECUTE FUNCTION accounting_guard_journal_line();
CREATE OR REPLACE FUNCTION accounting_guard_ledger_immutable() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION 'Ledger postings are immutable; correct errors with a reversal'; END $$;
DROP TRIGGER IF EXISTS trg_accounting_guard_ledger_immutable ON ledger_posting;
CREATE TRIGGER trg_accounting_guard_ledger_immutable BEFORE UPDATE OR DELETE ON ledger_posting
FOR EACH ROW EXECUTE FUNCTION accounting_guard_ledger_immutable();
COMMIT;