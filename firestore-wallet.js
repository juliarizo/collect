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

  async function balance(account) {
    const snapshot = await wallet(account).get();
    return snapshot.exists ? snapshot.get('coins') : 0;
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

  return { award, balance };
}

export async function connectFirestore(projectId, credentials) {
  const [{ cert, initializeApp }, { getFirestore, FieldValue }] = await Promise.all([
    import('firebase-admin/app'), import('firebase-admin/firestore'),
  ]);
  let serviceAccount;
  try {
    serviceAccount = JSON.parse(credentials);
  } catch {
    throw new Error('FIREBASE_SERVICE_ACCOUNT_JSON ha de contenir el JSON del compte de servei.');
  }
  if (serviceAccount?.project_id !== projectId || !serviceAccount?.private_key || !serviceAccount?.client_email) {
    throw new Error('Comprova el compte de servei de Firebase i el projecte configurat.');
  }
  const app = initializeApp({ projectId, credential: cert(serviceAccount) });
  const db = getFirestore(app);
  const wallets = firestoreWallets(db, projectId, value => FieldValue.increment(value));
  // Comprovem l’accés abans de començar a acceptar partides.
  await db.collection('matchRewards').doc('health').get();
  return wallets;
}
