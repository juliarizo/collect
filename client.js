import { startAccounts, accountToken } from './auth.js';
import { colorWheel } from './color.js';
import { CHARACTERS, HUMANS, ACCESSORIES, OUTFITS, MAPS, STATIONS, nearestCrop, nearestStation, normalizeAvatar } from './farm.js';
import { createScene, cropIcon, drawPortrait, mapPreview } from './scene.js';

const byId = id => document.getElementById(id);
const entry = byId('entry');
const codeInput = byId('code');
const movement = new Set();
const keys = new Set(['w', 'a', 's', 'd', 'arrowup', 'arrowleft', 'arrowdown', 'arrowright']);
const sessionKey = 'collect.session';
let session, state, stream, noticeTimer, uiKey;
let sequence = Date.now() * 1000;

function notice(message) {
  const element = byId('notice');
  clearTimeout(noticeTimer);
  element.textContent = message;
  element.hidden = false;
  noticeTimer = setTimeout(() => { element.hidden = true; }, 4700);
}

async function post(path, body) {
  const response = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error);
  return result;
}

function guestWallet() {
  let key = sessionStorage.getItem('collect.guestWallet');
  if (!key) {
    const bytes = crypto.getRandomValues(new Uint8Array(32));
    key = Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
    sessionStorage.setItem('collect.guestWallet', key);
  }
  return key;
}

async function credentials() {
  await accountsReady;
  const idToken = await accountToken();
  return idToken ? { idToken } : { guestId: guestWallet() };
}

// Una resposta antiga no pot sobreescriure el saldo després de canviar de compte.
let balanceRequest = 0;
async function refreshBalance() {
  const request = ++balanceRequest;
  const wallet = byId('balance');
  wallet.textContent = '…';
  try {
    const identity = await credentials();
    const result = await post('/balance', identity);
    if (request !== balanceRequest) return;
    wallet.textContent = result.balance + ' monedes';
    wallet.title = identity.guestId ? 'Saldo de convidat d’aquesta pestanya' : 'Saldo del teu compte';
  } catch {
    if (request !== balanceRequest) return;
    wallet.textContent = 'Saldo no disponible';
    setTimeout(() => {
      if (request === balanceRequest && !session && !document.hidden) refreshBalance();
    }, 10000);
  }
}

function action(name, fields = {}) {
  return post('/action', { code: session.code, token: session.token, round: state?.round, action: name, ...fields });
}

function playerList(element, players, withScores) {
  element.replaceChildren(...players.map(player => {
    const row = document.createElement('li');
    const dot = document.createElement('span');
    const name = document.createElement('span');
    const detail = document.createElement('strong');
    dot.className = 'dot';
    dot.style.backgroundColor = player.color;
    name.textContent = player.id === session.id ? `${player.name} (tu)` : player.name;
    detail.textContent = withScores ? `${player.score} pts` : state.host === player.id ? 'Amfitrió' : '';
    row.append(dot, name, detail);
    return row;
  }));
}

function renderVote(me) {
  const list = byId('maps');
  if (!list.childElementCount) {
    for (const [map, info] of Object.entries(MAPS)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card';
      button.dataset.map = map;
      const picture = document.createElement('canvas');
      picture.setAttribute('aria-hidden','true');
      const title = document.createElement('strong');
      title.textContent = info.name;
      const goal = document.createElement('span');
      goal.textContent = info.goal;
      const votes = document.createElement('small');
      button.append(picture,title,goal,votes);
      button.onclick = () => action('vote', { map }).catch(error => notice(error.message));
      list.append(button);
      mapPreview(picture,map);
    }
  }
  for (const button of list.children) {
    const map = button.dataset.map;
    const count = state.players.filter(player => player.vote === map).length;
    button.setAttribute('aria-pressed',String(me.vote === map));
    button.querySelector('small').textContent = state.solo ? 'Juga aquí ▶' :
      (me.vote === map ? '✓ ' : '') + count + (count === 1 ? ' vot' : ' vots');
  }
  byId('vote-title').textContent = state.solo ? 'Tria el mapa' : 'Vota el mapa';
  const total = state.players.filter(player => player.vote).length;
  byId('vote-status').textContent = state.solo ? 'Mode de prova' : total + ' de ' + state.players.length + ' han votat';
  byId('vote-help').textContent = state.solo ? 'Selecciona un escenari per començar.' :
    'Pots canviar el vot fins que tothom voti o s’acabi el temps. En cas d’empat, es farà un sorteig.';
}

