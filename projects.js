const TAU = 2 * Math.PI;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const lerp = (start, end, amount) => start + (end - start) * amount;
const smoothstep = (value) => value * value * (3 - 2 * value);
const range = (value, start, end) => smoothstep(clamp((value - start) / (end - start)));

// Five morphable celestial formations corresponding to projects 01–05.
const FORMATIONS = [
  // 01 Shelf Sync: parallel synchronized orbital tiers
  {
    side: -1,
    harmonics: [0.16, 0, 0, 0],
    polyRadius: 0.22,
    polyRot: -0.18,
    rings: [
      { rx: 0.34, ry: 0.13, tilt: -0.16, speed: 0.08, dash: 0, burgundy: false, alpha: 0.34 },
      { rx: 0.27, ry: 0.10, tilt: -0.16, speed: -0.11, dash: 6, burgundy: true, alpha: 0.46 },
      { rx: 0.40, ry: 0.16, tilt: 0.08, speed: 0.05, dash: 0, burgundy: false, alpha: 0.22 },
      { rx: 0.16, ry: 0.16, tilt: 0, speed: 0.14, dash: 3, burgundy: false, alpha: 0.26 },
    ],
  },
  // 02 Ciel: intersecting celestial astrolabe sphere
  {
    side: 1,
    harmonics: [0, 0.14, 0, 0],
    polyRadius: 0.24,
    polyRot: -0.52,
    rings: [
      { rx: 0.33, ry: 0.33, tilt: 0, speed: 0.06, dash: 0, burgundy: false, alpha: 0.26 },
      { rx: 0.36, ry: 0.14, tilt: -0.62, speed: 0.10, dash: 0, burgundy: false, alpha: 0.34 },
      { rx: 0.36, ry: 0.14, tilt: 0.62, speed: -0.09, dash: 5, burgundy: true, alpha: 0.46 },
      { rx: 0.22, ry: 0.11, tilt: 0.14, speed: 0.13, dash: 0, burgundy: false, alpha: 0.24 },
    ],
  },
  // 03 Kaggle Fraud Detection: orthogonal crosshair lock
  {
    side: -1,
    harmonics: [0, 0, 0.21, 0],
    polyRadius: 0.23,
    polyRot: 0,
    rings: [
      { rx: 0.37, ry: 0.10, tilt: 0.04, speed: 0.07, dash: 0, burgundy: false, alpha: 0.32 },
      { rx: 0.37, ry: 0.10, tilt: 1.53, speed: -0.07, dash: 4, burgundy: true, alpha: 0.48 },
      { rx: 0.25, ry: 0.25, tilt: 0.78, speed: 0.11, dash: 8, burgundy: false, alpha: 0.22 },
      { rx: 0.14, ry: 0.14, tilt: 0, speed: -0.15, dash: 0, burgundy: true, alpha: 0.42 },
    ],
  },
  // 04 Employee Attrition Prediction: diverging diamond orbits
  {
    side: 1,
    harmonics: [0.08, 0, 0.16, 0],
    polyRadius: 0.24,
    polyRot: 0.785,
    rings: [
      { rx: 0.35, ry: 0.18, tilt: 0.785, speed: 0.08, dash: 0, burgundy: false, alpha: 0.32 },
      { rx: 0.35, ry: 0.18, tilt: -0.785, speed: -0.08, dash: 0, burgundy: false, alpha: 0.30 },
      { rx: 0.42, ry: 0.22, tilt: 0.24, speed: 0.05, dash: 7, burgundy: true, alpha: 0.40 },
      { rx: 0.17, ry: 0.12, tilt: -0.28, speed: 0.14, dash: 3, burgundy: false, alpha: 0.28 },
    ],
  },
  // 05 Lucent — Mathematics Visualizer: symmetric harmonic rose
  {
    side: -1,
    harmonics: [0, 0, 0, 0.22],
    polyRadius: 0.25,
    polyRot: 0,
    rings: [
      { rx: 0.34, ry: 0.14, tilt: 0, speed: 0.09, dash: 0, burgundy: false, alpha: 0.32 },
      { rx: 0.34, ry: 0.14, tilt: Math.PI / 3, speed: -0.09, dash: 0, burgundy: true, alpha: 0.44 },
      { rx: 0.34, ry: 0.14, tilt: -Math.PI / 3, speed: 0.09, dash: 0, burgundy: false, alpha: 0.32 },
      { rx: 0.35, ry: 0.35, tilt: 0, speed: -0.04, dash: 6, burgundy: false, alpha: 0.18 },
    ],
  },
];

