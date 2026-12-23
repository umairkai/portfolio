const TAU = 2 * Math.PI;
const DISK_TILT = -13 * Math.PI / 180;
const DISK_FLATTENING = 0.25;
const diskCos = Math.cos(DISK_TILT);
const diskSin = Math.sin(DISK_TILT);
const clamp = (value) => Math.max(0, Math.min(1, value));

export function createBlackHole(section) {
  const art = section.querySelector(".horizon__art");
  const canvas = section.querySelector(".horizon__particles");
  const ctx = canvas.getContext("2d");
  const stars = [];
  const particles = [];
  let width = 1;
  let height = 1;
  let artWidth = 1;
  let artHeight = 1;
  let artX = 0;
  let artY = 0;
  let time = 0;
  let pointerX = 0;
  let pointerY = 0;
  let driftX = 0;
  let driftY = 0;
  let canvasWasDrawn = false;

  function resetParticle(particle, initial = false) {
    particle.angle = Math.random() * TAU;
    particle.radius = initial ? 0.17 + Math.random() * 0.35 : 0.42 + Math.random() * 0.1;
    particle.depth = 0.32 + Math.random() * 0.68;
    particle.speed = 0.036 + Math.random() * 0.064;
    particle.radialSpeed = Math.random() < 0.27 ? 0.004 + Math.random() * 0.008 : 0;
    particle.size = 0.45 + particle.depth * 0.78;
    particle.opacity = 0.05 + Math.random() * 0.26;
    particle.colour = Math.random() < 0.1 ? "#a04d63" : "#e0ddda";
    particle.fade = initial ? 1 : 0;
  }

  function resize(viewWidth, viewHeight) {
    width = viewWidth;
    height = viewHeight;
    artWidth = Math.max(1, art.offsetWidth);
    artHeight = Math.max(1, art.offsetHeight);
    artX = art.offsetLeft;
    artY = art.offsetTop;
    if (!ctx) return;

    const ratio = Math.min(devicePixelRatio || 1, 1.25, Math.sqrt(1700000 / (width * height)));
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    canvasWasDrawn = false;

    const small = width < 820 || height < 490;
    const starCount = small ? 15 : 24;
    while (stars.length < starCount) {
      stars.push({ x: Math.random(), y: Math.random(),
        size: 0.48 + Math.random() * 0.62, opacity: 0.07 + Math.random() * 0.22 });
    }
    stars.length = starCount;
    const particleCount = small ? 43 : 96;
    while (particles.length < particleCount) {
      const particle = {};
      resetParticle(particle, true);
      particles.push(particle);
    }
    particles.length = particleCount;
  }

  function setPointer(x, y) {
    pointerX = (clamp(x) - 0.5) * 12;
    pointerY = (clamp(y) - 0.5) * 8;
  }

  function drawParticles(state, delta, centerX, centerY, scaledWidth) {
    for (const particle of particles) {
      // A smaller orbit advances faster. Radius is a fraction of the image width.
      particle.angle += delta * particle.speed / particle.radius;
      particle.radius -= delta * particle.radialSpeed;
      particle.fade = Math.min(1, particle.fade + delta * 0.48);
      if (particle.radius < 0.15) resetParticle(particle);

      const radius = particle.radius * scaledWidth;
      const planeX = Math.cos(particle.angle) * radius;
      const planeY = Math.sin(particle.angle) * radius * DISK_FLATTENING;
      const x = planeX * diskCos - planeY * diskSin;
      const y = planeX * diskSin + planeY * diskCos;
      // Keep new points and their short trails out of the existing event horizon.
      const clearance = Math.hypot(x, y * 0.97) / scaledWidth;
      const outside = clamp((clearance - 0.143) / 0.075);
      if (outside <= 0) continue;

      const life = clamp((particle.radius - 0.15) / 0.07) * particle.fade;
      const depth = (Math.sin(particle.angle) + 1) / 2;
      ctx.globalAlpha = state.orbits * particle.opacity * life * outside * (0.55 + depth * 0.45);
      ctx.fillStyle = particle.colour;
      ctx.fillRect(centerX + x, centerY + y, particle.size, particle.size);
      if (particle.depth > 0.90 && clearance > 0.22) {
        ctx.globalAlpha *= 0.34;
        ctx.strokeStyle = particle.colour;
        ctx.lineWidth = 0.6;
        const tangentX = -Math.sin(particle.angle) * diskCos - Math.cos(particle.angle) * DISK_FLATTENING * diskSin;
        const tangentY = -Math.sin(particle.angle) * diskSin + Math.cos(particle.angle) * DISK_FLATTENING * diskCos;
        ctx.beginPath();
        ctx.moveTo(centerX + x, centerY + y);
        ctx.lineTo(centerX + x - tangentX * 4, centerY + y - tangentY * 4);
        ctx.stroke();
      }
    }
  }

  function render(state, delta) {
    time += delta;
    const follow = 1 - Math.exp(-5 * delta);
    driftX += (pointerX - driftX) * follow;
    driftY += (pointerY - driftY) * follow;

    const shiftX = (width / 2 - artX) * (1 - state.settle) + driftX + Math.sin(time * 0.23) * 1.7;
    const shiftY = (height / 2 - artY) * (1 - state.settle) + driftY + Math.sin(time * 0.31) * 1.4;
    const scale = state.artScale * (1 + Math.sin(time * 0.25) * 0.0035);
    if (state.art > 0) {
      art.style.transform = `translate(-50%, -50%) translate3d(${shiftX}px, ${shiftY}px, 0) scale(${scale})`;
    }
    if (!ctx) return;
    if (state.stars <= 0 && state.orbits <= 0) {
      if (canvasWasDrawn) ctx.clearRect(0, 0, width, height);
      canvasWasDrawn = false;
      return;
    }

    canvasWasDrawn = true;
    ctx.clearRect(0, 0, width, height);
    const centerX = artX + shiftX;
    const centerY = artY + shiftY + artHeight * scale * 0.015;
    const scaledWidth = artWidth * scale;

    ctx.fillStyle = "#e2ddda";
    for (const star of stars) {
      const x = star.x * width;
      const y = star.y * height;
      const clearance = Math.hypot(x - centerX, y - centerY) / scaledWidth;
      const behindArt = 1 - state.art * (1 - clamp((clearance - 0.15) / 0.22));
      ctx.globalAlpha = state.stars * star.opacity * behindArt;
      ctx.fillRect(x, y, star.size, star.size);
    }
    if (state.orbits > 0) drawParticles(state, delta, centerX, centerY, scaledWidth);
    ctx.globalAlpha = 1;
  }

  function reset() {
    setPointer(0.5, 0.5);
    driftX = 0;
    driftY = 0;
    art.style.removeProperty("transform");
    if (ctx && canvasWasDrawn) ctx.clearRect(0, 0, width, height);
    canvasWasDrawn = false;
  }

  return { resize, render, setPointer, reset };
}
