import { SHOP, ownedAvatar } from './farm.js';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { connectFirestore } from './firestore-wallet.js';
import { webConfig, playerIdentity } from './firebase.js';
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { randomInt } from 'node:crypto';
import { addPlayer, collectCrop, deliverItem, createRoom, removePlayer, returnToLobby, snapshot, beginVote, castVote, tick } from './game.js';

const firebase = webConfig(process.env);
const directory = process.env.RAILWAY_VOLUME_MOUNT_PATH || './data';
const credentials = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
const storage = credentials ? 'Firestore' : 'SQLite';
let wallets;
let status = { storage, state: 'starting' };

function walletReason(error) {
  const reasons = ['INVALID_SERVICE_JSON', 'INCOMPLETE_SERVICE_ACCOUNT', 'PROJECT_MISMATCH'];
  if (reasons.includes(error.message)) return error.message;
  const codes = {
    4: 'TIMEOUT', 5: 'DATABASE_NOT_FOUND', 7: 'PERMISSION_DENIED', 14: 'UNAVAILABLE',
    16: 'UNAUTHENTICATED', 'app/invalid-credential': 'INVALID_CREDENTIAL',
    ERR_MODULE_NOT_FOUND: 'MISSING_DEPENDENCY', ERR_UNKNOWN_BUILTIN_MODULE: 'NODE_VERSION',
    EACCES: 'STORAGE_PERMISSION', ERR_SQLITE_ERROR: 'SQLITE_ERROR',
  };
  return codes[error.code] ?? 'CONNECTION_FAILED';
}

async function startWallets() {
  try {
    let backend;
    if (credentials) {
      backend = await connectFirestore(firebase.projectId, credentials);
      if (existsSync(join(directory, 'collect.sqlite'))) {
        status = { storage, state: 'migrating' };
        const { importPreviousRewards } = await import('./wallet.js');
        await importPreviousRewards(directory, firebase.projectId, backend);
      }
    } else {
      const { openWallets } = await import('./wallet.js');
      backend = openWallets(directory);
    }
    wallets = backend;
    status = { storage, state: 'ready' };
    console.log('Moneders de Collect · ' + storage);
  } catch (error) {
    const reason = walletReason(error);
    status = { storage, state: 'error', reason };
    console.error('Moneders de Collect ·', storage, reason);
    setTimeout(startWallets, 30000).unref();
  }
}

function walletAccount(identity, guestId) {
  if (identity.uid) return 'firebase:' + firebase.projectId + ':' + identity.uid;
  if (typeof guestId === 'string' && /^[a-f0-9]{64}$/.test(guestId)) return 'guest:' + guestId;
  return null;
}
const assets = new Map();
for (const [file, type] of Object.entries({
  'audio.js': 'text/javascript',
  'fonts.css': 'text/css',
  'basket.svg': 'image/svg+xml',
  'index.html': 'text/html', 'style.css': 'text/css', 'client.js': 'text/javascript',
  'render.js': 'text/javascript', 'models.js': 'text/javascript', 'landscape.js': 'text/javascript',
  'auth.js': 'text/javascript', 'color.js': 'text/javascript', 'moon.js': 'text/javascript', 'interiors.js': 'text/javascript', 'scene.js': 'text/javascript', 'farm.js': 'text/javascript',
  'i18n.js': 'text/javascript',
  'pets.js': 'text/javascript',
  'warehouse.js': 'text/javascript',
})) {
  const content = await readFile(new URL(file, import.meta.url));
  assets.set(file === 'index.html' ? '/' : `/${file}`, { content, type });
}

const rooms = new Map();
const alphabet = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const expiry = 12000;

function send(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store' });
  response.end(JSON.stringify(data));
}

// El client tradueix el missatge a partir del codi; el text català queda com a reserva.
function fail(response, status, code, error) {
  return send(response, status, { error, code });
}

function broadcast(room) {
  const message = `data: ${JSON.stringify(snapshot(room))}\n\n`;
  for (const player of room.players) {
    if (player.stream && !player.stream.writableNeedDrain) player.stream.write(message);
  }
}

function disconnect(room, player) {
  removePlayer(room, player);
  player.stream?.end();
  if (room.players.length) broadcast(room);
  else rooms.delete(room.code);
}

