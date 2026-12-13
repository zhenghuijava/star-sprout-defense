(function () {
  'use strict';

  const Sprout = window.Sprout;
  const Art = Sprout.Art;
  const C = Sprout.CONFIG;
  const TILE = C.TILE;
  const VIEW_W = C.VIEW_W;
  const VIEW_H = C.VIEW_H;
  const TAU = Art.TAU;
  const rect = Art.rect;
  const pixelEllipse = Art.pixelEllipse;
  const rgba = Art.rgba;
  const clamp = Art.clamp;
  const hash2 = Art.hash2;
  const neighbor = Art.neighbor;

  class Renderer {
    constructor(canvas) {
      this.canvas = canvas;
      this.ctx = canvas.getContext('2d');
      this.ctx.imageSmoothingEnabled = false;
      this.time = 0;
      this.level = null;
      this.bg = null;
      this.sets = null;
      this.ambient = [];
      this.reducedMotion = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    }

    prepare(level) {
      this.level = level;
      this.sets = Art.makeSets(level);
      this.bg = document.createElement('canvas');
      this.bg.width = VIEW_W;
      this.bg.height = VIEW_H;
      const bgCtx = this.bg.getContext('2d');
      bgCtx.imageSmoothingEnabled = false;
      Art.drawTerrain(bgCtx, level, this.sets);

      this.ambient = [];
      const seed = level.id.length * 31 + level.id.charCodeAt(1);
      const count = level.theme === 'grove' ? 26 : 19;
      for (let i = 0; i < count; i += 1) {
        this.ambient.push({
          x: hash2(i, 2, seed, 5) * VIEW_W,
          y: 20 + hash2(i, 6, seed, 7) * (VIEW_H - 40),
          phase: hash2(i, 8, seed, 9) * TAU,
          speed: 0.35 + hash2(i, 3, seed, 11) * 0.7,
          drift: 3 + hash2(i, 4, seed, 12) * 7,
          size: i % 5 === 0 ? 2 : 1
        });
      }
    }

    draw(game, realDt) {
      const ctx = this.ctx;
      const dt = realDt || 0;
      this.time += dt;
      ctx.clearRect(0, 0, VIEW_W, VIEW_H);
      ctx.imageSmoothingEnabled = false;

      let shake = game ? game.shake : 0;
      if (this.reducedMotion) shake *= 0.2;
      const shakeX = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      const shakeY = shake > 0 ? (Math.random() - 0.5) * shake : 0;
      ctx.save();
      ctx.translate(Math.round(shakeX), Math.round(shakeY));

      if (this.bg) ctx.drawImage(this.bg, 0, 0);
      else rect(ctx, 0, 0, VIEW_W, VIEW_H, '#1b3d30');

      const level = this.level;
      const palette = Sprout.PALETTES[level ? level.theme : 'meadow'] || Sprout.PALETTES.meadow;
      this.drawWaterMotion(ctx, palette);
      this.drawCloudShadow(ctx);

      if (game && this.sets) {
        const buildActive = !!game.buildType;
        const affordable = buildActive && game.coins >= Sprout.TOWERS[game.buildType].cost;
        for (const [c, r] of level.spots) {
          const key = c + ',' + r;
          const occupied = game.towerBySpot.has(key);
          const seed = hash2(c, r, level.id.length, 6);
          Art.drawSpot(
            ctx,
            (c + 0.5) * TILE,
            (r + 0.5) * TILE + 3,
            this.time,
            buildActive && !occupied,
            occupied,
            affordable,
            seed
          );
        }

        const spawn = game.spawnPos;
        Art.drawPortal(ctx, spawn.x, spawn.y, this.time, level.theme === 'grove' ? '#e39cff' : '#b185f0');

        if (game.selectedTower && game.selectedTower.range > 0) {
          Art.drawRange(ctx, game.selectedTower.x, game.selectedTower.y, game.selectedTower.range, this.time, '#ffe477');
        }

        Art.drawBase(ctx, game.basePos.x, game.basePos.y, this.time, game.hp / C.BASE_HP, game.baseFlash, false);

        const sortedTowers = game.towers.slice().sort((a, b) => a.y - b.y);
        for (const tower of sortedTowers) {
          const angle = tower.type === 'tesla' || tower.type === 'sun' ? 0 : tower.angle;
          Art.drawTowerSprite(
            ctx,
            tower.type,
            tower.x,
            tower.y + 2,
            angle,
            tower.level,
            this.time,
            tower.recoil || 0,
            tower.flash || 0
          );
        }

        const sortedEnemies = game.enemies.slice().sort((a, b) => a.y - b.y);
        for (const enemy of sortedEnemies) {
          const facing = enemy.vx < 0 ? -1 : 1;
          Art.drawEnemyBody(ctx, enemy.type, enemy.x, enemy.y, this.time, facing, enemy.seed);
          Art.drawEnemyStatus(ctx, enemy);
          if (enemy.hp < enemy.maxHp || enemy.type === 'brute' || enemy.type === 'boss') {
            Art.drawHealthBar(
              ctx,
              enemy.x,
              enemy.y - enemy.radius - (enemy.type === 'moth' ? 19 : 14),
              enemy.type === 'boss' ? 54 : enemy.type === 'brute' ? 35 : 24,
              enemy.hp / enemy.maxHp,
              enemy.armor
            );
          }
          if (enemy.hitFlash > 0) {
            ctx.save();
            ctx.globalAlpha = Math.min(0.65, enemy.hitFlash * 2.4);
            pixelEllipse(ctx, enemy.x, enemy.y - 2, enemy.radius, enemy.radius * 0.8, '#ffffff', 3);
            ctx.restore();
          }
        }

        const sortedProjectiles = game.projectiles.slice().sort((a, b) => a.y - b.y);
        for (const projectile of sortedProjectiles) Art.drawProjectile(ctx, projectile, this.time);

        Art.drawEffects(ctx, game);
        Art.drawParticles(ctx, game.particles);
        Art.drawFloatingTexts(ctx, game.floatingTexts);

        if (game.skillMode) {
          const x = game.pointer.x;
          const y = game.pointer.y;
          ctx.save();
          ctx.globalAlpha = 0.2 + Math.sin(this.time * 5) * 0.06;
          pixelEllipse(ctx, x, y, C.SKILL_RADIUS, C.SKILL_RADIUS * 0.72, '#ffe477', 4);
          ctx.globalAlpha = 0.8;
          ctx.strokeStyle = '#fff0a4';
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 8]);
          ctx.beginPath();
          ctx.ellipse(x, y, C.SKILL_RADIUS, C.SKILL_RADIUS * 0.72, 0, 0, TAU);
          ctx.stroke();
          ctx.setLineDash([]);
          Art.drawStarShape(ctx, x, y - 4, 13, 5, 4, this.time * 2, '#fff8c8');
          ctx.restore();
        }
      }

      this.drawAmbient(ctx, palette);

      if (game && game.redFlash > 0) {
        ctx.save();
        ctx.globalAlpha = Math.min(0.22, game.redFlash * 0.25);
        ctx.fillStyle = '#ff5c54';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
        ctx.restore();
      }

      const vignette = ctx.createRadialGradient(VIEW_W / 2, VIEW_H / 2, VIEW_H * 0.2, VIEW_W / 2, VIEW_H / 2, VIEW_W * 0.72);
      vignette.addColorStop(0, 'rgba(4,14,12,0)');
      vignette.addColorStop(0.72, 'rgba(4,14,12,.04)');
      vignette.addColorStop(1, 'rgba(4,14,12,.42)');
      ctx.fillStyle = vignette;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.restore();
    }

    drawWaterMotion(ctx, palette) {
      if (!this.sets || !this.sets.waterSet.size) return;
      ctx.save();
      for (const [c, r] of this.level.water) {
        const x = c * TILE;
        const y = r * TILE;
        const phase = (c * 0.6 + r * 1.1) * 2;
        for (let i = 0; i < 2; i += 1) {
          const offset = (this.time * 7 + phase * 9 + i * 22) % 40;
          ctx.globalAlpha = 0.16 + Math.sin(this.time * 1.5 + i + phase) * 0.08;
          rect(ctx, x + 5 + offset, y + 12 + i * 24, 13, 2, palette.waterLight);
          rect(ctx, x + 27 - offset * 0.4, y + 31 - i * 15, 8, 2, palette.waterLight);
        }
      }
      ctx.restore();
    }

    drawCloudShadow(ctx) {
      if (this.reducedMotion) return;
      ctx.save();
      ctx.globalAlpha = 0.032;
      const cloudX = ((this.time * 7) % (VIEW_W + 260)) - 130;
      pixelEllipse(ctx, cloudX, 120, 90, 34, '#0e1c20', 4);
      pixelEllipse(ctx, cloudX + 45, 138, 70, 24, '#0e1c20', 4);
      ctx.restore();
    }

    drawAmbient(ctx, palette) {
      if (!this.ambient.length) return;
      ctx.save();
      for (let i = 0; i < this.ambient.length; i += 1) {
        const mote = this.ambient[i];
        const t = this.time * mote.speed + mote.phase;
        const x = mote.x + Math.sin(t) * mote.drift;
        const y = mote.y + Math.cos(t * 0.7) * mote.drift * 0.6;
        const pulse = 0.25 + (Math.sin(t * 2.2) + 1) * 0.28;
        ctx.globalAlpha = pulse * 0.7;
        ctx.fillStyle = i % 4 === 0 ? '#ffcf80' : palette.glow;
        ctx.fillRect(Math.round(x), Math.round(y), mote.size + 1, mote.size + 1);
        if (i % 6 === 0) {
          ctx.globalAlpha = pulse * 0.14;
          pixelEllipse(ctx, x, y, 6, 4, palette.glow, 2);
        }
      }
      ctx.restore();
    }
  }

  Renderer.paintLevelThumbnail = function (canvas, level) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    const tileW = w / C.GRID_COLS;
    const tileH = h / C.GRID_ROWS;
    const palette = Sprout.PALETTES[level.theme] || Sprout.PALETTES.meadow;
    const sets = Art.makeSets(level);
    ctx.clearRect(0, 0, w, h);
    ctx.imageSmoothingEnabled = false;
    const seed = level.id.charCodeAt(0) + level.id.length;
    for (let r = 0; r < C.GRID_ROWS; r += 1) {
      for (let c = 0; c < C.GRID_COLS; c += 1) {
        const key = c + ',' + r;
        const hVal = hash2(c, r, seed, 3);
        let color = hVal < 0.34 ? palette.grassA : hVal < 0.68 ? palette.grassB : palette.grassC;
        if (sets.waterSet.has(key)) color = palette.water;
        if (sets.pathSet.has(key)) color = palette.pathA;
        ctx.fillStyle = color;
        ctx.fillRect(Math.floor(c * tileW), Math.floor(r * tileH), Math.ceil(tileW), Math.ceil(tileH));
      }
    }
    ctx.globalAlpha = 0.38;
    ctx.fillStyle = palette.pathDark;
    for (const [c, r] of sets.pathCells) {
      if (!neighbor(sets.pathSet, c - 1, r)) ctx.fillRect(c * tileW, r * tileH, 1.5, tileH);
      if (!neighbor(sets.pathSet, c + 1, r)) ctx.fillRect((c + 1) * tileW - 1.5, r * tileH, 1.5, tileH);
      if (!neighbor(sets.pathSet, c, r - 1)) ctx.fillRect(c * tileW, r * tileH, tileW, 1.5);
      if (!neighbor(sets.pathSet, c, r + 1)) ctx.fillRect(c * tileW, (r + 1) * tileH - 1.5, tileW, 1.5);
    }
    ctx.globalAlpha = 1;
    for (const [c, r] of level.spots) {
      if (sets.pathSet.has(c + ',' + r)) continue;
      ctx.fillStyle = 'rgba(213,232,174,.28)';
      ctx.fillRect(c * tileW + tileW * 0.28, r * tileH + tileH * 0.28, tileW * 0.44, tileH * 0.44);
    }
    const spawn = level.route[0];
    ctx.fillStyle = '#2a173a';
    ctx.beginPath();
    ctx.arc((spawn[0] + 0.5) * tileW, (spawn[1] + 0.5) * tileH, Math.min(tileW, tileH) * 0.34, 0, TAU);
    ctx.fill();
    const end = level.route[level.route.length - 1];
    const bx = (end[0] + 0.5) * tileW;
    const by = (end[1] + 0.5) * tileH;
    ctx.fillStyle = '#f49643';
    ctx.beginPath();
    ctx.moveTo(bx - tileW * 0.2, by - tileH * 0.36);
    ctx.lineTo(bx + tileW * 0.2, by - tileH * 0.36);
    ctx.lineTo(bx + tileW * 0.1, by + tileH * 0.3);
    ctx.lineTo(bx, by + tileH * 0.45);
    ctx.lineTo(bx - tileW * 0.1, by + tileH * 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#6fc35a';
    ctx.fillRect(bx - 1, by - tileH * 0.62, 2, tileH * 0.3);
    ctx.fillRect(bx - tileW * 0.18, by - tileH * 0.55, tileW * 0.16, 2);
    ctx.fillRect(bx + tileW * 0.03, by - tileH * 0.58, tileW * 0.18, 2);
    const iconSpots = level.spots.slice(0, 3);
    iconSpots.forEach(([c, r], index) => {
      ctx.save();
      ctx.translate((c + 0.5) * tileW, (r + 0.5) * tileH);
      const scale = Math.min(tileW / 72, tileH / 72);
      ctx.scale(scale, scale);
      Art.drawTowerSprite(ctx, ['pea', 'cannon', 'sun'][index], 0, 3, -Math.PI / 2, 1, 1, 0, 0);
      ctx.restore();
    });
    const shadeGradient = ctx.createLinearGradient(0, 0, 0, h);
    shadeGradient.addColorStop(0, 'rgba(9,20,18,.03)');
    shadeGradient.addColorStop(0.65, 'rgba(9,20,18,.03)');
    shadeGradient.addColorStop(1, 'rgba(9,20,18,.38)');
    ctx.fillStyle = shadeGradient;
    ctx.fillRect(0, 0, w, h);
  };

  Sprout.Renderer = Renderer;
})();
