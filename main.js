import { TILE_SIZE, MAP_SIZE, ITEMS, RECIPES } from './data.js';
import { createWorld, makeObject, isBlocked, isNearWater, spawnMob } from './world.js';
import { drawItemSprite, drawHudIcon, drawLogoEmblem } from './sprites.js';
import { renderGame } from './render.js';

const canvas = document.getElementById('gameCanvas');
const ctx = canvas.getContext('2d');

const mainMenu = document.getElementById('main-menu');
const logoCanvas = document.getElementById('logo-canvas');
const gameUI = document.getElementById('game-ui');
const settingsModal = document.getElementById('settings-modal');
const changelogModal = document.getElementById('changelog-modal');

const hpBar = document.getElementById('hp-bar');
const hungerBar = document.getElementById('hunger-bar');
const thirstBar = document.getElementById('thirst-bar');
const dayInfo = document.getElementById('day-info');
const contextPrompt = document.getElementById('context-prompt');
const hotbarEl = document.getElementById('hotbar');
const craftPanel = document.getElementById('craft-panel');
const craftList = document.getElementById('craft-list');
const gameoverScreen = document.getElementById('gameover-screen');
const gameoverStats = document.getElementById('gameover-stats');

let mode = 'menu'; // 'menu' | 'playing'
let world, player, camera, dayCount, timeOfDay, isDead, spawnTimer;
let screenShake = 0;
let emberTimer = 0;

const keys = {};
const mouse = { x: 0, y: 0, down: false };

function resize() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}
window.addEventListener('resize', resize);
resize();

// Dessiner les icones du HUD (zero emoji)
document.querySelectorAll('.stat-icon').forEach(el => {
  drawHudIcon(el, el.dataset.icon);
});

function initWorldAndPlayer() {
  world = createWorld();
  const startPos = (MAP_SIZE / 2) * TILE_SIZE;
  player = {
    x: startPos,
    y: startPos,
    speed: 175,
    radius: 14,
    angle: 0,
    hp: 100,
    maxHp: 100,
    hunger: 100,
    maxHunger: 100,
    thirst: 100,
    maxThirst: 100,
    swingTimer: 0,
    attackCooldown: 0,
    hurtTimer: 0,
    inventory: { berry: 2 },
    hotbar: ['berry', null, null, null, null, null],
    selectedSlot: 0,
    get heldItemId() {
      return this.hotbar[this.selectedSlot];
    }
  };

  camera = { x: player.x - canvas.width / 2, y: player.y - canvas.height / 2 };
  dayCount = 1;
  timeOfDay = 0.08;
  spawnTimer = 0;
  screenShake = 0;
  isDead = false;

  gameoverScreen.classList.add('hidden');
  craftPanel.classList.add('hidden');
  updateHotbarUI();
  updateCraftUI();
}

function startGame() {
  initWorldAndPlayer();
  mode = 'playing';
  mainMenu.classList.add('hidden');
  settingsModal.classList.add('hidden');
  changelogModal.classList.add('hidden');
  gameUI.classList.remove('hidden');
}

function returnToMenu() {
  mode = 'menu';
  gameUI.classList.add('hidden');
  gameoverScreen.classList.add('hidden');
  craftPanel.classList.add('hidden');
  mainMenu.classList.remove('hidden');
}

function addItem(id, amount) {
  player.inventory[id] = (player.inventory[id] || 0) + amount;
  if (!player.hotbar.includes(id)) {
    const emptyIdx = player.hotbar.indexOf(null);
    if (emptyIdx !== -1) player.hotbar[emptyIdx] = id;
  }
  updateHotbarUI();
  updateCraftUI();
}

function consumeItem(id, amount) {
  player.inventory[id] = (player.inventory[id] || 0) - amount;
  if (player.inventory[id] <= 0) {
    delete player.inventory[id];
    const idx = player.hotbar.indexOf(id);
    if (idx !== -1) player.hotbar[idx] = null;
  }
  updateHotbarUI();
  updateCraftUI();
}

