import { HUMANS } from './farm.js';

// Les coordenades locals de cada model es transformen al món de la granja.
export function model(faces, x, y, z, size = 1, angle = 0) {
  const cos = Math.cos(angle), sin = Math.sin(angle);
  function point([a, b, c]) {
    return [x + size * (a * cos + c * sin), y + b * size, z + size * (c * cos - a * sin)];
  }
  function face(color, points, light = 31, grain = 0.28) {
    faces.push({ points: points.map(point), color, light, grain });
  }
  function box(a, b, c, w, h, d, color, grain = 0.28) {
    const left = a - w / 2, right = a + w / 2, back = c - d / 2, front = c + d / 2;
    const base = [[left,b,front],[right,b,front],[right,b,back],[left,b,back]];
    const top = base.map(([u,v,t]) => [u,v+h,t]);
    face(color, top, 37, grain);
    for (let i = 0; i < 4; i++) {
      const j = (i + 1) % 4;
      face(color, [base[i],base[j],top[j],top[i]], [30,23,20,35][i], grain);
    }
  }
  // Anells poligonals per fer volums facetats.
  function rings(a, b, c, w, h, d, color, profile, count = 8) {
    let last;
    for (const [level, radius] of profile) {
      const ring = Array.from({ length: count }, (_, i) => {
        const theta = (i + 0.5) * 2 * Math.PI / count;
        return [a + w * radius * Math.sin(theta), b + h * level, c + d * radius * Math.cos(theta)];
      });
      if (last) {
        for (let i = 0; i < count; i++) {
          const j = (i + 1) % count;
          const light = 25 + level * 6 + Math.cos((i + 1) * 2 * Math.PI / count + 0.9) * 5;
          face(color, [last[i],last[j],ring[j],ring[i]], light);
        }
      }
      last = ring;
    }
    face(color, last, 38);
  }
  function orb(a,b,c,w,h,d,color) {
    rings(a,b,c,w,h,d,color,[[-1,0.35],[-0.48,0.9],[0.25,1],[0.8,0.72],[1,0.29]]);
  }
  function cone(a,b,c,w,h,d,color) {
    rings(a,b,c,w,h,d,color,[[0,1],[1,0]],7);
  }
  function oval(a,b,c,w,d,color) {
    face(color, Array.from({length: 12}, (_, i) =>
      [a + w * Math.cos(i * Math.PI / 6), b, c + d * Math.sin(i * Math.PI / 6)]), 31, 0.5);
  }
  return { face, box, rings, cone, orb, oval };
}

function headwear(parts, accessory, head, snout) {
  const { box, rings, orb, face } = parts;
  const base = head + 0.32;
  if (accessory === 'frog') {
    rings(0,base-0.085,0,0.73,0.39,0.63,'#7ddd53',[[0,1],[0.65,0.91],[1,0.61]],10);
    orb(0,base,0.42,0.61,0.07,0.3,'#50b854');
    for (const s of [-1,1]) {
      orb(s*0.32,base+0.29,0.28,0.235,0.25,0.21,'#89e45a');
      orb(s*0.32,base+0.31,0.41,0.175,0.18,0.13,'#fffada');
      orb(s*0.32,base+0.31,0.51,0.094,0.12,0.06,'#201936');
      box(s*0.32-0.04,base+0.34,0.565,0.044,0.045,0.01,'#ffffff');
    }
    for (const s of [-1,1]) box(s*0.1,base+0.12,0.582,0.05,0.05,0.04,'#204637');
  } else if (accessory === 'straw') {
    rings(0,base,0,0.95,0.09,0.84,'#edb351',[[0,1],[1,0.93]],12);
    rings(0,base+0.07,0,0.55,0.38,0.49,'#ffdc84',[[0,1],[0.8,0.85],[1,0.7]],12);
    rings(0,base+0.09,0,0.56,0.1,0.5,'#bc4353',[[0,1],[1,0.96]],12);
  } else if (accessory === 'cap') {
    rings(0,base-0.06,0,0.62,0.43,0.53,'#ed415e',[[0,1],[0.6,0.88],[1,0.47]],10);
    orb(0,base-0.03,0.47,0.49,0.055,0.37,'#ae2851');
    box(0,base+0.05,0.484,0.16,0.14,0.04,'#ffebac');
    orb(0,base+0.39,0,0.07,0.04,0.07,'#ffb668');
  } else if (accessory === 'helmet') {
    rings(0,base,0,0.67,0.46,0.58,'#ffac17',[[0,1],[0.65,0.88],[1,0.53]],10);
    rings(0,base-0.07,0.06,0.74,0.11,0.68,'#ffcd36',[[0,1],[1,0.98]],10);
    box(0,base+0.04,0,0.14,0.47,0.92,'#ffdc51');
    box(0,base+0.07,0.56,0.25,0.13,0.04,'#fff9b0');
  } else if (accessory === 'glasses') {
    const ink = '#211529';
    box(0,head,0.57,0.18,0.05,0.045,ink);
    for (const s of [-1,1]) {
      const x = s*0.23;
      box(x,head-0.14,0.56,0.37,0.29,0.055,ink);
      box(x,head-0.10,0.595,0.3,0.21,0.025,'#533f74');
      box(x-0.075,head+0.025,0.615,0.103,0.045,0.02,'#bfe9fc');
      box(s*0.43,head,0.43,0.05,0.055,0.31,ink);
      orb(s*0.112,head-0.23,snout,0.13,0.077,0.053,ink);
      face(ink,[[s*0.11,head-0.21,snout],[s*0.18,head-0.31,snout],[s*0.37,head-0.16,snout]]);
    }
  }
}

