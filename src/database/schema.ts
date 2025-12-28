export const CREATE_TABLES_SQL = `
  CREATE TABLE IF NOT EXISTS transactions (
    id TEXT PRIMARY KEY,
    amount REAL NOT NULL,
    merchant TEXT,
    transaction_type TEXT NOT NULL,
    category TEXT NOT NULL,
    date INTEGER NOT NULL,
    raw_message TEXT NOT NULL,
    source TEXT NOT NULL,
    transaction_id TEXT,
    balance REAL,
    is_synced INTEGER DEFAULT 0,
    created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000),
    updated_at INTEGER DEFAULT (strftime('%s', 'now') * 1000)
  );

  CREATE INDEX IF NOT EXISTS idx_transactions_date ON transactions(date);
  CREATE INDEX IF NOT EXISTS idx_transactions_category ON transactions(category);
  CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(transaction_type);
  CREATE INDEX IF NOT EXISTS idx_transactions_merchant ON transactions(merchant);

  CREATE TABLE IF NOT EXISTS categories (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    icon TEXT,
    color TEXT,
    budget_limit REAL DEFAULT 0,
    created_at INTEGER DEFAULT (strftime('%s', 'now') * 1000)
  );

  CREATE TABLE IF NOT EXISTS sms_processing_log (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    sms_id TEXT NOT NULL UNIQUE,
    processed_at INTEGER NOT NULL,
    success INTEGER NOT NULL,
    error_message TEXT
  );

  CREATE INDEX IF NOT EXISTS idx_sms_log_id ON sms_processing_log(sms_id);
`;