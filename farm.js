export const LIMIT = 36;
export function makeLobby() {
  return { limit:8, furniture:[
    { kind:'shelf', x:-6.5,z:-5,w:2,d:4 },
    { kind:'shelf', x:6.5,z:-5,w:2,d:4 },
    { kind:'crate', x:-6,z:4,w:2,d:2 },
    { kind:'crate', x:6,z:4,w:2,d:2 },
    { kind:'crate', x:2,z:-6,w:2,d:2 },
  ] };
}
export const LOOP = 23;
export const REACH = 1.8;
export const DELIVERY_RADIUS = 2;
// Les dues files de retorn tenen un passadís central i un destí fix per tipus.
export function nearestStation(stations, player) {
  let nearest;
  for (const { type, x, z } of stations) {
    if (!player.collected.includes(type) || player.delivered.includes(type)) continue;
    const dx = x - player.x;
    const dz = z - player.z;
    const distance = Math.hypot(dx, dz);
    if (!nearest || distance < nearest.distance) {
      nearest = { type, dx, dz, distance, inReach: distance <= DELIVERY_RADIUS };
    }
  }
  return nearest;
}

export const GOAL = 50;
export const COLORS = ['#fa5479', '#55ffc4', '#be8dff', '#ffc254'];
export const HUMANS = { man: 'Home', woman: 'Dona', unisex: 'Unisex' };
export const CHARACTERS = {
  cat: 'Gat', dog: 'Gos', turtle: 'Tortuga', hamster: 'Hàmster', ...HUMANS,
};
export const ACCESSORIES = {
  none: 'Cap', straw: 'Barret de palla', cap: 'Gorra',
  helmet: 'Casc de construcció', glasses: 'Ulleres amb bigoti',
};
export const OUTFITS = {
  farmer: 'Roba de granger', flowers: 'Vestit amb flors',
  overalls: 'Camisa groga amb granota blava', smile: 'Samarreta amb cara',
};

export const AURAS = { none:'Cap' };
export const PETS = { none:'Cap' };
export const SHOP = {
  spider: { group:'pet', price:20 },
  kitten: { group:'pet', price:25 },
  puppy: { group:'pet', price:25 },
  mouse: { group:'pet', price:20 },
  bird: { group:'pet', price:30 },
  cloud: { group:'pet', price:40 },
  bear: { group:'pet', price:35 },
  pigeon: { group:'pet', price:25 },
  duck: { group:'pet', price:30 },
  chicken: { group:'pet', price:25 },
  sheep: { group:'pet', price:35 },
  mint: { group:'aura', price:10, color:'#58ffbf' },
  coral: { group:'aura', price:10, color:'#ff647f' },
  sky: { group:'aura', price:10, color:'#55ccff' },
  violet: { group:'aura', price:10, color:'#ce84ff' },
  stars: { group:'aura', price:30, color:'#ffde62' },
  leaves: { group:'aura', price:25, color:'#a3ee55' },
  sailor: { group:'outfit', price:15 },
  heart: { group:'outfit', price:20 },
  bolt: { group:'outfit', price:20 },
  banana: { group:'outfit', price:40 },
  frog: { group:'accessory', price:25 },
  butterfly: { group:'accessory', price:45 },
  angel: { group:'accessory', price:50 },
};
for (const [key, {group}] of Object.entries(SHOP)) {
  const options = { pet:PETS, aura:AURAS, accessory:ACCESSORIES, outfit:OUTFITS }[group];
  options[key] = key;
}

export function ownedAvatar(value, owned) {
  const avatar = normalizeAvatar(value);
  const defaults = normalizeAvatar();
  for (const group of ['outfit','accessory','aura','pet']) {
    const key = avatar[group];
    if (Object.hasOwn(SHOP,key) && !owned.includes(key)) avatar[group] = defaults[group];
  }
  return avatar;
}

