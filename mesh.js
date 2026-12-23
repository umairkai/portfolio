// Cache a smaller copy of the PNG and a mask for skipping empty parts of the mesh.
export async function loadKoiTexture(url) {
  const image = new Image();
  image.src = url;
  await image.decode();

  const texture = document.createElement("canvas");
  texture.width = Math.min(image.naturalWidth, 768);
  texture.height = Math.round(image.naturalHeight * texture.width / image.naturalWidth);
  const textureContext = texture.getContext("2d");
  textureContext.imageSmoothingQuality = "high";
  textureContext.drawImage(image, 0, 0, texture.width, texture.height);

  const mask = document.createElement("canvas");
  mask.width = 64;
  mask.height = 96;
  const maskContext = mask.getContext("2d", { willReadFrequently: true });
  maskContext.drawImage(image, 0, 0, mask.width, mask.height);
  const pixels = maskContext.getImageData(0, 0, mask.width, mask.height).data;
  return { texture, pixels, maskWidth: mask.width, maskHeight: mask.height };
}

function containsInk(source, left, top, right, bottom) {
  const x0 = Math.max(0, Math.floor(left * source.maskWidth) - 1);
  const y0 = Math.max(0, Math.floor(top * source.maskHeight) - 1);
  const x1 = Math.min(source.maskWidth - 1, Math.ceil(right * source.maskWidth) + 1);
  const y1 = Math.min(source.maskHeight - 1, Math.ceil(bottom * source.maskHeight) + 1);
  for (let y = y0; y <= y1; y++) {
    for (let x = x0; x <= x1; x++) {
      if (source.pixels[(y * source.maskWidth + x) * 4 + 3]) return true;
    }
  }
  return false;
}

export function createTextureMesh(source, rows, columns) {
  const vertices = [];
  const triangles = [];
  const stride = columns + 1;
  const { texture } = source;
  for (let row = 0; row <= rows; row++) {
    for (let column = 0; column <= columns; column++) {
      const u = column / columns;
      const v = row / rows;
      vertices.push({ u, v, sx: u * texture.width, sy: v * texture.height, x: 0, y: 0 });
    }
  }

  function addTriangle(a, b, c) {
    const ux = b.sx - a.sx;
    const uy = b.sy - a.sy;
    const vx = c.sx - a.sx;
    const vy = c.sy - a.sy;
    const determinant = ux * vy - uy * vx;
    const left = Math.max(0, Math.floor(Math.min(a.sx, b.sx, c.sx)) - 12);
    const top = Math.max(0, Math.floor(Math.min(a.sy, b.sy, c.sy)) - 12);
    const right = Math.min(texture.width, Math.ceil(Math.max(a.sx, b.sx, c.sx)) + 12);
    const bottom = Math.min(texture.height, Math.ceil(Math.max(a.sy, b.sy, c.sy)) + 12);
    triangles.push({
      a, b, c, ux: vy / determinant, uy: -uy / determinant,
      vx: -vx / determinant, vy: ux / determinant,
      left, top, width: right - left, height: bottom - top,
    });
  }

  for (let row = 0; row < rows; row++) {
    for (let column = 0; column < columns; column++) {
      const tl = vertices[row * stride + column];
      const tr = vertices[row * stride + column + 1];
      const bl = vertices[(row + 1) * stride + column];
      const br = vertices[(row + 1) * stride + column + 1];
      if (!containsInk(source, tl.u, tl.v, br.u, br.v)) continue;
      addTriangle(tl, tr, bl);
      addTriangle(tr, br, bl);
    }
  }
  return { texture, vertices, triangles, rows, columns, stride };
}

export function mapTexturePoint(mesh, point) {
  const column = Math.min(mesh.columns - 1, Math.floor(point.u * mesh.columns));
  const row = Math.min(mesh.rows - 1, Math.floor(point.v * mesh.rows));
  const across = point.u * mesh.columns - column;
  const down = point.v * mesh.rows - row;
  const index = row * mesh.stride + column;
  const topRight = mesh.vertices[index + 1];
  const bottomLeft = mesh.vertices[index + mesh.stride];
  // Use the same triangle and interpolation as the texture, so wake points stay on the ink.
  if (across + down <= 1) {
    const origin = mesh.vertices[index];
    point.x = origin.x + (topRight.x - origin.x) * across + (bottomLeft.x - origin.x) * down;
    point.y = origin.y + (topRight.y - origin.y) * across + (bottomLeft.y - origin.y) * down;
  } else {
    const origin = mesh.vertices[index + mesh.stride + 1];
    point.x = origin.x + (bottomLeft.x - origin.x) * (1 - across) + (topRight.x - origin.x) * (1 - down);
    point.y = origin.y + (bottomLeft.y - origin.y) * (1 - across) + (topRight.y - origin.y) * (1 - down);
  }
}

function clipCorner(ctx, point, previous, next, move) {
  const incomingX = point.x - previous.x;
  const incomingY = point.y - previous.y;
  const outgoingX = next.x - point.x;
  const outgoingY = next.y - point.y;
  const incomingLength = Math.hypot(incomingX, incomingY);
  const outgoingLength = Math.hypot(outgoingX, outgoingY);
  const normalX = incomingY / incomingLength + outgoingY / outgoingLength;
  const normalY = -incomingX / incomingLength - outgoingX / outgoingLength;
  const dot = (incomingX * outgoingX + incomingY * outgoingY) / (incomingLength * outgoingLength);
  // A subpixel overlap covers antialiased edges between neighbouring triangles.
  const overlap = Math.min(1.5, 0.52 / Math.max(0.22, 1 + dot));
  const x = point.x + normalX * overlap;
  const y = point.y + normalY * overlap;
  if (move) ctx.moveTo(x, y);
  else ctx.lineTo(x, y);
}

export function drawTextureMesh(ctx, mesh) {
  for (const triangle of mesh.triangles) {
    const { a, b, c } = triangle;
    const bx = b.x - a.x;
    const by = b.y - a.y;
    const cx = c.x - a.x;
    const cy = c.y - a.y;
    if (bx * cy - by * cx <= 0) continue;
    const xx = bx * triangle.ux + cx * triangle.uy;
    const xy = by * triangle.ux + cy * triangle.uy;
    const yx = bx * triangle.vx + cx * triangle.vy;
    const yy = by * triangle.vx + cy * triangle.vy;
    const x = a.x - xx * a.sx - yx * a.sy;
    const y = a.y - xy * a.sx - yy * a.sy;
    const { left, top, width, height } = triangle;

    ctx.save();
    ctx.beginPath();
    clipCorner(ctx, a, c, b, true);
    clipCorner(ctx, b, a, c, false);
    clipCorner(ctx, c, b, a, false);
    ctx.closePath();
    ctx.clip();
    ctx.transform(xx, xy, yx, yy, x, y);
    ctx.drawImage(mesh.texture, left, top, width, height, left, top, width, height);
    ctx.restore();
  }
}
