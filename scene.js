import { interior, collectible } from './interiors.js';
import { SHOP, MAPS, STATIONS, DELIVERY_RADIUS, COLORS, randomFrom, normalizeAvatar } from './farm.js';
import { t, itemName } from './i18n.js';
import { model, characterModel, crop, deliveryStation } from './models.js';
import { landscape } from './landscape.js';
import { renderer } from './render.js';
import { lunarLandscape, spaceSky } from './moon.js';
import { petModel, followPet } from './pets.js';
import { warehouse } from './warehouse.js';

function buildWorld(map,seed,preview) {
  if (map === 'warehouse') return warehouse();
  if (map === 'moon') return lunarLandscape(seed);
  return map === 'farm' ? landscape(seed,preview) : interior(map,seed);
}

// Les partícules queden al punt on el jugador ha trepitjat.
function particle(faces, aura, x, z, age, index) {
  const color = SHOP[aura].color;
  const {face,oval} = model(faces,x,0.095+age*0.24,z,1-age*0.86,index*1.9+age);
  if (aura === 'stars') {
    const tip = i => {
      const r = i%2 ? 0.13 : 0.35;
      return [Math.sin(i*Math.PI/5)*r,0,Math.cos(i*Math.PI/5)*r];
    };
    for (let i=0;i<10;i++) face(color,[[0,0.06,0],tip(i),tip(i+1)],i%2 ? 40 : 31);
  } else if (aura === 'leaves') {
    for (const s of [-1,1]) face(s>0 ? color : '#35c075',[[0,0,-0.37],[s*0.21,0,0.08],[0,0,0.36]],36);
  } else {
    oval(0,0,0,0.26,0.26,color);
    oval(0,0.015,0,0.12,0.12,'#fff5dc');
  }
}

export function drawPortrait(canvas, avatar, angle, playerColor) {
  const screen = renderer(canvas, Boolean(playerColor));
  const faces = [];
  screen.begin({ x:0, y:1.65, z:4.4, pitch:0.13, zoom:avatar.accessory === 'angel' || avatar.accessory === 'butterfly' ? 1.48 : 1.65 },360,320);
  if (!playerColor) screen.clear('#34264f');
  if (!playerColor && avatar.aura && avatar.aura !== 'none') {
    for (let i=0;i<6;i++) particle(faces,avatar.aura,(i-2.5)*0.42,0.29+0.14*(i%2),0.24+i*0.08,i);
  }
  characterModel(faces,0,0,playerColor ?? COLORS[0],900,false,angle,avatar);
  petModel(faces,avatar.pet,0.95,0.4,900,false,angle);
  screen.draw(faces);
  screen.present();
}

export function drawPet(canvas, type) {
  const screen = renderer(canvas);
  const faces = [];
  screen.begin({ x:0, y:type === 'bird' || type === 'cloud' ? 1.8 : 1, z:3.3, pitch:0.15, zoom:2.1 },240,180);
  screen.clear('#34264f');
  petModel(faces,type,0,0,900,false,-0.2);
  screen.draw(faces);
  screen.present();
}

export function mapPreview(canvas, map) {
  const screen = renderer(canvas);
  const world = buildWorld(map,2010,true);
  const view = map === 'moon'
    ? { x:0, y:2.1, z:-3.5, pitch:0.11, zoom:0.91 }
    : map === 'farm'
    ? { x:1.5, y:2.8, z:5, pitch:0.14, zoom:1.18 }
    : { x:8, y:5.8, z:1, pitch:0.43, zoom:0.87 };
  screen.begin(view,240,138);
  if (map === 'moon') screen.clear('#0d0a29');
  screen.draw(world.ground);
  for (const prop of [...world.grass,...world.scenery]) {
    if (screen.visible(prop.x,2,prop.z,7)) screen.draw(prop.faces);
  }
  const faces = [];
  if (map === 'farm') crop(faces,'pumpkin',2.6,0.8,0.12);
  else if (map === 'moon') {
    collectible(faces,'goldStar',-1.6,-7.2,0.48);
    collectible(faces,'emerald',1.8,-7.6,0.12);
  } else collectible(faces,map === 'library' ? 'green' : 'cake',8,-4,0.28);
  screen.draw(faces);
  screen.present();
  if (map === 'moon') spaceSky(screen,240,138);
}

