import { DatabaseSync } from 'node:sqlite';
import { mkdirSync } from 'node:fs';
import { join } from 'node:path';

export function openWallets(directory) {
  mkdirSync(directory, { recursive: true });
  const db = new DatabaseSync(join(directory, 'collect.sqlite'));
  db.exec(`
    CREATE TABLE IF NOT EXISTS rewards (
      account TEXT NOT NULL,
      match_id TEXT NOT NULL,
      coins INTEGER NOT NULL CHECK (coins IN (5, 10, 15, 20)),
      PRIMARY KEY (account, match_id)
    )
  `);
  const total = db.prepare('SELECT COALESCE(SUM(coins), 0) AS balance FROM rewards WHERE account = ?');
  const insert = db.prepare(`
    INSERT INTO rewards (account, match_id, coins) VALUES (?, ?, ?)
    ON CONFLICT (account, match_id) DO NOTHING
  `);

  // Tots els premis es desen junts. Repetir el mateix pagament no duplica el saldo.
  function award(matchId, payouts) {
    db.exec('BEGIN IMMEDIATE');
    try {
      for (const { account, coins } of payouts) insert.run(account, matchId, coins);
      db.exec('COMMIT');
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  return {
    award,
    balance: account => total.get(account).balance,
    close: () => db.close(),
  };
}
