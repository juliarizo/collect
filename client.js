import { setupAudio } from './audio.js';
import { startAccounts, accountToken } from './auth.js';
import { colorWheel } from './color.js';
import { PETS, SHOP, AURAS, ownedAvatar, CHARACTERS, HUMANS, ACCESSORIES, OUTFITS, MAPS, STATIONS, nearestCrop, nearestStation, normalizeAvatar } from './farm.js';
import {
  t, applyTranslations, getLanguage, setLanguage, onLanguageChange,
  itemName, mapName, mapGoal, stationName,
} from './i18n.js';
import { drawPet, drawTrail, createScene, cropIcon, drawPortrait, mapPreview } from './scene.js';

const byId = id => document.getElementById(id);
const updateAudio = setupAudio();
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

function problem(error) {
  return error.code ? t(error.code) : error.message;
}

async function post(path, body) {
  const response = await fetch(path, {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) {
    const error = new Error(result.error);
    error.code = result.code;
    throw error;
  }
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
    syncStore(result, Boolean(identity.guestId));
    wallet.title = identity.guestId ? t('wallet.guestTitle') : t('wallet.accountTitle');
  } catch {
    if (request !== balanceRequest) return;
    coins = null;
    if (shop.open) renderShop();
    wallet.textContent = t('wallet.unavailable');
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
    name.textContent = player.id === session.id ? t('lobby.you', { name: player.name }) : player.name;
    detail.textContent = withScores ? t('hud.points', { n: player.score }) : state.host === player.id ? t('lobby.host') : '';
    row.append(dot, name, detail);
    return row;
  }));
}

function renderVote(me) {
  const list = byId('maps');
  if (!list.childElementCount) {
    for (const map of Object.keys(MAPS)) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'card';
      button.dataset.map = map;
      const picture = document.createElement('canvas');
      picture.setAttribute('aria-hidden','true');
      const title = document.createElement('strong');
      title.textContent = mapName(map);
      const goal = document.createElement('span');
      goal.textContent = mapGoal(map);
      const votes = document.createElement('small');
      button.append(picture,title,goal,votes);
      button.onclick = () => action('vote', { map }).catch(error => notice(problem(error)));
      list.append(button);
      mapPreview(picture,map);
    }
  }
  for (const button of list.children) {
    const map = button.dataset.map;
    const count = state.players.filter(player => player.vote === map).length;
    button.setAttribute('aria-pressed',String(me.vote === map));
    button.querySelector('strong').textContent = mapName(map);
    button.querySelector('span').textContent = mapGoal(map);
    button.querySelector('small').textContent = state.solo ? t('vote.playHere') :
      (me.vote === map ? '✓ ' : '') + (count === 1 ? t('vote.one', { n: count }) : t('vote.many', { n: count }));
  }
  byId('vote-title').textContent = state.solo ? t('vote.soloTitle') : t('vote.title');
  const total = state.players.filter(player => player.vote).length;
  byId('vote-status').textContent = state.solo ? t('vote.soloStatus')
    : t('vote.status', { voted: total, total: state.players.length });
  byId('vote-help').textContent = state.solo ? t('vote.soloHelp') : t('vote.help');
}

function renderPodium(host) {
  const podium = byId('podium');
  byId('final-title').textContent = t('result.winner', { name: state.winner });
  podium.replaceChildren(...state.standings.map((player, index) => {
    const place = document.createElement('li');
    place.dataset.rank = player.rank;
    const portrait = document.createElement('canvas');
    portrait.setAttribute('aria-hidden', 'true');
    const angle = index === 1 ? 0.26 : index === 0 ? 0 : -0.26;
    drawPortrait(portrait, player.avatar, angle, player.color);

    const step = document.createElement('div');
    step.className = 'step';
    step.textContent = player.rank;
    step.setAttribute('aria-hidden','true');
    place.setAttribute('aria-label', t('final.rank' + player.rank) + ' · ' + player.name);
    const name = document.createElement('strong');
    name.textContent = player.name;
    name.title = player.name;
    name.style.setProperty('--player-color', player.color);
    const points = document.createElement('span');
    points.textContent = t('hud.points', { n: player.score });
    const platform = document.createElement('div');
    platform.className = 'platform';
    platform.append(portrait, step);
    const prize = document.createElement('small');
    prize.className = 'coins';
    prize.textContent = '+' + player.coins;
    prize.setAttribute('aria-label', t('final.coins', { n: player.coins }));
    const stats = document.createElement('div');
    stats.className = 'podium-stats';
    stats.append(name, points, prize);
    place.append(platform, stats);
    return place;
  }));
  byId('replay').hidden = !host || (!state.solo && state.players.length < 2);
}

