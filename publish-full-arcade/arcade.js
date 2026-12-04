const games = [
  ['Flappy Bird', '◒', 'Flap through the gaps.', '#8cead4'],
  ['Block Drop', '▥', 'Rotate blocks and clear rows.', '#93e5fc', blockDrop],
  ['Geometry Run', '↗', 'Jump through a neon obstacle course.', '#81f5e4', pulseRun],
  ['Snake', '▧', 'Eat apples and grow.', '#82e9bd', snake],
  ['Pac', '◆', 'Collect dots and dodge rivals.', '#9af5db', mazeMunch],
  ['Crossy Roads', '◆', 'Cross roads, rivers, and traffic.', '#c5afff', crossyRoads],
  ['Paddle Ball', '●', 'Keep the comet in play.', '#f9d88b', rally],
  ['Minesweeper', '✹', 'Uncover safe tiles and flag mines.', '#a7dfef', minesweeper],
  ['Chess', '♞', 'Play with a friend or against the computer.', '#e5bc87']
];

const find = (id) => document.getElementById(id);
const stage = find('stage');
let session;
let demoPlaying = false;

function installGameDemo(slug, start) {
  let inputTimer;
  let replayTimer;
  const sequences = {
    'block-drop': ['ArrowLeft','f',' ','ArrowRight',' ','ArrowRight','ArrowUp',' '],
    'neon-snake': ['ArrowRight','ArrowDown','ArrowLeft','ArrowUp','ArrowRight'],
    'maze-munch': ['ArrowUp','ArrowLeft','ArrowDown','ArrowRight','ArrowUp','ArrowRight'],
    'crossy-roads': ['ArrowUp','ArrowUp','ArrowLeft','ArrowUp','ArrowRight','ArrowUp'],
    'pulse-run': [' ']
  };

  function play() {
    clearInterval(inputTimer);
    resetGame(start);
    stage.querySelector(':scope > button')?.click();
    let step = 0;
    const keys = sequences[slug];
    if (slug === 'minesweeper') stage.querySelectorAll('.grid button')[40]?.click();
    inputTimer = setInterval(() => {
      if (keys) {
        const key = keys[step++ % keys.length];
        window.dispatchEvent(new KeyboardEvent('keydown', {key, bubbles:true}));
      } else if (slug === 'minesweeper') {
        const hidden = stage.querySelectorAll('.grid button[aria-label$=", Hidden"]:not(:disabled)');
        hidden[Math.floor(hidden.length * 0.48)]?.click();
      } else {
        const canvas = stage.querySelector('canvas');
        const bounds = canvas.getBoundingClientRect();
        canvas.dispatchEvent(new PointerEvent('pointermove', {
          clientX:bounds.left + bounds.width * (0.5 + Math.sin(step++ * 0.25) * 0.42)
        }));
      }
    }, slug === 'pulse-run' ? 890 : slug === 'comet-rally' ? 85 : 440);
  }

  window.setArcadeDemo = active => {
    if (demoPlaying === active) return;
    demoPlaying = active;
    clearInterval(inputTimer);
    clearInterval(replayTimer);
    if (active) {
      play();
      replayTimer = setInterval(play, 6500);
    } else resetGame(start);
  };
}



const say = (value) => { find('status').textContent = value; };
const random = (limit) => Math.floor(Math.random() * limit);
function shuffle(items) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = random(i + 1);
    [items[i], items[j]] = [items[j], items[i]];
  }
  return items;
}

const themes = [
  ['little-wings', '#8cead4', '#315451', '#152f34', 'Georgia'],
  ['block-drop', '#93e5fc', '#38467b', '#172244', 'system-ui'],
  ['pulse-run', '#81f5e4', '#444487', '#182354', 'system-ui'],
  ['neon-snake', '#82e9bd', '#285446', '#112824', 'monospace'],
  ['maze-munch', '#9af5db', '#3d4b82', '#1a2549', 'system-ui'],
  ['crossy-roads', '#c5afff', '#4f3a79', '#20182f', 'system-ui'],
  ['comet-rally', '#f9d88b', '#675237', '#292331', 'monospace'],
  ['minesweeper', '#a7dfef', '#334b75', '#192d4d', 'system-ui'],
  ['chess', '#e5bc87', '#927050', '#47301f', 'system-ui']
];

function gameUrl(index) {
  return index === 0 ? 'little-wings.html' : themes[index][0] + '.html';
}

function applyTheme(element, index) {
  const [slug, accent, mid, dark, font] = themes[index];
  element.dataset.game = slug;
  for (const [key, value] of Object.entries({accent, mid, dark, font})) {
    element.style.setProperty('--' + key, value);
  }
}

function gameIcon(slug, color) {
  const canvas = document.createElement('canvas');
  canvas.className = 'game-icon';
  canvas.width = 480;
  canvas.height = 288;
  const ctx = canvas.getContext('2d');
  ctx.scale(4, 4);
  ctx.fillStyle = color;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  const box = (x, y, w, h, radius = 2) => {
    ctx.beginPath(); ctx.roundRect(x, y, w, h, radius); ctx.fill();
  };
  const disk = (x, y, r) => {
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  };
  const path = value => ctx.fill(new Path2D(value), 'evenodd');
  const line = (value, width) => {
    ctx.lineWidth = width; ctx.stroke(new Path2D(value));
  };

  switch (slug) {
    case 'little-wings':
      path('M16 31 L24 29 C22 18 33 11 46 13 C55 14 60 20 61 24 L72 28 Q74 30 71 32 L61 35 C55 49 35 54 26 42 L15 39 Q12 37 16 31 Z M47 23 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z M31 32 Q41 25 49 31 Q39 39 32 38 Q29 36 31 32 Z');
      box(75, 41, 27, 8, 2); box(79, 48, 19, 16, 1);
      break;
    case 'block-drop':
      for (const [x,y] of [[42,10],[55,10],[68,10],[55,23],[29,43],[42,43],[42,56],[55,56],[68,43],[81,43],[68,56],[81,56]]) {
        box(x,y,11,11,1.6);
      }
      break;
    case 'pulse-run':
      path('M29 27 Q28 25 30 23 L42 11 Q44 9 46 11 L58 23 Q60 25 58 27 L46 39 Q44 41 42 39 Z M40 25 L44 21 L48 25 L44 29 Z M62 59 L75 38 L88 59 Z M85 59 L97 43 L109 59 Z');
      line('M13 26 H24 M18 34 H29 M14 63 H110',2.6);
      break;
    case 'neon-snake':
      line('M24 53 H43 Q52 53 52 44 V29 Q52 20 61 20 H74',11);
      path('M73 12 Q86 11 87 20 Q86 29 73 28 Z M79 18 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0 Z');
      path('M96 43 C88 39 85 47 89 53 Q92 60 97 57 Q103 60 106 52 C108 45 103 40 98 43 Z M97 41 Q99 34 106 35 Q104 41 97 41 Z');
      break;
    case 'maze-munch':
      path('M55 36 L78 22 A27 27 0 1 0 78 50 Z M49 20 a2.7 2.7 0 1 0 5.4 0 a2.7 2.7 0 1 0 -5.4 0 Z');
      disk(80,36,3.2); disk(93,36,3.2); disk(106,36,3.2);
      break;
    case 'crossy-roads':
      path('M19 54 Q12 54 13 46 Q19 51 27 48 L29 39 L29 23 L40 30 L50 21 L53 36 L63 42 L63 47 L52 50 L54 58 L36 58 L34 51 Q28 56 19 54 Z M47 38 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z');
      path('M72 45 L78 38 Q79 37 81 37 H93 Q95 37 96 39 L102 45 L107 47 V55 H70 V48 Z M79 45 H96 L92 40 H82 Z');
      disk(79,56,4); disk(98,56,4); line('M15 64 H64 M70 64 H106',2.5);
      break;
    case 'comet-rally':
      disk(79,23,11);
      line('M48 40 L64 30 M43 33 L60 23 M55 45 L69 36',3);
      box(32,56,57,7,3.5);
      break;
    case 'chess':
      ctx.font = '56px "Segoe UI Symbol", serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('♞', 60, 36);
      break;
    case 'minesweeper':
      path('M60 20 A16 16 0 1 0 60 52 A16 16 0 1 0 60 20 Z M55 26 a3.8 3.8 0 1 0 7.6 0 a3.8 3.8 0 1 0 -7.6 0 Z');
      for (let spoke = 0; spoke < 8; spoke++) {
        ctx.save(); ctx.translate(60,36); ctx.rotate(spoke * Math.PI / 4);
        box(-2, -24, 4, 10, 1.6); ctx.restore();
      }
      break;
  }
  return canvas;
}

