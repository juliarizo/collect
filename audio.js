// Christian Petzold, Minuet en sol major, BWV Anh. 114 (quadern de 1725).
// Adaptació de la primera secció. Cada posició dura una corxera, el guió allarga la nota.
const melody = [
  'd-GABc','d-G-G-','e-cdef','g-G-G-',
  'c-dcBA','B-cBAG','F-GABG','A-----',
  'd-GABc','d-G-G-','e-cdef','g-G-G-',
  'c-dcBA','B-cBAG','A-BAGF','G-----',
];
const notes = { F:66, G:67, A:69, B:71, c:72, d:74, e:76, f:78, g:79 };
const bass = [43,47,48,47,45,43,38,38,43,47,48,47,45,43,38,43];

// Preparem un sol bucle en memòria, sense temporitzadors lligats als fotogrames.
export function* minuet(rate) {
  const eighth = Math.round(rate * 30/96);
  const samples = new Float32Array(2 * melody.length * 6 * eighth);
  const cache = new Map();
  function pluck(start, key, beats, level, bright) {
    const step = 2*Math.PI*440*2**((key-69)/12)/rate;
    const length = Math.floor(beats*eighth);
    const id = [key,length,bright].join('/');
    if (!cache.has(id)) {
      const note = new Float32Array(length);
      for (let i=0;i<length;i++) {
        const t = i/rate, phase = i*step;
        const envelope = Math.min(1,t*110,(length-i)*22/rate)*Math.exp(-3.2*t);
        note[i] = envelope*(Math.sin(phase) + bright*Math.sin(phase*2) + 0.075*Math.sin(phase*3));
      }
      cache.set(id,note);
    }
    const note = cache.get(id);
    for (let i=0;i<length;i++) samples[(start*eighth+i)%samples.length] += level*note[i];
  }
  for (let bar=0;bar<melody.length*2;bar++) {
    yield;
    const index = bar%melody.length;
    const line = melody[index];
    const repeat = bar >= melody.length;
    pluck(bar*6,bass[index],5.8,0.19,0.28);
    pluck(bar*6+2,bass[index]+12,3,0.09,0.14);
    for (let i=0;i<6;i++) {
      if (line[i] === '-') continue;
      let duration = 1;
      while (line[i+duration] === '-') duration++;
      const key = notes[line[i]];
      pluck(bar*6+i,key,duration+0.65,i ? 0.28 : 0.33,repeat ? 0.08 : 0.21);
      if (repeat) pluck(bar*6+i,key-12,duration,0.105,0.15);
    }
  }
  return samples;
}

export function gameSounds(before, after, id) {
  if (!before || before.code !== after.code || before.round !== after.round ||
      !['playing','lobby'].includes(before.phase)) return [];
  const prev = before.players.find(player=>player.id===id);
  const me = after.players.find(player=>player.id===id);
  if (!prev || !me) return [];
  const events = [];
  if (me.collected.length > prev.collected.length) events.push('pickup');
  if (me.delivered.length > prev.delivered.length) events.push('delivery');
  if (me.score > prev.score) events.push('reward');
  if (!events.length && before.phase === after.phase && (me.x !== prev.x || me.z !== prev.z)) events.push('step');
  return events;
}

