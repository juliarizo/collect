import { createHash } from 'node:crypto';

// El servidor és l’únic que pot assignar premis. Les claus de convidat no es desen en clar.
export function firestoreWallets(db, projectId, increment) {
  function wallet(account) {
    const prefix = 'firebase:' + projectId + ':';
    if (account.startsWith(prefix)) {
      return db.collection('wallets').doc(encodeURIComponent(account.slice(prefix.length)));
    }
    if (!account.startsWith('guest:')) throw new Error('Compte d’un altre projecte');
    const key = createHash('sha256').update(account).digest('hex');
    return db.collection('guestWallets').doc(key);
  }

  async function profile(account) {
    const ref = wallet(account);
    // Els convidats només necessiten un document si arriben a guanyar monedes.
    if (account.startsWith('guest:')) {
      const guest = await ref.get();
      return readProfile(guest);
    }
    // Si entra un premi simultani, Firestore repeteix la lectura abans de crear el moneder.
    return db.runTransaction(async transaction => {
      const snapshot = await transaction.get(ref);
      if (!snapshot.exists) transaction.create(ref, { coins: 0 });
      return readProfile(snapshot);
    });
  }

  async function award(matchId, payouts) {
    const receipt = db.collection('matchRewards').doc(matchId);
    await db.runTransaction(async transaction => {
      if ((await transaction.get(receipt)).exists) return;
      for (const { account, coins } of payouts) {
        if (![5, 10, 15, 20].includes(coins)) throw new Error('Premi incorrecte');
        transaction.set(wallet(account), { coins: increment(coins) }, { merge: true });
      }
      transaction.create(receipt, { paid: true });
    });
  }

  function readProfile(snapshot) {
    return { balance:snapshot.get('coins') ?? 0, owned:snapshot.get('owned') ?? [] };
  }

  async function buy(account, id, price) {
    const ref = wallet(account);
    return db.runTransaction(async tx => {
      const current = readProfile(await tx.get(ref));
      if (current.owned.includes(id) || current.balance < price) return current;
      const owned = [...current.owned, id];
      const balance = current.balance - price;
      tx.update(ref, { coins:balance, owned });
      return { balance, owned };
    });
  }

  return { award, profile, buy, balance:async account => (await profile(account)).balance };
}

// Alguns panells converteixen les seqüències \n de la clau PEM en salts de línia.
export function parseServiceAccount(projectId, credentials) {
  let value = credentials.trim();
  if (value.startsWith("'") && value.endsWith("'")) value = value.slice(1, -1);
  let account;
  try {
    if (value.startsWith('"')) value = JSON.parse(value);
    const normalized = value.replace(/"private_key"\s*:\s*"([^"]*)"/g, (_, key) =>
      '"private_key":"' + key.replace(/\r?\n/g, '\\n') + '"');
    account = JSON.parse(normalized);
  } catch {
    throw new Error('INVALID_SERVICE_JSON');
  }
  if (!account?.project_id || !account?.client_email || typeof account.private_key !== 'string') {
    throw new Error('INCOMPLETE_SERVICE_ACCOUNT');
  }
  if (account.project_id !== projectId) throw new Error('PROJECT_MISMATCH');
  account.private_key = account.private_key.replace(/\\n/g, '\n');
  return account;
}

export async function connectFirestore(projectId, credentials) {
  const account = parseServiceAccount(projectId, credentials);
  const [{ cert, initializeApp, getApps }, { getFirestore, FieldValue }] = await Promise.all([
    import('firebase-admin/app'), import('firebase-admin/firestore'),
  ]);
  const app = getApps().find(item => item.name === '[DEFAULT]') ??
    initializeApp({ projectId, credential: cert(account) });
  const db = getFirestore(app);
  const wallets = firestoreWallets(db, projectId, value => FieldValue.increment(value));
  // Comprovem l’accés abans de començar a acceptar partides.
  await db.collection('matchRewards').doc('health').get();
  return wallets;
}
