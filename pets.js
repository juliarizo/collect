import { model } from './models.js';
import { PETS } from './farm.js';

// Siluetes low-poly: volums de sis costats i detalls de color sobre cares planes.
export function petModel(faces, type, x, z, time = 0, moving = false, angle = 0) {
  if (type === 'none' || !Object.hasOwn(PETS, type)) return;
  const flying = type === 'bird' || type === 'cloud';
  const lift = flying ? 0.85 + Math.sin(time / 330) * 0.09 : 0;
  const { rings, box, face } = model(faces, x, lift, z, 0.72, angle);
  const orb = (a,b,c,w,h,d,color) =>
    rings(a,b,c,w,h,d,color,[[-1,0.38],[-0.55,0.92],[0.45,1],[1,0.45]],6);
  const cone = (a,b,c,w,h,d,color) =>
    rings(a,b,c,w,h,d,color,[[0,1],[1,0]],4);
  const eyes = (y, front, gap = 0.14) => {
    for (const s of [-1, 1]) {
      orb(s * gap, y, front, 0.047, 0.065, 0.03, '#171b25');
      box(s * gap - 0.012, y + 0.018, front + 0.029, 0.018, 0.022, 0.01, '#ffffff');
    }
  };
  if (type === 'cloud') {
    for (const [a,b,r] of [[-0.35,0.38,0.29],[0,0.5,0.4],[0.36,0.39,0.3]]) {
      orb(a,b,0,r,r*0.8,0.29,'#eff7ff');
    }
    eyes(0.45,0.3);
    box(0,0.26,0.3,0.1,0.04,0.02,'#f3a5c4');
  } else if (type === 'spider') {
    orb(0,0.32,-0.18,0.32,0.26,0.4,'#7856a2');
    orb(0,0.3,0.22,0.25,0.23,0.25,'#a986d5');
    for (const s of [-1,1]) for (let i=0;i<4;i++) {
      const z = -0.4+i*0.22;
      const step = moving ? Math.sin(time/80+i+s)*0.07 : 0;
      box(s*0.39,0.25+step,z,0.42,0.07,0.07,'#503666');
      box(s*0.58,0.02+step,z+0.07,0.07,0.3,0.09,'#503666');
    }
    eyes(0.35,0.45,0.12);
  } else if (['pigeon','duck','chicken'].includes(type)) {
    const duck = type === 'duck', chicken = type === 'chicken';
    const bob = moving ? Math.sin(time/110)*0.035 : 0;
    const body = duck ? '#928d76' : chicken ? '#eee8cb' : '#858b98';
    const head = duck ? '#355d40' : chicken ? '#fff3cc' : '#465969';
    const feet = duck ? '#db952d' : chicken ? '#d9ac42' : '#bd8984';
    orb(0,0.4,-0.13,0.36,0.31,0.51,body);
    orb(0,0.57,0.22,0.24,0.33,0.25,duck ? '#62442c' : body);
    orb(0,0.82+bob,0.31,0.17,0.29,0.18,head);
    orb(0,1.02+bob,0.36,0.22,0.22,0.23,head);
    if (duck) box(0,0.65,0.32,0.35,0.045,0.28,'#e4e0c7');
    if (!duck && !chicken) {
      orb(0,0.77,0.32,0.19,0.16,0.2,'#387671');
      face('#675482',[[-0.15,0.7,0.46],[0.13,0.73,0.48],[0.1,0.9,0.46]]);
    }
    // Bec volumètric: pla a l’ànec, punxegut a les altres aus.
    const beak = duck || chicken ? '#d6ac36' : '#c5bca4';
    if (duck) box(0,0.91+bob,0.63,0.23,0.09,0.31,beak);
    else {
      face(beak,[[-0.09,1+bob,0.54],[0.09,1+bob,0.54],[0,0.91+bob,0.77]]);
      face(beak,[[0.09,1+bob,0.54],[0,0.85+bob,0.54],[0,0.91+bob,0.77]]);
      face(beak,[[0,0.85+bob,0.54],[-0.09,1+bob,0.54],[0,0.91+bob,0.77]]);
    }
    for (const s of [-1,1]) {
      box(s*0.19,1.04+bob,0.43,0.025,0.055,0.065,'#181d22');
      const step = moving ? Math.sin(time/105+s)*0.09 : 0;
      box(s*0.16,0.05,0.06+step,0.045,0.24,0.045,feet);
      if (duck) face(feet,[[s*0.16-0.12,0.04,0.27+step],[s*0.16+0.12,0.04,0.27+step],[s*0.16,0.07,-0.03+step]]);
      else for (const toe of [-1,0,1]) {
        box(s*0.16+toe*0.045,0.03,0.17+step,0.035,0.035,0.23,feet);
      }
      orb(s*0.29,0.48,-0.18,0.11,0.22,0.37,body);
      if (!duck && !chicken) for (const stripe of [-0.28,-0.05]) {
        box(s*0.375,0.35,stripe,0.025,0.21,0.06,'#3b414f');
      }
      face(body,[[s*0.1,0.34,-0.45],[s*0.28, chicken ? 1 : 0.54,-0.82],[s*0.03,0.49,-0.65]]);
    }
    if (chicken) {
      for (let i=0;i<3;i++) cone(0,1.17,0.22+i*0.12,0.07,0.2,0.1,'#b73530');
      orb(0,0.81,0.53,0.08,0.13,0.06,'#c74235');
    }
  } else if (type === 'sheep') {
    orb(0,0.53,-0.08,0.43,0.4,0.5,'#dfdfcd');
    for (const s of [-1,1]) {
      for (const end of [-1,1]) {
        const step = moving ? Math.sin(time/110+s*end)*0.07 : 0;
        box(s*0.24,0.04,end*0.28+step,0.1,0.3,0.12,'#333333');
        orb(s*0.28,0.65,end*0.22,0.22,0.21,0.25,'#f3eedc');
      }
      face('#34363a',[[s*0.14,0.86,0.37],[s*0.44,0.83,0.36],[s*0.3,0.72,0.46]]);
    }
    orb(0,0.69,0.4,0.23,0.29,0.22,'#303438');
    eyes(0.78,0.59,0.12);
    orb(0,0.67,-0.56,0.12,0.12,0.17,'#e9e5d7');
  } else if (type === 'bird') {
    orb(0,0.4,0,0.29,0.34,0.34,'#5fc9ec');
    orb(0,0.66,0.18,0.26,0.25,0.24,'#8de1ff');
    const flap = Math.sin(time/90)*0.32;
    for (const s of [-1,1]) {
      face('#388bc9',[[s*0.18,0.5,0.12],[s*0.74,0.5+flap,-0.1],[s*0.23,0.28,-0.27]]);
      box(s*0.1,0.02,0.05,0.07,0.15,0.19,'#ffb74d');
    }
    face('#ffc854',[[-0.09,0.59,0.38],[0.09,0.59,0.38],[0,0.52,0.59]]);
    eyes(0.7,0.4,0.12);
  } else {
    const color = { kitten:'#b68b60', puppy:'#a47b55', mouse:'#96958e', bear:'#79553c' }[type];
    const stride = moving ? Math.sin(time/85)*0.12 : 0;
    orb(0,0.38,-0.14,0.3,0.28,0.48,color);
    orb(0,0.63,0.28,0.28,0.27,0.26,color);
    if (type === 'kitten') for (const stripe of [-0.35,-0.1,0.12]) {
      box(0,0.62,stripe,0.36,0.03,0.055,'#5e4937');
    }
    if (type === 'puppy') orb(-0.2,0.48,-0.24,0.13,0.18,0.22,'#e0cba5');
    for (const s of [-1,1]) {
      for (const end of [-1,1]) {
        box(s*0.2,0.05, end*0.26+stride*s*end,0.15,0.29,0.18,color);
      }
      if (type === 'kitten') {
        cone(s*0.22,0.81,0.22,0.15,0.3,0.12,color);
        cone(s*0.22,0.83,0.25,0.08,0.18,0.08,'#f5a1b5');
      } else if (type === 'puppy') {
        orb(s*0.32,0.59,0.2,0.13,0.3,0.18,'#704634');
      } else {
        const radius = type === 'mouse' ? 0.22 : 0.15;
        orb(s*0.27,0.85,0.2,radius,radius,0.09,color);
        orb(s*0.27,0.85,0.28,radius*0.65,radius*0.65,0.03,'#e8a9b5');
      }
    }
    orb(0,0.52,0.48,0.18,0.12,0.13,'#ffe0b9');
    orb(0,0.57,0.59,0.065,0.045,0.035,type === 'mouse' ? '#f69caf' : '#342638');
    eyes(0.69,0.5);
    if (type !== 'bear') {
      const wag = Math.sin(time/130)*0.12;
      box(wag,0.35,-0.62,0.08, type === 'kitten' ? 0.5 : 0.12,0.35,
        type === 'mouse' ? '#e5a4b7' : color);
    }
  }
}

