export const LIMIT = 36;
export const LOOP = 23;
export const REACH = 1.8;
export const DELIVERY_RADIUS = 2;
export const STATIONS = [
  { x: 0, z: 0 }, { x: LOOP, z: 0 }, { x: -LOOP, z: 0 },
  { x: 0, z: LOOP }, { x: 0, z: -LOOP },
];

export function nearestStation(x, z) {
  let nearest;
  for (const station of STATIONS) {
    const dx = station.x - x;
    const dz = station.z - z;
    const distance = Math.hypot(dx, dz);
    if (!nearest || distance < nearest.distance) {
      nearest = { dx, dz, distance, inReach: distance <= DELIVERY_RADIUS };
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

// La mateixa validació s’aplica a les preferències desades i als missatges de xarxa.
export function normalizeAvatar(value) {
  const valid = (choices, key) => typeof key === 'string' && Object.hasOwn(choices, key);
  return {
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

export const MAPS = {
  farm: { name: 'Granja', goal: 'Collita', station: 'Caixa de collita', items: CROPS },
  library: { name: 'Biblioteca', goal: 'Llibres de colors', station: 'Bústia de retorn', items: BOOKS },
  bakery: { name: 'Fleca', goal: 'Postres', station: 'Taulell de comandes', items: SWEETS },
};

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
    if (Math.abs(x) < 4 || Math.abs(z) < 4) continue;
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
  if (map === 'farm') return makeFarm(seed);
  const random = randomFrom(seed);
  const furniture = [];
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
  return { furniture };
}

export function canWalk(farm, x, z, margin = 0.4) {
  if (Math.abs(x) > LIMIT || Math.abs(z) > LIMIT) return false;
  const inside = area => Math.abs(x - area.x) < area.w / 2 + margin && Math.abs(z - area.z) < area.d / 2 + margin;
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
