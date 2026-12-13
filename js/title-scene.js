(function () {
  'use strict';

  const Sprout = window.Sprout;
  const Art = Sprout.Art;
  const rect = Art.rect;
  const pixelEllipse = Art.pixelEllipse;
  const pixelPoly = Art.pixelPoly;
  const pixelLine = Art.pixelLine;
  const sparkle = Art.sparkle;
  const drawStarShape = Art.drawStarShape;
  const hash2 = Art.hash2;

  class TitleScene {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.time = 0;
      this.width = canvas.width;
      this.height = canvas.height;
      this.stars = [];
      const seed = 47;
      for (let i = 0; i < 90; i += 1) {
        this.stars.push({
          x: hash2(i, 3, seed, 4) * this.width,
          y: hash2(i, 8, seed, 9) * this.height * 0.62,
          size: hash2(i, 7, seed, 11) > 0.82 ? 3 : hash2(i, 7, seed, 11) > 0.42 ? 2 : 1,
          phase: hash2(i, 6, seed, 13) * Math.PI * 2
        });
      }
      this.fireflies = [];
      for (let i = 0; i < 26; i += 1) {
        this.fireflies.push({
          x: 240 + hash2(i, 1, seed, 2) * 520,
          y: 300 + hash2(i, 9, seed, 5) * 260,
          phase: hash2(i, 3, seed, 7) * Math.PI * 2,
          drift: 6 + hash2(i, 4, seed, 8) * 12
        });
      }
      this.staticLayer = null;
      this.buildStaticLayer();
    }

    buildStaticLayer() {
      const canvas = document.createElement('canvas');
      canvas.width = this.width;
      canvas.height = this.height;
      const ctx = canvas.getContext('2d');
      ctx.imageSmoothingEnabled = false;
      const w = this.width;
      const h = this.height;

      const sky = ctx.createLinearGradient(0, 0, 0, h);
      sky.addColorStop(0, '#0c142a');
      sky.addColorStop(0.44, '#1c2e4a');
      sky.addColorStop(0.72, '#355065');
      sky.addColorStop(1, '#1b2b2b');
      ctx.fillStyle = sky;
      ctx.fillRect(0, 0, w, h);

      for (let i = 0; i < this.stars.length; i += 1) {
        const star = this.stars[i];
        ctx.globalAlpha = 0.36;
        ctx.fillStyle = i % 11 === 0 ? '#ffe8a1' : '#d7e8ff';
        ctx.fillRect(Math.round(star.x), Math.round(star.y), star.size, star.size);
      }
      ctx.globalAlpha = 1;

      ctx.save();
      ctx.globalAlpha = 0.1;
      pixelEllipse(ctx, 635, 146, 130, 95, '#fff1b4', 4);
      ctx.globalAlpha = 0.22;
      pixelEllipse(ctx, 635, 146, 92, 76, '#ffeeb1', 4);
      ctx.restore();
      pixelEllipse(ctx, 635, 142, 63, 61, '#d8d6b8', 3);
      pixelEllipse(ctx, 626, 134, 51, 52, '#f4edc5', 3);
      ctx.save();
      ctx.globalAlpha = 0.22;
      pixelEllipse(ctx, 616, 126, 14, 11, '#b4b49a', 3);
      pixelEllipse(ctx, 649, 158, 18, 12, '#c4c2a1', 3);
      pixelEllipse(ctx, 651, 124, 8, 8, '#c7c4a3', 3);
      ctx.restore();

      pixelPoly(ctx, [
        [-60, 360], [80, 290], [200, 317], [340, 250], [492, 318],
        [660, 258], [800, 303], [1010, 260], [1010, 460], [-60, 460]
      ], '#253e48');
      pixelPoly(ctx, [
        [-80, 410], [20, 342], [150, 386], [278, 326], [420, 389],
        [572, 329], [724, 386], [882, 332], [1030, 396], [1030, 500], [-80, 500]
      ], '#2e4b4c');

      ctx.save();
      ctx.translate(210, 333);
      rect(ctx, -21, -108, 42, 126, '#243b3d');
      pixelPoly(ctx, [[-27, -108], [0, -143], [27, -108]], '#2e4a49');
      rect(ctx, -9, -76, 18, 25, '#16282b');
      rect(ctx, -4, -72, 8, 12, '#e9c874');
      rect(ctx, -2, 10, 4, 48, '#1d3031');
      ctx.restore();

      ctx.save();
      ctx.translate(760, 353);
      rect(ctx, -91, -72, 160, 98, '#2b4242');
      pixelPoly(ctx, [[-103, -72], [-10, -130], [83, -72]], '#3a4c48');
      rect(ctx, -34, -36, 20, 24, '#17292d');
      rect(ctx, 25, -49, 30, 24, '#e5c16a');
      rect(ctx, 27, -47, 26, 20, '#36525b');
      rect(ctx, -77, -42, 24, 18, '#d7b064');
      rect(ctx, -75, -40, 20, 14, '#5d5143');
      for (let i = 0; i < 6; i += 1) {
        rect(ctx, -105 + i * 29, 22, 5, 31, '#54634e');
        rect(ctx, -105 + i * 29, 28, 30, 3, '#63735b');
      }
      ctx.restore();

      pixelEllipse(ctx, 540, 535, 560, 188, '#1b332c', 6);
      pixelEllipse(ctx, 530, 546, 510, 164, '#224233', 6);
      const garden = ctx.createLinearGradient(0, 390, 0, 600);
      garden.addColorStop(0, '#31543c');
      garden.addColorStop(1, '#1c382b');
      ctx.fillStyle = garden;
      ctx.fillRect(290, 428, 500, 172);

      for (let i = 0; i < 9; i += 1) {
        const y = 452 + i * 18;
        ctx.globalAlpha = 0.17;
        rect(ctx, 305, y, 466, 3, '#9ab46f');
        ctx.globalAlpha = 1;
        for (let j = 0; j < 8; j += 1) {
          const x = 320 + j * 57 + (i % 2) * 14;
          rect(ctx, x, y + 4, 3, 9, '#4f7e4f');
          rect(ctx, x - 3, y - 2, 8, 3, '#6eaa5d');
        }
      }

      for (let i = 0; i < 22; i += 1) {
        const x = 300 + hash2(i, 1, 19, 2) * 475;
        const y = 448 + hash2(i, 5, 19, 3) * 120;
        this.drawFlowers(ctx, x, y, i % 3 === 0 ? '#ffd8e6' : '#ffe7a1', '#e6a353', i + 4);
      }

      ctx.save();
      ctx.globalAlpha = 0.62;
      ctx.strokeStyle = '#8c6947';
      ctx.lineWidth = 28;
      ctx.lineCap = 'square';
      ctx.beginPath();
      ctx.moveTo(286, 552);
      ctx.lineTo(400, 515);
      ctx.lineTo(455, 454);
      ctx.lineTo(520, 448);
      ctx.stroke();
      ctx.globalAlpha = 0.28;
      ctx.strokeStyle = '#e1bd77';
      ctx.lineWidth = 3;
      ctx.stroke();
      ctx.restore();

      this.staticLayer = canvas;
    }

    drawFlowers(ctx, x, y, petal, center, seed) {
      for (let i = 0; i < 3; i += 1) {
        const fx = x + (hash2(i, seed, 71, 2) - 0.5) * 16;
        const fy = y + (hash2(seed, i, 83, 4) - 0.5) * 9;
        rect(ctx, fx, fy, 1, 4, '#3c7c4e');
        rect(ctx, fx - 2, fy - 2, 2, 2, petal);
        rect(ctx, fx + 1, fy - 2, 2, 2, petal);
        rect(ctx, fx - 1, fy - 3, 2, 2, petal);
        rect(ctx, fx, fy - 1, 1, 1, center);
      }
    }

    draw(dt) {
      this.time += dt;
      const ctx = this.ctx;
      const w = this.width;
      const h = this.height;
      ctx.clearRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = false;
      if (this.staticLayer) ctx.drawImage(this.staticLayer, 0, 0);

      ctx.save();
      for (let i = 0; i < this.stars.length; i += 7) {
        const star = this.stars[i];
        const alpha = 0.15 + (Math.sin(this.time * 1.7 + star.phase) + 1) * 0.28;
        ctx.globalAlpha = alpha;
        sparkle(ctx, star.x, star.y, star.size + 1, i % 14 === 0 ? '#ffe297' : '#dcecff', alpha);
      }
      ctx.restore();

      ctx.save();
      ctx.translate(210, 240);
      ctx.rotate(this.time * 0.3);
      for (let i = 0; i < 4; i += 1) {
        ctx.save();
        ctx.rotate(i * Math.PI / 2);
        rect(ctx, -2, -101, 5, 77, '#22383a');
        rect(ctx, -13, -108, 28, 12, '#2d4444');
        ctx.strokeStyle = '#49605b';
        ctx.lineWidth = 2;
        ctx.strokeRect(-10, -102, 22, 46);
        ctx.restore();
      }
      ctx.restore();
      rect(ctx, 202, 221, 17, 17, '#1b3031');
      rect(ctx, 207, 226, 7, 7, '#c6af6c');

      const aura = 0.25 + Math.sin(this.time * 1.7) * 0.06;
      ctx.save();
      ctx.globalAlpha = aura;
      pixelEllipse(ctx, 552, 420, 134, 92, 'rgba(255,226,126,.18)', 5);
      ctx.globalAlpha = 1;
      ctx.translate(552, 421);
      ctx.rotate(Math.sin(this.time * 1.2) * 0.01);
      const leafSway = Math.sin(this.time * 1.8) * 5;
      pixelLine(ctx, 0, -95, -31 + leafSway, -151, '#3f8047', 8);
      pixelLine(ctx, 0, -95, 1 + leafSway * 0.2, -172, '#4b974e', 8);
      pixelLine(ctx, 0, -95, 32 + leafSway, -147, '#346f42', 8);
      pixelEllipse(ctx, -34 + leafSway, -153, 19, 32, '#66ac55', 4);
      pixelEllipse(ctx, 1 + leafSway * 0.2, -177, 17, 34, '#83c861', 4);
      pixelEllipse(ctx, 35 + leafSway, -149, 17, 29, '#569b4e', 4);
      rect(ctx, -37 + leafSway, -166, 4, 28, '#a3dd76');
      rect(ctx, 1 + leafSway * 0.2, -191, 4, 30, '#afe77e');
      ctx.fillStyle = '#e98938';
      ctx.beginPath();
      ctx.moveTo(-55, -91);
      ctx.lineTo(54, -91);
      ctx.lineTo(48, -6);
      ctx.lineTo(28, 70);
      ctx.lineTo(0, 105);
      ctx.lineTo(-29, 69);
      ctx.lineTo(-49, -5);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffa84d';
      ctx.beginPath();
      ctx.moveTo(-45, -86);
      ctx.lineTo(-15, -88);
      ctx.lineTo(-14, 40);
      ctx.lineTo(-25, 66);
      ctx.lineTo(-42, -2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#bd5d31';
      for (let i = 0; i < 5; i += 1) {
        const yy = -65 + i * 35;
        ctx.fillRect(-44 + i * 2, yy, 88 - i * 4, 4);
      }
      ctx.fillStyle = '#9a482b';
      ctx.fillRect(-47, -74, 22, 4);
      ctx.fillRect(31, -51, 16, 4);
      ctx.fillRect(-34, -25, 66, 3);
      ctx.fillRect(24, 6, 17, 3);
      drawStarShape(ctx, 21, -20, 22, 9, 5, this.time * 0.1, 'rgba(255,245,167,.9)');
      rect(ctx, -24, -57, 16, 16, '#fff6d9');
      rect(ctx, 13, -57, 16, 16, '#fff6d9');
      rect(ctx, -20, -52, 8, 8, '#3a2a2a');
      rect(ctx, 17, -52, 8, 8, '#3a2a2a');
      rect(ctx, -18, -50, 3, 3, '#ffffff');
      rect(ctx, 19, -50, 3, 3, '#ffffff');
      rect(ctx, -34, -33, 13, 5, 'rgba(255,147,147,.6)');
      rect(ctx, 27, -33, 13, 5, 'rgba(255,147,147,.6)');
      rect(ctx, -10, -34, 24, 6, '#693d32');
      rect(ctx, -14, -37, 6, 3, '#693d32');
      rect(ctx, 13, -37, 6, 3, '#693d32');
      ctx.restore();

      ctx.save();
      ctx.translate(397, 474);
      ctx.scale(1.05, 1.05);
      Art.drawTowerSprite(ctx, 'pea', 0, 0, -2.1, 2, this.time, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(446, 491);
      ctx.scale(1.16, 1.16);
      Art.drawTowerSprite(ctx, 'cannon', 0, 0, -1.9, 1, this.time, 0, 0);
      ctx.restore();
      ctx.save();
      ctx.translate(640, 449);
      ctx.scale(0.8, 0.8);
      Art.drawTowerSprite(ctx, 'frost', 0, 0, 2.8, 3, this.time, 0, 0);
      ctx.restore();

      ctx.save();
      ctx.translate(469, 541);
      ctx.scale(1.25, 1.25);
      Art.drawEnemyBody(ctx, 'slime', 0, 0, this.time, 1, 2);
      ctx.restore();
      ctx.save();
      ctx.translate(458, 562);
      ctx.scale(0.7, 0.7);
      Art.drawEnemyBody(ctx, 'runner', 0, 0, this.time + 0.3, 1, 4);
      ctx.restore();

      ctx.save();
      for (const mote of this.fireflies) {
        const a = this.time * 0.7 + mote.phase;
        const x = mote.x + Math.sin(a) * mote.drift;
        const y = mote.y + Math.cos(a * 0.8) * mote.drift * 0.55;
        const alpha = 0.3 + (Math.sin(a * 2.3) + 1) * 0.3;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = '#ffe5a1';
        ctx.fillRect(x, y, 2, 2);
        ctx.globalAlpha = alpha * 0.14;
        pixelEllipse(ctx, x, y, 7, 5, '#ffdc7f', 2);
      }
      ctx.restore();

      const shooting = (this.time % 8) / 8;
      if (shooting < 0.22) {
        const sx = 330 + shooting * 700;
        const sy = 80 + shooting * 100;
        ctx.save();
        ctx.globalAlpha = (1 - shooting / 0.22) * 0.6;
        pixelLine(ctx, sx, sy, sx - 38, sy - 22, '#fff4c4', 2);
        sparkle(ctx, sx, sy, 3, '#fffbe6', 0.8);
        ctx.restore();
      }

      const bottomShade = ctx.createLinearGradient(0, h * 0.42, 0, h);
      bottomShade.addColorStop(0, 'rgba(7,14,23,0)');
      bottomShade.addColorStop(0.65, 'rgba(7,14,23,.25)');
      bottomShade.addColorStop(1, 'rgba(7,14,23,.76)');
      ctx.fillStyle = bottomShade;
      ctx.fillRect(0, 0, w, h);
    }
  }

  Sprout.TitleScene = TitleScene;
})();
