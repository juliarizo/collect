import { LUNAR_ITEMS } from './farm.js';
import { lunarSample } from './moon.js';
import { BOOKS, LIMIT, makeLayout, randomFrom } from './farm.js';
import { model, crop } from './models.js';

export function collectible(faces, type, x, z, lift) {
  if (Object.hasOwn(LUNAR_ITEMS,type)) return lunarSample(faces,type,x,z,lift);
  if (Object.hasOwn(BOOKS, type)) {
    const { box } = model(faces,x,lift,z,1,-0.35);
    const cover = BOOKS[type].color;
    box(0,0,0,0.81,1.06,0.26,cover);
    box(0.055,0.038,0,0.73,0.986,0.18,'#fff3d5');
    box(-0.345,0,0,0.12,1.06,0.29,cover);
    box(0.045,0.64,0.139,0.51,0.19,0.02,'#fff1c4');
    box(0.045,0.7,0.157,0.34,0.042,0.02,'#563454');
    box(0.16,0.94,0,0.105,0.14,0.29,'#ffd573');
    return;
  }
  const { box, orb, rings, face } = model(faces,x,lift,z);
  const cream = '#fff2cc', chocolate = '#763833', pink = '#ff6796';
  if (type === 'donut') {
    for (let i=0; i<12; i++) {
      const angle = i * Math.PI / 6;
      const a = Math.cos(angle)*0.36, b = Math.sin(angle)*0.36;
      orb(a,0.5+b*0.78,-b*0.62,0.19,0.19,0.19,'#d77b39');
      orb(a,0.59+b*0.78,0.09-b*0.62,0.17,0.15,0.15,pink);
      if (i%2===0) box(a,0.67+b*0.78,0.2-b*0.62,0.09,0.05,0.06,cream);
    }
  } else if (type === 'cake') {
    for (const [y,h,color] of [[0,0.22,'#eea453'],[0.22,0.12,pink],[0.34,0.22,'#eea453'],[0.56,0.12,cream]]) {
      const base = [[-0.5,y,-0.39],[0.5,y,-0.39],[0.18,y,0.52]];
      const top = base.map(([a,b,c])=>[a,b+h,c]);
      face(color,top,36);
      for (let i=0; i<3; i++) {
        const j=(i+1)%3;
        face(color,[base[i],base[j],top[j],top[i]],24+4*i);
      }
    }
    orb(0,0.81,-0.11,0.17,0.18,0.18,'#ef294e');
  } else if (type === 'cookie') {
    rings(0,0.12,0,0.56,0.21,0.56,'#f9ac5b',[[0,0.94],[0.65,1],[1,0.9]],10);
    for (const [a,c] of [[0,0],[-0.28,0.2],[0.22,0.27],[0.32,-0.1],[-0.17,-0.3]]) {
      box(a,0.33,c,0.14,0.075,0.13,chocolate);
    }
  } else if (type === 'cupcake') {
    rings(0,0,0,0.43,0.5,0.43,'#9865ff',[[0,0.67],[1,1]],10);
    for (let i=0;i<3;i++) orb(0,0.54+0.15*i,0,0.45-i*0.12,0.18,0.45-i*0.12,cream);
    orb(0,1,0,0.13,0.14,0.13,'#ff345f');
  } else if (type === 'flan') {
    rings(0,0.04,0,0.59,0.11,0.59,'#c2efff',[[0,0.8],[1,1]]);
    rings(0,0.15,0,0.45,0.56,0.45,'#ffda5e',[[0,1],[1,0.71]]);
    rings(0,0.7,0,0.33,0.09,0.33,'#a9511f',[[0,1],[1,0.92]]);
  } else if (type === 'macaron') {
    orb(0,0.27,0,0.49,0.2,0.49,'#60dfac');
    rings(0,0.4,0,0.46,0.15,0.46,cream,[[0,1],[1,1]]);
    orb(0,0.64,0,0.49,0.2,0.49,'#60dfac');
  } else {
    crop(faces,type,x,z,lift);
  }
}