function showInteraction(player) {
  const hint = byId('pickup');
  const touch = matchMedia('(pointer: coarse)').matches;
  const station = nearestStation(STATIONS[state.map], player);
  const item = nearestCrop(state.items, player.collected, player.x, player.z);
  const actionText = station?.inReach ? t('hud.deliver') : t('hud.collect');
  byId('key-action').textContent = actionText;
  byId('touch-pick').textContent = actionText;
  hint.hidden = !item && !station;
  hint.classList.toggle('delivery', Boolean(station && (!item || station.inReach)));
  if (station?.inReach) {
    hint.textContent = t(touch ? 'hud.deliverTouch' : 'hud.deliverKeyboard', { item: itemName(station.type) });
  } else if (item) {
    hint.textContent = t(touch ? 'hud.pickupTouch' : 'hud.pickupKeyboard', { item: itemName(item.type) });
  } else if (station) {
    const direction = Math.round(Math.atan2(station.dz, station.dx) / (Math.PI / 4));
    const arrow = '→↘↓↙←↖↑↗'[(direction + 8) % 8];
    hint.textContent = t('hud.direction', {
      arrow, station: stationName(state.map), item: itemName(station.type),
      distance: Math.ceil(station.distance),
    });
  }
}

function render() {
  const lobby = state?.phase === 'lobby';
  const voting = state?.phase === 'voting';
  const game = Boolean(state && !lobby && !voting);
  const finished = state?.phase === 'finished';
  document.body.classList.toggle('finished', finished);
  byId('final').hidden = !finished;
  byId('controls').hidden = !lobby && state?.phase !== 'playing';
  document.body.classList.toggle('in-lobby',lobby);
  if (lobby) byId('pickup').hidden = true;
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
    byId('lobby').querySelector('.eyebrow').hidden = state.solo;
    byId('lobby').querySelector('[data-i18n="lobby.share"]').hidden = state.solo;
    byId('player-count').textContent = state.solo ? '1 / 1' : `${state.players.length} / 4`;
    playerList(byId('roster'), state.players, false);
    byId('start').hidden = !host;
    const needsPlayers = !state.solo && state.players.length < 2;
    byId('start').disabled = needsPlayers;
    byId('lobby-hint').textContent = needsPlayers ? t('lobby.needTwo')
      : host ? '' : t('lobby.hostWillVote');
    return;
  }

  byId('basket-title').textContent = mapGoal(state.map);
  byId('round').textContent = t('hud.round', {
    round: state.round, done: me.delivered.length, total: state.targets.length,
  });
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
    name.textContent = itemName(type);
    if (carrying) {
      item.className = 'carrying';
      name.textContent = '↑ ' + name.textContent;
      item.setAttribute('aria-label', `${name.textContent} ${t('hud.inBasket')}`);
    }
    if (done) {
      item.className = 'done';
      item.setAttribute('aria-label', t('hud.deliveredAria', { item: itemName(type) }));
    }
    item.append(icon, name);
    return item;
  }));
  playerList(byId('scores'), [...state.players].sort((a, b) => b.score - a.score), true);

  if (state.winner) {
    byId('winner').textContent = t('result.winner', { name: state.winner });
    byId('result-detail').textContent = t('result.points');
  } else {
    byId('winner').textContent = t('result.timeout');
    byId('result-detail').textContent = t('result.noPoints');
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
    updateAudio(state, next, details.id);
    state = next;
    render();
    if (roundChanged && movement.size) sendMovement();
  };
  stream.addEventListener('expired', () => { reset(); notice(t('notice.expired')); });
  stream.onerror = () => notice(t('notice.connection'));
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

for (const [group, options] of Object.entries({ animal: CHARACTERS, pet: PETS, aura: AURAS, accessory: ACCESSORIES, outfit: OUTFITS })) {
  for (const key of Object.keys(options)) {
    const label = document.createElement('label');
    const radio = document.createElement('input');
    const tile = document.createElement('span');
    const prefix = group === 'animal' ? 'character' : group;
    radio.type = 'radio';
    radio.name = group;
    radio.value = key;
    radio.dataset.i18nAriaLabel = `${prefix}.${key}`;
    tile.dataset.i18n = `${prefix}.${key}`;
    if (Object.hasOwn(SHOP,key)) label.hidden = radio.disabled = true;
    label.append(radio, tile);
    byId(group).append(label);
  }
}
applyTranslations(byId('wardrobe'));

function selection() {
  return normalizeAvatar(Object.fromEntries(new FormData(appearance)));
}

