// The skyline and resting shells are drawn once at the banner's actual size.
// Only the extra shell needs an animation frame, and only after a button press.
export function drawHarbour(canvas: HTMLCanvasElement) {
  const context = canvas.getContext('2d');
  if (!context) return { launch: () => {}, dispose: () => {} };
  const ctx = context;
  const still = document.createElement('canvas');
  const base = still.getContext('2d')!;
  let w = 0,
    h = 0,
    frame = 0,
    shot = 0;
  const gold = '#ffca7b',
    pink = '#ff798f',
    blue = '#78cdff';

  function burst(
    c: CanvasRenderingContext2D,
    x: number,
    y: number,
    r: number,
    colour: string,
    phase = 1,
  ) {
    const glow = c.createRadialGradient(x, y, 0, x, y, r * 1.3);
    glow.addColorStop(0, '#ffffeb');
    glow.addColorStop(0.13, colour + '42');
    glow.addColorStop(1, colour + '00');
    c.fillStyle = glow;
    c.fillRect(x - r * 1.3, y - r * 1.3, r * 2.6, r * 2.6);
    for (let i = 0; i < 148; i++) {
      const angle = i * 2.4 + x * 0.02;
      const length = r * phase * (0.73 + 0.27 * Math.sin(i * 13.71));
      const dx = Math.cos(angle) * length,
        dy = Math.sin(angle) * length;
      const fall = r * (0.17 + 0.09 * Math.cos(i * 3.7)) * phase * phase;
      const endX = x + dx,
        endY = y + dy + fall;
      c.strokeStyle = colour + (i % 4 ? '52' : 'a8');
      c.lineWidth = i % 3 === 0 ? 1 : 0.55;
      c.beginPath();
      const tail = (i % 11) * 0.047;
      c.moveTo(x + dx * tail, y + dy * tail);
      c.quadraticCurveTo(x + dx * 0.75, y + dy * 0.75 + fall * 0.4, endX, endY);
      c.stroke();
      c.fillStyle = i % 3 ? colour : '#fff6d9';
      c.fillRect(endX, endY, 1.6, 1.6);
      if (i % 7 === 0) {
        c.fillRect(endX - 2, endY, 5, 0.8);
        c.fillRect(endX, endY - 2, 0.8, 5);
      }
    }
  }

  function resize() {
    cancelAnimationFrame(frame);
    w = canvas.clientWidth;
    h = canvas.clientHeight;
    if (!w || !h) return;
    const ratio = Math.min(devicePixelRatio, 2);
    canvas.width = still.width = Math.round(w * ratio);
    canvas.height = still.height = Math.round(h * ratio);
    base.scale(ratio, ratio);
    ctx.scale(ratio, ratio);
    const shore = Math.round(h * 0.84);
    const compact = w < 700;
    let seed = 2027;
    const random = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    for (let i = 0; i < w / 3; i++) {
      base.fillStyle = i % 5 ? '#bedbff78' : gold;
      base.fillRect(random() * w, random() * shore, 1.2, 1.2);
    }
    base.globalCompositeOperation = 'lighter';
    burst(base, w * 0.8, h * 0.29, h * (compact ? 0.36 : 0.48), gold);
    burst(base, w * 0.95, h * 0.45, h * 0.23, pink);
    if (!compact) {
      burst(base, w * 0.56, h * 0.33, h * 0.34, pink);
      burst(base, w * 0.65, h * 0.51, h * 0.19, blue);
      burst(base, w * 0.39, h * 0.54, h * 0.17, gold);
    }
    base.globalCompositeOperation = 'source-over';

    // Layered waterfront, with broken horizontal reflections below each building.
    for (let i = 0; i < 2; i++) {
      for (let x = 0; x < w;) {
        const width = Math.floor(5 + random() * 18);
        const height = Math.floor(6 + random() ** 3 * (i ? 32 : 57));
        const top = shore - height;
        const light = random() > 0.55 ? gold : blue;
        base.fillStyle = i ? '#0b132a' : '#202c50';
        base.fillRect(x, top, width, height);
        if (height > 37) base.fillRect(x + width / 2, top - 10, 1, 10);
        base.fillStyle = light + (i ? 'ba' : '80');
        for (let j = x + 2; j < x + width - 1; j += 4)
          for (let k = top + 2; k < shore; k += 4)
            if (random() < 0.45) base.fillRect(j, k, 1.6, 1);
        for (let k = 0; k < 14; k++) {
          base.fillStyle = light + (k < 3 ? '7d' : '35');
          base.fillRect(
            x + random() * width,
            shore + random() * k * 3,
            random() * 10,
            0.85,
          );
        }
        x += width + 1;
      }
    }
    ctx.drawImage(still, 0, 0, w, h);
  }
  const observer = new ResizeObserver(resize);
  observer.observe(canvas);

  function launch() {
    if (!w || !h) return;
    cancelAnimationFrame(frame);
    const x = w * (w < 700 ? [0.69, 0.89, 0.79] : [0.69, 0.46, 0.89])[shot % 3];
    const colour = [blue, gold, pink][shot++ % 3];
    const start = performance.now();
    const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches;
    function draw(now: number) {
      const t = reduced ? 0.58 : Math.min(1, (now - start) / 1700);
      ctx.clearRect(0, 0, w, h);
      ctx.drawImage(still, 0, 0, w, h);
      ctx.save();
      ctx.globalCompositeOperation = 'lighter';
      ctx.globalAlpha = Math.min(1, (1 - t) * 3);
      burst(ctx, x, h * 0.34, h * 0.42, colour, 1 - (1 - t) ** 3);
      ctx.restore();
      if (!reduced && t < 1) frame = requestAnimationFrame(draw);
    }
    draw(start);
  }
  return {
    launch,
    dispose() {
      observer.disconnect();
      cancelAnimationFrame(frame);
    },
  };
}
