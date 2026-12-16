import { randomBytes, randomUUID } from 'node:crypto';
import { makeLobby } from './farm.js';
import { COLORS, MAPS, GOAL, LIMIT, LOOP, SPAWNS, canWalk, makeLayout, nearestCrop, nearestStation, normalizeAvatar } from './farm.js';

export const ROUND_PAUSE = 2800;
const VOTE_DURATION = 15_000;
const ROUND_DURATION = 20_000;
const POINTS = 5;
const SPEED = 8.5;

export function createRoom(code, seed = randomBytes(4).readUInt32LE(), solo = false) {
  return { code, seed, solo, layout: makeLobby(), map: null, players: [], phase: 'lobby', round: 0,
    targets: [], items: [], winner: null, deadline: 0, nextRound: 0, host: null };
}

export function addPlayer(room, name, avatar) {
  if (room.solo && room.players.length) return null;
  const slot = COLORS.findIndex((color) => !room.players.some(player => player.color === color));
  if (slot < 0 || room.phase !== 'lobby') return null;
  const [x, z] = SPAWNS[slot];
  const player = { id: randomUUID(), token: randomUUID(), name, slot, vote: null, color: COLORS[slot], avatar: normalizeAvatar(avatar),
    x, z, score: 0, collected: [], delivered: [], dx: 0, dz: 0, lastInput: 0 };
  room.players.push(player);
  room.host ??= player.id;
  return player;
}

function resetLobby(room) {
  Object.assign(room, {
    phase:'lobby', layout:makeLobby(), round:0, deadline:0, nextRound:0,
    items:[], targets:[], winner:null, map:null, standings:null, matchId:null,
  });
  for (const member of room.players) {
    const [x,z] = SPAWNS[member.slot];
    Object.assign(member, {
      x, z, dx:0, dz:0, lastInput:0, score:0, vote:null, collected:[], delivered:[],
    });
  }
}

export function returnToLobby(room, player) {
  if (room.phase !== 'finished' || !room.players.includes(player)) return false;
  resetLobby(room);
  return true;
}

export function removePlayer(room, player) {
  room.players = room.players.filter(member => member !== player);
  if (room.host === player.id) room.host = room.players[0]?.id ?? null;
  if (room.players.length < 2 && ['voting', 'playing', 'between'].includes(room.phase)) {
    resetLobby(room);
  } else if (room.phase === 'voting' && room.players.length && room.players.every(member => member.vote)) {
    finishVote(room, Date.now());
  }
}

export function beginVote(room, player, now = Date.now()) {
  const minimumPlayers = room.solo ? 1 : 2;
  if (room.host !== player.id || room.players.length < minimumPlayers || !['lobby', 'finished'].includes(room.phase)) return false;
  room.round = 0;
  room.phase = 'voting';
  room.matchId = randomUUID();
  room.standings = null;
  room.map = null;
  room.winner = null;
  room.deadline = room.solo ? 0 : now + VOTE_DURATION;
  room.targets = [];
  room.items = [];
  for (const member of room.players) {
    member.vote = null;
    member.dx = member.dz = 0;
    member.score = 0;
    member.collected = [];
    member.delivered = [];
  }
  return true;
}

export function castVote(room, player, map, now = Date.now()) {
  if (room.phase !== 'voting' || !room.players.includes(player)) return false;
  if (!room.solo && now >= room.deadline) {
    finishVote(room, now);
    return false;
  }
  if (typeof map !== 'string' || !Object.hasOwn(MAPS, map)) return false;
  player.vote = map;
  if (room.players.every(member => member.vote)) finishVote(room, now);
  return true;
}

function finishVote(room, now) {
  const maps = Object.keys(MAPS);
  const totals = maps.map(map => room.players.filter(player => player.vote === map).length);
  const maximum = Math.max(...totals);
  const tied = maps.filter((map, index) => totals[index] === maximum);
  room.map = tied[Math.floor(Math.random() * tied.length)];
  room.layout = makeLayout(room.map, room.seed);
  startRound(room, now);
}