function previewAvatar() {
  const character = selection();
  byId('fur').querySelector('legend').textContent = t(Object.hasOwn(HUMANS, character.animal)
    ? 'wardrobe.hairColor' : 'wardrobe.furColor');
  drawPortrait(byId('portrait'), character, angle);
}

const setColor = colorWheel(previewAvatar);

byId('customize').addEventListener('click', () => {
  for (const [group, value] of Object.entries(ownedAvatar(avatar,owned))) {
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
  wardrobe.close();
  saveAvatar(selection());
});

function saveAvatar(next) {
  avatar = ownedAvatar(next, owned);
  try {
    localStorage.setItem(avatarKey, JSON.stringify(avatar));
  } catch {
    notice(t('wardrobe.onlyTab'));
  }
}

entry.addEventListener('submit', async event => {
  event.preventDefault();
  const button = event.submitter ?? entry.querySelector('[value="create"]');
  const name = byId('name').value.trim() || (button.value === 'solo' ? t('default.name') : '');
  const code = codeInput.value.trim();
  if (button.value === 'join' && code.length !== 5) { notice(t('notice.codeLength')); codeInput.focus(); return; }
  if (button.disabled || session) return;
  const buttons = [...entry.querySelectorAll('button')];
  buttons.forEach(item => { item.disabled = true; });
  try {
    const identity = await credentials();
    connect(await post('/room', { mode: button.value, name, code, avatar: ownedAvatar(avatar,owned), ...identity }));
  }
  catch (error) { notice(problem(error)); }
  finally { buttons.forEach(item => { item.disabled = false; }); }
});

byId('return-lobby').addEventListener('click', () => {
  action('lobby').catch(error => notice(problem(error)));
});

for (const id of ['start', 'replay']) {
  byId(id).addEventListener('click', () => action('start').catch(error => notice(problem(error))));
}
byId('leave').addEventListener('click', async () => {
  try { await action('leave'); }
  catch (error) { notice(problem(error)); }
  reset();
});
byId('copy').addEventListener('click', async () => {
  const link = new URL('/', location.href);
  link.searchParams.set('sala', session.code);
  try { await navigator.clipboard.writeText(link.href); notice(t('notice.copied')); }
  catch { notice(t('notice.shareCode', { code: session.code })); }
});

// Selector d’idioma: desa la preferència i torna a pintar els textos dinàmics.
const languageButton = byId('language-button');
const languageMenu = byId('language-menu');

function syncLanguageButton() {
  byId('language-code').textContent = getLanguage().toUpperCase();
  for (const option of languageMenu.querySelectorAll('[data-lang]')) {
    option.setAttribute('aria-checked', String(option.dataset.lang === getLanguage()));
  }
}

function closeLanguageMenu() {
  languageMenu.hidden = true;
  languageButton.setAttribute('aria-expanded', 'false');
}

languageButton.addEventListener('click', event => {
  event.stopPropagation();
  const opening = languageMenu.hidden;
  languageMenu.hidden = !opening;
  languageButton.setAttribute('aria-expanded', String(opening));
  if (opening) languageMenu.querySelector('[aria-checked="true"]')?.focus();
});

languageMenu.addEventListener('keydown', event => {
  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
  event.preventDefault();
  const options = [...languageMenu.querySelectorAll('[data-lang]')];
  const index = options.indexOf(document.activeElement);
  const next = event.key === 'Home' ? 0 : event.key === 'End' ? options.length - 1
    : (index + (event.key === 'ArrowDown' ? 1 : -1) + options.length) % options.length;
  options[next].focus();
});

document.addEventListener('click', event => {
  if (!event.target.closest('#language')) closeLanguageMenu();
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !languageMenu.hidden) {
    closeLanguageMenu();
    languageButton.focus();
  }
});

for (const option of languageMenu.querySelectorAll('[data-lang]')) {
  option.addEventListener('click', () => {
    setLanguage(option.dataset.lang);
    closeLanguageMenu();
    languageButton.focus();
  });
}

onLanguageChange(() => {
  uiKey = null;
  syncLanguageButton();
  render();
  previewAvatar();
  refreshBalance();
});
syncLanguageButton();
applyTranslations();

function sendMovement() {
  if (!session || !['lobby','playing'].includes(state?.phase)) return;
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
  action(nearestStation(STATIONS[state.map], me)?.inReach ? 'deliver' : 'collect').catch(error => notice(problem(error)));
}

function updateKey(key, pressed) {
  if (movement.has(key) === pressed) return;
  if (pressed) movement.add(key);
  else movement.delete(key);
  sendMovement();
}