async function readJson(request) {
  const chunks = [];
  let length = 0;
  for await (const chunk of request) {
    length += chunk.length;
    if (length > 4096) throw new Error('Missatge massa llarg.');
    chunks.push(chunk);
  }
  const data = JSON.parse(Buffer.concat(chunks).toString());
  if (!data || typeof data !== 'object') throw new Error('Missatge incorrecte.');
  return data;
}

const server = createServer(async (request, response) => {
  const url = new URL(request.url, 'http://localhost');
  const { pathname } = url;
  if (request.method === 'GET' && pathname === '/wallet-status') {
    const info = credentials ? { ...status, project: firebase.projectId, database: '(default)' } : status;
    return send(response, 200, info);
  }
  if (request.method === 'GET' && pathname === '/firebase-config') {
    return send(response, 200, firebase);
  }
  if (request.method === 'GET' && assets.has(pathname)) {
    const asset = assets.get(pathname);
    response.writeHead(200, { 'Content-Type': `${asset.type}; charset=utf-8`, 'Cache-Control': 'no-cache' });
    return response.end(asset.content);
  }

  if (request.method === 'GET' && pathname === '/events') {
    const room = rooms.get(url.searchParams.get('code'));
    const player = room?.players.find(member => member.token === url.searchParams.get('token'));
    if (!player) {
      response.writeHead(200, { 'Content-Type': 'text/event-stream' });
      return response.end('event: expired\ndata: {}\n\n');
    }
    player.stream?.end();
    response.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', 'X-Accel-Buffering': 'no' });
    player.stream = response;
    response.on('close', () => {
      if (player.stream !== response) return;
      player.stream = null;
      player.expires = Date.now() + expiry;
      player.dx = 0;
      player.dz = 0;
    });
    return broadcast(room);
  }

  if (request.method !== 'POST' || !['/room', '/action', '/balance', '/buy'].includes(pathname)) {
    return fail(response, 404, 'error.notFound', 'Pàgina inexistent.');
  }
  if (!request.headers['content-type']?.startsWith('application/json')) {
    return fail(response, 415, 'error.format', 'Format incorrecte.');
  }

  let data;
  try { data = await readJson(request); }
  catch { return fail(response, 400, 'error.badMessage', 'Missatge incorrecte.'); }

  if (pathname !== '/action') {
    if (!wallets) {
      return status.state === 'error'
        ? fail(response, 503, 'error.walletUnavailable', 'Moneder no disponible (' + status.reason + ').')
        : fail(response, 503, 'error.walletConnecting', 'Connectant amb el moneder. Torna-ho a provar en uns segons.');
    }
    const solo = data.mode === 'solo';
    const enteredName = typeof data.name === 'string' ? data.name.trim().slice(0, 20) : '';
    const identity = await playerIdentity(firebase, data.idToken, enteredName);
    if (identity.error) {
      return fail(response, identity.status, identity.code ?? 'error.session', identity.error);
    }
    const account = walletAccount(identity, data.guestId);
    if (!account) return fail(response, 400, 'error.refresh', 'Actualitza la pàgina per obrir el moneder.');
    let avatar;
    try {
      if (pathname === '/buy') {
        const id = data.item;
        if (typeof id !== 'string' || !Object.hasOwn(SHOP,id)) {
          return fail(response, 400, 'error.badMessage', 'Article desconegut.');
        }
        const result = await wallets.buy(account,id,SHOP[id].price);
        return send(response, 200, result);
      }
      if (pathname === '/balance') return send(response, 200, await wallets.profile(account));
      const paid = ['pet','aura','accessory','outfit'].some(group =>
        typeof data.avatar?.[group] === 'string' && Object.hasOwn(SHOP,data.avatar[group]));
      avatar = ownedAvatar(data.avatar, paid ? (await wallets.profile(account)).owned : []);
    } catch (error) {
      console.error('Error de consulta del moneder', error.code ?? 'unknown');
      return fail(response, 503, 'error.balance', 'No s’ha pogut consultar el saldo.');
    }
    const name = identity.name || (solo ? 'Granger' : '');
    if (!name) return fail(response, 400, 'error.name', 'Escriu el teu nom.');
    let room;
    if (data.mode === 'create' || solo) {
      if (rooms.size >= 300) return fail(response, 503, 'error.serverFull', 'El servidor és ple. Torna-ho a provar.');
      let code;
      do { code = Array.from({ length: 5 }, () => alphabet[randomInt(alphabet.length)]).join(''); }
      while (rooms.has(code));
      room = createRoom(code, undefined, solo);
      rooms.set(code, room);
    } else if (data.mode === 'join') {
      room = rooms.get(typeof data.code === 'string' ? data.code.trim().toUpperCase() : '');
      if (!room || room.solo) return fail(response, 404, 'error.roomNotFound', 'No hem trobat aquesta sala.');
    } else {
      return fail(response, 400, 'error.mode', 'Tria si vols crear una sala o entrar-hi.');
    }
    if (room.players.some(member => member.account === account)) {
      return fail(response, 409, 'error.accountInRoom', 'Aquest compte ja és a la sala.');
    }
    const player = addPlayer(room, name, avatar);
    if (!player) {
      return room.phase === 'lobby'
        ? fail(response, 409, 'error.roomFull', 'La sala és plena.')
        : fail(response, 409, 'error.started', 'La partida ja ha començat.');
    }
    player.expires = Date.now() + expiry;
    player.account = account;
    player.sequence = 0;
    if (solo) beginVote(room, player);
    broadcast(room);
    return send(response, 200, { code: room.code, id: player.id, token: player.token });
  }

  const room = rooms.get(data.code);
  const player = room?.players.find(member => member.token === data.token);
  if (!player) return fail(response, 404, 'error.expired', 'La teva plaça a la sala ha caducat.');

  if (data.action === 'start') {
    if (!beginVote(room, player)) return fail(response, 409, 'error.start', 'Calen dos jugadors i que l’amfitrió iniciï la partida.');
    broadcast(room);
  } else if (data.action === 'lobby') {
    if (returnToLobby(room, player)) broadcast(room);
  } else if (data.action === 'vote') {
    if (!castVote(room, player, data.map)) return fail(response, 409, 'error.vote', 'El vot no és vàlid o la votació ha acabat.');
    broadcast(room);
  } else if (data.action === 'move') {
    if (['lobby','playing'].includes(room.phase) && data.round === room.round && Number.isSafeInteger(data.sequence) && data.sequence > player.sequence) {
      player.sequence = data.sequence;
      player.dx = [-1, 0, 1].includes(data.dx) ? data.dx : 0;
      player.dz = [-1, 0, 1].includes(data.dz) ? data.dz : 0;
      player.lastInput = Date.now();
    }
  } else if (data.action === 'collect' || data.action === 'deliver') {
    if (data.round === room.round) {
      if (data.action === 'deliver') {
        try {
          await deliverItem(room, player, Date.now(), wallets.award);
        } catch {
          return fail(response, 503, 'error.walletSave', 'No s’han pogut desar les monedes. Torna a prémer Guarda.');
        }
      } else {
        collectCrop(room, player);
      }
    }
    broadcast(room);
  } else if (data.action === 'leave') {
    disconnect(room, player);
  } else {
    return fail(response, 400, 'error.unknown', 'Acció desconeguda.');
  }
  return send(response, 200, { ok: true });
});

let lastTick = Date.now();
let frame = 0;
setInterval(() => {
  const now = Date.now();
  frame++;
  for (const room of rooms.values()) {
    for (const player of room.players) {
      if (!player.stream && now > player.expires) disconnect(room, player);
    }
    const previousPhase = room.phase;
    tick(room, Math.min(0.1, (now - lastTick) / 1000), now);
    const updateClock = room.phase === 'voting' && !room.solo && frame % 10 === 0;
    if (previousPhase !== room.phase || updateClock || (['lobby','playing'].includes(room.phase) && frame % 2 === 0) || frame % 200 === 0) broadcast(room);
  }
  lastTick = now;
}, 50).unref();

const port = Number(process.env.PORT ?? 3000);
server.listen(port, '0.0.0.0', () => {
  console.log('Collect · port ' + server.address().port);
  startWallets();
});