function startRound(room, now) {
  room.deadline = now + ROUND_DURATION;
  room.phase = 'playing';
  room.round++;
  room.winner = null;
  room.items = [];
  room.targets = Object.keys(MAPS[room.map].items);

  // Cada tres rondes afegim un tipus d’objecte fins a demanar-los tots.
  const required = Math.min(room.targets.length, 4 + Math.floor((room.round - 1) / 3));
  for (let i = room.targets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [room.targets[i], room.targets[j]] = [room.targets[j], room.targets[i]];
  }
  room.targets = room.targets.slice(0, required);

  // Cada quadrant conté una còpia de cada objecte. Cada jugador té la seva cistella.
  for (const [signX, signZ] of SPAWNS) {
    const inner = [];
    const outer = [];
    for (let x = 5; x <= LIMIT - 2; x += 3) {
      for (let z = 5; z <= LIMIT - 2; z += 3) {
        const px = x * Math.sign(signX);
        const pz = z * Math.sign(signZ);
        if (!canWalk(room.layout, px, pz, 1.2)) continue;
        if (room.layout.stations.some(s => Math.hypot(px - s.x, pz - s.z) < 3.5)) continue;
        const zone = Math.max(x, z) < LOOP ? inner : outer;
        zone.push({ x: px, z: pz });
      }
    }
    // Repartim cada tipus entre zones properes i llunyanes en quadrants alterns.
    const offset = signX * signZ > 0 ? 0 : 1;
    for (const [i, type] of room.targets.entries()) {
      const candidates = (i + offset) % 2 === 0 ? inner : outer;
      // Reservem dues còpies properes per poder completar el recorregut en 20 segons.
      const close = candidates === inner ? inner.filter(p => Math.hypot(p.x, p.z) <= 16) : [];
      const pool = close.length ? close : candidates;
      const index = candidates.indexOf(pool[Math.floor(Math.random() * pool.length)]);
      const [position] = candidates.splice(index, 1);
      room.items.push({ type, ...position });
    }
  }

  for (const player of room.players) {
    [player.x, player.z] = SPAWNS[player.slot];
    player.collected = [];
    player.delivered = [];
    player.dx = 0;
    player.dz = 0;
  }
}

// Validem el límit també en recollir per evitar punts entre dos ticks del servidor.
function roundActive(room, now) {
  if (room.phase !== 'playing' || room.saving) return false;
  if (now < room.deadline) return true;
  room.phase = 'between';
  room.nextRound = now + ROUND_PAUSE;
  return false;
}

// Conservem els resultats encara que algú surti abans de la revenja.
function finalStandings(players) {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  let rank = 1;
  return sorted.map(({ id, name, color, avatar, score }, index) => {
    if (index && sorted[index - 1].score !== score) rank = index + 1;
    const coins = [20, 15, 10, 5][rank - 1];
    return { id, name, color, avatar, score, rank, coins };
  });
}

export function collectCrop(room, player, now = Date.now()) {
  if (!roundActive(room, now)) return;
  const crop = nearestCrop(room.items, player.collected, player.x, player.z);
  if (!crop) return;
  player.collected.push(crop.type);
}

export async function deliverItem(room, player, now = Date.now(), award) {
  if (!roundActive(room, now)) return;
  const station = nearestStation(room.layout.stations, player);
  if (!station?.inReach) return;
  const complete = room.targets.every(type => type === station.type || player.delivered.includes(type));
  if (complete && player.score + POINTS >= GOAL) {
    const standings = finalStandings(room.players.map(member =>
      member === player ? { ...member, score: member.score + POINTS } : member));
    // Si falla la transacció, l’últim lliurament es pot tornar a intentar.
    if (award) {
      const payouts = standings.map(({ id, coins }) => ({
        account: room.players.find(member => member.id === id).account,
        coins,
      }));
      room.saving = true;
      try {
        await award(room.matchId, payouts);
      } finally {
        room.saving = false;
      }
      if (room.phase !== 'playing') return;
    }
    room.standings = standings;
  }
  player.delivered.push(station.type);
  if (!complete) return;

  // Tanquem la ronda en el primer lliurament vàlid, fins i tot si arriben dos missatges seguits.
  player.score += POINTS;
  room.winner = player.name;
  room.phase = player.score >= GOAL ? 'finished' : 'between';
  room.nextRound = now + ROUND_PAUSE;
}

export function tick(room, seconds, now) {
  if (room.phase === 'voting' && !room.solo && now >= room.deadline) finishVote(room, now);
  if (room.phase === 'between' && now >= room.nextRound) startRound(room, now);
  if (room.phase !== 'lobby' && !roundActive(room, now)) return;

  for (const player of room.players) {
    const length = Math.hypot(player.dx, player.dz);
    if (!length || now - player.lastInput > 1200) continue;
    const step = SPEED * seconds / Math.max(1, length);
    const x = player.x + player.dx * step;
    const z = player.z + player.dz * step;
    if (canWalk(room.layout, x, player.z)) player.x = x;
    if (canWalk(room.layout, player.x, z)) player.z = z;
  }
}

export function snapshot(room, now = Date.now()) {
  const { code, seed, solo, host, phase, round, targets, items, winner } = room;
  const players = room.players.map(({ id, name, color, avatar, x, z, score, collected, delivered, vote }) => ({ id, name, color, avatar, x, z, score, collected, delivered, vote }));
  const secondsLeft = phase === 'playing' || phase === 'voting' ? Math.max(0, Math.ceil((room.deadline - now) / 1000)) : 0;
  return { code, seed, solo, host, phase, round, targets, items, winner, players, secondsLeft, map: room.map, standings: room.standings };
}
