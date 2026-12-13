import assert from 'node:assert/strict';
import { test } from 'node:test';
import { fromHex, toHex } from './color.js';
import { renderer } from './render.js';
import { addPlayer, collectCrop, deliverItem, createRoom, removePlayer, ROUND_PAUSE, snapshot, beginVote, castVote, tick } from './game.js';
import { canWalk, LIMIT, LOOP, MAPS, STATIONS } from './farm.js';

function startGame(room, host, now = Date.now()) {
  if (!beginVote(room, host, now)) return false;
  for (const player of room.players) castVote(room, player, 'farm', now);
  return room.phase === 'playing';
}

function returnItems(room, player, now = Date.now()) {
  for (const type of room.targets) {
    const { x, z } = room.layout.stations.find(station => station.type === type);
    assert.ok(canWalk(room.layout, x, z));
    Object.assign(player, { x, z });
    deliverItem(room, player, now);
  }
}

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
  let now = 10000;
  startGame(room, host, now);

  for (let round = 1; round <= 10; round++) {
    assert.equal(room.round, round);
    assert.equal(room.phase, 'playing');
    assert.equal(host.collected.length, 0);
    const required = round <= 3 ? 4 : round <= 6 ? 5 : 6;
    assert.equal(new Set(room.targets).size, required);
    assert.equal(room.items.length, required * 4);
    for (const type of room.targets) {
      const copies = room.items.filter(item => item.type === type);
      assert.equal(copies.length, 4);
      assert.equal(copies.filter(item => Math.max(Math.abs(item.x), Math.abs(item.z)) >= LOOP).length, 2);
    }
    assert.ok(room.items.every(item => Math.abs(item.x) <= LIMIT && Math.abs(item.z) <= LIMIT
      && canWalk(room.layout, item.x, item.z)));
    collectCrop(room, host, now);
    assert.equal(host.collected.length, 0);

    for (const type of room.targets) {
      const { x, z } = room.items.find(item => item.type === type);
      Object.assign(host, { x, z });
      collectCrop(room, host, now);
      collectCrop(room, host, now);
    }
    assert.equal(host.score, (round - 1) * 5);
    returnItems(room, host, now);
    deliverItem(room, host, now);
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
  returnItems(room, player);
  assert.equal(player.score, 50);
  assert.equal(room.phase, 'finished');
  assert.equal(startGame(room, player), true);
  assert.equal(player.score, 0);
  assert.equal(room.round, 1);
});

test('el terra no travessa el camí quan la càmera avança', () => {
  const context = {
    createImageData: (w, h) => ({ data: new Uint8ClampedArray(w * h * 4) }),
  };
  const screen = renderer({ getContext: () => context });
  const pitch = 0.87;
  const road = {
    points: [[-2,0.012,-37],[2,0.012,-37],[2,0.012,37],[-2,0.012,37]],
    color: '#ff0000', light: 30, grain: 0,
  };
  const grass = {
    points: [[-5,0,-5],[5,0,-5],[5,0,5],[-5,0,5]],
    color: '#00ff00', light: 30, grain: 0,
  };
  for (let step = 0; step < 20; step++) {
    const z = 15 * Math.cos(pitch) + step * 0.21 - 2;
    screen.begin({ x: 0, y: 15 * Math.sin(pitch), z, pitch, zoom: 0.93 }, 160, 100);
    screen.draw([grass, road]);
    const { pixels } = screen.capture();
    for (let row = 40; row <= 60; row++) {
      assert.ok(pixels[row * 160 + 80] & 255);
    }
  }
});

test('el comptador es reinicia després de 20 segons sense guanyador', () => {
  const room = createRoom('PROVA', 20);
  const host = addPlayer(room, 'Joana');
  const guest = addPlayer(room, 'Pau');
  startGame(room, host, 1000);
  assert.equal(snapshot(room, 1000).secondsLeft, 20);
  assert.equal(snapshot(room, 16000).secondsLeft, 5);
  tick(room, 0.05, 20999);
  assert.equal(snapshot(room, 20999).secondsLeft, 1);
  tick(room, 0.05, 21000);
  assert.equal(room.phase, 'between');
  assert.equal(snapshot(room, 21000).secondsLeft, 0);
  assert.equal(room.winner, null);
  assert.equal(host.score + guest.score, 0);
  tick(room, 0.05, 21000 + ROUND_PAUSE);
  assert.equal(room.round, 2);
  assert.equal(snapshot(room, 21000 + ROUND_PAUSE).secondsLeft, 20);
});