export function cropIcon(type) {
  const canvas = document.createElement('canvas');
  const icon = renderer(canvas);
  const faces = [];
  collectible(faces,type,0,0,0);
  icon.begin({ x:0, y:1.14, z:3, pitch:0.2, zoom:2.32 },28,28);
  icon.clear('#483060');
  icon.draw(faces);
  icon.present();
  return canvas;
}

export function createScene(canvas, getGame) {
  const screen = renderer(canvas);
  const { ctx, project } = screen;
  const positions = new Map();
  const random = randomFrom(301);
  const stars = Array.from({length:125}, () => [random(),random()*0.36,random()*7]);
  let world, lastWorld, lastRound, lastFrame = -100;
  let background, backgroundKey;

  function glow(x,y,radius,color) {
    const gradient = ctx.createRadialGradient(x,y,0,x,y,radius);
    gradient.addColorStop(0,color+'aa');
    gradient.addColorStop(0.35,color+'40');
    gradient.addColorStop(1,color+'00');
    ctx.fillStyle = gradient;
    ctx.fillRect(x-radius,y-radius,radius*2,radius*2);
  }

  function sky(time,w,h) {
    for (const [x,y,phase] of stars) {
      if (!screen.isSky(Math.floor(x*w),Math.floor(y*h))) continue;
      ctx.fillStyle = Math.sin(phase+time/950)>0 ? '#ffe1b8' : '#ac95d9';
      ctx.fillRect(Math.floor(x*w),Math.floor(y*h),1,1);
    }
    const x = Math.round(w*0.735), y = Math.round(h*0.119);
    glow(x,y,45,'#ff9cc7');
    for (let row=-13;row<=13;row++) {
      const span = Math.round(Math.sqrt(178-row*row));
      ctx.fillStyle = row>5 ? '#ff9cad' : '#ffe4ad';
      for (let i=x-span;i<x+span;i++) if (screen.isSky(i,y+row)) ctx.fillRect(i,y+row,1,1);
    }
  }

  function label(x,y,z,text,highlight) {
    const [u,v,inverse] = project([x,y,z]);
    if (inverse <= 0) return;
    ctx.font = '10px "Pixel Digivolve", monospace';
    const width = Math.ceil(ctx.measureText(text).width)+8;
    ctx.fillStyle = highlight ? '#8effc6' : '#241a38';
    ctx.fillRect(u-Math.floor(width/2),v-8,width,16);
    ctx.textAlign = 'center';
    ctx.fillStyle = highlight ? '#18152f' : '#ffefd4';
    ctx.fillText(text,u,v+3);
  }

  function frame(time) {
    requestAnimationFrame(frame);
    const elapsed = time-lastFrame;
    if (elapsed < 31) return;
    lastFrame = time;
    const { state,id,avatar } = getGame();
    const viewer = state?.players.find(player=>player.id===id);
    if (state?.phase === 'voting') return;
    const celebrating = state?.phase === 'finished';
    const lobby = state?.phase === 'lobby';
    const preview = celebrating || !viewer;
    const map = lobby ? 'warehouse' : preview ? 'farm' : state.map;
    const seed = preview ? 2010 : state.seed;
    const key = map+'-'+seed+'-'+preview;
    if (key !== lastWorld) {
      world = buildWorld(map,seed,preview);
      lastWorld = key;
    }
    const round = key+'-'+state?.round;
    if (round !== lastRound) {
      positions.clear();
      lastRound = round;
    }
    const aspect = canvas.clientWidth / Math.max(canvas.clientHeight,1);
    const narrow = canvas.clientWidth < 720;
    const h = Math.round(Math.min(narrow ? 510 : 360,Math.max(240,canvas.clientHeight/2.55)));
    const w = Math.round(h*aspect);
    const actors = [];
    if (!preview) {
      for (const player of state.players) {
        const pos = positions.get(player.id) ?? { x:player.x,z:player.z,angle:0 };
        const dx = player.x-pos.x, dz = player.z-pos.z;
        const moving = Math.hypot(dx,dz) > 0.08;
        if (moving) pos.angle = Math.atan2(dx,dz);
        const blend = 1-Math.exp(-elapsed/73);
        pos.x += dx*blend;
        pos.z += dz*blend;
        const aura = player.avatar?.aura;
        if (aura && aura !== 'none') {
          pos.trail = (pos.trail ?? []).filter(mark=>time-mark.born < 850);
          const last = pos.trail.at(-1);
          if (moving && (!last || Math.hypot(pos.x-last.x,pos.z-last.z)>0.42)) {
            pos.trail.push({x:pos.x,z:pos.z,born:time});
          }
        }
        positions.set(player.id,pos);
        if (player.avatar?.pet && player.avatar.pet !== 'none') {
          pos.pet = followPet(pos.pet,pos,elapsed);
        }
        actors.push({ ...player,...pos,moving });
      }
    }
    const focus = positions.get(id);
    const distance = narrow ? 19 : 15;
    const pitch = 0.87;
    const camera = preview
      ? { x:narrow ? 1.65 : 1.65-aspect*0.96, y:1.85, z:6.3, pitch:narrow ? 0.09 : 0.064, zoom:narrow ? 0.79 : 0.91 }
      : { x:focus.x, y:distance*Math.sin(pitch), z:focus.z+distance*Math.cos(pitch), pitch, zoom:narrow ? 0.68 : 0.93 };
    if (lobby && viewer) Object.assign(camera, {
      x:narrow ? focus.x : -3, y:narrow ? 13 : 17, z:(narrow ? focus.z : 0)+12,
      pitch:0.87, zoom:narrow ? 0.72 : 0.9,
    });
    screen.begin(camera,w,h);
    const cacheKey = [key,w,h,narrow].join('/');
    if (preview && backgroundKey === cacheKey) {
      screen.restore(background);
    } else {
      if (!preview) screen.clear(map === 'moon' ? '#0d0a29' : '#251c42');
      screen.draw(world.ground);
      for (const patch of world.grass) {
        if (screen.visible(patch.x,0,patch.z,4.5)) screen.draw(patch.faces);
      }
      for (const prop of world.scenery) {
        if (!screen.visible(prop.x,3,prop.z,7)) continue;
        let faded = false;
        if (!preview) {
          const barn = world.house && prop.x === world.house.x && prop.z === world.house.z;
          const behind = prop.z-focus.z;
          faded = Math.abs(prop.x-focus.x) < (prop.w ? prop.w/2+0.6 : barn ? 4.6 : 1.6) && behind > 0 && behind < (barn ? 9 : 4.6);
        }
        screen.draw(prop.faces, faded);
      }
      if (preview) {
        background = screen.capture();
        backgroundKey = cacheKey;
      }
    }
    const faces = [];
    const available = [];
    const stations = [];
    if (preview && !celebrating) {
      characterModel(faces,1.65,1.75,viewer?.color ?? COLORS[0],time,false,-0.29,
        viewer?.avatar ?? avatar ?? normalizeAvatar());
      petModel(faces,(viewer?.avatar ?? avatar)?.pet,0.65,2.1,time,false,-0.29);
      crop(faces,'pumpkin',2.79,1.72,0.05);
      crop(faces,'flower',3.13,1.3,0.08);
    } else if (!preview) {
      for (const station of STATIONS[map] ?? []) {
        if (!screen.visible(station.x,1,station.z,4)) continue;
        const { type,x,z } = station;
        const done = viewer.delivered.includes(type);
        const active = !done && viewer.collected.includes(type);
        const item = MAPS[map].items[type];
        deliveryStation(faces,map,station,DELIVERY_RADIUS,active,done,item.color);
        const height = map === 'library' ? 2.03 : map === 'bakery' ? 1.16 : 0.83;
        const lift = done ? (map === 'library' ? 0.77 : height) : height + 0.22 + 0.09*Math.sin(time/300+x);
        collectible(faces,type,x,z-1,lift);
        if (state.targets.includes(type)) stations.push({ x,z,active,done,height,name:itemName(type) });
      }
      for (const item of state.items) {
        if (viewer.collected.includes(item.type)) continue;
        if (!screen.visible(item.x,1,item.z,3)) continue;
        available.push(item);
        collectible(faces,item.type,item.x,item.z,0.27+Math.sin(time/330+item.x)*0.14);
      }
      for (const player of actors) {
        for (const mark of player.trail ?? []) {
          particle(faces,player.avatar.aura,mark.x,mark.z,(time-mark.born)/850,mark.born);
        }
        characterModel(faces,player.x,player.z,player.color,time,player.moving,player.angle,player.avatar ?? normalizeAvatar());
        if (player.pet) {
          petModel(faces,player.avatar.pet,player.pet.x,player.pet.z,time,player.pet.moving,player.pet.angle);
        }
      }
    }
    screen.draw(faces);
    screen.present();
    if (map === 'moon') spaceSky(screen,w,h);
    if (preview) {
      sky(time,w,h);
      glow(w*0.9,h*0.61,h*0.35,'#28b892');
    }
    for (const lamp of world.lights) {
      const [u,v,inverse] = project([lamp.x,lamp.y,lamp.z]);
      if (inverse>0) glow(u,v,Math.min(76,h*inverse*1.45),lamp.light);
    }
    if (preview) {
      for (const [x,y,phase] of stars.slice(0,22)) {
        const u = Math.floor(x*w+Math.sin(time/1700+phase)*7);
        const v = Math.floor((y+0.51)*h+Math.cos(time/1100+phase)*6);
        glow(u,v,6,'#65ffba');
        ctx.fillStyle='#d5ff8e';
        ctx.fillRect(u,v,1,1);
      }
    } else {
      for (const station of stations) {
        const [u,v,inverse] = project([station.x,station.height,station.z-1]);
        if (inverse <= 0) continue;
        if (station.active) glow(u,v,17,'#5dffb4');
        const distance = Math.hypot(station.x-focus.x,station.z-focus.z);
        if (distance < 10) {
          const caption = station.done ? '✓ ' + station.name : '↓ ' + station.name;
          label(station.x,station.height+1.93,station.z-1,caption,station.active);
        }
      }
      for (const item of available) {
        const [u,v] = project([item.x,1.8,item.z]);
        const offset = Math.round(Math.sin(time/260+item.z)*2);
        ctx.fillStyle='#ffef93';
        ctx.fillRect(u-3,v+offset,7,2);
        ctx.fillRect(u-1,v+2+offset,3,2);
        if (Math.hypot(item.x-focus.x,item.z-focus.z)<3.2) {
          label(item.x,2.6,item.z,itemName(item.type),false);
        }
      }
      for (const player of actors) {
        if (player.id!==id) label(player.x,2.65,player.z,player.name,false);
      }
      label(focus.x,2.8,focus.z,t('scene.you'),true);
    }
  }
  requestAnimationFrame(frame);
}

export function drawTrail(canvas, aura) {
  const screen = renderer(canvas);
  const faces = [];
  screen.begin({x:0,y:4,z:1,pitch:1.33,zoom:1.02},180,128);
  screen.clear('#34264f');
  for (let i=0;i<8;i++) {
    particle(faces,aura,1.9-i*0.56,0.65*Math.sin(i*0.84),i/9,i);
  }
  screen.draw(faces);
  screen.present();
}
