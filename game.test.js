import assert from 'node:assert/strict';
import { test } from 'node:test';
import { addPlayer, collectCrop, createRoom, removePlayer, ROUND_PAUSE, snapshot, startGame, tick } from './game.js';
import { canWalk } from './farm.js';

test('només l’amfitrió pot començar i la sala admet de dos a quatre jugadors', () => {
  const room = createRoom('PROVA', 42);
  const host = addPlayer(room, 'Joana');
  assert.equal(startGame(room, host), false);
  const guest = addPlayer(room, 'Pau');
  addPlayer(room, 'Roc');
  addPlayer(room, 'Ivet');
  assert.equal(addPlayer(room, 'Cinquena persona'), null);
  assert.equal(startGame(room, guest), false);
  assert.equal(startGame(room, host), true);
  assert.equal(snapshot(room).players.length, 4);
  assert.equal('token' in snapshot(room).players[0], false);
});

test('la ronda puntua una sola vegada i la partida acaba quan algú arriba a 50 punts', () => {
  const room = createRoom('PROVA', 12);
  const host = addPlayer(room, 'Joana');
  const guest = addPlayer(room, 'Pau');
  startGame(room, host);
  let now = 10000;

  for (let round = 1; round <= 10; round++) {
    assert.equal(room.round, round);
    assert.equal(room.phase, 'playing');
    assert.equal(host.collected.length, 0);
    assert.equal(room.items.length, 12);
    assert.ok(room.items.every(item => canWalk(room.farm, item.x, item.z)));
    collectCrop(room, host, now);
    assert.equal(host.collected.length, 0);

    for (const type of room.targets) {
      const { x, z } = room.items.find(item => item.type === type);
      Object.assign(host, { x, z });
      collectCrop(room, host, now);
      collectCrop(room, host, now);
    }
    assert.equal(host.score, round * 5);
    assert.equal(guest.score, 0);
    assert.equal(room.winner, host.name);
    assert.equal(room.phase, round === 10 ? 'finished' : 'between');
    now += ROUND_PAUSE;
    tick(room, 0.05, now);
  }

  assert.equal(room.round, 10);
  assert.equal(startGame(room, host), true);
  assert.equal(host.score, 0);
  assert.equal(room.round, 1);
});

test('si marxa l’amfitrió, la sala conserva un amfitrió i espera un altre jugador', () => {
  const room = createRoom('PROVA', 11);
  const host = addPlayer(room, 'Joana');
  const guest = addPlayer(room, 'Pau');
  startGame(room, host);
  removePlayer(room, host);
  assert.equal(room.host, guest.id);
  assert.equal(room.phase, 'lobby');
  assert.equal(room.items.length, 0);
});

test('el mode de prova comença amb un jugador i permet tornar a jugar', () => {
  const room = createRoom('PROVA', 39, true);
  const player = addPlayer(room, 'Granger');
  assert.equal(addPlayer(room, 'Convidat'), null);
  assert.equal(startGame(room, player), true);
  assert.equal(snapshot(room).solo, true);
  assert.equal(room.phase, 'playing');
  assert.equal(room.players.length, 1);

  player.score = 45;
  for (const type of room.targets) {
    const item = room.items.find(item => item.type === type);
    player.x = item.x;
    player.z = item.z;
    collectCrop(room, player);
  }
  assert.equal(player.score, 50);
  assert.equal(room.phase, 'finished');
  assert.equal(startGame(room, player), true);
  assert.equal(player.score, 0);
  assert.equal(room.round, 1);
});
