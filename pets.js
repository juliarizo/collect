import { model } from './models.js';
import { PETS } from './farm.js';

// Models petits independents del personatge: quatre potes, ales o vuit potes.
export function petModel(faces, type, x, z, time = 0, moving = false, angle = 0) {
  if (type === 'none' || !Object.hasOwn(PETS, type)) return;
  const flying = type === 'bird' || type === 'cloud';
  const lift = flying ? 0.85 + Math.sin(time / 330) * 0.09 : 0;
  const { orb, box, cone, face } = model(faces, x, lift, z, 0.72, angle);
  const eyes = (y, front, gap = 0.14) => {
    for (const s of [-1, 1]) {
      orb(s * gap, y, front, 0.075, 0.095, 0.045, '#211b36');
      box(s * gap - 0.02, y + 0.025, front + 0.043, 0.025, 0.03, 0.01, '#ffffff');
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
    const color = { kitten:'#f7b76b', puppy:'#bc855a', mouse:'#a9acc8', bear:'#936346' }[type];
    const stride = moving ? Math.sin(time/85)*0.12 : 0;
    orb(0,0.38,-0.1,0.3,0.28,0.42,color);
    orb(0,0.63,0.25,0.32,0.3,0.29,color);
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