function addFloatingText(x, y, text, color = '#fff') {
  world.floatingTexts.push({ x, y, text, color, life: 0.95, maxLife: 0.95 });
}

function addParticles(x, y, color, count = 6, upward = false) {
  for (let i = 0; i < count; i++) {
    const a = upward ? (-Math.PI / 2 + (Math.random() - 0.5) * 0.9) : Math.random() * Math.PI * 2;
    const sp = upward ? (20 + Math.random() * 35) : (40 + Math.random() * 85);
    world.particles.push({
      x, y,
      vx: Math.cos(a) * sp,
      vy: Math.sin(a) * sp,
      size: 3 + Math.random() * 4,
      color,
      life: 0.35 + Math.random() * 0.3,
      maxLife: 0.65
    });
  }
}

function performAttack() {
  if (isDead || player.attackCooldown > 0) return;
  player.attackCooldown = 0.28;
  player.swingTimer = 0.18;

  const held = player.heldItemId ? ITEMS[player.heldItemId] : null;
  const slashColor = (held && held.slashColor) ? held.slashColor : 'rgba(255, 255, 255, 0.55)';
  world.slashes.push({
    x: player.x,
    y: player.y,
    angle: player.angle,
    color: slashColor,
    life: 0.15,
    maxLife: 0.15
  });

  const hitX = player.x + Math.cos(player.angle) * 35;
  const hitY = player.y + Math.sin(player.angle) * 35;

  // 1. Monstres
  for (let i = world.mobs.length - 1; i >= 0; i--) {
    const mob = world.mobs[i];
    if (Math.hypot(mob.x - hitX, mob.y - hitY) < mob.radius + 25) {
      const dmg = held && held.toolType === 'sword' ? held.power : 12;
      mob.hp -= dmg;
      mob.hurtTimer = 0.16;
      screenShake = Math.max(screenShake, 0.45);

      const kbAngle = Math.atan2(mob.y - player.y, mob.x - player.x);
      const nx = mob.x + Math.cos(kbAngle) * 24;
      const ny = mob.y + Math.sin(kbAngle) * 24;
      if (!isBlocked(world, nx, ny, mob.radius)) {
        mob.x = nx;
        mob.y = ny;
      }
      addParticles(mob.x, mob.y, '#e74c3c', 8);
      addFloatingText(mob.x, mob.y - 20, `-${dmg}`, '#ff7675');
      if (mob.hp <= 0) {
        world.mobs.splice(i, 1);
        screenShake = Math.max(screenShake, 0.7);
        addItem('berry', 1);
        addFloatingText(mob.x, mob.y - 30, '+1 Baies', '#55efc4');
      }
      return;
    }
  }

  // 2. Objets recoltables
  for (let i = world.objects.length - 1; i >= 0; i--) {
    const obj = world.objects[i];
    if (Math.hypot(obj.x - hitX, obj.y - hitY) < obj.radius + 22) {
      let dmg = 10;
      if (held && held.type === 'tool') {
        if (held.toolType === 'axe' && (obj.type === 'tree' || obj.type === 'wood_wall')) dmg = held.power;
        else if (held.toolType === 'pick' && obj.type === 'rock') dmg = held.power;
        else dmg = 14;
      }
      obj.hp -= dmg;
      obj.shakeTimer = 0.18;
      screenShake = Math.max(screenShake, 0.28);

      const pColor = obj.type === 'tree' || obj.type === 'wood_wall' ? '#8b5a2b' : obj.type === 'rock' ? '#95a5a6' : '#2ecc71';
      addParticles(obj.x, obj.y, pColor, 7);

      if (obj.hp <= 0) {
        screenShake = Math.max(screenShake, 0.55);
        addItem(obj.drop, obj.dropAmount);
        addFloatingText(obj.x, obj.y - 16, `+${obj.dropAmount} ${ITEMS[obj.drop].name}`, '#ffeaa7');
        world.objects.splice(i, 1);
      }
      return;
    }
  }
}