// La mateixa validació s’aplica a les preferències desades i als missatges de xarxa.
export function normalizeAvatar(value) {
  const valid = (choices, key) => typeof key === 'string' && Object.hasOwn(choices, key);
  return {
    pet: valid(PETS, value?.pet) ? value.pet : 'none',
    aura: valid(AURAS, value?.aura) ? value.aura : 'none',
    animal: valid(CHARACTERS, value?.animal) ? value.animal : 'cat',
    accessory: valid(ACCESSORIES, value?.accessory) ? value.accessory : 'none',
    outfit: valid(OUTFITS, value?.outfit) ? value.outfit : 'farmer',
    fur: typeof value?.fur === 'string' && /^#[0-9a-f]{6}$/i.test(value.fur)
      ? value.fur.toLowerCase() : '#ffdec0',
  };
}

export const CROPS = {
  carrot: { name: 'Pastanaga' },
  corn: { name: 'Panotxa' },
  apple: { name: 'Poma' },
  pumpkin: { name: 'Carabassa' },
  berry: { name: 'Maduixa' },
  flower: { name: 'Gira-sol' },
};

export const BOOKS = {
  red: { name: 'Vermell', color: '#ff4148' },
  blue: { name: 'Blau', color: '#4383ff' },
  green: { name: 'Verd', color: '#46ed88' },
  yellow: { name: 'Groc', color: '#ffe235' },
  purple: { name: 'Lila', color: '#b077ff' },
  pink: { name: 'Rosa', color: '#ff80c4' },
};

export const SWEETS = {
  donut: { name: 'Dònut' }, cake: { name: 'Pastís' },
  cookie: { name: 'Galeta' }, cupcake: { name: 'Magdalena' },
  flan: { name: 'Flam' }, macaron: { name: 'Macaró' },
};

export const LUNAR_ITEMS = {
  goldStar: { name: 'Estel daurat', color: '#ffce32', points: 5 },
  iceStar: { name: 'Estel blau', color: '#58caff', points: 6 },
  roseStar: { name: 'Estel rosa', color: '#ff669f', points: 4 },
  emerald: { name: 'Maragda', color: '#35efab' },
  amethyst: { name: 'Ametista', color: '#bd74ff' },
  ruby: { name: 'Robí', color: '#ff443a' },
};

export const MAPS = {
  farm: { name: 'Granja', goal: 'Collita', station: 'Caixa de collita', items: CROPS },
  library: { name: 'Biblioteca', goal: 'Llibres de colors', station: 'Prestatgeria', items: BOOKS },
  bakery: { name: 'Fleca', goal: 'Postres', station: 'Taulell de comandes', items: SWEETS },
  moon: { name: 'Lluna', goal: 'Estrelles i minerals', station: 'Plataforma lunar', items: LUNAR_ITEMS },
};

export const STATIONS = Object.fromEntries(Object.entries(MAPS).map(([map, info]) => {
  const stations = Object.keys(info.items).map((type, i) => ({
    type, x: (i % 3 - 1) * 5.5, z: i < 3 ? -2.6 : 2.6,
  }));
  return [map, stations];
}));

export const SPAWNS = [[-3, -3], [3, 3], [3, -3], [-3, 3]];

export function randomFrom(seed) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}

