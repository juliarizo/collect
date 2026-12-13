import { test } from 'node:test';
import assert from 'node:assert/strict';
import { webConfig, playerIdentity } from './firebase.js';

const config = webConfig({
  FIREBASE_API_KEY: 'test', FIREBASE_APP_ID: 'web', FIREBASE_PROJECT_ID: 'project',
  FIREBASE_PRIVATE_KEY: 'private',
});

test('només es publiquen les dades de configuració web', () => {
  assert.equal(config.authDomain, 'project.firebaseapp.com');
  assert.equal('FIREBASE_PRIVATE_KEY' in config, false);
  assert.equal(Object.keys(webConfig({})).length, 0);
});

test('els convidats poden jugar sense configurar Firebase', async () => {
  const guest = await playerIdentity({}, undefined, 'Ada');
  assert.equal(guest.name, 'Ada');
});

test('el nom del perfil preval i el servidor no retorna el correu ni el testimoni', async () => {
  const request = async () => ({
    ok: true,
    json: async () => ({ users: [{ localId: '123', displayName: 'Júlia', email: 'test@example.org' }] }),
  });
  const identity = await playerIdentity(config, 'token', 'Un altre nom', request);
  assert.equal(identity.name, 'Júlia');
  assert.equal(Object.keys(identity).length, 1);
});

test('una sessió caducada o una fallada de connexió no permeten suplantar el perfil', async () => {
  const expired = await playerIdentity(config, 'token', 'Júlia', async () => ({ ok: false, status: 400 }));
  assert.equal(expired.status, 401);
  const offline = await playerIdentity(config, 'token', 'Júlia', async () => { throw new Error(); });
  assert.equal(offline.status, 503);
});
