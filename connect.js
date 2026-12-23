const TAU = 2 * Math.PI;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const lerp = (start, end, amount) => start + (end - start) * amount;
const smoothstep = (value) => value * value * (3 - 2 * value);
const range = (value, start, end) => smoothstep(clamp((value - start) / (end - start)));

export function createConnectScene(section) {
  const canvas = section.querySelector(".connect__canvas");
  const ctx = canvas?.getContext("2d") || null;
  const lighting = section.querySelector(".connect__lighting");
  const bridge = section.querySelector(".connect__bridge");
  const inner = section.querySelector(".connect__inner");
  const heading = section.querySelector(".connect__heading");
  const controls = section.querySelector(".connect__controls");

  // Reveal any resume or contact link automatically once a verified href is populated.
  for (const link of section.querySelectorAll("[data-optional-link]")) {
    const href = (link.getAttribute("href") || "").trim();
    link.hidden = !href || href === "#";
  }

  const stars = [];
  let width = 1;
  let height = 1;
  let pointerX = 0;
  let pointerY = 0;
  let driftX = 0;
  let driftY = 0;
  let presence = 0;
  let time = 0;
  let canvasDrawn = false;

  function resize() {
    width = Math.max(1, section.clientWidth);
    height = Math.max(1, section.clientHeight);
    if (!ctx) return;

    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    canvasDrawn = false;

    const count = width < 720 ? 38 : 64;
    while (stars.length < count) {
      const flare = stars.length < 5;
      stars.push({
        x: Math.random(),
        y: Math.random(),
        depth: 0.22 + Math.random() * 0.78,
        size: flare ? 1.4 + Math.random() * 0.5 : 0.55 + Math.random() * 0.95,
        opacity: flare ? 0.35 + Math.random() * 0.25 : 0.1 + Math.random() * 0.28,
        speedX: (Math.random() - 0.5) * 0.0045,
        speedY: -0.0025 - Math.random() * 0.0055,
        phase: Math.random() * TAU,
        burgundy: !flare && Math.random() < 0.16,
        flare,
      });
    }
    stars.length = count;
  }

  function setPointer(x, y) {
    pointerX = clamp(x, -1, 1);
    pointerY = clamp(y, -1, 1);
  }

  function updateScroll(viewHeight) {
    const rect = section.getBoundingClientRect();
    presence = smoothstep(clamp((viewHeight * 0.96 - rect.top) / Math.max(1, viewHeight * 0.55)));
    const headingProgress = range(presence, 0.12, 0.85);
    const controlsProgress = range(presence, 0.28, 1);

    bridge.style.setProperty("--connect-bridge-opacity", range(presence, 0, 0.55));
    heading.style.setProperty("--connect-heading-opacity", headingProgress);
    heading.style.setProperty("--connect-heading-y", `${lerp(20, 0, headingProgress)}px`);
    if (controls) {
      controls.style.setProperty("--connect-controls-opacity", controlsProgress);
      controls.style.setProperty("--connect-controls-y", `${lerp(16, 0, controlsProgress)}px`);
    }
  }

  function render(delta, active = true, instant = false) {
    if (!ctx) return;
    if (!active || presence <= 0.01) {
      if (canvasDrawn) {
        ctx.clearRect(0, 0, width, height);
        canvasDrawn = false;
      }
      return;
    }

    time += delta;
    const follow = instant || delta <= 0 ? 1 : 1 - Math.exp(-5 * delta);
    driftX += (pointerX - driftX) * follow;
    driftY += (pointerY - driftY) * follow;

    if (lighting) {
      lighting.style.transform = `translate3d(${driftX * 10}px, ${driftY * 8}px, 0)`;
    }
    if (inner) {
      inner.style.transform = `translate3d(${driftX * -3}px, ${driftY * -2.5}px, 0)`;
    }

    canvasDrawn = true;
    ctx.clearRect(0, 0, width, height);

    for (const star of stars) {
      if (delta > 0) {
        star.x = (star.x + star.speedX * delta + 1) % 1;
        star.y = (star.y + star.speedY * delta + 1) % 1;
      }
      const x = star.x * width + driftX * star.depth * 14;
      const y = star.y * height + driftY * star.depth * 11;
      const twinkle = 0.68 + 0.32 * Math.sin(time * 1.15 + star.phase);
      const alpha = presence * star.opacity * twinkle;

      ctx.fillStyle = star.burgundy ? "#c34c68" : "#e2ddda";
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, star.size, 0, TAU);
      ctx.fill();

      if (star.flare) {
        const arm = 7;
        ctx.strokeStyle = "#f2f4f3";
        ctx.lineWidth = 0.6;
        ctx.globalAlpha = alpha * 0.55;
        ctx.beginPath();
        ctx.moveTo(x - arm, y);
        ctx.lineTo(x + arm, y);
        ctx.moveTo(x, y - arm);
        ctx.lineTo(x, y + arm);
        ctx.stroke();
      }
    }
    ctx.globalAlpha = 1;
  }

  function reset() {
    pointerX = 0;
    pointerY = 0;
    driftX = 0;
    driftY = 0;
    presence = 1;
    lighting?.style.removeProperty("transform");
    inner?.style.removeProperty("transform");
    bridge.style.removeProperty("--connect-bridge-opacity");
    heading.style.removeProperty("--connect-heading-opacity");
    heading.style.removeProperty("--connect-heading-y");
    if (controls) {
      controls.style.removeProperty("--connect-controls-opacity");
      controls.style.removeProperty("--connect-controls-y");
    }
    if (ctx && canvasDrawn) {
      ctx.clearRect(0, 0, width, height);
      canvasDrawn = false;
    }
  }

  return { resize, setPointer, updateScroll, render, reset };
}
