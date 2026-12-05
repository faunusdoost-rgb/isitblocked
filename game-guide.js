const entries = [
  ['Coolmath Games', 'Game site', 'Logic puzzles and strategy games.', 'https://www.coolmathgames.com/'],
  ['Poki', 'Game site', 'Arcade, puzzle, and two-player games.', 'https://poki.com/'],
  ['CrazyGames', 'Game site', 'Driving, puzzle, and multiplayer games.', 'https://www.crazygames.com/'],
  ['TopGames', 'Game site', 'Casual browser games and puzzles.', 'https://www.topgames.com/'],
  ['GamePix', 'Game site', 'Arcade, sports, and puzzle games.', 'https://www.gamepix.com/'],
  ['Addicting Games', 'Game site', 'Strategy, arcade, and puzzle games.', 'https://www.addictinggames.com/'],
  ['Armor Games', 'Game site', 'Strategy, adventure, and puzzle games.', 'https://armorgames.com/'],
  ['Primary Games', 'Game site', 'Puzzles and seasonal games.', 'https://www.primarygames.com/'],
  ['Friv', 'Game site', 'Browser arcade and puzzle games.', 'https://www.friv.com/'],
  ['247 Games', 'Game site', 'Solitaire, Sudoku, mahjong, and other classics.', 'https://www.247games.com/'],
];
const statuses = { unknown: 'Not checked', opens: 'Opens', blocked: 'Blocked' };
const get = id => document.getElementById(id);
const schoolSearch = get('school-search');
const schoolPreviews = get('school-previews');
const filter = get('device-filter');
const search = get('game-search');
const storageKey = 'arcade.game-guide.v1';

const values = new Map();
function read(key) {
  if (values.has(key)) return values.get(key);
  try {
    return localStorage.getItem(key);
  } catch {
    get('storage-note').hidden = false;
    return null;
  }
}

function write(key, value) {
  try {
    localStorage.setItem(key, value);
    values.delete(key);
  } catch {
    values.set(key, value);
    get('storage-note').hidden = false;
  }
}

