const endlessMode = new URLSearchParams(location.search).get('mode') === 'endless';
const roundResults = (() => {
  const panel = document.getElementById('leaderboard-panel');
  const list = document.getElementById('leaderboard-entries');
  const empty = document.getElementById('leaderboard-empty');
  const current = document.getElementById('current-streak');
  const slug = location.pathname.split('/').pop();
  const preview = new URLSearchParams(location.search).has('preview');
  if (endlessMode && slug === 'crossy-roads.html') {
    Object.assign(list.dataset, {order:'highest', unit:'row', plural:'rows', recordVersion:'continuous'});
    delete list.dataset.limit;
    panel.querySelector('.leaderboard-metric').textContent = 'Most rows crossed';
  }
  if (endlessMode && slug === 'minesweeper.html') {
    Object.assign(list.dataset, {order:'highest', unit:'board', plural:'boards'});
    panel.querySelector('.leaderboard-metric').textContent = 'Most boards cleared';
  }
  if (endlessMode && slug === 'pulse-run.html') {
    Object.assign(list.dataset, {unit:'meter', plural:'meters'});
    panel.querySelector('.leaderboard-metric').textContent = 'Farthest distance';
  }
  if (!preview) {
    const modeLink = document.createElement('a');
    modeLink.className = 'mode-selector';
    const modeUrl = new URL(location.href);
    if (endlessMode) modeUrl.searchParams.delete('mode');
    else modeUrl.searchParams.set('mode', 'endless');
    modeLink.href = modeUrl.href;
    modeLink.textContent = endlessMode ? 'Switch to Standard' : 'Play Endless';
    document.querySelector('.game-actions, .wings-controls').append(modeLink);
    if (endlessMode) panel.querySelector('summary').textContent =
      panel.querySelector('summary').textContent.replace('Session Records', 'Endless Records');
  }
  const unit = list.dataset.unit;
  const key = (current ? 'little-arcade-streaks-v4:' : 'little-arcade-scores-v4:') + slug;
  const storageKey = key + (list.dataset.recordVersion ? ':' + list.dataset.recordVersion : '') + (endlessMode ? ':endless' : '');
  const boardLimit = Number(list.dataset.limit);
  const limit = boardLimit || 8;
  const username = cleanName(new URLSearchParams(location.hash.slice(1)).get('player'));
  const fastest = list.dataset.order === 'fastest';

  function cleanName(value) {
    return typeof value === 'string' ? value.trim().slice(0, 24) || 'Guest' : 'Guest';
  }

  function compare(a, b) {
    const timeA = Number.isFinite(a.elapsed) && a.elapsed >= 0 ? a.elapsed : Infinity;
    const timeB = Number.isFinite(b.elapsed) && b.elapsed >= 0 ? b.elapsed : Infinity;
    if (fastest) return timeA === timeB ? a.value - b.value : timeA - timeB;
    return b.value - a.value || (timeA === timeB ? 0 : timeA - timeB);
  }

  function read() {
    if (!preview || window.parent !== window) {
      try { return JSON.parse(localStorage.getItem(storageKey)); } catch {}
    }
    return null;
  }

  function write(value) {
    try { localStorage.setItem(storageKey, JSON.stringify(value)); } catch {}
  }

  const dateFormat = new Intl.DateTimeFormat(undefined, {month:'short', day:'numeric', year:'numeric'});

  function usernameKey(value) {
    return cleanName(value).normalize('NFKC').toLowerCase();
  }

  function bestPerUsername(entries) {
    const seen = new Set();
    return entries.filter(entry => {
      const name = usernameKey(entry.username);
      if (seen.has(name)) return false;
      seen.add(name);
      return true;
    }).slice(0, limit);
  }

  function rankedScores(saved) {
    if (!Array.isArray(saved)) return [];
    return bestPerUsername(saved
      .map(entry => typeof entry === 'number' ? {value:entry, at:null} : entry)
      .filter(entry => entry && Number.isFinite(entry.value) && entry.value >= 0)
      .sort(compare));
  }

  function formatElapsed(ms) {
    const tenths = Math.floor(ms / 100);
    const minutes = Math.floor(tenths / 600);
    const seconds = String(Math.floor(tenths / 10) % 60).padStart(2, '0');
    return minutes + ':' + seconds + '.' + (tenths % 10);
  }

  function scoreEntries(scores) {
    return scores.map(({value, at, elapsed, username}) => {
      const score = value + ' ' + (value === 1 ? unit : list.dataset.plural);
      const time = Number.isFinite(elapsed) && elapsed >= 0 ? formatElapsed(elapsed) : '';
      return {
        at,
        username:cleanName(username),
        text:time ? (fastest ? time + ' · ' + score : score + ' in ' + time) : score
      };
    });
  }

  function rankedStreaks(saved, unique = true) {
    const entries = Array.isArray(saved) ? saved : ['X', 'O'].map(player => ({
      player, value:saved?.[player], at:saved?.[player + 'Date'], username:'Guest'
    }));
    const ranked = entries.filter(entry => entry && ['X', 'O'].includes(entry.player) &&
      Number.isFinite(entry.value) && entry.value > 0)
      .sort((a, b) => b.value - a.value);
    return unique ? bestPerUsername(ranked) : ranked;
  }

  function streakEntries(entries) {
    return entries.map(({player, value, at, username}) => ({
      at,
      username:cleanName(username),
      text:'Player ' + player + ' · ' + value + (value === 1 ? ' win' : ' wins')
    }));
  }

  if (preview && window.parent !== window) {
    window.addEventListener('message', event => {
      const localFile = location.protocol === 'file:';
      const trustedOrigin = localFile ? ['null', 'file://'].includes(event.origin) : event.origin === location.origin;
      if (event.source !== window.parent || !trustedOrigin) return;
      if (event.data?.type === 'arcade-demo') {
        window.setArcadeDemo?.(event.data.active === true);
        return;
      }
      if (event.data?.type !== 'arcade-records-request') return;
      const saved = read();
      const entries = current ? streakEntries(rankedStreaks(saved)) : scoreEntries(rankedScores(saved));
      const metric = panel.querySelector('.leaderboard-metric').textContent;
      event.source.postMessage(
        {type:'arcade-records', endless:endlessMode, metric, entries:entries.slice(0, boardLimit || 5)},
        localFile ? '*' : location.origin
      );
    });
  }

  if (!preview) {
    window.addEventListener('pageshow', event => {
      // Re-entering through the back/forward cache starts a fresh game session.
      if (event.persisted) location.reload();
    });
  }

  function show(entries) {
    list.replaceChildren(...entries.map(value => {
      const item = document.createElement('li');
      const date = Number.isFinite(value.at) ? new Date(value.at) : null;
      const hasDate = date && Number.isFinite(date.getTime());
      const label = document.createElement(hasDate ? 'time' : 'span');
      label.className = 'leaderboard-date';
      label.textContent = hasDate ? dateFormat.format(date) : 'Date unavailable';
      if (hasDate) label.dateTime = date.toISOString();
      const result = document.createElement('span');
      const player = document.createElement('strong');
      player.textContent = value.username;
      result.textContent = value.text;
      item.append(player, result, label);
      return item;
    }));
    empty.hidden = entries.length > 0;
  }

  if (current) {
    const streak = {X:0, O:0, XDate:null, ODate:null, winner:null, count:0};

    function saveBest(player) {
      const records = rankedStreaks(read());
      const existing = records.find(record => usernameKey(record.username) === usernameKey(username));
      if (existing && existing.value >= streak[player]) return;
      const entry = {player, value:streak[player], at:streak[player + 'Date'], username};
      write(rankedStreaks([...records.filter(record => record !== existing), entry]));
    }
    function showStreaks() {
      const entries = ['X', 'O'].map(player => ({
        player, value:streak[player], at:streak[player + 'Date'], username
      }));
      show(streakEntries(rankedStreaks(entries, false)));
      current.textContent = streak.winner
        ? 'Current streak · ' + streak.winner + ' has ' + streak.count + (streak.count === 1 ? ' win' : ' wins')
        : 'No active streak';
    }
    showStreaks();
    return {
      save(winner) {
        if (preview) return;
        if (winner === 'X' || winner === 'O') {
          streak.count = streak.winner === winner ? streak.count + 1 : 1;
          if (streak.count > streak[winner]) {
            streak[winner] = streak.count;
            streak[winner + 'Date'] = Date.now();
            saveBest(winner);
          }
          streak.winner = winner;
        } else {
          streak.winner = null;
          streak.count = 0;
        }
        showStreaks();
      }
    };
  }

  let scores = [];
  show(scoreEntries(boardLimit ? scores.slice(0, boardLimit) : scores));
  return {
    save(value, elapsed) {
      if (preview || !Number.isFinite(value) || value < 0) return;
      const entry = {value, at:Date.now(), username};
      if (Number.isFinite(elapsed) && elapsed >= 0) entry.elapsed = elapsed;
      scores = [...scores, entry].sort(compare);
      write(rankedScores([...rankedScores(read()), entry]));
      show(scoreEntries(boardLimit ? scores.slice(0, boardLimit) : scores));
    }
  };
})();