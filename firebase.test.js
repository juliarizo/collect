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
  assert.equal(Object.keys(webConfig({ FIREBASE_PROJECT_ID: 'other' })).length, 0);
});

test('el servidor inicia Collect amb la configuració web predeterminada', () => {
  const defaults = webConfig({});
  assert.equal(defaults.projectId, 'collect-18bac');
  assert.equal(defaults.authDomain, 'collect-18bac.firebaseapp.com');
  assert.equal(defaults.appId, '1:628778267318:web:e3cb244335f2662737ac17');
  assert.ok(defaults.apiKey.startsWith('AIza'));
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
  assert.equal(identity.uid, '123');
  assert.equal(Object.keys(identity).length, 2);
});

test('una sessió caducada o una fallada de connexió no permeten suplantar el perfil', async () => {
  const expired = await playerIdentity(config, 'token', 'Júlia', async () => ({ ok: false, status: 400 }));
  assert.equal(expired.status, 401);
  const offline = await playerIdentity(config, 'token', 'Júlia', async () => { throw new Error(); });
  assert.equal(offline.status, 503);
});
