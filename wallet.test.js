import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { openWallets } from './wallet.js';

test('els saldos són persistents, independents i cada partida només es paga una vegada', () => {
  const directory = mkdtempSync(join(tmpdir(), 'collect-wallet-'));
  let wallets;
  try {
    wallets = openWallets(directory);
    const prizes = [{ account: 'a', coins: 20 }, { account: 'b', coins: 15 }];
    assert.equal(wallets.balance('a'), 0);
    wallets.award('match1', prizes);
    wallets.award('match1', prizes);
    wallets.award('match2', [{ account: 'a', coins: 10 }]);
    assert.throws(() => wallets.award('failed', [{ account: 'b', coins: 5 }, { account: 'c', coins: -5 }]));
    wallets.close();
    wallets = null;
    wallets = openWallets(directory);
    assert.equal(wallets.balance('a'), 30);
    assert.equal(wallets.balance('b'), 15);
    assert.equal(wallets.balance('c'), 0);
  } finally {
    wallets?.close();
    rmSync(directory, { recursive: true, force: true });
  }
});

test('les compres de SQLite són persistents i no permeten gastar més del saldo', () => {
  const directory = mkdtempSync(join(tmpdir(), 'collect-store-'));
  let wallets = openWallets(directory);
  try {
    wallets.award('test',[{account:'a',coins:20}]);
    wallets.buy('a','heart',20);
    wallets.close();
    wallets = openWallets(directory);
    wallets.award('next',[{account:'a',coins:20}]);
    assert.deepEqual(wallets.buy('a','heart',20),{balance:20,owned:['heart']});
    assert.deepEqual(wallets.buy('a','banana',40),{balance:20,owned:['heart']});
    assert.deepEqual(wallets.profile('b'),{balance:0,owned:[]});
  } finally {
    wallets.close();
    rmSync(directory,{recursive:true,force:true});
  }
});
