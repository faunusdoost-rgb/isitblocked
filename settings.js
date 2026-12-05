(() => {
  const params = new URLSearchParams(location.search);
  const profile = new URLSearchParams(location.hash.slice(1));
  const systemDark = matchMedia('(prefers-color-scheme: dark)');
  const validThemes = ['light', 'dark', 'system'];
  function read(key) {
    try { return localStorage.getItem(key); } catch { return null; }
  }
  function write(key, value) {
    try { localStorage.setItem(key, value); } catch {}
  }

  const themeKey = 'little-arcade-theme';
  const demosKey = 'little-arcade-hover-demos';
  const usernameKey = 'little-arcade-username';
  const requestedTheme = params.get('theme');
  const savedTheme = read(themeKey);
  const preview = params.has('preview');
  let theme = preview && validThemes.includes(requestedTheme) ? requestedTheme
    : validThemes.includes(savedTheme) ? savedTheme
    : validThemes.includes(requestedTheme) ? requestedTheme : 'light';
  const requestedDemos = params.get('demos');
  let demos = (read(demosKey) ?? requestedDemos) !== 'off';
  const player = profile.get('player');
  const savedPlayer = read(usernameKey);

  function applyTheme() {
    const dark = theme === 'dark' || (theme === 'system' && systemDark.matches);
    document.documentElement.dataset.arcadeTheme = dark ? 'dark' : 'light';
  }
  applyTheme();
  systemDark.addEventListener('change', applyTheme);

  function link(path, username) {
    const url = new URL(path, location.href);
    url.searchParams.set('theme', theme);
    url.searchParams.set('demos', demos ? 'on' : 'off');
    if (username !== undefined) url.hash = new URLSearchParams({player:username}).toString();
    return url.href;
  }

  window.arcadeSettings = {
    link,
    get demos() { return demos; },
    username: savedPlayer ?? (player ?? '').trim().slice(0, 24)
  };

  function updateBackLinks(username) {
    for (const anchor of document.querySelectorAll('a[data-return-games],a[href="index.html"]')) {
      anchor.dataset.returnGames = '';
      anchor.href = link('index.html', username);
    }
  }
  updateBackLinks(player === null ? undefined : window.arcadeSettings.username);
  for (const anchor of document.querySelectorAll('a[data-arcade-link]')) {
    anchor.href = link(anchor.getAttribute('href'), player === null ? undefined : window.arcadeSettings.username);
  }

  const quickTheme = document.querySelector('[data-arcade-theme-choice]');
  if (quickTheme) {
    quickTheme.value = theme;
    quickTheme.addEventListener('change', () => {
      theme = quickTheme.value;
      write(themeKey, theme);
      applyTheme();
      const current = new URL(location.href);
      current.searchParams.set('theme', theme);
      try { history.replaceState(null, '', current.href); } catch {}
      for (const anchor of document.querySelectorAll('a[href]')) {
        const target = new URL(anchor.href);
        if (target.searchParams.has('theme') && target.pathname.endsWith('.html')) {
          target.searchParams.set('theme', theme);
          anchor.href = target.href;
        }
      }
    });
  }

  const form = document.getElementById('arcade-settings-form');
  if (!form) return;
  const themeChoice = form.elements.theme;
  const demoChoice = form.elements.demos;
  const username = form.elements.username;
  themeChoice.value = theme;
  demoChoice.checked = demos;
  username.value = window.arcadeSettings.username;
  function save() {
    theme = themeChoice.value;
    demos = demoChoice.checked;
    write(themeKey, theme);
    write(demosKey, demos ? 'on' : 'off');
    write(usernameKey, username.value.trim());
    applyTheme();
    updateBackLinks(username.value.trim());
    try { history.replaceState(null, '', link('settings.html', username.value.trim())); } catch {}
    document.getElementById('settings-status').textContent = 'Settings saved';
  }
  updateBackLinks(username.value.trim());
  form.addEventListener('submit', event => {event.preventDefault(); save();});
  form.addEventListener('change', save);
})();
