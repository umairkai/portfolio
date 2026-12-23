import { createTextureMesh, drawTextureMesh, loadKoiTexture, mapTexturePoint } from "./mesh.js";

const TAU = 2 * Math.PI;
const SEGMENTS = 21;
const clamp = (value, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const smooth = (value) => {
  const t = clamp(value);
  return t * t * (3 - 2 * t);
};

const artwork = {
  black: {
    spineX: 0.513, frequency: 0.66, amplitude: 0.83, phase: 0.26,
    anchors: { head: [0.514, 0.073], body: [0.514, 0.34], leftFin: [0.084, 0.278],
      rightFin: [0.943, 0.262], tailBase: [0.51, 0.60], leftTail: [0.331, 0.93], rightTail: [0.665, 0.94] },
  },
  white: {
    spineX: 0.501, frequency: 0.59, amplitude: 0.78, phase: 1.85,
    anchors: { head: [0.499, 0.073], body: [0.499, 0.34], leftFin: [0.061, 0.275],
      rightFin: [0.936, 0.261], tailBase: [0.501, 0.597], leftTail: [0.333, 0.927], rightTail: [0.678, 0.941] },
  },
};

export function createKoi(colour) {
  const config = artwork[colour];
  return {
    colour, config, phase: config.phase, effort: 0, opacity: 0,
    joints: Array.from({ length: SEGMENTS + 1 }, (_, index) => ({
      x: 0, y: 0, angle: 0, distance: 0, position: index / SEGMENTS,
    })),
    anchors: Object.entries(config.anchors).map(([name, [u, v]]) => ({ name, u, v, x: 0, y: 0 })),
    points: {}, mesh: null, detail: null, source: null,
    wake: [], nextWave: colour === "black" ? 0.72 : 0.88, nextSample: 0, waveNumber: 0,
    travel: 0, tailSpeed: 0, previousX: null, previousY: null, previousTailX: null, previousTailY: null,
  };
}

export async function prepareKoi(koi) {
  koi.source = await loadKoiTexture(new URL(`./assets/images/koi-${koi.colour}-straight.png`, import.meta.url));
  koi.sprite = document.createElement("canvas");
  koi.spriteContext = koi.sprite.getContext("2d");
  if (!koi.spriteContext) throw new Error("Koi texture canvas unavailable");
}

export function layoutKoi(koi, bounds, title, fallback) {
  const isBlack = koi.colour === "black";
  const { width, height } = bounds;
  // When the title fills the width, swim across two lanes above and below it.
  const split = title.left < width * 0.18;
  const laneHeight = split ? Math.min(title.top, height - title.bottom) : height;
  koi.width = split
    ? Math.min(fallback.width, width * 0.245, laneHeight * 0.285)
    : Math.min(fallback.width, width * 0.14, height * 0.235, title.left * 0.54, title.top * 0.59);
  koi.height = koi.width * 1.5;
  koi.homeX = width / 2;
  koi.homeY = split ? (isBlack ? height - laneHeight / 2 : laneHeight / 2) : height / 2;
  koi.radiusX = width / 2 - koi.width * (split ? 0.94 : 0.74);
  koi.radiusY = laneHeight / 2 - koi.width * (split ? 0.94 : 0.78);
  koi.split = split;
  koi.previousX = null;
  koi.previousY = null;
  koi.previousTailX = null;
  koi.previousTailY = null;
  koi.wake.length = 0;

  const small = width < 820 || matchMedia("(pointer: coarse)").matches;
  if (koi.source && (!koi.mesh || small !== koi.detail)) {
    koi.detail = small;
    koi.mesh = createTextureMesh(koi.source, small ? 22 : 26, small ? 4 : 6);
  }
  if (koi.sprite) {
    const ratio = Math.min(devicePixelRatio || 1, 1.25);
    koi.spriteWidth = koi.width * 1.86;
    koi.spriteHeight = koi.width * 1.68;
    koi.sprite.width = Math.ceil(koi.spriteWidth * ratio);
    koi.sprite.height = Math.ceil(koi.spriteHeight * ratio);
    koi.spriteContext.setTransform(koi.sprite.width / koi.spriteWidth, 0, 0,
      koi.sprite.height / koi.spriteHeight, koi.sprite.width / 2, koi.sprite.height / 2);
    koi.spriteContext.imageSmoothingQuality = "medium";
  }
}

function headingAt(koi, angle) {
  // The tangent points in the direction of travel, even at the ends of the loop.
  return Math.atan2(-koi.radiusX * Math.sin(angle), -koi.radiusY * Math.cos(angle));
}

function positionOnPath(koi, elapsed) {
  const isBlack = koi.colour === "black";
  const seconds = Math.max(0, elapsed - 0.4);
  const cycle = TAU * seconds / (koi.split ? 20 : 32);
  // Both fish use the same clock. The half-turn keeps them exactly opposite.
  const stroke = 8 * cycle;
  const angle = cycle + 0.022 * Math.sin(stroke) - 1.06 + (isBlack ? Math.PI : 0);
  // Ease in from beyond the edge and merge with the loop at matching speed.
  const remaining = Math.max(0, 1 - seconds / 2.6);
  const distance = koi.homeX - koi.radiusX * Math.cos(1.06) + koi.height / 2;
  const offset = (isBlack ? -1 : 1) * distance * remaining ** 2;
  koi.x = koi.homeX + koi.radiusX * Math.cos(angle) + offset;
  koi.y = koi.homeY + koi.radiusY * Math.sin(angle);
  koi.opacity = smooth(seconds / 1.12) * (isBlack ? 1 : 0.86);
  koi.heading = headingAt(koi, angle);
  if (remaining > 0) {
    const speed = TAU / (koi.split ? 20 : 32) * (1 + 0.176 * Math.cos(stroke));
    const dx = -koi.radiusX * Math.sin(angle) * speed - 2 * offset / (2.6 * remaining);
    koi.heading = Math.atan2(dx, -koi.radiusY * Math.cos(angle) * speed);
  }
  const turn = koi.heading - headingAt(koi, angle - 0.35);
  koi.turn = clamp(Math.atan2(Math.sin(turn), Math.cos(turn)), -0.82, 0.82);
  koi.effort = 0.5 + 0.5 * Math.cos(stroke);
  koi.cosine = Math.cos(koi.heading);
  koi.sine = Math.sin(koi.heading);
}

function bendSpine(koi, delta) {
  koi.phase = (koi.phase + TAU * (koi.config.frequency + koi.effort * 0.23) * delta) % TAU;
  const amplitude = koi.config.amplitude * (0.78 + 0.40 * koi.effort);
  const segmentLength = koi.height / SEGMENTS;
  const bendLimit = segmentLength * 0.74 / (koi.width * 0.52);
  const first = koi.joints[0];
  first.x = 0;
  first.y = -koi.height / 2;
  first.angle = 0;

  for (let i = 1; i <= SEGMENTS; i++) {
    const joint = koi.joints[i];
    const previous = koi.joints[i - 1];
    const position = joint.position;
    const flexible = clamp((position - 0.15) / 0.85);
    const wave = Math.sin(position * 8.8 - koi.phase);
    const wantedAngle = koi.turn * flexible * 1.12 + wave * amplitude * flexible ** 1.42;
    // Cap curvature across adjacent rows so the inside of a wide fin cannot fold over.
    joint.angle = previous.angle + bendLimit * Math.tanh((wantedAngle - previous.angle) / bendLimit);
    joint.distance = segmentLength;
    const tangent = (joint.angle + previous.angle) / 2;
    joint.x = previous.x + Math.sin(tangent) * segmentLength;
    joint.y = previous.y + Math.cos(tangent) * segmentLength;
  }
}

export function sampleKoiSurface(koi, point) {
  const { u, v } = point;
  const row = Math.min(SEGMENTS - 1, Math.floor(v * SEGMENTS));
  const portion = v * SEGMENTS - row;
  const first = koi.joints[row];
  const next = koi.joints[row + 1];
  const angle = first.angle + (next.angle - first.angle) * portion;
  const centerX = first.x + (next.x - first.x) * portion;
  const centerY = first.y + (next.y - first.y) * portion;
  const across = u - koi.config.spineX;
  const side = across < 0 ? -1 : 1;
  const outerFin = smooth((Math.abs(across) - 0.095) / 0.34);
  const finBand = smooth((v - 0.154) / 0.10) * (1 - smooth((v - 0.31) / 0.10));
  const finWave = Math.sin(koi.phase * -1 + v * 7.2 + side * 0.43);
  const fin = finBand * outerFin * finWave * koi.width * 0.042;
  const tailWeight = smooth((v - 0.603) / 0.37) * smooth(Math.abs(across) / 0.17);
  const tail = Math.sin(v * 9.3 - koi.phase - 0.85 + side * 0.36)
    * tailWeight * koi.width * (0.045 + koi.effort * 0.030);
  const normalDistance = across * koi.width + tail + side * fin * 0.24;
  point.x = centerX + Math.cos(angle) * normalDistance;
  point.y = centerY - Math.sin(angle) * normalDistance + fin + tail * side * 0.16;
}

export function updateKoi(koi, elapsed, delta) {
  positionOnPath(koi, elapsed);
  bendSpine(koi, delta);
  for (const vertex of koi.mesh.vertices) sampleKoiSurface(koi, vertex);
  for (const point of koi.anchors) {
    mapTexturePoint(koi.mesh, point);
    const { x, y } = point;
    point.x = koi.x + x * koi.cosine - y * koi.sine;
    point.y = koi.y + x * koi.sine + y * koi.cosine;
    koi.points[point.name] = point;
  }
  const { leftTail, rightTail } = koi.points;
  const tailX = (leftTail.x + rightTail.x) / 2;
  const tailY = (leftTail.y + rightTail.y) / 2;
  koi.travel = delta && koi.previousX !== null ? Math.hypot(koi.x - koi.previousX, koi.y - koi.previousY) / delta : 0;
  koi.tailSpeed = delta && koi.previousTailX !== null ? Math.hypot(tailX - koi.previousTailX, tailY - koi.previousTailY) / delta : 0;
  koi.previousX = koi.x;
  koi.previousY = koi.y;
  koi.previousTailX = tailX;
  koi.previousTailY = tailY;
}

export function drawKoi(ctx, koi) {
  if (!koi.mesh || koi.opacity <= 0) return;
  const left = -koi.spriteWidth / 2;
  const top = -koi.spriteHeight / 2;
  koi.spriteContext.clearRect(left, top, koi.spriteWidth, koi.spriteHeight);
  // Composite the assembled fish once so its overall fade cannot brighten the triangle joins.
  drawTextureMesh(koi.spriteContext, koi.mesh);
  ctx.save();
  ctx.translate(koi.x, koi.y);
  ctx.rotate(koi.heading);
  ctx.globalAlpha = koi.opacity;
  ctx.drawImage(koi.sprite, left, top, koi.spriteWidth, koi.spriteHeight);
  ctx.restore();
}
