(function () {
  'use strict';

  const Sprout = window.Sprout;
  const Art = Sprout.Art;
  const TAU = Art.TAU;
  const rect = Art.rect;
  const pixelEllipse = Art.pixelEllipse;
  const pixelPoly = Art.pixelPoly;
  const pixelLine = Art.pixelLine;
  const sparkle = Art.sparkle;
  const shade = Art.shade;
  const rgba = Art.rgba;
  const drawShadow = Art.drawShadow;

  function drawTowerPlatform(ctx, x, y, color, dark, level, time, selected) {
    if (selected) {
      ctx.save();
      ctx.globalAlpha = 0.4 + Math.sin(time * 4) * 0.12;
      ctx.strokeStyle = '#ffe477';
      ctx.lineWidth = 2;
      ctx.setLineDash([5, 5]);
      ctx.beginPath();
      ctx.arc(x, y + 1, 26, 0, TAU);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.restore();
    }
    drawShadow(ctx, x, y + 12, 22, 7, 0.3);
    pixelEllipse(ctx, x, y + 8, 23, 9, '#252a26', 2);
    pixelEllipse(ctx, x, y + 6, 21, 8, '#767c68', 2);
    pixelEllipse(ctx, x, y + 4, 18, 6, '#969a7f', 2);
    rect(ctx, x - 16, y + 7, 32, 2, shade(dark, -0.08));
    rect(ctx, x - 15, y + 3, 4, 3, shade(color, 0.18));
    rect(ctx, x + 11, y + 8, 3, 2, '#59604f');
    for (let i = 0; i < 3; i += 1) {
      rect(ctx, x - 8 + i * 7, y + 12, 4, 2, i < level ? color : '#4b5048');
    }
  }

  function drawPeaTower(ctx, x, y, angle, level, time, recoil, flash) {
    const wobble = Math.sin(time * 2.4) * 1;
    drawTowerPlatform(ctx, x, y, '#83d261', '#397449', level, time, false);
    rect(ctx, x - 5, y - 12, 10, 20, '#2e643d');
    rect(ctx, x - 3, y - 11, 4, 17, '#4b9851');
    rect(ctx, x - 14 + wobble, y - 15, 10, 5, '#3e8149');
    rect(ctx, x + 7, y - 18, 10, 5, '#4d9954');
    ctx.save();
    ctx.translate(x, y - 16 + wobble);
    ctx.rotate(angle);
    ctx.translate(-recoil * 3, 0);
    const green = level === 3 ? '#a5ed72' : '#75d267';
    const dark = level === 3 ? '#417b45' : '#326a3e';
    rect(ctx, -8, -6, 26, 12, dark);
    rect(ctx, -6, -5, 23, 10, green);
    rect(ctx, -4, -8, 13, 4, shade(green, 0.12));
    rect(ctx, 12, -5, 7, 10, '#2b5d39');
    rect(ctx, 16, -3, 5, 6, '#1b3a28');
    for (let i = 0; i < 3; i += 1) {
      pixelEllipse(ctx, -4 + i * 7, 1, 3.4, 3.8, i === 1 ? '#b8f48e' : '#94e67b', 2);
    }
    rect(ctx, -10, -3, 5, 7, '#3d7c43');
    rect(ctx, -9, -7, 4, 5, '#6ec85b');
    if (level === 3) {
      ctx.save();
      ctx.globalAlpha = 0.45;
      rect(ctx, 19, -1, 5, 2, '#f5ffc8');
      rect(ctx, 21, -7, 2, 14, '#f5ffc8');
      ctx.restore();
    }
    if (flash > 0) sparkle(ctx, 22, 0, 5 + flash * 2, '#f5ffc8', flash);
    ctx.restore();
    rect(ctx, x - 4, y - 4, 3, 3, '#1f3124');
    rect(ctx, x + 3, y - 4, 3, 3, '#1f3124');
  }

  function drawCannonTower(ctx, x, y, angle, level, time, recoil, flash) {
    drawTowerPlatform(ctx, x, y, '#ff9b57', '#843e2d', level, time, false);
    rect(ctx, x - 17, y - 12, 34, 15, '#533b2d');
    rect(ctx, x - 15, y - 10, 30, 12, '#886044');
    rect(ctx, x - 18, y - 19, 5, 9, '#4d3528');
    rect(ctx, x + 13, y - 19, 5, 9, '#4d3528');
    rect(ctx, x - 7, y - 22, 14, 10, '#3b4e30');
    rect(ctx, x - 5, y - 20, 10, 7, '#5e7943');
    ctx.save();
    ctx.translate(x, y - 18);
    ctx.rotate(angle);
    ctx.translate(-recoil * 4, 0);
    const orange = level === 3 ? '#ffb85a' : '#f28a41';
    rect(ctx, -10, -7, 31, 14, '#853e2d');
    rect(ctx, -8, -6, 29, 12, orange);
    rect(ctx, 16, -5, 7, 10, '#6d3b2b');
    rect(ctx, 21, -3, 4, 6, '#2a2420');
    rect(ctx, -3, -8, 13, 3, shade(orange, 0.16));
    rect(ctx, 2, -7, 2, 14, rgba('#8b3f27', 0.7));
    rect(ctx, 10, -6, 2, 12, rgba('#8b3f27', 0.6));
    rect(ctx, -12, -5, 6, 10, '#4a6f39');
    rect(ctx, -9, -10, 4, 7, '#77a34e');
    rect(ctx, -4, -11, 4, 7, '#5f8d45');
    if (level === 3) {
      rect(ctx, 7, -9, 2, 4, '#ffe28a');
      rect(ctx, 11, -9, 2, 4, '#ffe28a');
      rect(ctx, 9, -11, 2, 8, '#ffe28a');
    }
    if (flash > 0) {
      sparkle(ctx, 28, 0, 6 + flash * 2, '#ffdb78', flash);
      ctx.globalAlpha = flash * 0.35;
      pixelEllipse(ctx, 27, 0, 11, 8, '#ffbd61', 2);
      ctx.globalAlpha = 1;
    }
    ctx.restore();
  }

  function drawFrostTower(ctx, x, y, angle, level, time, recoil, flash) {
    drawTowerPlatform(ctx, x, y, '#70d4e9', '#2d6587', level, time, false);
    pixelEllipse(ctx, x, y - 7, 15, 8, '#315e76', 2);
    pixelEllipse(ctx, x, y - 9, 13, 7, '#6ea8b8', 2);
    pixelEllipse(ctx, x, y - 12, 9, 12, '#3f8da1', 2);
    pixelEllipse(ctx, x - 1, y - 13, 6, 9, '#8fe4ea', 2);
    ctx.save();
    ctx.translate(x, y - 18);
    ctx.rotate(angle);
    ctx.translate(-recoil * 2, 0);
    pixelPoly(ctx, [[-4, -5], [15, -3], [23, 0], [15, 3], [-4, 5]], '#2d6988');
    pixelPoly(ctx, [[-2, -3], [14, -2], [19, 0], [14, 2], [-2, 3]], '#a9f2f4');
    rect(ctx, 5, -1, 7, 2, '#e6ffff');
    if (level === 3) {
      ctx.save();
      ctx.globalAlpha = 0.55;
      sparkle(ctx, 24, 0, 5, '#d5ffff', 0.8);
      ctx.restore();
    }
    ctx.restore();
    for (let i = 0; i < 3 + level; i += 1) {
      const a = time * 1.15 + i * (TAU / (3 + level));
      const orbit = 20 + (i % 2) * 4;
      const sx = x + Math.cos(a) * orbit;
      const sy = y - 15 + Math.sin(a) * 10;
      rect(ctx, sx - 1, sy - 1, 3, 3, i % 2 ? '#bdf9fb' : '#6ed7e9');
    }
    if (flash > 0) sparkle(ctx, x + 20, y - 21, 5, '#e8ffff', flash);
  }

  function drawSunTower(ctx, x, y, angle, level, time, recoil, flash) {
    const bob = Math.sin(time * 2) * 1.5;
    drawShadow(ctx, x, y + 12, 21, 7, 0.3);
    pixelEllipse(ctx, x, y + 9, 20, 7, '#4c392c', 2);
    rect(ctx, x - 13, y - 2, 26, 13, '#855339');
    rect(ctx, x - 10, y, 20, 9, '#b57045');
    rect(ctx, x - 15, y - 2, 30, 4, '#d48a55');
    rect(ctx, x - 10, y + 2, 20, 2, '#e4a267');
    pixelLine(ctx, x, y - 1, x + 3, y - 19 + bob, '#397a44', 4);
    pixelLine(ctx, x + 1, y - 1, x + 2, y - 19 + bob, '#5da74e', 2);
    rect(ctx, x - 7, y - 12, 8, 4, '#4c9b4e');
    rect(ctx, x + 5, y - 9, 7, 4, '#3c8848');
    ctx.save();
    ctx.translate(x + 2, y - 27 + bob);
    ctx.rotate(time * 0.22);
    const petals = 8 + level * 2;
    for (let i = 0; i < petals; i += 1) {
      const a = i * (TAU / petals);
      const cx = Math.cos(a) * (14 + level);
      const cy = Math.sin(a) * (14 + level);
      pixelEllipse(ctx, cx, cy, 6, 4.5, i % 2 ? '#ffc944' : '#ffe373', 2);
    }
    pixelEllipse(ctx, 0, 0, 10, 10, '#845027', 2);
    pixelEllipse(ctx, 0, 0, 8, 8, '#b77732', 2);
    rect(ctx, -4, -3, 2, 4, '#2d2721');
    rect(ctx, 3, -3, 2, 4, '#2d2721');
    rect(ctx, -2, 3, 5, 2, '#4c3022');
    if (level === 3) {
      ctx.globalAlpha = 0.7;
      Art.drawStarShape(ctx, 0, 0, 22, 8, 8, -time * 0.2, 'rgba(255,242,140,.16)');
      ctx.globalAlpha = 1;
    }
    ctx.restore();
    if (flash > 0) {
      ctx.globalAlpha = flash;
      sparkle(ctx, x + 3, y - 48 + bob, 7, '#fff3a1', flash);
      ctx.globalAlpha = 1;
    }
    for (let i = 0; i < level; i += 1) {
      const a = time * 0.9 + i * 2.2;
      rect(ctx, x - 23 + i * 22, y - 17 + Math.sin(a) * 4, 2, 2, '#ffe776');
    }
  }

  function drawTeslaTower(ctx, x, y, angle, level, time, recoil, flash) {
    drawTowerPlatform(ctx, x, y, '#ece37b', '#6d673e', level, time, false);
    rect(ctx, x - 5, y - 12, 10, 20, '#6e5638');
    rect(ctx, x - 3, y - 11, 4, 17, '#9d7b4d');
    pixelEllipse(ctx, x, y - 13, 22 + level, 12, '#4c4c34', 2);
    pixelEllipse(ctx, x, y - 16, 20 + level, 11, level === 3 ? '#fff39a' : '#e7d96e', 2);
    pixelEllipse(ctx, x - 1, y - 18, 13 + level * 2, 7, '#fff7b0', 2);
    for (let i = 0; i < 4; i += 1) {
      const a = i * 1.7;
      rect(ctx, x - 12 + Math.cos(a) * 10, y - 19 + Math.sin(a) * 4, 4, 3, '#6b9cd1');
    }
    ctx.save();
    ctx.globalAlpha = 0.45 + Math.sin(time * 5) * 0.18;
    const arcAlpha = ctx.globalAlpha;
    for (let i = 0; i < 3; i += 1) {
      const off = Math.sin(time * 7 + i * 2) * 6;
      pixelLine(ctx, x - 15, y - 25, x - 7 + off, y - 33, i === 1 ? '#c8f8ff' : '#fff9a6', 1);
      rect(ctx, x - 8 + off, y - 34, 2, 2, '#ffffff');
      ctx.globalAlpha = arcAlpha;
    }
    ctx.restore();
    if (level >= 2) {
      for (let i = 0; i < 3; i += 1) {
        const a = time * 1.8 + i * TAU / 3;
        rect(ctx, x + Math.cos(a) * (24 + level), y - 17 + Math.sin(a) * 10, 2, 2, '#f8ffb0');
      }
    }
    if (flash > 0) {
      ctx.save();
      ctx.globalAlpha = flash;
      sparkle(ctx, x, y - 30, 7, '#fffde0', flash);
      ctx.restore();
    }
  }

  Art.drawTowerSprite = function (ctx, type, x, y, angle, level, time, recoil, flash) {
    if (type === 'pea') drawPeaTower(ctx, x, y, angle, level, time, recoil, flash);
    else if (type === 'cannon') drawCannonTower(ctx, x, y, angle, level, time, recoil, flash);
    else if (type === 'frost') drawFrostTower(ctx, x, y, angle, level, time, recoil, flash);
    else if (type === 'sun') drawSunTower(ctx, x, y, angle, level, time, recoil, flash);
    else if (type === 'tesla') drawTeslaTower(ctx, x, y, angle, level, time, recoil, flash);
  };

  Art.paintTowerIcon = function (canvas, type) {
    const ctx = canvas.getContext('2d');
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.imageSmoothingEnabled = false;
    ctx.save();
    ctx.translate(canvas.width / 2, canvas.height * 0.7);
    const scale = Math.min(canvas.width / 74, canvas.height / 76);
    ctx.scale(scale, scale);
    Art.drawTowerSprite(ctx, type, 0, 0, -Math.PI / 2, 1, 1.4, 0, 0);
    ctx.restore();
  };
})();