if (find('catalog')) {
  const catalog = find('catalog');
  const leaderboards = find('home-records-grid');
  const recordsMode = find('records-mode');
  const username = find('arcade-username');
  const usernameKey = 'little-arcade-username';
  const settings = window.arcadeSettings;
  username.value = settings.username;
  const recordsForFrame = new Map();
  const dateFormat = new Intl.DateTimeFormat(undefined, {month:'short', day:'numeric', year:'numeric'});
  const origin = location.origin;
  const localFile = location.protocol === 'file:';
  const targetOrigin = localFile ? '*' : origin;

  function requestRecords(frame) {
    const source = frame.contentWindow;
    if (!source) return;
    recordsForFrame.set(source, frame);
    source.postMessage({type:'arcade-records-request'}, targetOrigin);
  }

  window.addEventListener('message', event => {
    const frame = recordsForFrame.get(event.source);
    const data = event.data;
    if (!frame || !frame.isConnected || frame.contentWindow !== event.source ||
        (localFile ? !['null', 'file://'].includes(event.origin) : event.origin !== origin) || data?.type !== 'arcade-records' ||
        data.endless !== (recordsMode.value === 'endless') ||
        typeof data.metric !== 'string' || !Array.isArray(data.entries)) return;
    const records = find(frame.dataset.records);
    records.querySelector('.record-metric').textContent = data.metric;
    const rows = data.entries.slice(0, 5).map(entry => {
      const row = document.createElement('li');
      const player = document.createElement('strong');
      player.textContent = entry.username || 'Guest';
      const result = document.createElement('span');
      result.textContent = entry.text;
      row.append(player, result);
      if (Number.isFinite(entry.at)) {
        const date = new Date(entry.at);
        if (Number.isFinite(date.getTime())) {
          const stamp = document.createElement('time');
          stamp.dateTime = date.toISOString();
          stamp.textContent = dateFormat.format(date);
          row.append(stamp);
        }
      }
      return row;
    });
    records.querySelector('ol').replaceChildren(...rows);
    records.querySelector('small').hidden = rows.length > 0;
  });

  window.addEventListener('pageshow', () => {
    for (const frame of catalog.querySelectorAll('.peek')) requestRecords(frame);
  });
  const cards = games.map(([name], index) => {
    const card = document.createElement('a');
    card.className = 'card';
    card.dataset.path = gameUrl(index);
    applyTheme(card, index);
    const thumbnail = document.createElement('div');
    thumbnail.className = 'thumbnail';
    thumbnail.setAttribute('aria-hidden', 'true');
    thumbnail.append(gameIcon(card.dataset.game, themes[index][3]));
    const title = document.createElement('strong');
    title.textContent = name;
    card.append(thumbnail, title);
    if (card.dataset.game === 'chess') return card;

    const art = document.createElement('iframe');
    art.className = 'peek';
    art.title = name + ' game preview';
    art.tabIndex = -1;
    art.setAttribute('aria-hidden', 'true');
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
    const hover = matchMedia('(hover: hover)');
    function updateDemo() {
      const active = settings.demos && hover.matches && card.matches(':hover') && !reducedMotion.matches;
      art.contentWindow?.postMessage({type:'arcade-demo', active}, targetOrigin);
    }
    art.addEventListener('load', () => { requestRecords(art); updateDemo(); });
    card.addEventListener('pointerenter', updateDemo);
    card.addEventListener('pointerleave', () => {
      art.contentWindow?.postMessage({type:'arcade-demo', active:false}, targetOrigin);
    });
    art.dataset.previewUrl = card.dataset.path + '?preview';
    art.src = settings.link(art.dataset.previewUrl + (recordsMode.value === 'endless' ? '&mode=endless' : ''));

    const preview = document.createElement('div');
    preview.className = 'preview';
    const image = document.createElement('div');
    image.className = 'preview-image';
    image.append(art);
    preview.append(image);
    const records = document.createElement('section');
    records.className = 'home-records';
    applyTheme(records, index);
    records.id = 'records-' + card.dataset.game;
    art.dataset.records = records.id;
    const recordTitle = document.createElement('h2');
    recordTitle.textContent = name;
    const metric = document.createElement('p');
    metric.className = 'record-metric';
    metric.textContent = 'Top scores';
    const recordList = document.createElement('ol');
    recordList.setAttribute('aria-label', name + ' ranked records');
    const empty = document.createElement('small');
    empty.textContent = 'No records yet';
    records.append(recordTitle, metric, recordList, empty);
    leaderboards.append(records);
    card.append(preview);
    return card;
  });

  function updateGameLinks() {
    const player = username.value.trim();
    cards.forEach(card => { card.href = settings.link(card.dataset.path, player); });
    find('guide-link').href = settings.link('game-guide.html', player);
    find('settings-link').href = settings.link('settings.html', player);
    find('mines-help-link').href = settings.link('minesweeper-help.html', player);
  }

  recordsMode.addEventListener('change', () => {
    for (const board of leaderboards.children) {
      board.querySelector('ol').replaceChildren();
      board.querySelector('small').hidden = false;
      board.querySelector('.record-metric').textContent = 'Top scores';
    }
    for (const frame of catalog.querySelectorAll('.peek')) {
      frame.src = settings.link(frame.dataset.previewUrl + (recordsMode.value === 'endless' ? '&mode=endless' : ''));
    }
  });

  username.addEventListener('input', () => {
    try { localStorage.setItem(usernameKey, username.value.trim()); } catch {}
    updateGameLinks();
  });
  updateGameLinks();

  catalog.replaceChildren(...cards);
} else {
  const slug = document.body.dataset.game || new URLSearchParams(location.search).get('game');
  const index = themes.findIndex(([id]) => id === slug);
  if (!document.body.dataset.game || index <= 0) {
    location.replace(index < 0 ? 'index.html' : gameUrl(index));
  } else {
    const start = games[index][4];
    applyTheme(document.body, index);
    const params = new URLSearchParams(location.search);
    if (params.has('preview')) installGameDemo(slug, start);
    find('restart').onclick = () => {
      resetGame(start);
      stage.querySelector('[data-round-start]')?.click();
      const canvas = stage.querySelector('canvas');
      if (canvas) canvas.focus({preventScroll:true});
      else find('restart').focus();
    };
    resetGame(start);
  }
}

function resetGame(start) {
  session?.abort();
  session = new AbortController();
  stage.replaceChildren();
  say('');
  start();
}

function addRoundStart(button) {
  button.dataset.roundStart = '';
  stage.append(button);
}

function grid(width, count, action) {
  const board = document.createElement('div');
  board.className = 'grid';
  board.style.gridTemplateColumns = 'repeat(' + width + ', 1fr)';
  stage.append(board);
  return Array.from({length: count}, (_, index) => {
    const cell = document.createElement('button');
    cell.setAttribute('aria-label', 'Tile ' + (index + 1));
    cell.onclick = () => action(index);
    board.append(cell);
    return cell;
  });
}
function nextEndlessRound(label, start) {
  const next = document.createElement('button');
  next.type = 'button';
  next.textContent = label;
  next.onclick = () => {
    resetGame(start);
    stage.querySelector('button:not(:disabled)')?.focus();
  };
  stage.append(next);
}