function interpolateFormation(indexFloat) {
  const clamped = clamp(indexFloat, 0, FORMATIONS.length - 1);
  const lo = Math.floor(clamped);
  const hi = Math.min(FORMATIONS.length - 1, lo + 1);
  const t = smoothstep(clamped - lo);
  const a = FORMATIONS[lo];
  const b = FORMATIONS[hi];

  return {
    side: lerp(a.side, b.side, t),
    harmonics: a.harmonics.map((value, i) => lerp(value, b.harmonics[i], t)),
    polyRadius: lerp(a.polyRadius, b.polyRadius, t),
    polyRot: lerp(a.polyRot, b.polyRot, t),
    rings: a.rings.map((ringA, i) => {
      const ringB = b.rings[i];
      return {
        rx: lerp(ringA.rx, ringB.rx, t),
        ry: lerp(ringA.ry, ringB.ry, t),
        tilt: lerp(ringA.tilt, ringB.tilt, t),
        speed: lerp(ringA.speed, ringB.speed, t),
        dash: lerp(ringA.dash, ringB.dash, t),
        burgundyMix: lerp(ringA.burgundy ? 1 : 0, ringB.burgundy ? 1 : 0, t),
        alpha: lerp(ringA.alpha, ringB.alpha, t),
      };
    }),
  };
}

