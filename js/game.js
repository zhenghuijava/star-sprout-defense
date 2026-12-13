(function () {
  'use strict';

  const Sprout = (window.Sprout = window.Sprout || {});
  const C = Sprout.CONFIG;
  const TAU = Math.PI * 2;

  function angleDiff(current, target) {
    let diff = (target - current + Math.PI) % TAU;
    if (diff < 0) diff += TAU;
    return diff - Math.PI;
  }

  function approachAngle(current, target, rate) {
    return current + angleDiff(current, target) * Math.max(0, Math.min(1, rate));
  }

  class Game {
    constructor() {
      this.onEvent = null;
      this.state = 'idle';
      this.level = null;
      this.speed = 1;
      this.uiId = 0;
      this.pointer = { x: C.VIEW_W / 2, y: C.VIEW_H / 2 };
    }

    bind(handler) {
      this.onEvent = handler;
    }

    emit(type, payload) {
      if (this.onEvent) this.onEvent(type, payload || {});
    }

    nextId() {
      this.uiId += 1;
      return this.uiId;
    }

    start(level) {
      this.level = level;
      this.routePoints = Sprout.routePoints(level);
      this.spawnPos = this.routePoints[0];
      this.basePos = this.routePoints[this.routePoints.length - 1];
      this.pathSegments = [];
      this.pathTotal = 0;
      for (let i = 0; i < this.routePoints.length - 1; i += 1) {
        const a = this.routePoints[i];
        const b = this.routePoints[i + 1];
        const length = Math.hypot(b.x - a.x, b.y - a.y);
        this.pathSegments.push({ a, b, length, start: this.pathTotal });
        this.pathTotal += length;
      }

      this.coins = level.startingCoins;
      this.totalCoinsEarned = 0;
      this.hp = C.BASE_HP;
      this.towers = [];
      this.towerBySpot = new Map();
      this.enemies = [];
      this.projectiles = [];
      this.effects = [];
      this.particles = [];
      this.floatingTexts = [];
      this.selectedTower = null;
      this.buildType = null;
      this.skillMode = false;
      this.skillCooldown = 0;
      this.skillFlash = 0;
      this.waveNumber = 0;
      this.waveState = 'idle';
      this.currentWave = null;
      this.waveTime = 0;
      this.spawnQueue = [];
      this.spawnCursor = 0;
      this.waveSpawnTotal = 0;
      this.pendingVictory = 0;
      this.gameTime = 0;
      this.baseFlash = 0;
      this.redFlash = 0;
      this.shake = 0;
      this.kills = 0;
      this.wavesCleared = 0;
      this.skillCasts = 0;
      this.state = 'running';
      this.speed = 1;
      this.endless = !!level.endless;
      this.totalWaves = this.endless ? Infinity : level.waves.length;
      this.pointer = {
        x: C.VIEW_W / 2,
        y: C.VIEW_H / 2
      };
      this.emit('start', { level, game: this });
    }

    getPathPose(distance) {
      const d = Math.max(0, Math.min(this.pathTotal, distance));
      for (const segment of this.pathSegments) {
        if (d <= segment.start + segment.length || segment === this.pathSegments[this.pathSegments.length - 1]) {
          const t = segment.length <= 0 ? 0 : Math.min(1, Math.max(0, (d - segment.start) / segment.length));
          const x = segment.a.x + (segment.b.x - segment.a.x) * t;
          const y = segment.a.y + (segment.b.y - segment.a.y) * t;
          const dx = segment.b.x - segment.a.x;
          const dy = segment.b.y - segment.a.y;
          return {
            x,
            y,
            vx: dx,
            vy: dy,
            angle: Math.atan2(dy, dx)
          };
        }
      }
      return {
        x: this.basePos.x,
        y: this.basePos.y,
        vx: 1,
        vy: 0,
        angle: 0
      };
    }

    update(realDt) {
      if (this.state !== 'running') return;
      let total = Math.min(realDt, 0.06) * this.speed;
      if (total <= 0) return;
      const steps = Math.max(1, Math.min(C.MAX_SUBSTEPS, Math.ceil(total / 0.025)));
      const dt = total / steps;
      for (let i = 0; i < steps; i += 1) {
        if (this.state !== 'running') break;
        this.step(dt);
      }
    }

    step(dt) {
      this.gameTime += dt;
      this.skillCooldown = Math.max(0, this.skillCooldown - dt);
      this.baseFlash = Math.max(0, this.baseFlash - dt * 2.2);
      this.redFlash = Math.max(0, this.redFlash - dt * 2);
      this.shake = Math.max(0, this.shake - dt * 34);
      this.skillFlash = Math.max(0, this.skillFlash - dt);

      if (this.pendingVictory > 0) {
        this.pendingVictory -= dt;
        if (this.pendingVictory <= 0) {
          this.finishVictory();
          return;
        }
      }

      this.updateSpawner(dt);
      this.updateEnemies(dt);
      this.updateTowers(dt);
      this.updateProjectiles(dt);
      this.enemies = this.enemies.filter((enemy) => !enemy.dead && !enemy.reached);

      if (this.waveState === 'active'
        && this.spawnCursor >= this.spawnQueue.length
        && this.enemies.length === 0
        && this.state === 'running') {
        this.completeWave();
      }

      this.updateParticles(dt);
      this.effects = this.effects.filter((effect) => effect.life > 0);
      this.floatingTexts = this.floatingTexts.filter((text) => text.life > 0);
    }

    updateSpawner(dt) {
      if (this.waveState !== 'active') return;
      this.waveTime += dt;
      while (this.spawnCursor < this.spawnQueue.length
        && this.waveTime >= this.spawnQueue[this.spawnCursor].time) {
        const entry = this.spawnQueue[this.spawnCursor];
        this.spawnEnemy(entry.type);
        this.spawnCursor += 1;
      }
    }

    spawnEnemy(type) {
      const config = Sprout.ENEMIES[type];
      if (!config) return;
      const hpExp = this.level.hpExp || 1 + (this.level.hpGrowth || 0.1);
      const hpScale = Math.pow(hpExp, this.waveNumber - 1);
      const speedGrowth = this.level.speedGrowth || 0.0045;
      const speedCap = this.level.speedCap || 0.2;
      const speedScale = 1 + Math.min(speedCap, (this.waveNumber - 1) * speedGrowth);
      const pose = this.getPathPose(0);
      const enemy = {
        id: this.nextId(),
        type,
        x: pose.x,
        y: pose.y,
        vx: pose.vx,
        vy: pose.vy,
        pathDist: 0,
        hp: Math.round(config.hp * hpScale),
        maxHp: Math.round(config.hp * hpScale),
        speed: config.speed * speedScale,
        reward: Math.round(config.reward * (this.endless ? 1 + this.waveNumber * 0.025 : 1)),
        damage: config.damage,
        armor: config.armor || 0,
        radius: config.radius,
        boss: !!config.boss,
        hover: !!config.hover,
        seed: Math.random() * 100,
        age: 0,
        hitFlash: 0,
        slowAmount: 0,
        slowTimer: 0,
        stunTimer: 0,
        effectTimer: 0.3,
        dead: false,
        reached: false
      };
      this.enemies.push(enemy);
      if (enemy.boss) {
        this.addEffect({
          type: 'portalBurst',
          x: this.spawnPos.x,
          y: this.spawnPos.y,
          radius: 52,
          life: 0.7,
          maxLife: 0.7
        });
        this.shake = Math.max(this.shake, 5);
        this.emit('bossSpawn', { enemy });
        this.emit('sfx', { name: 'wave' });
      }
    }

    updateEnemies(dt) {
      for (const enemy of this.enemies) {
        if (enemy.dead || enemy.reached) continue;
        enemy.age += dt;
        enemy.hitFlash = Math.max(0, enemy.hitFlash - dt * 5);
        if (enemy.slowTimer > 0) {
          enemy.slowTimer = Math.max(0, enemy.slowTimer - dt);
          if (enemy.slowTimer <= 0) enemy.slowAmount = 0;
        }
        if (enemy.stunTimer > 0) enemy.stunTimer = Math.max(0, enemy.stunTimer - dt);
        enemy.effectTimer -= dt;
        if (enemy.boss && enemy.effectTimer <= 0) {
          enemy.effectTimer = 0.32;
          this.addParticle({
            x: enemy.x + (Math.random() - 0.5) * 34,
            y: enemy.y + (Math.random() - 0.5) * 20,
            vx: (Math.random() - 0.5) * 9,
            vy: -12 - Math.random() * 12,
            size: 1 + Math.random() * 2,
            life: 0.5,
            maxLife: 0.5,
            color: Math.random() > 0.5 ? '#ba83f0' : '#7a5aab',
            gravity: -4,
            glow: true
          });
        }
        const speedFactor = enemy.stunTimer > 0 ? 0 : 1 - enemy.slowAmount;
        enemy.pathDist += enemy.speed * speedFactor * dt;
        const pose = this.getPathPose(enemy.pathDist);
        enemy.x = pose.x;
        enemy.y = pose.y;
        enemy.vx = pose.vx;
        enemy.vy = pose.vy;
        if (enemy.pathDist >= this.pathTotal) {
          enemy.reached = true;
          this.leakEnemy(enemy);
          if (this.state !== 'running') return;
        }
      }
    }

    leakEnemy(enemy) {
      if (enemy.dead || enemy.reached !== true) return;
      enemy.dead = true;
      this.hp = Math.max(0, this.hp - enemy.damage);
      this.baseFlash = 1;
      this.redFlash = Math.max(this.redFlash, 0.5);
      this.shake = Math.max(this.shake, enemy.boss ? 14 : 7);
      this.addFloatingText(
        this.basePos.x,
        this.basePos.y - 66,
        '-' + enemy.damage,
        '#ff8a7d',
        14,
        0.8
      );
      this.spawnBurst(this.basePos.x, this.basePos.y - 16, {
        colors: ['#ff8f66', '#ffd477', '#e85b58'],
        count: enemy.boss ? 18 : 7,
        speedMin: 25,
        speedMax: 85,
        lifeMin: 0.25,
        lifeMax: 0.55,
        gravity: 170,
        sizeMin: 1.5,
        sizeMax: 3.5
      });
      this.emit('baseHit', { enemy, hp: this.hp });
      this.emit('sfx', { name: 'baseHit' });
      if (this.hp <= 0) this.defeat();
    }

    updateTowers(dt) {
      for (const tower of this.towers) {
        tower.flash = Math.max(0, tower.flash - dt * 5);
        tower.recoil = Math.max(0, tower.recoil - dt * 8);
        tower.cooldown = Math.max(0, tower.cooldown - dt);
        tower.incomeTimer = Math.max(0, tower.incomeTimer - dt);

        if (tower.attack === 'income') {
          if (tower.incomeTimer <= 0) {
            tower.incomeTimer += tower.stats.interval;
            tower.flash = 1;
            this.gainCoins(tower.stats.income, tower.x, tower.y - 32, true);
            this.addEffect({
              type: 'coinPop',
              x: tower.x + 10,
              y: tower.y - 36,
              life: 0.7,
              maxLife: 0.7
            });
            this.emit('sfx', { name: 'coin' });
          }
          continue;
        }

        const target = this.pickTarget(tower);
        if (!target) continue;
        const dx = target.x - tower.x;
        const dy = target.y - tower.y - (target.hover ? 9 : 2);
        const desired = Math.atan2(dy, dx);
        tower.angle = approachAngle(tower.angle, desired, dt * 10);
        if (tower.cooldown <= 0) {
          this.fireTower(tower, target);
          tower.cooldown = tower.stats.cooldown;
          tower.recoil = 1;
          tower.flash = 1;
        }
      }
    }

    pickTarget(tower) {
      const range = tower.range;
      let best = null;
      for (const enemy of this.enemies) {
        if (enemy.dead || enemy.reached) continue;
        const dx = enemy.x - tower.x;
        const dy = (enemy.y - tower.y) / 0.74;
        if (dx * dx + dy * dy > range * range) continue;
        if (!best || enemy.pathDist > best.pathDist) best = enemy;
      }
      return best;
    }

    fireTower(tower, target) {
      const stats = tower.stats;
      if (tower.attack === 'chain') {
        this.fireChain(tower, target);
        return;
      }
      const shots = stats.shots || 1;
      for (let i = 0; i < shots; i += 1) {
        if (tower.attack === 'projectile') {
          this.spawnHomingProjectile(tower, target, {
            type: 'pea',
            speed: stats.projectileSpeed,
            damage: stats.damage,
            color: '#9fe880',
            offset: i === 0 ? 0 : 4
          });
        } else if (tower.attack === 'slowProjectile') {
          this.spawnHomingProjectile(tower, target, {
            type: 'frost',
            speed: stats.projectileSpeed,
            damage: stats.damage,
            slow: stats.slow,
            slowDuration: stats.slowDuration,
            freezeChance: stats.freezeChance || 0,
            freezeDuration: stats.freezeDuration || 0,
            offset: 0
          });
        } else if (tower.attack === 'areaProjectile') {
          this.spawnCannonProjectile(tower, target, stats);
        }
      }
      if (tower.attack === 'projectile') this.emit('sfx', { name: 'shoot' });
      else if (tower.attack === 'slowProjectile') this.emit('sfx', { name: 'freeze' });
      else if (tower.attack === 'areaProjectile') this.emit('sfx', { name: 'cannon' });
    }

    spawnHomingProjectile(tower, target, options) {
      const perpendicular = target.y - tower.y;
      const dirX = target.x - tower.x;
      const dirY = target.y - tower.y;
      const len = Math.max(1, Math.hypot(dirX, dirY));
      const nx = -dirY / len;
      const ny = dirX / len;
      const offset = options.offset || 0;
      const startX = tower.x + (dirX / len) * 17 + nx * offset;
      const startY = tower.y - 13 + (dirY / len) * 17 + ny * offset;
      this.projectiles.push({
        id: this.nextId(),
        type: options.type,
        x: startX,
        y: startY,
        vx: dirX / len,
        vy: dirY / len,
        speed: options.speed,
        damage: options.damage,
        targetId: target.id,
        targetX: target.x,
        targetY: target.y - (target.hover ? 9 : 2),
        slow: options.slow || 0,
        slowDuration: options.slowDuration || 0,
        freezeChance: options.freezeChance || 0,
        freezeDuration: options.freezeDuration || 0,
        life: 2.5,
        trailTimer: 0,
        perpendicular: perpendicular,
        remove: false
      });
    }

    spawnCannonProjectile(tower, target, stats) {
      const distance = Math.max(18, Math.hypot(target.x - tower.x, target.y - tower.y));
      const startX = tower.x + (target.x - tower.x) * 0.15;
      const startY = tower.y - 12 + (target.y - tower.y) * 0.15;
      this.projectiles.push({
        id: this.nextId(),
        type: 'cannon',
        x: startX,
        y: startY,
        startX,
        startY,
        groundY: target.y,
        targetId: target.id,
        targetX: target.x,
        targetY: target.y,
        progress: 0,
        travelTime: Math.max(0.28, distance / stats.projectileSpeed),
        z: 0,
        spin: 0,
        damage: stats.damage,
        splash: stats.splash,
        stun: stats.stun || 0,
        sourceX: tower.x,
        sourceY: tower.y,
        life: 3,
        trailTimer: 0,
        remove: false
      });
    }

    fireChain(tower, firstTarget) {
      const stats = tower.stats;
      const points = [{ x: tower.x, y: tower.y - 23 }];
      const used = new Set();
      let current = firstTarget;
      for (let i = 0; i < stats.chains && current; i += 1) {
        used.add(current.id);
        points.push({ x: current.x, y: current.y - (current.hover ? 9 : 4) });
        const damage = stats.damage * Math.max(0.62, 1 - i * 0.1);
        this.dealDamage(current, damage, tower);
        this.spawnBurst(current.x, current.y - 4, {
          colors: ['#fffbd0', '#b6faff', '#f1e678'],
          count: 3,
          speedMin: 15,
          speedMax: 55,
          lifeMin: 0.16,
          lifeMax: 0.32,
          gravity: 30,
          sizeMin: 1,
          sizeMax: 2.2,
          glow: true
        });
        let nearest = null;
        let nearestDistance = 92 * 92;
        for (const enemy of this.enemies) {
          if (enemy.dead || used.has(enemy.id)) continue;
          const dx = enemy.x - current.x;
          const dy = enemy.y - current.y;
          const d = dx * dx + dy * dy;
          if (d < nearestDistance) {
            nearest = enemy;
            nearestDistance = d;
          }
        }
        current = nearest;
      }
      this.addEffect({
        type: 'chain',
        chainPoints: points,
        seed: Math.random() * 10,
        life: 0.18,
        maxLife: 0.18
      });
      this.emit('sfx', { name: 'zap' });
    }

    updateProjectiles(dt) {
      for (const projectile of this.projectiles) {
        if (projectile.remove) continue;
        projectile.life -= dt;
        if (projectile.life <= 0) {
          projectile.remove = true;
          continue;
        }
        if (projectile.type === 'cannon') {
          this.updateCannonProjectile(projectile, dt);
        } else {
          this.updateHomingProjectile(projectile, dt);
        }
      }
      this.projectiles = this.projectiles.filter((projectile) => !projectile.remove);
    }

    updateHomingProjectile(projectile, dt) {
      const target = this.enemies.find((enemy) => enemy.id === projectile.targetId && !enemy.dead);
      if (target) {
        projectile.targetX = target.x;
        projectile.targetY = target.y - (target.hover ? 9 : 2);
      }
      const dx = projectile.targetX - projectile.x;
      const dy = projectile.targetY - projectile.y;
      const distance = Math.hypot(dx, dy);
      if (distance > 0.1) {
        projectile.vx = dx / distance;
        projectile.vy = dy / distance;
      }
      const step = projectile.speed * dt;
      if (target && distance <= Math.max(8, target.radius + step)) {
        projectile.x = target.x;
        projectile.y = target.y - (target.hover ? 9 : 2);
        projectile.remove = true;
        this.hitHomingProjectile(projectile, target);
        return;
      }
      if (distance <= step) {
        projectile.x = projectile.targetX;
        projectile.y = projectile.targetY;
        projectile.remove = true;
        this.spawnBurst(projectile.x, projectile.y, {
          colors: projectile.type === 'frost' ? ['#c7fbff', '#84e7f4'] : ['#c8f79f', '#7dce6b'],
          count: 3,
          speedMin: 8,
          speedMax: 30,
          lifeMin: 0.15,
          lifeMax: 0.3,
          gravity: 60,
          sizeMin: 1,
          sizeMax: 2
        });
        return;
      }
      projectile.x += projectile.vx * step;
      projectile.y += projectile.vy * step;
      projectile.trailTimer -= dt;
      if (projectile.trailTimer <= 0) {
        projectile.trailTimer = projectile.type === 'frost' ? 0.055 : 0.045;
        this.addParticle({
          x: projectile.x - projectile.vx * 5,
          y: projectile.y - projectile.vy * 5,
          vx: -projectile.vx * 8 + (Math.random() - 0.5) * 8,
          vy: -projectile.vy * 8 + (Math.random() - 0.5) * 8,
          size: 1,
          life: 0.18,
          maxLife: 0.18,
          color: projectile.type === 'frost' ? '#a9f6ff' : '#a9ef7f',
          gravity: 0,
          glow: projectile.type === 'frost'
        });
      }
    }

    hitHomingProjectile(projectile, target) {
      if (projectile.type === 'pea') {
        this.dealDamage(target, projectile.damage, null);
        this.spawnBurst(target.x, target.y - 3, {
          colors: ['#d5ffa3', '#8ade68', '#4b8e45'],
          count: 5,
          speedMin: 12,
          speedMax: 48,
          lifeMin: 0.18,
          lifeMax: 0.36,
          gravity: 110,
          sizeMin: 1,
          sizeMax: 2.4
        });
        this.emit('sfx', { name: 'hit' });
      } else if (projectile.type === 'frost') {
        this.dealDamage(target, projectile.damage, null);
        this.applySlow(target, projectile.slow, projectile.slowDuration);
        if (Math.random() < projectile.freezeChance) {
          target.stunTimer = Math.max(target.stunTimer, projectile.freezeDuration * (target.boss ? 0.35 : 1));
        }
        this.addEffect({
          type: 'frostBurst',
          x: target.x,
          y: target.y - 3,
          radius: 23,
          life: 0.35,
          maxLife: 0.35
        });
        this.spawnBurst(target.x, target.y - 3, {
          colors: ['#d5fdff', '#8cefff', '#5ab8d2'],
          count: 7,
          speedMin: 15,
          speedMax: 55,
          lifeMin: 0.22,
          lifeMax: 0.46,
          gravity: 80,
          sizeMin: 1,
          sizeMax: 2.6
        });
      }
    }

    updateCannonProjectile(projectile, dt) {
      const target = this.enemies.find((enemy) => enemy.id === projectile.targetId && !enemy.dead);
      if (target) {
        projectile.targetX = target.x;
        projectile.targetY = target.y;
      }
      projectile.progress = Math.min(1, projectile.progress + dt / projectile.travelTime);
      projectile.x = projectile.startX + (projectile.targetX - projectile.startX) * projectile.progress;
      projectile.groundY = projectile.startY + (projectile.targetY - projectile.startY) * projectile.progress;
      projectile.y = projectile.groundY;
      projectile.z = Math.sin(projectile.progress * Math.PI) * (31 + projectile.progress * 10);
      projectile.spin += dt * 9;
      projectile.trailTimer -= dt;
      if (projectile.trailTimer <= 0) {
        projectile.trailTimer = 0.055;
        this.addParticle({
          x: projectile.x + (Math.random() - 0.5) * 4,
          y: projectile.y - projectile.z,
          vx: (Math.random() - 0.5) * 7,
          vy: 3 + Math.random() * 7,
          size: 1.5 + Math.random() * 2,
          life: 0.28,
          maxLife: 0.28,
          color: Math.random() > 0.5 ? '#d9a76f' : '#8f7a67',
          gravity: -8,
          alpha: 0.6
        });
      }
      if (projectile.progress >= 1) {
        projectile.remove = true;
        this.explodeCannon(projectile);
      }
    }

    explodeCannon(projectile) {
      this.addEffect({
        type: 'explosion',
        x: projectile.x,
        y: projectile.y,
        radius: projectile.splash,
        life: 0.36,
        maxLife: 0.36
      });
      this.spawnBurst(projectile.x, projectile.y, {
        colors: ['#fff2ab', '#ffc45e', '#ed7545', '#8e4b35'],
        count: 15,
        speedMin: 30,
        speedMax: 130,
        lifeMin: 0.24,
        lifeMax: 0.62,
        gravity: 190,
        sizeMin: 1.5,
        sizeMax: 4,
        glow: true
      });
      this.shake = Math.max(this.shake, 4);
      for (const enemy of this.enemies) {
        if (enemy.dead) continue;
        const dx = enemy.x - projectile.x;
        const dy = enemy.y - projectile.y;
        if (dx * dx + dy * dy <= projectile.splash * projectile.splash) {
          this.dealDamage(enemy, projectile.damage, null);
          if (projectile.stun > 0) {
            enemy.stunTimer = Math.max(enemy.stunTimer, projectile.stun * (enemy.boss ? 0.35 : 1));
          }
        }
      }
      this.emit('sfx', { name: 'cannon' });
    }

    applySlow(enemy, amount, duration) {
      if (!enemy || amount <= 0) return;
      enemy.slowAmount = Math.max(enemy.slowAmount, amount);
      enemy.slowTimer = Math.max(enemy.slowTimer, duration);
    }

    dealDamage(enemy, amount, source, options) {
      if (!enemy || enemy.dead) return 0;
      const opts = options || {};
      const armor = opts.ignoreArmor ? 0 : enemy.armor || 0;
      const actual = Math.max(1, Math.round(amount - armor));
      enemy.hp -= actual;
      enemy.hitFlash = 0.16;
      if (enemy.hp <= 0) this.killEnemy(enemy, source);
      return actual;
    }

    killEnemy(enemy, source) {
      if (enemy.dead) return;
      enemy.dead = true;
      const config = Sprout.ENEMIES[enemy.type];
      this.kills += 1;
      this.gainCoins(enemy.reward, enemy.x, enemy.y - 18, true);
      const baseColors = enemy.boss
        ? ['#ffd979', '#e9a0ff', '#9f6bdb', '#fff4c3']
        : ['#f4edb0', config.color, '#6f4b52'];
      this.spawnBurst(enemy.x, enemy.y - 4, {
        colors: baseColors,
        count: enemy.boss ? 34 : 9,
        speedMin: 28,
        speedMax: enemy.boss ? 160 : 85,
        lifeMin: 0.24,
        lifeMax: 0.65,
        gravity: 150,
        sizeMin: 1.5,
        sizeMax: enemy.boss ? 4.5 : 3,
        glow: enemy.boss
      });
      if (enemy.boss) {
        this.addEffect({
          type: 'explosion',
          x: enemy.x,
          y: enemy.y,
          radius: 78,
          life: 0.55,
          maxLife: 0.55
        });
        this.shake = Math.max(this.shake, 14);
        this.emit('bossKilled', { enemy });
      }
      this.emit('sfx', { name: enemy.boss ? 'victory' : 'kill' });
    }

    gainCoins(amount, x, y, showText) {
      const value = Math.max(0, Math.round(amount));
      this.coins += value;
      this.totalCoinsEarned += value;
      if (showText && x != null) {
        this.addFloatingText(x, y == null ? 100 : y, '+' + value, '#ffe589', 11, 0.7);
      }
    }

    completeWave() {
      if (this.waveState !== 'active') return;
      const number = this.waveNumber;
      const bonus = (this.currentWave.bonus || 0)
        + (this.level.waveBonusGrowth || 0) * Math.max(0, number - 1);
      this.waveState = 'idle';
      this.wavesCleared += 1;
      this.gainCoins(bonus, this.basePos.x, this.basePos.y - 96, true);
      this.addEffect({
        type: 'coinPop',
        x: this.basePos.x,
        y: this.basePos.y - 102,
        life: 0.9,
        maxLife: 0.9
      });
      const last = !this.endless && number >= this.totalWaves;
      this.emit('waveCleared', {
        number,
        bonus,
        last,
        endless: this.endless,
        game: this
      });
      if (last) {
        this.pendingVictory = 1.05;
      }
    }

    finishVictory() {
      if (this.state !== 'running') return;
      this.state = 'victory';
      this.skillMode = false;
      this.buildType = null;
      const stars = this.hp >= C.THREE_STAR_HP ? 3 : this.hp >= C.TWO_STAR_HP ? 2 : 1;
      this.emit('victory', {
        stars,
        hp: this.hp,
        level: this.level,
        kills: this.kills,
        coinsEarned: this.totalCoinsEarned,
        skillCasts: this.skillCasts,
        game: this
      });
      this.emit('sfx', { name: 'victory' });
    }

    defeat() {
      if (this.state !== 'running') return;
      this.state = 'defeat';
      this.skillMode = false;
      this.buildType = null;
      this.selectedTower = null;
      this.emit('defeat', {
        hp: 0,
        wave: this.waveNumber,
        wavesCleared: this.wavesCleared,
        endless: this.endless,
        kills: this.kills,
        coinsEarned: this.totalCoinsEarned,
        game: this
      });
      this.emit('sfx', { name: 'defeat' });
    }

    updateParticles(dt) {
      for (const particle of this.particles) {
        particle.life -= dt;
        particle.x += particle.vx * dt;
        particle.y += particle.vy * dt;
        particle.vy += (particle.gravity || 0) * dt;
        particle.vx *= 0.985;
      }
      this.particles = this.particles.filter((particle) => particle.life > 0);
      for (const text of this.floatingTexts) {
        text.life -= dt;
        text.y += (text.vy || -22) * dt;
      }
      for (const effect of this.effects) {
        effect.life -= dt;
      }
    }

    addParticle(options) {
      if (this.particles.length > 420) this.particles.splice(0, this.particles.length - 400);
      this.particles.push({
        x: options.x,
        y: options.y,
        vx: options.vx || 0,
        vy: options.vy || 0,
        size: options.size || 2,
        life: options.life || 0.4,
        maxLife: options.maxLife || options.life || 0.4,
        color: options.color || '#ffe477',
        gravity: options.gravity || 0,
        shape: options.shape || 'square',
        glow: !!options.glow,
        alpha: options.alpha == null ? 1 : options.alpha
      });
    }

    spawnBurst(x, y, options) {
      const count = options.count || 8;
      const spread = options.spread == null ? TAU : options.spread;
      const angle = options.angle == null ? 0 : options.angle;
      for (let i = 0; i < count; i += 1) {
        const a = angle + (spread === TAU ? Math.random() * TAU : (Math.random() - 0.5) * spread);
        const speed = (options.speedMin || 20) + Math.random() * ((options.speedMax || 80) - (options.speedMin || 20));
        const life = (options.lifeMin || 0.2) + Math.random() * ((options.lifeMax || 0.5) - (options.lifeMin || 0.2));
        const colors = options.colors || ['#ffe477'];
        this.addParticle({
          x: x + (Math.random() - 0.5) * 4,
          y: y + (Math.random() - 0.5) * 4,
          vx: Math.cos(a) * speed,
          vy: Math.sin(a) * speed,
          size: (options.sizeMin || 1) + Math.random() * ((options.sizeMax || 3) - (options.sizeMin || 1)),
          life,
          maxLife: life,
          color: colors[Math.floor(Math.random() * colors.length)],
          gravity: options.gravity || 0,
          shape: Math.random() > 0.72 ? 'circle' : 'square',
          glow: !!options.glow
        });
      }
    }

    addEffect(effect) {
      this.effects.push(effect);
    }

    addFloatingText(x, y, text, color, size, life) {
      this.floatingTexts.push({
        x,
        y,
        text: String(text),
        color,
        size,
        life: life || 0.7,
        maxLife: life || 0.7,
        vy: -24
      });
    }

    startWave() {
      if (this.state !== 'running' || this.waveState === 'active' || this.pendingVictory > 0) return;
      if (!this.endless && this.waveNumber >= this.totalWaves) return;
      const nextNumber = this.waveNumber + 1;
      const wave = this.endless ? Sprout.getEndlessWave(nextNumber) : this.level.waves[nextNumber - 1];
      if (!wave) return;
      this.waveNumber = nextNumber;
      this.currentWave = wave;
      this.waveState = 'active';
      this.waveTime = 0;
      this.spawnQueue = [];
      this.spawnCursor = 0;
      for (const group of wave.groups) {
        const count = group.count || 0;
        const gap = group.gap || 0.7;
        const delay = group.delay || 0;
        for (let i = 0; i < count; i += 1) {
          this.spawnQueue.push({ time: delay + i * gap, type: group.type });
        }
      }
      this.spawnQueue.sort((a, b) => a.time - b.time);
      this.waveSpawnTotal = this.spawnQueue.length;
      this.selectedTower = null;
      this.buildType = null;
      this.skillMode = false;
      this.emit('waveStarted', {
        number: this.waveNumber,
        wave,
        total: this.waveSpawnTotal,
        boss: !!wave.boss,
        game: this
      });
      this.emit('sfx', { name: 'wave' });
    }

    getUpcomingWave() {
      if (!this.level) return null;
      if (this.waveState === 'active') {
        return {
          number: this.waveNumber,
          wave: this.currentWave,
          active: true
        };
      }
      const nextNumber = this.waveNumber + 1;
      if (!this.endless && nextNumber > this.totalWaves) return null;
      return {
        number: nextNumber,
        wave: this.endless ? Sprout.getEndlessWave(nextNumber) : this.level.waves[nextNumber - 1],
        active: false
      };
    }

    getWaveCounts(wave) {
      const counts = {};
      if (!wave) return counts;
      for (const group of wave.groups) {
        counts[group.type] = (counts[group.type] || 0) + group.count;
      }
      return counts;
    }

    getRemainingEnemies() {
      const queued = Math.max(0, this.spawnQueue.length - this.spawnCursor);
      return this.enemies.filter((enemy) => !enemy.dead).length + queued;
    }

    canStartWave() {
      return this.state === 'running'
        && this.waveState !== 'active'
        && this.pendingVictory <= 0
        && (this.endless || this.waveNumber < this.totalWaves);
    }

    getResultStars() {
      return this.hp >= C.THREE_STAR_HP ? 3 : this.hp >= C.TWO_STAR_HP ? 2 : 1;
    }

    selectBuildType(type) {
      if (this.state !== 'running') return;
      if (!Sprout.TOWERS[type]) return;
      if (this.buildType === type) {
        this.buildType = null;
      } else {
        this.buildType = type;
        this.selectedTower = null;
        this.skillMode = false;
      }
      this.emit('selectionChanged', { game: this });
      this.emit('sfx', { name: 'click' });
    }

    clearSelection() {
      this.selectedTower = null;
      this.buildType = null;
      this.skillMode = false;
      this.emit('selectionChanged', { game: this });
    }

    selectTower(tower) {
      this.selectedTower = tower;
      this.buildType = null;
      this.skillMode = false;
      this.emit('selectionChanged', { game: this });
      this.emit('sfx', { name: 'click' });
    }

    towerAtCell(c, r) {
      return this.towerBySpot.get(c + ',' + r) || null;
    }

    isBuildSpot(c, r) {
      return this.level.spots.some(([sc, sr]) => sc === c && sr === r);
    }

    handlePointerMove(x, y) {
      this.pointer.x = Math.max(0, Math.min(C.VIEW_W, x));
      this.pointer.y = Math.max(0, Math.min(C.VIEW_H, y));
    }

    handlePointerDown(x, y) {
      if (this.state !== 'running') return;
      this.handlePointerMove(x, y);
      if (this.skillMode) {
        this.castSkill(x, y);
        return;
      }
      const c = Math.floor(x / C.TILE);
      const r = Math.floor(y / C.TILE);
      if (c < 0 || c >= C.GRID_COLS || r < 0 || r >= C.GRID_ROWS) {
        this.clearSelection();
        return;
      }
      const tower = this.towerAtCell(c, r);
      if (tower) {
        this.selectTower(tower);
        return;
      }
      if (this.buildType) {
        if (!this.isBuildSpot(c, r)) {
          this.emit('toast', { text: '炮塔只能建在发光的石台上', tone: 'warn' });
          this.emit('sfx', { name: 'error' });
          return;
        }
        this.buildTower(this.buildType, c, r);
        return;
      }
      this.clearSelection();
    }

    buildTower(type, c, r) {
      const config = Sprout.TOWERS[type];
      if (!config) return;
      if (this.towerBySpot.has(c + ',' + r)) return;
      if (this.coins < config.cost) {
        this.emit('toast', { text: '星币不够，再守一波吧', tone: 'warn' });
        this.emit('sfx', { name: 'error' });
        return;
      }
      this.coins -= config.cost;
      const stats = config.stats[0];
      const tower = {
        id: this.nextId(),
        type,
        c,
        r,
        x: (c + 0.5) * C.TILE,
        y: (r + 0.5) * C.TILE,
        level: 1,
        range: stats.range,
        attack: config.attack,
        stats,
        cooldown: 0.15,
        incomeTimer: stats.interval ? stats.interval * 0.5 : 0,
        angle: -Math.PI / 2,
        recoil: 0,
        flash: 0.7,
        invested: config.cost
      };
      this.towers.push(tower);
      this.towerBySpot.set(c + ',' + r, tower);
      this.buildType = null;
      this.selectedTower = null;
      this.spawnBurst(tower.x, tower.y + 2, {
        colors: ['#dddbc0', '#a8cc83', '#f4e0a0'],
        count: 12,
        speedMin: 16,
        speedMax: 62,
        lifeMin: 0.22,
        lifeMax: 0.48,
        gravity: 140,
        sizeMin: 1,
        sizeMax: 3
      });
      this.emit('build', { tower, game: this });
      this.emit('selectionChanged', { game: this });
      this.emit('sfx', { name: 'build' });
    }

    upgradeSelected() {
      const tower = this.selectedTower;
      if (!tower || this.state !== 'running') return;
      if (tower.level >= 3) {
        this.emit('toast', { text: '这株炮塔已经长到满级啦', tone: 'info' });
        return;
      }
      const config = Sprout.TOWERS[tower.type];
      const cost = config.upgradeCosts[tower.level - 1];
      if (this.coins < cost) {
        this.emit('toast', { text: '还差一些星币才能升级', tone: 'warn' });
        this.emit('sfx', { name: 'error' });
        return;
      }
      this.coins -= cost;
      tower.invested += cost;
      tower.level += 1;
      tower.stats = config.stats[tower.level - 1];
      tower.range = tower.stats.range;
      if (tower.attack === 'income') tower.incomeTimer = Math.min(tower.incomeTimer, tower.stats.interval * 0.5);
      tower.flash = 1;
      this.spawnBurst(tower.x, tower.y - 8, {
        colors: ['#fff4a5', '#ffd65e', '#a4f296'],
        count: 16,
        speedMin: 18,
        speedMax: 72,
        lifeMin: 0.3,
        lifeMax: 0.65,
        gravity: 70,
        sizeMin: 1.2,
        sizeMax: 3.2,
        glow: true
      });
      this.emit('upgrade', { tower, game: this });
      this.emit('selectionChanged', { game: this });
      this.emit('sfx', { name: 'upgrade' });
    }

    sellSelected() {
      const tower = this.selectedTower;
      if (!tower || this.state !== 'running') return;
      const returnValue = Math.floor(tower.invested * C.SELL_RATE);
      this.coins += returnValue;
      this.totalCoinsEarned += returnValue;
      this.towers = this.towers.filter((item) => item !== tower);
      this.towerBySpot.delete(tower.c + ',' + tower.r);
      this.selectedTower = null;
      this.spawnBurst(tower.x, tower.y, {
        colors: ['#f2d58d', '#c09b64', '#8b7a58'],
        count: 9,
        speedMin: 15,
        speedMax: 55,
        lifeMin: 0.2,
        lifeMax: 0.42,
        gravity: 140,
        sizeMin: 1,
        sizeMax: 2.8
      });
      this.addFloatingText(tower.x, tower.y - 24, '+' + returnValue, '#ffe589', 12, 0.8);
      this.emit('sell', { tower, returnValue, game: this });
      this.emit('selectionChanged', { game: this });
      this.emit('sfx', { name: 'sell' });
    }

    armSkill() {
      if (this.state !== 'running') return;
      if (this.skillCooldown > 0) {
        this.emit('toast', {
          text: '星落还需 ' + Math.ceil(this.skillCooldown) + ' 秒',
          tone: 'warn'
        });
        this.emit('sfx', { name: 'error' });
        return;
      }
      if (this.skillMode) {
        this.skillMode = false;
      } else {
        this.skillMode = true;
        this.buildType = null;
        this.selectedTower = null;
        this.emit('toast', { text: '点击战场，唤下一束星光', tone: 'info' });
      }
      this.emit('selectionChanged', { game: this });
      this.emit('sfx', { name: 'click' });
    }

    cancelSkill() {
      if (this.skillMode) {
        this.skillMode = false;
        this.emit('selectionChanged', { game: this });
      }
    }

    castSkill(x, y) {
      if (!this.skillMode || this.skillCooldown > 0) return;
      this.skillMode = false;
      this.skillCooldown = C.SKILL_COOLDOWN;
      this.skillCasts += 1;
      this.addEffect({
        type: 'skill',
        x,
        y,
        radius: C.SKILL_RADIUS,
        life: 0.8,
        maxLife: 0.8
      });
      this.spawnBurst(x, y, {
        colors: ['#fff8c7', '#ffe27d', '#d9d6ff'],
        count: 36,
        speedMin: 30,
        speedMax: 170,
        lifeMin: 0.3,
        lifeMax: 0.9,
        gravity: 70,
        sizeMin: 1.5,
        sizeMax: 4,
        glow: true
      });
      this.shake = Math.max(this.shake, 10);
      for (const enemy of this.enemies) {
        if (enemy.dead) continue;
        const dx = enemy.x - x;
        const dy = enemy.y - y;
        if (dx * dx + dy * dy <= C.SKILL_RADIUS * C.SKILL_RADIUS) {
          this.dealDamage(enemy, C.SKILL_DAMAGE + enemy.maxHp * 0.12, null, { ignoreArmor: true });
          enemy.stunTimer = Math.max(enemy.stunTimer, enemy.boss ? 0.7 : 1.2);
          this.addFloatingText(enemy.x, enemy.y - enemy.radius - 8, '星落', '#fff4a2', 11, 0.65);
        }
      }
      this.emit('skill', { x, y, game: this });
      this.emit('selectionChanged', { game: this });
      this.emit('sfx', { name: 'skill' });
    }

    toggleSpeed() {
      this.speed = this.speed === 1 ? 2 : 1;
      this.emit('speedChanged', { speed: this.speed });
    }

    getSelectedConfig() {
      if (!this.selectedTower) return null;
      return Sprout.TOWERS[this.selectedTower.type];
    }

    getUpgradeCost() {
      const tower = this.selectedTower;
      if (!tower) return 0;
      const config = Sprout.TOWERS[tower.type];
      return tower.level >= 3 ? 0 : config.upgradeCosts[tower.level - 1];
    }

    getSellValue() {
      return this.selectedTower ? Math.floor(this.selectedTower.invested * C.SELL_RATE) : 0;
    }
  }

  Sprout.Game = Game;
})();