function crossyRoads() {
  const cols = 16;
  const tile = 30;
  const startingLanes = [
    {kind:'goal'}, {kind:'grass'},
    {kind:'road', speed:-54, spacing:164, offset:35},
    {kind:'road', speed:66, spacing:154, offset:105},
    {kind:'grass'},
    {kind:'river', speed:40, spacing:140, offset:20},
    {kind:'river', speed:-46, spacing:145, offset:92},
    {kind:'grass'},
    {kind:'road', speed:62, spacing:154, offset:55},
    {kind:'road', speed:-70, spacing:166, offset:123},
    {kind:'grass'},
    {kind:'river', speed:-42, spacing:148, offset:46},
    {kind:'river', speed:34, spacing:138, offset:94},
    {kind:'grass'},
    {kind:'road', speed:52, spacing:160, offset:28},
    {kind:'road', speed:-48, spacing:170, offset:110},
    {kind:'grass'}
  ];
  let lanes = endlessMode ? [startingLanes[1], ...startingLanes.slice(1)] : startingLanes;
  const safeLanes = startingLanes.filter(lane => lane.kind === 'grass');
  const hazardPairs = [2,5,8,11,14].map(i => startingLanes.slice(i, i + 2));
  const grassColors = ['#8ace82','#a1d684','#73c8aa','#a4d48e'];

  function generateLanes() {
    const speedScale = 1 + Math.min(furthestRows, 210) * 0.00165;
    const pairs = shuffle([...hazardPairs]);
    return pairs.flatMap((pair, i) => [
      ...shuffle([...pair]).map(lane => {
        const direction = random(2) ? 1 : -1;
        const spacing = lane.spacing - random(10);
        return {...lane, speed:Math.abs(lane.speed) * speedScale * direction, spacing, offset:random(spacing)};
      }),
      safeLanes[i + 1]
    ]);
  }

  const width = cols * tile;
  const height = lanes.length * tile;
  const spawnX = (Math.floor(cols / 2) - 0.5) * tile;
  let px = spawnX;
  let row = lanes.length - 1;
  let crossings = 0;
  let crossingStartedAt;
  let furthestRows = 0;
  let rowsAdded = 0;
  const cameraAnchor = 11.8;
  let camera = endlessMode ? row - cameraAnchor : 0;
  let cameraTarget = camera;
  let elapsed = 0;
  let playing = false;
  let facing = 1;
  let hop = 0;
  const keys = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};

  const ctx = surface({ArrowLeft:'Left', ArrowUp:'Forward', ArrowRight:'Right', ArrowDown:'Back'}, key => {
    if (!playing) return;
    const [dx,dy] = keys[key];
    if (dx) facing = dx;
    hop = 1;
    px = Math.max(tile / 2, Math.min(width - tile / 2, px + dx * tile));
    const backLimit = endlessMode ? Math.floor(cameraTarget + height / tile - 1) : lanes.length - 1;
    row = Math.max(0, Math.min(lanes.length - 1, backLimit, row + dy));
    if (endlessMode) extendCourse();
  }, {a:'ArrowLeft', d:'ArrowRight', w:'ArrowUp', s:'ArrowDown'});
  ctx.canvas.width = width * 2;
  ctx.canvas.height = height * 2;
  ctx.scale(2, 2);

  function extendCourse() {
    const traveled = startingLanes.length - 1 + rowsAdded - row;
    if (traveled > furthestRows) {
      furthestRows = traveled;
      say('Rows crossed ' + furthestRows);
    }
    cameraTarget = Math.min(cameraTarget, row - cameraAnchor);
    if (row > 13) return;
    const more = generateLanes();
    lanes = [...more, ...lanes].slice(0, 75);
    row += more.length;
    rowsAdded += more.length;
    camera += more.length;
    cameraTarget += more.length;
  }

  function objects(lane) {
    const length = lane.kind === 'road' ? 49 : 88;
    const first = ((lane.offset + lane.speed * elapsed) % lane.spacing + lane.spacing) % lane.spacing - lane.spacing;
    const starts = [];
    for (let x = first; x < width; x += lane.spacing) starts.push(x);
    return {length, starts};
  }

  function rounded(color, x, y, w, h, radius, target = ctx) {
    target.fillStyle = color;
    target.beginPath();
    target.roundRect(x, y, w, h, radius);
    target.fill();
  }

  const characters = [
    {id:'fox', name:'Fox Courier'},
    {id:'rabbit', name:'Moon Rabbit'},
    {id:'robot', name:'Trail Bot'}
  ];
  let character = 0;
  try {
    const saved = localStorage.getItem('crossy-roads-character');
    character = Math.max(0, characters.findIndex(option => option.id === saved));
  } catch {}

  function drawCharacter(target, x, y, direction) {
    target.save();
    target.translate(x, y);
    target.scale(direction, 1);
    const shape = (color, x, y, w, h, radius) => rounded(color, x, y, w, h, radius, target);
    switch (characters[character].id) {
      case 'rabbit':
        shape('#9769ce', -9, -4, 18, 15, 6);
        shape('#d8b8ff', -6, -18, 5, 15, 3);
        shape('#e7ceff', 1, -17, 5, 14, 3);
        shape('#f6eaff', -6, -8, 15, 11, 5);
        shape('#3d2a6a', 3, -6, 2, 3, 1);
        shape('#fd95bc', 7, -2, 3, 2, 2);
        shape('#e8d2ff', -12, 3, 5, 6, 3);
        break;
      case 'robot':
        shape('#354669', -9, -3, 18, 14, 3);
        shape('#97edfa', -8, -10, 17, 13, 3);
        shape('#233f63', -5, -7, 13, 6, 2);
        shape('#8affd3', 2, -6, 4, 3, 1);
        shape('#ffd777', -5, -14, 3, 5, 1);
        shape('#78cce0', -6, 4, 13, 3, 1);
        break;
      default:
        target.fillStyle = '#bc582f';
        target.beginPath();
        target.moveTo(-5, 5);
        target.quadraticCurveTo(-18, 9, -16, -2);
        target.quadraticCurveTo(-12, 1, -7, 0);
        target.fill();
        shape('#dc6f42', -8, -3, 16, 13, 5);
        shape('#56ede0', -6, 1, 11, 7, 3);
        target.fillStyle = '#d7693d';
        target.beginPath();
        target.moveTo(-5, -5);
        target.lineTo(-5, -12);
        target.lineTo(0, -8);
        target.lineTo(6, -13);
        target.lineTo(10, -4);
        target.closePath();
        target.fill();
        shape('#f39857', -5, -8, 15, 11, 4);
        shape('#ffe6b1', 3, -3, 9, 6, 3);
        shape('#293251', 4, -6, 2, 2, 1);
        shape('#293251', 10, -2, 3, 2, 1);
    }
    target.restore();
  }

  function showCharacter() {
    const canvas = find('crossy-character-preview');
    const preview = canvas.getContext('2d');
    preview.clearRect(0, 0, canvas.width, canvas.height);
    preview.save();
    preview.scale(3.2, 3.2);
    drawCharacter(preview, 34, 25, 1);
    preview.restore();
    find('crossy-character-name').textContent = characters[character].name;
  }

  function changeCharacter(step) {
    character = (character + step + characters.length) % characters.length;
    try { localStorage.setItem('crossy-roads-character', characters[character].id); } catch {}
    showCharacter();
    draw();
  }
  find('crossy-character-prev').addEventListener('click', () => changeCharacter(-1), {signal:session.signal});
  find('crossy-character-next').addEventListener('click', () => changeCharacter(1), {signal:session.signal});


  function draw() {
    const grass = grassColors[(endlessMode ? Math.floor(furthestRows / 15) : 0) % grassColors.length];
    paint(ctx, grass, 0, 0, width, height);
    const first = Math.max(0, Math.floor(camera));
    const last = Math.min(lanes.length, Math.ceil(camera + height / tile));
    for (let index = first; index < last; index++) {
      const lane = lanes[index];
      const y = (index - camera) * tile;
      const background = lane.kind === 'road' ? '#35435d' : lane.kind === 'river' ? '#298ca9' :
        lane.kind === 'goal' ? '#b9ee97' : grass;
      paint(ctx, background, 0, y, width, tile);
      if (lane.kind === 'grass' || lane.kind === 'goal') {
        paint(ctx, '#d2f5a86e', 0, y, width, 2);
        if (lane.kind === 'goal') {
          for (let x = 9; x < width; x += 28) paint(ctx, '#fff7cb', x, y + 10, 14, 10);
        }
        continue;
      }
      const {length, starts} = objects(lane);
      if (lane.kind === 'road') {
        for (let x = 5; x < width; x += 58) paint(ctx, '#eef2cc55', x, y + 14, 22, 2);
        starts.forEach(x => {
          rounded('#202940', x, y + 7, length, 18, 5);
          rounded(lane.speed > 0 ? '#ffca76' : '#fd879d', x + 1, y + 4, length - 2, 17, 5);
          rounded('#384c69', x + (lane.speed > 0 ? 29 : 10), y + 7, 10, 10, 2);
        });
      } else {
        paint(ctx, '#88dfe84d', 0, y + 2, width, 2);
        starts.forEach(x => {
          rounded('#754d47', x, y + 5, length, 21, 9);
          rounded('#e6ac6f', x + 2, y + 5, length - 4, 16, 8);
          paint(ctx, '#a97052', x + 11, y + 13, length - 22, 2);
        });
      }
    }

    const baseY = (row - camera + 0.5) * tile;
    const py = baseY - Math.sin(hop * Math.PI) * 7;
    rounded('#203a565c', px - 10, baseY + 5, 20, 6, 3);
    drawCharacter(ctx, px, py, facing);
  }

  function finish(message) {
    playing = false;
    if (endlessMode) roundResults.save(furthestRows, elapsed * 1000);
    say(endlessMode ? message + ' / ' + furthestRows + ' rows crossed'
      : message + ' / ' + crossings + (crossings === 1 ? ' crossing' : ' crossings'));
    draw();
    return false;
  }

  const start = document.createElement('button');
  start.textContent = 'Start crossing';
  start.onclick = () => {
    start.remove();
    playing = true;
    crossingStartedAt = performance.now();
    say(endlessMode ? 'Rows crossed 0' : 'Crossings ' + crossings);
    animate(dt => {
      elapsed += dt;
      hop = Math.max(0, hop - dt / 0.18);
      camera += (cameraTarget - camera) * Math.min(1, dt * 10);
      const lane = lanes[row];
      if (lane.kind === 'road' || lane.kind === 'river') {
        const {length, starts} = objects(lane);
        const touching = starts.some(x => px + 6 > x && px - 6 < x + length);
        if (lane.kind === 'road' && touching) return finish('Hit by traffic');
        if (lane.kind === 'river') {
          if (!touching) return finish('Missed the log');
          px += lane.speed * dt;
          if (px < 0 || px > width) return finish('Drifted off the crossing');
        }
      }
      if (!endlessMode && row === 0) {
        crossings++;
        const now = performance.now();
        roundResults.save(1, now - crossingStartedAt);
        crossingStartedAt = now;
        if (!endlessMode && crossings >= 10) return finish('You crossed 10 roads');

        say('Crossing cleared / ' + crossings);
        px = spawnX;
        row = lanes.length - 1;
      }
      draw();
    });
  };
  draw();
  showCharacter();
  addRoundStart(start);
}

