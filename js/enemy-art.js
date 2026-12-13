(function () {
  'use strict';

  const Sprout = window.Sprout;
  const Art = Sprout.Art;
  const rect = Art.rect;
  const pixelEllipse = Art.pixelEllipse;
  const pixelPoly = Art.pixelPoly;
  const pixelLine = Art.pixelLine;
  const drawShadow = Art.drawShadow;
  const drawStarShape = Art.drawStarShape;
  const clamp = Art.clamp;

  function drawSlime(ctx, time, seed) {
    const hop = Math.sin(time * 7 + seed) * 1.2;
    pixelEllipse(ctx, 0, 3, 12, 4, 'rgba(0,0,0,.22)', 2);
    ctx.translate(0, hop);
    pixelEllipse(ctx, 0, 0, 13, 10, '#1e4b34', 2);
    pixelEllipse(ctx, 0, -1, 12, 9, '#6bd870', 2);
    pixelEllipse(ctx, -2, -3, 8, 6, '#89e77a', 2);
    rect(ctx, -8, -9, 5, 3, '#a8f394');
    rect(ctx, -7, -5, 4, 5, '#ffffff');
    rect(ctx, 3, -5, 4, 5, '#ffffff');
    rect(ctx, -5, -4, 2, 3, '#21352b');
    rect(ctx, 5, -4, 2, 3, '#21352b');
    rect(ctx, -4, -4, 1, 1, '#ffffff');
    rect(ctx, 6, -4, 1, 1, '#ffffff');
    rect(ctx, -2, 1, 4, 1, '#397a45');
    rect(ctx, -7, 8, 4, 3, '#4ea858');
    rect(ctx, 4, 8, 4, 3, '#4ea858');
  }

  function drawRunner(ctx, time, seed) {
    const step = Math.sin(time * 16 + seed);
    pixelEllipse(ctx, 0, 4, 11, 2.5, 'rgba(0,0,0,.24)', 2);
    pixelLine(ctx, -4, 7, -8, 11, '#5c3327', 1);
    pixelLine(ctx, -1, 8, 1, 12, '#5c3327', 1);
    pixelLine(ctx, 4, 7, 8, 11, '#5c3327', 1);
    pixelLine(ctx, -5, 1, -11, 3 + step, '#70372a', 1);
    pixelLine(ctx, -5, 2, -11, 7 - step, '#70372a', 1);
    pixelEllipse(ctx, 0, 1, 11, 7, '#5b2e29', 2);
    pixelEllipse(ctx, 0, 0, 10, 6, '#ed8351', 2);
    rect(ctx, -7, -5, 8, 3, '#ffac6c');
    pixelEllipse(ctx, 7, -1, 7, 6, '#f6a05d', 2);
    rect(ctx, 8, -4, 3, 2, '#ffd19a');
    rect(ctx, 8, -2, 2, 3, '#2f2524');
    rect(ctx, 11, 1, 4, 1, '#6a3928');
    pixelLine(ctx, 8, -5, 13, -10, '#ffc56f', 1);
    rect(ctx, 13, -10, 2, 2, '#fff0a5');
    rect(ctx, -5, -9, 4, 2, '#5b2e29');
    for (let i = 0; i < 3; i += 1) {
      rect(ctx, -15 - i * 3, -3 + i * 3 + step, 3, 1, 'rgba(255,193,124,.26)');
    }
  }

  function drawBeetle(ctx, time, seed) {
    const step = Math.sin(time * 9 + seed);
    pixelEllipse(ctx, 0, 4, 14, 4, 'rgba(0,0,0,.25)', 2);
    pixelLine(ctx, -5, 6, -11, 10 + step, '#243247', 2);
    pixelLine(ctx, 0, 8, 2, 12 - step, '#243247', 2);
    pixelLine(ctx, 6, 6, 12, 9 - step, '#243247', 2);
    pixelEllipse(ctx, 0, 1, 15, 11, '#1e2c3f', 2);
    pixelEllipse(ctx, 0, -1, 14, 10, '#5c7fac', 2);
    pixelEllipse(ctx, -2, -3, 10, 6, '#7c9bc7', 2);
    rect(ctx, -11, -3, 2, 8, '#364e6f');
    rect(ctx, -3, -8, 2, 12, '#354c6b');
    rect(ctx, 5, -7, 2, 10, '#436089');
    rect(ctx, -8, -7, 2, 2, '#b8cee8');
    rect(ctx, 7, -3, 2, 2, '#b8cee8');
    pixelEllipse(ctx, 12, 0, 7, 6, '#334962', 2);
    rect(ctx, 13, -3, 3, 4, '#e5c76d');
    rect(ctx, 15, -2, 2, 2, '#242f36');
    rect(ctx, 17, 2, 5, 1, '#101820');
    rect(ctx, -6, 4, 9, 2, '#4a6890');
    rect(ctx, -4, 4, 5, 1, '#9fb7d4');
  }

  function drawMoth(ctx, time, seed) {
    const flap = 0.5 + Math.abs(Math.sin(time * 10 + seed)) * 0.5;
    const hover = Math.sin(time * 5 + seed) * 2;
    ctx.translate(0, -10 + hover);
    ctx.save();
    ctx.globalAlpha = 0.28;
    pixelEllipse(ctx, 0, 15, 15, 4, '#000000', 2);
    ctx.restore();
    ctx.save();
    ctx.scale(1, flap);
    ctx.globalAlpha = 0.82;
    pixelEllipse(ctx, -10, -3, 9, 11, '#bc86e6', 2);
    pixelEllipse(ctx, 10, -3, 9, 11, '#bc86e6', 2);
    pixelEllipse(ctx, -10, -5, 5, 7, '#e0b7fa', 2);
    pixelEllipse(ctx, 10, -5, 5, 7, '#e0b7fa', 2);
    rect(ctx, -15, -1, 3, 3, '#8e64ba');
    rect(ctx, 12, -1, 3, 3, '#8e64ba');
    ctx.restore();
    pixelEllipse(ctx, 0, 1, 5, 10, '#403445', 2);
    pixelEllipse(ctx, 0, 0, 4, 8, '#f4e2c2', 2);
    rect(ctx, -2, -10, 2, 4, '#5b465d');
    rect(ctx, 1, -10, 2, 4, '#5b465d');
    rect(ctx, -2, -1, 2, 2, '#29272e');
    rect(ctx, 2, -1, 2, 2, '#29272e');
    rect(ctx, 0, 4, 1, 4, '#a481a9');
  }

  function drawBrute(ctx, time, seed) {
    const stomp = Math.sin(time * 6 + seed) * 1.3;
    pixelEllipse(ctx, 0, 6, 20, 5, 'rgba(0,0,0,.27)', 2);
    pixelLine(ctx, -12, 9, -19, 14 + stomp, '#394022', 3);
    pixelLine(ctx, 10, 9, 17, 14 - stomp, '#394022', 3);
    pixelEllipse(ctx, 0, 1, 21, 15, '#252f1c', 2);
    pixelEllipse(ctx, 0, -1, 19, 13, '#768946', 2);
    pixelEllipse(ctx, -3, -5, 13, 8, '#9cae59', 2);
    for (let i = 0; i < 5; i += 1) {
      const a = -2.4 + i * 0.65;
      const sx = Math.cos(a) * 18;
      const sy = Math.sin(a) * 12;
      pixelPoly(ctx, [[sx - 3, sy], [sx + 3, sy], [sx + 8, sy - 7]], i % 2 ? '#e4d36a' : '#b3bc65');
    }
    pixelEllipse(ctx, 14, -1, 10, 9, '#3e4528', 2);
    rect(ctx, 16, -5, 5, 4, '#e6d078');
    rect(ctx, 19, -4, 3, 2, '#7c382a');
    rect(ctx, 21, -1, 4, 2, '#e8d89b');
    rect(ctx, 18, 5, 7, 2, '#272c1b');
    rect(ctx, -9, -8, 4, 2, '#c6d37c');
    rect(ctx, -2, -11, 4, 2, '#b5c66d');
    pixelEllipse(ctx, -7, 10, 8, 5, '#4e5b2e', 2);
  }

  function drawBoss(ctx, time, seed) {
    const bob = Math.sin(time * 3.2 + seed) * 1.5;
    ctx.save();
    ctx.globalAlpha = 0.14 + Math.sin(time * 2.5) * 0.05;
    pixelEllipse(ctx, 0, -2, 44, 29, '#bd73ff', 4);
    ctx.globalAlpha = 1;
    ctx.translate(0, bob);
    pixelEllipse(ctx, 0, 11, 34, 8, 'rgba(0,0,0,.3)', 2);
    pixelLine(ctx, -17, 13, -25, 18, '#4b3563', 3);
    pixelLine(ctx, 12, 14, 20, 18, '#4b3563', 3);
    pixelEllipse(ctx, -1, 4, 31, 13, '#2c1e42', 2);
    pixelEllipse(ctx, 0, 2, 29, 11, '#8060a8', 2);
    pixelEllipse(ctx, 8, 3, 21, 9, '#9875be', 2);
    pixelEllipse(ctx, -8, -4, 27, 24, '#231a39', 3);
    pixelEllipse(ctx, -8, -6, 25, 22, '#694a91', 3);
    pixelEllipse(ctx, -10, -8, 19, 17, '#8661b3', 3);
    pixelEllipse(ctx, -4, -4, 13, 11, '#a77cd4', 3);
    rect(ctx, -7, -5, 8, 2, '#d4b6f1');
    ctx.save();
    ctx.translate(-8, -7);
    ctx.rotate(time * 0.35);
    drawStarShape(ctx, 0, 0, 11, 4, 5, 0, 'rgba(247,219,140,.8)');
    ctx.restore();
    pixelEllipse(ctx, 24, -7, 11, 9, '#5e4380', 2);
    rect(ctx, 25, -9, 5, 5, '#eadc8b');
    rect(ctx, 29, -8, 3, 3, '#2f211f');
    rect(ctx, 35, 1, 6, 2, '#3d2b3d');
    pixelLine(ctx, 27, -13, 28, -22, '#8d6caf', 2);
    pixelLine(ctx, 35, -12, 40, -20, '#8d6caf', 2);
    pixelEllipse(ctx, 28, -23, 5, 5, '#d8c6ef', 2);
    pixelEllipse(ctx, 41, -21, 5, 5, '#d8c6ef', 2);
    rect(ctx, 27, -24, 3, 3, '#2b2030');
    rect(ctx, 40, -22, 3, 3, '#2b2030');
    pixelLine(ctx, 27, -25, 25, -30, '#b58edb', 1);
    pixelLine(ctx, 42, -23, 45, -29, '#b58edb', 1);
    pixelPoly(ctx, [[-26, -27], [-21, -36], [-15, -28], [-9, -39], [-2, -29], [3, -36], [8, -26]], '#c9a94c');
    rect(ctx, -15, -31, 3, 3, '#6ff1ea');
    rect(ctx, -3, -33, 3, 3, '#ffa2d8');
    ctx.restore();
  }

  Art.drawEnemyBody = function (ctx, type, x, y, time, facing, seed) {
    ctx.save();
    ctx.translate(Math.round(x), Math.round(y));
    ctx.scale(facing < 0 ? -1 : 1, 1);
    if (type === 'slime') drawSlime(ctx, time, seed);
    else if (type === 'runner') drawRunner(ctx, time, seed);
    else if (type === 'beetle') drawBeetle(ctx, time, seed);
    else if (type === 'moth') drawMoth(ctx, time, seed);
    else if (type === 'brute') drawBrute(ctx, time, seed);
    else if (type === 'boss') drawBoss(ctx, time, seed);
    ctx.restore();
  };

  Art.drawEnemyStatus = function (ctx, enemy) {
    const x = enemy.x;
    const y = enemy.y;
    if (enemy.slowTimer > 0) {
      ctx.save();
      ctx.globalAlpha = 0.65;
      rect(ctx, x - enemy.radius - 4, y - 2, 3, 3, '#a6f5ff');
      rect(ctx, x + enemy.radius + 2, y - 5, 2, 2, '#a6f5ff');
      rect(ctx, x - 4, y + enemy.radius - 1, 3, 2, '#74d6ee');
      ctx.restore();
    }
    if (enemy.stunTimer > 0) {
      for (let i = 0; i < 3; i += 1) {
        const a = enemy.age * 5 + i * 2.1;
        const sx = x + Math.cos(a) * 12;
        const sy = y - enemy.radius - 13 + Math.sin(a) * 3;
        drawStarShape(ctx, sx, sy, 3.5, 1.5, 4, a, '#ffe37e');
      }
    }
  };

  Art.drawHealthBar = function (ctx, x, y, width, ratio, armor) {
    const w = Math.max(12, Math.round(width));
    rect(ctx, x - w / 2 - 1, y - 1, w + 2, 5, '#111918');
    rect(ctx, x - w / 2, y, w, 3, '#3a2d34');
    const color = ratio > 0.55 ? '#8bdb6d' : ratio > 0.28 ? '#f0c15c' : '#ea7168';
    rect(ctx, x - w / 2, y, w * clamp(ratio, 0, 1), 3, color);
    if (armor > 0) {
      rect(ctx, x - w / 2 - 5, y - 2, 4, 6, '#29373b');
      rect(ctx, x - w / 2 - 4, y - 1, 2, 4, '#a8c3c9');
    }
  };

  Art.paintEnemyIcon = function (canvas, type) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    const sizeScale = type === 'boss' ? 0.72 : type === 'brute' ? 0.9 : 1.2;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height * 0.58);
    ctx.scale(sizeScale, sizeScale);
    if (type === 'moth') ctx.translate(0, 7);
    Art.drawEnemyBody(ctx, type, 0, 0, 1.2, 1, 3);
    ctx.restore();
  };
})();