// Traç simplificat de la cara de referència sobre el frontal de la samarreta.
function shirtPrint(face) {
  const ink = '#171421';
  function stroke(points, width) {
    for (let i = 1; i < points.length; i++) {
      const [a,b] = points[i-1], [c,d] = points[i];
      const scale = width / Math.hypot(c-a,d-b);
      const dx = (d-b)*scale, dy = (a-c)*scale;
      face(ink, [[a-dx,b-dy,0.324],[a+dx,b+dy,0.324],[c+dx,d+dy,0.324],[c-dx,d-dy,0.324]]);
    }
  }
  for (const s of [-1,1]) {
    stroke([[s*0.223,0.632],[s*0.166,0.666],[s*0.052,0.652],[s*0.031,0.665]],0.014);
    stroke([[s*0.19,0.578],[s*0.15,0.61],[s*0.068,0.61],[s*0.049,0.57],[s*0.18,0.57]],0.007);
    stroke([[s*0.113,0.608],[s*0.113,0.57]],0.024);
  }
  stroke([[-0.12,0.416],[-0.03,0.414],[0.092,0.427],[0.14,0.455]],0.009);
  stroke([[-0.12,0.431],[-0.115,0.397]],0.008);
  stroke([[0.203,0.506],[0.172,0.449],[0.15,0.375]],0.006);
}