function minesweeper(cleared = 0, totalTime = 0) {
  const size = 9;
  const count = size * size;
  const mineCount = endlessMode ? Math.min(24, 10 + cleared * 2) : 10;
  const mines = new Set();
  const revealed = new Set();
  const flags = new Set();
  let flagMode = false;
  let finished = false;
  let hitMine;
  let began;

  function around(index) {
    const row = Math.floor(index / size);
    const col = index % size;
    const nearby = [];
    for (let y = Math.max(0, row - 1); y <= Math.min(size - 1, row + 1); y++) {
      for (let x = Math.max(0, col - 1); x <= Math.min(size - 1, col + 1); x++) {
        if (y !== row || x !== col) nearby.push(y * size + x);
      }
    }
    return nearby;
  }

  function nearbyMines(index) {
    return around(index).filter(next => mines.has(next)).length;
  }

  const cells = grid(size, count, index => flagMode ? flag(index) : reveal(index));
  for (const [index, cell] of cells.entries()) {
    cell.addEventListener('contextmenu', event => {
      event.preventDefault();
      flag(index);
    });
  }
  const flagButton = document.createElement('button');
  flagButton.type = 'button';
  flagButton.textContent = 'Flag mode';
  flagButton.setAttribute('aria-pressed', 'false');
  flagButton.onclick = () => {
    flagMode = !flagMode;
    flagButton.setAttribute('aria-pressed', String(flagMode));
  };
  const actions = document.createElement('div');
  actions.className = 'controls mines-actions';
  actions.append(flagButton);
  stage.append(actions);

  function draw() {
    for (const [index, cell] of cells.entries()) {
      const open = revealed.has(index);
      const mined = finished && mines.has(index);
      const marked = flags.has(index);
      const neighbors = open ? nearbyMines(index) : 0;
      cell.classList.toggle('revealed', open);
      cell.classList.toggle('mine', mined);
      cell.classList.toggle('mine-hit', index === hitMine);
      cell.textContent = mined ? '✹' : marked ? '⚑' : neighbors || '';
      cell.dataset.hint = neighbors;
      const label = index === hitMine ? 'Mine hit' : mined ? 'Mine' : marked ? 'Flagged' : open ? neighbors + ' nearby mines' : 'Hidden';
      cell.setAttribute('aria-label', 'Tile ' + (index + 1) + ', ' + label);
      cell.disabled = finished;
    }
    flagButton.disabled = finished;
  }

  function showMines() {
    say('Mines ' + mineCount + ' / Flags ' + flags.size + (endlessMode ? ' / Boards cleared ' + cleared : ''));
  }

  function flag(index) {
    if (finished || revealed.has(index)) return;
    if (flags.has(index)) flags.delete(index);
    else flags.add(index);
    draw();
    showMines();
  }

  function reveal(index) {
    if (finished || flags.has(index) || revealed.has(index)) return;
    if (began === undefined) {
      began = performance.now();
      const safe = new Set([index, ...around(index)]);
      const candidates = Array.from({length:count}, (_, i) => i).filter(i => !safe.has(i));
      shuffle(candidates).slice(0, mineCount).forEach(mine => mines.add(mine));
    }
    if (mines.has(index)) {
      hitMine = index;
      finished = true;
      draw();
      say(endlessMode ? 'Mine hit / ' + cleared + ' boards cleared' : 'Mine hit. Restart to try again.');
      return;
    }
    const queue = [index];
    for (let i = 0; i < queue.length; i++) {
      const cell = queue[i];
      if (revealed.has(cell) || flags.has(cell) || mines.has(cell)) continue;
      revealed.add(cell);
      if (!nearbyMines(cell)) queue.push(...around(cell));
    }
    finished = revealed.size === count - mineCount;
    draw();
    if (!finished) {
      showMines();
    } else if (endlessMode) {
      const time = totalTime + performance.now() - began;
      roundResults.save(cleared + 1, time);
      say((cleared + 1) + ' boards cleared');
      nextEndlessRound('Next board', () => minesweeper(cleared + 1, time));
    } else {
      const time = performance.now() - began;
      roundResults.save(mineCount, time);
      say('Board cleared in ' + (time / 1000).toFixed(1) + ' seconds');
    }
  }

  draw();
  say('Reveal safe tiles. Right-click or use Flag mode to mark mines.');
}

