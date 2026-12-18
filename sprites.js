// Sprites 100% dessines sur Canvas dans la DA de CINDER (zero emoji)

export function drawItemSprite(ctx, itemId, size = 32, slotData = null) {
  ctx.save();
  const s = size / 32;
  ctx.scale(s, s);
  ctx.translate(16, 16);

  switch (itemId) {
    case 'sand':
    case 'entity_sand_pile': {
      ctx.fillStyle = '#e6cf95'; ctx.strokeStyle = '#6e572b'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-12, 8); ctx.quadraticCurveTo(0, -13, 12, 8); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f7e6b7';
      ctx.beginPath(); ctx.ellipse(-2, 1, 5, 3, -0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#b89756';
      ctx.fillRect(-5, 4, 2, 1.5); ctx.fillRect(3, 3, 2, 1.5); ctx.fillRect(0, -2, 1.8, 1.5);
      break;
    }

    case 'glass': {
      ctx.fillStyle = 'rgba(155, 232, 255, 0.72)'; ctx.strokeStyle = '#3c8dad'; ctx.lineWidth = 1.8;
      roundRect(ctx, -10, -10, 20, 20, 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(-1, 0); ctx.moveTo(-1, -7); ctx.lineTo(5, -1); ctx.stroke();
      break;
    }

    case 'smelter': {
      ctx.fillStyle = '#6e452d'; ctx.strokeStyle = '#24140b'; ctx.lineWidth = 1.8;
      roundRect(ctx, -11, -11, 22, 22, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#474f57'; ctx.fillRect(-9, -9, 18, 5);
      ctx.fillStyle = '#1b1410'; roundRect(ctx, -6, -1, 12, 10, 2); ctx.fill();
      ctx.fillStyle = '#ff7b29'; ctx.fillRect(-4, 3, 8, 5);
      ctx.fillStyle = '#ffd166'; ctx.fillRect(-2, 5, 4, 3);
      break;
    }

    case 'wood_glass_wall':
    case 'stone_glass_wall': {
      const isStone = itemId === 'stone_glass_wall';
      ctx.fillStyle = isStone ? '#6e7880' : '#734822'; ctx.strokeStyle = isStone ? '#23282c' : '#291709'; ctx.lineWidth = 1.8;
      roundRect(ctx, -11, -11, 22, 22, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#8be4ff'; ctx.strokeStyle = '#27596e'; ctx.lineWidth = 1.4;
      ctx.fillRect(-6, -6, 12, 12); ctx.strokeRect(-6, -6, 12, 12);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-4, -3); ctx.lineTo(-1, 0); ctx.moveTo(0, -4); ctx.lineTo(4, 0); ctx.stroke();
      break;
    }

    case 'birch_wood': {
      ctx.save(); ctx.rotate(-0.2);
      ctx.fillStyle = '#ece6da'; ctx.strokeStyle = '#332e26'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -6, 22, 12, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#36322d';
      ctx.fillRect(-7, -3.5, 5, 1.8); ctx.fillRect(1, 1.5, 6, 1.8); ctx.fillRect(-3, 2, 3.5, 1.5);
      ctx.fillStyle = '#d9c5a0';
      ctx.beginPath(); ctx.ellipse(9, 0, 2.8, 5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }

    case 'pork_raw': {
      ctx.save(); ctx.rotate(-0.2);
      ctx.fillStyle = '#f2a2ae'; ctx.strokeStyle = '#6e2c38'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffd9df';
      ctx.beginPath(); ctx.ellipse(-2, -1.5, 5.5, 3, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#fff3e6'; ctx.strokeStyle = '#6e2c38'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(6.5, 1.5, 2.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.restore();
      break;
    }

    case 'pork_cooked': {
      ctx.save(); ctx.rotate(-0.2);
      ctx.fillStyle = '#b5562d'; ctx.strokeStyle = '#471e0c'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 0, 11, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d97a4a';
      ctx.beginPath(); ctx.ellipse(-2, -1.5, 5.5, 3, -0.2, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#471e0c'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(-2, 4); ctx.moveTo(0, -4.5); ctx.lineTo(4, 3.5); ctx.stroke();
      ctx.fillStyle = '#fff3e6';
      ctx.beginPath(); ctx.arc(6.5, 1.5, 2.4, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
      break;
    }

    case 'entity_pig': {
      ctx.fillStyle = '#f0a6b4'; ctx.strokeStyle = '#5c2e38'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(-1, 2, 10, 7.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(8.5, 1, 5.2, 4.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e07b8e';
      ctx.beginPath(); ctx.ellipse(12, 1.5, 2.6, 3.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5c2e38';
      ctx.fillRect(11.3, 0.2, 1.2, 1.4); ctx.fillRect(11.3, 2.1, 1.2, 1.4);
      break;
    }

    case 'entity_big_birch_tree': {
      ctx.fillStyle = '#f2ede3'; ctx.strokeStyle = '#26231e'; ctx.lineWidth = 1.5;
      ctx.fillRect(-5, 0, 10, 13); ctx.strokeRect(-5, 0, 10, 13);
      ctx.fillStyle = '#26231e'; ctx.fillRect(-4, 3, 5, 1.8); ctx.fillRect(0, 7, 5, 1.8); ctx.fillRect(-4, 10, 4, 1.5);
      ctx.fillStyle = '#388735'; ctx.strokeStyle = '#184216'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.arc(0, -5, 12.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#6ec95f';
      ctx.beginPath(); ctx.arc(-4, -8, 6.5, 0, Math.PI * 2); ctx.arc(5, -5, 5.5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#a4eb8a';
      ctx.beginPath(); ctx.arc(-3, -10, 3.5, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'entity_birch_tree': {
      ctx.fillStyle = '#ece6da'; ctx.strokeStyle = '#2e2a24'; ctx.lineWidth = 1.3;
      ctx.fillRect(-3.5, 1, 7, 11); ctx.strokeRect(-3.5, 1, 7, 11);
      ctx.fillStyle = '#2e2a24'; ctx.fillRect(-3, 4, 4, 1.4); ctx.fillRect(-1, 8, 4, 1.4);
      ctx.fillStyle = '#4ea649'; ctx.strokeStyle = '#1f4d1d'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -4, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7ed46a';
      ctx.beginPath(); ctx.arc(-3, -7, 5, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'wood_shovel':
    case 'stone_shovel':
    case 'stone_shovel_birch':
    case 'flint_shovel': {
      const isBirch = itemId.endsWith('_birch');
      const isFlint = itemId.startsWith('flint_');
      const isWood = itemId.startsWith('wood_');
      ctx.rotate(-0.68);
      ctx.fillStyle = isBirch ? '#ede7db' : '#7d502b';
      ctx.strokeStyle = '#2b190b'; ctx.lineWidth = 1.4;
      roundRect(ctx, -13, -1.9, 17, 3.8, 1.4); ctx.fill(); ctx.stroke();
      if (isBirch) {
        ctx.fillStyle = '#332f2a';
        ctx.fillRect(-10, -1.6, 1.6, 2.3); ctx.fillRect(-5, -0.7, 1.6, 2.3); ctx.fillRect(-1, -1.5, 1.6, 2.2);
      }
      ctx.fillStyle = isWood ? '#b57f48' : (isFlint ? '#3c4752' : '#95a3ad');
      ctx.strokeStyle = isWood ? '#4a2e13' : '#1b2024'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(3, -5.5); ctx.lineTo(10, -4.5); ctx.quadraticCurveTo(14.5, 0, 10, 4.5); ctx.lineTo(3, 5.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = isWood ? '#e0b37d' : '#dfe8f0'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(9.5, -3.2); ctx.quadraticCurveTo(12.8, 0, 9.5, 3.2); ctx.stroke();
      break;
    }

    case 'stone_axe_birch': {
      ctx.rotate(-0.65);
      ctx.fillStyle = '#ede7db'; ctx.strokeStyle = '#2b241c'; ctx.lineWidth = 1.5;
      roundRect(ctx, -13, -2, 23, 4.2, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#332f2a';
      ctx.fillRect(-9.5, -1.7, 1.8, 2.5); ctx.fillRect(-4.5, -0.6, 1.8, 2.5); ctx.fillRect(0, -1.6, 1.6, 2.3);
      ctx.fillStyle = '#95a3ad'; ctx.strokeStyle = '#2b3136';
      ctx.beginPath();
      ctx.moveTo(4, -2); ctx.lineTo(11, -9); ctx.quadraticCurveTo(14.5, -1, 10, 7); ctx.lineTo(3, 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#e6eef5'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(10.5, -7.5); ctx.quadraticCurveTo(13.2, -1, 9.5, 5.5); ctx.stroke();
      ctx.fillStyle = '#c97a36'; ctx.fillRect(3, -2.5, 3, 5.2);
      break;
    }

    case 'stone_pick_birch': {
      ctx.rotate(-0.65);
      ctx.fillStyle = '#ede7db'; ctx.strokeStyle = '#2b241c'; ctx.lineWidth = 1.5;
      roundRect(ctx, -13, -2, 22, 4, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#332f2a';
      ctx.fillRect(-9.5, -1.6, 1.8, 2.4); ctx.fillRect(-4.5, -0.6, 1.8, 2.4); ctx.fillRect(0.2, -1.5, 1.6, 2.2);
      ctx.fillStyle = '#8f9ba3'; ctx.strokeStyle = '#262b2e'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(5, -12.5); ctx.quadraticCurveTo(12.5, 0, 5, 12.5);
      ctx.lineTo(2, 10); ctx.quadraticCurveTo(7.5, 0, 2, -10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c97a36'; ctx.fillRect(4.5, -2.5, 3.2, 5);
      break;
    }

    case 'stone_sword_birch': {
      ctx.rotate(-0.7);
      ctx.fillStyle = '#faf7f0'; ctx.strokeStyle = '#1f1b16'; ctx.lineWidth = 1.6;
      ctx.fillRect(-14, -2.6, 8.5, 5.2); ctx.strokeRect(-14, -2.6, 8.5, 5.2);
      ctx.fillStyle = '#26221c';
      ctx.fillRect(-12, -2.2, 1.8, 2.5); ctx.fillRect(-9, 0, 2.0, 2.2);
      ctx.fillStyle = '#f5efe2'; ctx.strokeStyle = '#1f1b16'; ctx.lineWidth = 1.6;
      ctx.fillRect(-5.8, -8.2, 4.2, 16.4); ctx.strokeRect(-5.8, -8.2, 4.2, 16.4);
      ctx.fillStyle = '#26221c';
      ctx.fillRect(-5.2, -5.8, 2.6, 1.6); ctx.fillRect(-5.2, 4.2, 2.6, 1.6);
      ctx.fillStyle = '#adb9c2'; ctx.strokeStyle = '#252c30'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-1.6, -3.8); ctx.lineTo(9.5, -2.8); ctx.lineTo(14.5, 0); ctx.lineTo(9.5, 2.8); ctx.lineTo(-1.6, 3.8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fffaf0';
      ctx.fillRect(-1.5, -2.6, 3.4, 5.2);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.moveTo(2, 0); ctx.lineTo(11.5, 0); ctx.stroke();
      break;
    }

    case 'leather_helmet': {
      ctx.fillStyle = '#8c5228'; ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, 1, 10.5, Math.PI, 0);
      ctx.lineTo(10.5, 8); ctx.lineTo(5.5, 8); ctx.lineTo(5.5, 2); ctx.lineTo(-5.5, 2); ctx.lineTo(-5.5, 8); ctx.lineTo(-10.5, 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#c98e57'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(0, 1, 7.5, Math.PI + 0.3, -0.3); ctx.stroke();
      break;
    }

    case 'leather_chestplate': {
      ctx.fillStyle = '#854b22'; ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-11, -9); ctx.lineTo(-4.5, -10); ctx.lineTo(0, -5); ctx.lineTo(4.5, -10); ctx.lineTo(11, -9);
      ctx.lineTo(12, -1); ctx.lineTo(8, 0); ctx.lineTo(8, 11); ctx.lineTo(-8, 11); ctx.lineTo(-8, 0); ctx.lineTo(-12, -1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#c98e57'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(-6, 2); ctx.lineTo(6, 2); ctx.moveTo(0, -4); ctx.lineTo(0, 10); ctx.stroke();
      break;
    }

    case 'leather_leggings': {
      ctx.fillStyle = '#75411c'; ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-8.5, -10); ctx.lineTo(8.5, -10); ctx.lineTo(9.5, 11); ctx.lineTo(2.5, 11);
      ctx.lineTo(0, -1); ctx.lineTo(-2.5, 11); ctx.lineTo(-9.5, 11);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#c98e57'; ctx.fillRect(-8, -10, 16, 3);
      break;
    }

    case 'treasure_map': {
      ctx.fillStyle = '#e0c692'; ctx.strokeStyle = '#5c3c1a'; ctx.lineWidth = 1.7;
      roundRect(ctx, -10, -10, 20, 20, 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#9c7846'; ctx.lineWidth = 1.1; ctx.setLineDash([2, 2]);
      ctx.beginPath(); ctx.moveTo(-6, 5); ctx.quadraticCurveTo(-1, -1, 4, -4); ctx.stroke();
      ctx.setLineDash([]);
      ctx.strokeStyle = '#d63031'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(2, -7); ctx.lineTo(7, -2); ctx.moveTo(7, -7); ctx.lineTo(2, -2); ctx.stroke();
      break;
    }

    case 'wood': {
      ctx.rotate(-0.35);
      ctx.fillStyle = '#5c381c'; ctx.strokeStyle = '#2b180b'; ctx.lineWidth = 1.6;
      roundRect(ctx, -12, -5.5, 22, 11, 3); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#3d2410'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-8, -2); ctx.lineTo(2, -2); ctx.moveTo(-6, 2.5); ctx.lineTo(4, 2.5); ctx.stroke();
      ctx.fillStyle = '#d9b182';
      ctx.beginPath(); ctx.ellipse(9.5, 0, 3.2, 5.2, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#5c381c'; ctx.lineWidth = 1.2; ctx.stroke();
      ctx.beginPath(); ctx.ellipse(9.5, 0, 1.3, 2.4, 0, 0, Math.PI * 2); ctx.stroke();
      break;
    }

    case 'stone': {
      ctx.fillStyle = '#6c767d'; ctx.strokeStyle = '#2b3033'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, 4); ctx.lineTo(-7, -8); ctx.lineTo(4, -10);
      ctx.lineTo(11, -1); ctx.lineTo(7, 9); ctx.lineTo(-6, 9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9aa5ad';
      ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(3, -8); ctx.lineTo(7, -1); ctx.lineTo(-2, 1); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#525b61';
      ctx.beginPath(); ctx.moveTo(-2, 1); ctx.lineTo(7, -1); ctx.lineTo(6, 7); ctx.lineTo(-5, 7); ctx.closePath(); ctx.fill();
      break;
    }

    case 'coal': {
      ctx.fillStyle = '#222529'; ctx.strokeStyle = '#0d0e10'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, 3); ctx.lineTo(-6, -9); ctx.lineTo(5, -10);
      ctx.lineTo(11, 0); ctx.lineTo(6, 10); ctx.lineTo(-7, 9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3f454d';
      ctx.beginPath(); ctx.moveTo(-5, -7); ctx.lineTo(4, -8); ctx.lineTo(7, -1); ctx.lineTo(-2, 1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#737d87'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-3, -5); ctx.lineTo(3, -6); ctx.stroke();
      break;
    }

    case 'flint': {
      ctx.rotate(-0.2);
      ctx.fillStyle = '#363f47'; ctx.strokeStyle = '#14181c'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -12); ctx.lineTo(9, -2); ctx.lineTo(6, 10);
      ctx.lineTo(-6, 11); ctx.lineTo(-9, 1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#5d6b78';
      ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(7, -2); ctx.lineTo(1, 3); ctx.lineTo(-5, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#c8d6e5'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(7.5, -2.5); ctx.stroke();
      break;
    }

    case 'bone': {
      ctx.rotate(-0.6);
      ctx.fillStyle = '#e8e0d0'; ctx.strokeStyle = '#3b352c'; ctx.lineWidth = 1.5;
      roundRect(ctx, -9, -2.8, 18, 5.6, 2); ctx.fill(); ctx.stroke();
      for (const [ex, ey] of [[-9.5, -3], [-9.5, 3], [9.5, -3], [9.5, 3]]) {
        ctx.beginPath(); ctx.arc(ex, ey, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillRect(-8.5, -2.2, 17, 4.4);
      ctx.fillStyle = '#ffffff'; ctx.fillRect(-6, -1.2, 12, 1.3);
      break;
    }

    case 'wool': {
      ctx.fillStyle = '#ede8de'; ctx.strokeStyle = '#6b6358'; ctx.lineWidth = 1.4;
      for (const [px, py, pr] of [[-5, -3, 6], [5, -3, 6], [0, -6, 6], [-4, 4, 6], [4, 4, 6], [0, 1, 7]]) {
        ctx.beginPath(); ctx.arc(px, py, pr, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#f8f5ef'; ctx.beginPath(); ctx.arc(-1, -1, 6.5, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'leather': {
      ctx.fillStyle = '#8f4d24'; ctx.strokeStyle = '#331909'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-9, -9); ctx.quadraticCurveTo(0, -6, 9, -9);
      ctx.lineTo(11, -3); ctx.quadraticCurveTo(7, 2, 10, 9);
      ctx.quadraticCurveTo(0, 7, -10, 9);
      ctx.quadraticCurveTo(-7, 2, -11, -3);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#b86c39'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-6, -4); ctx.lineTo(6, -4); ctx.moveTo(-5, 3); ctx.lineTo(5, 3); ctx.stroke();
      break;
    }

    case 'mutton_raw':
    case 'mutton_cooked': {
      const cooked = itemId === 'mutton_cooked';
      ctx.rotate(-0.3);
      ctx.fillStyle = '#ede5d5'; ctx.strokeStyle = '#3b3329'; ctx.lineWidth = 1.3;
      ctx.fillRect(-12, -2, 8, 4); ctx.strokeRect(-12, -2, 8, 4);
      ctx.fillStyle = cooked ? '#964322' : '#d65d5d';
      ctx.strokeStyle = cooked ? '#3d190a' : '#5e1a1a'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(2, 0, 9.5, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = cooked ? '#c46a3b' : '#f29b9b';
      ctx.beginPath(); ctx.ellipse(3, -1.5, 5, 3, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'beef_raw':
    case 'beef_cooked': {
      const cooked = itemId === 'beef_cooked';
      ctx.fillStyle = cooked ? '#7d3217' : '#b83232';
      ctx.strokeStyle = cooked ? '#301106' : '#4f1111'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, -4); ctx.quadraticCurveTo(-2, -11, 9, -6);
      ctx.quadraticCurveTo(13, 2, 6, 9);
      ctx.quadraticCurveTo(-4, 11, -11, 4);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = cooked ? '#4a1b0a' : '#f0b6b6'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(5, -4); ctx.moveTo(-5, 3); ctx.lineTo(6, 1); ctx.stroke();
      break;
    }

    case 'hammer': {
      // Gros marteau de fortification (bois + cuir + tete pierre/silex/charbon)
      ctx.rotate(-0.68);
      // Manche bois
      ctx.fillStyle = '#734521'; ctx.strokeStyle = '#291508'; ctx.lineWidth = 1.5;
      roundRect(ctx, -13, -2.4, 21, 4.8, 1.5); ctx.fill(); ctx.stroke();
      // Poignee cuir
      ctx.fillStyle = '#9e5324';
      ctx.fillRect(-11, -2.7, 6.5, 5.4);
      // Tete massive de marteau en pierre sombre & charbon
      ctx.fillStyle = '#535c63'; ctx.strokeStyle = '#181c20'; ctx.lineWidth = 1.6;
      roundRect(ctx, 4, -10, 9.5, 20, 2.2); ctx.fill(); ctx.stroke();
      // Face d'impact en silex
      ctx.fillStyle = '#8b98a3';
      ctx.fillRect(5.2, -9, 7, 3.2);
      ctx.fillRect(5.2, 5.8, 7, 3.2);
      // Cerclage sombre central
      ctx.fillStyle = '#262b30';
      ctx.fillRect(4.5, -2.4, 8.5, 4.8);
      break;
    }

    case 'club': {
      ctx.rotate(-0.68);
      ctx.fillStyle = '#6e411f'; ctx.strokeStyle = '#261408'; ctx.lineWidth = 1.5;
      roundRect(ctx, -13, -2.5, 13, 5, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9e5324'; ctx.fillRect(-10, -2.8, 5, 5.6);
      ctx.fillStyle = '#7d4d25';
      ctx.beginPath(); ctx.ellipse(5, 0, 8.5, 6.2, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7b858d'; ctx.fillRect(1, -5.5, 6, 11); ctx.strokeRect(1, -5.5, 6, 11);
      ctx.fillStyle = '#ede5d5';
      ctx.beginPath(); ctx.moveTo(4, -5.5); ctx.lineTo(6, -10); ctx.lineTo(8, -5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(4, 5.5); ctx.lineTo(6, 10); ctx.lineTo(8, 5); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }

    case 'bestiary': {
      // Pupitre en bois + grimoire ouvert a couverture bordeaux et fermoir dore
      ctx.fillStyle = '#5c361a'; ctx.strokeStyle = '#241206'; ctx.lineWidth = 1.5;
      roundRect(ctx, -10, -10, 20, 20, 2.5); ctx.fill(); ctx.stroke();
      // Couverture grimoire
      ctx.fillStyle = '#8c2d23'; ctx.strokeStyle = '#3b100b';
      roundRect(ctx, -9, -8, 18, 16, 2); ctx.fill(); ctx.stroke();
      // Pages ouvertes
      ctx.fillStyle = '#f2e8d5';
      ctx.fillRect(-7.5, -6.5, 6.8, 13);
      ctx.fillRect(0.7, -6.5, 6.8, 13);
      // Lignes d'ecriture
      ctx.fillStyle = '#6b5a48';
      ctx.fillRect(-6, -4, 4, 1.3); ctx.fillRect(-6, -1, 4, 1.3); ctx.fillRect(-6, 2, 3.2, 1.3);
      ctx.fillRect(2, -4, 4, 1.3); ctx.fillRect(2, -1, 4, 1.3); ctx.fillRect(2, 2, 3.2, 1.3);
      // Marque-page dore
      ctx.fillStyle = '#f2c15a';
      ctx.fillRect(-0.8, -6.5, 1.6, 15);
      break;
    }

    case 'entity_zombie': {
      ctx.fillStyle = '#2a4224'; ctx.strokeStyle = '#121f0f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, 0, 11, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3e6334'; ctx.beginPath(); ctx.arc(-2, -2, 7, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#ff3b30';
      ctx.fillRect(-5, -3, 3.2, 3); ctx.fillRect(2, -3, 3.2, 3);
      break;
    }

    case 'entity_skeleton': {
      ctx.fillStyle = '#f2ece1'; ctx.strokeStyle = '#2b2620'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -1, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillRect(-5, 6, 10, 5); ctx.strokeRect(-5, 6, 10, 5);
      ctx.fillStyle = '#241e1a';
      ctx.fillRect(-5.5, -3.5, 3.5, 3.5); ctx.fillRect(2, -3.5, 3.5, 3.5);
      ctx.fillRect(-1.2, 1, 2.4, 2.5);
      break;
    }

    case 'entity_sheep': {
      ctx.fillStyle = '#f2ede4'; ctx.strokeStyle = '#4a4339'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.ellipse(-2, 1, 10, 8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#3d3630';
      ctx.beginPath(); ctx.ellipse(8, 0, 5, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#d9cbb3'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.moveTo(7, -3); ctx.quadraticCurveTo(11, -8, 8, -9); ctx.stroke();
      break;
    }

    case 'entity_cow': {
      ctx.fillStyle = '#ece7df'; ctx.strokeStyle = '#2e261f'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(-2, 1, 11, 8.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a3220'; ctx.beginPath(); ctx.ellipse(-5, -2, 4, 3, 0.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#5c3f28'; ctx.beginPath(); ctx.ellipse(8, 0, 5.5, 4.8, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#d9a396'; ctx.beginPath(); ctx.ellipse(11.5, 0, 2.5, 3.2, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'entity_tree':
    case 'entity_big_tree': {
      const big = itemId === 'entity_big_tree';
      ctx.fillStyle = '#5c361a'; ctx.fillRect(big ? -4.5 : -3, 2, big ? 9 : 6, 10);
      ctx.fillStyle = big ? '#19451e' : '#26632c'; ctx.strokeStyle = '#0e2911'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -3, big ? 11.5 : 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = big ? '#2f7334' : '#409446';
      ctx.beginPath(); ctx.arc(-3, -6, big ? 6.5 : 5, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'entity_rock':
    case 'entity_coal_rock':
    case 'entity_iron_ore_rock': {
      const isCoal = itemId === 'entity_coal_rock';
      const isIron = itemId === 'entity_iron_ore_rock';
      ctx.fillStyle = isCoal ? '#4b5257' : (isIron ? '#545c66' : '#6c767d'); ctx.strokeStyle = '#202426'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-10, 4); ctx.lineTo(-7, -8); ctx.lineTo(4, -10); ctx.lineTo(11, -1); ctx.lineTo(7, 9); ctx.lineTo(-6, 9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (isCoal) {
        ctx.fillStyle = '#141618';
        ctx.beginPath(); ctx.arc(-3, -2, 3, 0, Math.PI * 2); ctx.arc(4, 2, 3.2, 0, Math.PI * 2); ctx.fill();
      } else if (isIron) {
        ctx.fillStyle = '#e5b8c2';
        ctx.beginPath(); ctx.arc(-3.5, -2.5, 3, 0, Math.PI * 2); ctx.arc(4, 2, 3.2, 0, Math.PI * 2); ctx.arc(1, -5, 2.2, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff3f6';
        ctx.fillRect(-4.5, -3.5, 2, 2); ctx.fillRect(3, 1, 2, 2);
      }
      break;
    }

    case 'entity_bush': {
      ctx.fillStyle = '#24612b'; ctx.strokeStyle = '#143818'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d63031';
      for (const [bx, by] of [[-4, -2], [4, -3], [1, 4]]) {
        ctx.beginPath(); ctx.arc(bx, by, 2.4, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }

    case 'chest': {
      ctx.fillStyle = '#784821'; ctx.strokeStyle = '#261407'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -9, 22, 18, 2.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#995f2e'; ctx.fillRect(-9.5, -7.5, 19, 6);
      // Bandes metalliques
      ctx.fillStyle = '#495057';
      ctx.fillRect(-11, -2.2, 22, 3);
      ctx.fillRect(-7.5, -9, 2.6, 18);
      ctx.fillRect(4.9, -9, 2.6, 18);
      // Fermoir dore
      ctx.fillStyle = '#f2c15a'; ctx.strokeStyle = '#4a3208'; ctx.lineWidth = 1;
      ctx.fillRect(-2.6, -3.5, 5.2, 6); ctx.strokeRect(-2.6, -3.5, 5.2, 6);
      break;
    }

    case 'furnace': {
      ctx.fillStyle = '#535c63'; ctx.strokeStyle = '#202426'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -11, 22, 22, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#737d85'; ctx.fillRect(-9, -9, 18, 7);
      ctx.fillStyle = '#1f1612'; roundRect(ctx, -7, 0, 14, 9, 2); ctx.fill();
      ctx.fillStyle = '#e86420'; ctx.fillRect(-5, 3, 10, 5);
      ctx.fillStyle = '#ffd15c'; ctx.fillRect(-3, 5, 6, 3);
      break;
    }

    case 'arrow': {
      ctx.rotate(-0.7);
      ctx.fillStyle = '#8c5a2b'; ctx.strokeStyle = '#2e1a0b'; ctx.lineWidth = 1.2;
      ctx.fillRect(-11, -1.3, 20, 2.6); ctx.strokeRect(-11, -1.3, 20, 2.6);
      ctx.fillStyle = '#e8dfd5';
      ctx.beginPath(); ctx.moveTo(-12, -1.5); ctx.lineTo(-7, -5.5); ctx.lineTo(-5, -1.5); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.moveTo(-12, 1.5); ctx.lineTo(-7, 5.5); ctx.lineTo(-5, 1.5); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#8f9ba3'; ctx.strokeStyle = '#22272b';
      ctx.beginPath(); ctx.moveTo(7, -4.2); ctx.lineTo(13.5, 0); ctx.lineTo(7, 4.2); ctx.closePath(); ctx.fill(); ctx.stroke();
      break;
    }

    case 'bow': {
      ctx.rotate(-0.45);
      ctx.strokeStyle = '#d9cbbd'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-3, -12); ctx.lineTo(-7, 0); ctx.lineTo(-3, 12); ctx.stroke();
      ctx.strokeStyle = '#331c0b'; ctx.lineWidth = 5; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(-3, -12); ctx.quadraticCurveTo(11, 0, -3, 12); ctx.stroke();
      ctx.strokeStyle = '#9e6532'; ctx.lineWidth = 2.8;
      ctx.beginPath(); ctx.moveTo(-3, -12); ctx.quadraticCurveTo(11, 0, -3, 12); ctx.stroke();
      ctx.fillStyle = '#485460'; ctx.fillRect(2, -2.5, 3.5, 5);
      break;
    }

    case 'torch': {
      ctx.fillStyle = '#6e421f'; ctx.strokeStyle = '#291509'; ctx.lineWidth = 1.5;
      roundRect(ctx, -2.6, -2, 5.2, 15, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#4a4e52'; ctx.fillRect(-3.6, -4.5, 7.2, 3.5);
      ctx.fillStyle = '#e85d1a';
      ctx.beginPath();
      ctx.moveTo(0, -14.5); ctx.quadraticCurveTo(6.5, -8, 4, -3.5);
      ctx.quadraticCurveTo(0, -1.5, -4, -3.5); ctx.quadraticCurveTo(-6.5, -8, 0, -14.5);
      ctx.fill();
      ctx.fillStyle = '#ffd15c';
      ctx.beginPath();
      ctx.moveTo(0, -10.5); ctx.quadraticCurveTo(3.2, -7, 2, -4);
      ctx.quadraticCurveTo(0, -3, -2, -4); ctx.quadraticCurveTo(-3.2, -7, 0, -10.5);
      ctx.fill();
      break;
    }

    case 'bone_torch': {
      ctx.fillStyle = '#6e421f'; ctx.strokeStyle = '#291509'; ctx.lineWidth = 1.5;
      roundRect(ctx, -2.8, -4, 5.6, 15, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ede5d5'; ctx.strokeStyle = '#332c24'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-2.2, 8); ctx.lineTo(2.2, 8); ctx.lineTo(0, 15); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(-3, 3); ctx.lineTo(-7.5, 11.5); ctx.lineTo(-1.5, 9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(3, 3); ctx.lineTo(7.5, 11.5); ctx.lineTo(1.5, 9.5); ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#9e5324'; ctx.fillRect(-3.6, 4.5, 7.2, 2.6);
      ctx.fillStyle = '#4a4e52'; ctx.fillRect(-3.8, -5.5, 7.6, 3.2);
      ctx.fillStyle = '#e85d1a';
      ctx.beginPath();
      ctx.moveTo(0, -15); ctx.quadraticCurveTo(7.2, -9, 4.5, -4);
      ctx.quadraticCurveTo(0, -2, -4.5, -4); ctx.quadraticCurveTo(-7.2, -9, 0, -15);
      ctx.fill();
      ctx.fillStyle = '#ffd666';
      ctx.beginPath();
      ctx.moveTo(0, -11); ctx.quadraticCurveTo(3.5, -7.5, 2.2, -4.5);
      ctx.quadraticCurveTo(0, -3.5, -2.2, -4.5); ctx.quadraticCurveTo(-3.5, -7.5, 0, -11);
      ctx.fill();
      break;
    }

    case 'combiner': {
      ctx.fillStyle = '#535c63'; ctx.strokeStyle = '#202426'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -11, 22, 22, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7b868f'; ctx.fillRect(-8.5, -8.5, 17, 17);
      ctx.fillStyle = '#2d3338'; ctx.fillRect(-7, -5, 5, 5); ctx.fillRect(2, -5, 5, 5);
      ctx.fillStyle = '#f5a649'; ctx.beginPath(); ctx.arc(0, 4, 3.6, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'apple': {
      // Feuille verte + queue
      ctx.strokeStyle = '#4a2b12'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.quadraticCurveTo(1, -11, 3, -12); ctx.stroke();
      ctx.fillStyle = '#388e3c'; ctx.strokeStyle = '#1b4d1e'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-4.5, -9, 4.5, 2.5, -0.45, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Corps rouge vif
      ctx.fillStyle = '#d63031'; ctx.strokeStyle = '#5e1111'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(0, -6);
      ctx.bezierCurveTo(10, -10, 12, 6, 4, 10.5);
      ctx.quadraticCurveTo(0, 9, -4, 10.5);
      ctx.bezierCurveTo(-12, 6, -10, -10, 0, -6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Reflet
      ctx.fillStyle = '#ff9f9f';
      ctx.beginPath(); ctx.ellipse(-4, -1.5, 2.2, 4, -0.25, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'entity_apple_big_tree': {
      ctx.fillStyle = '#5c361a'; ctx.fillRect(-4.5, 2, 9, 10);
      ctx.fillStyle = '#19451e'; ctx.strokeStyle = '#0e2911'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(0, -3, 11.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#2f7334';
      ctx.beginPath(); ctx.arc(-3, -6, 6.5, 0, Math.PI * 2); ctx.fill();
      for (const [ax, ay] of [[-5, -4], [4, -6], [1, 1], [-2, -9]]) {
        ctx.fillStyle = '#e03131'; ctx.beginPath(); ctx.arc(ax, ay, 2.3, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#ffa8a8'; ctx.fillRect(ax - 0.9, ay - 0.9, 1, 1);
      }
      break;
    }

    case 'berry': {
      ctx.fillStyle = '#2e7d32'; ctx.strokeStyle = '#173d19'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-4, -7, 6, 3.2, -0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4, -7, 6, 3.2, 0.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      for (const [bx, by] of [[-5, 2], [5, 2], [0, 6], [0, -1]]) {
        ctx.fillStyle = '#c0392b'; ctx.strokeStyle = '#591610'; ctx.lineWidth = 1.2;
        ctx.beginPath(); ctx.arc(bx, by, 4.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#ff8a7a'; ctx.beginPath(); ctx.arc(bx - 1.5, by - 1.5, 1.3, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }

    case 'wood_axe':
    case 'stone_axe':
    case 'flint_axe': {
      const isStone = itemId === 'stone_axe';
      const isFlint = itemId === 'flint_axe';
      ctx.rotate(-0.65);
      ctx.fillStyle = '#7d502b'; ctx.strokeStyle = '#331d0c'; ctx.lineWidth = 1.5;
      roundRect(ctx, -13, -2, 23, 4.2, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isFlint ? '#3c4752' : isStone ? '#95a3ad' : '#b57f48';
      ctx.strokeStyle = isFlint ? '#14181c' : isStone ? '#2b3136' : '#4a2e13';
      ctx.beginPath();
      ctx.moveTo(4, -2); ctx.lineTo(11, -9); ctx.quadraticCurveTo(14.5, -1, 10, 7); ctx.lineTo(3, 2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = isFlint ? '#dfe6e9' : isStone ? '#e6eef5' : '#e0b37d'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(10.5, -7.5); ctx.quadraticCurveTo(13.2, -1, 9.5, 5.5); ctx.stroke();
      ctx.fillStyle = isFlint ? '#d98a36' : '#c97a36'; ctx.fillRect(3, -2.5, 3, 5.2);
      break;
    }

    case 'wood_pick':
    case 'stone_pick':
    case 'flint_pick': {
      const isStone = itemId === 'stone_pick';
      const isFlint = itemId === 'flint_pick';
      ctx.rotate(-0.65);
      ctx.fillStyle = '#7d502b'; ctx.strokeStyle = '#331d0c'; ctx.lineWidth = 1.5;
      roundRect(ctx, -13, -2, 22, 4, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = isFlint ? '#3c4752' : isStone ? '#8f9ba3' : '#b57f48';
      ctx.strokeStyle = isFlint ? '#14181c' : isStone ? '#262b2e' : '#4a2e13'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(5, -12.5); ctx.quadraticCurveTo(12.5, 0, 5, 12.5);
      ctx.lineTo(2, 10); ctx.quadraticCurveTo(7.5, 0, 2, -10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (isFlint) {
        ctx.strokeStyle = '#dfe6e9'; ctx.lineWidth = 1.1;
        ctx.beginPath(); ctx.moveTo(5.5, -11); ctx.quadraticCurveTo(11, 0, 5.5, 11); ctx.stroke();
      }
      ctx.fillStyle = isFlint ? '#d98a36' : '#c97a36'; ctx.fillRect(4.5, -2.5, 3.2, 5);
      break;
    }

    case 'wood_sword':
    case 'stone_sword': {
      const isStone = itemId === 'stone_sword';
      ctx.rotate(-0.7);
      ctx.fillStyle = '#6e4123'; ctx.strokeStyle = '#291509'; ctx.lineWidth = 1.4;
      ctx.fillRect(-13, -2, 7, 4); ctx.strokeRect(-13, -2, 7, 4);
      ctx.fillStyle = isStone ? '#b88844' : '#8a5a2b';
      ctx.fillRect(-6, -6.5, 3.2, 13); ctx.strokeRect(-6, -6.5, 3.2, 13);
      ctx.fillStyle = isStone ? '#b4c0c9' : '#c48f56';
      ctx.strokeStyle = isStone ? '#2c3338' : '#4a2e13';
      ctx.beginPath();
      ctx.moveTo(-2.8, -3.5); ctx.lineTo(9.5, -2.6); ctx.lineTo(14, 0); ctx.lineTo(9.5, 2.6); ctx.lineTo(-2.8, 3.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = isStone ? '#edf4fa' : '#e8be8c'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-1, 0); ctx.lineTo(11, 0); ctx.stroke();
      break;
    }

    case 'flint_dagger': {
      ctx.rotate(-0.72);
      ctx.fillStyle = '#5c361a'; ctx.strokeStyle = '#241206'; ctx.lineWidth = 1.4;
      roundRect(ctx, -11, -2.2, 7, 4.4, 1.5); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#d98a36'; ctx.fillRect(-4.5, -3.5, 3, 7);
      ctx.fillStyle = '#3f4a54'; ctx.strokeStyle = '#15191c';
      ctx.beginPath();
      ctx.moveTo(-1.5, -3.8); ctx.lineTo(5, -2.8); ctx.lineTo(12.5, 0); ctx.lineTo(5, 2.8); ctx.lineTo(-1.5, 3.8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#dfe6e9'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(0, -1.6); ctx.lineTo(10.5, -0.3); ctx.stroke();
      break;
    }

    case 'workbench': {
      ctx.fillStyle = '#734822'; ctx.strokeStyle = '#291608'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -11, 22, 22, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#b07b46'; ctx.fillRect(-9, -9, 18, 18);
      ctx.strokeStyle = '#593718'; ctx.lineWidth = 1.1; ctx.strokeRect(-6, -6, 12, 12);
      ctx.beginPath(); ctx.moveTo(0, -6); ctx.lineTo(0, 6); ctx.moveTo(-6, 0); ctx.lineTo(6, 0); ctx.stroke();
      ctx.fillStyle = '#8b99a3'; ctx.fillRect(4, -9, 4, 2.5);
      break;
    }

    case 'bed': {
      ctx.fillStyle = '#5e3819'; ctx.strokeStyle = '#241206'; ctx.lineWidth = 1.6;
      roundRect(ctx, -9, -12, 18, 24, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#efe5d8'; roundRect(ctx, -7, -10, 14, 6, 2); ctx.fill();
      ctx.fillStyle = '#b8382c'; ctx.fillRect(-7, -3, 14, 13);
      ctx.fillStyle = '#d95345'; ctx.fillRect(-7, -3, 14, 3);
      break;
    }

    case 'wood_wall': {
      ctx.fillStyle = '#5c3a1a'; ctx.strokeStyle = '#261608'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -10, 22, 20, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7d5027'; ctx.fillRect(-9, -8, 18, 7); ctx.fillRect(-9, 1, 18, 7);
      ctx.fillStyle = '#3b240f';
      ctx.fillRect(-6, -5.5, 2, 2); ctx.fillRect(4, -5.5, 2, 2);
      ctx.fillRect(-6, 3.5, 2, 2); ctx.fillRect(4, 3.5, 2, 2);
      break;
    }

    case 'stone_wall': {
      ctx.fillStyle = '#4e565c'; ctx.strokeStyle = '#202426'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -10, 22, 20, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#7b858d';
      ctx.fillRect(-9, -8, 8, 7); ctx.fillRect(1, -8, 8, 7);
      ctx.fillRect(-9, 1, 5, 7); ctx.fillRect(-2, 1, 11, 7);
      ctx.fillStyle = '#9aa5ad';
      ctx.fillRect(-9, -8, 8, 2); ctx.fillRect(1, -8, 8, 2);
      break;
    }

    case 'wood_door':
    case 'stone_door': {
      const isStone = itemId === 'stone_door';
      ctx.fillStyle = isStone ? '#667078' : '#6e431f';
      ctx.strokeStyle = isStone ? '#23272b' : '#261608'; ctx.lineWidth = 1.6;
      roundRect(ctx, -8, -12, 16, 24, 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = isStone ? '#42494f' : '#4a2b12'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-2.5, -11); ctx.lineTo(-2.5, 11); ctx.moveTo(2.5, -11); ctx.lineTo(2.5, 11); ctx.stroke();
      ctx.fillStyle = isStone ? '#2d3338' : '#3a4045';
      ctx.fillRect(-7.5, -7, 15, 2.5); ctx.fillRect(-7.5, 5, 15, 2.5);
      ctx.fillStyle = isStone ? '#cfd8e3' : '#f2c15a';
      ctx.beginPath(); ctx.arc(4.5, 0, 2, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'wood_floor': {
      ctx.fillStyle = '#8f6034'; ctx.strokeStyle = '#3b2410'; ctx.lineWidth = 1.5;
      roundRect(ctx, -11, -11, 22, 22, 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#5c3a1a'; ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(-11, -4); ctx.lineTo(11, -4); ctx.moveTo(-11, 4); ctx.lineTo(11, 4);
      ctx.moveTo(-2, -11); ctx.lineTo(-2, -4); ctx.moveTo(4, -4); ctx.lineTo(4, 4); ctx.moveTo(-3, 4); ctx.lineTo(-3, 11);
      ctx.stroke();
      break;
    }

    case 'stone_floor': {
      ctx.fillStyle = '#6c757d'; ctx.strokeStyle = '#2c3136'; ctx.lineWidth = 1.5;
      roundRect(ctx, -11, -11, 22, 22, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#858f98';
      ctx.fillRect(-9, -9, 8, 8); ctx.fillRect(1, -9, 8, 8);
      ctx.fillRect(-9, 1, 8, 8); ctx.fillRect(1, 1, 8, 8);
      break;
    }

    case 'wood_roof': {
      ctx.fillStyle = '#753b1e'; ctx.strokeStyle = '#2e1408'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -11, 22, 22, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#944e2b';
      ctx.fillRect(-9, -9, 18, 5); ctx.fillRect(-9, -2, 18, 5); ctx.fillRect(-9, 5, 18, 4);
      ctx.strokeStyle = '#47200e'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-11, -3); ctx.lineTo(11, -3); ctx.moveTo(-11, 4); ctx.lineTo(11, 4); ctx.stroke();
      break;
    }

    case 'stone_roof': {
      ctx.fillStyle = '#4c545c'; ctx.strokeStyle = '#1e2226'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -11, 22, 22, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#68737d';
      ctx.fillRect(-9, -9, 18, 5); ctx.fillRect(-9, -2, 18, 5); ctx.fillRect(-9, 5, 18, 4);
      ctx.strokeStyle = '#2e343a'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(-11, -3); ctx.lineTo(11, -3); ctx.moveTo(-11, 4); ctx.lineTo(11, 4); ctx.stroke();
      break;
    }

    case 'campfire': {
      ctx.fillStyle = '#6c767d'; ctx.strokeStyle = '#282d30'; ctx.lineWidth = 1.1;
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * Math.PI * 2;
        ctx.beginPath(); ctx.arc(Math.cos(a) * 9.5, Math.sin(a) * 9.5 + 2, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      }
      ctx.fillStyle = '#e86420';
      ctx.beginPath();
      ctx.moveTo(0, -11); ctx.quadraticCurveTo(8, -2, 5, 5); ctx.quadraticCurveTo(0, 8, -5, 5); ctx.quadraticCurveTo(-8, -2, 0, -11);
      ctx.fill();
      ctx.fillStyle = '#ffd15c';
      ctx.beginPath();
      ctx.moveTo(0, -6); ctx.quadraticCurveTo(4, 0, 2.5, 4); ctx.quadraticCurveTo(0, 6, -2.5, 4); ctx.quadraticCurveTo(-4, 0, 0, -6);
      ctx.fill();
      break;
    }

    case 'water_purifier': {
      // Cuve en pierre & cuivre/bois avec reservoir d'eau bleue et filtre a charbon
      ctx.fillStyle = '#48525c'; ctx.strokeStyle = '#1b2026'; ctx.lineWidth = 1.6;
      roundRect(ctx, -11, -11, 22, 22, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#256b96'; ctx.fillRect(-8, -8, 16, 8);
      ctx.fillStyle = '#5ee3ff'; ctx.fillRect(-6, -6, 12, 4);
      ctx.fillStyle = '#24272b'; ctx.fillRect(-7, 1, 14, 3);
      ctx.fillStyle = '#e86420'; ctx.fillRect(-5, 5, 10, 4);
      ctx.fillStyle = '#ffd15c'; ctx.fillRect(-3, 6, 6, 2.5);
      break;
    }

    case 'purifying_canteen': {
      // Gourde Purificatrice : affiche 2 vraies doses visuelles distinctes (pure = bleu vif, salee = vert-gris + sel, vide = sombre)
      const fr = slotData ? (slotData.fresh || 0) : 1;
      const sa = slotData ? (slotData.salt || 0) : 1;
      const doses = [];
      for (let k = 0; k < fr && doses.length < 2; k++) doses.push('fresh');
      for (let k = 0; k < sa && doses.length < 2; k++) doses.push('salt');
      while (doses.length < 2) doses.push('empty');

      ctx.fillStyle = '#d9b182'; ctx.strokeStyle = '#1d2d3a'; ctx.lineWidth = 1.4;
      ctx.fillRect(-3.4, -13, 6.8, 4.5); ctx.strokeRect(-3.4, -13, 6.8, 4.5);
      ctx.fillStyle = '#7a3f1a';
      roundRect(ctx, -11.5, -8, 23, 20.5, 7); ctx.fill(); ctx.stroke();
      // Cadre filtre cyan
      ctx.strokeStyle = '#5ee3ff'; ctx.lineWidth = 1.8;
      ctx.strokeRect(-9.5, -4, 19, 12.5);

      const drawDoseOrb = (ox, oy, state) => {
        if (state === 'fresh') {
          ctx.fillStyle = '#1ca8ff'; ctx.strokeStyle = '#0c3b66'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.arc(ox, oy, 4.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d6f7ff';
          ctx.beginPath(); ctx.arc(ox - 1.3, oy - 1.3, 1.4, 0, Math.PI * 2); ctx.fill();
        } else if (state === 'salt') {
          ctx.fillStyle = '#6f8a68'; ctx.strokeStyle = '#2d3b29'; ctx.lineWidth = 1.1;
          ctx.beginPath(); ctx.arc(ox, oy, 4.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          // Cristaux de sel blancs bien visibles
          ctx.fillStyle = '#f5f7f0';
          ctx.fillRect(ox - 2.1, oy - 1.8, 1.7, 1.7);
          ctx.fillRect(ox + 0.6, oy - 0.5, 1.6, 1.6);
          ctx.fillRect(ox - 1.0, oy + 1.0, 1.6, 1.6);
        } else {
          ctx.fillStyle = '#241811'; ctx.strokeStyle = '#120b07'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(ox, oy, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }
      };
      drawDoseOrb(-4.4, 2.2, doses[0]);
      drawDoseOrb(4.4, 2.2, doses[1]);
      break;
    }

    case 'canteen_empty':
    case 'canteen_salt':
    case 'canteen_full': {
      const full = itemId === 'canteen_full';
      const salt = itemId === 'canteen_salt';
      ctx.fillStyle = '#c49a6c'; ctx.strokeStyle = '#332011'; ctx.lineWidth = 1.3;
      ctx.fillRect(-2.5, -12, 5, 4); ctx.strokeRect(-2.5, -12, 5, 4);
      ctx.fillStyle = full ? '#784826' : (salt ? '#5e4e35' : '#63432c');
      ctx.beginPath(); ctx.arc(0, 2, 9.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#3b2210'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(-6, -5); ctx.lineTo(6, 9); ctx.stroke();
      ctx.fillStyle = full ? '#1ca8ff' : (salt ? '#6f8a68' : '#2e2016');
      ctx.strokeStyle = full ? '#0d3f6b' : (salt ? '#2b3827' : '#1a110b');
      ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.arc(0, 2, 4.7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (full) {
        ctx.fillStyle = '#d4f5ff'; ctx.beginPath(); ctx.arc(-1.4, 0.5, 1.6, 0, Math.PI * 2); ctx.fill();
      } else if (salt) {
        // Cristaux de sel blancs pour distinguer immediatement l'eau salee
        ctx.fillStyle = '#f5f7f0';
        ctx.fillRect(-2.3, 0.0, 1.8, 1.8);
        ctx.fillRect(0.8, 1.2, 1.7, 1.7);
        ctx.fillRect(-1.1, 3.0, 1.7, 1.7);
      }
      break;
    }

    case 'wheat_seed': {
      ctx.fillStyle = '#e0b848'; ctx.strokeStyle = '#5c4312'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(-3, 1, 4, 6, -0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.ellipse(4, 3, 3.5, 5, 0.35, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'wheat': {
      ctx.strokeStyle = '#caa032'; ctx.lineWidth = 2.2;
      ctx.beginPath(); ctx.moveTo(0, 11); ctx.lineTo(0, -10); ctx.stroke();
      ctx.fillStyle = '#f2c94c';
      for (const yOff of [-8, -4, 0, 4]) {
        ctx.beginPath(); ctx.ellipse(-3.5, yOff, 3.5, 2, -0.3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.ellipse(3.5, yOff, 3.5, 2, 0.3, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'flour': {
      ctx.fillStyle = '#d6c7ae'; ctx.strokeStyle = '#54432d'; ctx.lineWidth = 1.6;
      roundRect(ctx, -9, -7, 18, 17, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fbf6ec';
      ctx.beginPath(); ctx.ellipse(0, -6, 7.5, 4, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'bread': {
      ctx.fillStyle = '#c97e32'; ctx.strokeStyle = '#4f2c0d'; ctx.lineWidth = 1.8;
      roundRect(ctx, -11, -5, 22, 13, 6); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#8a4c18'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.moveTo(-4, -4); ctx.lineTo(-2, 4); ctx.moveTo(3, -4); ctx.lineTo(5, 4); ctx.stroke();
      break;
    }
    case 'cake': {
      ctx.fillStyle = '#e8c387'; ctx.strokeStyle = '#4d2e14'; ctx.lineWidth = 1.6;
      roundRect(ctx, -10, -2, 20, 11, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#fff6e5';
      roundRect(ctx, -10, -7, 20, 7, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e05252';
      ctx.beginPath(); ctx.arc(0, -9, 2.5, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'bucket_empty':
    case 'bucket_water':
    case 'milk_bucket': {
      const isWater = itemId === 'bucket_water';
      const isMilk = itemId === 'milk_bucket';
      ctx.strokeStyle = '#6c757d'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(0, -6, 8, Math.PI, 0); ctx.stroke();
      ctx.fillStyle = '#8d99a6'; ctx.strokeStyle = '#2b3036'; ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(-9, -5); ctx.lineTo(9, -5); ctx.lineTo(7, 10); ctx.lineTo(-7, 10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      if (isWater || isMilk) {
        ctx.fillStyle = isMilk ? '#f8f5ee' : '#4ea8de';
        ctx.fillRect(-7.2, -3.5, 14.4, 3.5);
      }
      break;
    }
    case 'watering_can': {
      const charges = slotData && typeof slotData.waterCharges === 'number' ? slotData.waterCharges : 0;
      const isFilled = charges > 0;
      ctx.fillStyle = isFilled ? '#4ea8de' : '#6c7a89';
      ctx.strokeStyle = isFilled ? '#153a54' : '#263038';
      ctx.lineWidth = 1.8;
      roundRect(ctx, -8, -4, 14, 13, 3); ctx.fill(); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(6, 2); ctx.lineTo(13, -6); ctx.lineTo(14, -4); ctx.lineTo(6, 5); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = isFilled ? '#bae6fd' : '#94a3b8'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.arc(-3, -4, 6, Math.PI, 0); ctx.stroke();
      if (isFilled) {
        ctx.fillStyle = '#bae6fd';
        ctx.fillRect(-5, -2.5, 8, 2.5);
      }
      break;
    }
    case 'wood_hoe':
    case 'stone_hoe':
    case 'flint_hoe':
    case 'iron_hoe': {
      const bladeCol = itemId.startsWith('wood_') ? '#b57c46'
        : itemId.startsWith('stone_') ? '#9aa3ad'
        : itemId.startsWith('flint_') ? '#5f6b7a' : '#d0dae4';
      const bladeDark = itemId.startsWith('wood_') ? '#7a4f28'
        : itemId.startsWith('stone_') ? '#6c757d'
        : itemId.startsWith('flint_') ? '#3c4654' : '#8a98a8';
      // Manche droit incline (style houe Minecraft)
      ctx.strokeStyle = '#3b2210'; ctx.lineWidth = 4.6;
      ctx.beginPath(); ctx.moveTo(-10, 11); ctx.lineTo(5, -6); ctx.stroke();
      ctx.strokeStyle = '#8b5a2b'; ctx.lineWidth = 2.6;
      ctx.beginPath(); ctx.moveTo(-10, 11); ctx.lineTo(5, -6); ctx.stroke();
      // Lame en equerre / L caracteristique d'une vraie houe
      ctx.fillStyle = bladeCol; ctx.strokeStyle = '#1f2429'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(2, -9);
      ctx.lineTo(12, -9);
      ctx.lineTo(12, -3);
      ctx.lineTo(8, -3);
      ctx.lineTo(7, -5);
      ctx.lineTo(1, -5);
      ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = bladeDark;
      ctx.fillRect(8, -5, 3, 1.5);
      break;
    }
    case 'iron_axe': {
      // Hache en Fer dans la meme DA que l'Epee en Fer : fer blanc pur eclatant + virole acier/or + manche travaille
      ctx.rotate(-0.7);
      // Manche gaine cuir + pommeau metallique
      ctx.fillStyle = '#5c381c'; ctx.strokeStyle = '#181412'; ctx.lineWidth = 1.5;
      ctx.fillRect(-14.5, -2.1, 21.5, 4.2); ctx.strokeRect(-14.5, -2.1, 21.5, 4.2);
      ctx.fillStyle = '#3b2414'; ctx.fillRect(-13.5, -1.8, 7.5, 3.6);
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(-15, 0, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Virole acier sombre + liseret dore
      ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
      ctx.fillRect(3.2, -3.4, 5.2, 6.8); ctx.strokeRect(3.2, -3.4, 5.2, 6.8);
      ctx.fillStyle = '#eab308'; ctx.fillRect(4.8, -2.6, 2.0, 5.2);
      // Fer de hache large BLANC eclatant avec tranchant argente
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(2.5, -3.2); ctx.lineTo(8.5, -3.5);
      ctx.quadraticCurveTo(13.8, -6.8, 12.2, -11.5);
      ctx.quadraticCurveTo(6.5, -12.6, 1.5, -8.5);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(3.2, -7.8); ctx.quadraticCurveTo(7.5, -10.8, 11.4, -10.4); ctx.lineTo(10.6, -7.2); ctx.closePath(); ctx.fill();
      // Contre-marteau arriere
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.3;
      ctx.fillRect(4.0, 3.2, 4.2, 3.4); ctx.strokeRect(4.0, 3.2, 4.2, 3.4);
      break;
    }
    case 'iron_pick': {
      // Pioche en Fer dans la meme DA que l'Epee en Fer : double pointe blanche pure + virole acier/or + pommeau
      ctx.rotate(-0.7);
      ctx.fillStyle = '#5c381c'; ctx.strokeStyle = '#181412'; ctx.lineWidth = 1.5;
      ctx.fillRect(-14.5, -2.1, 21.8, 4.2); ctx.strokeRect(-14.5, -2.1, 21.8, 4.2);
      ctx.fillStyle = '#3b2414'; ctx.fillRect(-13.5, -1.8, 7.5, 3.6);
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.arc(-15, 0, 2.6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Tete courbee en acier BLANC eclatant
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(4.2, -2.6);
      ctx.quadraticCurveTo(7.5, -8.5, 3.0, -13.4);
      ctx.quadraticCurveTo(10.5, -9.8, 10.6, 0);
      ctx.quadraticCurveTo(10.5, 9.8, 3.0, 13.4);
      ctx.quadraticCurveTo(7.5, 8.5, 4.2, 2.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Biseau argente + virole acier/or au centre
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(6.8, -1.5); ctx.quadraticCurveTo(9.2, -6.5, 5.2, -11.4); ctx.quadraticCurveTo(9.4, -7.2, 9.5, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
      ctx.fillRect(3.6, -3.5, 5.0, 7.0); ctx.strokeRect(3.6, -3.5, 5.0, 7.0);
      ctx.fillStyle = '#eab308'; ctx.fillRect(5.1, -2.4, 2.0, 4.8);
      break;
    }
    case 'wood_spear':
    case 'stone_spear':
    case 'flint_spear':
    case 'iron_spear': {
      // Vraies lances soignees : longue hampe affinee, ligature cuir/metal, pointe travaillée par materiau
      const isWood = itemId === 'wood_spear';
      const isStone = itemId === 'stone_spear';
      const isFlint = itemId === 'flint_spear';
      const isIron = itemId === 'iron_spear';
      const tipLight = isWood ? '#d49a5e' : (isStone ? '#b8c2cc' : (isFlint ? '#7a8899' : '#ffffff'));
      const tipDark = isWood ? '#8f5928' : (isStone ? '#76828e' : (isFlint ? '#3c4654' : '#cbd5e1'));
      ctx.rotate(-0.75);
      // Longue hampe affinee
      ctx.fillStyle = isIron ? '#4a2e18' : '#7c4d25';
      ctx.strokeStyle = '#24140a'; ctx.lineWidth = 1.4;
      ctx.fillRect(-16.5, -1.7, 23.0, 3.4); ctx.strokeRect(-16.5, -1.7, 23.0, 3.4);
      // Embout arriere
      ctx.fillStyle = isIron ? '#e2e8f0' : '#4a2e18';
      ctx.fillRect(-17.2, -2.0, 2.6, 4.0);
      // Ligature / collet sous la pointe
      ctx.fillStyle = isIron ? '#334155' : '#a16207';
      ctx.strokeStyle = '#181412'; ctx.lineWidth = 1.2;
      ctx.fillRect(4.0, -2.6, 3.2, 5.2); ctx.strokeRect(4.0, -2.6, 3.2, 5.2);
      if (isIron) { ctx.fillStyle = '#eab308'; ctx.fillRect(5.0, -2.2, 1.3, 4.4); }
      // Fer de lance en losange allonge avec arete centrale
      ctx.fillStyle = tipLight; ctx.strokeStyle = isIron ? '#334155' : '#1e242b'; ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(6.6, -2.2);
      ctx.lineTo(10.5, -4.4);
      ctx.lineTo(17.8, 0);
      ctx.lineTo(10.5, 4.4);
      ctx.lineTo(6.6, 2.2);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Facette inferieure ombree
      ctx.fillStyle = tipDark;
      ctx.beginPath();
      ctx.moveTo(6.8, 0); ctx.lineTo(17.2, 0); ctx.lineTo(10.5, 3.9); ctx.lineTo(6.8, 1.9);
      ctx.closePath(); ctx.fill();
      // Reflet central lumineux
      ctx.strokeStyle = isIron ? '#ffffff' : 'rgba(255,255,255,0.55)'; ctx.lineWidth = 1.1;
      ctx.beginPath(); ctx.moveTo(7.8, 0); ctx.lineTo(15.2, 0); ctx.stroke();
      break;
    }
    case 'chicken_raw':
    case 'chicken_cooked': {
      ctx.fillStyle = itemId === 'chicken_cooked' ? '#c46a2b' : '#e8a598';
      ctx.strokeStyle = '#4a2511'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 1, 9, 6.5, -0.25, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      break;
    }
    case 'feather': {
      ctx.fillStyle = '#f7f4ec'; ctx.strokeStyle = '#8b8374'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.ellipse(1, -1, 10, 4.5, -0.65, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#a89f91'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-7, 8); ctx.lineTo(7, -6); ctx.stroke();
      break;
    }
    case 'egg_raw':
    case 'egg_cooked': {
      ctx.fillStyle = itemId === 'egg_cooked' ? '#fff7dc' : '#f2e6cf';
      ctx.strokeStyle = '#6e583b'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 1, 7, 9.5, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      if (itemId === 'egg_cooked') {
        ctx.fillStyle = '#f59e0b';
        ctx.beginPath(); ctx.arc(0, 1.5, 4, 0, Math.PI * 2); ctx.fill();
      }
      break;
    }
    case 'book_item': {
      ctx.fillStyle = '#8f5934'; ctx.strokeStyle = '#381e0c'; ctx.lineWidth = 1.8;
      roundRect(ctx, -9, -11, 18, 22, 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f5ebd6';
      ctx.fillRect(-6, -8, 13, 16);
      break;
    }
    case 'iron_ore': {
      // Bloc de minerai de fer blanc-rose eclatant
      ctx.fillStyle = '#5a5f68'; ctx.strokeStyle = '#20242b'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-10, 3); ctx.lineTo(-7, -8); ctx.lineTo(3, -10);
      ctx.lineTo(10, -3); ctx.lineTo(8, 8); ctx.lineTo(-5, 9);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      for (const [ox, oy, orad] of [[-4, -3, 3.4], [4, -2, 3.0], [2, 4, 3.5], [-4, 4, 2.6]]) {
        ctx.fillStyle = '#e5b8c2';
        ctx.beginPath(); ctx.arc(ox, oy, orad, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fcebef';
        ctx.beginPath(); ctx.arc(ox - 0.7, oy - 0.7, orad * 0.56, 0, Math.PI * 2); ctx.fill();
      }
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(-5, -4, 2.0, 1.6); ctx.fillRect(2.5, 3, 2.0, 1.6);
      break;
    }
    case 'iron_ingot': {
      // Lingot de fer blanc pur / blanc brillant 3D biseaute
      ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.6;
      ctx.fillStyle = '#cbd5e1';
      ctx.beginPath(); ctx.moveTo(-11, 5); ctx.lineTo(-6, -1); ctx.lineTo(11, -1); ctx.lineTo(9, 7); ctx.lineTo(-9, 7); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath(); ctx.moveTo(-10, 3); ctx.lineTo(-6, -6); ctx.lineTo(9, -6); ctx.lineTo(11, 1); ctx.lineTo(-7, 3); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(9, -6); ctx.lineTo(11, 1); ctx.lineTo(9, 7); ctx.lineTo(7, 2); ctx.closePath();
      ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.beginPath(); ctx.moveTo(-5, -4.8); ctx.lineTo(6, -4.8); ctx.lineTo(4, -1.8); ctx.lineTo(-6, -1.8); ctx.closePath();
      ctx.fill();
      break;
    }
    case 'iron_sword': {
      // Epee en Fer bien distincte de l'epee en pierre : longue lame blanche eclatante + gorge + garde renforcee + pommeau travaille
      ctx.rotate(-0.7);
      ctx.fillStyle = '#3b2414'; ctx.strokeStyle = '#181412'; ctx.lineWidth = 1.5;
      ctx.fillRect(-14.5, -2.2, 8.2, 4.4); ctx.strokeRect(-14.5, -2.2, 8.2, 4.4);
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(-15, 0, 3.0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#334155'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-6.8, -9.8); ctx.lineTo(-3.2, -8.5); ctx.lineTo(-2.5, 0);
      ctx.lineTo(-3.2, 8.5); ctx.lineTo(-6.8, 9.8); ctx.lineTo(-7.6, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#eab308';
      ctx.fillRect(-6.2, -2.2, 2.8, 4.4);
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#334155'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-2.8, -4.6); ctx.lineTo(10.5, -3.6); ctx.lineTo(16.2, 0);
      ctx.lineTo(10.5, 3.6); ctx.lineTo(-2.8, 4.6);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#e2e8f0';
      ctx.beginPath(); ctx.moveTo(-2.4, 0.4); ctx.lineTo(10.5, 0.4); ctx.lineTo(15.2, 0); ctx.lineTo(10.5, 3.2); ctx.lineTo(-2.4, 4.1); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#94a3b8'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(-1.2, 0); ctx.lineTo(11.5, 0); ctx.stroke();
      break;
    }
    case 'eye_sword': {
      // Base d'Epee en Fer + Oeil de l'Eyeman incruste dans la garde/manche + lame bleu cyan lumineux
      ctx.rotate(-0.7);
      // Poignee sombre + pommeau cyan
      ctx.fillStyle = '#1e1b4b'; ctx.strokeStyle = '#090d16'; ctx.lineWidth = 1.5;
      ctx.fillRect(-14.5, -2.2, 8.2, 4.4); ctx.strokeRect(-14.5, -2.2, 8.2, 4.4);
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.4;
      ctx.beginPath(); ctx.arc(-15, 0, 3.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      // Grande lame BLEU CYAN lumineuse (meme silhouette puissante que l'Epee en Fer)
      ctx.fillStyle = '#38bdf8'; ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(-2.8, -4.8); ctx.lineTo(10.8, -3.8); ctx.lineTo(16.6, 0);
      ctx.lineTo(10.8, 3.8); ctx.lineTo(-2.8, 4.8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Reflet superieur blanc-cyan + gorge centrale eclatante
      ctx.fillStyle = '#bae6fd';
      ctx.beginPath(); ctx.moveTo(-2.4, -4.1); ctx.lineTo(10.6, -3.2); ctx.lineTo(15.4, 0); ctx.lineTo(10.6, -0.3); ctx.lineTo(-2.4, -0.3); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1.3;
      ctx.beginPath(); ctx.moveTo(-1.0, 0); ctx.lineTo(12.2, 0); ctx.stroke();
      // Garde croisee sombre renforcee
      ctx.fillStyle = '#1e293b'; ctx.strokeStyle = '#0f172a'; ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(-6.8, -10.2); ctx.lineTo(-3.0, -8.8); ctx.lineTo(-2.2, 0);
      ctx.lineTo(-3.0, 8.8); ctx.lineTo(-6.8, 10.2); ctx.lineTo(-7.8, 0);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      // Oeil de l'Eyeman incruste au coeur de la garde / manche
      ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.ellipse(-5.0, 0, 3.6, 4.4, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath(); ctx.arc(-5.0, 0, 2.3, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#090d16';
      ctx.beginPath(); ctx.ellipse(-5.0, 0, 0.9, 1.9, 0, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'iron_helmet': {
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.arc(0, -1, 10, Math.PI, 0);
      ctx.lineTo(10, 8); ctx.lineTo(4, 8); ctx.lineTo(4, 3);
      ctx.lineTo(-4, 3); ctx.lineTo(-4, 8); ctx.lineTo(-10, 8);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#1e293b';
      ctx.fillRect(-6, -2, 12, 3.2);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-2, -9.5, 4, 5.5);
      break;
    }
    case 'iron_chestplate': {
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-11, -7); ctx.lineTo(-5, -10); ctx.lineTo(0, -6); ctx.lineTo(5, -10); ctx.lineTo(11, -7);
      ctx.lineTo(9, 1); ctx.lineTo(7, 10); ctx.lineTo(-7, 10); ctx.lineTo(-9, 1);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = '#64748b'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.moveTo(0, -5); ctx.lineTo(0, 9); ctx.moveTo(-6, -1); ctx.lineTo(6, -1); ctx.stroke();
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-6, -6, 3, 4); ctx.fillRect(3, -6, 3, 4);
      break;
    }
    case 'iron_leggings': {
      ctx.fillStyle = '#cbd5e1'; ctx.strokeStyle = '#1e293b'; ctx.lineWidth = 1.7;
      ctx.beginPath();
      ctx.moveTo(-8, -10); ctx.lineTo(8, -10); ctx.lineTo(9, 10); ctx.lineTo(2.5, 10);
      ctx.lineTo(1.5, -2); ctx.lineTo(-1.5, -2); ctx.lineTo(-2.5, 10); ctx.lineTo(-9, 10);
      ctx.closePath(); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#64748b';
      ctx.fillRect(-8, -10, 16, 3);
      ctx.fillStyle = '#f8fafc';
      ctx.fillRect(-6.5, -4, 2.5, 11); ctx.fillRect(4, -4, 2.5, 11);
      break;
    }
    case 'eyeman_eye': {
      ctx.fillStyle = '#e0f2fe'; ctx.strokeStyle = '#0369a1'; ctx.lineWidth = 1.8;
      ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#0284c7';
      ctx.beginPath(); ctx.arc(0, 0, 5.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#0f172a';
      ctx.beginPath(); ctx.arc(0, 0, 2.3, 0, Math.PI * 2); ctx.fill();
      break;
    }
    case 'entity_chicken': {
      ctx.fillStyle = '#f8fafc'; ctx.strokeStyle = '#475569'; ctx.lineWidth = 1.6;
      ctx.beginPath(); ctx.ellipse(0, 1, 9, 7, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#ef4444'; ctx.fillRect(4, -8, 4, 3);
      ctx.fillStyle = '#f59e0b'; ctx.beginPath(); ctx.moveTo(8, -4); ctx.lineTo(12, -2.5); ctx.lineTo(8, -1); ctx.closePath(); ctx.fill();
      break;
    }
    case 'entity_eyeman': {
      ctx.fillStyle = '#1e1b4b'; ctx.strokeStyle = '#38bdf8'; ctx.lineWidth = 1.8;
      roundRect(ctx, -7, -11, 14, 22, 3); ctx.fill(); ctx.stroke();
      ctx.fillStyle = '#38bdf8';
      ctx.beginPath(); ctx.arc(0, -4, 4.2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = '#090d16'; ctx.beginPath(); ctx.arc(0, -4, 1.8, 0, Math.PI * 2); ctx.fill();
      break;
    }

    case 'big_canteen_0':
    case 'big_canteen_salt_1':
    case 'big_canteen_salt_2':
    case 'big_canteen_1':
    case 'big_canteen_2': {
      const isSalt = itemId.includes('salt');
      const level = (itemId === 'big_canteen_2' || itemId === 'big_canteen_salt_2') ? 2 : (itemId === 'big_canteen_1' || itemId === 'big_canteen_salt_1') ? 1 : 0;
      ctx.fillStyle = '#d9b182'; ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 1.4;
      ctx.fillRect(-3.2, -13, 6.4, 4.5); ctx.strokeRect(-3.2, -13, 6.4, 4.5);
      ctx.fillStyle = isSalt ? '#6e522f' : '#8c4b23';
      roundRect(ctx, -10.5, -8, 21, 20, 7); ctx.fill(); ctx.stroke();
      ctx.strokeStyle = isSalt ? '#a6b89e' : '#d9963b'; ctx.lineWidth = 1.6;
      ctx.strokeRect(-9, -4, 18, 12);

      const drawBigOrb = (ox, filled) => {
        if (!filled) {
          ctx.fillStyle = '#261810';
          ctx.beginPath(); ctx.arc(ox, 2, 3.6, 0, Math.PI * 2); ctx.fill();
          return;
        }
        if (isSalt) {
          ctx.fillStyle = '#6f8a68'; ctx.strokeStyle = '#2b3827'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(ox, 2, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#f5f7f0';
          ctx.fillRect(ox - 1.9, 0.3, 1.6, 1.6);
          ctx.fillRect(ox + 0.5, 1.8, 1.5, 1.5);
        } else {
          ctx.fillStyle = '#1ca8ff'; ctx.strokeStyle = '#0c3b66'; ctx.lineWidth = 1;
          ctx.beginPath(); ctx.arc(ox, 2, 3.8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
          ctx.fillStyle = '#d6f7ff';
          ctx.beginPath(); ctx.arc(ox - 1.1, 0.9, 1.3, 0, Math.PI * 2); ctx.fill();
        }
      };
      drawBigOrb(-4.0, level >= 1);
      drawBigOrb(4.0, level >= 2);
      break;
    }
  }

  ctx.restore();
}

export function drawHudIcon(canvas, type) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);

  if (type === 'hp') {
    ctx.fillStyle = '#fff5f2'; ctx.strokeStyle = '#47100c'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, 7);
    ctx.bezierCurveTo(-9, 1, -9, -7, -4, -7);
    ctx.bezierCurveTo(-1, -7, 0, -4, 0, -4);
    ctx.bezierCurveTo(0, -4, 1, -7, 4, -7);
    ctx.bezierCurveTo(9, -7, 9, 1, 0, 7);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'hunger') {
    ctx.rotate(-0.4);
    ctx.fillStyle = '#ede0d4'; ctx.strokeStyle = '#3d281a'; ctx.lineWidth = 1.4;
    ctx.fillRect(-8, -1.8, 7, 3.6); ctx.strokeRect(-8, -1.8, 7, 3.6);
    ctx.fillStyle = '#fff4e0';
    ctx.beginPath(); ctx.ellipse(2.5, 0, 6.2, 4.8, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (type === 'thirst') {
    ctx.fillStyle = '#e8f7ff'; ctx.strokeStyle = '#113354'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.bezierCurveTo(6.5, -1, 7, 7, 0, 7.5);
    ctx.bezierCurveTo(-7, 7, -6.5, -1, 0, -8);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'armor') {
    ctx.fillStyle = '#c98e57'; ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -7.5); ctx.lineTo(6.5, -5); ctx.lineTo(5.5, 2.5); ctx.quadraticCurveTo(0, 7.5, 0, 7.5);
    ctx.quadraticCurveTo(0, 7.5, -5.5, 2.5); ctx.lineTo(-6.5, -5);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (type === 'oxygen') {
    // Bulles d'air pour la barre d'oxygene
    ctx.fillStyle = 'rgba(130, 232, 255, 0.85)'; ctx.strokeStyle = '#0f3854'; ctx.lineWidth = 1.4;
    ctx.beginPath(); ctx.arc(-2, 2, 5.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(5, -4, 3.2, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.arc(-5, -5.5, 2.1, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(-3.6, 0.4, 1.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(4.2, -5, 1, 0, Math.PI * 2); ctx.fill();
  }

  ctx.restore();
}

export function drawDayNightClock(canvas, timeOfDay) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const r = w / 2 - 2;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2);

  const isNight = timeOfDay >= 0.72 && timeOfDay < 0.92;
  ctx.fillStyle = isNight ? '#15203b' : (timeOfDay >= 0.65 && timeOfDay < 0.72 ? '#8f4b2c' : '#2d6a9f');
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();

  ctx.save();
  ctx.beginPath(); ctx.arc(0, 0, r - 1, 0, Math.PI * 2); ctx.clip();

  // Mappe 0..0.72 (Jour+Crepuscule) sur la moitie haute de l'horloge et 0.72..1.0 (Nuit+Aube) sur la moitie basse
  let clockPhase;
  if (timeOfDay < 0.72) clockPhase = (timeOfDay / 0.72) * 0.5;
  else clockPhase = 0.5 + ((timeOfDay - 0.72) / 0.28) * 0.5;
  const angle = clockPhase * Math.PI * 2 - Math.PI;
  const sx = Math.cos(angle) * (r * 0.55);
  const sy = Math.sin(angle) * (r * 0.55);

  ctx.fillStyle = '#ffd15c';
  ctx.beginPath(); ctx.arc(sx, sy, 4.5, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#d8e6f5';
  ctx.beginPath(); ctx.arc(-sx, -sy, 4, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#15203b';
  ctx.beginPath(); ctx.arc(-sx + 1.8, -sy - 1, 3.2, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#382518';
  ctx.fillRect(-r, 4, r * 2, r);
  ctx.restore();

  ctx.strokeStyle = '#9c744c'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();
}

export function drawLogoEmblem(canvas, now = 0) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);
  ctx.save();
  ctx.translate(w / 2, h / 2 + 8);

  const pulse = 1 + Math.sin(now * 0.004) * 0.06;
  const grad = ctx.createRadialGradient(0, -6, 4, 0, -6, 42 * pulse);
  grad.addColorStop(0, 'rgba(245, 166, 73, 0.55)');
  grad.addColorStop(0.55, 'rgba(217, 90, 30, 0.22)');
  grad.addColorStop(1, 'rgba(217, 90, 30, 0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.arc(0, -6, 42 * pulse, 0, Math.PI * 2); ctx.fill();

  ctx.strokeStyle = '#291509'; ctx.lineWidth = 2.5;
  for (const ang of [-0.38, 0.38]) {
    ctx.save(); ctx.translate(0, 14); ctx.rotate(ang);
    ctx.fillStyle = '#6b4020';
    roundRect(ctx, -24, -4.5, 48, 9, 3); ctx.fill(); ctx.stroke();
    ctx.restore();
  }

  const sway = Math.sin(now * 0.007) * 3.5;
  ctx.fillStyle = '#d94d1a'; ctx.strokeStyle = '#3b1206'; ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(sway, -34);
  ctx.bezierCurveTo(22, -16, 20, 12, 0, 14);
  ctx.bezierCurveTo(-20, 12, -22, -16, sway, -34);
  ctx.closePath(); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#f59833';
  ctx.beginPath();
  ctx.moveTo(sway * 0.6, -22);
  ctx.bezierCurveTo(13, -8, 12, 10, 0, 12);
  ctx.bezierCurveTo(-12, 10, -13, -8, sway * 0.6, -22);
  ctx.closePath(); ctx.fill();

  ctx.fillStyle = '#fff0b3';
  ctx.beginPath();
  ctx.moveTo(sway * 0.3, -10);
  ctx.bezierCurveTo(6, -1, 6, 8, 0, 10);
  ctx.bezierCurveTo(-6, 8, -6, -1, sway * 0.3, -10);
  ctx.closePath(); ctx.fill();

  for (let i = 0; i < 4; i++) {
    const phase = ((now * 0.0011 + i * 0.27) % 1);
    const ex = Math.sin(now * 0.003 + i * 2.1) * 14;
    const ey = 4 - phase * 46;
    ctx.globalAlpha = 1 - phase;
    ctx.fillStyle = i % 2 === 0 ? '#ffd166' : '#ff7b33';
    ctx.fillRect(ex - 1.5, ey - 1.5, 3, 3);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

export function drawArmorPaperdoll(canvas, armor = {}) {
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  ctx.save();
  ctx.translate(w / 2, h / 2 + 12);
  const s = Math.min(w / 145, h / 195);
  ctx.scale(s, s);

  const glow = ctx.createRadialGradient(0, -10, 8, 0, -10, 74);
  glow.addColorStop(0, 'rgba(92, 145, 194, 0.16)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath(); ctx.arc(0, -10, 74, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath(); ctx.ellipse(0, 78, 38, 10, 0, 0, Math.PI * 2); ctx.fill();

  const hasHelmet = Boolean(armor?.helmet);
  const hasChest = Boolean(armor?.chestplate);
  const hasLegs = Boolean(armor?.leggings);
  const ironHelm = armor?.helmet?.id === 'iron_helmet';
  const ironChest = armor?.chestplate?.id === 'iron_chestplate';
  const ironLegs = armor?.leggings?.id === 'iron_leggings';
  const offhandTorch = armor?.offhand && (armor.offhand.id === 'torch' || armor.offhand.id === 'bone_torch') ? armor.offhand.id : null;

  ctx.fillStyle = '#5c361a'; ctx.strokeStyle = '#241206'; ctx.lineWidth = 2;
  roundRect(ctx, -27, -26, 54, 42, 7); ctx.fill(); ctx.stroke();

  const legGrad = ctx.createLinearGradient(-18, 22, 18, 72);
  if (hasLegs) {
    legGrad.addColorStop(0, '#965729');
    legGrad.addColorStop(1, '#5e3214');
  } else {
    legGrad.addColorStop(0, '#303b4a');
    legGrad.addColorStop(1, '#1f2733');
  }
  ctx.fillStyle = legGrad;
  ctx.strokeStyle = '#140e0a'; ctx.lineWidth = 2.2;
  roundRect(ctx, -17, 22, 15, 48, 5); ctx.fill(); ctx.stroke();
  roundRect(ctx, 2, 22, 15, 48, 5); ctx.fill(); ctx.stroke();

  if (hasLegs) {
    ctx.fillStyle = '#c98e57'; ctx.fillRect(-17, 22, 34, 6);
    ctx.fillStyle = '#ffd166'; ctx.fillRect(-4, 23, 8, 4);
    ctx.fillStyle = '#733e19'; ctx.strokeStyle = '#2b1608'; ctx.lineWidth = 1.4;
    roundRect(ctx, -16, 42, 13, 10, 3); ctx.fill(); ctx.stroke();
    roundRect(ctx, 3, 42, 13, 10, 3); ctx.fill(); ctx.stroke();
  }

  ctx.fillStyle = '#402614'; ctx.strokeStyle = '#170d06'; ctx.lineWidth = 2;
  roundRect(ctx, -19, 64, 17, 13, 4); ctx.fill(); ctx.stroke();
  roundRect(ctx, 2, 64, 17, 13, 4); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#5c381f';
  ctx.fillRect(-17, 66, 13, 3); ctx.fillRect(4, 66, 13, 3);

  ctx.strokeStyle = '#182430'; ctx.lineWidth = 2;
  ctx.fillStyle = '#e8b389';
  roundRect(ctx, -33, -4, 12, 28, 5); ctx.fill(); ctx.stroke();
  roundRect(ctx, 21, -4, 12, 28, 5); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#f0be97';
  ctx.beginPath(); ctx.arc(-27, 25, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.beginPath(); ctx.arc(27, 25, 6, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = hasChest ? '#8c5025' : '#355c7d';
  roundRect(ctx, -34, -27, 14, 24, 6); ctx.fill(); ctx.stroke();
  roundRect(ctx, 20, -27, 14, 24, 6); ctx.fill(); ctx.stroke();

  const shirtGrad = ctx.createLinearGradient(-20, -30, 20, 26);
  shirtGrad.addColorStop(0, '#46769e');
  shirtGrad.addColorStop(0.55, '#355c7d');
  shirtGrad.addColorStop(1, '#233f57');
  ctx.fillStyle = shirtGrad;
  ctx.strokeStyle = '#152533'; ctx.lineWidth = 2.2;
  roundRect(ctx, -20, -29, 40, 54, 7); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#e8b389';
  ctx.beginPath(); ctx.arc(0, -29, 9, 0, Math.PI); ctx.fill();
  ctx.strokeStyle = '#6b4223'; ctx.lineWidth = 3.2;
  ctx.beginPath(); ctx.moveTo(-13, -27); ctx.lineTo(-13, 18); ctx.moveTo(13, -27); ctx.lineTo(13, 18); ctx.stroke();

  if (hasChest) {
    const chestGrad = ctx.createLinearGradient(-21, -29, 21, 22);
    chestGrad.addColorStop(0, ironChest ? '#e2e8f0' : '#9c5c2c');
    chestGrad.addColorStop(0.5, ironChest ? '#cbd5e1' : '#7f461e');
    chestGrad.addColorStop(1, ironChest ? '#64748b' : '#5c3012');
    ctx.fillStyle = chestGrad;
    ctx.strokeStyle = '#241206'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-21, -28); ctx.lineTo(-9, -29); ctx.lineTo(0, -19); ctx.lineTo(9, -29); ctx.lineTo(21, -28);
    ctx.lineTo(22, 22); ctx.lineTo(-22, 22); ctx.closePath();
    ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d49a62'; ctx.lineWidth = 2.2;
    ctx.beginPath(); ctx.moveTo(-19, -2); ctx.lineTo(19, -2); ctx.moveTo(0, -18); ctx.lineTo(0, 20); ctx.stroke();
    ctx.fillStyle = '#ffd166'; ctx.strokeStyle = '#3b2408'; ctx.lineWidth = 1.2;
    ctx.fillRect(-4, -6, 8, 8); ctx.strokeRect(-4, -6, 8, 8);
  }

  ctx.fillStyle = '#dda47a';
  ctx.fillRect(-5, -38, 10, 11);

  const faceGrad = ctx.createRadialGradient(-4, -56, 3, 0, -52, 20);
  faceGrad.addColorStop(0, '#fad1b0');
  faceGrad.addColorStop(1, '#dfa47a');
  ctx.fillStyle = faceGrad;
  ctx.strokeStyle = '#3b2213'; ctx.lineWidth = 2.2;
  ctx.beginPath(); ctx.arc(0, -52, 18, 0, Math.PI * 2); ctx.fill(); ctx.stroke();

  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.ellipse(-6.5, -51, 3.2, 2.3, 0, 0, Math.PI * 2); ctx.ellipse(6.5, -51, 3.2, 2.3, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#1f1610';
  ctx.beginPath(); ctx.arc(-6, -51, 1.7, 0, Math.PI * 2); ctx.arc(6, -51, 1.7, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#4a2c18'; ctx.lineWidth = 1.6;
  ctx.beginPath(); ctx.moveTo(-10, -56); ctx.lineTo(-3.5, -55.5); ctx.moveTo(3.5, -55.5); ctx.lineTo(10, -56); ctx.stroke();
  ctx.strokeStyle = '#9c6348'; ctx.lineWidth = 1.4;
  ctx.beginPath(); ctx.arc(0, -44, 4, 0.15, Math.PI - 0.15); ctx.stroke();

  if (hasHelmet) {
    const helmGrad = ctx.createLinearGradient(-19, -72, 19, -46);
    helmGrad.addColorStop(0, ironHelm ? '#e2e8f0' : '#a36030');
    helmGrad.addColorStop(1, ironHelm ? '#64748b' : '#633414');
    ctx.fillStyle = helmGrad;
    ctx.strokeStyle = '#241206'; ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(0, -54, 20, Math.PI, 0);
    ctx.lineTo(20, -44); ctx.lineTo(13, -44); ctx.lineTo(13, -55);
    ctx.lineTo(-13, -55); ctx.lineTo(-13, -44); ctx.lineTo(-20, -44);
    ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.strokeStyle = '#d99e66'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, -54, 15.5, Math.PI + 0.28, -0.28); ctx.stroke();
  } else {
    ctx.fillStyle = '#3d2618'; ctx.strokeStyle = '#1f120a'; ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(0, -55, 18.5, Math.PI * 0.96, Math.PI * 2.04);
    ctx.quadraticCurveTo(8, -61, 0, -58);
    ctx.quadraticCurveTo(-9, -62, -18, -53);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  if (offhandTorch) {
    ctx.save();
    ctx.translate(31, 14);
    ctx.rotate(0.22);
    ctx.fillStyle = offhandTorch === 'bone_torch' ? '#ebe4d3' : '#7a4a21';
    ctx.strokeStyle = '#241206'; ctx.lineWidth = 1.6;
    ctx.fillRect(-3, -18, 6, 30); ctx.strokeRect(-3, -18, 6, 30);
    ctx.fillStyle = '#ff7b29';
    ctx.beginPath(); ctx.arc(0, -21, 7, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#ffe066';
    ctx.beginPath(); ctx.arc(0, -22, 3.8, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  ctx.restore();
}

export function drawWaypointIcon(ctx, iconId, size = 18, color = '#ffd166') {
  ctx.save();
  const s = size / 24;
  ctx.scale(s, s);
  ctx.fillStyle = color;
  ctx.strokeStyle = '#140f0c';
  ctx.lineWidth = 2;

  if (iconId === 'skull') {
    ctx.beginPath(); ctx.arc(0, -2, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillRect(-4.5, 3, 9, 5); ctx.strokeRect(-4.5, 3, 9, 5);
    ctx.fillStyle = '#140f0c';
    ctx.beginPath(); ctx.arc(-3, -2, 2, 0, Math.PI * 2); ctx.arc(3, -2, 2, 0, Math.PI * 2); ctx.fill();
  } else if (iconId === 'sword') {
    ctx.rotate(-Math.PI / 4);
    ctx.fillRect(-2, -10, 4, 15); ctx.strokeRect(-2, -10, 4, 15);
    ctx.fillRect(-6, 3, 12, 3); ctx.strokeRect(-6, 3, 12, 3);
    ctx.fillRect(-1.8, 6, 3.6, 5);
  } else if (iconId === 'home') {
    ctx.beginPath(); ctx.moveTo(0, -10); ctx.lineTo(10, -1); ctx.lineTo(7, -1); ctx.lineTo(7, 9); ctx.lineTo(-7, 9); ctx.lineTo(-7, -1); ctx.lineTo(-10, -1); ctx.closePath();
    ctx.fill(); ctx.stroke();
  } else if (iconId === 'chest') {
    ctx.fillRect(-9, -7, 18, 14); ctx.strokeRect(-9, -7, 18, 14);
    ctx.fillStyle = '#140f0c'; ctx.fillRect(-9, -1, 18, 2.5);
    ctx.fillStyle = '#fff'; ctx.fillRect(-2, -2, 4, 4.5);
  } else if (iconId === 'tree') {
    ctx.beginPath(); ctx.moveTo(0, -11); ctx.lineTo(9, 3); ctx.lineTo(-9, 3); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#6b4223'; ctx.fillRect(-2.5, 3, 5, 7); ctx.strokeRect(-2.5, 3, 5, 7);
  } else if (iconId === 'pick') {
    ctx.rotate(-Math.PI / 4);
    ctx.fillRect(-1.8, -6, 3.6, 17); ctx.strokeRect(-1.8, -6, 3.6, 17);
    ctx.beginPath(); ctx.moveTo(-9, -4); ctx.quadraticCurveTo(0, -11, 9, -4); ctx.lineTo(7, -1); ctx.quadraticCurveTo(0, -6, -7, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (iconId === 'flag') {
    ctx.fillRect(-6, -10, 2.6, 20); ctx.strokeRect(-6, -10, 2.6, 20);
    ctx.beginPath(); ctx.moveTo(-3.4, -10); ctx.lineTo(9, -6); ctx.lineTo(-3.4, -1); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else {
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 === 0 ? 10 : 4.5;
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
      else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
    }
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}