function renderPodium(host) {
  const podium = byId('podium');
  byId('final-title').textContent = 'Guanya ' + state.winner + '!';
  podium.replaceChildren(...state.standings.map((player, index) => {
    const place = document.createElement('li');
    place.dataset.rank = player.rank;
    const portrait = document.createElement('canvas');
    portrait.setAttribute('aria-hidden', 'true');
    const angle = index === 1 ? 0.26 : index === 0 ? 0 : -0.26;
    drawPortrait(portrait, player.avatar, angle, player.color);

    const step = document.createElement('div');
    step.className = 'step';
    step.textContent = ['1r', '2n', '3r', '4t'][player.rank - 1];
    const name = document.createElement('strong');
    name.textContent = player.name;
    name.style.setProperty('--player-color', player.color);
    const points = document.createElement('span');
    points.textContent = player.score + ' pts';
    const platform = document.createElement('div');
    platform.className = 'platform';
    platform.append(portrait, step);
    const prize = document.createElement('small');
    prize.className = 'coins';
    prize.textContent = '+' + player.coins;
    prize.setAttribute('aria-label', player.coins + ' monedes guanyades');
    place.append(platform, name, points, prize);
    return place;
  }));
  byId('replay').hidden = !host || (!state.solo && state.players.length < 2);
}

function showInteraction(player) {
  const hint = byId('pickup');
  const touch = matchMedia('(pointer: coarse)').matches;
  const station = nearestStation(STATIONS[state.map], player);
  const item = nearestCrop(state.items, player.collected, player.x, player.z);
  const actionText = station?.inReach ? 'Guarda' : 'Recull';
  byId('key-action').textContent = actionText;
  byId('touch-pick').textContent = actionText;
  hint.hidden = !item && !station;
  hint.classList.toggle('delivery', Boolean(station && (!item || station.inReach)));
  const info = MAPS[state.map];
  if (station?.inReach) {
    hint.textContent = (touch ? 'Guarda' : 'E · Guarda') + ' · ' + info.items[station.type].name;
  } else if (item) {
    hint.textContent = info.items[item.type].name + (touch ? ' a l’abast' : ' · Recull amb E');
  } else if (station) {
    const direction = Math.round(Math.atan2(station.dz, station.dx) / (Math.PI / 4));
    const arrow = '→↘↓↙←↖↑↗'[(direction + 8) % 8];
    hint.textContent = arrow + ' ' + info.station + ' · ' + info.items[station.type].name
      + ' · ' + Math.ceil(station.distance) + ' m';
  }
}

function render() {
  const lobby = state?.phase === 'lobby';
  const voting = state?.phase === 'voting';
  const game = Boolean(state && !lobby && !voting);
  const finished = state?.phase === 'finished';
  document.body.classList.toggle('finished', finished);
  byId('final').hidden = !finished;
  byId('controls').hidden = state?.phase !== 'playing';
  byId('result').hidden = state?.phase !== 'between';
  byId('voting').hidden = !voting;
  document.body.classList.toggle('voting', voting);
  byId('welcome').hidden = Boolean(state);
  byId('lobby').hidden = !lobby;
  byId('hud').hidden = !game;
  byId('room-actions').hidden = !state;
  byId('copy').hidden = finished || voting || Boolean(state?.solo);
  byId('solo-badge').hidden = !state?.solo;
  document.body.classList.toggle('in-game', game);
  const timer = byId('timer');
  timer.hidden = !(voting && !state.solo) && state?.phase !== 'playing' && !(state?.phase === 'between' && !state.winner);
  if (!timer.hidden) {
    const time = '00:' + String(state.secondsLeft).padStart(2, '0');
    if (timer.textContent !== time) timer.textContent = time;
    timer.classList.toggle('urgent', state.secondsLeft <= 5);
  }
  if (!state) return;

  const me = state.players.find(player => player.id === session.id);
  const host = state.host === session.id;
  if (me && state.phase === 'playing') showInteraction(me);

  // Les posicions canvien sovint. Només reconstruïm les llistes quan en canvia el contingut.
  const nextUi = JSON.stringify([state.code, state.host, state.map, state.phase, state.round, state.targets, state.winner,
    state.players.map(({ id, name, score, collected, delivered, vote }) => [id, name, score, collected, delivered, vote])]);
  if (nextUi === uiKey) return;
  uiKey = nextUi;
  byId('copy').textContent = state.code;
  if (finished) {
    renderPodium(host);
    return;
  }
  if (voting) {
    renderVote(me);
    return;
  }
  if (lobby) {
    byId('player-count').textContent = `${state.players.length} / 4`;
    playerList(byId('roster'), state.players, false);
    byId('start').hidden = !host;
    byId('start').disabled = state.players.length < 2;
    byId('lobby-hint').textContent = state.players.length < 2 ? 'Calen almenys dos jugadors.'
      : host ? '' : 'L’amfitrió obrirà la votació.';
    return;
  }

  byId('basket-title').textContent = MAPS[state.map].goal;
  byId('round').textContent = `Ronda ${state.round} · ${me.delivered.length}/${state.targets.length} guardats`;
  byId('targets').replaceChildren(...state.targets.map(type => {
    const item = document.createElement('li');
    const icon = document.createElement('span');
    const name = document.createElement('span');
    const done = me.delivered.includes(type);
    const carrying = me.collected.includes(type) && !done;
    icon.className = 'icon';
    icon.setAttribute('aria-hidden', 'true');
    if (done) icon.textContent = '✓';
    else icon.append(cropIcon(type));
    name.textContent = MAPS[state.map].items[type].name;
    if (carrying) {
      item.className = 'carrying';
      name.textContent = '↑ ' + name.textContent;
      item.setAttribute('aria-label', name.textContent + ' a la cistella');
    }
    if (done) {
      item.className = 'done';
      item.setAttribute('aria-label', `${MAPS[state.map].items[type].name} guardat`);
    }
    item.append(icon, name);
    return item;
  }));
  playerList(byId('scores'), [...state.players].sort((a, b) => b.score - a.score), true);

  if (state.winner) {
    byId('winner').textContent = `Guanya ${state.winner}!`;
    byId('result-detail').textContent = '+5 punts · La ronda següent començarà de seguida.';
  } else {
    byId('winner').textContent = 'Temps esgotat!';
    byId('result-detail').textContent = 'Ronda sense punts. La següent començarà de seguida.';
  }
}