export function makeFarm(seed) {
  const random = randomFrom(seed);
  const side = random() < 0.5 ? -1 : 1;
  const barn = { x: (11 + Math.floor(random() * 5)) * side, z: -13, w: 8, d: 6 };
  const pond = { x: -14 * side, z: 10 + Math.floor(random() * 5), w: 9, d: 7 };
  const fields = [{ x: -13 * side, z: -13 }, { x: 13 * side, z: 13 }];
  for (const sign of [-1, 1]) {
    fields.push({ x: 30 * sign, z: -12 * sign }, { x: 12 * sign, z: 30 * sign });
  }
  const trees = [];
  const edge = LIMIT - 2;

  for (let i = 0; i < 300 && trees.length < 54; i++) {
    const x = Math.round(random() * 2 * edge - edge);
    const z = Math.round(random() * 2 * edge - edge);
    if (Math.abs(x) < 4 || Math.abs(z) < 4 || (Math.abs(x) < 9 && Math.abs(z) < 6)) continue;
    if (Math.abs(Math.abs(x) - LOOP) < 3 || Math.abs(Math.abs(z) - LOOP) < 3) continue;
    if (Math.abs(x - barn.x) < 3 && z < 0 && z > barn.z) continue;
    if ([barn, pond, ...fields].some(area => Math.abs(x - area.x) < 7 && Math.abs(z - area.z) < 6)) continue;
    if (trees.some(tree => Math.hypot(x - tree.x, z - tree.z) < 3.5)) continue;
    trees.push({ x, z, size: 0.85 + random() * 0.5 });
  }

  return { barn, pond, fields, trees };
}

// La geometria dels mobles és compartida pel servidor i la vista 3D.
export function makeLayout(map, seed) {
  const stations = STATIONS[map];
  if (map === 'farm') return { ...makeFarm(seed), stations };
  const random = randomFrom(seed);
  const furniture = [];
  if (map === 'moon') {
    furniture.push({ kind:'base', x:0, z:-14, w:6, d:4 });
    for (const [sx,sz] of SPAWNS) {
      const place = (kind,x,z,w,d) => furniture.push({
        kind, x:Math.sign(sx)*x, z:Math.sign(sz)*z, w, d,
      });
      place('rock', 9+random()*3, 8+random()*3, 2.6, 2);
      place('solar', 18, 5+random()*7, 4, 2);
      place('rover', 6+random()*7, 19, 3, 2.4);
      place('rock', 25+random()*6, 12+random()*5, 2.6, 2);
      place('solar', 12+random()*5, 29, 4, 2);
      place('rock', 26+random()*5, 26+random()*5, 2.6, 2);
    }
    return { furniture, stations };
  }
  for (const [sx, sz] of SPAWNS) {
    for (let i = 0; i < 3; i++) {
      for (let j = 0; j < 3; j++) {
        const x = Math.sign(sx) * (8 + i * 11 + Math.floor(random() * 3) - 1);
        const z = Math.sign(sz) * (8 + j * 11 + Math.floor(random() * 3) - 1);
        const kind = map === 'library'
          ? ((i + j) % 3 === 1 ? 'desk' : 'shelf')
          : ['counter', 'oven', 'table'][(i + 2*j) % 3];
        const [w,d] = { shelf:[7,1.5], desk:[4,2.4], counter:[6,2], oven:[3.6,3], table:[3,3] }[kind];
        furniture.push({ kind, x, z, w, d });
      }
    }
  }
  return { furniture, stations };
}

export function canWalk(farm, x, z, margin = 0.4) {
  if (Math.abs(x) > (farm.limit ?? LIMIT) || Math.abs(z) > (farm.limit ?? LIMIT)) return false;
  const inside = area => Math.abs(x - area.x) < area.w / 2 + margin && Math.abs(z - area.z) < area.d / 2 + margin;
  if (farm.stations?.some(station => Math.abs(x - station.x) < 1.1 + margin
    && Math.abs(z - station.z + 1) < 0.45 + margin)) return false;
  if (farm.furniture) return !farm.furniture.some(inside);
  return !inside(farm.barn) && !inside(farm.pond)
    && !farm.trees.some(tree => Math.hypot(x - tree.x, z - tree.z) < tree.size * 0.48 + margin);
}

export function nearestCrop(items, collected, x, z) {
  let closest;
  let distance = REACH;
  for (const item of items) {
    if (collected.includes(item.type)) continue;
    const nextDistance = Math.hypot(item.x - x, item.z - z);
    if (nextDistance <= distance) {
      closest = item;
      distance = nextDistance;
    }
  }
  return closest;
}