function getBuildPreview() {
  const itemId = player.heldItemId;
  if (!itemId || !player.inventory[itemId]) return null;
  const item = ITEMS[itemId];
  if (item.type !== 'placeable') return null;

  const worldMouseX = mouse.x + camera.x;
  const worldMouseY = mouse.y + camera.y;
  const gx = Math.floor(worldMouseX / TILE_SIZE);
  const gy = Math.floor(worldMouseY / TILE_SIZE);
  const cx = gx * TILE_SIZE + TILE_SIZE / 2;
  const cy = gy * TILE_SIZE + TILE_SIZE / 2;

  const inRange = Math.hypot(worldMouseX - player.x, worldMouseY - player.y) <= 135;
  const notOnPlayer = Math.hypot(cx - player.x, cy - player.y) >= 30;
  const notWater = world.tiles[gy]?.[gx] !== 0 && world.tiles[gy]?.[gx] !== undefined;
  const tileFree = !world.objects.some(o => o.gx === gx && o.gy === gy);

  return {
    gx,
    gy,
    cx,
    cy,
    itemId,
    placeType: item.placeType,
    color: item.color,
    valid: inRange && notOnPlayer && notWater && tileFree
  };
}

function useSelectedItem() {
  if (isDead || mode !== 'playing') return;

  const itemId = player.heldItemId;
  const item = itemId && player.inventory[itemId] ? ITEMS[itemId] : null;
  const nearWater = isNearWater(world, player.x, player.y);

  // 1. Remplir une gourde vide pres de l'eau
  if (item && item.type === 'canteen_empty') {
    if (nearWater) {
      consumeItem('canteen_empty', 1);
      addItem('canteen_full', 1);
      addParticles(player.x, player.y, '#4ba8f5', 10);
      addFloatingText(player.x, player.y - 24, 'Gourde remplie', '#74c0fc');
    } else {
      addFloatingText(player.x, player.y - 24, 'Approchez de l eau', '#74c0fc');
    }
    return;
  }

  // 2. Boire dans une gourde pleine
  if (item && item.type === 'drink') {
    if (player.thirst >= player.maxThirst) return;
    player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
    consumeItem('canteen_full', 1);
    addItem('canteen_empty', 1);
    addParticles(player.x, player.y, '#4ba8f5', 8);
    addFloatingText(player.x, player.y - 24, `+${item.thirst} Soif`, '#74c0fc');
    return;
  }

  // 3. Manger de la nourriture
  if (item && item.type === 'food') {
    if (player.hunger >= player.maxHunger && player.hp >= player.maxHp) return;
    player.hunger = Math.min(player.maxHunger, player.hunger + item.hunger);
    if (item.thirst) player.thirst = Math.min(player.maxThirst, player.thirst + item.thirst);
    player.hp = Math.min(player.maxHp, player.hp + item.heal);
    consumeItem(itemId, 1);
    addFloatingText(player.x, player.y - 22, `+${item.hunger} Faim`, '#fab1a0');
    return;
  }

  // 4. Poser une construction
  if (item && item.type === 'placeable') {
    const preview = getBuildPreview();
    if (preview && preview.valid) {
      const newObj = makeObject(preview.placeType, preview.gx, preview.gy);
      if (newObj) {
        world.objects.push(newObj);
        consumeItem(itemId, 1);
        addParticles(preview.cx, preview.cy, preview.color, 9);
        screenShake = Math.max(screenShake, 0.22);
      }
    } else {
      addFloatingText(player.x, player.y - 24, 'Placement impossible', '#ff7675');
    }
    return;
  }

  // 5. Boire directement a mains nues pres de l'eau
  if (nearWater && player.thirst < player.maxThirst) {
    player.thirst = Math.min(player.maxThirst, player.thirst + 32);
    addParticles(player.x, player.y, '#4ba8f5', 10);
    addFloatingText(player.x, player.y - 24, '+32 Soif', '#74c0fc');
  }
}