function clothing(faces, x, z, angle, bob, stride, outfit, color) {
  const { face, box, orb, rings } = model(faces,x,bob,z,1,angle);
  const sleeves = { farmer:'#c44548', flowers:'#e74982', overalls:'#ffcf35', smile:'#fffefa', sailor:'#235192', heart:'#ff85af', bolt:'#37285e', banana:'#ffcd23' };
  const fabric = sleeves[outfit];
  for (const s of [-1,1]) {
    orb(s*0.355,0.66,-s*stride,0.15,0.17,0.16,fabric);
  }
  if (outfit === 'banana') {
    rings(0,0.19,0,0.49,0.76,0.42,fabric,[[0,0.5],[0.35,1],[1,0.84]]);
    for (const s of [-1,1]) {
      const strip = [[s*0.28,0.35,0.23],[s*0.51,0.91,0.27],[s*0.81,0.6,0.4],[s*0.85,0.31,0.51]];
      face('#fff3ad',strip,36);
      face('#f4a61f',[strip[1],[s*0.75,0.76,0.21],strip[2],strip[3]]);
    }
    // La pell envolta la cara i deixa espai per al barret.
    for (const s of [-1,1]) {
      orb(s*0.57,1.26,-0.13,0.205,0.58,0.48,fabric);
    }
    rings(0,1.52,-0.24,0.73,0.61,0.52,fabric,[[0,1],[0.48,0.75],[1,0.23]]);
    box(0,2.1,-0.24,0.21,0.13,0.19,'#664021');
  } else if (['sailor','heart','bolt'].includes(outfit)) {
    box(0,0.235,0,0.55,0.16,0.44,'#293052');
    box(0,0.32,0,0.64,0.54,0.63,fabric);
    if (outfit === 'sailor') {
      for (const y of [0.39,0.55,0.71]) box(0,y,0,0.65,0.065,0.64,'#fff4de');
    } else {
      const heart = outfit === 'heart';
      const pixels = heart ? ['0110110','1111111','1111111','0111110','0011100','0001000']
        : ['00111','01110','11111','00110','01100','01000'];
      pixels.forEach((row,j) => [...row].forEach((bit,i) => {
        if (bit === '1') box((i-(row.length-1)/2)*0.064,0.71-j*0.061,0.322,0.066,0.063,0.02,heart?'#bf164b':'#ffdf39');
      }));
    }
  } else if (outfit === 'flowers') {
    rings(0,0.22,0,0.53,0.65,0.43,fabric,[[0,1],[0.1,1],[0.59,0.57],[1,0.66]],10);
    rings(0,0.56,0,0.34,0.065,0.29,'#ffafba',[[0,1],[1,0.96]]);
    for (let i=0; i<8; i++) {
      const flower = model(faces,x,bob,z,1,angle+i*Math.PI/4);
      // Els pètals segueixen la inclinació de la faldilla.
      function petal(cx, cy, depth, tint) {
        flower.face(tint, Array.from({ length: 7 }, (_, k) => {
          const angle = k * 2 * Math.PI / 7;
          const height = cy + 0.047 * Math.sin(angle);
          return [cx + 0.047 * Math.cos(angle), 0.38 + height, depth - height * 0.55];
        }));
      }
      for (let j=0; j<5; j++) {
        const phase = j * 2 * Math.PI / 5;
        petal(Math.cos(phase)*0.065, Math.sin(phase)*0.058, 0.39, '#fff2e4');
      }
      petal(0,0,0.399,'#ffb329');
    }
  } else if (outfit === 'smile') {
    box(0,0.235,0,0.55,0.16,0.44,'#293052');
    box(0,0.32,0.02,0.61,0.53,0.6,fabric);
    shirtPrint(face);
  } else if (outfit === 'overalls') {
    rings(0,0.28,0,0.36,0.61,0.3,fabric,[[0,0.8],[0.37,1],[1,0.82]]);
    box(0,0.25,0,0.62,0.25,0.56,'#2556bc');
    box(0,0.43,0.28,0.43,0.26,0.07,'#3174e7');
    for (const s of [-1,1]) {
      box(s*0.17,0.64,0,0.092,0.22,0.66,'#3064c8');
      box(s*0.17,0.62,0.345,0.046,0.05,0.022,'#ffda64');
    }
  } else {
    box(0,0.26,0,0.58,0.24,0.51,'#704334');
    box(0,0.48,0,0.6,0.38,0.53,fabric);
    for (const x of [-0.2,0,0.2]) box(x,0.48,0.27,0.052,0.36,0.014,'#802f42');
    for (const y of [0.54,0.68]) box(0,y,0.281,0.6,0.035,0.016,'#ffb687');
    for (const s of [-1,1]) box(s*0.18,0.45,0,0.064,0.39,0.6,'#754125');
    box(0,0.427,0,0.64,0.09,0.62,'#3b2530');
    box(0,0.41,0.32,0.12,0.12,0.03,'#ffbf57');
  }
  orb(0,0.855,0,0.4,0.099,0.35,color);
  face(color,[[-0.23,0.86,0.29],[-0.35,0.85,0.22],[-0.39,0.62,0.26]],36);
}

