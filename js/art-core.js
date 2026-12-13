(function () {
  'use strict';

  const Sprout = (window.Sprout = window.Sprout || {});
  const Art = (Sprout.Art = {});
  const TAU = Math.PI * 2;

  Art.TAU = TAU;
  Art.clamp = function (value, min, max) {
    return Math.max(min, Math.min(max, value));
  };

  Art.lerp = function (a, b, t) {
    return a + (b - a) * t;
  };

  Art.hash2 = function (c, r, seed, salt) {
    let n = (c * 374761393 + r * 668265263 + seed * 144269 + (salt || 0) * 2246822519) | 0;
    n = Math.imul(n ^ (n >>> 13), 1274126177);
    n ^= n >>> 16;
    return (n >>> 0) / 4294967296;
  };

  Art.hexRgb = function (hex) {
    const clean = hex.replace('#', '');
    const value = parseInt(clean.length === 3
      ? clean.split('').map((ch) => ch + ch).join('')
      : clean, 16);
    return {
      r: (value >> 16) & 255,
      g: (value >> 8) & 255,
      b: value & 255
    };
  };

  Art.rgba = function (hex, alpha) {
    const rgb = Art.hexRgb(hex);
    return 'rgba(' + rgb.r + ',' + rgb.g + ',' + rgb.b + ',' + alpha + ')';
  };

  Art.shade = function (hex, amount) {
    const rgb = Art.hexRgb(hex);
    const adjust = (v) => Math.max(0, Math.min(255, Math.round(v + 255 * amount)));
    return 'rgb(' + adjust(rgb.r) + ',' + adjust(rgb.g) + ',' + adjust(rgb.b) + ')';
  };

  Art.rect = function (ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(
      Math.round(x),
      Math.round(y),
      Math.max(1, Math.round(w)),
      Math.max(1, Math.round(h))
    );
  };

  Art.pixelEllipse = function (ctx, cx, cy, rx, ry, color, step) {
    const stripe = step || 2;
    ctx.fillStyle = color;
    const top = Math.ceil(cy - ry);
    const bottom = Math.floor(cy + ry);
    for (let y = top; y < bottom; y += stripe) {
      const t = (y + stripe * 0.5 - cy) / Math.max(1, ry);
      const width = rx * Math.sqrt(Math.max(0, 1 - t * t));
      if (width < 0.4) continue;
      ctx.fillRect(
        Math.round(cx - width),
        y,
        Math.max(1, Math.round(width * 2)),
        Math.min(stripe, bottom - y)
      );
    }
  };

  Art.pixelPoly = function (ctx, points, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    points.forEach((point, index) => {
      if (index === 0) ctx.moveTo(Math.round(point[0]), Math.round(point[1]));
      else ctx.lineTo(Math.round(point[0]), Math.round(point[1]));
    });
    ctx.closePath();
    ctx.fill();
  };

  Art.pixelLine = function (ctx, x1, y1, x2, y2, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width || 2;
    ctx.lineCap = 'square';
    ctx.beginPath();
    ctx.moveTo(Math.round(x1), Math.round(y1));
    ctx.lineTo(Math.round(x2), Math.round(y2));
    ctx.stroke();
  };

  Art.sparkle = function (ctx, x, y, size, color, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 1 : alpha;
    Art.rect(ctx, x - 1, y - size, 2, size * 2, color);
    Art.rect(ctx, x - size, y - 1, size * 2, 2, color);
    Art.rect(ctx, x - 2, y - 2, 4, 4, color);
    ctx.restore();
  };

  Art.drawStarShape = function (ctx, cx, cy, outer, inner, points, rotation, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < points * 2; i += 1) {
      const radius = i % 2 === 0 ? outer : inner;
      const angle = rotation + (i * Math.PI) / points - Math.PI / 2;
      const x = cx + Math.cos(angle) * radius;
      const y = cy + Math.sin(angle) * radius;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();
    ctx.fill();
  };

  Art.drawShadow = function (ctx, x, y, rx, ry, alpha) {
    ctx.save();
    ctx.globalAlpha = alpha == null ? 0.3 : alpha;
    Art.pixelEllipse(ctx, x, y, rx, ry, '#07110e');
    ctx.restore();
  };

  Art.neighbor = function (set, c, r) {
    return set.has(c + ',' + r);
  };

  Art.makeSets = function (level) {
    const pathCells = Sprout.expandRoute(level.route);
    return {
      pathCells,
      pathSet: new Set(pathCells.map((cell) => cell.join(','))),
      spotSet: new Set((level.spots || []).map((cell) => cell.join(','))),
      waterSet: new Set((level.water || []).map((cell) => cell.join(','))),
      spawnKey: pathCells.length ? pathCells[0].join(',') : '',
      baseKey: pathCells.length ? pathCells[pathCells.length - 1].join(',') : ''
    };
  };
})();