function updateHotbarUI() {
  hotbarEl.innerHTML = '';
  for (let i = 0; i < 6; i++) {
    const slot = document.createElement('div');
    slot.className = 'slot' + (i === player.selectedSlot ? ' active' : '');
    slot.onclick = () => {
      player.selectedSlot = i;
      updateHotbarUI();
    };

    const keyLabel = document.createElement('span');
    keyLabel.className = 'slot-key';
    keyLabel.textContent = i + 1;
    slot.appendChild(keyLabel);

    const id = player.hotbar[i];
    if (id && player.inventory[id]) {
      const item = ITEMS[id];
      const iconCanvas = document.createElement('canvas');
      iconCanvas.width = 30;
      iconCanvas.height = 30;
      iconCanvas.className = 'slot-sprite';
      drawItemSprite(iconCanvas.getContext('2d'), id, 30);
      slot.appendChild(iconCanvas);

      const name = document.createElement('div');
      name.className = 'slot-name';
      name.textContent = item.name;
      slot.appendChild(name);

      if (item.type !== 'tool') {
        const count = document.createElement('span');
        count.className = 'slot-count';
        count.textContent = player.inventory[id];
        slot.appendChild(count);
      }
    }
    hotbarEl.appendChild(slot);
  }
}

function updateCraftUI() {
  craftList.innerHTML = '';
  for (const r of RECIPES) {
    const outItem = ITEMS[r.output];
    const canCraft = Object.entries(r.cost).every(([k, v]) => (player.inventory[k] || 0) >= v);
    const costText = Object.entries(r.cost)
      .map(([k, v]) => `${v} ${ITEMS[k].name}`)
      .join(', ');

    const row = document.createElement('div');
    row.className = 'recipe-row';

    const iconCanvas = document.createElement('canvas');
    iconCanvas.width = 36;
    iconCanvas.height = 36;
    iconCanvas.className = 'recipe-icon';
    drawItemSprite(iconCanvas.getContext('2d'), r.output, 36);
    row.appendChild(iconCanvas);

    const info = document.createElement('div');
    info.className = 'recipe-info';
    info.innerHTML = `<strong>${outItem.name}</strong><span>${r.desc} &bull; ${costText}</span>`;
    row.appendChild(info);

    const btn = document.createElement('button');
    btn.className = 'craft-btn';
    btn.textContent = 'Fabriquer';
    btn.disabled = !canCraft;
    btn.onclick = () => {
      for (const [k, v] of Object.entries(r.cost)) consumeItem(k, v);
      addItem(r.output, r.amount);
      addFloatingText(player.x, player.y - 26, `Craft : ${outItem.name}`, '#f5c378');
    };
    row.appendChild(btn);
    craftList.appendChild(row);
  }
}

