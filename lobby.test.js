import { test } from 'node:test';
import assert from 'node:assert/strict';
import { addPlayer, beginVote, createRoom, returnToLobby, snapshot, tick } from './game.js';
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

test('tornar al magatzem conserva la sala i permet afegir jugadors i tornar a votar', () => {
  for (const solo of [false,true]) {
    const room = createRoom('LOBBY',7,solo);
    const host = addPlayer(room,'Ada');
    const member = solo ? host : addPlayer(room,'Pau');
    const token = member.token;
    beginVote(room,host);
    assert.equal(returnToLobby(room,member),false);
    Object.assign(room,{phase:'finished',round:12,winner:'Ada',standings:[host],map:'moon'});
    Object.assign(member,{score:50,delivered:['ruby'],collected:['ruby'],x:23,dx:1});
    assert.equal(returnToLobby(room,member),true);
    assert.equal(room.phase,'lobby');
    assert.equal(room.code,'LOBBY');
    assert.equal(room.host,host.id);
    assert.equal(room.players.at(-1).token,token);
    assert.equal(room.standings,null);
    assert.equal(member.score,0);
    assert.deepEqual(member.delivered,[]);
    assert.deepEqual(member.collected,[]);
    assert.ok(canWalk(room.layout,member.x,member.z));
    assert.equal(Boolean(addPlayer(room,'Ona')),!solo);
    assert.ok(beginVote(room,host));
    assert.equal(room.phase,'voting');
  }
});
