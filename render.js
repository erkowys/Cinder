import { TILE_SIZE, MAP_SIZE, ITEMS } from './data.js';

const lightCanvas = document.createElement('canvas');
const lightCtx = lightCanvas.getContext('2d');

export function renderGame(ctx, canvas, state) {
  const { world, player, camera, timeOfDay, now } = state;

  ctx.fillStyle = '#1b4f72';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-Math.floor(camera.x), -Math.floor(camera.y));

  // 1. Tuiles visibles uniquement
  const startX = Math.max(0, Math.floor(camera.x / TILE_SIZE) - 1);
  const endX = Math.min(MAP_SIZE - 1, Math.ceil((camera.x + canvas.width) / TILE_SIZE) + 1);
  const startY = Math.max(0, Math.floor(camera.y / TILE_SIZE) - 1);
  const endY = Math.min(MAP_SIZE - 1, Math.ceil((camera.y + canvas.height) / TILE_SIZE) + 1);

  for (let y = startY; y <= endY; y++) {
    for (let x = startX; x <= endX; x++) {
      const t = world.tiles[y][x];
      const px = x * TILE_SIZE;
      const py = y * TILE_SIZE;

      if (t === 0) {
        const wave = Math.sin(now * 0.003 + x + y) * 6;
        ctx.fillStyle = `rgb(${32 + wave}, ${105 + wave}, 155)`;
      } else if (t === 1) {
        ctx.fillStyle = '#d9c48c';
      } else if (t === 2) {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#5d9b49' : '#579444';
      } else {
        ctx.fillStyle = (x + y) % 2 === 0 ? '#4d873d' : '#488038';
      }
      ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
    }
  }

  // 2. Objets du monde
  for (const obj of world.objects) {
    if (
      obj.x < camera.x - 60 || obj.x > camera.x + canvas.width + 60 ||
      obj.y < camera.y - 60 || obj.y > camera.y + canvas.height + 60
    ) continue;

    drawObject(ctx, obj, now);
  }

  // 3. Monstres
  for (const mob of world.mobs) {
    drawMob(ctx, mob);
  }

  // 4. Joueur
  drawPlayer(ctx, player);

  // 5. Particules
  for (const p of world.particles) {
    ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
    ctx.fillStyle = p.color;
    ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
  }
  ctx.globalAlpha = 1;

  // 6. Textes flottants
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  for (const ft of world.floatingTexts) {
    ctx.globalAlpha = Math.max(0, ft.life / ft.maxLife);
    ctx.fillStyle = '#000';
    ctx.fillText(ft.text, ft.x + 1, ft.y + 1);
    ctx.fillStyle = ft.color;
    ctx.fillText(ft.text, ft.x, ft.y);
  }
  ctx.globalAlpha = 1;

  ctx.restore();

  // 7. Obscurite de nuit + halos de lumiere
  const darkness = computeDarkness(timeOfDay);
  if (darkness > 0.02) {
    if (lightCanvas.width !== canvas.width || lightCanvas.height !== canvas.height) {
      lightCanvas.width = canvas.width;
      lightCanvas.height = canvas.height;
    }

    lightCtx.globalCompositeOperation = 'source-over';
    lightCtx.clearRect(0, 0, lightCanvas.width, lightCanvas.height);
    lightCtx.fillStyle = `rgba(8, 12, 24, ${darkness})`;
    lightCtx.fillRect(0, 0, lightCanvas.width, lightCanvas.height);

    lightCtx.globalCompositeOperation = 'destination-out';

    // Halo autour du joueur
    punchLight(lightCtx, player.x - camera.x, player.y - camera.y, 145);

    // Halos autour des feux de camp
    for (const obj of world.objects) {
      if (obj.type === 'campfire') {
        const flicker = Math.sin(now * 0.015 + obj.id) * 12;
        punchLight(lightCtx, obj.x - camera.x, obj.y - camera.y, 230 + flicker);
      }
    }

    ctx.drawImage(lightCanvas, 0, 0);
  }
}