function surface(controls, input, aliases = {}) {
  const canvas = document.createElement('canvas');
  canvas.width = 360;
  canvas.height = 360;
  canvas.tabIndex = -1;
  canvas.setAttribute('aria-label', document.title.split(' | ')[0] + ' playfield');
  stage.append(canvas);
  const bar = document.createElement('div');
  bar.className = 'controls';
  const signal = session.signal;
  for (const [key, label] of Object.entries(controls)) {
    const button = document.createElement('button');
    button.textContent = label;
    button.onclick = () => input(key);
    bar.append(button);
  }
  stage.append(bar);
  window.addEventListener('keydown', event => {
    const alias = event.key.toLowerCase();
    const key = Object.hasOwn(aliases, alias) ? aliases[alias] : event.key;
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey ||
        (key === ' ' && (event.repeat || event.target.closest?.('button, a, input, select, textarea'))) ||
        !Object.hasOwn(controls, key)) return;
    event.preventDefault();
    input(key);
  }, { signal });
  return canvas.getContext('2d');
}
function animate(update) {
  let previous;
  let frame;
  function loop(now) {
    const dt = previous === undefined ? 0 : Math.min((now - previous) / 1000, 0.04);
    previous = now;
    if (update(dt) !== false) frame = requestAnimationFrame(loop);
  }
  frame = requestAnimationFrame(loop);
  session.signal.addEventListener('abort', () => cancelAnimationFrame(frame), { once: true });
}
function paint(ctx, color, x, y, w, h) {
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w, h);
}
function paddleGame(update, drawReady) {
  let x = 180;
  const move = (value) => { x = Math.max(30, Math.min(330, value)); };
  const ctx = surface({ArrowLeft: 'Left', ArrowRight: 'Right'}, key => move(x + (key === 'ArrowLeft' ? -22 : 22)));
  ctx.canvas.addEventListener('pointerdown', point);
  ctx.canvas.addEventListener('pointermove', point);
  function point(event) {
    const rect = ctx.canvas.getBoundingClientRect();
    move((event.clientX - rect.left) * 360 / rect.width);
  }
  const start = document.createElement('button');
  start.textContent = 'Start round';
  start.onclick = () => {
    start.remove();
    animate(dt => {
      ctx.clearRect(0, 0, 360, 360);
      paint(ctx, '#8cead4', x - 30, 326, 60, 9);
      return update(ctx, x, dt);
    });
  };
  paint(ctx, '#8cead4', x - 30, 326, 60, 9);
  drawReady?.(ctx);
  addRoundStart(start);
  say('Move with the arrow keys, buttons, or pointer');
}
function rally() {
  let x = 180, y = 75, vx = 120, vy = 175, hits = 0;
  let lives = endlessMode ? 3 : 1;
  function drawComet(ctx) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineWidth = 10;
    const tailX = x - vx * 0.14;
    const tailY = y - vy * 0.14;
    const trail = ctx.createLinearGradient(x, y, tailX, tailY);
    trail.addColorStop(0, '#ffb46e');
    trail.addColorStop(1, '#ffb46e00');
    ctx.strokeStyle = trail;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(tailX, tailY);
    ctx.stroke();
    ctx.shadowColor = '#ffba6e';
    ctx.shadowBlur = 12;
    ctx.fillStyle = '#fff2bf';
    ctx.beginPath();
    ctx.arc(x, y, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  paddleGame((ctx, paddle, dt) => {
    x += vx * dt;
    y += vy * dt;
    if (x < 8 || x > 352) { x = Math.max(8, Math.min(352, x)); vx *= -1; }
    if (y < 8) { y = 8; vy = Math.abs(vy); }
    if (y >= 318 && y <= 334 && vy > 0 && Math.abs(x - paddle) <= 36) {
      y = 318;
      vy = -Math.min(520, vy + 17);
      vx = (x - paddle) * 7;
      hits++;
    }
    if (y > 368 && endlessMode && --lives > 0) {
      x = paddle;
      y = 300;
      vx = lives === 2 ? -120 : 120;
      vy = -175;
    }
    drawComet(ctx);
    const message = (y > 368 ? 'Round over · Returns ' : 'Returns ') + hits + (endlessMode ? ' · Lives ' + lives : '');
    if (find('status').textContent !== message) say(message);
    if (y > 368) { roundResults.save(hits); return false; }
  }, drawComet);
}
function snake() {
  const snakeBlue = '#3287ed';
  const snakeOutline = '#173d79';
  const size = 18;
  const cell = 20;
  let stepTime = 0.13;
  const body = [[8, 9], [7, 9], [6, 9]];
  const steps = {ArrowUp:[0,-1], ArrowDown:[0,1], ArrowLeft:[-1,0], ArrowRight:[1,0]};
  const turns = [];
  let direction = steps.ArrowRight;
  let previousDirection = direction;
  let previous = body.slice();
  let apple = [12, 9];
  let previousApple = apple;
  let elapsed = 0;
  let visualTime = 0;
  let activeTime = 0;
  let running = false;
  let paused = false;
  let resumeTime = 0;
  let bite;
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const preview = new URLSearchParams(location.search).has('preview');

  const ctx = surface({ArrowUp:'Up', ArrowLeft:'Left', ArrowDown:'Down', ArrowRight:'Right'}, key => {
    if (paused) return;
    const step = steps[key];
    const lastTurn = turns.at(-1) || direction;
    const perpendicular = step[0] * lastTurn[0] + step[1] * lastTurn[1] === 0;
    if (perpendicular && turns.length < 2) turns.push(step);
  }, {w:'ArrowUp', a:'ArrowLeft', s:'ArrowDown', d:'ArrowRight'});

  // Keep gameplay in logical units while drawing at fullscreen resolution.
  const renderScale = 3;
  ctx.canvas.width *= renderScale;
  ctx.canvas.height *= renderScale;
  ctx.scale(renderScale, renderScale);

  function oval(x, y, rx, ry, color, angle = 0) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, angle, 0, Math.PI * 2);
    ctx.fill();
  }

  function appleBounce(time) {
    return reducedMotion.matches ? 0 : 2.6 * Math.abs(Math.sin(time * 3.6));
  }

  function drawApple(x, y, size = 1.08) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    ctx.lineCap = 'round';
    ctx.strokeStyle = '#835435';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(0, -3);
    ctx.quadraticCurveTo(-1, -6, 1.5, -8.5);
    ctx.stroke();

    const leaf = ctx.createLinearGradient(2, -6, 7, -9);
    leaf.addColorStop(0, '#218549');
    leaf.addColorStop(1, '#8fce48');
    ctx.fillStyle = leaf;
    ctx.beginPath();
    ctx.moveTo(1, -6);
    ctx.quadraticCurveTo(3, -10, 8, -8.5);
    ctx.quadraticCurveTo(6, -5, 1, -6);
    ctx.fill();

    ctx.strokeStyle = '#e6ffb179';
    ctx.lineWidth = 0.5;
    ctx.beginPath();
    ctx.moveTo(2.1, -6.5);
    ctx.quadraticCurveTo(4.3, -7.1, 6.7, -8.2);
    ctx.stroke();

    const peel = ctx.createLinearGradient(-6, -5, 6, 8);
    peel.addColorStop(0, '#ff6660');
    peel.addColorStop(0.48, '#ff2028');
    peel.addColorStop(1, '#e31124');
    ctx.fillStyle = peel;
    ctx.beginPath();
    ctx.moveTo(0, -3.8);
    ctx.bezierCurveTo(-5.5, -7, -9, -3, -8, 2);
    ctx.bezierCurveTo(-7.5, 6, -4.8, 8, -1, 7);
    ctx.bezierCurveTo(3, 8.9, 6.8, 6.4, 7.9, 1.9);
    ctx.bezierCurveTo(9, -2.8, 5.5, -6.8, 0, -3.8);
    ctx.fill();
    oval(-4.2, -1.8, 2, 0.9, '#fff5dfb0', -0.7);
    oval(-5.4, 0.25, 0.6, 0.45, '#fff5df80', -0.7);
    ctx.restore();
  }

  function drawBiteSplash() {
    if (!bite || reducedMotion.matches) return;
    const age = visualTime - bite.when;
    const duration = 0.3;
    if (age < 0 || age >= duration) return;
    const progress = age / duration;
    const x = (bite.col + 0.5) * cell;
    const y = (bite.row + 0.5) * cell - appleBounce(bite.when);
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    for (let i = 0; i < 7; i++) {
      const angle = i * Math.PI * 2 / 7;
      const distance = 5 + 19 * progress;
      oval(x + Math.cos(angle) * distance, y + Math.sin(angle) * distance,
        2.3 - progress, 1.4, i % 2 ? '#ff4448' : '#ffe37b', angle);
    }
    ctx.restore();
  }

  function draw(progress = 1) {
    ctx.clearRect(0, 0, 360, 360);
    const [appleCol, appleRow] = progress < 0.75 ? previousApple : apple;
    const bounce = appleBounce(visualTime);
    drawApple((appleCol + 0.5) * cell, (appleRow + 0.5) * cell - bounce);
    const turnOffset = 0.72 * progress * (1 - progress) ** 2;
    const points = body.map(([x, y], index) => {
      const [fromX, fromY] = previous[Math.min(index, previous.length - 1)];
      const stepX = x - fromX;
      const stepY = y - fromY;
      const trailing = previous[index + 1];
      const incoming = index === 0 ? previousDirection : trailing
        ? [fromX - trailing[0], fromY - trailing[1]]
        : [stepX, stepY];
      const turning = (stepX !== 0 || stepY !== 0) &&
        incoming[0] * stepX + incoming[1] * stepY === 0;
      const offsetX = turning ? (incoming[0] - stepX) * turnOffset : 0;
      const offsetY = turning ? (incoming[1] - stepY) * turnOffset : 0;
      return [
        (fromX + stepX * progress + offsetX + 0.5) * cell,
        (fromY + stepY * progress + offsetY + 0.5) * cell
      ];
    });
    const [headX, headY] = points[0];
    const fromAngle = Math.atan2(previousDirection[1], previousDirection[0]);
    const toAngle = Math.atan2(direction[1], direction[0]);
    const turn = Math.atan2(Math.sin(toAngle - fromAngle), Math.cos(toAngle - fromAngle));
    const easedTurn = progress * progress * (3 - 2 * progress);
    const angle = fromAngle + turn * easedTurn;
    const dx = Math.cos(angle);
    const dy = Math.sin(angle);
    oval(headX, headY, 11, 10.2, snakeOutline, angle);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(headX, headY);
    for (let i = 1; i < points.length - 1; i++) {
      const [x, y] = points[i];
      const [nextX, nextY] = points[i + 1];
      ctx.quadraticCurveTo(x, y, (x + nextX) / 2, (y + nextY) / 2);
    }
    ctx.lineTo(...points.at(-1));
    ctx.strokeStyle = snakeOutline;
    ctx.lineWidth = 20;
    ctx.stroke();
    ctx.strokeStyle = snakeBlue;
    ctx.lineWidth = 17;
    ctx.stroke();
    oval(headX, headY, 9.6, 8.8, snakeBlue, angle);
    for (const side of [-1, 1]) {
      const x = headX + dx * 3 - dy * side * 3.5;
      const y = headY + dy * 3 + dx * side * 3.5;
      oval(x, y, 2.8, 2.8, '#f5fbff');
      oval(x + dx, y + dy, 1.35, 1.35, '#123350');
      oval(x + dx - 0.4, y + dy - 0.55, 0.45, 0.45, '#fff');
    }
    const biteAge = bite ? visualTime - bite.when : -1;
    if (reducedMotion.matches || biteAge < 0 || biteAge >= 0.11) {
      ctx.save();
      ctx.translate(headX, headY);
      ctx.rotate(angle);
      ctx.strokeStyle = snakeOutline;
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      ctx.moveTo(6, -2.4);
      ctx.quadraticCurveTo(8.3, 0, 6, 2.4);
      ctx.stroke();
      ctx.restore();
    } else {
      const opening = Math.sin(Math.PI * biteAge / 0.11);
      oval(headX + dx * 6.6, headY + dy * 6.6, 1 + opening * 2.2,
        1.6 + opening * 1.6, snakeOutline, angle);
    }
    drawBiteSplash();
  }

  function finish(message) {
    running = false;
    pause.disabled = true;
    const score = body.length - 3;
    roundResults.save(score, activeTime * 1000);
    say(message + ' · Apples ' + score);
    draw();
    return false;
  }

  function advance() {
    previous = body.slice();
    previousApple = apple;
    previousDirection = direction;
    direction = turns.shift() || direction;
    const x = body[0][0] + direction[0];
    const y = body[0][1] + direction[1];
    const eating = apple[0] === x && apple[1] === y;
    const occupied = eating ? body : body.slice(0, -1);
    if (x < 0 || y < 0 || x >= size || y >= size || occupied.some(([a, b]) => a === x && b === y)) {
      return finish('Round over');
    }
    body.unshift([x, y]);
    if (!eating) {
      body.pop();
      return;
    }
    bite = {col:x, row:y, when:visualTime - elapsed + stepTime * 0.75};
    if (body.length === size * size) return finish('You filled the board!');
    do { apple = [random(size), random(size)]; }
    while (body.some(([a, b]) => a === apple[0] && b === apple[1]));
    if (endlessMode) stepTime = Math.max(0.075, 0.13 - (body.length - 3) * 0.0015);
    say('Apples ' + (body.length - 3));
  }

  const start = document.createElement('button');
  const pause = document.createElement('button');
  pause.type = 'button';
  pause.textContent = 'Pause';
  pause.setAttribute('aria-keyshortcuts', 'P');
  pause.disabled = true;
  pause.onclick = () => {
    if (!running || resumeTime > 0) return;
    if (paused) {
      resumeTime = 3;
      pause.textContent = 'Resuming…';
      pause.disabled = true;
      say('Resuming in 3');
      return;
    }
    paused = true;
    pause.textContent = 'Resume';
    say('Paused');
  };
  window.addEventListener('keydown', event => {
    if (event.key.toLowerCase() === 'p' && !event.repeat && !event.ctrlKey && !event.altKey &&
        !event.metaKey && !event.target.closest?.('input, select, textarea, [contenteditable]')) pause.click();
  }, {signal:session.signal});
  start.textContent = 'Start round';
  start.onclick = () => {
    start.remove();
    running = true;
    pause.disabled = false;
    say('Apples 0');
    advance();
  };
  addRoundStart(start);
  stage.querySelector('.controls').append(pause);
  draw();
  if (!preview || demoPlaying) {
    animate(dt => {
      if (paused) {
        if (resumeTime === 0) return;
        resumeTime = Math.max(0, resumeTime - dt);
        if (resumeTime > 0) {
          const message = 'Resuming in ' + Math.ceil(resumeTime);
          if (find('status').textContent !== message) say(message);
          return;
        }
        paused = false;
        pause.disabled = false;
        pause.textContent = 'Pause';
        say('Apples ' + (body.length - 3));
        return;
      }
      visualTime += dt;
      if (!running) {
        if (!reducedMotion.matches) draw();
        return;
      }
      activeTime += dt;
      elapsed += dt;
      if (elapsed >= stepTime) {
        elapsed -= stepTime;
        if (advance() === false) return false;
      }
      draw(elapsed / stepTime);
    });
  }
  say('Steer with WASD, arrow keys, or the buttons');
}