function reset() {
  stream?.close();
  sessionStorage.removeItem(sessionKey);
  session = null;
  state = null;
  uiKey = null;
  refreshBalance();
  movement.clear();
  render();
}

function connect(details) {
  session = details;
  sessionStorage.setItem(sessionKey, JSON.stringify(details));
  stream?.close();
  stream = new EventSource(`/events?${new URLSearchParams({ code: details.code, token: details.token })}`);
  stream.onmessage = event => {
    const next = JSON.parse(event.data);
    const roundChanged = next.phase !== state?.phase || next.round !== state?.round;
    state = next;
    render();
    if (roundChanged && movement.size) sendMovement();
  };
  stream.addEventListener('expired', () => { reset(); notice('La sala ha caducat. Pots crear-ne una de nova.'); });
  stream.onerror = () => notice('S’ha perdut la connexió. Intentant reconnectar…');
}

const avatarKey = 'collect.avatar';
const wardrobe = byId('wardrobe');
const appearance = byId('appearance');
let avatar = normalizeAvatar();
let angle = 0;
try {
  avatar = normalizeAvatar(JSON.parse(localStorage.getItem(avatarKey)));
} catch {
  // Es pot jugar també amb l’emmagatzematge del navegador desactivat.
}

for (const [group, options] of Object.entries({ animal: CHARACTERS, accessory: ACCESSORIES, outfit: OUTFITS })) {
  for (const [key, name] of Object.entries(options)) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    const tile = document.createElement('span');
    radio.type = 'radio';
    radio.name = group;
    radio.value = key;
    radio.setAttribute('aria-label', name);
    tile.textContent = name;
    label.append(radio, tile);
    byId(group).append(label);
  }
}

function selection() {
  return normalizeAvatar(Object.fromEntries(new FormData(appearance)));
}

function previewAvatar() {
  const character = selection();
  byId('fur').querySelector('legend').textContent = Object.hasOwn(HUMANS, character.animal)
    ? 'Color dels cabells' : 'Color del personatge';
  drawPortrait(byId('portrait'), character, angle);
}

const setColor = colorWheel(previewAvatar);

byId('customize').addEventListener('click', () => {
  for (const [group, value] of Object.entries(avatar)) {
    if (group !== 'fur') appearance.elements.namedItem(group).value = value;
  }
  angle = -0.15;
  setColor(avatar.fur);
  wardrobe.showModal();
});
appearance.addEventListener('change', previewAvatar);
for (const [id, direction] of [['turn-left', -1], ['turn-right', 1]]) {
  byId(id).addEventListener('click', () => {
    angle += direction * Math.PI / 4;
    previewAvatar();
  });
}
byId('cancel-avatar').addEventListener('click', () => wardrobe.close());
appearance.addEventListener('submit', event => {
  event.preventDefault();
  avatar = selection();
  wardrobe.close();
  try {
    localStorage.setItem(avatarKey, JSON.stringify(avatar));
  } catch {
    notice('El personatge només es conservarà en aquesta pestanya.');
  }
});

