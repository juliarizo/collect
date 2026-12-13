// Rasteritzador de triangles amb perspectiva, búfer de profunditat i color de 15 bits.
export function renderer(canvas, transparent = false) {
  const ctx = canvas.getContext('2d', { alpha: transparent });
  let width, height, pixels, depth, image, camera, focal, sine, cosine;
  const palette = new Map();

  function begin(view, w, h) {
    if (w !== width || h !== height) {
      canvas.width = width = w;
      canvas.height = height = h;
      image = ctx.createImageData(w, h);
      pixels = new Uint32Array(image.data.buffer);
      depth = new Float32Array(w * h);
    }
    camera = view;
    focal = view.zoom * height;
    sine = Math.sin(view.pitch);
    cosine = Math.cos(view.pitch);
    depth.fill(0);
    if (transparent) {
      pixels.fill(0);
      return;
    }
    for (let y = 0; y < height; y++) {
      const t = Math.min(1, y / height * 2.65);
      pixels.fill(pack(29 + t * 181, 21 + t * 80, 72 + t * 84), y * width, (y + 1) * width);
    }
  }

  function project([x, y, z]) {
    const forward = camera.z - z;
    const up = y - camera.y;
    const distance = forward * cosine - up * sine;
    const scale = focal / distance;
    // Arrodonir aquí altera la profunditat interpolada dels camins sobre el terra.
    return [width / 2 + (x - camera.x) * scale,
      height / 2 - (forward * sine + up * cosine) * scale, 1 / distance];
  }

  function pack(r, g, b) {
    return 0xff000000 | (b & 248) << 16 | (g & 248) << 8 | (r & 248);
  }

  function shades(color) {
    if (palette.has(color)) return palette.get(color);
    const table = new Uint32Array(64);
    const rgb = parseInt(color.slice(1), 16);
    for (let i = 0; i < 64; i++) {
      const light = i / 32;
      const channel = c => Math.min(255, (c & 255) * light);
      table[i] = pack(channel(rgb >> 16), channel(rgb >> 8), channel(rgb));
    }
    palette.set(color, table);
    return table;
  }

  function triangle(a, b, c, colors, light, grain, faded) {
    const [ax, ay, az] = a, [bx, by, bz] = b, [cx, cy, cz] = c;
    const area = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
    if (!area) return;
    const left = Math.max(0, Math.ceil(Math.min(ax, bx, cx)));
    const right = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
    const top = Math.max(0, Math.ceil(Math.min(ay, by, cy)));
    const bottom = Math.min(height - 1, Math.floor(Math.max(ay, by, cy)));
    if (left > right || top > bottom) return;
    const du = (by - cy) / area, dv = (cy - ay) / area;
    for (let y = top; y <= bottom; y++) {
      let u = du * (left - cx) + (cx - bx) * (y - cy) / area;
      let v = dv * (left - cx) + (ax - cx) * (y - cy) / area;
      let index = y * width + left;
      for (let x = left; x <= right; x++, index++, u += du, v += dv) {
        if (faded && (x % 3 || y % 3)) continue;
        if (u < -0.00001 || v < -0.00001 || u + v > 1.00001) continue;
        const inverse = cz + u * (az - cz) + v * (bz - cz);
        if (inverse < depth[index]) continue;
        depth[index] = inverse;
        const noise = (Math.imul(index ^ (index >>> 5), 1597334677) >>> 28) - 8;
        const dither = ((x ^ y) & 1) * 2;
        const shade = Math.max(0, Math.min(63, light + noise * grain + dither));
        pixels[index] = colors[shade | 0];
      }
    }
  }

  // Descartem blocs de vegetació fora del camp de visió abans de projectar-ne les cares.
  function visible(x, y, z, radius) {
    const forward = camera.z - z;
    const up = y - camera.y;
    const distance = forward * cosine - up * sine;
    if (distance + radius < 0.2) return false;
    const horizontal = width / (2 * focal);
    const vertical = height / (2 * focal);
    return Math.abs(x - camera.x) <= distance * horizontal + radius * Math.sqrt(1 + horizontal ** 2)
      && Math.abs(forward * sine + up * cosine) <= distance * vertical + radius * Math.sqrt(1 + vertical ** 2);
  }

  function draw(faces, faded = false) {
    for (const { points, color, light, grain } of faces) {
      const vertices = points.map(project);
      if (vertices.every(p => p[2] <= 0 || p[2] > 5)) continue;
      if (vertices.some(p => p[2] <= 0 || p[2] > 5)) {
        // Retallem les cares que travessen el pla proper de la càmera.
        const clipped = [];
        for (let i = 0; i < points.length; i++) {
          const j = (i + 1) % points.length;
          const a = 1 / vertices[i][2], b = 1 / vertices[j][2];
          if (a >= 0.2) clipped.push(vertices[i]);
          if ((a >= 0.2) !== (b >= 0.2)) {
            const t = (0.2 - a) / (b - a);
            clipped.push(project(points[i].map((v, k) => v + (points[j][k] - v) * t)));
          }
        }
        vertices.splice(0, vertices.length, ...clipped);
      }
      const colors = shades(color);
      for (let i = 2; i < vertices.length; i++) {
        triangle(vertices[0], vertices[i - 1], vertices[i], colors, light, grain, faded);
      }
    }
  }

  function clear(color) {
    pixels.fill(shades(color)[32]);
  }

  function present() {
    ctx.putImageData(image, 0, 0);
  }

  function capture() {
    return { pixels: pixels.slice(), depth: depth.slice() };
  }

  function restore(saved) {
    pixels.set(saved.pixels);
    depth.set(saved.depth);
  }

  function isSky(x,y) { return depth[y * width + x] === 0; }

  return { visible, clear, isSky, begin, project, draw, present, ctx, capture, restore };
}