function blockDrop() {
  const cols = 10;
  const rows = 18;
  const tile = 22;
  const board = Array.from({length:rows}, () => Array(cols).fill(null));
  const pieces = [
    {shape:[[1,1,1]], color:'#36f2df'},
    {shape:[[1,1],[1,1]], color:'#ffdb4c'},
    {shape:[[0,1,0],[1,1,1]], color:'#bb8bff'},
    {shape:[[1,0],[1,0],[1,1]], color:'#ff795a'},
    {shape:[[1,1,0],[0,1,1]], color:'#a5f54c'},
    {shape:[[1,1,1],[1,0,1]], color:'#ff6fb8'}
  ];
  let bag = [];
  let shape, color, x, y;
  let score = 0;
  let lines = 0;
  let elapsed = 0;
  let playing = false;

  const ctx = surface({
    ArrowLeft:'Left', ArrowRight:'Right', ArrowUp:'Rotate', ArrowDown:'Lower', ' ':'Drop'
  }, key => {
    if (!playing) return;
    if (key === 'ArrowLeft' || key === 'ArrowRight') {
      const shift = key === 'ArrowLeft' ? -1 : 1;
      if (fits(shape, x + shift, y)) x += shift;
    } else if (key === 'ArrowUp') {
      rotate();
    } else if (key === 'ArrowDown') {
      lower();
      elapsed = 0;
    } else {
      const landing = landingRow();
      score += (landing - y) * 2;
      y = landing;
      lock();
      elapsed = 0;
    }
    draw();
  }, {a:'ArrowLeft', d:'ArrowRight', w:'ArrowUp', s:'ArrowDown', f:'ArrowUp'});

  ctx.canvas.width = cols * tile;
  ctx.canvas.height = rows * tile;

  function fits(piece, left, top) {
    return piece.every((row, dy) => row.every((filled, dx) => {
      const col = left + dx;
      const rowIndex = top + dy;
      return !filled || (col >= 0 && col < cols && rowIndex < rows &&
        rowIndex >= 0 && board[rowIndex][col] === null);
    }));
  }

  function spawn() {
    if (!bag.length) bag = shuffle([...pieces]);
    ({shape, color} = bag.pop());
    x = Math.floor((cols - shape[0].length) / 2);
    y = 0;
  }

  function rotate() {
    const turned = shape[0].map((_, col) => shape.map(row => row[col]).reverse());
    for (const offset of [0, -1, 1, -2, 2]) {
      if (!fits(turned, x + offset, y)) continue;
      shape = turned;
      x += offset;
      return;
    }
  }

  function landingRow() {
    let bottom = y;
    while (fits(shape, x, bottom + 1)) bottom++;
    return bottom;
  }

  function showScore() {
    say('Score ' + score + ' · Lines ' + lines);
  }

  function lock() {
    shape.forEach((row, dy) => row.forEach((filled, dx) => {
      if (filled) board[y + dy][x + dx] = color;
    }));
    let cleared = 0;
    for (let i = rows - 1; i >= cleared; i--) {
      if (!board[i].every(Boolean)) continue;
      board.splice(i, 1);
      board.unshift(Array(cols).fill(null));
      cleared++;
      i++;
    }
    lines += cleared;
    score += cleared * cleared * 100;
    spawn();
    if (!fits(shape, x, y)) {
      playing = false;
      roundResults.save(score);
      say('Round over · Score ' + score + ' · Lines ' + lines);
      return;
    }
    showScore();
  }

  function lower() {
    if (fits(shape, x, y + 1)) y++;
    else lock();
  }

  function block(col, row, shade, target = ctx) {
    const left = col * tile;
    const top = row * tile;
    target.save();
    target.shadowColor = shade;
    target.shadowBlur = 8;
    paint(target, shade, left + 1, top + 1, tile - 2, tile - 2);
    target.restore();
    paint(target, '#20132f', left, top, tile, tile);
    paint(target, shade, left + 1, top + 1, tile - 2, tile - 2);
    paint(target, '#19103975', left + 4, top + 4, tile - 8, tile - 8);
    paint(target, '#fff8cd9c', left + 3, top + 3, tile - 6, 3);
    paint(target, '#fff8cd70', left + 3, top + 6, 2, tile - 11);
    paint(target, '#20132f48', left + 3, top + tile - 6, tile - 6, 3);
  }

  function drawBlockWall() {
    const wall = document.querySelector('.block-wall');
    if (!wall || wall.style.backgroundImage) return;
    const pattern = [
      '....B.......',
      '..A.BB....D.',
      '.AAAB.F..DD.',
      'CEEE.FFDDDH.',
      'CCEGFFGHHHII',
      'CCGGGGGHHIII'
    ];
    const colors = [...pieces.map(piece => piece.color), '#63a9ff', '#ff63ec', '#ffea61'];
    const image = document.createElement('canvas');
    const detail = 3;
    image.width = pattern[0].length * tile * detail;
    image.height = pattern.length * tile * detail;
    const target = image.getContext('2d');
    target.scale(detail, detail);
    pattern.forEach((row, y) => [...row].forEach((piece, x) => {
      if (piece !== '.') block(x, y, colors[piece.charCodeAt(0) - 65], target);
    }));
    wall.style.backgroundImage = 'url(' + image.toDataURL() + ')';
  }

  function draw() {
    ctx.clearRect(0, 0, cols * tile, rows * tile);
    board.forEach((row, index) => row.forEach((shade, col) => {
      if (shade) block(col, index, shade);
    }));
    if (!fits(shape, x, y)) return;
    const landing = landingRow();
    shape.forEach((row, dy) => row.forEach((filled, dx) => {
      if (!filled) return;
      ctx.strokeStyle = color;
      ctx.globalAlpha = 0.38;
      ctx.strokeRect((x + dx) * tile + 3, (landing + dy) * tile + 3, tile - 6, tile - 6);
      ctx.globalAlpha = 1;
      block(x + dx, y + dy, color);
    }));
  }

  const start = document.createElement('button');
  start.textContent = 'Start round';
  start.onclick = () => {
    start.remove();
    playing = true;
    showScore();
    animate(dt => {
      if (!playing) return false;
      elapsed += dt;
      const delay = endlessMode ? Math.max(0.09, 0.62 - lines * 0.035) : Math.max(0.16, 0.68 - lines * 0.025);
      if (elapsed < delay) return;
      elapsed -= delay;
      lower();
      draw();
      return playing;
    });
  };
  addRoundStart(start);
  spawn();
  draw();
  drawBlockWall();
  say('Arrow keys or WASD to move. F or Up to rotate. Space to drop. G for fullscreen.');
}

