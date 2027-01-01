// Flowing wave ribbons with "bits" drifting off the crests. They bend gently towards the pointer.
(() => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const ribbons = [
    { base: 0.66, height: 0.17, length: 1.25, speed: 0.5, band: 0.2, lines: 4, hue: ['#6a5cf0', '#8b81f6', '#4d8ff0'], alpha: 0.2 },
    { base: 0.6, height: 0.2, length: 1.0, speed: -0.66, band: 0.17, lines: 4, hue: ['#1661e7', '#23b9ef', '#8667fb'], alpha: 0.26 },
    { base: 0.74, height: 0.13, length: 1.6, speed: 0.92, band: 0.12, lines: 3, hue: ['#168cf5', '#34d0f6', '#3f7df3'], alpha: 0.2 },
  ];

  document.querySelectorAll('.ribbon canvas').forEach((canvas) => {
    const ctx = canvas.getContext('2d');
    const holder = canvas.parentElement;
    const section = holder.parentElement;
    let width = 0;
    let height = 0;
    let time = 8;
    let last = 0;
    let frame = 0;
    let visible = false;
    let bits = [];
    const pointer = { x: 0, y: 0, pull: 0, target: 0 };

    const crest = (ribbon, x) => {
      const u = (x / Math.max(width, 700)) * Math.PI * 2 * ribbon.length;
      const t = time * ribbon.speed;
      const wave = Math.sin(u + t) * 0.62 + Math.sin(u * 0.53 - t * 0.7 + 1.7) * 0.5 + Math.sin(u * 1.9 + t * 1.3) * 0.13;
      const near = Math.exp(-(((x - pointer.x) / 190) ** 2)) * pointer.pull;
      return height * (ribbon.base + wave * ribbon.height) + (pointer.y - height * ribbon.base) * near * 0.28;
    };
    // The band swells and narrows as it travels, which gives the ribbon its twist.
    const thickness = (ribbon, x) => height * ribbon.band * (0.62 + 0.38 * Math.sin((x / Math.max(width, 700)) * 5 - time * ribbon.speed * 1.4));

    function trace(ribbon, share, reverse) {
      const step = 14;
      const count = Math.ceil(width / step) + 1;
      for (let i = 0; i <= count; i += 1) {
        const x = (reverse ? count - i : i) * step;
        const y = crest(ribbon, x) + thickness(ribbon, x) * share;
        if (i || reverse) ctx.lineTo(x, y);
        else ctx.moveTo(x, y);
      }
    }

    function draw() {
      if (!width) return;
      ctx.clearRect(0, 0, width, height);
      ribbons.forEach((ribbon) => {
        const paint = ctx.createLinearGradient(0, 0, width, 0);
        ribbon.hue.forEach((color, i) => paint.addColorStop(i / 2, color));
        ctx.fillStyle = paint;
        ctx.strokeStyle = paint;
        ctx.globalAlpha = ribbon.alpha;
        ctx.beginPath();
        trace(ribbon, 0);
        trace(ribbon, 1, true);
        ctx.closePath();
        ctx.fill();
        for (let line = 0; line < ribbon.lines; line += 1) {
          ctx.globalAlpha = line ? 0.34 - line * 0.05 : 0.9;
          ctx.lineWidth = line ? 1 : 2.2;
          ctx.beginPath();
          trace(ribbon, line * 0.22);
          ctx.stroke();
        }
      });
      bits.forEach((bit) => {
        const age = bit.age / bit.life;
        ctx.globalAlpha = Math.sin(age * Math.PI) * 0.85;
        ctx.fillStyle = bit.color;
        ctx.save();
        ctx.translate(bit.x, bit.y);
        ctx.rotate(bit.turn);
        ctx.fillRect(-bit.size / 2, -bit.size / 2, bit.size, bit.size);
        ctx.restore();
      });
      ctx.globalAlpha = 1;
    }

    function animate(now) {
      frame = requestAnimationFrame(animate);
      const delta = last ? Math.min((now - last) / 1000, 0.05) : 0;
      last = now;
      time += delta;
      pointer.pull += (pointer.target - pointer.pull) * Math.min(1, delta * 4);

      if (bits.length < Math.min(34, width / 38) && Math.random() < delta * 9) {
        const ribbon = ribbons[Math.floor(Math.random() * ribbons.length)];
        const x = Math.random() * width;
        bits.push({
          x,
          y: crest(ribbon, x),
          size: 3 + Math.random() * 6,
          turn: Math.random() * 3,
          spin: (Math.random() - 0.5) * 2,
          dx: (Math.random() - 0.3) * 26,
          dy: -18 - Math.random() * 34,
          age: 0,
          life: 2.6 + Math.random() * 2.6,
          color: Math.random() < 0.24 ? '#ffb347' : '#3fb2f7',
        });
      }
      bits.forEach((bit) => {
        bit.age += delta;
        bit.x += bit.dx * delta;
        bit.y += bit.dy * delta;
        bit.turn += bit.spin * delta;
      });
      bits = bits.filter((bit) => bit.age < bit.life);
      draw();
    }

    const update = () => {
      cancelAnimationFrame(frame);
      last = 0;
      if (visible && !document.hidden && !calm.matches) frame = requestAnimationFrame(animate);
      else draw();
    };
    new ResizeObserver(() => {
      const ratio = Math.min(devicePixelRatio || 1, 1.5);
      width = holder.clientWidth;
      height = holder.clientHeight;
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      draw();
    }).observe(holder);
    new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(section);
    document.addEventListener('visibilitychange', update);
    calm.addEventListener('change', update);
    section.addEventListener('pointermove', (event) => {
      const box = canvas.getBoundingClientRect();
      pointer.x = event.clientX - box.left;
      pointer.y = event.clientY - box.top;
      pointer.target = 1;
    }, { passive: true });
    section.addEventListener('pointerleave', () => { pointer.target = 0; });
  });
})();