function humanHead(parts, avatar, head, skin, time, color) {
  const { face, box, orb, rings } = parts;
  const { animal, accessory, fur: hair } = avatar;
  const covered = ['straw','cap','helmet','frog'].includes(accessory);
  const ink = '#301f32';
  const blink = time % 4260 < 128;
  const crown = covered ? 0.27 : 0.5;
  orb(0,head,0,0.57,0.48,0.52,skin);
  orb(0,head+0.07,-0.17,0.595,0.46,0.43,hair);
  rings(0,head+0.16,0,0.61,crown,0.55,hair,[[0,0.98],[0.34,1],[0.83,0.72],[1,0.38]],10);

  for (const side of [-1,1]) {
    orb(side*0.535,head-0.035,0,0.095,0.125,0.087,skin);
    box(side*0.204,head-0.09,0.483,0.072,blink ? 0.025 : 0.15,0.026,ink);
    if (!blink) box(side*0.204-0.014,head+0.008,0.501,0.026,0.035,0.01,'#fff7d3');
    box(side*0.206,head+0.115,0.479,0.15,animal === 'man' ? 0.044 : 0.026,0.025,ink);
    box(side*0.315,head-0.128,0.391,0.09,0.037,0.041,'#ee8a84');
  }
  face('#873c4a',[[-0.095,head-0.18,0.451],[0.095,head-0.18,0.451],
    [0.055,head-0.223,0.437],[-0.045,head-0.223,0.437]]);

  if (animal === 'man') {
    // Cabells curts amb un floc lateral i barba retallada.
    for (const side of [-1,1]) {
      box(side*0.495,head+0.015,0.19,0.1,0.27,0.19,hair);
      face('#583644',[[side*0.49,head-0.08,0.243],[side*0.36,head-0.29,0.346],
        [0,head-0.47,0.225],[0,head-0.31,0.444]]);
    }
    orb(0,head-0.367,0.138,0.315,0.126,0.24,'#583644');
    if (!covered) {
      orb(-0.17,head+0.435,0.246,0.43,0.231,0.33,hair);
      face(hair,[[-0.49,head+0.395,0.37],[0.24,head+0.47,0.52],[-0.34,head+0.113,0.51]],35);
    }
  } else if (animal === 'woman') {
    // Dues trenes amb llaços del color del jugador.
    for (const side of [-1,1]) {
      orb(side*0.48,head+0.07,0.15,0.14,0.32,0.25,hair);
      for (let i=0;i<4;i++) {
        const x = side * (0.53 + (i%2)*0.045 + Math.sin(time/440+i)*0.025);
        orb(x,head-0.16-i*0.16,0.09,0.148-i*0.012,0.137,0.155,hair);
      }
      box(side*0.55,head-0.584,0.1,0.255,0.087,0.31,color);
      face(hair,[[0,head+0.31,0.56],[side*0.49,head+0.3,0.41],[side*0.39,head+0.025,0.45]],34);
    }
  } else {
    // Rínxols arrodonits i pigues.
    for (let i=-2;i<=2;i++) {
      const y = head + (covered ? 0.21 : 0.32) - Math.abs(i)*(covered ? 0.02 : 0.047);
      orb(i*0.206,y,0.4-i*i*0.03,0.159,covered ? 0.078 : 0.171,0.164,hair);
    }
    for (const side of [-1,1]) {
      orb(side*0.53,head+0.08,-0.025,0.172,0.18,0.28,hair);
      for (let i=0;i<3;i++) box(side*(0.278+0.039*i),head-0.1+0.028*(i%2),0.433-i*0.03,0.022,0.022,0.024,'#793f35');
    }
  }
  headwear(parts,accessory,head,0.56);
}

function wings(parts, kind, bob, time) {
  const butterfly = kind === 'butterfly';
  const fold = 0.39 + 0.18*Math.sin(time/185);
  for (const s of [-1,1]) {
    const point = ([x,y]) => [s*x,y+bob,-0.32-x*fold];
    function panel(points, color, inner) {
      parts.face(color,points.map(point),34);
      const cx = points.reduce((sum,p)=>sum+p[0],0)/points.length;
      const cy = points.reduce((sum,p)=>sum+p[1],0)/points.length;
      for (const offset of [-0.012,0.012]) {
        parts.face(inner,points.map(([x,y])=>{
          const p = point([cx+(x-cx)*0.77,cy+(y-cy)*0.77]);
          p[2]+=offset;
          return p;
        }),37);
      }
    }
    if (butterfly) {
      panel([[0.08,0.75],[0.84,1.6],[1.35,1.66],[1.24,1.02],[0.76,0.78]],'#321d56','#dc58dc');
      panel([[0.08,0.75],[0.95,0.85],[1.13,0.48],[0.78,0.22],[0.43,0.33]],'#321d56','#6798ff');
      for (const pos of [[1.05,1.39],[0.88,1.2],[0.8,0.56]]) {
        parts.orb(...point(pos),0.075,0.085,0.05,'#fff3af');
      }
    } else {
      for (let i=0;i<4;i++) {
        const x=1.29-i*0.12, y=1.62-i*0.35;
        const root=0.93-i*0.11;
        panel([[0.13,root],[x-0.38,y-0.05],[x,y],[x-0.17,y-0.25],[0.19,root-0.13]],'#9ac4ff','#fffbea');
      }
    }
  }
}

