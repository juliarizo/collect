import { CROPS, LIMIT, makeFarm, randomFrom } from './farm.js';

const GRASS = ['#9eac60', '#a8b768', '#9baa5c', '#a2b065'];
const SOIL = ['#895936', '#98643d', '#a9754d'];
const SUNFLOWER = '#f9c74f';

// Cada model es construeix amb cares que tenen coordenades X, Y i Z.
function face(model, color, points) { model.push({ color, points }); }

function box(model, x, y, z, w, h, d, colors) {
  const left = x - w / 2, right = x + w / 2;
  const back = z - d / 2, front = z + d / 2, top = y + h;
  face(model, colors[0], [[left, top, back], [right, top, back], [right, top, front], [left, top, front]]);
  face(model, colors[1], [[right, y, back], [right, y, front], [right, top, front], [right, top, back]]);
  face(model, colors[2], [[left, y, front], [left, top, front], [right, top, front], [right, y, front]]);
}

function orb(model, x, y, z, w, h, d, colors) {
  const upper = [x, y + h, z], lower = [x, y - h * 0.65, z];
  const ring = Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4;
    return [x + Math.cos(angle) * w, y, z + Math.sin(angle) * d];
  });
  ring.forEach((point, i) => {
    const next = ring[(i + 1) % ring.length];
    face(model, colors[i % 3], [upper, point, next]);
    face(model, colors[2], [lower, next, point]);
  });
}

function flat(model, x, z, w, d, color, y = 0) {
  face(model, color, [[x-w/2,y,z-d/2], [x+w/2,y,z-d/2], [x+w/2,y,z+d/2], [x-w/2,y,z+d/2]]);
}

function treeModel(size) {
  const model = [];
  box(model, 0, 0, 0, 0.52 * size, 1.75 * size, 0.56 * size, SOIL);
  orb(model, 0, 2.45 * size, 0, 1.32 * size, 1.42 * size, 1.16 * size, ['#75953f', '#91ab4e', '#59783f']);
  orb(model, -0.62 * size, 1.95 * size, 0.27 * size, 0.68 * size, 0.69 * size, 0.67 * size, ['#94ae52', '#7f9b46', '#68843f']);
  return model;
}

function barnModel({ w, d }) {
  const model = [];
  box(model, 0, 0, 0, w + 0.4, 0.35, d + 0.4, ['#c5b88a', '#a99d76', '#b6a87c']);
  box(model, 0, 0.35, 0, w, 2.9, d, ['#b9563c', '#a44735', '#cd6146']);
  const left = -w / 2 - 0.2, right = w / 2 + 0.2, back = -d/2-0.25, front = d/2+0.25;
  face(model, '#754338', [[left,3.2,front], [0,5.25,front], [0,5.25,back], [left,3.2,back]]);
  face(model, '#9d5643', [[right,3.2,front], [right,3.2,back], [0,5.25,back], [0,5.25,front]]);
  face(model, '#e17652', [[left,3.2,front], [right,3.2,front], [0,5.25,front]]);
  box(model, 0, 0.35, front, 2.9, 2.45, 0.14, ['#f7d8a0', '#e3b57d', '#f7d8a0']);
  box(model, 0, 0.35, front + 0.1, 2.46, 2.23, 0.1, ['#762f28', '#762f28', '#853a2c']);
  box(model, 0, 0.35, front + 0.19, 0.1, 2.23, 0.08, ['#f7d8a0', '#f7d8a0', '#f7d8a0']);
  for (const x of [-2.7, 2.7]) {
    box(model, x, 1.35, front, 0.85, 0.78, 0.14, ['#f8dda3', '#e8b97c', '#efce95']);
    box(model, x, 1.48, front + 0.11, 0.61, 0.52, 0.1, ['#465b54', '#465b54', '#465b54']);
  }
  return model;
}