function update(dt, now) {
  if (mode === 'menu') {
    // Camera douce sur le monde en arriere-plan du menu
    const center = (MAP_SIZE / 2) * TILE_SIZE;
    camera.x = center - canvas.width / 2 + Math.cos(now * 0.00025) * 190;
    camera.y = center - canvas.height / 2 + Math.sin(now * 0.0002) * 140;
    drawLogoEmblem(logoCanvas, now);
    return;
  }

  if (isDead) return;

  // Cycle Jour / Nuit (~95s)
  timeOfDay += dt / 95;
  if (timeOfDay >= 1) {
    timeOfDay -= 1;
    dayCount++;
  }
  const isNight = timeOfDay > 0.54 && timeOfDay < 0.90;
  const phase = timeOfDay < 0.45 ? 'Jour' : timeOfDay < 0.55 ? 'Crepuscule' : timeOfDay < 0.90 ? 'Nuit' : 'Aube';
  dayInfo.textContent = `Jour ${dayCount} - ${phase}`;

  // Mouvement joueur (ZQSD / WASD / Fleches)
  let dx = 0, dy = 0;
  if (keys['KeyW'] || keys['ArrowUp']) dy -= 1;
  if (keys['KeyS'] || keys['ArrowDown']) dy += 1;
  if (keys['KeyA'] || keys['ArrowLeft']) dx -= 1;
  if (keys['KeyD'] || keys['ArrowRight']) dx += 1;

  if (dx !== 0 || dy !== 0) {
    const len = Math.hypot(dx, dy);
    dx /= len;
    dy /= len;
    const nx = player.x + dx * player.speed * dt;
    const ny = player.y + dy * player.speed * dt;
    if (!isBlocked(world, nx, player.y, player.radius)) player.x = nx;
    if (!isBlocked(world, player.x, ny, player.radius)) player.y = ny;
  }

  player.angle = Math.atan2(mouse.y + camera.y - player.y, mouse.x + camera.x - player.x);
  if (player.attackCooldown > 0) player.attackCooldown -= dt;
  if (player.swingTimer > 0) player.swingTimer -= dt;
  if (player.hurtTimer > 0) player.hurtTimer -= dt;
  if (screenShake > 0) screenShake = Math.max(0, screenShake - dt * 2.8);

  if (mouse.down && craftPanel.classList.contains('hidden')) performAttack();

  // Faim, Soif et Vie
  player.hunger = Math.max(0, player.hunger - dt * 0.65);
  player.thirst = Math.max(0, player.thirst - dt * 0.95);
  if (player.hunger === 0) player.hp = Math.max(0, player.hp - dt * 3.5);
  if (player.thirst === 0) player.hp = Math.max(0, player.hp - dt * 4.5);

  hpBar.style.width = `${(player.hp / player.maxHp) * 100}%`;
  hungerBar.style.width = `${(player.hunger / player.maxHunger) * 100}%`;
  thirstBar.style.width = `${(player.thirst / player.maxThirst) * 100}%`;

  // Indicateur contextuel pres de l'eau
  const nearWater = isNearWater(world, player.x, player.y);
  if (nearWater) {
    if (player.heldItemId === 'canteen_empty') {
      contextPrompt.textContent = 'Clic Droit ou E : Remplir la Gourde';
      contextPrompt.classList.remove('hidden');
    } else if (!player.heldItemId || ITEMS[player.heldItemId].type === 'tool' || ITEMS[player.heldItemId].type === 'resource') {
      contextPrompt.textContent = 'Clic Droit ou E : Boire de l eau';
      contextPrompt.classList.remove('hidden');
    } else {
      contextPrompt.classList.add('hidden');
    }
  } else {
    contextPrompt.classList.add('hidden');
  }

  if (player.hp <= 0) {
    isDead = true;
    gameoverStats.textContent = `Vous avez survecu jusqu'au Jour ${dayCount}.`;
    gameoverScreen.classList.remove('hidden');
    return;
  }

  // Tremblement des objets + braises des feux de camp
  emberTimer -= dt;
  for (const obj of world.objects) {
    if (obj.shakeTimer > 0) obj.shakeTimer = Math.max(0, obj.shakeTimer - dt);
    if (obj.type === 'campfire' && emberTimer <= 0 && Math.random() < 0.5) {
      addParticles(obj.x + (Math.random() - 0.5) * 10, obj.y - 4, Math.random() < 0.5 ? '#ff9f43' : '#ffd166', 1, true);
    }
  }
  if (emberTimer <= 0) emberTimer = 0.16;

  // Monstres nocturnes
  if (isNight) {
    spawnTimer -= dt;
    if (spawnTimer <= 0 && world.mobs.length < 7) {
      spawnMob(world, player);
      spawnTimer = 4.5;
    }
  } else {
    for (let i = world.mobs.length - 1; i >= 0; i--) {
      world.mobs[i].hp -= dt * 25;
      if (world.mobs[i].hp <= 0) world.mobs.splice(i, 1);
    }
  }

  for (const mob of world.mobs) {
    if (mob.hurtTimer > 0) mob.hurtTimer -= dt;
    if (mob.attackCooldown > 0) mob.attackCooldown -= dt;

    const dist = Math.hypot(player.x - mob.x, player.y - mob.y);
    mob.angle = Math.atan2(player.y - mob.y, player.x - mob.x);
    if (dist > 22) {
      const nx = mob.x + Math.cos(mob.angle) * mob.speed * dt;
      const ny = mob.y + Math.sin(mob.angle) * mob.speed * dt;
      if (!isBlocked(world, nx, mob.y, mob.radius)) mob.x = nx;
      if (!isBlocked(world, mob.x, ny, mob.radius)) mob.y = ny;
    } else if (mob.attackCooldown <= 0) {
      player.hp = Math.max(0, player.hp - 12);
      player.hurtTimer = 0.22;
      screenShake = Math.max(screenShake, 0.55);
      mob.attackCooldown = 1.0;
      addFloatingText(player.x, player.y - 20, '-12', '#ff7675');
    }
  }

  // Arcs de frappe, particules et textes
  for (let i = world.slashes.length - 1; i >= 0; i--) {
    world.slashes[i].life -= dt;
    if (world.slashes[i].life <= 0) world.slashes.splice(i, 1);
  }
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const p = world.particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.life -= dt;
    if (p.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floatingTexts.length - 1; i >= 0; i--) {
    const ft = world.floatingTexts[i];
    ft.y -= 28 * dt;
    ft.life -= dt;
    if (ft.life <= 0) world.floatingTexts.splice(i, 1);
  }

  // Camera fluide
  const targetX = player.x - canvas.width / 2;
  const targetY = player.y - canvas.height / 2;
  camera.x += (targetX - camera.x) * Math.min(1, dt * 8);
  camera.y += (targetY - camera.y) * Math.min(1, dt * 8);
}