function pulseRun() {
  const floor = 285;
  const runnerX = 68;
  const speed = 188;
  const finishDistance = 5320;
  const course = [
    [310,24,22,'spikes'],[490,48,23,'spikes'],[690,32,42,'barrier'],
    [918,60,30,'spikes'],[1120,22,53,'barrier'],[1350,68,24,'spikes'],
    [1590,74,12,'gate'],[1810,48,42,'barrier'],[2040,80,24,'spikes'],
    [2280,65,13,'gate'],[2510,27,61,'barrier'],[2730,86,25,'spikes'],
    [2980,78,12,'gate'],[3200,42,56,'barrier'],[3410,88,29,'spikes'],
    [3650,82,14,'gate'],[3890,46,63,'barrier'],[4130,83,30,'spikes'],
    [4370,95,13,'gate'],[4600,38,61,'barrier'],[4830,92,30,'spikes'],
    [5080,74,12,'gate']
  ];
  const sectionLength = 2200;
  const sections = [
    course.slice(0, 7),
    course.slice(7, 14).map(([x, ...shape]) => [x - 1500, ...shape]),
    course.slice(14).map(([x, ...shape]) => [x - 3100, ...shape])
  ];
  const checkpoints = [0, 1660, 3500];
  let obstacles = endlessMode ? [] : course;
  let sectionEnd = 0;
  let lastSection = -1;
  let checkpoint = 0;
  let checkpointRetries = 0;
  let jumpBuffer = 0;
  const practiceControl = find('geometry-practice');
  const practice = () => !endlessMode && practiceControl.checked;
  practiceControl.parentElement.hidden = endlessMode || new URLSearchParams(location.search).has('preview');
  practiceControl.addEventListener('change', () => {
    if (playing) find('restart').click();
  }, {signal:session.signal});
  const themes = [
    {sky:'#161f46', glow:'#5751a1', accent:'#7af8f0'},
    {sky:'#261845', glow:'#844171', accent:'#ffb579'},
    {sky:'#112a3c', glow:'#28586a', accent:'#c3f985'}
  ];
  let distance = 0;
  let startedAt;
  let height = 0;
  let velocity = 0;
  let playing = false;

  const ctx = surface({' ':'Jump'}, jump, {w:' ', arrowup:' '});
  ctx.canvas.addEventListener('pointerdown', jump);

  const characters = [
    {id:'bolt', name:'Bolt Bot', color:'#79f9ef'},
    {id:'nova', name:'Nova Rider', color:'#ff9bd8'},
    {id:'spring', name:'Spring Hopper', color:'#c8fa83'}
  ];
  const picker = find('runner-preview');
  let character = 0;
  try {
    const saved = localStorage.getItem('pulse-run-character');
    character = Math.max(0, characters.findIndex(option => option.id === saved));
  } catch {}

  function drawRunner(target, x, y, phase, lift, characterId = character) {
    const {id, color} = characters[characterId];
    const swing = Math.sin(phase);
    const airborne = lift > 0;
    target.save();
    target.translate(x, y);
    target.rotate(airborne ? -0.2 : swing * 0.055);
    target.lineCap = 'round';

    if (id === 'bolt') {
      target.strokeStyle = '#bdd9ff';
      target.lineWidth = 3;
      for (const side of [-1, 1]) {
        target.beginPath();
        target.moveTo(side * 4, 4);
        target.lineTo(side * 4 + (airborne ? -side * 2 : swing * side * 4), airborne ? 8 : 11);
        target.stroke();
      }
      paint(target, color, -9, -10, 18, 16);
      paint(target, '#192d5b', -5, -6, 12, 6);
      paint(target, '#f3ffff', 1, -5, 3, 3);
      paint(target, color, -5, -14, 2, 5);
    } else if (id === 'nova') {
      target.fillStyle = '#f5b98a';
      target.beginPath();
      target.arc(2, -8, 5.5, 0, Math.PI * 2);
      target.fill();
      paint(target, color, -6, -8, 13, 3);
      target.strokeStyle = color;
      target.lineWidth = 4;
      target.beginPath();
      target.moveTo(1, -2);
      target.lineTo(-2, airborne ? 2 : 4 + swing * 1.4);
      target.lineTo(4, 8);
      target.stroke();
      paint(target, '#ffd775', -13, 9, 26, 3);
      paint(target, '#ef70d9', -15 - Math.abs(swing) * 4, 9, 6, 2);
    } else {
      target.fillStyle = color;
      target.beginPath();
      target.ellipse(0, 1, 10.5, airborne ? 7 : 7 + swing * 1.2, 0, 0, Math.PI * 2);
      target.fill();
      for (const side of [-1, 1]) {
        target.beginPath();
        target.arc(side * 4.7, -6, 4.2, 0, Math.PI * 2);
        target.fill();
        paint(target, '#28445b', side * 4.7 + 0.5, -7, 2, 3);
        paint(target, '#83c76d', side * 6 - 2, airborne ? 6 : 9 + Math.abs(swing) * 2, 5, 2);
      }
    }
    target.restore();
  }

  function showCharacter() {
    const preview = picker.getContext('2d');
    preview.clearRect(0, 0, picker.width, picker.height);
    preview.save();
    preview.scale(3, 3);
    drawRunner(preview, 36, 23, 0, 0);
    preview.restore();
    find('runner-name').textContent = characters[character].name;
  }

  function changeCharacter(step) {
    character = (character + step + characters.length) % characters.length;
    try { localStorage.setItem('pulse-run-character', characters[character].id); } catch {}
    showCharacter();
    draw();
  }
  find('runner-prev').addEventListener('click', () => changeCharacter(-1), {signal:session.signal});
  find('runner-next').addEventListener('click', () => changeCharacter(1), {signal:session.signal});


  function jump() {
    if (playing) jumpBuffer = .12;
  }

  function extendCourse() {
    if (!endlessMode || sectionEnd > distance + 420) return;
    const choices = sections.map((_, index) => index).filter(index => index !== lastSection);
    lastSection = choices[random(choices.length)];
    obstacles = obstacles.filter(([x, width]) => x + width >= distance);
    obstacles.push(...sections[lastSection].map(([x, ...shape]) => [sectionEnd + x, ...shape]));
    sectionEnd += sectionLength;
  }

  function obstacleY(obstacleHeight, type) {
    return type === 'gate' ? floor - 61 : floor - obstacleHeight;
  }

  function drawObstacle(x, width, obstacleHeight, type) {
    const y = obstacleY(obstacleHeight, type);
    if (type === 'spikes') {
      const count = Math.round(width / 18);
      const span = width / count;
      ctx.fillStyle = '#ff8bad';
      for (let spike = 0; spike < count; spike++) {
        const left = x + span * spike;
        ctx.beginPath();
        ctx.moveTo(left, floor);
        ctx.lineTo(left + span / 2, y);
        ctx.lineTo(left + span, floor);
        ctx.fill();
      }
      return;
    }
    if (type === 'gate') {
      paint(ctx, '#ad8eff80', x, 0, 2, y);
      paint(ctx, '#ad8eff80', x + width - 2, 0, 2, y);
      paint(ctx, '#b993ff', x, y, width, obstacleHeight);
      paint(ctx, '#e9d9ff', x + 4, y + 3, width - 8, 2);
      return;
    }
    paint(ctx, '#ffa77a', x, y, width, obstacleHeight);
    paint(ctx, '#7a4460', x + 3, y + 5, width - 6, obstacleHeight - 8);
    for (let stripe = 8; stripe < obstacleHeight - 4; stripe += 8) {
      paint(ctx, '#ffd08a', x + 6, y + stripe, width - 12, 2);
    }
  }

  function draw() {
    const sector = Math.floor(distance / (finishDistance / 3)) % themes.length;
    const {sky, glow, accent} = themes[sector];
    const backdrop = ctx.createLinearGradient(0, 0, 0, floor);
    backdrop.addColorStop(0, sky);
    backdrop.addColorStop(1, glow);
    paint(ctx, backdrop, 0, 0, 360, floor);
    for (let i = 0; i < 32; i++) {
      const x = (360 + i * 83 % 360 - (distance * 0.1 % 360)) % 360;
      paint(ctx, '#ffffff50', x, 34 + i * 47 % 144, i % 4 === 0 ? 2 : 1, 1);
    }
    for (let i = 0; i < 9; i++) {
      const x = (i * 58 - distance * 0.26 % 58) - 30;
      const rise = 32 + i * 47 % 98;
      paint(ctx, '#16274995', x, floor - rise, 36, rise);
      paint(ctx, accent + '55', x + 8, floor - rise + 10, 3, 13);
    }
    paint(ctx, '#162746', 0, floor, 360, 75);
    paint(ctx, accent, 0, floor, 360, 2);
    for (let x = -(distance % 36); x < 360; x += 36) {
      paint(ctx, accent + '38', x, floor + 15, 20, 2);
    }
    for (const [position,width,obstacleHeight,type] of obstacles) {
      const x = position - distance;
      if (x + width >= 0 && x <= 360) drawObstacle(x, width, obstacleHeight, type);
    }
    if (practice()) {
      for (const spawn of checkpoints.slice(1)) {
        const x = runnerX + spawn - distance;
        if (x > 0 && x < 360) {
          paint(ctx, '#c3f985', x, floor - 30, 2, 30);
          paint(ctx, '#c3f985', x, floor - 30, 13, 8);
        }
      }
    }
    const portal = runnerX + finishDistance - distance;
    if (!endlessMode && portal < 370) {
      paint(ctx, '#cbff9a35', portal - 6, 110, 20, floor - 110);
      paint(ctx, '#cbff9a', portal, 110, 4, floor - 110);
    }
    const y = floor - height - 12;
    for (let i = 3; i >= 1; i--) {
      ctx.fillStyle = accent + ['','65','40','23'][i];
      ctx.beginPath();
      ctx.arc(runnerX - i * 9, y + i, 8 - i, 0, Math.PI * 2);
      ctx.fill();
    }
    drawRunner(ctx, runnerX, y, distance / 8, height);

    paint(ctx, '#142344', 14, 13, 332, 6);
    paint(ctx, accent, 14, 13, 332 * (endlessMode ? distance % sectionLength / sectionLength : Math.min(1, distance / finishDistance)), 6);
  }

  function end(won) {
    playing = false;
    const progress = endlessMode ? Math.floor(distance / 10) : won ? 100 : Math.floor(distance / finishDistance * 100);
    if (practice()) {
      say('Practice complete · ' + checkpointRetries + ' retries');
      draw();
      return false;
    }
    roundResults.save(progress, won && !endlessMode ? performance.now() - startedAt : undefined);
    say(endlessMode ? 'Run over / ' + progress + ' m' : won ? 'Course complete · 100%' : 'Run over · ' + progress + '% complete');
    draw();
    return false;
  }

  const start = document.createElement('button');
  start.textContent = 'Start run';
  start.onclick = () => {
    start.remove();
    startedAt = performance.now();
    playing = true;
    say(endlessMode ? 'Distance 0 m' : '0% complete');
    animate(dt => {
      if (jumpBuffer > 0 && height === 0 && velocity === 0) {
        velocity = 440;
        jumpBuffer = 0;
      }
      distance += speed * dt;
      extendCourse();
      height = Math.max(0, height + velocity * dt);
      velocity -= 1080 * dt;
      if (height === 0 && velocity < 0) {
        velocity = jumpBuffer > 0 ? 440 : 0;
        jumpBuffer = 0;
      } else {
        jumpBuffer = Math.max(0, jumpBuffer - dt);
      }
      if (!endlessMode && distance >= finishDistance) return end(true);
      const hit = obstacles.some(([position,width,obstacleHeight,type]) => {
        const x = position - distance;
        if (x >= runnerX + 9 || x + width <= runnerX - 9) return false;
        if (type === 'gate') {
          const bottom = obstacleY(obstacleHeight, type) + obstacleHeight;
          return floor - height - 22 < bottom && floor - height > obstacleY(obstacleHeight, type);
        }
        return height < obstacleHeight;
      });
      if (hit) {
        if (!practice()) return end(false);
        distance = checkpoints[checkpoint];
        height = velocity = jumpBuffer = 0;
        checkpointRetries++;
      }
      if (practice() && distance >= checkpoints[checkpoint + 1]) checkpoint++;
      const progress = Math.floor(distance / finishDistance * 100) + '% complete';
      const status = endlessMode ? 'Distance ' + Math.floor(distance / 10) + ' m'
        : practice() ? 'Practice · ' + progress + ' · Checkpoint ' + (checkpoint + 1) + '/' + checkpoints.length +
          ' · Retries ' + checkpointRetries : progress;
      if (find('status').textContent !== status) say(status);
      draw();
    });
  };
  addRoundStart(start);
  extendCourse();
  showCharacter();
  draw();
  say('Space, W, ↑, or tap to jump. Stay low under purple gates.');
}

