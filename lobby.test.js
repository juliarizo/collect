import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addPlayer, beginVote, createRoom, snapshot, tick } from './game.js';
import { canWalk, makeLobby } from './farm.js';
import { warehouse } from './warehouse.js';

test('el lobby és un magatzem petit amb obstacle i sense límit de temps', () => {
  const room = createRoom('LOBBY', 7);
  const host = addPlayer(room, 'Ada');
  assert.equal(room.phase, 'lobby');
  assert.equal(room.map, null);
  assert.equal(room.layout.limit, 8);
  assert.equal(canWalk(room.layout, -6.5, -5), false);
  assert.equal(canWalk(room.layout, 0, 0), true);
  assert.equal(canWalk(room.layout, 9, 0), false);
  const world = warehouse(makeLobby());
  assert.ok(world.ground.length > 0 && world.scenery.length >= 5);
  assert.ok([...world.ground, ...world.scenery.flatMap(prop => prop.faces)].every(face =>
    face.points.flat().every(Number.isFinite)));
});

test('al lobby es pot caminar i compartir posicions sense començar la partida', () => {
  const room = createRoom('LOBBY', 7);
  const host = addPlayer(room, 'Ada');
  const guest = addPlayer(room, 'Pau');
  host.dx = 1;
  host.lastInput = 1000;
  tick(room, 0.2, 1000);
  guest.dx = -1;
  guest.lastInput = 1160;
  tick(room, 0.2, 1160);
  const state = snapshot(room, 1200);
  assert.equal(state.phase, 'lobby');
  assert.equal(state.round, 0);
  assert.equal(state.secondsLeft, 0);
  assert.ok(state.players[0].x > -3);
  assert.ok(state.players[1].x < 3);
  assert.equal(beginVote(room, guest), false);
  host.dx = host.dz = 0;
  guest.dx = guest.dz = 0;
  assert.equal(beginVote(room, host), true);
  assert.equal(snapshot(room).phase, 'voting');
});