function drawObject(ctx, obj, now) {
  ctx.save();
  ctx.translate(obj.x, obj.y);

  if (obj.type === 'tree') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(4, 12, 22, 12, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6b4423';
    ctx.fillRect(-6, -4, 12, 18);

    ctx.fillStyle = '#2d6a32';
    ctx.beginPath();
    ctx.arc(0, -10, 22, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#3b8541';
    ctx.beginPath();
    ctx.arc(-5, -14, 14, 0, Math.PI * 2);
    ctx.fill();
  } else if (obj.type === 'rock') {
    ctx.fillStyle = 'rgba(0,0,0,0.22)';
    ctx.beginPath();
    ctx.ellipse(3, 10, 19, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#6c757d';
    ctx.beginPath();
    ctx.moveTo(-18, 6);
    ctx.lineTo(-12, -14);
    ctx.lineTo(8, -16);
    ctx.lineTo(18, 2);
    ctx.lineTo(8, 14);
    ctx.lineTo(-12, 14);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#95a0a8';
    ctx.beginPath();
    ctx.moveTo(-10, -10);
    ctx.lineTo(6, -12);
    ctx.lineTo(10, -2);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fill();
  } else if (obj.type === 'bush') {
    ctx.fillStyle = '#2b7034';
    ctx.beginPath();
    ctx.arc(0, 0, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d63031';
    ctx.beginPath();
    ctx.arc(-5, -3, 3, 0, Math.PI * 2);
    ctx.arc(5, -5, 3, 0, Math.PI * 2);
    ctx.arc(2, 5, 3, 0, Math.PI * 2);
    ctx.fill();
  } else if (obj.type === 'wood_wall') {
    ctx.fillStyle = '#5c3a1a';
    ctx.fillRect(-24, -24, 48, 48);
    ctx.fillStyle = '#7d5027';
    ctx.fillRect(-21, -21, 42, 18);
    ctx.fillRect(-21, 1, 42, 18);
    ctx.strokeStyle = '#3b240f';
    ctx.lineWidth = 2;
    ctx.strokeRect(-24, -24, 48, 48);
  } else if (obj.type === 'campfire') {
    ctx.fillStyle = '#5f686e';
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 13, Math.sin(a) * 13, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    const s = 9 + Math.sin(now * 0.02 + obj.id) * 2.5;
    ctx.fillStyle = '#e67e22';
    ctx.beginPath();
    ctx.arc(0, 0, s, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f1c40f';
    ctx.beginPath();
    ctx.arc(0, 0, s * 0.55, 0, Math.PI * 2);
    ctx.fill();
  }

  // Barre de degats si entame
  if (obj.hp < obj.maxHp) {
    ctx.fillStyle = '#111';
    ctx.fillRect(-16, -28, 32, 5);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-15, -27, 30 * (obj.hp / obj.maxHp), 3);
  }

  ctx.restore();
}

function drawPlayer(ctx, player) {
  ctx.save();
  ctx.translate(player.x, player.y);

  // Ombre
  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 15, 8, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.rotate(player.angle);

  // Animation de frappe
  const swing = player.swingTimer > 0 ? Math.sin(player.swingTimer * 22) * 10 : 0;

  // Main gauche
  ctx.fillStyle = '#f1c29b';
  ctx.beginPath();
  ctx.arc(10, -11, 5, 0, Math.PI * 2);
  ctx.fill();

  // Main droite + objet tenu
  ctx.beginPath();
  ctx.arc(12 + swing, 11, 5, 0, Math.PI * 2);
  ctx.fill();

  const held = player.heldItemId ? ITEMS[player.heldItemId] : null;
  if (held) {
    ctx.fillStyle = held.color;
    ctx.fillRect(14 + swing, 7, held.type === 'tool' ? 16 : 9, held.type === 'tool' ? 6 : 9);
  }

  // Corps
  ctx.fillStyle = player.hurtTimer > 0 ? '#e74c3c' : '#2e86de';
  ctx.beginPath();
  ctx.arc(0, 0, 15, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1b4f72';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tete
  ctx.fillStyle = '#f1c29b';
  ctx.beginPath();
  ctx.arc(2, 0, 9, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawMob(ctx, mob) {
  ctx.save();
  ctx.translate(mob.x, mob.y);

  ctx.fillStyle = 'rgba(0,0,0,0.28)';
  ctx.beginPath();
  ctx.ellipse(0, 11, 14, 7, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = mob.hurtTimer > 0 ? '#ffffff' : '#3d6b35';
  ctx.beginPath();
  ctx.arc(0, 0, mob.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#1e381a';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Yeux rouges
  ctx.fillStyle = '#e74c3c';
  ctx.fillRect(-6, -4, 4, 4);
  ctx.fillRect(2, -4, 4, 4);

  if (mob.hp < mob.maxHp) {
    ctx.fillStyle = '#111';
    ctx.fillRect(-15, -24, 30, 5);
    ctx.fillStyle = '#e74c3c';
    ctx.fillRect(-14, -23, 28 * (mob.hp / mob.maxHp), 3);
  }

  ctx.restore();
}

function computeDarkness(t) {
  // t entre 0 et 1 : 0.0-0.55 jour, 0.55-0.90 nuit, 0.90-1.0 aube
  if (t < 0.45) return 0;
  if (t < 0.58) return ((t - 0.45) / 0.13) * 0.82;
  if (t < 0.88) return 0.82;
  return (1 - (t - 0.88) / 0.12) * 0.82;
}

function punchLight(ctx, x, y, radius) {
  const grad = ctx.createRadialGradient(x, y, radius * 0.2, x, y, radius);
  grad.addColorStop(0, 'rgba(0,0,0,1)');
  grad.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}