function readJson(key, fallback) {
  try {
    return JSON.parse(read(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

const legacy = readJson(storageKey, {});
const prefix = 'arcade.game-guide.v2.';
const pageSize = 25;
const normalize = text => text.trim().toLowerCase().replace(/\s+/g, ' ');
const hasOwn = (object, key) => Object.prototype.hasOwnProperty.call(object, key);
const customSchool = name => ({ id: 'custom:' + normalize(name), name, label: name, location: '', aliases: ['school:' + normalize(name)] });
const legacySchools = Array.isArray(legacy.schools) ? legacy.schools.filter(name => typeof name === 'string') : [];
let selected = readJson(prefix + 'school', typeof legacy.school === 'string' && legacy.school ? customSchool(legacy.school) : null);
let customNames = readJson(prefix + 'custom', []);
const savedFilter = read(prefix + 'filter') ?? legacy.filter;
filter.value = Array.from(filter.options).some(option => option.value === savedFilter) ? savedFilter : 'unknown';

const schoolState = get('school-state');
const savedSchoolState = selected?.location?.match(/(?:^|, )([A-Z]{2})(?: \d+)?(?: \([^)]*\))?$/);
schoolState.value = savedSchoolState ? savedSchoolState[1] : '';
const directories = new Map();
let matches = [];
let queryVersion = 0;
let limit = pageSize;
let editing = false;
let searching = false;
let error = '';
let previousQuery = '';
let previousCandidates = [];

function loadDirectory(state) {
  if (directories.has(state)) return directories.get(state);
  const loading = new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = 'school-states/' + state + '.js';
    function cleanup() {
      clearTimeout(timeout);
      script.onload = null;
      script.onerror = null;
      script.remove();
    }
    function fail() {
      cleanup();
      reject(new Error('School directory unavailable'));
    }
    const timeout = setTimeout(fail, 15000);
    script.onload = () => {
      try {
        const rows = script.schoolRows;
        if (!Array.isArray(rows) || !rows.length) throw new Error('Missing state directory');
        const schools = rows.map(([name, location, id, ambiguous]) => {
          const label = name + ' (' + location + ')';
          const searchName = normalize(name);
          const aliases = ['school:' + normalize(label)];
          if (!ambiguous) aliases.push('school:' + searchName);
          return { id, name, location, label, aliases, ambiguous, searchName, searchable: normalize(name + ' ' + location) };
        });
        cleanup();
        resolve(schools);
      } catch {
        fail();
      }
    };
    script.onerror = fail;
    document.head.append(script);
  }).catch(failure => {
    directories.delete(state);
    throw failure;
  });
  directories.set(state, loading);
  return loading;
}

function resultKey(school, url) {
  return prefix + 'result:' + JSON.stringify([school?.id ?? null, filter.value, url]);
}

function getLocalResult(school, url) {
  const stored = read(resultKey(school, url));
  if (stored !== null) return hasOwn(statuses, stored) ? stored : 'unknown';
  if (!school) return legacy.results?.[filter.value]?.[url] ?? 'unknown';
  for (const alias of school.aliases) {
    if (!school.id.startsWith('custom:')) {
      const customStatus = read(resultKey({ id: 'custom:' + alias.slice('school:'.length) }, url));
      if (hasOwn(statuses, customStatus)) return customStatus;
    }
    const prior = legacy.schoolResults?.[alias]?.[filter.value]?.[url];
    if (hasOwn(statuses, prior)) return prior;
  }
  return 'unknown';
}

const officialSchool = school => school && /^(public|private):[0-9]+$/.test(school.id);
const staticRelease = document.documentElement.dataset.guideMode === 'static';
const sharedEnabled = !staticRelease && /^https?:$/.test(location.protocol);
const submitResults = get('submit-results');
const sharedNote = get('shared-note');
const sharedResults = new Map();
let sharedQueue = Promise.resolve();

function sharedScope(school, webFilter) {
  return officialSchool(school) && sharedEnabled
    ? new URLSearchParams({ school: school.id, filter: webFilter }).toString()
    : null;
}

function getResult(school, url) {
  const local = getLocalResult(school, url);
  if (local !== 'unknown' || read(resultKey(school, url)) !== null) return local;
  const staticEntry = window.reviewedSchoolResults?.[school?.id]?.[filter.value];
  const shared = sharedResults.get(sharedScope(school, filter.value)) ?? staticEntry?.results;
  const status = shared?.[url];
  return hasOwn(statuses, status) ? status : 'unknown';
}

function showSharedNote(text) {
  sharedNote.textContent = text;
  sharedNote.hidden = !text;
}

function updateShared(school) {
  const scope = sharedScope(school, filter.value);
  if (!scope) return;
  sharedQueue = sharedQueue.then(async () => {
    try {
      const response = await fetch('api/shared-results?' + scope);
      if (!response.ok) throw new Error('Shared results request failed');
      const payload = await response.json();
      if (!payload.results || typeof payload.results !== 'object') throw new Error('Invalid shared results');
      sharedResults.set(scope, payload.results);
      if (scope === sharedScope(selected, filter.value)) {
        const reviewed = payload.reviewedAt ? ' Last reviewed ' + payload.reviewedAt.slice(0, 10) + '.' : '';
        showSharedNote('Shared results are reviewed reports. Your device may differ.' + reviewed);
      }
    } catch {
      if (scope === sharedScope(selected, filter.value)) {
        showSharedNote('Shared results are unavailable. Your changes are saved in this browser.');
      }
    }
    renderCards();
    if (!editing && selected) renderSchools();
  });
}

async function submitCheckedResults(results) {
  const scope = sharedScope(selected, filter.value);
  if (!scope || editing || !Object.keys(results).length) return;
  submitResults.disabled = true;
  try {
    const response = await fetch('api/shared-results?' + scope, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ results })
    });
    const payload = await response.json();
    if (scope !== sharedScope(selected, filter.value)) return;
    showSharedNote(response.ok && payload.submitted
      ? 'Results submitted for review.'
      : payload.error || 'Could not submit results. Try again later.');
  } catch {
    if (scope === sharedScope(selected, filter.value)) showSharedNote('Could not submit results. Try again later.');
  } finally {
    submitResults.disabled = false;
  }
}

