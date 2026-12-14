import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firestoreWallets, parseServiceAccount } from './firestore-wallet.js';

function simulatedDatabase() {
  const values = new Map();
  function snapshot(path) {
    return { exists: values.has(path), get: key => values.get(path)?.[key] };
  }
  return {
    collection: name => ({
      doc: id => ({ path: name + '/' + id, get: async () => snapshot(name + '/' + id) }),
    }),
    async runTransaction(work) {
      const pending = new Map();
      const result = await work({
        get: ref => snapshot(ref.path),
        update: (ref,data) => pending.set(ref.path,{...values.get(ref.path),...data}),
        set: (ref, data) => pending.set(ref.path, { ...values.get(ref.path), coins: (values.get(ref.path)?.coins ?? 0) + data.coins }),
        create: (ref, data) => pending.set(ref.path, data),
      });
      for (const [path, data] of pending) values.set(path, data);
      return result;
    },
  };
}

test('Firestore conserva els saldos per UID i ignora partides ja pagades', async () => {
  const db = simulatedDatabase();
  const accounts = firestoreWallets(db, 'test', value => value);
  const a = 'firebase:test:one', b = 'firebase:test:two';
  const payouts = [{ account: a, coins: 20 }, { account: b, coins: 15 }];
  assert.equal(await accounts.balance(a), 0);
  await accounts.award('first', payouts);
  const reopened = firestoreWallets(db, 'test', value => value);
  await reopened.award('first', payouts);
  await reopened.award('next', [{ account: b, coins: 10 }]);
  assert.equal(await reopened.balance(a), 20);
  assert.equal(await reopened.balance(b), 25);
  await assert.rejects(() => reopened.award('bad', [
    { account: a, coins: 5 }, { account: b, coins: -10 },
  ]));
  assert.equal(await reopened.balance(a), 20);
});

test('la primera consulta crea un moneder a zero i les següents conserven els premis', async () => {
  const db = simulatedDatabase();
  const accounts = firestoreWallets(db, 'test', value => value);
  const account = 'firebase:test:player';
  const ref = db.collection('wallets').doc('player');
  assert.equal((await ref.get()).exists, false);
  assert.equal(await accounts.balance(account), 0);
  assert.equal((await ref.get()).get('coins'), 0);
  await accounts.award('win', [{ account, coins: 20 }]);
  assert.equal(await accounts.balance(account), 20);
  assert.equal((await ref.get()).get('coins'), 20);
});

test('la credencial admet JSON normal, entre cometes i amb salts de línia a la clau', () => {
  const account = { project_id:'test', client_email:'demo@example.org', private_key:'a\nb\n' };
  const json = JSON.stringify(account);
  for (const raw of [json, JSON.stringify(json), json.replaceAll('\\n', '\n'), "'" + json + "'"]) {
    assert.equal(parseServiceAccount('test', raw).private_key, account.private_key);
  }
  assert.throws(() => parseServiceAccount('other', json), /PROJECT_MISMATCH/);
  assert.throws(() => parseServiceAccount('test', '{}'), /INCOMPLETE_SERVICE_ACCOUNT/);
  assert.throws(() => parseServiceAccount('test', 'invalid'), /INVALID_SERVICE_JSON/);
});

test('Firestore conserva els cosmètics amb els premis nous i només cobra una vegada', async () => {
  const db = simulatedDatabase();
  const wallets = firestoreWallets(db,'test',v => v);
  const a = 'firebase:test:a';
  assert.deepEqual(await wallets.buy(a,'frog',25),{ balance:0, owned:[] });
  await wallets.award('one',[{account:a,coins:20}]);
  await wallets.award('two',[{account:a,coins:20}]);
  await wallets.buy(a,'mint',10);
  await wallets.buy(a,'mint',10);
  await wallets.award('three',[{account:a,coins:5}]);
  assert.deepEqual(await wallets.buy(a,'frog',25),{balance:10,owned:['mint','frog']});
  assert.deepEqual(await firestoreWallets(db,'test',v=>v).profile(a),{balance:10,owned:['mint','frog']});
  assert.deepEqual(await wallets.profile('firebase:test:b'),{balance:0,owned:[]});
});