// Conservar el recorregut del jugador evita tallar les cantonades dels mobles.
export function followPet(previous, player, elapsed) {
  const pet = previous ?? { x:player.x, z:player.z, angle:player.angle, path:[] };
  if (Math.hypot(player.x-pet.x,player.z-pet.z) > 12) {
    return { x:player.x, z:player.z, angle:player.angle, path:[], moving:false };
  }
  const last = pet.path.at(-1) ?? pet;
  if (Math.hypot(player.x-last.x,player.z-last.z) > 0.12) pet.path.push({ x:player.x,z:player.z });
  let length = 0, from = pet;
  for (const point of pet.path) {
    length += Math.hypot(point.x-from.x,point.z-from.z);
    from = point;
  }
  let budget = Math.min(Math.max(0,length-1.25), Math.min(elapsed,100)/1000*10);
  pet.moving = budget > 0.015;
  while (budget > 0 && pet.path.length) {
    const target = pet.path[0];
    const dx = target.x-pet.x, dz = target.z-pet.z;
    const distance = Math.hypot(dx,dz);
    if (distance < 0.001) { pet.path.shift(); continue; }
    pet.angle = Math.atan2(dx,dz);
    const step = Math.min(distance,budget);
    pet.x += dx/distance*step;
    pet.z += dz/distance*step;
    budget -= step;
    if (step === distance) pet.path.shift();
  }
  return pet;
}