function checkedResults() {
  return Object.fromEntries(entries.map(([, , , url]) => [url, getLocalResult(selected, url)])
    .filter(([, status]) => status === 'opens' || status === 'blocked'));
}

function updateSharingControls() {
  const hasChecks = !!Object.keys(checkedResults()).length;
  const canShare = !!sharedScope(selected, filter.value) && !editing;
  get('export-results').hidden = staticRelease || sharedEnabled || !officialSchool(selected) || !hasChecks || editing;
  get('import-results').hidden = !canShare;
  submitResults.hidden = !canShare || !hasChecks;
}

function syncSharedSchool() {
  showSharedNote('');
  updateSharingControls();
  if (sharedScope(selected, filter.value)) updateShared(selected);
  if (staticRelease && window.reviewedSchoolResults?.[selected?.id]?.[filter.value]) {
    showSharedNote('Includes previously reviewed reports. Your device may differ.');
  }
}

function ambiguousResults() {
  if (editing || !selected?.ambiguous) return [];
  const older = customSchool(selected.name);
  return entries.flatMap(([, , , url]) => {
    const prior = getResult(older, url);
    const existing = read(resultKey(selected, url));
    return existing === null && getResult(selected, url) === 'unknown' && ['opens', 'blocked'].includes(prior)
      ? [[url, prior]] : [];
  });
}

function renderSchools() {
  const focused = document.activeElement?.dataset.schoolId;
  const shown = editing ? matches.slice(0, limit) : selected ? [selected] : [];
  schoolPreviews.replaceChildren();
  schoolPreviews.hidden = shown.length === 0;
  for (const school of shown) {
    const preview = document.createElement('button');
    preview.type = 'button';
    preview.className = 'school-preview';
    preview.dataset.schoolId = school.id;
    preview.setAttribute('aria-pressed', String(school.id === selected?.id));
    const title = document.createElement('strong');
    title.textContent = school.name;
    const summary = document.createElement('span');
    const checked = entries.filter(([, , , url]) => getResult(school, url) !== 'unknown').length;
    const checkedLabel = checked + (checked === 1 ? ' link checked' : ' links checked');
    summary.textContent = [school.location, checkedLabel].filter(Boolean).join(' | ');
    preview.append(title, summary);
    preview.addEventListener('click', () => selectSchool(school));
    schoolPreviews.append(preview);
    if (focused === school.id) preview.focus();
  }

  const hasQuery = editing && !!normalize(schoolSearch.value);
  get('school-use').disabled = !editing || searching || !matches.length;
  get('school-more').hidden = !editing || matches.length <= limit;
  get('school-add').hidden = !hasQuery || searching;
  get('school-clear').hidden = !selected;
  get('school-import').hidden = ambiguousResults().length === 0;
  const countText = matches.length === 1 ? '1 school found.' : matches.length + ' schools found.';
  const feedback = searching ? 'Loading school suggestions...' : error || (hasQuery ? (matches.length ? countText : 'No matching schools.') : '');
  get('school-feedback').textContent = editing ? feedback : '';
}

function selectSchool(school, focus = true) {
  ++queryVersion;
  selected = school && { id: school.id, name: school.name, label: school.label, location: school.location, aliases: school.aliases, ambiguous: school.ambiguous };
  write(prefix + 'school', JSON.stringify(selected));
  schoolSearch.value = selected?.label ?? '';
  editing = false;
  searching = false;
  matches = [];
  renderSchools();
  renderCards();
  syncSharedSchool();
  if (focus) schoolSearch.focus();
}

