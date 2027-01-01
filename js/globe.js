// Dotted globe centred on Lahore. Drag to rotate; the technology chips orbit in front of and behind it.
(() => {
  const stage = document.querySelector('.globe');
  const canvas = stage?.querySelector('canvas');
  const ctx = canvas?.getContext('2d');
  if (!ctx) return;

  const pin = stage.querySelector('.globe-pin');
  const chips = [...stage.querySelectorAll('.chip')];
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const RAD = Math.PI / 180;
  const TAU = Math.PI * 2;
  const vector = (lon, lat) => [
    Math.cos(lat * RAD) * Math.sin(lon * RAD),
    Math.sin(lat * RAD),
    Math.cos(lat * RAD) * Math.cos(lon * RAD),
  ];

  // Simplified coastlines, used only to decide where to place dots.
  const continents = [
    [[-168, 64], [-154, 72], [-122, 73], [-96, 79], [-64, 75], [-60, 55], [-54, 48], [-70, 42], [-80, 25], [-90, 29], [-97, 19], [-85, 15], [-79, 8], [-92, 15], [-109, 26], [-123, 41], [-128, 53], [-144, 60], [-163, 55]],
    [[-82, 11], [-70, 13], [-62, 7], [-51, 4], [-35, -6], [-40, -19], [-51, -29], [-58, -38], [-67, -56], [-75, -49], [-73, -35], [-71, -19], [-80, -7]],
    [[-72, 60], [-58, 62], [-44, 60], [-25, 70], [-18, 81], [-46, 84], [-62, 80]],
    [[-17, 35], [-5, 37], [12, 36], [31, 32], [35, 23], [43, 12], [51, 11], [42, 1], [39, -9], [34, -21], [23, -35], [15, -34], [13, -23], [10, -7], [3, 4], [-8, 5], [-17, 17]],
    [[-10, 36], [-9, 44], [1, 44], [-6, 51], [4, 53], [10, 60], [12, 69], [26, 71], [33, 66], [50, 68], [68, 75], [101, 76], [122, 73], [151, 71], [177, 66], [161, 58], [140, 50], [135, 43], [121, 39], [123, 28], [109, 20], [108, 12], [102, 2], [98, 11], [91, 23], [83, 18], [78, 7], [72, 20], [60, 25], [56, 27], [52, 17], [44, 12], [36, 28], [29, 33], [23, 36], [14, 40], [6, 42], [1, 37]],
    [[112, -22], [115, -34], [130, -35], [141, -39], [152, -33], [153, -25], [146, -16], [142, -11], [137, -18], [127, -14]],
    [[96, 5], [106, 1], [111, -8], [101, -6]], [[108, 7], [117, 7], [119, 1], [115, -4], [109, -3]],
    [[130, -2], [143, -3], [151, -9], [140, -8]], [[44, -15], [50, -12], [49, -21], [44, -26]],
    [[130, 31], [142, 45], [145, 43], [137, 34]], [[166, -45], [175, -37], [178, -38], [172, -46]],
  ];
  const onLand = (lon, lat) => continents.some((shape) => {
    let inside = false;
    shape.forEach(([x, y], i) => {
      const [px, py] = shape[(i || shape.length) - 1];
      if ((y > lat) !== (py > lat) && lon < ((px - x) * (lat - y)) / (py - y) + x) inside = !inside;
    });
    return inside;
  });

  const land = [];
  for (let lat = -57; lat <= 83; lat += 2.5) {
    const step = 2.5 / Math.max(Math.cos(lat * RAD), 0.25);
    for (let lon = -179; lon < 180; lon += step) if (onLand(lon, lat)) land.push(vector(lon, lat));
  }

  const home = vector(74.3, 31.5);
  const cities = [[-0.1, 51.5], [55.3, 25.2], [103.8, 1.3], [139.7, 35.7], [151.2, -33.9], [28, -26.2], [-74, 40.7], [13.4, 52.5]].map(([lon, lat]) => vector(lon, lat));
  const along = (to, t) => {
    const point = home.map((value, axis) => value + (to[axis] - value) * t);
    const spread = Math.hypot(...home.map((value, axis) => to[axis] - value));
    const lift = (1 + Math.sin(t * Math.PI) * 0.16 * spread) / Math.hypot(...point);
    return point.map((value) => value * lift);
  };
  const routes = cities.map((city) => Array.from({ length: 33 }, (_, i) => along(city, i / 32)));

  const palettes = {
    light: { ocean: ['#ffffff', '#e4efff', '#a9c6f0'], land: '#2e6fc4', route: 'rgba(36,108,235,.5)', city: '#176fe5', rim: '#9dbfee', ring: 'rgba(23,111,229,.28)' },
    dark: { ocean: ['#234d80', '#112c55', '#07142b'], land: '#7fb4e6', route: 'rgba(107,180,255,.6)', city: '#9fdcff', rim: '#4778b0', ring: 'rgba(120,180,255,.28)' },
  };

  let size = 0;
  let time = 0;
  let last = 0;
  let frame = 0;
  let visible = false;
  let drag = 0;
  let speed = 0;
  let grip = null;
  let released = 0;

  function draw() {
    if (!size) return;
    const colors = palettes[document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'];
    const radius = size * 0.375;
    const mid = size / 2;
    const turn = 58 * RAD + Math.sin(time * 0.16) * 0.42 - drag;
    const [ct, st, cp, sp] = [Math.cos(turn), Math.sin(turn), Math.cos(17 * RAD), Math.sin(17 * RAD)];
    const project = ([x, y, z]) => {
      const depth = x * st + z * ct;
      return [mid + (x * ct - z * st) * radius, mid - (y * cp - depth * sp) * radius, y * sp + depth * cp];
    };
    const dot = (x, y, r) => { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, TAU); };
    const ringHalf = (from) => {
      ctx.beginPath();
      ctx.ellipse(mid, mid, radius * 1.27, radius * 0.44, -0.3, from, from + Math.PI);
      ctx.strokeStyle = colors.ring;
      ctx.lineWidth = 1.2;
      ctx.stroke();
    };

    ctx.clearRect(0, 0, size, size);
    ringHalf(Math.PI);

    const ocean = ctx.createRadialGradient(mid - radius * 0.45, mid - radius * 0.5, 0, mid, mid, radius);
    colors.ocean.forEach((color, i) => ocean.addColorStop(i / 2, color));
    ctx.beginPath();
    dot(mid, mid, radius);
    ctx.fillStyle = ocean;
    ctx.fill();
    ctx.strokeStyle = colors.rim;
    ctx.lineWidth = 1.5;
    ctx.stroke();

    const bands = [[], [], [], []];
    for (const point of land) {
      const projected = project(point);
      if (projected[2] > 0.03) bands[Math.min(3, Math.floor(projected[2] * 4))].push(projected);
    }
    ctx.fillStyle = colors.land;
    bands.forEach((band, i) => {
      ctx.globalAlpha = 0.34 + i * 0.22;
      ctx.beginPath();
      band.forEach(([x, y]) => dot(x, y, radius * (0.0048 + i * 0.0011)));
      ctx.fill();
    });
    ctx.globalAlpha = 1;

    ctx.beginPath();
    for (const route of routes) {
      let down = false;
      for (const point of route) {
        const [x, y, z] = project(point);
        const shown = z > 0 || Math.hypot(x - mid, y - mid) > radius;
        if (shown && down) ctx.lineTo(x, y);
        else if (shown) ctx.moveTo(x, y);
        down = shown;
      }
    }
    ctx.strokeStyle = colors.route;
    ctx.lineWidth = 1.4;
    ctx.stroke();

    ctx.fillStyle = colors.city;
    ctx.beginPath();
    cities.forEach((city) => {
      const [x, y, z] = project(city);
      if (z > 0.04) dot(x, y, 3);
    });
    ctx.fill();

    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    cities.forEach((city, i) => {
      const [x, y, z] = project(along(city, (time * 0.22 + i * 0.37) % 1));
      if (z > 0 || Math.hypot(x - mid, y - mid) > radius) dot(x, y, 2.6);
    });
    ctx.fill();

    const [hx, hy, hz] = project(home);
    if (hz > 0) {
      const pulse = (time * 0.55) % 1;
      ctx.beginPath();
      dot(hx, hy, 6);
      ctx.fill();
      ctx.beginPath();
      dot(hx, hy, 6 + pulse * 20);
      ctx.strokeStyle = `rgba(255,179,71,${1 - pulse})`;
      ctx.lineWidth = 2;
      ctx.stroke();
    }
    pin.style.transform = `translate(${hx}px, ${hy - 16}px) translate(-50%, -100%)`;
    pin.style.opacity = Math.max(0, Math.min(1, hz * 5));
    ringHalf(0);

    chips.forEach((chip, i) => {
      const angle = (TAU * i) / chips.length + time * 0.14;
      const across = Math.cos(angle) * radius * 1.27;
      const down = Math.sin(angle) * radius * 0.44;
      const front = Math.sin(angle);
      const half = chip.offsetWidth / 2;
      const x = Math.max(half, Math.min(size - half, mid + across * 0.955 + down * 0.296));
      const y = mid - across * 0.296 + down * 0.955;
      chip.style.transform = `translate(${x}px, ${y}px) translate(-50%, -50%) scale(${0.94 + front * 0.1})`;
      chip.style.zIndex = front > 0 ? 3 : 1;
    });
    stage.classList.add('ready');
  }

  function animate(now) {
    frame = requestAnimationFrame(animate);
    if (now - last < 15) return;
    const delta = last ? Math.min((now - last) / 1000, 0.06) : 0;
    last = now;
    time += delta;
    if (!grip) {
      drag += speed * delta;
      speed *= Math.exp(-delta * 2.5);
      if (now - released > 2500) drag *= Math.exp(-delta * 0.9); // ease back to Lahore
    }
    draw();
  }
  const update = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !document.hidden && !calm.matches) frame = requestAnimationFrame(animate);
    else draw();
  };

  canvas.addEventListener('pointerdown', (event) => {
    grip = { x: event.clientX, at: event.timeStamp };
    speed = 0;
    drag %= TAU;
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!grip) return;
    const moved = (event.clientX - grip.x) / (size * 0.375);
    speed = moved / Math.max((event.timeStamp - grip.at) / 1000, 0.008);
    drag += moved;
    grip = { x: event.clientX, at: event.timeStamp };
    if (calm.matches) draw();
  });
  const release = () => { grip = null; released = performance.now(); speed = Math.max(-5, Math.min(5, speed)); };
  canvas.addEventListener('pointerup', release);
  canvas.addEventListener('pointercancel', release);

  new ResizeObserver(() => {
    const ratio = Math.min(devicePixelRatio || 1, 2);
    size = stage.clientWidth;
    canvas.width = canvas.height = Math.round(size * ratio);
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    draw();
  }).observe(stage);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(stage);
  new MutationObserver(draw).observe(document.documentElement, { attributeFilter: ['data-theme'] });
  document.addEventListener('visibilitychange', update);
  calm.addEventListener('change', update);
})();
