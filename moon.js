import { LIMIT, LUNAR_ITEMS, makeLayout, randomFrom } from './farm.js';
import { model } from './models.js';

export function lunarSample(faces,type,x,z,lift) {
  const { color, points } = LUNAR_ITEMS[type];
  const { face, rings } = model(faces,x,lift,z);
  if (points) {
    // Inclinem les puntes perquè la silueta es llegeixi també des de dalt.
    const tip = i => {
      const t = i*Math.PI/points, r = i%2 ? 0.26 : 0.63;
      return [r*Math.sin(t),0.56+r*Math.cos(t)*0.84,-r*Math.cos(t)*0.54];
    };
    for (let i=0;i<2*points;i++) {
      face(color,[[0,0.68,0.18],tip(i),tip(i+1)],i%2 ? 29 : 41,0.05);
      face(color,[[0,0.46,-0.16],tip(i+1),tip(i)],24);
    }
    face('#fffde5',[[-0.09,0.71,0.19],[0,0.82,0.13],[0.06,0.71,0.19],[0,0.6,0.16]]);
  } else {
    const profile = [[0,0.58],[0.62,1],[1,0]];
    rings(0,0,-0.1,0.37,1.22,0.39,color,profile,5);
    for (const s of [-1,1]) rings(s*0.31,0,0.14,0.23,s>0 ? 0.78 : 0.56,0.23,color,profile,5);
    face('#fffafa',[[0,1.22,-0.1],[-0.19,0.76,0.22],[-0.07,0.76,0.22]]);
  }
}

function equipment({kind,x,z,w},lights) {
  const faces = [];
  const { box, orb, rings } = model(faces,x,0,z);
  const white='#d9def3', steel='#434669', glass='#36dfff', orange='#ff754a';
  if (kind === 'base') {
    rings(0,0,0,3.2,3.6,2.1,white,[[0,0.94],[0.19,1],[0.66,1],[0.9,0.74],[1,0.4]],10);
    rings(0,1.36,0,3.23,0.76,2.14,'#23548b',[[0,1],[1,1]],10);
    box(0,0,1.86,1.86,2.56,0.5,orange);
    box(0,0,2.13,1.43,2.28,0.1,steel);
    box(0,1.36,2.2,0.92,0.54,0.06,glass);
    for (const s of [-1,1]) {
      box(s*2,1.5,1.57,0.95,0.38,0.14,glass);
      box(s*2.7,0,0.94,0.42,1.2,0.6,steel);
    }
    box(0.6,3.5,0,0.1,1.55,0.1,white);
    orb(0.6,5.1,0,0.16,0.16,0.16,orange);
    lights.push({x:x+0.6,y:5.1,z,light:orange});
  } else if (kind === 'solar') {
    box(0,0,0,0.38,1.1,0.4,white);
    box(0,1,0,4,0.12,2,white);
    for (let i=-2;i<=2;i++) for (const j of [-1,1]) {
      box(i*0.78,1.12,j*0.48,0.71,0.04,0.88,i%2 ? '#343279' : '#3051a7');
    }
  } else if (kind === 'rover') {
    box(0,0.39,0,2.55,0.54,1.6,white);
    box(0.36,0.9,0,1.42,0.62,1.3,orange);
    box(0.36,1.08,0.67,1.2,0.31,0.1,steel);
    for (const side of [-1,1]) for (const u of [-1,0,1]) {
      orb(u,0.42,side*0.93,0.45,0.46,0.33,'#292744');
      box(u,0.31,side*1.24,0.21,0.21,0.06,white);
    }
    box(-0.88,0.9,0,0.09,1.75,0.09,steel);
    box(-0.88,2.5,0,0.54,0.3,0.35,glass);
  } else {
    orb(-0.31,0.33,0,0.94,0.93,0.92,'#656080');
    orb(0.67,0.17,0.29,0.58,0.53,0.55,'#817c9c');
  }
  return {x,z,w,faces};
}

export function lunarLandscape(seed) {
  const random = randomFrom(seed);
  const ground=[], grass=[], lights=[];
  const scenery = makeLayout('moon',seed).furniture.map(prop=>equipment(prop,lights));
  const edge = LIMIT+0.5;
  model(ground,0,0,0).face('#847fa2',[[-edge,0,-edge],[edge,0,-edge],[edge,0,edge],[-edge,0,edge]],31,0.38);
  for (let x=-33;x<=33;x+=6) for (let z=-33;z<=33;z+=6) {
    const faces=[];
    const { oval,cone }=model(faces,x,0,z);
    if (random()<0.56 && Math.hypot(x,z)>8) {
      const r=0.65+random()*1.75;
      oval(0,0.012,0,r,r,'#aca8c6');
      oval(0,0.025,0,r*0.88,r*0.88,'#514f70');
      oval(0.09*r,0.04,0.13*r,r*0.74,r*0.71,'#706c8c');
    }
    for (let i=0;i<5;i++) {
      const r=0.07+random()*0.16;
      cone(random()*6-3,0.04,random()*6-3,r,r*0.6,r*0.86,i%2 ? '#aba8c2' : '#605e7d');
    }
    grass.push({x,z,faces});
  }
  // Llums de perímetre i bandera de l'expedició.
  for (const side of [-1,1]) for (let i=-34;i<=34;i+=4) {
    for (const [x,z] of [[side*edge,i],[i,side*edge]]) {
      const faces=[];
      grass.push({x,z,faces});
      const {box}=model(faces,x,0,z);
      box(0,0,0,0.18,0.55,0.18,'#343553');
      box(0,0.55,0,0.21,0.17,0.21,'#65fbff');
    }
  }
  const {box}=model(ground,-3.3,0,-9);
  box(0,0,0,0.06,3,0.06,'#efffff');
  box(-0.75,2,0,1.5,0.96,0.06,'#ed4d74');
  box(-0.75,2.38,0.04,0.67,0.2,0.05,'#fff2bb');
  box(-0.75,2.16,0.04,0.2,0.65,0.05,'#fff2bb');
  return {ground,grass,scenery,lights};
}

export function spaceSky(screen,w,h) {
  const {ctx,isSky}=screen;
  const random=randomFrom(405);
  for (let i=0;i<340;i++) {
    const x=Math.floor(random()*w), y=Math.floor(random()*h);
    if (!isSky(x,y)) continue;
    ctx.fillStyle=i%3 ? '#aaaadf' : '#fffad4';
    ctx.fillRect(x,y,1,1);
  }
  // La Terra, amb franges de núvols i el costat nocturn.
  const r=Math.round(h*0.133);
  for (let i=-r;i<=r;i++) for (let j=-r;j<=r;j++) {
    const x=Math.floor(w*0.76)+i, y=Math.floor(h*0.18)+j;
    const u=i/r, v=j/r, d=u*u+v*v;
    if (d>1 || !isSky(x,y)) continue;
    const land=Math.sin(6*u+3*v)+Math.cos(8*v-2*u)+0.4*Math.cos(17*u+13*v)>0.54;
    const cloud=Math.sin(17*v+4*u*u+Math.sin(6*u))>0.86;
    ctx.fillStyle=d>0.9 ? '#96edff' : u+v*0.52>0.51 ? '#253980'
      : cloud ? '#fffaff' : land ? '#49d7ae' : '#3374e3';
    ctx.fillRect(x,y,1,1);
  }
}