async function updateSchoolSearch() {
  const version = ++queryVersion;
  const query = normalize(schoolSearch.value);
  editing = schoolSearch.value !== (selected?.label ?? '');
  limit = pageSize;
  matches = [];
  error = '';
  const state = schoolState.value;
  searching = editing && !!query && !!state;
  renderSchools();
  renderCards();
  if (!editing || !query) return;

  let schoolIndex;
  if (state) {
    try {
      schoolIndex = await loadDirectory(state);
    } catch {
      if (version !== queryVersion) return;
      error = 'School suggestions could not load. Try typing again or add a custom school.';
    }
  } else {
    error = 'Choose a state to search the school directory.';
  }
  if (version !== queryVersion) return;
  const words = query.split(' ');
  const first = [];
  const other = [];
  const coveredAliases = new Set();
  const candidates = previousQuery && query.startsWith(previousQuery) ? previousCandidates : schoolIndex ?? [];
  for (const school of candidates) {
    if (!words.every(word => school.searchable.includes(word))) continue;
    const group = school.searchName.startsWith(query) ? first : other;
    group.push(school);
    for (const alias of school.aliases) coveredAliases.add(alias);
  }
  previousCandidates = first.concat(other);
  previousQuery = schoolIndex ? query : '';
  const custom = [...new Set([...legacySchools, ...customNames])]
    .filter(name => words.every(word => normalize(name).includes(word)) && !coveredAliases.has('school:' + normalize(name)))
    .map(customSchool);
  matches = previousCandidates.concat(custom);
  searching = false;
  renderSchools();
}

const cards = entries.map(([name, category, description, url]) => {
  const card = get('entry').content.firstElementChild.cloneNode(true);
  const result = card.querySelector('.result');
  card.querySelector('h3').textContent = name;
  const hostname = new URL(url).hostname.replace(/^www\./, '');
  card.querySelector('.card-logo').src = 'guide-icons/' + hostname + '.png';
  const link = card.querySelector('.visit');
  link.href = url;
  link.setAttribute('aria-label', 'Open ' + name + ' (new tab)');
  result.setAttribute('aria-label', 'Access status for ' + name);
  result.addEventListener('change', () => {
    if (editing) return;
    const status = result.value;
    write(resultKey(selected, url), status);
    renderCards();
    if (!editing && selected) renderSchools();
  });
  get('directory').append(card);
  return { card, result, url, keywords: [name, category, description, url].join(' ').toLowerCase() };
});

function renderCards() {
  const words = normalize(search.value).split(' ');
  let hasMatches = false;
  for (const { card, result, url, keywords } of cards) {
    const saved = getResult(selected, url);
    const status = hasOwn(statuses, saved) ? saved : 'unknown';
    result.value = status;
    result.dataset.state = status;
    result.disabled = editing;
    card.hidden = !words.every(word => keywords.includes(word));
    if (!card.hidden) hasMatches = true;
  }
  updateSharingControls();
  get('directory-feedback').textContent = hasMatches ? '' : 'No matches. Try another search or status.';
}