test('un lliurament al límit de temps només puntua abans del segon 20', () => {
  for (const elapsed of [19999, 20000, 20001]) {
    const room = createRoom('PROVA', 18, true);
    const player = addPlayer(room, 'Pau');
    startGame(room, player, 0);
    for (const type of room.targets) {
      const { x, z } = room.items.find(item => item.type === type);
      Object.assign(player, { x, z });
      collectCrop(room, player, 1000);
    }
    returnItems(room, player, elapsed);
    assert.equal(player.score, elapsed < 20000 ? 5 : 0);
    assert.equal(room.phase, 'between');
  }
});

test('cada jugador conserva el seu personatge i el comparteix amb la sala', () => {
  const room = createRoom('PROVA', 50);
  const turtle = { animal: 'turtle', accessory: 'straw', outfit: 'flowers', fur: '#14ed92' };
  const host = addPlayer(room, 'Jan', turtle);
  addPlayer(room, 'Alba', { animal: 'hamster', accessory: 'glasses', fur: '#ffc556' });
  startGame(room, host, 0);
  tick(room, 0.05, 20000);
  tick(room, 0.05, 20000 + ROUND_PAUSE);
  const [first, second] = snapshot(room).players;
  assert.equal(first.avatar.animal, turtle.animal);
  assert.equal(first.avatar.accessory, turtle.accessory);
  assert.equal(first.avatar.fur, turtle.fur);
  assert.equal(first.avatar.outfit, 'flowers');
  assert.equal(second.avatar.animal, 'hamster');
  assert.equal(second.avatar.accessory, 'glasses');
});

test('les preferències absents o incorrectes recuperen el gat inicial', () => {
  const room = createRoom('PROVA', 50);
  const first = addPlayer(room, 'Ada');
  const second = addPlayer(room, 'Nil', { animal: 'constructor', accessory: [], fur: 'invalid' });
  assert.equal(first.avatar.animal, 'cat');
  assert.equal(first.avatar.outfit, 'farmer');
  assert.equal(second.avatar.animal, 'cat');
  assert.equal(second.avatar.accessory, 'none');
  assert.equal(second.avatar.fur, '#ffdec0');
});

test('la roda de color conserva els tons, grisos i valors extrems', () => {
  for (const hex of ['#ffdec0', '#ffffff', '#000000', '#777777', '#07feab', '#b344cf', '#f31164']) {
    const { hue, saturation, value } = fromHex(hex);
    assert.equal(toHex(hue, saturation, value), hex);
  }
  assert.equal(toHex(0, 1, 255), '#ff0000');
  assert.equal(toHex(2 * Math.PI / 3, 1, 255), '#00ff00');
  assert.equal(toHex(-2 * Math.PI / 3, 1, 255), '#0000ff');
});

test('cada jugador pot canviar el vot fins que tothom hagi votat', () => {
  const room = createRoom('VOT', 7);
  const host = addPlayer(room, 'Pau');
  const second = addPlayer(room, 'Ada');
  const third = addPlayer(room, 'Jan');
  assert.equal(beginVote(room, second, 0), false);
  assert.equal(beginVote(room, host, 0), true);
  assert.equal(castVote(room, second, 'constructor', 10), false);
  castVote(room, host, 'farm', 20);
  castVote(room, second, 'bakery', 30);
  castVote(room, host, 'library', 40);
  assert.equal(snapshot(room, 40).players[0].vote, 'library');
  assert.equal(room.phase, 'voting');
  castVote(room, third, 'library', 50);
  assert.equal(room.map, 'library');
  assert.equal(room.phase, 'playing');
  assert.equal(snapshot(room, 50).secondsLeft, 20);
  assert.equal(castVote(room, second, 'farm', 55), false);
});

test('en cas d’empat només se sortegen els mapes més votats', () => {
  const room = createRoom('VOT', 13);
  const players = ['A','B','C'].map(name => addPlayer(room, name));
  beginVote(room, players[0], 0);
  castVote(room, players[0], 'bakery', 100);
  castVote(room, players[1], 'library', 500);
  tick(room, 0.05, 14999);
  assert.equal(room.phase, 'voting');
  tick(room, 0.05, 15000);
  assert.ok(['library', 'bakery'].includes(room.map));
  assert.equal(room.phase, 'playing');
});

test('si només queda una persona durant la votació es torna a la sala', () => {
  const room = createRoom('VOT', 13);
  const host = addPlayer(room, 'Jan');
  const guest = addPlayer(room, 'Ada');
  beginVote(room, host, 0);
  castVote(room, host, 'farm', 100);
  removePlayer(room, host);
  assert.equal(room.phase, 'lobby');
  assert.equal(room.host, guest.id);
});