// ==================== EVENEMENTS ====================
window.addEventListener('keydown', e => {
  keys[e.code] = true;
  if (mode !== 'playing') {
    if (e.code === 'Escape') {
      settingsModal.classList.add('hidden');
      changelogModal.classList.add('hidden');
    }
    return;
  }
  if (e.code === 'KeyC') craftPanel.classList.toggle('hidden');
  if (e.code === 'Escape') craftPanel.classList.add('hidden');
  if (e.code === 'KeyE') useSelectedItem();
  if (e.code.startsWith('Digit')) {
    const idx = parseInt(e.code.replace('Digit', ''), 10) - 1;
    if (idx >= 0 && idx < 6) {
      player.selectedSlot = idx;
      updateHotbarUI();
    }
  }
});
window.addEventListener('keyup', e => { keys[e.code] = false; });

canvas.addEventListener('mousemove', e => {
  mouse.x = e.clientX;
  mouse.y = e.clientY;
});
canvas.addEventListener('mousedown', e => {
  if (mode !== 'playing') return;
  if (e.button === 0) mouse.down = true;
  if (e.button === 2) useSelectedItem();
});
window.addEventListener('mouseup', e => {
  if (e.button === 0) mouse.down = false;
});
canvas.addEventListener('contextmenu', e => e.preventDefault());

// Boutons menu & modales
document.getElementById('btn-play').onclick = startGame;
document.getElementById('btn-settings').onclick = () => settingsModal.classList.remove('hidden');
document.getElementById('btn-changelog').onclick = () => changelogModal.classList.remove('hidden');
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.onclick = () => document.getElementById(btn.dataset.close).classList.add('hidden');
});

document.getElementById('craft-toggle').onclick = () => craftPanel.classList.toggle('hidden');
document.getElementById('craft-close').onclick = () => craftPanel.classList.add('hidden');
document.getElementById('restart-btn').onclick = startGame;
document.getElementById('menu-return-btn').onclick = returnToMenu;

// Demarrage en mode menu
initWorldAndPlayer();
let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt, now);
  const preview = mode === 'playing' && !isDead && craftPanel.classList.contains('hidden') ? getBuildPreview() : null;
  renderGame(ctx, canvas, {
    world,
    player,
    camera,
    timeOfDay,
    now,
    shake: screenShake,
    preview,
    isMenu: mode === 'menu'
  });
  requestAnimationFrame(loop);
}
requestAnimationFrame(loop);