export function characterModel(faces, x, z, color, time, walking, angle, avatar) {
  const { animal, accessory, fur } = avatar;
  const parts = model(faces,x,0,z,1,angle);
  const { face, box, orb, oval } = parts;
  const human = Object.hasOwn(HUMANS, animal);
  const skin = human ? '#eda779' : fur;
  const stride = walking ? Math.sin(time * 0.015) * 0.19 : 0;
  const bob = Math.abs(stride) * 0.51 + Math.sin(time / 510) * 0.016;
  const head = 1.27 + bob;
  oval(0,0.065,0,0.68,0.45,'#241d40');
  // Cua, botes, granota i mocador.
  if (animal === 'cat' || animal === 'dog') {
    const length = animal === 'cat' ? 6 : 4;
    for (let i = 0; i < length; i++) {
      const wag = Math.sin(time / (animal === 'cat' ? 490 : 130) + i / 4);
      orb(0.31+i*0.09,0.46+i*i*0.019+wag*0.08,-0.26,0.11,0.14,0.1,i>3 ? color : fur);
    }
  } else if (animal === 'turtle') {
    orb(0,0.61+bob,-0.24,0.58,0.53,0.43,'#eab85c');
    orb(0,0.62+bob,-0.31,0.54,0.48,0.44,'#337b55');
    orb(0,0.62+bob,-0.62,0.29,0.28,0.16,'#70a052');
  } else if (animal === 'hamster') {
    orb(0,0.38+bob,-0.34,0.14,0.14,0.14,'#fff1d6');
  }
  for (const side of [-1,1]) {
    orb(side*0.16,0.17,side*stride,0.135,0.17,0.18,'#382741');
    orb(side*0.34,0.58+bob,-side*stride,0.12,0.22,0.135,skin);
  }
  clothing(faces,x,z,angle,bob,stride,avatar.outfit ?? 'farmer',color);
  if (accessory === 'angel' || accessory === 'butterfly') wings(parts,accessory,bob,time);
  if (human) {
    humanHead(parts,avatar,head,skin,time,color);
    return;
  }
  orb(0,head,0,0.65,0.48,0.53,fur);
  const hat = ['straw','cap','helmet','frog'].includes(accessory);
  for (const s of [-1,1]) {
    if (animal === 'dog') {
      orb(s*0.56,head-0.025,0,0.19,0.44,0.27,'#773d37');
    } else if (animal === 'hamster') {
      if (!hat) {
        orb(s*0.45,head+0.38,0,0.22,0.22,0.15,fur);
        orb(s*0.45,head+0.39,0.092,0.14,0.14,0.08,'#ff99a7');
      }
      orb(s*0.32,head-0.18,0.29,0.285,0.25,0.225,'#ffeccf');
    } else if (animal === 'turtle') {
      orb(s*0.34,head+0.12,0.31,0.18,0.18,0.15,'#649456');
      orb(s*0.21,head+0.015,0.455,0.15,0.19,0.085,'#fff4bc');
    } else if (!hat) {
      const tip = [s*0.54,head+0.85,-0.01];
      const inner = [s*0.09,head+0.35,0.23], outer = [s*0.57,head+0.12,0.19];
      face(fur,[inner,outer,tip],35);
      face(fur,[outer,tip,[s*0.36,head+0.18,-0.34]],23);
      face(fur,[inner,tip,[s*0.36,head+0.18,-0.34]],29);
      face('#ed819d',[[s*0.24,head+0.37,0.217],[s*0.505,head+0.29,0.177],[s*0.49,head+0.69,0.065]]);
    }
    if (animal === 'cat') {
      for (const tilt of [-1,1]) {
        face('#52354a',[[s*0.32,head-0.12,0.47],[s*0.32,head-0.145,0.47],
          [s*0.72,head-0.13+tilt*0.08,0.41]]);
      }
    }
    const eye = animal === 'turtle' ? 0.55 : 0.49;
    const blink = time % 4260 < 128;
    box(s*0.21,head-0.085,eye,0.068,blink ? 0.025 : 0.17,0.028,'#21182e');
    if (!blink) box(s*0.21-0.012,head+0.027,eye+0.02,0.025,0.04,0.01,'#fffbbc');
    box(s*0.35,head-0.13,0.398,0.11,0.045,0.055,'#ff8ba4');
  }
  if (animal === 'dog') {
    orb(0,head-0.18,0.48,0.26,0.18,0.19,'#ffe8c8');
    orb(0,head-0.095,0.65,0.115,0.082,0.07,'#302039');
  } else if (animal === 'turtle') {
    box(0,head-0.175,0.475,0.2,0.03,0.03,'#334639');
  } else {
    face('#923d60',[[-0.05,head-0.087,0.497],[0.05,head-0.087,0.497],[0,head-0.138,0.5]]);
  }
  headwear(parts,accessory,head,animal === 'dog' ? 0.69 : 0.56);
}

