const TAU = 2 * Math.PI;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));

const PETAL_PALETTE = ["#6d001a", "#7f132c", "#982740", "#49111c"];

export function createKatanaScene(section) {
  const media = section.querySelector(".about__media");
  const rings = section.querySelector(".about__rings");
  const stage = section.querySelector(".about__stage");
  const canvas = section.querySelector(".about__petals");
  const ctx = canvas?.getContext("2d") || null;

  const petals = [];
  let width = 1;
  let height = 1;
  let pointerX = 0;
  let pointerY = 0;
  let driftX = 0;
  let driftY = 0;
  let time = 0;
  let canvasDrawn = false;

  function resetPetal(petal, initial = false) {
    // Cluster petals gently around the spider lily and lower blade.
    const fromRight = Math.random() < 0.5;
    petal.originX = (fromRight ? 0.54 : 0.30) + Math.random() * 0.16;
    petal.originY = 0.36 + Math.random() * 0.40;
    petal.depth = 0.4 + Math.random() * 0.6;
    petal.length = 6 + petal.depth * 7;
    petal.width = 2.4 + petal.depth * 2.2;
    petal.angle = Math.random() * TAU;
    petal.spin = (Math.random() - 0.5) * 0.45;
    petal.driftX = (fromRight ? 1 : -1) * (3 + Math.random() * 8);
    petal.driftY = 7 + Math.random() * 11;
    petal.swayPhase = Math.random() * TAU;
    petal.swaySpeed = 0.6 + Math.random() * 0.7;
    petal.swayAmount = 4 + Math.random() * 7;
    petal.life = 5.5 + Math.random() * 4.5;
    petal.age = initial ? Math.random() * petal.life : 0;
    petal.opacity = 0.34 + petal.depth * 0.36;
    petal.colour = PETAL_PALETTE[Math.floor(Math.random() * PETAL_PALETTE.length)];
  }

  function resize() {
    width = Math.max(1, media.clientWidth);
    height = Math.max(1, media.clientHeight);
    if (!ctx) return;

    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    canvasDrawn = false;

    const count = width < 320 ? 8 : 11;
    while (petals.length < count) {
      const petal = {};
      resetPetal(petal, true);
      petals.push(petal);
    }
    petals.length = count;
  }

  function setPointer(x, y) {
    pointerX = clamp(x, -1, 1);
    pointerY = clamp(y, -1, 1);
  }

  function drawPetal(petal, progress) {
    // Tapered spider-lily petal curve with a narrow highlight rib.
    const x = petal.originX * width
      + petal.driftX * progress * 3.2
      + Math.sin(time * petal.swaySpeed + petal.swayPhase) * petal.swayAmount
      + driftX * (7 + petal.depth * 9);
    const y = petal.originY * height
      + petal.driftY * progress * 3.2
      + driftY * (5 + petal.depth * 7);

    const fade = Math.sin(Math.PI * progress);
    const alpha = petal.opacity * fade;
    if (alpha <= 0.01) return;

    const len = petal.length;
    const wid = petal.width * (0.7 + 0.3 * Math.abs(Math.cos(time * 0.9 + petal.swayPhase)));

    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(petal.angle + Math.sin(time * 0.8 + petal.swayPhase) * 0.28);
    ctx.globalAlpha = alpha;
    ctx.fillStyle = petal.colour;
    ctx.beginPath();
    ctx.moveTo(-len * 0.55, 0);
    ctx.bezierCurveTo(-len * 0.15, -wid, len * 0.35, -wid * 0.72, len * 0.58, -wid * 0.08);
    ctx.bezierCurveTo(len * 0.3, wid * 0.75, -len * 0.2, wid * 0.9, -len * 0.55, 0);
    ctx.fill();

    ctx.globalAlpha = alpha * 0.35;
    ctx.strokeStyle = "#c34c68";
    ctx.lineWidth = 0.6;
    ctx.beginPath();
    ctx.moveTo(-len * 0.42, 0);
    ctx.quadraticCurveTo(0, -wid * 0.16, len * 0.46, -wid * 0.05);
    ctx.stroke();
    ctx.restore();
  }

  function render(delta, visibility = 1) {
    time += delta;
    const follow = delta > 0 ? 1 - Math.exp(-6 * delta) : 1;
    driftX += (pointerX - driftX) * follow;
    driftY += (pointerY - driftY) * follow;

    if (rings) {
      rings.style.transform = `translate3d(${driftX * 4}px, ${driftY * 3}px, 0)`;
    }
    if (stage) {
      stage.style.transform = `translate3d(${driftX * 8}px, ${driftY * 6}px, 0)`;
    }

    if (!ctx) return;
    if (visibility <= 0.02) {
      if (canvasDrawn) {
        ctx.clearRect(0, 0, width, height);
        canvasDrawn = false;
      }
      return;
    }

    canvasDrawn = true;
    ctx.clearRect(0, 0, width, height);
    ctx.save();
    ctx.globalAlpha = visibility;
    for (const petal of petals) {
      petal.age += delta;
      if (petal.age >= petal.life) resetPetal(petal);
      petal.angle += petal.spin * delta;
      drawPetal(petal, clamp(petal.age / petal.life));
    }
    ctx.restore();
  }

  function reset() {
    pointerX = 0;
    pointerY = 0;
    driftX = 0;
    driftY = 0;
    rings?.style.removeProperty("transform");
    stage?.style.removeProperty("transform");
    if (ctx && canvasDrawn) {
      ctx.clearRect(0, 0, width, height);
      canvasDrawn = false;
    }
  }

  return { resize, setPointer, render, reset };
}