test('la Lluna admet quatre jugadors i té una plataforma per a cada estel i mineral', () => {
  const room = createRoom('MOON', 52);
  const players = ['Ada','Jan','Ona','Pol'].map(name => addPlayer(room,name));
  beginVote(room,players[0],0);
  for (const player of players) castVote(room,player,'moon',100);
  assert.equal(room.map,'moon');
  assert.equal(room.deadline,20100);
  assert.equal(room.layout.stations.length,6);
  assert.ok(players.every(p => canWalk(room.layout,p.x,p.z)));
  for (const type of ['goldStar','iceStar','roseStar','emerald','amethyst','ruby']) {
    const station = room.layout.stations.find(s => s.type === type);
    assert.ok(station && canWalk(room.layout,station.x,station.z));
  }
  for (const type of room.targets) {
    assert.equal(room.items.filter(item => item.type === type).length,4);
  }
});

test('en solitari es pot triar qualsevol mapa i es conserva durant les rondes', () => {
  for (const map of Object.keys(MAPS)) {
    const room = createRoom('SOLO', 42, true);
    const player = addPlayer(room, 'Ada');
    beginVote(room, player, 0);
    tick(room, 0.05, 30000);
    assert.equal(room.phase, 'voting');
    castVote(room, player, map, 31000);
    for (let round = 1; round <= 7; round++) {
      assert.equal(snapshot(room).map, map);
      assert.ok(room.items.every(item => Object.hasOwn(MAPS[map].items, item.type)
        && canWalk(room.layout, item.x, item.z)));
      const now = room.deadline - 1;
      for (const type of room.targets) {
        const item = room.items.find(entry => entry.type === type);
        player.x = item.x;
        player.z = item.z;
        collectCrop(room, player, now);
      }
      returnItems(room, player, now);
      assert.equal(player.score, round * 5);
      tick(room, 0.05, now + ROUND_PAUSE);
    }
  }
});

test('els tres models humans conserven cabells, roba i accessoris quan comença la partida', () => {
  const room = createRoom('MODELS', 25);
  const models = ['man', 'woman', 'unisex'];
  const players = models.map(animal => addPlayer(room, animal, {
    animal, fur: '#9e387a', outfit: 'flowers', accessory: 'cap',
  }));
  startGame(room, players[0]);
  const state = snapshot(room);
  for (const [i, player] of state.players.entries()) {
    assert.equal(player.avatar.animal, models[i]);
    assert.equal(player.avatar.fur, '#9e387a');
    assert.equal(player.avatar.outfit, 'flowers');
    assert.equal(player.avatar.accessory, 'cap');
  }
});

test('el podi ordena els resultats, conserva els empats i es reinicia a la revenja', () => {
  const room = createRoom('PODI', 123);
  const players = ['Ada','Júlia','Jan','Pau'].map(name => addPlayer(room, name, {
    animal: 'dog', accessory: 'cap', outfit: 'smile', fur: '#117788',
  }));
  startGame(room, players[0], 0);
  const winner = players[2];
  players[0].score = 15;
  players[1].score = 15;
  winner.score = 45;
  for (const type of room.targets) {
    const { x, z } = room.items.find(item => item.type === type);
    Object.assign(winner, { x, z });
    collectCrop(room, winner, 1000);
  }
  returnItems(room, winner, 1500);
  const { standings } = snapshot(room);
  assert.equal(standings.length, 4);
  assert.equal(standings[0].name, 'Jan');
  assert.equal(standings[0].color, winner.color);
  assert.equal(standings[0].avatar.accessory, 'cap');
  assert.equal(standings.map(p => p.score).join(','), '50,15,15,0');
  assert.equal(standings.map(p => p.rank).join(','), '1,2,2,4');
  assert.equal(standings.map(p => p.coins).join(','), '20,15,15,5');
  assert.equal('token' in standings[0], false);
  removePlayer(room, winner);
  assert.equal(snapshot(room).standings[0].name, 'Jan');
  assert.equal(beginVote(room, players[0]), true);
  assert.equal(snapshot(room).standings, null);
});

test('guanya qui lliura primer, encara que un altre hagi acabat de recollir abans', () => {
  const room = createRoom('RACE', 33);
  const first = addPlayer(room, 'Pau');
  const second = addPlayer(room, 'Ada');
  startGame(room, first, 0);
  first.x = STATIONS.farm[0].x;
  first.z = STATIONS.farm[0].z;
  deliverItem(room, first, 500);
  assert.equal(room.phase, 'playing');
  for (const player of [first, second]) {
    for (const type of room.targets) {
      const { x, z } = room.items.find(item => item.type === type);
      Object.assign(player, { x, z });
      collectCrop(room, player, player === first ? 1000 : 2000);
    }
    assert.equal(player.score, 0);
  }
  deliverItem(room, first, 3000);
  assert.equal(room.phase, 'playing');
  returnItems(room, second, 4000);
  returnItems(room, first, 4000);
  assert.equal(room.winner, 'Ada');
  assert.equal(second.score, 5);
  assert.equal(first.score, 0);
});

