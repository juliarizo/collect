import { test } from 'node:test';
import assert from 'node:assert/strict';
import { gameSounds, minuet } from './audio.js';

test('la música té un minut de so sense saturació i un final continu', () => {
  const score = minuet(22050);
  let frame = score.next();
  while (!frame.done) frame = score.next();
  const pcm = frame.value;
  assert.ok(Math.abs(pcm.length/22050 - 60) < 0.01);
  let peak = 0;
  for (const sample of pcm) peak = Math.max(peak,Math.abs(sample));
  assert.ok(peak > 0.05 && peak < 1);
  assert.ok(Math.abs(pcm.at(-1)-pcm[0]) < 0.05);
});

test('els efectes segueixen el jugador local i els lliuraments confirmats', () => {
  const state = (player={},phase='playing',round=1) => ({
    code:'AB123',phase,round,
    players:[{id:'me',x:0,z:0,collected:[],delivered:[],score:0,...player}],
  });
  const a = state(), b = state({x:1}), c = state({x:1,collected:['apple']});
  assert.deepEqual(gameSounds(null,a,'me'),[]);
  assert.deepEqual(gameSounds(a,a,'me'),[]);
  assert.deepEqual(gameSounds(a,b,'other'),[]);
  assert.deepEqual(gameSounds(a,b,'me'),['step']);
  assert.deepEqual(gameSounds(b,c,'me'),['pickup']);
  assert.deepEqual(gameSounds(a,c,'me'),['pickup']);
  assert.deepEqual(gameSounds(c,c,'me'),[]);
  assert.deepEqual(gameSounds(b,c,'other'),[]);
  assert.deepEqual(gameSounds(c,state({x:1,delivered:['apple']}),'me'),['delivery']);
  assert.deepEqual(gameSounds(c,state({delivered:['apple'],score:5},'finished'),'me'),['delivery','reward']);
  assert.deepEqual(gameSounds(c,state({},'playing',2),'me'),[]);
  assert.deepEqual(gameSounds(state({},'lobby'),state({z:1},'lobby'),'me'),['step']);
});
