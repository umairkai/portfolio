import { createKoi, drawKoi, layoutKoi, prepareKoi, updateKoi } from "./koi.js";

const TAU = 2 * Math.PI;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const ease = (t) => 0.5 - 0.5 * Math.cos(Math.PI * t);
const distance = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

const waveParts = ["head", "leftTail", "leftFin", "tailBase", "rightTail", "rightFin"];

export function createWaterScene(opening) {
  const composition = opening.querySelector(".opening__composition");
  const canvas = opening.querySelector(".opening__water");
  const title = opening.querySelector(".introduction");
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;

  const koiCanvas = composition.querySelector(".opening__koi");
  const koiContext = koiCanvas.getContext("2d");
  const fish = [
    createKoi("black"),
    createKoi("white"),
  ];
  for (const koi of fish) koi.element = composition.querySelector(`.koi--${koi.colour}`);
  let meshStatus = koiContext ? "idle" : "failed";

  const ripples = [];
  const scene = { active: true, opacity: 1, progress: 0, rippleIntensity: 1, wakeIntensity: 1, departure: 0 };
  const pointer = { x: null, y: null, time: 0 };
  let width = 1;
  let height = 1;
  let titleBox;
  let rippleLimit = 40;
  let scale = 1;
  let elapsed = 0;
  let previousFrame = null;
  let frameId = 0;
  let paused = true;
  let reduced = false;

  function measureScene() {
    const bounds = composition.getBoundingClientRect();
    width = Math.max(1, composition.clientWidth);
    height = Math.max(1, composition.clientHeight);
    titleBox = {
      left: title.offsetLeft, top: title.offsetTop,
      right: title.offsetLeft + title.offsetWidth, bottom: title.offsetTop + title.offsetHeight,
    };
    const pixelRatio = Math.min(devicePixelRatio || 1, 1.5, Math.sqrt(2400000 / (width * height)));
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.lineCap = "round";
    rippleLimit = width < 800 || matchMedia("(pointer: coarse)").matches ? 22 : 40;
    scale = clamp(width / 900, 0.64, 1);
    ripples.length = 0;
    pointer.x = null;

    if (koiContext) {
      const koiRatio = Math.min(devicePixelRatio || 1, 1.25, Math.sqrt(1900000 / (width * height)));
      koiCanvas.width = Math.round(width * koiRatio);
      koiCanvas.height = Math.round(height * koiRatio);
      koiContext.setTransform(koiCanvas.width / width, 0, 0, koiCanvas.height / height, 0, 0);
      koiContext.imageSmoothingQuality = "medium";
    }

    for (const koi of fish) {
      const box = koi.element.getBoundingClientRect();
      layoutKoi(koi, { width, height }, titleBox, {
        x: box.left - bounds.left + box.width / 2,
        y: box.top - bounds.top + box.height / 2,
        width: box.width,
      });
      if (meshStatus === "ready") positionKoi(koi, 0);
    }
    if (!reduced) paintKoi();
  }

  function showFallback() {
    opening.classList.remove("opening--mesh-loading", "opening--meshed");
  }

  function failMesh() {
    meshStatus = "failed";
    showFallback();
  }

  function loadMesh() {
    if (meshStatus !== "idle") return;
    meshStatus = "loading";
    if (elapsed < 0.4) {
      opening.classList.add("opening--mesh-loading");
      setTimeout(() => {
        if (meshStatus === "loading") showFallback();
      }, 400);
    }
    Promise.all(fish.map(prepareKoi)).then(() => {
      if (meshStatus !== "loading") return;
      meshStatus = "ready";
      measureScene();
    }).catch(failMesh);
  }

  function paintKoi() {
    if (meshStatus !== "ready" || reduced) return;
    try {
      koiContext.clearRect(0, 0, width, height);
      for (const koi of fish) drawKoi(koiContext, koi);
      opening.classList.remove("opening--mesh-loading");
      opening.classList.add("opening--meshed");
    } catch {
      failMesh();
    }
  }

  koiCanvas.addEventListener("contextlost", failMesh);

  function positionKoi(koi, delta) {
    updateKoi(koi, elapsed, delta);
    if (scene.departure <= 0) return;
    const offsetX = (koi.x - width / 2) * scene.departure * 0.18;
    const offsetY = (koi.y - height / 2) * scene.departure * 0.13;
    koi.x += offsetX;
    koi.y += offsetY;
    for (const point of koi.anchors) {
      point.x += offsetX;
      point.y += offsetY;
    }
  }

  function makeRipple(x, y, {
    strength, radius, rotation, delay = 0, burgundy = false,
    start = Math.random() * TAU, ratio = 0.53 + Math.random() * 0.26,
  }) {
    if (x < -12 || y < -12 || x > width + 12 || y > height + 12) return;
    if (ripples.length >= rippleLimit) ripples.shift();
    ripples.push({
      x, y, birth: elapsed + delay, strength, radius, rotation,
      life: 1.65 + Math.random() * 1.3,
      ratio, start,
      arc: 1.65 + Math.random() * 1.15,
      colour: burgundy ? "#6d3444" : Math.random() < 0.30 ? "#777d7e" : "#d1d6d5",
    });
  }

  function makeFishWake(koi) {
    const { head, body, leftTail, rightTail, tailBase } = koi.points;
    const energy = clamp(koi.travel / Math.max(24, koi.width * 0.32));
    const tailEnergy = clamp(koi.tailSpeed / Math.max(28, koi.width * 0.58));
    const bearing = Math.atan2(head.y - body.y, head.x - body.x);
    if (elapsed >= koi.nextWave) {
      const part = koi.points[waveParts[koi.waveNumber % waveParts.length]];
      const movement = 0.62 * energy + 0.38 * tailEnergy;
      makeRipple(part.x, part.y, {
        strength: (0.07 + movement * 0.16) * koi.opacity,
        radius: clamp(koi.width * (0.22 + movement * 0.25), 29, 112),
        rotation: bearing,
        burgundy: koi.waveNumber % 13 === 9,
      });
      koi.nextWave = elapsed + 0.35 + (1 - movement) * (0.64 + Math.random() * 0.42);
      koi.waveNumber++;
    }

    if (elapsed < koi.nextSample || elapsed < 0.52 || koi.travel < 2) return;
    const tailX = (leftTail.x + rightTail.x) / 2;
    const tailY = (leftTail.y + rightTail.y) / 2;
    const x = tailBase.x * 0.23 + tailX * 0.77;
    const y = tailBase.y * 0.23 + tailY * 0.77;
    const previous = koi.wake.at(-1);
    if (previous && distance(previous, { x, y }) < 2.7) return;
    const span = clamp(koi.width * 0.064, 5, 14);
    koi.wake.push({
      x, y, bodyX: body.x, bodyY: body.y,
      sideX: -Math.sin(bearing) * span, sideY: Math.cos(bearing) * span,
      birth: elapsed, strength: (0.04 + energy * 0.19 + tailEnergy * 0.05) * koi.opacity,
    });
    if (koi.wake.length > 18) koi.wake.shift();
    koi.nextSample = elapsed + 0.087;
  }

  function outsideTitle(x, y) {
    const horizontal = Math.max(titleBox.left - x, 0, x - titleBox.right);
    const vertical = Math.max(titleBox.top - y, 0, y - titleBox.bottom);
    return Math.hypot(horizontal, vertical);
  }

  function traceArc(ripple, age, start, length, alpha) {
    const radius = 3 + (ripple.radius - 3) * (1 - (1 - age) ** 1.65);
    const cosine = Math.cos(ripple.rotation);
    const sine = Math.sin(ripple.rotation);
    const middle = start + length / 2;
    const middleX = ripple.x + radius * (Math.cos(middle) * cosine - Math.sin(middle) * ripple.ratio * sine);
    const middleY = ripple.y + radius * (Math.cos(middle) * sine + Math.sin(middle) * ripple.ratio * cosine);
    ctx.globalAlpha = alpha * (0.20 + 0.80 * clamp(outsideTitle(middleX, middleY) / 62));
    if (ctx.globalAlpha < 0.002) return;

    ctx.beginPath();
    for (let step = 0; step <= 9; step++) {
      const angle = start + length * step / 9;
      const unevenRadius = radius * (1 + 0.035 * Math.sin(3 * angle + ripple.start + age * 1.8));
      const x = Math.cos(angle) * unevenRadius;
      const y = Math.sin(angle) * unevenRadius * ripple.ratio;
      const waveX = ripple.x + x * cosine - y * sine;
      const waveY = ripple.y + x * sine + y * cosine;
      if (step === 0) ctx.moveTo(waveX, waveY);
      else ctx.lineTo(waveX, waveY);
    }
    ctx.stroke();
  }

  function drawRipples() {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const ripple = ripples[i];
      const age = (elapsed - ripple.birth) / ripple.life;
      if (age >= 1) {
        ripples.splice(i, 1);
        continue;
      }
      if (age < 0) continue;
      const alpha = ripple.strength * scene.rippleIntensity * clamp(age * 11) * (1 - age) ** 1.45;
      ctx.strokeStyle = ripple.colour;
      ctx.lineWidth = 0.92;
      traceArc(ripple, age, ripple.start, ripple.arc, alpha);
      traceArc(ripple, age, ripple.start + ripple.arc + 0.47, ripple.arc * 0.49, alpha * 0.52);
    }
  }

  function drawWakes() {
    ctx.strokeStyle = "#c3caca";
    ctx.lineWidth = 0.74;
    for (const koi of fish) {
      const wake = koi.wake;
      while (wake.length && elapsed - wake[0].birth >= 1.7) wake.shift();
      for (let i = 1; i + 1 < wake.length; i++) {
        const before = wake[i - 1];
        const point = wake[i];
        const after = wake[i + 1];
        const age = (elapsed - point.birth) / 1.7;
        ctx.globalAlpha = point.strength * scene.wakeIntensity * (1 - age) ** 1.5
          * (0.2 + 0.8 * clamp(outsideTitle(point.x, point.y) / 56));

        // As the wake falls behind, its two sides open away from the path.
        for (let side = -1; side <= 1; side += 2) {
          const offset = side * (0.45 + age * 0.98);
          const x = point.x + point.sideX * offset;
          const y = point.y + point.sideY * offset;
          const fromX = before.x + before.sideX * offset;
          const fromY = before.y + before.sideY * offset;
          const toX = after.x + after.sideX * offset;
          const toY = after.y + after.sideY * offset;
          ctx.beginPath();
          ctx.moveTo((fromX + x) / 2, (fromY + y) / 2);
          ctx.quadraticCurveTo(x, y, (x + toX) / 2, (y + toY) / 2);
          ctx.stroke();
        }

        ctx.globalAlpha *= 0.35;
        ctx.beginPath();
        ctx.moveTo(before.bodyX, before.bodyY);
        ctx.quadraticCurveTo(point.bodyX, point.bodyY,
          (point.bodyX + after.bodyX) / 2, (point.bodyY + after.bodyY) / 2);
        ctx.stroke();
      }
    }
  }

  function canRun() {
    return scene.active && !paused && !reduced;
  }

  function render(now) {
    if (previousFrame !== null && now - previousFrame < 13) {
      frameId = requestAnimationFrame(render);
      return;
    }
    const delta = previousFrame === null ? 0 : Math.min((now - previousFrame) / 1000, 0.05);
    previousFrame = now;
    elapsed += delta;
    if (meshStatus === "ready") {
      for (const koi of fish) {
        positionKoi(koi, delta);
        if (koi.opacity > 0.1 && delta > 0) makeFishWake(koi);
      }
      paintKoi();
    }
    ctx.clearRect(0, 0, width, height);
    drawWakes();
    drawRipples();
    frameId = requestAnimationFrame(render);
  }

  function syncFrame() {
    if (canRun() && !frameId) {
      loadMesh();
      frameId = requestAnimationFrame(render);
    } else if (!canRun() && frameId) {
      cancelAnimationFrame(frameId);
      frameId = 0;
      previousFrame = null;
      pointer.x = null;
    }
  }

  function targetsControl(event) {
    return event.target.closest("button, a, input, select, textarea, label, [role='button'], #introduction");
  }

  composition.addEventListener("pointermove", (event) => {
    if (!canRun() || elapsed < 0.4 || event.pointerType === "touch" || targetsControl(event)) {
      pointer.x = null;
      return;
    }
    const now = event.timeStamp;
    if (pointer.x !== null && now - pointer.time < 60) return;
    const bounds = composition.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (pointer.x === null) {
      Object.assign(pointer, { x, y, time: now });
      return;
    }
    const travel = Math.hypot(x - pointer.x, y - pointer.y);
    const milliseconds = now - pointer.time;
    if (travel < 11) return;
    const strength = clamp(travel / milliseconds / 1.15);
    makeRipple(x, y, {
      strength: 0.065 + strength * 0.08,
      radius: scale * (41 + strength * 36),
      rotation: Math.atan2(y - pointer.y, x - pointer.x),
    });
    Object.assign(pointer, { x, y, time: now });
  }, { passive: true });

  composition.addEventListener("pointerleave", () => { pointer.x = null; }, { passive: true });

  // Native click includes taps, while a scrolling gesture does not produce a click.
  composition.addEventListener("click", (event) => {
    if (!canRun() || targetsControl(event)) return;
    const bounds = composition.getBoundingClientRect();
    const x = event.clientX - bounds.left;
    const y = event.clientY - bounds.top;
    if (outsideTitle(x, y) < 8) return;
    const angle = Math.random() * Math.PI;
    const start = Math.random() * TAU;
    for (let wave = 0; wave < 3; wave++) {
      makeRipple(x, y, {
        strength: 0.24 - wave * 0.044,
        radius: (103 - wave * 12) * scale,
        rotation: angle,
        delay: wave * 0.11,
        start: start + wave * 0.24,
        ratio: 0.7 - wave * 0.035,
      });
    }
  });

  measureScene();
  new ResizeObserver(measureScene).observe(composition);
  window.addEventListener("resize", measureScene, { passive: true });

  return {
    setPaused(value) {
      paused = value;
      syncFrame();
    },
    setReducedMotion(value) {
      if (reduced === value) return;
      reduced = value;
      elapsed = Math.max(elapsed, 3.5);
      if (reduced) {
        ctx.clearRect(0, 0, width, height);
        ripples.length = 0;
        showFallback();
        for (const koi of fish) {
          koi.wake.length = 0;
          koi.previousX = null;
          koi.previousY = null;
          koi.previousTailX = null;
          koi.previousTailY = null;
        }
      }
      syncFrame();
    },
    // A future scroll controller can set these values independently of the pause button.
    setScene(options) {
      Object.assign(scene, options);
      canvas.style.opacity = clamp(scene.opacity) * (1 - clamp(scene.progress));
      if (!scene.active) ctx.clearRect(0, 0, width, height);
      syncFrame();
    },
  };
}
