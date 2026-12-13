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
  const drawShadow = Art.drawShadow;
  const drawStarShape = Art.drawStarShape;
  const lerp = Art.lerp;
  const clamp = Art.clamp;
  const rgba = Art.rgba;

  Art.drawProjectile = function (ctx, projectile, time) {
    if (projectile.type === 'pea') {
      const angle = Math.atan2(projectile.vy, projectile.vx);
      ctx.save();
      ctx.translate(projectile.x, projectile.y);
      ctx.rotate(angle);
      ctx.globalAlpha = 0.24;
      pixelEllipse(ctx, -8, 0, 7, 3, '#a6ff78', 2);
      ctx.globalAlpha = 1;
      rect(ctx, -3, -3, 7, 6, '#2f693a');
      rect(ctx, -1, -2, 5, 4, '#a3eb72');
      rect(ctx, 1, -1, 2, 2, '#e0ffb0');
      ctx.restore();
    } else if (projectile.type === 'cannon') {
      drawShadow(ctx, projectile.x, projectile.groundY, 6, 2.5, 0.22);
      ctx.save();
      ctx.translate(projectile.x, projectile.y - projectile.z);
      ctx.rotate(projectile.spin || time * 5);
      rect(ctx, -5, -6, 10, 12, '#572e26');
      rect(ctx, -4, -5, 8, 10, projectile.trailColor || '#ed8e4b');
      rect(ctx, -6, -4, 3, 6, '#9a5335');
      rect(ctx, -2, -8, 5, 3, '#ffd26e');
      rect(ctx, 2, -8, 2, 2, '#fff0a0');
      rect(ctx, -1, -1, 2, 6, '#9d5835');
      ctx.restore();
      if (Math.sin(time * 27) > 0.45) {
        sparkle(ctx, projectile.x + 5, projectile.y - projectile.z - 9, 2, '#ffe487', 0.85);
      }
    } else if (projectile.type === 'frost') {
      ctx.save();
      ctx.translate(projectile.x, projectile.y);
      ctx.rotate(time * 7);
      ctx.globalAlpha = 0.22;
      pixelEllipse(ctx, 0, 0, 9, 6, '#b6f8ff', 2);
      ctx.globalAlpha = 1;
      pixelPoly(ctx, [[0, -6], [5, 0], [0, 6], [-5, 0]], '#4fbed9');
      pixelPoly(ctx, [[0, -4], [3, 0], [0, 4], [-2, 0]], '#d8fdff');
      ctx.restore();
    }
  };

  function drawChainEffect(ctx, effect) {
    const progress = 1 - effect.life / effect.maxLife;
    const alpha = 1 - progress;
    ctx.save();
    ctx.globalAlpha = alpha;
    for (let chain = 0; chain < effect.chainPoints.length - 1; chain += 1) {
      const a = effect.chainPoints[chain];
      const b = effect.chainPoints[chain + 1];
      const jitter = effect.seed + chain * 3;
      for (let pass = 0; pass < 2; pass += 1) {
        ctx.strokeStyle = pass === 0 ? '#fff7a3' : '#7ff7ff';
        ctx.lineWidth = pass === 0 ? 2.4 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        const steps = 5;
        for (let i = 1; i < steps; i += 1) {
          const t = i / steps;
          const nx = lerp(a.x, b.x, t) + Math.sin(jitter + i * 2.8) * 6 * (pass === 0 ? 1 : 0.45);
          const ny = lerp(a.y, b.y, t) + Math.cos(jitter + i * 1.9) * 5 * (pass === 0 ? 1 : 0.45);
          ctx.lineTo(nx, ny);
        }
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }
      ctx.globalAlpha = alpha * 0.55;
      sparkle(ctx, b.x, b.y - 3, 3, '#fff9c7', alpha * 0.8);
      ctx.globalAlpha = alpha;
    }
    ctx.restore();
  }

  Art.drawEffects = function (ctx, game) {
    for (const effect of game.effects) {
      const t = 1 - effect.life / effect.maxLife;
      if (effect.type === 'explosion') {
        const radius = lerp(effect.radius * 0.2, effect.radius, Math.min(1, t * 1.5));
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = t < 0.4 ? '#ffe7a5' : '#ff9d4f';
        ctx.lineWidth = Math.max(1, 4 - t * 3);
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, radius, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = (1 - t) * 0.18;
        pixelEllipse(ctx, effect.x, effect.y, radius * 0.9, radius * 0.65, '#ffb75e', 3);
        ctx.restore();
      } else if (effect.type === 'frostBurst') {
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.85;
        ctx.strokeStyle = '#9df5ff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, lerp(4, effect.radius || 24, t), 0, TAU);
        ctx.stroke();
        for (let i = 0; i < 6; i += 1) {
          const a = i * TAU / 6 + t;
          const rr = lerp(5, 28, t);
          rect(ctx, effect.x + Math.cos(a) * rr, effect.y + Math.sin(a) * rr, 2, 2, '#d9ffff');
        }
        ctx.restore();
      } else if (effect.type === 'chain') {
        drawChainEffect(ctx, effect);
      } else if (effect.type === 'skill') {
        ctx.save();
        ctx.globalAlpha = (1 - t) * 0.9;
        ctx.strokeStyle = '#fff2a1';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, lerp(10, effect.radius, t), 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = (1 - t) * 0.36;
        const beam = ctx.createLinearGradient(effect.x, 0, effect.x, effect.y);
        beam.addColorStop(0, 'rgba(255,255,220,.1)');
        beam.addColorStop(0.7, 'rgba(255,232,137,.65)');
        beam.addColorStop(1, 'rgba(255,255,255,.9)');
        ctx.fillStyle = beam;
        ctx.fillRect(effect.x - 12 + Math.sin(t * 8) * 4, 0, 24, effect.y);
        for (let i = 0; i < 12; i += 1) {
          const a = i * TAU / 12 + t * 2;
          const rr = lerp(6, 58, t) + (i % 3) * 6;
          drawStarShape(ctx, effect.x + Math.cos(a) * rr, effect.y + Math.sin(a) * rr * 0.55, 3, 1.2, 4, a, '#fff8ce');
        }
        ctx.restore();
      } else if (effect.type === 'coinPop') {
        ctx.save();
        ctx.globalAlpha = 1 - t;
        rect(ctx, effect.x - 4, effect.y - 4 - t * 20, 8, 8, '#6b4a1b');
        rect(ctx, effect.x - 3, effect.y - 3 - t * 20, 6, 6, '#ffd75d');
        rect(ctx, effect.x - 1, effect.y - 1 - t * 20, 2, 2, '#fff3b0');
        ctx.restore();
      } else if (effect.type === 'portalBurst') {
        ctx.save();
        ctx.globalAlpha = 1 - t;
        ctx.strokeStyle = '#ce9bff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(effect.x, effect.y, lerp(5, 38, t), 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
  };

  Art.drawParticles = function (ctx, particles) {
    for (const p of particles) {
      const alpha = clamp(p.life / p.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = alpha * (p.alpha == null ? 1 : p.alpha);
      if (p.glow) {
        ctx.globalCompositeOperation = 'lighter';
        rect(ctx, p.x - p.size, p.y - p.size, p.size * 3, p.size * 3, rgba(p.color, 0.12));
        ctx.globalCompositeOperation = 'source-over';
      }
      if (p.shape === 'circle') {
        pixelEllipse(ctx, p.x, p.y, p.size, p.size * 0.7, p.color, 2);
      } else if (p.shape === 'streak') {
        pixelLine(ctx, p.x, p.y, p.x - p.vx * 0.035, p.y - p.vy * 0.035, p.color, Math.max(1, p.size));
      } else {
        ctx.fillStyle = p.color;
        ctx.fillRect(Math.round(p.x), Math.round(p.y), Math.max(1, Math.round(p.size)), Math.max(1, Math.round(p.size)));
      }
      ctx.restore();
    }
  };

  Art.drawFloatingTexts = function (ctx, texts) {
    for (const text of texts) {
      const alpha = clamp(text.life / text.maxLife, 0, 1);
      ctx.save();
      ctx.globalAlpha = Math.min(1, alpha * 1.8);
      ctx.font = 'bold 11px "Courier New", monospace';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.lineWidth = 3;
      ctx.strokeStyle = 'rgba(8,18,16,.85)';
      ctx.strokeText(text.text, text.x, text.y);
      ctx.fillStyle = text.color || '#fff1a8';
      ctx.fillText(text.text, text.x, text.y);
      ctx.restore();
    }
  };

  Art.drawRange = function (ctx, x, y, range, time, color) {
    ctx.save();
    ctx.globalAlpha = 0.09;
    pixelEllipse(ctx, x, y, range, range * 0.72, color || '#ffe477', 4);
    ctx.globalAlpha = 0.5;
    ctx.strokeStyle = color || '#ffe477';
    ctx.lineWidth = 1.5;
    ctx.setLineDash([7, 7]);
    ctx.lineDashOffset = -time * 12;
    ctx.beginPath();
    ctx.ellipse(x, y, range, range * 0.72, 0, 0, TAU);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
  };
})();