export function setupAudio() {
  const music = document.getElementById('music-volume');
  const effects = document.getElementById('effects-volume');
  const storageKey = 'collect.audio';
  let ctx, soundtrack, fx, noise, lastStep = -1, foot = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    for (const input of [music,effects]) {
      if (Number.isFinite(saved?.[input.id])) input.value = saved[input.id];
    }
  } catch { /* Sense emmagatzematge fem servir els volums del menú. */ }

  function update() {
    for (const input of [music,effects]) {
      document.getElementById(input.id+'-value').textContent = input.value+'%';
    }
    if (!ctx) return;
    soundtrack.gain.setTargetAtTime(music.valueAsNumber/100,ctx.currentTime,0.02);
    fx.gain.setTargetAtTime(effects.valueAsNumber/100,ctx.currentTime,0.012);
  }

  const score = minuet(22050);
  function prepareMusic() {
    const {value,done} = score.next();
    if (!done) return requestAnimationFrame(prepareMusic);
    const loop = ctx.createBufferSource();
    loop.buffer = ctx.createBuffer(1,value.length,22050);
    loop.buffer.getChannelData(0).set(value);
    loop.loop = true;
    loop.connect(soundtrack);
    loop.start();
  }

  function activate() {
    if (document.hidden) return;
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      try { ctx = new Audio(); } catch { return; }
      soundtrack = ctx.createGain();
      fx = ctx.createGain();
      for (const bus of [soundtrack,fx]) {
        bus.gain.value = 0;
        bus.connect(ctx.destination);
      }
      update();
      noise = ctx.createBuffer(1,Math.ceil(ctx.sampleRate*0.2),ctx.sampleRate);
      const data = noise.getChannelData(0);
      for (let i=0;i<data.length;i++) data[i] = Math.random()*2-1;
      prepareMusic();
    }
    if (ctx.state !== 'running') ctx.resume().catch(()=>{});
  }

  // Soroll filtrat per als passos i cops, i polsos curts per a la interfície.
  function pulse(kind, from, to, length, volume, delay=0, hold=0) {
    const time = ctx.currentTime+delay;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0,time);
    gain.gain.linearRampToValueAtTime(volume,time+0.004);
    if (hold) gain.gain.setValueAtTime(volume,time+hold);
    gain.gain.exponentialRampToValueAtTime(0.0001,time+length);
    gain.connect(fx);
    let source, frequency;
    if (kind === 'noise') {
      source = ctx.createBufferSource();
      source.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      frequency = filter.frequency;
      source.connect(filter).connect(gain);
    } else {
      source = ctx.createOscillator();
      source.type = kind;
      frequency = source.frequency;
      source.connect(gain);
    }
    frequency.setValueAtTime(from,time);
    frequency.exponentialRampToValueAtTime(to,time+length);
    source.start(time);
    source.stop(time+length);
  }

  function play(event,map) {
    if (!ctx || document.hidden || !effects.valueAsNumber) return;
    if (event === 'step') {
      if (ctx.currentTime-lastStep < 0.24) return;
      lastStep = ctx.currentTime;
      foot = 1-foot;
      const surface = { farm:2600, library:820, bakery:1600, moon:480 }[map] ?? 1250;
      pulse('noise',surface,190,0.13,0.21);
      pulse('sine',135+foot*24,55,0.095,0.16);
    } else if (event === 'click') {
      pulse('triangle',920,310,0.055,0.23);
    } else if (event === 'pickup') {
      // Un pop ascendent amb una cua brillant, sense trepitjades al damunt.
      lastStep = ctx.currentTime;
      pulse('triangle',480,1480,0.17,0.42,0,0.065);
      pulse('sine',1510,1660,0.24,0.24,0.075,0.035);
    } else if (event === 'delivery') {
      pulse('noise',1950,210,0.15,0.33);
      pulse('triangle',300,80,0.14,0.42);
      pulse('sine',1250,980,0.19,0.25,0.065);
    } else if (event === 'reward') {
      pulse('sine',1980,1890,0.38,0.24,0.15);
      pulse('sine',2800,2690,0.28,0.1,0.17);
    }
  }

  update();
  for (const input of [music,effects]) {
    input.addEventListener('input',()=>{
      activate();
      update();
      try {
        localStorage.setItem(storageKey,JSON.stringify({
          [music.id]:music.valueAsNumber, [effects.id]:effects.valueAsNumber,
        }));
      } catch { /* El volum es manté igualment durant la sessió. */ }
    });
  }
  effects.addEventListener('change',()=>play('click'));
  document.addEventListener('keydown',event=>{ if (!event.repeat) activate(); });
  document.addEventListener('pointerdown',activate,{passive:true});
  document.addEventListener('click',event=>{
    activate();
    if (event.target.closest('button:not(:disabled):not([data-key]):not(#touch-pick)')) play('click');
  },true);
  document.addEventListener('visibilitychange',()=>{
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(()=>{});
    else activate();
  });

  return (before,after,id)=>{
    for (const event of gameSounds(before,after,id)) play(event,after.map);
  };
}