function cropModel(type) {
  const model = [];
  const green = ['#779941', '#69903d', '#496e36'];
  if (type === 'carrot') {
    orb(model, 0, 0.39, 0, 0.28, 0.14, 0.28, ['#f8a544', '#ff833a', '#dd592c']);
    orb(model, 0.12, 0.66, 0, 0.21, 0.19, 0.16, green);
  } else if (type === 'corn') {
    orb(model, 0, 0.38, 0, 0.33, 0.34, 0.34, green);
    orb(model, 0, 0.57, 0.12, 0.19, 0.36, 0.22, ['#ffe47a', '#f6bf43', '#dc9f32']);
  } else if (type === 'flower') {
    box(model, 0, 0, 0, 0.12, 0.74, 0.1, green);
    for (let i = 0; i < 8; i++) {
      orb(model, 0.26 * Math.cos(i * Math.PI/4), 0.77 + 0.26 * Math.sin(i * Math.PI/4), 0, 0.12, 0.13, 0.12, ['#ffda63', SUNFLOWER, '#d69a31']);
    }
    orb(model, 0, 0.77, 0.16, 0.2, 0.2, 0.14, SOIL);
  } else {
    const colors = {
      apple: ['#ff7460', '#e34f4b', '#a83837'],
      berry: ['#fa7791', '#e94c69', '#ac354e'],
      pumpkin: ['#ffb757', '#f28a3d', '#d46931'],
    }[type];
    orb(model, 0, 0.37, 0, 0.43, 0.33, 0.4, colors);
    orb(model, 0, 0.69, 0, 0.15, 0.15, 0.16, green);
  }
  return model;
}

function personModel(color, walking, time) {
  const model = [];
  const stride = walking ? Math.sin(time / 69) * 0.16 : 0;
  const bob = Math.abs(stride) * 0.56;
  const trousers = ['#53645d', '#3d4c46', '#45584d'];
  const skin = ['#ffd29a', '#d79a66', '#eeb586'];
  const hat = ['#f6d280', '#b78348', '#dfae62'];
  box(model, -0.17, 0, stride, 0.22, 0.46 + bob, 0.27, trousers);
  box(model, 0.17, 0, -stride, 0.22, 0.46 + bob, 0.27, trousers);
  box(model, 0, 0.44 + bob, 0, 0.66, 0.58, 0.45, [color, color, color]);
  box(model, -0.43, 0.5 + bob, -stride, 0.17, 0.41, 0.17, skin);
  box(model, 0.43, 0.5 + bob, stride, 0.17, 0.41, 0.17, skin);
  box(model, 0, 1.02 + bob, 0, 0.48, 0.42, 0.43, skin);
  box(model, 0, 1.38 + bob, 0, 0.82, 0.11, 0.67, hat);
  box(model, 0, 1.48 + bob, 0, 0.46, 0.24, 0.44, hat);
  return model;
}

