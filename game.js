import { randomBytes, randomUUID } from 'node:crypto';
import { COLORS, CROPS, GOAL, LIMIT, LOOP, SPAWNS, canWalk, makeFarm, nearestCrop, normalizeAvatar } from './farm.js';

export const ROUND_PAUSE = 2800;
const ROUND_DURATION = 20_000;
const POINTS = 5;
const SPEED = 8.5;

export function createRoom(code, seed = randomBytes(4).readUInt32LE(), solo = false) {
  return { code, seed, solo, farm: makeFarm(seed), players: [], phase: 'lobby', round: 0,
    targets: [], items: [], winner: null, deadline: 0, nextRound: 0, host: null };
}

export function addPlayer(room, name, avatar) {
  if (room.solo && room.players.length) return null;
  const slot = COLORS.findIndex((color) => !room.players.some(player => player.color === color));
  if (slot < 0 || room.phase !== 'lobby') return null;
  const [x, z] = SPAWNS[slot];
  const player = { id: randomUUID(), token: randomUUID(), name, slot, color: COLORS[slot], avatar: normalizeAvatar(avatar),
    x, z, score: 0, collected: [], dx: 0, dz: 0, lastInput: 0 };
  room.players.push(player);
  room.host ??= player.id;
  return player;
}

export function removePlayer(room, player) {
  room.players = room.players.filter(member => member !== player);
  if (room.host === player.id) room.host = room.players[0]?.id ?? null;
  if (room.players.length < 2 && ['playing', 'between'].includes(room.phase)) {
    room.phase = 'lobby';
    room.round = 0;
    room.deadline = 0;
    room.items = [];
    room.targets = [];
    room.winner = null;
  }
}

export function startGame(room, player, now = Date.now()) {
  const minimumPlayers = room.solo ? 1 : 2;
  if (room.host !== player.id || room.players.length < minimumPlayers || !['lobby', 'finished'].includes(room.phase)) return false;
  room.round = 0;
  for (const member of room.players) member.score = 0;
  startRound(room, now);
  return true;
}

function startRound(room, now) {
  room.deadline = now + ROUND_DURATION;
  room.phase = 'playing';
  room.round++;
  room.winner = null;
  room.items = [];
  room.targets = Object.keys(CROPS);

  // Cada tres rondes afegim un tipus de cultiu fins a demanar-los tots.
  const required = Math.min(room.targets.length, 4 + Math.floor((room.round - 1) / 3));
  for (let i = room.targets.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [room.targets[i], room.targets[j]] = [room.targets[j], room.targets[i]];
  }
  room.targets = room.targets.slice(0, required);

  // Cada quadrant conté una còpia de cada cultiu. Cada jugador té la seva cistella.
  for (const [signX, signZ] of SPAWNS) {
    const inner = [];
    const outer = [];
    for (let x = 5; x <= LIMIT - 2; x += 3) {
      for (let z = 5; z <= LIMIT - 2; z += 3) {
        const px = x * Math.sign(signX);
        const pz = z * Math.sign(signZ);
        if (!canWalk(room.farm, px, pz, 1.2)) continue;
        const zone = Math.max(x, z) < LOOP ? inner : outer;
        zone.push({ x: px, z: pz });
      }
    }
    // Repartim cada tipus entre zones properes i llunyanes en quadrants alterns.
    const offset = signX * signZ > 0 ? 0 : 1;
    for (const [i, type] of room.targets.entries()) {
      const candidates = (i + offset) % 2 === 0 ? inner : outer;
      const index = Math.floor(Math.random() * candidates.length);
      const [position] = candidates.splice(index, 1);
      room.items.push({ type, ...position });
    }
  }

  for (const player of room.players) {
    [player.x, player.z] = SPAWNS[player.slot];
    player.collected = [];
    player.dx = 0;
    player.dz = 0;
  }
}

// Validem el límit també en recollir per evitar punts entre dos ticks del servidor.
function roundActive(room, now) {
  if (room.phase !== 'playing') return false;
  if (now < room.deadline) return true;
  room.phase = 'between';
  room.nextRound = now + ROUND_PAUSE;
  return false;
}

export function collectCrop(room, player, now = Date.now()) {
  if (!roundActive(room, now)) return;
  const crop = nearestCrop(room.items, player.collected, player.x, player.z);
  if (!crop) return;
  player.collected.push(crop.type);
  if (player.collected.length === room.targets.length) {
    player.score += POINTS;
    room.winner = player.name;
    room.phase = player.score >= GOAL ? 'finished' : 'between';
    room.nextRound = now + ROUND_PAUSE;
  }
}

export function tick(room, seconds, now) {
  if (room.phase === 'between' && now >= room.nextRound) startRound(room, now);
  if (!roundActive(room, now)) return;

  for (const player of room.players) {
    const length = Math.hypot(player.dx, player.dz);
    if (!length || now - player.lastInput > 1200) continue;
    const step = SPEED * seconds / Math.max(1, length);
    const x = player.x + player.dx * step;
    const z = player.z + player.dz * step;
    if (canWalk(room.farm, x, player.z)) player.x = x;
    if (canWalk(room.farm, player.x, z)) player.z = z;
  }
}

export function snapshot(room, now = Date.now()) {
  const { code, seed, solo, host, phase, round, targets, items, winner } = room;
  const players = room.players.map(({ id, name, color, avatar, x, z, score, collected }) => ({ id, name, color, avatar, x, z, score, collected }));
  const secondsLeft = phase === 'playing' ? Math.max(0, Math.ceil((room.deadline - now) / 1000)) : 0;
  return { code, seed, solo, host, phase, round, targets, items, winner, players, secondsLeft };
}
