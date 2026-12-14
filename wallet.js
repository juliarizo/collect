import { DatabaseSync } from 'node:sqlite';
import { existsSync, mkdirSync } from 'node:fs';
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
  db.exec(`CREATE TABLE IF NOT EXISTS purchases (
    account TEXT NOT NULL, item TEXT NOT NULL, price INTEGER NOT NULL CHECK(price > 0),
    PRIMARY KEY (account, item)
  )`);
  const purchases = db.prepare('SELECT item, price FROM purchases WHERE account = ?');
  const purchase = db.prepare('INSERT INTO purchases (account, item, price) VALUES (?, ?, ?)');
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

  function profile(account) {
    const rows = purchases.all(account);
    return {
      balance: total.get(account).balance - rows.reduce((sum,row) => sum + row.price,0),
      owned: rows.map(row => row.item),
    };
  }

  function buy(account, id, price) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const current = profile(account);
      if (!current.owned.includes(id) && current.balance >= price) purchase.run(account,id,price);
      const result = profile(account);
      db.exec('COMMIT');
      return result;
    } catch (error) {
      db.exec('ROLLBACK');
      throw error;
    }
  }

  return {
    award, profile, buy,
    balance: account => profile(account).balance,
    close: () => db.close(),
  };
}

// Reutilitzem l’identificador original de cada partida perquè repetir la migració sigui segur.
export async function importPreviousRewards(directory, projectId, wallets) {
  const path = join(directory, 'collect.sqlite');
  if (!existsSync(path)) return;
  const db = new DatabaseSync(path, { readOnly: true });
  try {
    const rows = db.prepare('SELECT account, match_id, coins FROM rewards ORDER BY match_id').all();
    const matches = new Map();
    for (const { account, match_id, coins } of rows) {
      if (!account.startsWith('firebase:' + projectId + ':') && !account.startsWith('guest:')) continue;
      if (!matches.has(match_id)) matches.set(match_id, []);
      matches.get(match_id).push({ account, coins });
    }
    for (const [id, payouts] of matches) await wallets.award(id, payouts);
    if (db.prepare("SELECT name FROM sqlite_master WHERE type='table' AND name='purchases'").get()) {
      for (const row of db.prepare('SELECT * FROM purchases').all()) {
        if (row.account.startsWith('firebase:' + projectId + ':') || row.account.startsWith('guest:')) {
          await wallets.buy(row.account,row.item,row.price);
        }
      }
    }
  } finally {
    db.close();
  }
}
