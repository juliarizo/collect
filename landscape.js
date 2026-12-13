import { LIMIT, LOOP, makeFarm, randomFrom } from './farm.js';
import { model } from './models.js';

function barn(faces, x, z) {
  const { box, face } = model(faces,x,0,z);
  const trim = '#ffc59f';
  box(0,0,0,8,3.8,6,'#8b3358',0.62);
  for (let i = -3.9; i < 4; i += 0.4) {
    box(i,0,3.02,0.33,3.8,0.04,i < 0 ? '#ac405b' : '#913764',0.56);
  }
  for (const s of [-1,1]) {
    face('#b84b62',[[-4,3.76,s*3],[4,3.76,s*3],[0,6.3,s*3]],28,0.64);
    face(s === 1 ? '#382752' : '#5e3b6c',[[0,6.35,-3.5],[0,6.35,3.5],[s*4.5,3.58,3.5],[s*4.5,3.58,-3.5]],30,0.65);
    face(trim,[[0,6.4,3.52],[0,6.13,3.52],[s*4.5,3.38,3.52],[s*4.5,3.65,3.52]]);
    box(s*3.89,0,3.08,0.19,3.74,0.14,trim);
    box(s*2.75,1.46,3.08,1.23,1.34,0.09,'#361e45');
    for (const k of [-1,1]) for (const j of [-1,1]) {
      box(s*2.75+k*0.27,1.85+j*0.29,3.15,0.47,0.51,0.04,'#ffca70');
    }
    box(s*0.88,0,3.12,1.7,2.95,0.15,'#5c274e');
    box(s*1.8,0,3.22,0.15,3.12,0.12,trim);
    face(trim,[[s*1.74,0.13,3.24],[s*1.74,0.36,3.24],[-s*1.74,2.94,3.24],[-s*1.74,2.71,3.24]]);
  }
  box(0,3,3.2,3.75,0.18,0.18,trim);
  box(0,3.53,3.29,8.32,0.12,0.25,'#ff739b');
  box(0,4.05,3.08,1.32,1.18,0.14,'#421e48');
  box(0,4.17,3.17,1.07,0.93,0.06,'#ffad63');
  box(0,4.12,3.23,0.12,1.1,0.08,'#5a274f');
  box(0,4.58,3.23,1.15,0.11,0.08,'#5a274f');
}

function pine(faces,x,z,size,color) {
  const { box, cone, oval } = model(faces,x,0,z,size);
  oval(0,0.035,0,1.4,0.92,'#18243c');
  box(0,0,0,0.53,2.2,0.55,'#45273f');
  for (let i = 0; i < 3; i++) {
    cone(0,0.85+i*0.91,0,1.53-i*0.25,2.14-i*0.18,1.53-i*0.25,color);
  }
}

function lamp(faces, lights, x, z, pink) {
  const { box, oval } = model(faces,x,0,z);
  const light = pink ? '#ff6598' : '#69ffb0';
  oval(0,0.038,0,1.65,1.32,pink ? '#774066' : '#246461');
  box(0,0,0,0.15,3.27,0.15,'#302343');
  box(0,3.2,0,0.54,0.14,0.54,'#211831');
  box(0,3.34,0,0.41,0.59,0.41,light);
  box(0,3.93,0,0.62,0.13,0.62,'#302343');
  lights.push({ x, y:3.6, z, light });
}

