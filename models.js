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

export function cat(faces, x, z, color, time, walking, angle = 0, fur = '#eee2ce') {
  const { face, box, orb, rings, oval } = model(faces,x,0,z,1,angle);
  const stride = walking ? Math.sin(time * 0.015) * 0.19 : 0;
  const bob = Math.abs(stride) * 0.51 + Math.sin(time / 510) * 0.016;
  const head = 1.27 + bob;
  oval(0,0.065,0,0.68,0.45,'#241d40');
  // Cua, botes, granota i mocador.
  for (let i = 0; i < 6; i++) {
    orb(0.31 + i * 0.09,0.46 + i * i * 0.019 + Math.sin(time / 490 + i / 4) * 0.08,
      -0.26,0.11,0.14,0.1,i > 3 ? color : fur);
  }
  for (const side of [-1,1]) {
    orb(side*0.16,0.17,side*stride,0.135,0.17,0.18,'#382741');
    orb(side*0.34,0.58+bob,-side*stride,0.12,0.22,0.135,fur);
  }
  rings(0,0.26+bob,0,0.35,0.68,0.29,'#304968',[[0,0.8],[0.32,1],[1,0.72]]);
  box(0,0.42+bob,0.27,0.28,0.21,0.03,'#46768b');
  orb(0,0.86+bob,0,0.41,0.13,0.36,color);
  face(color,[[0.04,0.87+bob,0.35],[0.3,0.87+bob,0.27],[0.25,0.59+bob,0.32]],36);
  orb(0,head,0,0.65,0.48,0.53,fur);
  for (const s of [-1,1]) {
    const tip = [s*0.54,head+0.85,-0.01];
    const inner = [s*0.09,head+0.35,0.23], outer = [s*0.57,head+0.12,0.19];
    face(fur,[inner,outer,tip],35);
    face(fur,[outer,tip,[s*0.36,head+0.18,-0.34]],23);
    face(fur,[inner,tip,[s*0.36,head+0.18,-0.34]],29);
    face('#ed819d',[[s*0.24,head+0.37,0.217],[s*0.505,head+0.29,0.177],[s*0.49,head+0.69,0.065]]);
    const blink = time % 4260 < 128;
    box(s*0.21,head-0.085,0.49,0.068,blink ? 0.025 : 0.17,0.028,'#21182e');
    if (!blink) box(s*0.21-0.012,head+0.027,0.51,0.025,0.04,0.01,'#fffbbc');
    box(s*0.35,head-0.13,0.398,0.11,0.045,0.055,'#ff8ba4');
  }
  face('#923d60',[[-0.05,head-0.087,0.497],[0.05,head-0.087,0.497],[0,head-0.138,0.5]]);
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
