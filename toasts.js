import { drawItemSprite } from './sprites.js';
import { dom } from './state.js';

export function showGameToast(kicker, title, spriteId, isAch = false) {
  const toast = document.createElement('div');
  toast.className = 'game-toast' + (isAch ? ' ach-toast' : '');

  const icon = document.createElement('canvas');
  icon.width = 48; icon.height = 48; icon.className = 'toast-icon';
  drawItemSprite(icon.getContext('2d'), spriteId || 'bestiary', 48);
  toast.appendChild(icon);

  const textWrap = document.createElement('div');
  textWrap.innerHTML = `<div class="toast-text-kicker">${kicker}</div><div class="toast-text-title">${title}</div>`;
  toast.appendChild(textWrap);

  dom.toastContainer.appendChild(toast);
  while (dom.toastContainer.children.length > 3) dom.toastContainer.firstChild.remove();

  setTimeout(() => {
    toast.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(-32px)';
    setTimeout(() => toast.remove(), 380);
  }, 4000);
}
