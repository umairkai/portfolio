const TAU = 2 * Math.PI;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smoothstep = (value) => value * value * (3 - 2 * value);
const range = (value, start, end) => smoothstep(clamp((value - start) / (end - start)));

const EDGES = [
  ["python", "html", 0.16, 0.52, false],
  ["html", "css", 0.24, 0.60, false],
  ["python", "css", 0.28, 0.64, false],
  ["css", "ai-web", 0.34, 0.72, false],
  ["python", "ai-web", 0.22, 0.64, false],
  // Celestial bridge connecting Development to Developer fundamentals.
  ["css", "version-control", 0.42, 0.84, true],
  ["version-control", "bash", 0.32, 0.72, false],
  ["bash", "cli", 0.40, 0.78, false],
  ["version-control", "cli", 0.36, 0.76, false],
];

// Faint secondary guide stars give the constellation astronomical depth.
const GUIDE_STARS = [
  { x: 0.08, y: 0.16, depth: 0.42, size: 1.3 },
  { x: 0.25, y: 0.45, depth: 0.52, size: 1.5 },
  { x: 0.48, y: 0.26, depth: 0.38, size: 1.2 },
  { x: 0.51, y: 0.64, depth: 0.45, size: 1.4 },
  { x: 0.67, y: 0.21, depth: 0.4, size: 1.2 },
  { x: 0.89, y: 0.48, depth: 0.48, size: 1.4 },
  { x: 0.87, y: 0.79, depth: 0.36, size: 1.2 },
  { x: 0.11, y: 0.84, depth: 0.34, size: 1.1 },
];