export function crop(faces, type, x, z, lift) {
  const { box, orb, cone, rings } = model(faces,x,lift,z);
  const green = '#6ce384';
  if (type === 'flower') {
    box(0,0,0,0.1,0.74,0.1,green);
    for (let i=0; i<8; i++) {
      orb(0.29*Math.cos(i*Math.PI/4),0.74+0.29*Math.sin(i*Math.PI/4),0,0.13,0.15,0.12,'#ffcf44');
    }
    orb(0,0.74,0.1,0.22,0.22,0.15,'#873745');
  } else if (type === 'corn') {
    orb(0,0.55,0,0.26,0.52,0.25,'#ffe65e');
    for (const side of [-1,1]) cone(side*0.16,0.03,0,0.19,0.66,0.2,green);
  } else if (type === 'carrot') {
    rings(0,0,0,0.31,0.83,0.31,'#ff8635',[[0,0],[0.84,1],[1,0.76]]);
    for (const side of [-1,0,1]) cone(side*0.13,0.78,0,0.12,0.42,0.12,green);
  } else if (type === 'pumpkin') {
    for (let i=0; i<6; i++) orb(Math.cos(i*1.047)*0.23,0.38,Math.sin(i*1.047)*0.23,0.28,0.38,0.28,'#ffa134');
    box(0,0.67,0,0.12,0.25,0.12,green);
  } else {
    if (type === 'berry') {
      rings(0,0,0,0.39,0.76,0.39,'#ff4976',[[0,0.16],[0.62,1],[1,0.74]]);
      for (const n of [-1,0,1]) box(n*0.15,0.42,0.35,0.04,0.07,0.04,'#ffec8d');
    } else {
      orb(0,0.42,0,0.43,0.41,0.43,'#ff4347');
      box(0,0.75,0,0.08,0.25,0.08,'#56273d');
    }
    orb(0.15,0.84,0,0.24,0.09,0.15,green);
  }
}

// El model de l’objecte es mostra damunt del moble i queda desat a dins quan es lliura.
export function deliveryStation(faces, map, station, radius, active, done, itemColor) {
  const { face, box } = model(faces,station.x,0,station.z);
  const marker = active ? '#94ff86' : done ? '#67e6cb' : '#a9a0bb';
  const trim = itemColor || marker;
  const point = (i,r) => [Math.cos(i*Math.PI/12)*r,0.058,Math.sin(i*Math.PI/12)*r];
  if (active) {
    for (let i=0; i<24; i++) {
      face(marker,[point(i,radius),point(i+1,radius),point(i+1,radius-0.18),point(i,radius-0.18)],35);
    }
  }
  if (map === 'moon') {
    box(0,0,-1,2.2,0.22,0.92,'#373957');
    box(0,0.22,-1,1.94,0.5,0.8,'#a4aed1');
    box(0,0.35,-0.58,1.48,0.2,0.08,trim);
    box(0,0.72,-1,2.2,0.11,0.92,active || done ? marker : '#45476a');
    for (const side of [-1,1]) box(side,0.8,-1,0.14,0.36,0.3,marker);
  } else if (map === 'farm') {
    box(0,0,-1,2.1,0.67,0.85,'#794335');
    for (const y of [0.09,0.34,0.59]) box(0,y,-0.56,2,0.18,0.08,'#db935a');
    for (const x of [-0.88,0.88]) box(x,0,-0.53,0.15,0.86,0.1,'#ffcb81');
    box(0,0.75,-1,2.1,0.08,0.95,marker);
  } else if (map === 'library') {
    box(0,0,-1.41,2.2,1.98,0.12,'#462744');
    for (const side of [-1,1]) box(side*1.03,0,-1,0.14,2,0.96,'#88513f');
    for (const y of [0.12,0.66,1.93]) box(0,y,-1,2.2,0.1,1,trim);
    for (let i=-4;i<=4;i++) box(i*0.21,0.22,-0.95,0.18,0.4,0.61,trim);
    for (const s of [-1,1]) {
      box(s*0.81,0.76,-1,0.19,1,0.82,trim);
      box(s*0.81,1.5,-0.58,0.19,0.1,0.035,'#ffdb95');
    }
  } else {
    box(0,0,-1,2.1,0.96,0.86,'#de6381');
    box(0,0.93,-1,2.2,0.14,1,'#ffe3bd');
    for (const x of [-0.8,-0.4,0,0.4,0.8]) box(x,0.1,-0.55,0.18,0.78,0.05,'#ffc795');
    box(0,1.08,-1,1.5,0.08,0.92,marker);
  }
}