test('cada moble només accepta el seu objecte una vegada i el progrés és individual', () => {
  for (const map of Object.keys(MAPS)) {
    const room = createRoom('TEST', 57);
    const player = addPlayer(room, 'Ada');
    const other = addPlayer(room, 'Pau');
    beginVote(room, player, 0);
    castVote(room, player, map, 0);
    castVote(room, other, map, 0);
    const type = room.targets[0];
    const crop = room.items.find(item => item.type === type);
    const right = STATIONS[map].find(s => s.type === type);
    const wrong = STATIONS[map].find(s => s.type !== type);
    Object.assign(player, { x: crop.x, z: crop.z });
    collectCrop(room, player, 1000);
    Object.assign(player, { x: wrong.x, z: wrong.z });
    deliverItem(room, player, 2000);
    assert.equal(player.delivered.length, 0);
    Object.assign(player, { x: right.x, z: right.z });
    deliverItem(room, player, 3000);
    deliverItem(room, player, 3100);
    assert.equal(player.delivered.join(), type);
    assert.equal(other.delivered.length, 0);
    assert.equal(player.score, 0);
    tick(room, 0.05, 20000);
    tick(room, 0.05, 20000 + ROUND_PAUSE);
    assert.equal(player.delivered.length, 0);
  }
});

test('els premis es paguen una vegada al final i cada revenja té un identificador nou', async () => {
  const room = createRoom('COINS', 34);
  const players = ['Pau', 'Mar', 'Nil', 'Ada'].map(name => addPlayer(room, name));
  const payouts = [];
  const save = (id, prizes) => payouts.push({ id, prizes });
  for (let match = 0; match < 2; match++) {
    startGame(room, players[0], 0);
    players.forEach((player, index) => {
      player.account = 'account-' + index;
      player.score = [25, 45, 10, 0][index];
    });
    const winner = players[1];
    winner.collected = [...room.targets];
    for (const type of room.targets) {
      const { x, z } = room.layout.stations.find(s => s.type === type);
      Object.assign(winner, { x, z });
      await deliverItem(room, winner, 1000, save);
    }
    await deliverItem(room, winner, 1001, save);
    assert.equal(payouts.length, match + 1);
    assert.equal(payouts[match].prizes.map(p => p.coins).join(','), '20,15,10,5');
    assert.equal(payouts[match].prizes[0].account, 'account-1');
    assert.equal(JSON.stringify(snapshot(room)).includes('account-'), false);
  }
  assert.equal(payouts[0].id === payouts[1].id, false);
});

test('si falla el pagament es pot repetir el lliurament sense perdre el premi', async () => {
  const room = createRoom('SOLO', 42, true);
  const player = addPlayer(room, 'Pau');
  startGame(room, player, 0);
  player.score = 45;
  player.collected = [...room.targets];
  player.delivered = room.targets.slice(1);
  const { x, z } = room.layout.stations.find(s => s.type === room.targets[0]);
  Object.assign(player, { x, z });
  await assert.rejects(() => deliverItem(room, player, 100, () => { throw new Error('disc'); }));
  assert.equal(player.score, 45);
  assert.equal(room.phase, 'playing');
  await deliverItem(room, player, 200, (id, prizes) => assert.equal(prizes[0].coins, 20));
  assert.equal(room.phase, 'finished');
});

test('un pagament en curs bloqueja els lliuraments simultanis i la fi del temps', async () => {
  const room = createRoom('PAY', 46, true);
  const player = addPlayer(room, 'Ada');
  startGame(room, player, 0);
  player.score = 45;
  player.collected = [...room.targets];
  player.delivered = room.targets.slice(1);
  const { x, z } = room.layout.stations.find(s => s.type === room.targets[0]);
  Object.assign(player, { x, z });
  let finish;
  let calls = 0;
  const award = () => {
    calls++;
    return new Promise(resolve => { finish = resolve; });
  };
  const pending = deliverItem(room, player, 19998, award);
  await deliverItem(room, player, 19999, award);
  tick(room, 0.05, 20001);
  assert.equal(calls, 1);
  finish();
  await pending;
  assert.equal(room.phase, 'finished');
  assert.equal(player.score, 50);
});