export function createProjectsScene(section) {
  const backdrop = section.querySelector(".projects__backdrop");
  const canvas = section.querySelector(".projects__canvas");
  const ctx = canvas?.getContext("2d") || null;
  const bridge = section.querySelector(".projects__bridge");
  const header = section.querySelector(".projects__header");

  const items = Array.from(section.querySelectorAll(".project")).map((element) => ({
    element,
    ambient: element.querySelector(".project__ambient"),
    window: element.querySelector(".project__window"),
    info: element.querySelector(".project__info"),
  }));

  const particles = [];
  let width = 1;
  let height = 1;
  let pointerX = 0;
  let pointerY = 0;
  let driftX = 0;
  let driftY = 0;
  let targetIndex = 0;
  let currentIndex = 0;
  let sectionPresence = 0;
  let time = 0;
  let canvasDrawn = false;

  function resize() {
    if (!backdrop) return;
    width = Math.max(1, backdrop.clientWidth);
    height = Math.max(1, backdrop.clientHeight);
    if (!ctx) return;

    const ratio = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = Math.max(1, Math.round(width * ratio));
    canvas.height = Math.max(1, Math.round(height * ratio));
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    canvasDrawn = false;

    const count = width < 720 ? 34 : 58;
    while (particles.length < count) {
      particles.push({
        x: Math.random(),
        y: Math.random(),
        depth: 0.22 + Math.random() * 0.78,
        size: 0.55 + Math.random() * 0.95,
        opacity: 0.08 + Math.random() * 0.26,
        speedX: (Math.random() - 0.5) * 0.006,
        speedY: -0.004 - Math.random() * 0.009,
        phase: Math.random() * TAU,
        burgundy: Math.random() < 0.18,
      });
    }
    particles.length = count;
  }

  function setPointer(x, y) {
    pointerX = clamp(x, -1, 1);
    pointerY = clamp(y, -1, 1);
  }

  function updateScroll(viewHeight) {
    const sectionRect = section.getBoundingClientRect();
    const enter = clamp((viewHeight * 0.96 - sectionRect.top) / Math.max(1, viewHeight * 0.55));
    const exit = clamp((sectionRect.bottom - viewHeight * 0.08) / Math.max(1, viewHeight * 0.45));
    sectionPresence = smoothstep(Math.min(enter, exit));

    const headerRect = header.getBoundingClientRect();
    const headerProgress = smoothstep(clamp((viewHeight * 0.92 - headerRect.top) / Math.max(1, viewHeight * 0.42)));
    bridge.style.setProperty("--projects-bridge-opacity", range(headerProgress, 0, 0.65));
    header.style.setProperty("--projects-header-opacity", headerProgress);
    header.style.setProperty("--projects-header-y", `${lerp(22, 0, headerProgress)}px`);

    const viewCenter = viewHeight * 0.5;
    const centers = [];

    for (const item of items) {
      const rect = item.element.getBoundingClientRect();
      centers.push(rect.top + rect.height / 2);

      // Reveal builds as the project approaches center and stays visible while reading.
      const progress = smoothstep(clamp((viewHeight * 0.94 - rect.top) / Math.max(1, viewHeight * 0.52)));
      const infoReveal = range(progress, 0.06, 0.92);
      const mediaReveal = range(progress, 0, 0.85);
      const focusDistance = Math.abs((rect.top + rect.height / 2) - viewCenter) / Math.max(1, viewHeight * 0.65);
      const focusBoost = clamp(1 - focusDistance * 0.35, 0.65, 1);

      item.element.style.setProperty("--project-info-opacity", infoReveal * focusBoost);
      item.element.style.setProperty("--project-info-y", `${lerp(26, 0, infoReveal)}px`);
      item.element.style.setProperty("--project-media-opacity", mediaReveal);
      item.element.style.setProperty("--project-media-y", `${lerp(24, 0, mediaReveal)}px`);
      item.element.style.setProperty("--project-media-scale", lerp(0.955, 1, mediaReveal));
      item.element.style.setProperty("--project-rule-scale", range(progress, 0.14, 0.95));
    }

    if (centers.length) {
      if (viewCenter <= centers[0]) {
        targetIndex = 0;
      } else if (viewCenter >= centers[centers.length - 1]) {
        targetIndex = centers.length - 1;
      } else {
        for (let i = 0; i < centers.length - 1; i++) {
          if (viewCenter >= centers[i] && viewCenter <= centers[i + 1]) {
            const span = Math.max(1, centers[i + 1] - centers[i]);
            targetIndex = i + smoothstep((viewCenter - centers[i]) / span);
            break;
          }
        }
      }
    }
  }

  function drawFormation(formation, centerX, centerY, scaleUnit, alphaScale) {
    // Inner harmonic geometry morphing smoothly between projects.
    const [c2, c3, c4, c6] = formation.harmonics;
    const baseR = scaleUnit * formation.polyRadius;
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate(formation.polyRot + time * 0.035);
    ctx.strokeStyle = "#f2f4f3";
    ctx.lineWidth = 0.8;
    ctx.globalAlpha = 0.2 * alphaScale;
    ctx.beginPath();
    const steps = 96;
    for (let i = 0; i <= steps; i++) {
      const theta = (i / steps) * TAU;
      const r = baseR * (1 + c2 * Math.cos(2 * theta) + c3 * Math.cos(3 * theta) + c4 * Math.cos(4 * theta) + c6 * Math.cos(6 * theta));
      const x = Math.cos(theta) * r;
      const y = Math.sin(theta) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.restore();

    // Four shared orbital rings that tilt, stretch, and spin.
    for (let i = 0; i < formation.rings.length; i++) {
      const ring = formation.rings[i];
      const rx = scaleUnit * ring.rx;
      const ry = scaleUnit * ring.ry;
      const rotation = ring.tilt + time * ring.speed * 0.28;

      ctx.save();
      ctx.translate(centerX, centerY);
      ctx.rotate(rotation);
      ctx.strokeStyle = ring.burgundyMix > 0.45 ? "#c34c68" : "#f2f4f3";
      ctx.lineWidth = ring.burgundyMix > 0.45 ? 1.05 : 0.8;
      ctx.globalAlpha = ring.alpha * alphaScale;
      if (ring.dash > 0.8) ctx.setLineDash([ring.dash, ring.dash * 1.45]);
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
      ctx.stroke();

      // Subtle orbiting celestial node along the ring.
      const orbitAngle = time * ring.speed * 0.85 + i * 1.55;
      const nx = Math.cos(orbitAngle) * rx;
      const ny = Math.sin(orbitAngle) * ry;
      ctx.setLineDash([]);
      ctx.fillStyle = ring.burgundyMix > 0.45 ? "#c34c68" : "#f2f4f3";
      ctx.globalAlpha = Math.min(0.82, (ring.alpha + 0.25) * alphaScale);
      ctx.beginPath();
      ctx.arc(nx, ny, ring.burgundyMix > 0.45 ? 2.1 : 1.5, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  function render(delta, active = true, instant = false) {
    if (!ctx) return;
    if (!active || sectionPresence <= 0.01) {
      if (canvasDrawn) {
        ctx.clearRect(0, 0, width, height);
        canvasDrawn = false;
      }
      return;
    }

    time += delta;
    const follow = instant || delta <= 0 ? 1 : 1 - Math.exp(-5.5 * delta);
    driftX += (pointerX - driftX) * follow;
    driftY += (pointerY - driftY) * follow;
    currentIndex += (targetIndex - currentIndex) * follow;

    // Gentle pointer-responsive perspective tilt and depth parallax.
    for (let i = 0; i < items.length; i++) {
      const distance = Math.abs(i - currentIndex);
      const weight = clamp(1 - distance * 0.65);
      const { info, ambient, window: win } = items[i];
      if (info) info.style.transform = `translate3d(${driftX * -4 * weight}px, ${driftY * -3 * weight}px, 0)`;
      if (ambient) ambient.style.transform = `translate3d(${driftX * 10 * weight}px, ${driftY * 8 * weight}px, 0)`;
      if (win) {
        const tiltY = driftX * 2.8 * weight;
        const tiltX = -driftY * 2.2 * weight;
        win.style.transform = `perspective(1100px) translate3d(${driftX * 5 * weight}px, ${driftY * 4 * weight}px, 0) rotateX(${tiltX}deg) rotateY(${tiltY}deg)`;
      }
    }

    canvasDrawn = true;
    ctx.clearRect(0, 0, width, height);

    // Floating celestial particles across depth planes.
    for (const speck of particles) {
      if (delta > 0) {
        speck.x = (speck.x + speck.speedX * delta + 1) % 1;
        speck.y = (speck.y + speck.speedY * delta + 1) % 1;
      }
      const px = speck.x * width + driftX * speck.depth * 18;
      const py = speck.y * height + driftY * speck.depth * 14;
      const twinkle = 0.68 + 0.32 * Math.sin(time * 1.25 + speck.phase);
      ctx.globalAlpha = sectionPresence * speck.opacity * twinkle;
      ctx.fillStyle = speck.burgundy ? "#c34c68" : "#e2ddda";
      ctx.fillRect(px, py, speck.size, speck.size);
    }

    const formation = interpolateFormation(currentIndex);
    const mobile = width <= 720;
    const centerX = (mobile ? 0.5 : 0.5 + formation.side * 0.21) * width + driftX * 14;
    const centerY = (mobile ? 0.34 : 0.52) * height + driftY * 10;
    const scaleUnit = Math.min(width * (mobile ? 0.96 : 0.68), height * 0.88);
    const alphaScale = sectionPresence * (mobile ? 0.68 : 1);

    drawFormation(formation, centerX, centerY, scaleUnit, alphaScale);
    ctx.globalAlpha = 1;
  }

  function reset() {
    pointerX = 0;
    pointerY = 0;
    driftX = 0;
    driftY = 0;
    targetIndex = 0;
    currentIndex = 0;
    sectionPresence = 1;
    bridge.style.removeProperty("--projects-bridge-opacity");
    header.style.removeProperty("--projects-header-opacity");
    header.style.removeProperty("--projects-header-y");
    for (const item of items) {
      item.info?.style.removeProperty("transform");
      item.ambient?.style.removeProperty("transform");
      item.window?.style.removeProperty("transform");
      for (const prop of [
        "--project-info-opacity",
        "--project-info-y",
        "--project-media-opacity",
        "--project-media-y",
        "--project-media-scale",
        "--project-rule-scale",
      ]) {
        item.element.style.removeProperty(prop);
      }
    }
    if (ctx && canvasDrawn) {
      ctx.clearRect(0, 0, width, height);
      canvasDrawn = false;
    }
  }

  return { resize, setPointer, updateScroll, render, reset };
}
