if (new URLSearchParams(location.search).has('preview')) {
  document.body.classList.add('game-preview');
  document.body.inert = true;
}
 
const fullscreenButton = document.getElementById('fullscreen-toggle');
const fullscreenGame = document.getElementById('fullscreen-game') || document.getElementById('play');
const fullscreenKey = document.body.dataset.game === 'block-drop' ? 'g' : 'f';

function updateFullscreenButton() {
  const expanded = document.fullscreenElement === fullscreenGame || fullscreenGame.classList.contains('expanded-game');
  fullscreenButton.textContent = expanded ? 'Exit fullscreen' : 'Fullscreen';
  fullscreenButton.setAttribute('aria-pressed', String(expanded));
}

function expandInPage(expanded) {
  fullscreenGame.classList.toggle('expanded-game', expanded);
  document.body.classList.toggle('game-expanded', expanded);
  updateFullscreenButton();
}

async function toggleFullscreen(event) {
  if (event.detail > 0) fullscreenButton.blur();
  if (document.fullscreenElement === fullscreenGame) {
    await document.exitFullscreen();
  } else if (fullscreenGame.classList.contains('expanded-game')) {
    expandInPage(false);
  } else {
    try {
      if (!fullscreenGame.requestFullscreen) {
        expandInPage(true);
        return;
      }
      await fullscreenGame.requestFullscreen();
    } catch {
      expandInPage(true);
    }
  }
}
fullscreenButton.addEventListener('click', toggleFullscreen);
document.addEventListener('fullscreenchange', updateFullscreenButton);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && fullscreenGame.classList.contains('expanded-game')) expandInPage(false);
  if (event.defaultPrevented || event.repeat || event.ctrlKey || event.altKey || event.metaKey ||
      document.body.classList.contains('game-preview') ||
      event.target.closest?.('input, textarea, select, [contenteditable]:not([contenteditable="false"])')) return;
  const key = event.key.toLowerCase();
  if (key === 'r' && !event.shiftKey) {
    event.preventDefault();
    const restart = document.getElementById('restart') || document.getElementById('start');
    restart?.click();
  } else if (key === fullscreenKey) {
    event.preventDefault();
    toggleFullscreen(event);
  }
});
updateFullscreenButton();
fullscreenButton.setAttribute('aria-keyshortcuts', fullscreenKey.toUpperCase());

(document.getElementById('restart') || document.getElementById('start'))?.setAttribute('aria-keyshortcuts', 'R');