export function landscape(seed, preview) {
  const random = randomFrom(seed);
  const farm = makeFarm(seed);
  const ground = [], scenery = [], lights = [];
  const { face, box, oval, cone } = model(ground,0,0,0);
  function tile(x,z,w,d,color,y=0) {
    face(color,[[x-w/2,y,z-d/2],[x+w/2,y,z-d/2],[x+w/2,y,z+d/2],[x-w/2,y,z+d/2]],30,0.66);
  }
  function prop(x,z,geometry) {
    const faces = [];
    geometry(faces);
    scenery.push({ x,z,faces });
  }
  if (!preview) tile(0,0,160,160,'#1d3745',-0.11);
  const edge = preview ? 24 : LIMIT;
  const extent = edge + 6;
  for (let x=-extent;x<extent;x+=5) for (let z=-extent;z<extent;z+=5) {
    tile(x+2.5,z+2.5,5,5,random()<0.5 ? '#285052' : '#295454');
  }
  const road = preview ? 2 : 0;
  const length = 2 * edge + 2;
  tile(road,0,4.4,length,'#765371',0.012);
  tile(0,0,length,3.6,'#765371',0.013);
  if (!preview) {
    for (const sign of [-1,1]) {
      tile(sign*LOOP,0,3.2,2*LOOP+3.2,'#765371',0.014);
      tile(0,sign*LOOP,2*LOOP,3.2,'#765371',0.015);
      lamp(ground,lights,sign*(LOOP+2),LOOP+2,true);
      lamp(ground,lights,sign*(LOOP+2),-LOOP-2,false);
    }
  }
  const grass = new Map();
  const details = preview ? 430 : 800;
  for (let i=0;i<details;i++) {
    const x=(random()*2-1)*edge, z=(random()*2-1)*edge;
    const outer = Math.max(Math.abs(x),Math.abs(z));
    const onLoop = !preview && Math.abs(outer-LOOP)<1.4;
    if (onLoop || Math.abs(x-road)<2 || Math.abs(z)<1.6) {
      tile(x,z,0.12+random()*0.52,0.08+random()*0.15,random()<0.5?'#946580':'#634364',0.024);
    } else {
      const cx = Math.floor(x/6)*6+3, cz = Math.floor(z/6)*6+3;
      const key = cx + ',' + cz;
      if (!grass.has(key)) grass.set(key, { x:cx, z:cz, faces:[] });
      const tuft = model(grass.get(key).faces,x,0,z);
      tuft.cone(0,0,0,0.08,random()*0.3+0.1,0.08,random()<0.5?'#409774':'#32716a');
    }
  }
  const house = preview ? { x:2.4,z:-12 } : farm.barn;
  const pond = preview ? { x:6,z:3,w:5,d:8 } : farm.pond;
  prop(house.x,house.z,faces=>barn(faces,house.x,house.z));
  tile(house.x,house.z+3.5,3.8,1,'#bb686e',0.03);
  if (!preview) tile(house.x,-5,3.3,10,'#815770',0.016);
  tile(pond.x,pond.z,pond.w+0.6,pond.d+0.6,'#403051',0.026);
  tile(pond.x,pond.z,pond.w,pond.d,'#28648a',0.04);
  for (let i=0;i<65;i++) {
    const x=pond.x+(random()-0.5)*(pond.w-1), z=pond.z+(random()-0.5)*pond.d;
    tile(x,z,random()*0.85+0.1,0.065,i%3===0?'#e780aa':'#60b3b8',0.055);
  }
  for (const field of preview ? [{x:-5,z:-4}] : farm.fields) {
    tile(field.x,field.z,9.2,7.3,'#603452',0.04);
    for (let row=-3;row<=3;row+=1.5) {
      const x = field.x+row;
      tile(x,field.z,1.04,6.8,'#472842',0.055);
      for (let z=field.z-2.7;z<field.z+3;z+=1.05) {
        cone(x,0.05,z,0.35,0.43,0.3,'#73b366');
      }
    }
  }
  const trees = preview ? [[-4,-5],[-2,-8],[7,-5],[9,-3],[6.6,-3],[-3.3,0.1]].map(([x,z])=>({x,z,size:1.3})) : farm.trees;
  for (const { x,z,size } of trees) {
    prop(x,z,faces=>pine(faces,x,z,size,random()<0.5?'#16816d':'#376080'));
  }
  for (let i=-edge;i<=edge;i+=3) {
    for (const s of [-1,1]) {
      box(i,0,s*(edge+0.7),0.24,1.15,0.24,'#aa6378');
      box(s*(edge+0.7),0,i,0.24,1.15,0.24,'#aa6378');
      if (i<edge) {
        box(i+1.5,0.65,s*(edge+0.7),3,0.19,0.13,'#e08c87');
        box(s*(edge+0.7),0.65,i+1.5,0.13,0.19,3,'#e08c87');
      }
    }
    pine(ground,i,-edge-4,1+random()*1.3,'#233455');
    cone(i,0,-edge-9,8,5+random()*7,4,'#533968');
  }
  const lamps = preview ? [[0,-2,true],[4.6,-2.9,false],[-3,-9,false]] :
    [[-2.4,-2.4,true],[2.4,2.4,false],[house.x+3,-9,true],[pond.x,pond.z-4.3,false]];
  for (const [x,z,pink] of lamps) lamp(ground,lights,x,z,pink);
  if (preview) {
    for (const x of [3.6,-0.55]) {
      for (let z=-5;z<5;z+=2) {
        box(x,0,z,0.2,0.88,0.2,'#b67479');
        box(x,0.52,z-1,0.12,0.14,2,'#f69691');
      }
    }
    oval(1.8,0.052,1.9,1.55,0.81,'#5d415e');
  }
  return { ground, grass: [...grass.values()], scenery, lights, house, pond };
}
