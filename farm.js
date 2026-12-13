export const LIMIT = 23;
export const REACH = 1.8;
export const GOAL = 50;
export const COLORS = ['#e58049', '#428e83', '#aa75bd', '#e1ae48'];
export const CROPS = {
  carrot: { name: 'Pastanaga', icon: '🥕' },
  corn: { name: 'Panotxa', icon: '🌽' },
  apple: { name: 'Poma', icon: '🍎' },
  pumpkin: { name: 'Carabassa', icon: '🎃' },
  berry: { name: 'Maduixa', icon: '🍓' },
  flower: { name: 'Gira-sol', icon: '🌻' },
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
  const barn = { x: 13 * side, z: -13, w: 8, d: 6 };
  const pond = { x: -14 * side, z: 12, w: 9, d: 7 };
  const fields = [{ x: -13 * side, z: -13 }, { x: 13 * side, z: 13 }];
  const trees = [];

  for (let i = 0; i < 50 && trees.length < 20; i++) {
    const x = Math.round(random() * 42 - 21);
    const z = Math.round(random() * 42 - 21);
    if (Math.abs(x) < 4 || Math.abs(z) < 4) continue;
    if ([barn, pond, ...fields].some(area => Math.abs(x - area.x) < 7 && Math.abs(z - area.z) < 6)) continue;
    if (trees.some(tree => Math.hypot(x - tree.x, z - tree.z) < 3.5)) continue;
    trees.push({ x, z, size: 0.85 + random() * 0.5 });
  }

  return { barn, pond, fields, trees };
}

export function canWalk(farm, x, z, margin = 0.4) {
  if (Math.abs(x) > LIMIT || Math.abs(z) > LIMIT) return false;
  const inside = area => Math.abs(x - area.x) < area.w / 2 + margin && Math.abs(z - area.z) < area.d / 2 + margin;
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
