// El radi de la roda controla la saturació i l’angle controla el to.
export function fromHex(hex) {
  const [r, g, b] = hex.slice(1).match(/../g).map(pair => parseInt(pair, 16));
  const value = Math.max(r, g, b);
  const delta = value - Math.min(r, g, b);
  let sector = 0;
  if (delta) {
    if (value === r) sector = (g - b) / delta;
    else if (value === g) sector = 2 + (b - r) / delta;
    else sector = 4 + (r - g) / delta;
  }
  return { hue: sector * Math.PI / 3, saturation: value ? delta / value : 0, value };
}

export function toHex(hue, saturation, value) {
  function channel(offset) {
    const sector = (hue * 3 / Math.PI + offset + 6) % 6;
    const amount = Math.max(0, Math.min(sector, 4 - sector, 1));
    const component = Math.round(value * (1 - saturation * amount));
    return component.toString(16).padStart(2, '0');
  }
  return '#' + channel(5) + channel(3) + channel(1);
}

export function colorWheel(onChange) {
  const wheel = document.getElementById('wheel');
  const cursor = document.getElementById('cursor');
  const brightness = document.getElementById('brightness');
  const output = document.getElementById('hex');
  const input = document.getElementById('fur-color');
  let hue = 0, saturation = 0;

  function update() {
    const value = brightness.valueAsNumber;
    const hex = toHex(hue, saturation, value);
    cursor.style.left = (50 + 50 * saturation * Math.cos(hue)) + '%';
    cursor.style.top = (50 + 50 * saturation * Math.sin(hue)) + '%';
    wheel.style.setProperty('--shade', 1 - value / 255);
    input.value = hex;
    output.value = hex.toUpperCase();
    output.style.setProperty('--sample', hex);
    onChange();
  }

  function move(x, y) {
    hue = Math.atan2(y, x);
    saturation = Math.min(1, Math.hypot(x, y));
    update();
  }

  function point(event) {
    const rect = wheel.getBoundingClientRect();
    move(2 * (event.clientX - rect.left) / rect.width - 1,
      2 * (event.clientY - rect.top) / rect.height - 1);
  }

  wheel.addEventListener('pointerdown', event => {
    wheel.setPointerCapture(event.pointerId);
    point(event);
  });
  wheel.addEventListener('pointermove', event => {
    if (wheel.hasPointerCapture(event.pointerId)) point(event);
  });
  wheel.addEventListener('keydown', event => {
    const dx = Number(event.key === 'ArrowRight') - Number(event.key === 'ArrowLeft');
    const dy = Number(event.key === 'ArrowDown') - Number(event.key === 'ArrowUp');
    if (!dx && !dy) return;
    event.preventDefault();
    move(saturation * Math.cos(hue) + dx * 0.03, saturation * Math.sin(hue) + dy * 0.03);
  });
  brightness.addEventListener('input', update);
  return function setColor(hex) {
    const color = fromHex(hex);
    hue = color.hue;
    saturation = color.saturation;
    brightness.value = color.value;
    update();
  };
}
