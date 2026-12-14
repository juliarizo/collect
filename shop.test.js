import { test } from 'node:test';
import assert from 'node:assert/strict';
import { SHOP, ownedAvatar, normalizeAvatar, CHARACTERS } from './farm.js';
import { messages } from './i18n.js';
import { characterModel } from './models.js';

test('la botiga només desbloqueja compres pròpies i manté el vestuari gratuït', () => {
  const avatar = {aura:'stars',outfit:'banana',accessory:'angel'};
  assert.deepEqual(ownedAvatar(avatar,[]),normalizeAvatar());
  assert.deepEqual(ownedAvatar(avatar,['stars','banana']),normalizeAvatar({...avatar,accessory:'none'}));
  for (const outfit of ['farmer','flowers','overalls','smile']) {
    for (const accessory of ['none','straw','cap','helmet','glasses']) {
      const free = {outfit,accessory};
      assert.deepEqual(ownedAvatar(free,[]),normalizeAvatar(free));
    }
  }
});

test('els cosmètics tenen preu, traduccions i geometria vàlida per a tots els models', () => {
  for (const [id,{group,price}] of Object.entries(SHOP)) {
    assert.ok(Number.isInteger(price) && price>0);
    for (const table of Object.values(messages)) assert.ok(table[group+'.'+id]);
    for (const animal of Object.keys(CHARACTERS)) {
      const avatar = ownedAvatar({animal,[group]:id},[id]);
      assert.equal(avatar[group],id);
      const faces = [];
      characterModel(faces,1,1,'#ff7788',1700,true,0.5,avatar);
      assert.ok(faces.every(f=>f.color && f.points.flat().every(Number.isFinite)));
    }
  }
});