function landscape(seed) {
  const farm = makeFarm(seed);
  const random = randomFrom(seed ^ 5032);
  const ground = [], props = [];
  const add = (x, z, model) => props.push({ x, z, model });
  const edge = LIMIT + 1;

  box(ground, 0, -2.35, 0, edge * 2, 2.33, edge * 2, ['#a2b065', '#8e6947', '#b08052']);
  for (let x = -edge + 2; x < edge; x += 4) {
    for (let z = -edge + 2; z < edge; z += 4) flat(ground, x, z, 4, 4, GRASS[Math.floor(random() * 4)]);
  }
  flat(ground, 0, 0, 4.5, edge * 2, '#cbb57a');
  flat(ground, 0, 0, edge * 2, 4.5, '#cbb57a');
  flat(ground, 0, 0, 3.1, edge * 2, '#dfc78f');
  flat(ground, 0, 0, edge * 2, 3.1, '#dfc78f');

  const pond = farm.pond;
  flat(ground, pond.x, pond.z, pond.w + 0.8, pond.d + 0.8, '#d0bc7f');
  flat(ground, pond.x, pond.z, pond.w, pond.d, '#579391');
  flat(ground, pond.x, pond.z, pond.w - 0.8, pond.d - 0.8, '#78aeab');
  for (let i = 0; i < 9; i++) {
    flat(ground, pond.x + (random() - 0.5) * 6.2, pond.z + (random() - 0.5) * 4.8, 0.5 + random() * 0.8, 0.12, '#a7ccbc');
  }

  for (const field of farm.fields) {
    flat(ground, field.x, field.z, 9.2, 7.3, '#ad8151');
    for (let row = -3; row <= 3; row += 1.5) {
      flat(ground, field.x + row, field.z, 0.92, 6.5, '#845c41');
      for (let z = -2.65; z < 3; z += 1.05) {
        const plant = [];
        orb(plant, 0, 0.22, 0, 0.26, 0.33, 0.25, ['#9eb951', '#87a442', '#68843c']);
        add(field.x + row, field.z + z, plant);
      }
    }
  }

  for (let i = 0; i < 130; i++) {
    const x = random() * 46 - 23, z = random() * 46 - 23;
    if (Math.min(Math.abs(x), Math.abs(z)) < 2.6) continue;
    if ([farm.barn, pond, ...farm.fields].some(area => Math.abs(x - area.x) < 5.2 && Math.abs(z - area.z) < 4.1)) continue;
    flat(ground, x, z, 0.14 + random() * 0.42, 0.15, i % 4 === 0 ? '#e4cb76' : '#879d59');
  }
  for (const tree of farm.trees) {
    flat(ground, tree.x + 0.44, tree.z + 0.44, tree.size * 2.2, tree.size * 1.45, '#899a55');
    add(tree.x, tree.z, treeModel(tree.size));
  }
  flat(ground, farm.barn.x + 0.6, farm.barn.z + 0.55, farm.barn.w + 1, farm.barn.d + 0.8, '#909456');
  add(farm.barn.x, farm.barn.z, barnModel(farm.barn));

  const fence = ['#edd19a', '#b98a56', '#d1a96e'];
  for (let n = -21; n <= 21; n += 3) {
    if (Math.abs(n) < 3) continue;
    const horizontal = [], vertical = [];
    box(horizontal, 0, 0, 0, 0.23, 0.88, 0.24, fence);
    box(vertical, 0, 0, 0, 0.23, 0.88, 0.24, fence);
    if (n !== -3 && n !== 21) {
      for (const y of [0.26, 0.56]) {
        box(horizontal, 1.5, y, 0, 3, 0.13, 0.12, fence);
        box(vertical, 0, y, 1.5, 0.12, 0.13, 3, fence);
      }
    }
    add(n, -23.6, horizontal);
    add(-23.6, n, vertical);
  }
  return { ground, props };
}