window.addEventListener('keydown', event => {
  if (event.target.closest?.('#sound-panel')) return;
  if (!['lobby','playing'].includes(state?.phase) || event.altKey || event.ctrlKey || event.metaKey) return;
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
const accountsReady = startAccounts(notice).catch(() => notice(t('notice.firebase')));
accountsReady.then(() => {
  document.addEventListener('collect-account', () => {
    shop.close();
    wardrobe.close();
    syncStore({balance:null,owned:[]},false);
    refreshBalance();
  });
  window.addEventListener('focus', () => { if (!session && !buying) refreshBalance(); });
  refreshBalance();
});
createScene(byId('farm'), () => ({ state, id: session?.id, avatar: ownedAvatar(avatar,owned) }));

const shop = byId('shop');
const purchase = byId('purchase');
const tabs = byId('shop-tabs').querySelectorAll('button');
const products = byId('products');
let coins = null, owned = [], buying = false, selected = 'mint';

function syncStore(profile, guest) {
  coins = profile.balance;
  owned = profile.owned;
  byId('balance').textContent = coins === null ? '…' : t('wallet.coins',{ n:coins });
  byId('shop-guest').hidden = !guest;
  for (const [id, {group}] of Object.entries(SHOP)) {
    const input = byId(group).querySelector('input[value="' + id + '"]');
    input.disabled = input.parentElement.hidden = !owned.includes(id);
  }
  if (shop.open) renderShop();
}

function updateCheckout(message = '') {
  const {group,price} = SHOP[selected];
  const unlocked = owned.includes(selected);
  const equipped = unlocked && avatar[group] === selected;
  const missing = !unlocked && coins !== null && coins < price;
  for (const card of products.children) {
    card.setAttribute('aria-pressed',String(card.dataset.id === selected));
    card.disabled = buying;
  }
  for (const tab of tabs) tab.disabled = buying;
  byId('product-name').textContent = t(group+'.'+selected);
  purchase.disabled = buying || equipped || missing || coins === null;
  purchase.textContent = buying ? '…' : equipped ? t('shop.equipped')
    : unlocked ? t('shop.equip') : t('shop.buy',{ n:price });
  byId('shop-message').textContent = message || (coins === null ? t('wallet.unavailable')
    : missing ? t('shop.missing',{ n:price-coins }) : group === 'pet' ? t('shop.petHint') : group === 'aura' ? t('shop.trail') : '');
}

function renderShop() {
  const group = SHOP[selected].group;
  byId('shop-balance').textContent = coins === null ? '…' : t('wallet.coins',{ n:coins });
  for (const tab of tabs) tab.setAttribute('aria-pressed',String(tab.dataset.group === group));
  products.replaceChildren();
  for (const [id, item] of Object.entries(SHOP)) {
    if (item.group !== group) continue;
    const card = document.createElement('button');
    card.type = 'button';
    card.dataset.id = id;
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden','true');
    const name = document.createElement('span');
    name.textContent = t(group+'.'+id);
    const price = document.createElement('small');
    if (owned.includes(id)) {
      price.textContent = t(avatar[group] === id ? 'shop.equipped' : 'shop.owned');
    } else {
      price.className = 'coins';
      price.textContent = item.price;
    }
    const preview = { ...ownedAvatar(avatar,owned), aura:'none', pet:'none', [group]:id };
    if (group === 'aura') drawTrail(canvas,id);
    else if (group === 'pet') drawPet(canvas,id);
    else drawPortrait(canvas,preview,id === 'angel' || id === 'butterfly' ? 2.98 : -0.12);
    card.append(canvas,name,price);
    card.addEventListener('click', () => { selected = id; updateCheckout(); });
    products.append(card);
  }
  updateCheckout();
}

for (const tab of tabs) tab.addEventListener('click', () => {
  selected = Object.keys(SHOP).find(key=>SHOP[key].group === tab.dataset.group);
  renderShop();
});
byId('open-shop').addEventListener('click', () => {
  renderShop();
  shop.showModal();
  if (!buying) refreshBalance();
});
byId('close-shop').addEventListener('click', () => shop.close());
purchase.addEventListener('click', async () => {
  if (buying || coins === null) return;
  const id = selected;
  const {group,price} = SHOP[id];
  if (owned.includes(id)) {
    saveAvatar({...avatar,[group]:id});
    renderShop();
    return;
  }
  if (coins < price) return;
  const request = ++balanceRequest;
  buying = true;
  updateCheckout();
  let message = '';
  try {
    const identity = await credentials();
    if (request !== balanceRequest) return;
    const result = await post('/buy',{...identity,item:id});
    if (request !== balanceRequest) return;
    syncStore(result,Boolean(identity.guestId));
    if (owned.includes(id)) message = t('shop.bought');
  } catch (error) {
    message = problem(error);
  } finally {
    buying = false;
    if (shop.open) updateCheckout(message);
  }
});