schoolSearch.value = selected?.label ?? '';
function preloadSchoolDirectory() {
  if (!schoolState.value) return;
  loadDirectory(schoolState.value).catch(() => {
    // Typing will retry the load and show an error if it still fails.
  });
}
schoolSearch.addEventListener('focus', preloadSchoolDirectory);
schoolState.addEventListener('change', () => {
  previousQuery = '';
  previousCandidates = [];
  preloadSchoolDirectory();
  updateSchoolSearch();
});
schoolSearch.addEventListener('input', updateSchoolSearch);
get('school-form').addEventListener('submit', event => {
  event.preventDefault();
  if (editing && !searching && matches.length) selectSchool(matches[0]);
});
get('school-add').addEventListener('click', () => {
  const name = schoolSearch.value.trim().replace(/\s+/g, ' ');
  if (!name) return;
  customNames = [...new Set([...readJson(prefix + 'custom', []), ...customNames, name])];
  write(prefix + 'custom', JSON.stringify(customNames));
  selectSchool(customSchool(name));
});
get('school-import').addEventListener('click', () => {
  for (const [url, status] of ambiguousResults()) write(resultKey(selected, url), status);
  renderCards();
  renderSchools();
  schoolSearch.focus();
  get('school-feedback').textContent = 'Older results copied for the selected filter.';
  syncSharedSchool();
});
get('school-clear').addEventListener('click', () => selectSchool(null));
get('school-more').addEventListener('click', () => {
  const next = limit;
  limit += pageSize;
  renderSchools();
  schoolPreviews.children[next]?.focus();
});
get('school-form').addEventListener('keydown', event => {
  if (event.key === 'Escape' && editing) {
    event.preventDefault();
    selectSchool(selected);
  }
  if (!editing || !['ArrowDown', 'ArrowUp'].includes(event.key)) return;
  const options = Array.from(schoolPreviews.children);
  if (event.target !== schoolSearch && !options.includes(event.target)) return;
  event.preventDefault();
  const step = event.key === 'ArrowDown' ? 1 : -1;
  const index = options.indexOf(document.activeElement);
  options[index === -1 && step === -1 ? options.length - 1 : index + step]?.focus();
  if (index === 0 && step === -1) schoolSearch.focus();
});
filter.addEventListener('change', () => {
  write(prefix + 'filter', filter.value);
  renderCards();
  syncSharedSchool();
  if (!editing) renderSchools();
});
search.addEventListener('input', renderCards);
window.addEventListener('storage', event => {
  if (event.key !== null && !event.key.startsWith(prefix + 'result:')) return;
  renderCards();
  if (!editing) renderSchools();
});
renderSchools();
renderCards();
syncSharedSchool();
window.addEventListener('focus', () => {
  if (sharedScope(selected, filter.value)) updateShared(selected);
});

get('export-results').addEventListener('click', () => {
  if (!officialSchool(selected)) return;
  const payload = { school: selected.id, filter: filter.value, results: checkedResults() };
  const url = URL.createObjectURL(new Blob([JSON.stringify(payload)], { type: 'application/json' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'whats-blocked-results.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
});
submitResults.addEventListener('click', () => submitCheckedResults(checkedResults()));
const resultsFile = get('results-file');
get('import-results').addEventListener('click', () => resultsFile.click());
resultsFile.addEventListener('change', async () => {
  const file = resultsFile.files[0];
  resultsFile.value = '';
  if (!file) return;
  try {
    if (file.size > 4096) throw new Error();
    const payload = JSON.parse(await file.text());
    if (!sharedScope(selected, filter.value) || payload.school !== selected.id || payload.filter !== filter.value) {
      sharedNote.textContent = 'Select the school and web filter used for this export, then try again.';
      sharedNote.hidden = false;
      return;
    }
    const imported = Object.fromEntries(entries
      .map(([, , , url]) => [url, payload.results?.[url]])
      .filter(([, status]) => status === 'opens' || status === 'blocked'));
    if (!Object.keys(imported).length) throw new Error();
    await submitCheckedResults(imported);
  } catch {
    sharedNote.textContent = 'Could not read that checked-results file.';
    sharedNote.hidden = false;
  }
});

const colorMode = get('color-mode');
const colorKey = 'whats-blocked.color';
function applyColor() {
  document.documentElement.dataset.guideColor = colorMode.value;
}
try {
  const savedColor = localStorage.getItem(colorKey);
  if (Array.from(colorMode.options).some(option => option.value === savedColor)) {
    colorMode.value = savedColor;
  }
} catch {
  // The color selector still works for the current page.
}
colorMode.addEventListener('change', () => {
  applyColor();
  try { localStorage.setItem(colorKey, colorMode.value); } catch {}
});
applyColor();