function mazeMunch() {
  const size = 19;
  const tile = 360 / size;
  const start = 9 * size + 9;
  const homes = [size + 1, size * 2 - 2, size * (size - 2) + 1];
  const steps = {ArrowLeft:[-1,0], ArrowRight:[1,0], ArrowUp:[0,-1], ArrowDown:[0,1]};
  const walls = new Set();
  const islands = [[3,2,2,4],[14,2,2,4],[2,8,4,2],[13,8,4,2],
    [3,13,2,4],[14,13,2,4],[7,5,5,1],[7,13,5,1],[8,2,3,1],[8,16,3,1],
    [7,8,1,3],[11,8,1,3]];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      if (x === 0 || y === 0 || x === size - 1 || y === size - 1 ||
          islands.some(([left, top, w, h]) => x >= left && x < left + w && y >= top && y < top + h)) {
        walls.add(y * size + x);
      }
    }
  }
  const open = Array.from({length:size * size}, (_, i) => i).filter(i => !walls.has(i));
  let dots, power, rivals, position, heading, requested;
  const returning = new Set();
  let lives = 3;
  let points = 0;
  let level = 1;
  let tick = 0;
  let shield = 0;
  let charged = 0;
  let elapsed = 0;
  let startedAt;
  let playing = false;
  const ctx = surface({ArrowUp:'Up', ArrowLeft:'Left', ArrowDown:'Down', ArrowRight:'Right'},
    key => { requested = steps[key]; },
    {w:'ArrowUp', a:'ArrowLeft', s:'ArrowDown', d:'ArrowRight'});

  function resetMaze() {
    dots = new Set(open.filter(i => i !== start));
    power = new Set([...homes, size * (size - 1) - 2]);
    rivals = homes.slice();
    returning.clear();
    position = start;
    heading = requested = null;
    tick = shield = charged = 0;
  }

  function move(from, direction) {
    if (!direction) return from;
    const next = from + direction[0] + direction[1] * size;
    return walls.has(next) ? from : next;
  }

  function routes() {
    const distance = Array(size * size).fill(Infinity);
    distance[position] = 0;
    const queue = [position];
    for (let i = 0; i < queue.length; i++) {
      for (const direction of Object.values(steps)) {
        const next = move(queue[i], direction);
        if (distance[next] !== Infinity) continue;
        distance[next] = distance[queue[i]] + 1;
        queue.push(next);
      }
    }
    return distance;
  }

  function center(index) {
    return [(index % size + 0.5) * tile, (Math.floor(index / size) + 0.5) * tile];
  }

  function disk(x, y, radius, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, Math.PI * 2);
    ctx.fill();
  }

  function draw() {
    ctx.clearRect(0, 0, 360, 360);
    for (const i of walls) {
      const [x,y] = center(i);
      paint(ctx, '#364276', x - tile / 2 + 1, y - tile / 2 + 1, tile - 2, tile - 2);
      paint(ctx, '#536ba1', x - tile / 2 + 3, y - tile / 2 + 3, tile - 6, 2);
    }
    for (const i of dots) {
      const [x,y] = center(i);
      disk(x, y, power.has(i) ? 5 : 2, power.has(i) ? '#ffb6f0' : '#f5e4b5');
    }
    rivals.forEach((i, n) => {
      const [x,y] = center(i);
      ctx.save();
      ctx.translate(x,y);
      ctx.fillStyle = charged ? '#746adc' : ['#fb729b','#ffb477','#b5abff'][n];
      ctx.beginPath();
      ctx.moveTo(-7,7);
      ctx.lineTo(-7,-1);
      ctx.bezierCurveTo(-7,-11,7,-11,7,-1);
      ctx.lineTo(7,7);
      ctx.quadraticCurveTo(5,3,3,7);
      ctx.quadraticCurveTo(1,3,-1,7);
      ctx.quadraticCurveTo(-3,3,-5,7);
      ctx.closePath();
      ctx.fill();
      const look = Math.sign(center(position)[0] - x);
      for (const eye of [-2.5, 2.5]) {
        disk(eye,-2,2.1,'#fff8e9');
        disk(eye + look * 0.7,-2,1,'#242248');
      }
      ctx.restore();
    });
    const [x,y] = center(position);
    const face = heading?.[0] === -1 ? -1 : 1;
    const stride = heading && tick % 2 ? 1.2 : 0;
    ctx.save();
    ctx.translate(x,y);
    ctx.scale(face,1);
    ctx.globalAlpha = shield % 2 ? 0.6 : 1;
    paint(ctx, '#263c65', -4,2,3,5 - stride);
    paint(ctx, '#263c65', 1,2,3,4 + stride);
    paint(ctx, '#6ff6c8', -4,-2,8,6);
    disk(-5,0,1.6,'#ffc09b');
    disk(5,0,1.6,'#ffc09b');
    disk(0,-5,4,'#ffc09b');
    ctx.fillStyle = '#503158';
    ctx.beginPath();
    ctx.arc(-0.5,-6,3.8,Math.PI,Math.PI * 2);
    ctx.fill();
    disk(1.7,-4.5,0.6,'#30203e');
    ctx.restore();
  }

  function showScore() {
    say('Score ' + points + ' / Lives ' + lives + (endlessMode ? ' / Maze ' + level : ''));
  }

  function finish(cleared) {
    playing = false;
    roundResults.save(points, performance.now() - startedAt);
    say((cleared ? 'Maze cleared' : 'Round over') + ' / Score ' + points);
    return false;
  }

  function advance() {
    if (shield) shield--;
    if (charged) charged--;
    const turn = move(position, requested);
    if (turn !== position) heading = requested;
    position = move(position, heading);
    if (dots.delete(position)) {
      if (power.delete(position)) { charged = 28; points += 25; }
      else points += 5;
      if (!dots.size) {
        if (!endlessMode) return finish(true);
        level++;
        resetMaze();
        showScore();
        return;
      }
    }

    const distance = routes();
    for (let i = 0; i < rivals.length; i++) {
      if ((returning.has(i) || rivals[i] !== position) && (tick + i) % (level > 3 ? 2 : 3) === 0) {
        const candidates = Object.values(steps).map(dir => move(rivals[i], dir)).filter(next => next !== rivals[i]);
        if (candidates.length) {
          const sign = charged ? -1 : 1;
          candidates.sort((a, b) => sign * (distance[a] - distance[b]));
          rivals[i] = i === 2 && !charged ? candidates[random(candidates.length)] : candidates[0];
          if (rivals[i] !== homes[i]) returning.delete(i);
        }
      }
      if (returning.has(i) || rivals[i] !== position) continue;
      if (charged) {
        points += 50;
        rivals[i] = homes[i];
        returning.add(i);
      } else if (!shield) {
        lives--;
        if (!lives) return finish(false);
        position = start;
        rivals = homes.slice();
        returning.clear();
        heading = requested = null;
        shield = 9;
        break;
      }
    }
    tick++;
    showScore();
  }

  const button = document.createElement('button');
  button.textContent = 'Start maze';
  button.onclick = () => {
    button.remove();
    startedAt = performance.now();
    playing = true;
    showScore();
    animate(dt => {
      if (!playing) return false;
      elapsed += dt;
      if (elapsed < 0.14) return;
      elapsed -= 0.14;
      const result = advance();
      draw();
      return result;
    });
  };
  resetMaze();
  addRoundStart(button);
  draw();
  say('Use WASD or the arrow keys. Collect every dot and grab pink power-ups to chase the ghosts.');
}
