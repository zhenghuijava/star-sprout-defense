(function () {
  'use strict';

  const Sprout = window.Sprout;
  const Art = Sprout.Art;
  const C = Sprout.CONFIG;
  const TILE = C.TILE;
  const rect = Art.rect;
  const pixelEllipse = Art.pixelEllipse;
  const pixelPoly = Art.pixelPoly;
  const pixelLine = Art.pixelLine;
  const rgba = Art.rgba;
  const shade = Art.shade;
  const hash2 = Art.hash2;
  const drawShadow = Art.drawShadow;
  const drawStarShape = Art.drawStarShape;
  const neighbor = Art.neighbor;
  const clamp = Art.clamp;

  function drawGrassTuft(ctx, x, y, color, dark) {
    rect(ctx, x - 5, y, 2, 5, dark);
    rect(ctx, x - 2, y - 3, 2, 8, color);
    rect(ctx, x + 1, y - 1, 2, 6, dark);
    rect(ctx, x + 4, y + 1, 2, 4, color);
  }

  function drawFlowers(ctx, x, y, petal, center, seed) {
    for (let i = 0; i < 4; i += 1) {
      const fx = x + (hash2(i, seed, 71, 2) - 0.5) * 22;
      const fy = y + (hash2(seed, i, 83, 4) - 0.5) * 12;
      rect(ctx, fx, fy, 1, 5, '#3c7c4e');
      rect(ctx, fx - 2, fy - 2, 2, 2, petal);
      rect(ctx, fx + 1, fy - 2, 2, 2, petal);
      rect(ctx, fx - 1, fy - 3, 2, 2, petal);
      rect(ctx, fx, fy - 1, 1, 1, center);
    }
  }

  function drawBush(ctx, x, y, palette, seed) {
    drawShadow(ctx, x, y + 6, 15, 5, 0.2);
    pixelEllipse(ctx, x - 7, y, 10, 7, palette.leafDark, 2);
    pixelEllipse(ctx, x + 7, y, 9, 6, palette.leafDark, 2);
    pixelEllipse(ctx, x, y - 4, 12, 9, palette.leaf, 2);
    rect(ctx, x - 8, y - 8, 5, 2, shade(palette.leaf, 0.1));
    rect(ctx, x + 3, y - 9, 4, 2, shade(palette.leaf, 0.12));
    if (seed > 0.58) {
      rect(ctx, x - 4, y - 10, 2, 2, palette.flower);
      rect(ctx, x + 7, y - 4, 2, 2, palette.flowerAlt);
    }
  }

  function drawMushroom(ctx, x, y, palette, seed) {
    const cap = seed > 0.55 ? '#d88deb' : '#efb172';
    const big = seed > 0.72;
    ctx.save();
    ctx.translate(x, y);
    const scale = big ? 1.2 : 0.85;
    ctx.scale(scale, scale);
    drawShadow(ctx, 0, 13, big ? 14 : 10, 4, 0.2);
    rect(ctx, -3, 1, 6, 13, '#e7d6b0');
    rect(ctx, -2, 2, 2, 10, '#f7edcf');
    pixelEllipse(ctx, 0, 2, big ? 15 : 11, big ? 8 : 6, shade(cap, -0.18), 2);
    pixelEllipse(ctx, 0, 0, big ? 14 : 10, big ? 7 : 5, cap, 2);
    rect(ctx, -7, -3, 3, 2, '#ffdee8');
    rect(ctx, 3, -4, 2, 2, '#ffdee8');
    if (big) rect(ctx, -1, -7, 3, 2, '#ffdee8');
    ctx.restore();
    if (seed > 0.82) {
      ctx.save();
      ctx.globalAlpha = 0.5;
      pixelEllipse(ctx, x, y - 4, 20, 12, rgba('#e6a6ff', 0.12), 2);
      ctx.restore();
    }
  }

  function drawRock(ctx, x, y, palette, seed) {
    drawShadow(ctx, x + 2, y + 6, 13, 4, 0.22);
    pixelPoly(ctx, [
      [x - 13, y + 5], [x - 10, y - 5], [x - 2, y - 10],
      [x + 8, y - 6], [x + 13, y + 3], [x + 7, y + 8], [x - 7, y + 8]
    ], shade(palette.stone, -0.16));
    pixelPoly(ctx, [
      [x - 9, y + 2], [x - 7, y - 4], [x - 1, y - 7],
      [x + 7, y - 4], [x + 9, y + 2], [x + 2, y + 5]
    ], palette.stone);
    rect(ctx, x - 5, y - 4, 4, 2, shade(palette.stone, 0.14));
    if (seed > 0.55) rect(ctx, x + 2, y - 2, 3, 2, palette.flowerAlt);
  }

  function drawTree(ctx, x, y, palette, seed) {
    const tall = 40 + Math.round(seed * 14);
    drawShadow(ctx, x, y + 10, 21, 6, 0.25);
    rect(ctx, x - 5, y - tall * 0.55, 10, tall * 0.58, '#594532');
    rect(ctx, x - 2, y - tall * 0.55, 3, tall * 0.5, '#70563c');
    rect(ctx, x - 15, y - tall * 0.58, 8, 3, '#7b5c3b');
    rect(ctx, x + 7, y - tall * 0.66, 9, 3, '#7b5c3b');
    pixelEllipse(ctx, x - 10, y - tall * 0.67, 17, 13, palette.leafDark, 3);
    pixelEllipse(ctx, x + 10, y - tall * 0.71, 16, 12, palette.leafDark, 3);
    pixelEllipse(ctx, x, y - tall * 0.88, 22, 16, palette.leafDark, 3);
    pixelEllipse(ctx, x - 2, y - tall * 0.92, 17, 12, palette.leaf, 3);
    pixelEllipse(ctx, x + 9, y - tall * 0.77, 12, 9, shade(palette.leaf, 0.06), 3);
    if (seed > 0.64) {
      rect(ctx, x - 7, y - tall * 0.83, 3, 3, palette.flowerAlt);
      rect(ctx, x + 13, y - tall * 0.66, 2, 2, palette.flower);
    }
  }

  function drawCrystal(ctx, x, y, color, seed) {
    const h = 10 + Math.round(seed * 12);
    ctx.save();
    ctx.globalAlpha = 0.75;
    pixelEllipse(ctx, x, y + 3, 10, 4, rgba(color, 0.12), 2);
    ctx.restore();
    pixelPoly(ctx, [[x, y - h], [x + 6, y - 2], [x + 3, y + 5], [x - 3, y + 4], [x - 6, y - 2]], shade(color, -0.2));
    pixelPoly(ctx, [[x, y - h + 2], [x + 3, y - 2], [x, y + 2], [x - 3, y - 1]], color);
    rect(ctx, x, y - h + 3, 1, 6, 'rgba(255,255,255,.6)');
  }

  function drawRuinStone(ctx, x, y, palette, seed) {
    drawShadow(ctx, x, y + 8, 17, 4, 0.22);
    rect(ctx, x - 14, y - 5, 28, 14, shade(palette.stone, -0.2));
    rect(ctx, x - 11, y - 8, 19, 15, palette.stone);
    rect(ctx, x - 8, y - 5, 6, 2, shade(palette.stone, 0.14));
    rect(ctx, x + 2, y + 1, 2, 5, '#34474d');
    if (seed > 0.35) {
      ctx.save();
      ctx.globalAlpha = 0.8;
      rect(ctx, x + 3, y - 4, 2, 5, palette.glow);
      rect(ctx, x + 1, y - 2, 6, 2, palette.glow);
      ctx.restore();
    }
  }

  function drawReeds(ctx, x, y, seed) {
    for (let i = 0; i < 4; i += 1) {
      const rx = x + (i - 1.5) * 5 + (seed - 0.5) * 4;
      const h = 8 + hash2(i, seed, 9, 2) * 10;
      pixelLine(ctx, rx, y + 5, rx + (i % 2 ? 1 : -1), y + 5 - h, '#5f9b63', 1);
      if (i % 2 === 0) rect(ctx, rx - 1, y + 4 - h, 3, 2, '#d6b875');
    }
  }

  function drawWaterTile(ctx, x, y, palette, c, r, waterSet) {
    rect(ctx, x, y, TILE, TILE, shade(palette.water, -0.09));
    rect(ctx, x + 2, y + 2, TILE - 4, TILE - 4, palette.water);
    const seed = hash2(c, r, 12, 5);
    ctx.save();
    ctx.globalAlpha = 0.3;
    rect(ctx, x + 10 + seed * 8, y + 16, 18, 2, palette.waterLight);
    rect(ctx, x + 30, y + 36, 12 + seed * 10, 2, palette.waterLight);
    ctx.restore();
    if (!neighbor(waterSet, c - 1, r)) rect(ctx, x, y, 3, TILE, shade(palette.water, -0.22));
    if (!neighbor(waterSet, c + 1, r)) rect(ctx, x + TILE - 3, y, 3, TILE, shade(palette.water, -0.22));
    if (!neighbor(waterSet, c, r - 1)) rect(ctx, x, y, TILE, 3, shade(palette.water, -0.22));
    if (!neighbor(waterSet, c, r + 1)) rect(ctx, x, y + TILE - 3, TILE, 3, shade(palette.water, -0.22));
    if (seed > 0.55) {
      pixelEllipse(ctx, x + 18 + seed * 20, y + 27, 7, 3, '#4f8f58', 2);
      rect(ctx, x + 17 + seed * 20, y + 25, 3, 1, '#87c97c');
    }
  }

  function drawPathTile(ctx, c, r, pathSet, palette) {
    const x = c * TILE;
    const y = r * TILE;
    const seed = hash2(c, r, 31, 4);
    rect(ctx, x, y, TILE, TILE, palette.pathA);
    if (seed > 0.42) {
      rect(ctx, x + 6 + seed * 12, y + 10, 17, 9, rgba(palette.pathB, 0.35));
      rect(ctx, x + 29, y + 38, 15, 6, rgba(palette.pathDark, 0.12));
    }
    if (seed > 0.69) {
      rect(ctx, x + 34, y + 17, 5, 3, palette.pathDark);
      rect(ctx, x + 36, y + 20, 3, 2, shade(palette.pathA, 0.1));
    }
    if ((c * 3 + r * 5) % 7 === 0) {
      rect(ctx, x + 18, y + 25, 3, 6, rgba('#2d221b', 0.25));
      rect(ctx, x + 26, y + 23, 2, 4, rgba('#2d221b', 0.2));
      rect(ctx, x + 41, y + 42, 3, 6, rgba('#2d221b', 0.25));
    }
    if (!neighbor(pathSet, c - 1, r)) {
      rect(ctx, x, y, 3, TILE, palette.pathDark);
      rect(ctx, x + 3, y, 2, TILE, rgba(palette.pathDark, 0.35));
      if (seed > 0.3) drawGrassTuft(ctx, x + 5, y + 12 + seed * 34, palette.leaf, palette.grassDark);
    }
    if (!neighbor(pathSet, c + 1, r)) {
      rect(ctx, x + TILE - 3, y, 3, TILE, palette.pathDark);
      rect(ctx, x + TILE - 5, y, 2, TILE, rgba(palette.pathDark, 0.35));
      if (seed < 0.72) drawGrassTuft(ctx, x + TILE - 7, y + 26 + seed * 20, palette.leaf, palette.grassDark);
    }
    if (!neighbor(pathSet, c, r - 1)) {
      rect(ctx, x, y, TILE, 3, palette.pathDark);
      rect(ctx, x, y + 3, TILE, 2, rgba(palette.pathDark, 0.35));
    }
    if (!neighbor(pathSet, c, r + 1)) {
      rect(ctx, x, y + TILE - 3, TILE, 3, palette.pathDark);
      rect(ctx, x, y + TILE - 5, TILE, 2, rgba(palette.pathDark, 0.35));
    }
  }

  Art.drawTerrain = function (ctx, level, sets) {
    const palette = Sprout.PALETTES[level.theme] || Sprout.PALETTES.meadow;
    const seed = level.id.charCodeAt(0) * 13 + level.id.length * 7;

    rect(ctx, 0, 0, C.VIEW_W, C.VIEW_H, palette.grassA);
    for (let r = 0; r < C.GRID_ROWS; r += 1) {
      for (let c = 0; c < C.GRID_COLS; c += 1) {
        const x = c * TILE;
        const y = r * TILE;
        const h = hash2(c, r, seed, 1);
        const key = c + ',' + r;
        if (sets.waterSet.has(key)) {
          drawWaterTile(ctx, x, y, palette, c, r, sets.waterSet);
          continue;
        }
        const base = h < 0.34 ? palette.grassA : h < 0.68 ? palette.grassB : palette.grassC;
        rect(ctx, x, y, TILE, TILE, base);
        if (h > 0.58) {
          rect(ctx, x + 13 + h * 21, y + 17, 4, 3, rgba(palette.grassDark, 0.24));
          rect(ctx, x + 39, y + 43, 3, 2, rgba(palette.leaf, 0.14));
        }
        if (h < 0.18) {
          rect(ctx, x + 7, y + 35, 2, 2, rgba(palette.grassDark, 0.42));
          rect(ctx, x + 49, y + 11, 2, 2, rgba(palette.leaf, 0.2));
        }
      }
    }

    for (const [c, r] of sets.pathCells) {
      drawPathTile(ctx, c, r, sets.pathSet, palette);
    }

    const decor = [];
    for (let r = 0; r < C.GRID_ROWS; r += 1) {
      for (let c = 0; c < C.GRID_COLS; c += 1) {
        const key = c + ',' + r;
        if (sets.pathSet.has(key) || sets.spotSet.has(key) || sets.waterSet.has(key)) continue;
        if (key === sets.spawnKey || key === sets.baseKey) continue;
        const nearPath = neighbor(sets.pathSet, c - 1, r) || neighbor(sets.pathSet, c + 1, r)
          || neighbor(sets.pathSet, c, r - 1) || neighbor(sets.pathSet, c, r + 1);
        const nearWater = neighbor(sets.waterSet, c - 1, r) || neighbor(sets.waterSet, c + 1, r)
          || neighbor(sets.waterSet, c, r - 1) || neighbor(sets.waterSet, c, r + 1);
        const edge = c === 0 || c === C.GRID_COLS - 1 || r === 0 || r === C.GRID_ROWS - 1;
        const h = hash2(c, r, seed, 16);
        let type = null;
        if ((edge && h > 0.84 && !nearPath) || (h > 0.96 && !nearPath)) type = 'tree';
        else if (nearWater && h > 0.28) type = 'reed';
        else if (level.theme === 'grove' && h > 0.62) type = 'mushroom';
        else if (level.theme === 'ruins' && h > 0.54) type = h > 0.79 ? 'ruinStone' : 'crystal';
        else if (h > 0.79) type = 'flower';
        else if (h > 0.64) type = 'bush';
        else if (h > 0.57) type = 'rock';
        else if (h > 0.5) type = 'tuft';
        else if (nearWater) type = 'reed';
        if (type) {
          decor.push({ type, h, x: (c + 0.5) * TILE, y: (r + 0.5) * TILE });
        }
      }
    }

    decor.sort((a, b) => a.y - b.y);
    for (const item of decor) {
      if (item.type === 'tree') drawTree(ctx, item.x, item.y + 6, palette, item.h);
      else if (item.type === 'bush') drawBush(ctx, item.x, item.y, palette, item.h);
      else if (item.type === 'flower') drawFlowers(ctx, item.x, item.y + 5, palette.flower, palette.flowerAlt, item.h * 10);
      else if (item.type === 'rock') drawRock(ctx, item.x, item.y, palette, item.h);
      else if (item.type === 'mushroom') drawMushroom(ctx, item.x, item.y + 2, palette, item.h);
      else if (item.type === 'crystal') drawCrystal(ctx, item.x, item.y + 2, palette.glow, item.h);
      else if (item.type === 'ruinStone') drawRuinStone(ctx, item.x, item.y, palette, item.h);
      else if (item.type === 'reed') drawReeds(ctx, item.x, item.y + 4, item.h);
      else if (item.type === 'tuft') drawGrassTuft(ctx, item.x - 3, item.y + 4, palette.leaf, palette.grassDark);
    }

    for (let r = 0; r < C.GRID_ROWS; r += 1) {
      for (let c = 0; c < C.GRID_COLS; c += 1) {
        if (!sets.pathSet.has(c + ',' + r)) continue;
        if (neighbor(sets.pathSet, c, r + 1)) continue;
        const h = hash2(c, r, seed, 22);
        if (h > 0.45) drawGrassTuft(ctx, c * TILE + 12 + h * 35, (r + 1) * TILE - 2, palette.leafDark, palette.grassDark);
      }
    }

    ctx.save();
    ctx.globalAlpha = 0.1;
    const fogGradient = ctx.createLinearGradient(0, 0, C.VIEW_W, C.VIEW_H);
    fogGradient.addColorStop(0, 'rgba(255,255,255,.24)');
    fogGradient.addColorStop(0.45, 'rgba(255,255,255,0)');
    fogGradient.addColorStop(1, palette.fog);
    ctx.fillStyle = fogGradient;
    ctx.fillRect(0, 0, C.VIEW_W, C.VIEW_H);
    ctx.restore();
  };

  Art.drawPortal = function (ctx, x, y, time, color) {
    ctx.save();
    ctx.translate(x, y);
    const pulse = 0.5 + Math.sin(time * 2.8) * 0.5;
    ctx.globalAlpha = 0.2 + pulse * 0.15;
    pixelEllipse(ctx, 0, 0, 28 + pulse * 5, 20 + pulse * 3, rgba(color, 0.2), 3);
    ctx.globalAlpha = 1;
    drawShadow(ctx, 0, 9, 24, 8, 0.38);
    pixelEllipse(ctx, 0, 1, 22, 14, '#160f27', 2);
    pixelEllipse(ctx, 0, 1, 17, 10, '#26183d', 2);
    ctx.globalAlpha = 0.65 + pulse * 0.2;
    pixelEllipse(ctx, 0, 1, 13, 7, '#553174', 2);
    ctx.globalAlpha = 1;
    for (let i = 0; i < 4; i += 1) {
      const angle = time * 0.45 + i * (Math.PI / 2);
      const sx = Math.cos(angle) * 25;
      const sy = Math.sin(angle) * 15;
      rect(ctx, sx - 2, sy - 2, 4, 4, rgba(color, 0.7));
    }
    for (let i = 0; i < 3; i += 1) {
      const angle = -time * 0.8 + i * 2.1;
      const px = Math.cos(angle) * (7 + i * 4);
      const py = -8 - Math.sin(time * 1.5 + i) * 8 - i * 3;
      ctx.globalAlpha = 0.22 + i * 0.15;
      rect(ctx, px, py, 2 + i, 2 + i, color);
    }
    ctx.globalAlpha = 1;
    rect(ctx, -25, 10, 7, 6, '#4c3d5d');
    rect(ctx, -23, 5, 3, 6, '#665377');
    rect(ctx, 18, 9, 8, 6, '#4c3d5d');
    rect(ctx, 21, 3, 3, 7, '#665377');
    ctx.restore();
  };

  Art.drawSpot = function (ctx, x, y, time, active, occupied, affordable, seed) {
    if (occupied) return;
    const pulse = 0.5 + Math.sin(time * 4 + seed) * 0.5;
    const x0 = Math.round(x);
    const y0 = Math.round(y);
    ctx.save();
    if (active) {
      ctx.globalAlpha = 0.12 + pulse * 0.16;
      pixelEllipse(ctx, x0, y0 - 2, 28 + pulse * 4, 22 + pulse * 3, affordable ? '#ffe477' : '#ff7f77', 3);
      ctx.globalAlpha = 1;
    }
    drawShadow(ctx, x0, y0 + 9, 19, 6, 0.25);
    pixelPoly(ctx, [
      [x0 - 20, y0 - 8], [x0 - 15, y0 - 15], [x0 + 14, y0 - 15],
      [x0 + 20, y0 - 8], [x0 + 18, y0 + 9], [x0 + 11, y0 + 14],
      [x0 - 12, y0 + 14], [x0 - 19, y0 + 8]
    ], '#2f352f');
    pixelPoly(ctx, [
      [x0 - 17, y0 - 7], [x0 - 13, y0 - 12], [x0 + 12, y0 - 12],
      [x0 + 17, y0 - 7], [x0 + 15, y0 + 6], [x0 + 9, y0 + 10],
      [x0 - 10, y0 + 10], [x0 - 16, y0 + 6]
    ], '#5d6b50');
    rect(ctx, x0 - 12, y0 - 6, 24, 13, '#4a5943');
    rect(ctx, x0 - 8, y0 - 5, 16, 11, '#3c4938');
    rect(ctx, x0 - 16, y0 - 9, 3, 3, '#899475');
    rect(ctx, x0 + 13, y0 - 6, 3, 3, '#899475');
    rect(ctx, x0 - 12, y0 + 9, 3, 2, '#899475');
    rect(ctx, x0 + 8, y0 + 8, 3, 2, '#899475');
    rect(ctx, x0 - 3, y0 - 2, 2, 8, '#69a053');
    rect(ctx, x0 - 6, y0 - 5, 4, 4, '#83bd62');
    rect(ctx, x0 + 1, y0 - 6, 4, 4, '#6dab58');
    if (active) {
      const color = affordable ? '#ffe477' : '#ff8a80';
      ctx.globalAlpha = 0.6 + pulse * 0.4;
      rect(ctx, x0 - 7, y0 - 21, 14, 2, color);
      rect(ctx, x0 - 1, y0 - 27, 2, 14, color);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };

  Art.drawBase = function (ctx, x, y, time, hpRatio, flash, muted) {
    const bounce = Math.sin(time * 1.8) * 1.5;
    const worried = hpRatio < 0.35;
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.globalAlpha = 0.25 + Math.sin(time * 2.1) * 0.05;
    pixelEllipse(ctx, 0, -2, 44, 35, rgba('#ffe477', 0.15), 3);
    ctx.globalAlpha = 1;
    drawShadow(ctx, 0, 21, 29, 8, 0.36);
    pixelEllipse(ctx, 0, 15, 26, 9, '#4d4330', 2);
    pixelEllipse(ctx, 0, 12, 23, 7, '#716243', 2);
    rect(ctx, -22, 11, 44, 4, '#8b7750');
    rect(ctx, -18, 8, 5, 6, '#ad9463');
    rect(ctx, 13, 8, 5, 6, '#ad9463');

    ctx.save();
    ctx.translate(0, bounce);
    ctx.rotate(Math.sin(time * 1.4) * 0.018);
    const leafSway = Math.sin(time * 2.3) * 2;
    pixelLine(ctx, 0, -35, -12 + leafSway, -53, '#317544', 3);
    pixelLine(ctx, 0, -35, leafSway * 0.4, -59, '#3f8f4b', 3);
    pixelLine(ctx, 0, -35, 13 + leafSway, -50, '#2f6d43', 3);
    pixelEllipse(ctx, -14 + leafSway, -53, 8, 11, '#58a451', 2);
    pixelEllipse(ctx, leafSway * 0.4, -61, 7, 12, '#73bd5f', 2);
    pixelEllipse(ctx, 15 + leafSway, -51, 7, 10, '#4b984d', 2);
    rect(ctx, -13 + leafSway, -55, 2, 9, '#8ad06e');
    rect(ctx, leafSway * 0.4, -64, 2, 11, '#9be17d');

    ctx.fillStyle = muted ? '#b26f3e' : '#ef8d3c';
    ctx.beginPath();
    ctx.moveTo(-17, -37);
    ctx.lineTo(17, -37);
    ctx.lineTo(15, 0);
    ctx.lineTo(8, 21);
    ctx.lineTo(0, 28);
    ctx.lineTo(-8, 21);
    ctx.lineTo(-15, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = muted ? '#ce8650' : '#ffad55';
    ctx.beginPath();
    ctx.moveTo(-13, -35);
    ctx.lineTo(-3, -36);
    ctx.lineTo(-2, -2);
    ctx.lineTo(-6, 18);
    ctx.lineTo(-10, 5);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = muted ? '#8f522d' : '#c4672f';
    ctx.fillRect(-14, -25, 28, 2);
    ctx.fillRect(-13, -10, 26, 2);
    ctx.fillRect(-11, 4, 21, 2);
    ctx.fillRect(-8, 16, 14, 2);
    ctx.fillRect(-15, -32, 6, 2);
    ctx.fillRect(-17, -38, 3, 10);
    ctx.fillRect(14, -38, 3, 10);

    drawStarShape(ctx, 8, -22, 6, 2.5, 5, time * 0.15, 'rgba(255,239,165,.9)');

    const eyeY = -27;
    rect(ctx, -9, eyeY, 6, worried ? 4 : 6, '#fff4dd');
    rect(ctx, 3, eyeY, 6, worried ? 4 : 6, '#fff4dd');
    rect(ctx, -8, eyeY + 2, 3, 3, '#3a2c2a');
    rect(ctx, 4, eyeY + 2, 3, 3, '#3a2c2a');
    rect(ctx, -8, eyeY, 2, 1, '#ffffff');
    rect(ctx, 4, eyeY, 2, 1, '#ffffff');
    rect(ctx, -10, -18, 4, 2, 'rgba(255,152,152,.6)');
    rect(ctx, 7, -18, 4, 2, 'rgba(255,152,152,.6)');
    if (worried) {
      rect(ctx, -3, -16, 6, 1, '#693c2f');
      rect(ctx, -4, -17, 2, 1, '#693c2f');
      rect(ctx, 3, -17, 2, 1, '#693c2f');
    } else {
      rect(ctx, -3, -17, 5, 3, '#693c2f');
      rect(ctx, -4, -18, 2, 2, '#693c2f');
      rect(ctx, 2, -18, 2, 2, '#693c2f');
    }
    ctx.restore();

    const barW = 43;
    rect(ctx, -barW / 2 - 1, -77, barW + 2, 7, '#1b2120');
    rect(ctx, -barW / 2, -76, barW, 5, '#3b2b33');
    rect(ctx, -barW / 2, -76, barW * clamp(hpRatio, 0, 1), 5, hpRatio > 0.5 ? '#88d96b' : hpRatio > 0.25 ? '#f0c75c' : '#ef7464');
    rect(ctx, -barW / 2 + 2, -75, Math.max(1, barW * clamp(hpRatio, 0, 1) - 3), 1, 'rgba(255,255,255,.35)');
    for (let i = 0; i < 3; i += 1) {
      drawStarShape(ctx, -9 + i * 9, -83, 4, 1.8, 5, 0, hpRatio >= (i === 0 ? 0.55 : i === 1 ? 0.75 : 0.9) ? '#ffe477' : '#3b4142');
    }
    if (flash > 0) {
      ctx.globalAlpha = flash * 0.55;
      pixelEllipse(ctx, 0, -10, 27, 53, '#ffffff', 4);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  };
})();