function furniture(faces, prop, lights, random) {
  const { x,z,w,d,kind } = prop;
  const { box, rings, orb } = model(faces,x,0,z);
  const wood = '#754339', trim = '#dc9657', cream = '#ffe6ac';
  if (kind === 'shelf') {
    box(0,0,-0.65,w,3.55,0.2,'#412138');
    for (const s of [-1,1]) box(s*3.4,0,0,0.2,3.6,d,wood);
    const colors = ['#985460','#25616b','#bb7844','#735385','#476488','#638767'];
    for (let shelf=0; shelf<4; shelf++) {
      const y=0.18+shelf*0.84;
      box(0,y,0,w,0.13,d,wood);
      for (let i=0;i<19;i++) {
        const a = -3.12+i*0.345;
        const shade = colors[Math.floor(random()*colors.length)];
        box(a,y+0.13,0,0.32,0.46+random()*0.23,1.05,shade);
        if (i%3===0) box(a,y+0.26,0.54,0.31,0.05,0.04,trim);
      }
    }
    box(0,3.53,0,w+0.16,0.18,d+0.15,trim);
    box(0,3.71,0,w,0.12,d,wood);
    box(0,3.84,0,1.4,0.04,0.7,'#f6ce7a');
  } else if (kind === 'desk') {
    for (const s of [-1,1]) box(s*1.7,0,0,0.36,1.06,2,wood);
    box(0,1,0,w,0.22,d,trim);
    box(0,1.22,0,3.6,0.04,1.9,'#206557');
    for (const side of [-1,1]) box(side*0.44,1.27,0.12,0.85,0.08,1.18,cream);
    box(1.3,1.26,-0.3,0.12,1.02,0.12,trim);
    orb(1.3,2.22,-0.3,0.58,0.25,0.34,'#5bffb9');
    lights.push({x:x+1.3,y:2.2,z:z-0.3,light:'#57ffa4'});
  } else if (kind === 'oven') {
    box(0,0,0,w,2.9,d,'#ac4b48');
    box(0,0.55,1.52,2.9,1.9,0.14,'#48253e');
    box(0,0.81,1.61,2.52,1.29,0.07,'#ff743b');
    for (const s of [-1,0,1]) orb(s*0.73,1.15,1.67,0.36,0.26,0.12,'#ffcb5a');
    box(0,2.9,0,w+0.15,0.21,d+0.15,cream);
    box(0,3.11,-0.7,1,1.08,0.92,'#70364a');
    lights.push({x,y:1.45,z:z+1.7,light:'#ff9641'});
  } else if (kind === 'counter') {
    box(0,0,0,w,1.2,d,'#db647c');
    for (let i=-2.5;i<3;i++) {
      box(i,0.18,1,0.86,0.83,0.04,'#ffb6a1');
      box(i,1.4,0,0.89,0.08,1.5,wood);
      for (const side of [-1,1]) orb(i,1.62,side*0.35,0.33,0.2,0.29,'#eea051');
    }
    box(0,1.2,0,w+0.2,0.2,d+0.2,cream);
    for (const side of [-1,1]) box(side*2.85,1.4,-0.8,0.12,1.5,0.12,trim);
    for (let i=0;i<10;i++) box(-2.7+i*0.6,2.78,0,0.6,0.29,2.2,i%2 ? cream : '#e25468');
  } else {
    rings(0,0,0,0.56,1.14,0.56,wood,[[0,1],[0.25,0.6],[1,0.6]]);
    rings(0,1,0,1.53,0.25,1.53,'#fff1c4',[[0,1],[1,1]],12);
    box(0,1.25,0,0.81,0.04,2.65,'#ea7286');
    rings(0,1.3,0,0.32,0.59,0.32,'#59bdbc',[[0,0.8],[0.7,1],[1,0.51]]);
    for (let i=-1;i<=1;i++) orb(i*0.23,2,0,0.23,0.25,0.25,i ? '#ff598b' : '#ffe869');
  }
}

export function interior(map, seed) {
  const library = map === 'library';
  const random = randomFrom(seed);
  const ground = [], lights = [];
  const { box,face } = model(ground,0,0,0);
  function floor(x,z,w,d,y,color) {
    face(color,[[x,y,z],[x+w,y,z],[x+w,y,z+d],[x,y,z+d]],30,0.38);
  }
  const scenery = makeLayout(map,seed).furniture.map(prop => {
    const faces = [];
    furniture(faces,prop,lights,random);
    return { ...prop,faces };
  });
  const edge = LIMIT+1;
  floor(-edge,-edge,2*edge,2*edge,0,library?'#572c37':'#af6555');
  // Agrupem el terra per sectors per poder descartar les rajoles llunyanes.
  const patches = [];
  for (let x=-36;x<36;x+=6) for (let z=-36;z<36;z+=6) {
    const faces = [];
    const tile = model(faces,x,0,z);
    const width = library ? 3 : 2;
    const depth = library ? 1 : 2;
    for (let i=0;i<6;i+=width) for (let j=0;j<6;j+=depth) {
      const light = library ? random()<0.5 : ((x+z+i+j)/2)%2===0;
      const color = library ? (light?'#98604c':'#885142') : (light?'#eeb189':'#b77170');
      tile.face(color,[[i,0.01,j],[i+width-0.045,0.01,j],[i+width-0.045,0.01,j+depth-0.045],[i,0.01,j+depth-0.045]]);
    }
    patches.push({x:x+3,z:z+3,faces});
  }
  for (const s of [-1,1]) {
    box(s*edge,0,0,0.7,2.8,74,library?'#342540':'#7b4659');
    box(0,0,s*edge,74,s===1?0.5:3.4,0.7,library?'#342540':'#7b4659');
  }
  const border = library ? '#e4b665' : '#ffe4ae';
  const carpet = library ? '#872440' : '#338c88';
  for (const offset of [-24,0,24]) {
    floor(offset-2,-36,4,72,0.02,border);
    floor(-36,offset-2,72,4,0.021,border);
    floor(offset-1.8,-36,3.6,72,0.025,carpet);
    floor(-36,offset-1.8,72,3.6,0.026,carpet);
  }
  for (let i=-32;i<=32;i+=8) {
    box(i,0.52,-36.55,4.6,2.45,0.3,border);
    box(i,0.68,-36.36,4.3,2.16,0.17,library?'#5873ae':'#ffe098');
    box(i,0.63,-36.22,0.15,2.24,0.12,border);
  }
  return { ground, grass:patches, scenery, lights };
}