export function createScene(canvas, getGame) {
  const ctx = canvas.getContext('2d');
  const cropModels = Object.fromEntries(Object.keys(CROPS).map(type => [type, cropModel(type)]));
  const positions = new Map();
  let world, activeSeed, cameraX = 0, cameraZ = 0, width, height, scale, centerX, centerY;

  function project(x, y, z) {
    return [centerX + ((x-cameraX) - (z-cameraZ)) * 0.86 * scale,
      centerY + (((x-cameraX) + (z-cameraZ)) * 0.45 - y) * scale];
  }

  function draw(model, x = 0, z = 0, lift = 0) {
    for (const { color, points } of model) {
      const projected = points.map(([px, py, pz]) => project(px + x, py + lift, pz + z));
      ctx.beginPath();
      ctx.moveTo(...projected[0]);
      for (const point of projected.slice(1)) ctx.lineTo(...point);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }

  function shadow(x, z, size) {
    const [sx, sy] = project(x, 0, z);
    ctx.beginPath();
    ctx.ellipse(sx, sy, size * scale, size * scale * 0.48, 0, 0, Math.PI * 2);
    ctx.fillStyle = '#283b372a';
    ctx.fill();
  }

  function tag(x, y, z, label, background, font, color = '#263d33') {
    const [sx, sy] = project(x, y, z);
    ctx.font = font;
    const w = ctx.measureText(label).width + 14;
    ctx.fillStyle = background;
    ctx.beginPath();
    ctx.roundRect(sx - w / 2, sy - 12, w, 24, 9);
    ctx.fill();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillStyle = color;
    ctx.fillText(label, sx, sy + 1);
  }

  let previousState;
  function frame(time) {
    const { state, id } = getGame();
    const playing = Boolean(state && state.phase !== 'lobby');
    const seed = state?.seed ?? 20261213;
    if (activeSeed !== seed) { world = landscape(seed); activeSeed = seed; }
    if (previousState !== `${state?.code}:${state?.round}:${playing}`) {
      positions.clear();
      previousState = `${state?.code}:${state?.round}:${playing}`;
    }

    width = canvas.clientWidth;
    height = canvas.clientHeight;
    const dpi = Math.min(window.devicePixelRatio || 1, 2);
    const pixelsWide = Math.round(width * dpi), pixelsHigh = Math.round(height * dpi);
    if (canvas.width !== pixelsWide || canvas.height !== pixelsHigh) {
      canvas.width = pixelsWide;
      canvas.height = pixelsHigh;
    }
    ctx.setTransform(dpi, 0, 0, dpi, 0, 0);
    ctx.clearRect(0, 0, width, height);

    const narrow = width < 720;
    const viewer = state?.players.find(player => player.id === id);
    const follow = playing && narrow && viewer;
    cameraX += ((follow ? viewer.x : 0) - cameraX) * 0.13;
    cameraZ += ((follow ? viewer.z : 0) - cameraZ) * 0.13;
    centerX = playing || narrow ? width * 0.5 : width * 0.68;
    centerY = playing ? height * (narrow ? 0.53 : 0.57) : height * (narrow ? 0.19 : 0.53);
    scale = playing ? (narrow ? Math.max(13, width / 28) : Math.min(width / 90, height / 55))
      : (narrow ? width / 88 : Math.min(width / 117, height / 55));

    draw(world.ground);
    const props = [...world.props];
    if (playing) {
      for (const item of state.items) {
        if (viewer?.collected.includes(item.type)) continue;
        props.push({ ...item, model: cropModels[item.type], crop: true });
      }
      for (const player of state.players) {
        const pos = positions.get(player.id) ?? { x: player.x, z: player.z };
        const walking = Math.hypot(player.x - pos.x, player.z - pos.z) > 0.15;
        pos.x += (player.x - pos.x) * 0.22;
        pos.z += (player.z - pos.z) * 0.22;
        positions.set(player.id, pos);
        props.push({ ...player, ...pos, model: personModel(player.color, walking, time), person: true });
      }
    } else {
      props.push({ x: 1.2, z: 2, model: personModel('#d77a4d', false, time) },
        { x: 4, z: -1, model: personModel('#538c79', false, time) },
        { x: -3, z: -3, model: cropModels.pumpkin });
    }

    props.sort((a, b) => a.x + a.z - b.x - b.z);
    for (const prop of props) {
      if (prop.crop || prop.person) shadow(prop.x, prop.z, prop.person ? 0.65 : 0.6);
      if (prop.crop) {
        const lift = 0.19 + Math.sin(time / 270 + prop.x) * 0.13;
        draw(prop.model, prop.x, prop.z, lift);
        tag(prop.x, 2.05 + lift, prop.z, CROPS[prop.type].icon, '#fff3d4', '15px system-ui');
      } else {
        draw(prop.model, prop.x, prop.z);
        if (prop.person) tag(prop.x, 2.4, prop.z, prop.name, prop.id === id ? '#28463c' : '#fff3d4', '700 11px system-ui', prop.id === id ? '#fff3d4' : '#263d33');
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