export function createSkillsScene(section) {
  const constellation = section.querySelector(".constellation");
  const canvas = section.querySelector(".constellation__canvas");
  const ctx = canvas?.getContext("2d") || null;
  const nodes = Array.from(section.querySelectorAll(".constellation__node")).map((element) => ({
    id: element.dataset.skill,
    element,
    star: element.querySelector(".constellation__star"),
    depth: Number(element.dataset.depth || 0.75),
    accent: element.dataset.accent === "burgundy",
    baseX: 0,
    baseY: 0,
    x: 0,
    y: 0,
    phase: Math.random() * TAU,
  }));
  const nodeById = Object.fromEntries(nodes.map((node) => [node.id, node]));

  const dust = [];
  let width = 1;
  let height = 1;
  let pointerX = 0;
  let pointerY = 0;
  let driftX = 0;
  let driftY = 0;
  let time = 0;
  let activeId = null;
  let canvasDrawn = false;

  function resize() {
    if (!constellation) return;
    width = Math.max(1, constellation.clientWidth);
    height = Math.max(1, constellation.clientHeight);

    const containerRect = constellation.getBoundingClientRect();
    for (const node of nodes) {
      node.element.style.removeProperty("transform");
      const starRect = node.star.getBoundingClientRect();
      node.baseX = starRect.left - containerRect.left + starRect.width / 2;
      node.baseY = starRect.top - containerRect.top + starRect.height / 2;
      node.x = node.baseX;
      node.y = node.baseY;
    }

    if (!ctx) return;
    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    canvasDrawn = false;

    const dustCount = width < 640 ? 28 : 48;
    while (dust.length < dustCount) {
      dust.push({
        x: Math.random(),
        y: Math.random(),
        depth: 0.16 + Math.random() * 0.28,
        size: 0.5 + Math.random() * 0.75,
        opacity: 0.08 + Math.random() * 0.22,
        phase: Math.random() * TAU,
        burgundy: Math.random() < 0.18,
      });
    }
    dust.length = dustCount;
  }

  function setPointer(x, y) {
    pointerX = clamp(x, -1, 1);
    pointerY = clamp(y, -1, 1);
  }

  function setActive(id) {
    activeId = id || null;
  }

  function drawCelestialArcs(formation) {
    const arcFade = range(formation, 0.08, 0.65);
    if (arcFade <= 0.01) return;

    const devAnchor = nodeById.python;
    const fundAnchor = nodeById["version-control"];
    ctx.save();

    if (devAnchor) {
      ctx.strokeStyle = "#f2f4f3";
      ctx.lineWidth = 0.7;
      ctx.globalAlpha = 0.075 * arcFade;
      ctx.beginPath();
      ctx.ellipse(devAnchor.x + width * 0.09, devAnchor.y + height * 0.04, width * 0.24, height * 0.34, -0.28, -0.3, Math.PI * 1.15);
      ctx.stroke();
    }

    if (fundAnchor) {
      ctx.strokeStyle = "#c34c68";
      ctx.lineWidth = 0.7;
      ctx.globalAlpha = 0.11 * arcFade;
      ctx.beginPath();
      ctx.ellipse(fundAnchor.x + width * 0.07, fundAnchor.y - height * 0.02, width * 0.21, height * 0.32, 0.24, Math.PI * 0.72, Math.PI * 2.08);
      ctx.stroke();
    }

    // Subtle astrolabe ticks on guide stars.
    ctx.fillStyle = "#e2ddda";
    for (const guide of GUIDE_STARS) {
      const gx = guide.x * width + driftX * guide.depth * 11;
      const gy = guide.y * height + driftY * guide.depth * 8;
      ctx.globalAlpha = 0.26 * arcFade;
      ctx.beginPath();
      ctx.arc(gx, gy, guide.size, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawEdge(from, to, progress, isBridge, highlighted, dimmed) {
    const endX = from.x + (to.x - from.x) * progress;
    const endY = from.y + (to.y - from.y) * progress;
    const alphaScale = dimmed ? 0.42 : 1;

    // Soft silver/burgundy glow pass underneath the crisp filament.
    ctx.save();
    ctx.lineCap = "round";
    ctx.strokeStyle = isBridge || highlighted ? "#c34c68" : "#f2f4f3";
    ctx.lineWidth = highlighted ? 3.2 : 2.2;
    ctx.globalAlpha = (highlighted ? 0.16 : 0.055) * progress * alphaScale;
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    ctx.strokeStyle = isBridge || highlighted ? "#c34c68" : "#f2f4f3";
    ctx.lineWidth = highlighted ? 1.2 : isBridge ? 0.95 : 0.8;
    ctx.globalAlpha = (highlighted ? 0.72 : isBridge ? 0.44 : 0.3) * progress * alphaScale;
    if (isBridge) ctx.setLineDash([4, 5]);
    ctx.beginPath();
    ctx.moveTo(from.x, from.y);
    ctx.lineTo(endX, endY);
    ctx.stroke();

    // Subtle traveling spark along the bridge or active highlighted edges.
    if (progress > 0.96 && (isBridge || highlighted) && time > 0) {
      const pulse = (time * (highlighted ? 0.45 : 0.22)) % 1;
      const px = from.x + (to.x - from.x) * pulse;
      const py = from.y + (to.y - from.y) * pulse;
      ctx.setLineDash([]);
      ctx.fillStyle = highlighted ? "#f2f4f3" : "#c34c68";
      ctx.globalAlpha = Math.sin(Math.PI * pulse) * (highlighted ? 0.8 : 0.55);
      ctx.beginPath();
      ctx.arc(px, py, highlighted ? 1.8 : 1.4, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawStar(node, starOpacity, highlighted, connected) {
    const twinkle = 0.86 + 0.14 * Math.sin(time * 1.45 + node.phase);
    const radius = (node.accent ? 20 : 14) * (highlighted ? 1.38 : connected ? 1.15 : 1);
    const glow = ctx.createRadialGradient(node.x, node.y, 0, node.x, node.y, radius);
    if (node.accent || highlighted) {
      glow.addColorStop(0, "rgba(242, 244, 243, 0.94)");
      glow.addColorStop(0.26, "rgba(195, 76, 104, 0.42)");
      glow.addColorStop(1, "rgba(195, 76, 104, 0)");
    } else {
      glow.addColorStop(0, "rgba(242, 244, 243, 0.9)");
      glow.addColorStop(0.3, "rgba(242, 244, 243, 0.25)");
      glow.addColorStop(1, "rgba(242, 244, 243, 0)");
    }

    ctx.globalAlpha = starOpacity * twinkle;
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(node.x, node.y, radius, 0, TAU);
    ctx.fill();

    // Fine 4-point diffraction flare for every star, stronger on primary/active nodes.
    const arm = highlighted ? 13 : node.accent ? 10 : 6.5;
    ctx.strokeStyle = highlighted ? "#f2f4f3" : node.accent ? "#e6ccd2" : "#d8dcda";
    ctx.lineWidth = highlighted ? 0.85 : 0.65;
    ctx.globalAlpha = starOpacity * (highlighted ? 0.78 : node.accent ? 0.48 : 0.28) * twinkle;
    ctx.beginPath();
    ctx.moveTo(node.x - arm, node.y);
    ctx.lineTo(node.x + arm, node.y);
    ctx.moveTo(node.x, node.y - arm);
    ctx.lineTo(node.x, node.y + arm);
    ctx.stroke();
  }

  function render(delta, formation = 1, active = true) {
    time += delta;
    const follow = delta > 0 ? 1 - Math.exp(-6 * delta) : 1;
    driftX += (pointerX - driftX) * follow;
    driftY += (pointerY - driftY) * follow;

    for (const node of nodes) {
      const offsetX = driftX * node.depth * 11;
      const offsetY = driftY * node.depth * 8;
      node.x = node.baseX + offsetX;
      node.y = node.baseY + offsetY;
      node.element.style.transform = `translate3d(${offsetX}px, ${offsetY}px, 0)`;
    }

    if (!ctx) return;
    if (!active || formation <= 0.01) {
      if (canvasDrawn) {
        ctx.clearRect(0, 0, width, height);
        canvasDrawn = false;
      }
      return;
    }

    canvasDrawn = true;
    ctx.clearRect(0, 0, width, height);

    const dustFade = range(formation, 0.0, 0.45);
    for (const speck of dust) {
      const sx = speck.x * width + driftX * speck.depth * 12;
      const sy = speck.y * height + driftY * speck.depth * 9;
      const flicker = 0.7 + 0.3 * Math.sin(time * 1.15 + speck.phase);
      ctx.globalAlpha = dustFade * speck.opacity * flicker;
      ctx.fillStyle = speck.burgundy ? "#c34c68" : "#e2ddda";
      ctx.fillRect(sx, sy, speck.size, speck.size);
    }

    drawCelestialArcs(formation);

    const connectedToActive = new Set();
    for (const [fromId, toId, start, end, isBridge] of EDGES) {
      const from = nodeById[fromId];
      const to = nodeById[toId];
      if (!from || !to) continue;
      const lineProgress = range(formation, start, end);
      if (lineProgress <= 0.01) continue;

      const highlighted = activeId !== null && (activeId === fromId || activeId === toId);
      if (highlighted) {
        connectedToActive.add(fromId);
        connectedToActive.add(toId);
      }
      const dimmed = activeId !== null && !highlighted;
      drawEdge(from, to, lineProgress, isBridge, highlighted, dimmed);
    }

    const starFade = range(formation, 0.06, 0.6);
    for (const node of nodes) {
      drawStar(node, starFade, activeId === node.id, connectedToActive.has(node.id));
    }
    ctx.globalAlpha = 1;
  }

  function reset() {
    pointerX = 0;
    pointerY = 0;
    driftX = 0;
    driftY = 0;
    activeId = null;
    for (const node of nodes) {
      node.element.style.removeProperty("transform");
    }
    if (ctx && canvasDrawn) {
      ctx.clearRect(0, 0, width, height);
      canvasDrawn = false;
    }
  }

  return { resize, setPointer, setActive, render, reset };
}
