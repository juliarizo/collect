import { makeLobby } from './farm.js';
import { model } from './models.js';

export function warehouse() {
  const ground = [], scenery = [], lights = [];
  const { box } = model(ground,0,0,0);
  box(0,-0.35,0,17,0.35,17,'#665e67');
  for (let x=-8;x<8;x+=2) for (let z=-8;z<8;z+=2) {
    box(x+1,0.01,z+1,1.94,0.015,1.94,(x+z)%4 ? '#82777c' : '#756b73');
  }
  // Parets del fons; els costats propers queden oberts per veure els jugadors.
  box(0,0,-8.5,17,3.8,0.35,'#535365');
  box(-8.5,0,0,0.35,3.8,17,'#666078');
  box(0,0,-8.25,17,0.18,0.18,'#e1ac59');
  box(-8.25,0,0,0.18,0.18,17,'#e1ac59');
  box(-1.5,0,-8.26,3.7,3.1,0.12,'#313b4b');
  for (let y=0.2;y<3;y+=0.28) box(-1.5,y,-8.16,3.5,0.06,0.08,'#7c8b9b');
  for (const x of [-5,4]) {
    box(x,3.25,-8.02,1.5,0.18,0.15,'#ffdfa2');
    lights.push({x,y:3.3,z:-7.9,light:'#ffce82'});
  }
  for (let z=-5;z<=5;z+=2) box(0,0.04,z,0.12,0.015,0.9,'#e4b85c');
  for (const prop of makeLobby().furniture) {
    const faces = [];
    const {box} = model(faces,prop.x,0,prop.z);
    if (prop.kind === 'shelf') {
      for (const x of [-0.9,0.9]) for (const z of [-1.9,1.9]) box(x,0,z,0.12,2.7,0.12,'#385d65');
      for (const y of [0.12,1.3,2.5]) {
        box(0,y,0,2,0.13,4,'#526f78');
        for (const z of [-1.3,0,1.3]) {
          box(0,y+0.13,z,1.35,0.8,1,'#b58657');
          box(0,y+0.14,z+0.51,0.2,0.7,0.025,'#e5c992');
        }
      }
    } else {
      box(0,0,0,2,1.3,2,'#9b6b47');
      for (const y of [0.12,1.1]) box(0,y,1.02,2,0.14,0.07,'#e2af6e');
      box(0,1.3,0,1.3,0.85,1.3,'#c29762');
      box(0,1.31,0.66,0.2,0.8,0.02,'#f3d9a1');
    }
    scenery.push({...prop,faces});
  }
  return { ground, scenery, grass:[], lights };
}