entry.addEventListener('submit', async event => {
  event.preventDefault();
  const button = event.submitter ?? entry.querySelector('[value="create"]');
  const name = byId('name').value.trim();
  const code = codeInput.value.trim();
  if (button.value === 'join' && code.length !== 5) { notice('Escriu el codi de cinc caràcters.'); codeInput.focus(); return; }
  if (button.disabled || session) return;
  const buttons = [...entry.querySelectorAll('button')];
  buttons.forEach(item => { item.disabled = true; });
  try {
    const identity = await credentials();
    connect(await post('/room', { mode: button.value, name, code, avatar, ...identity }));
  }
  catch (error) { notice(error.message); }
  finally { buttons.forEach(item => { item.disabled = false; }); }
});

for (const id of ['start', 'replay']) {
  byId(id).addEventListener('click', () => action('start').catch(error => notice(error.message)));
}
byId('leave').addEventListener('click', async () => {
  try { await action('leave'); }
  catch (error) { notice(error.message); }
  reset();
});
byId('copy').addEventListener('click', async () => {
  const link = new URL('/', location.href);
  link.searchParams.set('sala', session.code);
  try { await navigator.clipboard.writeText(link.href); notice('Enllaç de la sala copiat.'); }
  catch { notice(`Comparteix el codi de sala ${session.code}.`); }
});

function sendMovement() {
  if (!session || state?.phase !== 'playing') return;
  const has = (letter, arrow) => movement.has(letter) || movement.has(arrow);
  const horizontal = Number(has('d', 'arrowright')) - Number(has('a', 'arrowleft'));
  const vertical = Number(has('s', 'arrowdown')) - Number(has('w', 'arrowup'));
  const dx = horizontal;
  const dz = vertical;
  action('move', { dx, dz, sequence: ++sequence }).catch(() => {});
}

function pick() {
  if (!session || state?.phase !== 'playing') return;
  const me = state.players.find(player => player.id === session.id);
  if (!me) return;
  action(nearestStation(STATIONS[state.map], me)?.inReach ? 'deliver' : 'collect').catch(error => notice(error.message));
}

function updateKey(key, pressed) {
  if (movement.has(key) === pressed) return;
  if (pressed) movement.add(key);
  else movement.delete(key);
  sendMovement();
}

window.addEventListener('keydown', event => {
  if (state?.phase !== 'playing' || event.altKey || event.ctrlKey || event.metaKey) return;
  const key = event.key.toLowerCase();
  if (keys.has(key)) { event.preventDefault(); updateKey(key, true); }
  if (key === 'e' && !event.repeat) pick();
});
window.addEventListener('keyup', event => updateKey(event.key.toLowerCase(), false));
window.addEventListener('blur', () => { movement.clear(); sendMovement(); });
setInterval(() => { if (movement.size) sendMovement(); }, 380);

for (const button of document.querySelectorAll('[data-key]')) {
  button.addEventListener('pointerdown', event => {
    button.setPointerCapture(event.pointerId);
    updateKey(button.dataset.key, true);
  });
  button.addEventListener('lostpointercapture', () => updateKey(button.dataset.key, false));
}
byId('touch-pick').addEventListener('click', pick);

const invitedCode = new URLSearchParams(location.search).get('sala')?.trim().toUpperCase().slice(0, 5);
if (invitedCode) codeInput.value = invitedCode;
try {
  const saved = JSON.parse(sessionStorage.getItem(sessionKey));
  if (saved && (!invitedCode || saved.code === invitedCode)) connect(saved);
} catch { sessionStorage.removeItem(sessionKey); }
// Logotip de set files, dibuixat píxel a píxel.
function drawLogo() {
  const letters = {
    C: [15, 16, 16, 16, 16, 16, 15],
    O: [14, 17, 17, 17, 17, 17, 14],
    L: [16, 16, 16, 16, 16, 16, 31],
    E: [31, 16, 16, 30, 16, 16, 31],
    T: [31, 4, 4, 4, 4, 4, 4],
  };
  const ctx = byId('logo').getContext('2d');
  for (const offset of [4, 2, 0]) {
    [...'COLLECT'].forEach((letter, i) => {
      letters[letter].forEach((bits, row) => {
        ctx.fillStyle = offset === 4 ? '#2d143e' : offset === 2 ? '#b03773'
          : ['#fffde1','#ffefaa','#ffe092','#ffca86','#ffaf83','#ff947e','#ff8093'][row];
        for (let col = 0; col < 5; col++) {
          if (bits & (16 >> col)) ctx.fillRect(1+i*12+col*2+Math.floor((6-row)/2),row*2+offset,3,2);
        }
      });
    });
  }
}

drawLogo();
const accountsReady = startAccounts(notice).catch(() => notice('No s’ha pogut carregar Firebase. Pots jugar com a convidat.'));
accountsReady.then(() => {
  document.addEventListener('collect-account', refreshBalance);
  window.addEventListener('focus', () => { if (!session) refreshBalance(); });
  refreshBalance();
});
createScene(byId('farm'), () => ({ state, id: session?.id, avatar }));
