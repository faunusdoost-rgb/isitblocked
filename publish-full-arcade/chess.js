(() => {
  const board = document.getElementById('chess-board');
  const status = document.getElementById('chess-status');
  const mode = document.getElementById('chess-mode');
  const level = document.getElementById('chess-level');
  const copy = document.getElementById('chess-copy');
  const copyStatus = document.getElementById('chess-copy-status');
  const pgnText = document.getElementById('chess-pgn');
  const moveList = document.getElementById('chess-moves');
  const layout = document.getElementById('fullscreen-game');
  const promotion = document.getElementById('chess-promotion');
  const game = new window.ArcadeChessRules.Chess();
  const files = 'abcdefgh';
  const names = { k: 'king', q: 'queen', r: 'rook', b: 'bishop', n: 'knight', p: 'pawn' };
  const symbols = { w: '♔♕♖♗♘♙', b: '♚♛♜♝♞♟' };
  const pieceTypes = 'kqrbnp';
  const searchMilliseconds = 5000;
  const squares = [];
  let selected;
  let destinations = [];
  let lastMove;
  let pendingPromotion;
  let engine;
  let engineReady = false;
  let engineTimer;
  let engineError = false;
  let pendingEngine;
  let focusIndex = 0;

  function preference(id, attribute) {
    const control = document.getElementById(id);
    try {
      const saved = localStorage.getItem(id);
      if (Array.from(control.options).some(option => option.value === saved)) control.value = saved;
    } catch {}
    const apply = () => {
      layout.dataset[attribute] = control.value;
      try { localStorage.setItem(id, control.value); } catch {}
      render();
    };
    control.addEventListener('change', apply);
    apply();
  }

  function colorName(color) {
    return color === 'w' ? 'White' : 'Black';
  }

  function computerTurn() {
    return mode.value === 'solo' && game.turn() === 'b';
  }

  function addCoordinate(button, value, kind) {
    const label = document.createElement('span');
    label.className = 'chess-coordinate ' + kind;
    label.setAttribute('aria-hidden', 'true');
    label.textContent = value;
    button.append(label);
  }

  for (let row = 0; row < 8; row++) {
    for (let column = 0; column < 8; column++) {
      const square = files[column] + (8 - row);
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'chess-square';
      button.classList.toggle('dark', (row + column) % 2 === 1);
      const glyph = document.createElement('span');
      glyph.className = 'chess-piece';
      glyph.setAttribute('aria-hidden', 'true');
      button.append(glyph);
      if (column === 0) addCoordinate(button, 8 - row, 'rank');
      if (row === 7) addCoordinate(button, files[column], 'file');
      const index = squares.length;
      button.addEventListener('focus', () => setFocus(index));
      button.addEventListener('click', () => selectSquare(square));
      board.append(button);
      squares.push({ square, button, glyph });
    }
  }

  function setFocus(index) {
    squares[focusIndex].button.tabIndex = -1;
    focusIndex = index;
    squares[index].button.tabIndex = 0;
  }

  board.addEventListener('keydown', event => {
    const offsets = { ArrowLeft: [0, -1], ArrowRight: [0, 1], ArrowUp: [-1, 0], ArrowDown: [1, 0] };
    const offset = offsets[event.key];
    if (!Array.isArray(offset)) return;
    event.preventDefault();
    const row = Math.floor(focusIndex / 8) + offset[0];
    const column = focusIndex % 8 + offset[1];
    if (row >= 0 && row < 8 && column >= 0 && column < 8) squares[row * 8 + column].button.focus();
  });

  function gameStatus() {
    const side = colorName(game.turn());
    if (game.isCheckmate()) return 'Checkmate · ' + colorName(game.turn() === 'w' ? 'b' : 'w') + ' wins';
    if (game.isStalemate()) return 'Draw · Stalemate';
    if (game.isInsufficientMaterial()) return 'Draw · Insufficient material';
    if (game.isThreefoldRepetition()) return 'Draw · Threefold repetition';
    if (game.isDrawByFiftyMoves()) return 'Draw · Fifty-move rule';
    if (computerTurn() && engineError) return 'Could not run Stockfish. Restart to try again.';
    const turn = computerTurn()
      ? 'Black to move · ' + (engineReady ? 'Computer thinking' : 'Loading Stockfish')
      : side + ' to move';
    return game.isCheck() ? turn + ' · ' + side + ' is in check' : turn;
  }

  function render() {
    const blocked = computerTurn() || game.isGameOver();
    for (const { square, button, glyph } of squares) {
      const piece = game.get(square);
      const legal = destinations.some(move => move.to === square);
      const chosen = selected === square;
      const description = piece ? colorName(piece.color) + ' ' + names[piece.type] : 'empty';
      const pieceStyle = layout.dataset.pieces;
      glyph.textContent = !piece ? '' : pieceStyle === 'letters' ? piece.type.toUpperCase()
        : symbols[pieceStyle === 'classic' || !pieceStyle ? piece.color : 'b'][pieceTypes.indexOf(piece.type)];
      glyph.classList.toggle('white-piece', piece?.color === 'w');
      button.setAttribute('aria-label', square + ', ' + description + (legal ? ', legal destination' : ''));
      button.setAttribute('aria-pressed', String(chosen));
      button.setAttribute('aria-disabled', String(blocked));
      button.classList.toggle('occupied', Boolean(piece));
      button.classList.toggle('last-move', lastMove?.from === square || lastMove?.to === square);
      button.classList.toggle('selected', chosen);
      button.classList.toggle('legal-target', legal);
    }
    const message = gameStatus();
    if (status.textContent !== message) status.textContent = message;
  }

  function selectSquare(square) {
    if (computerTurn() || game.isGameOver() || promotion.open) return;
    const move = destinations.find(candidate => candidate.to === square);
    if (move?.promotion) {
      pendingPromotion = { from: move.from, to: move.to };
      promotion.returnValue = 'cancel';
      promotion.showModal();
    } else if (move) {
      play(move);
    } else {
      const piece = game.get(square);
      selected = selected !== square && piece?.color === game.turn() ? square : undefined;
      destinations = selected ? game.moves({ square: selected, verbose: true }) : [];
      render();
    }
  }

  promotion.addEventListener('keydown', event => event.stopPropagation());
  promotion.addEventListener('close', () => {
    const move = pendingPromotion;
    pendingPromotion = undefined;
    if (move && ['q', 'r', 'b', 'n'].includes(promotion.returnValue)) {
      play({ ...move, promotion: promotion.returnValue });
    }
  });

  function stopEngine() {
    pendingEngine = undefined;
    clearTimeout(engineTimer);
    engine?.terminate();
    engine = undefined;
    engineReady = false;
  }

  function failEngine() {
    stopEngine();
    engineError = true;
    render();
  }

  function search() {
    const moves = game.history({ verbose: true })
      .map(move => move.from + move.to + (move.promotion || ''));
    engine.postMessage('position startpos moves ' + moves.join(' '));
    engine.postMessage('go movetime ' + searchMilliseconds);
    engineTimer = setTimeout(failEngine, searchMilliseconds + 15000);
  }

  function createEngine() {

    return new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = 'stockfish/stockfish-19-local.js';
      script.onload = () => {
        script.remove();
        try {
          const url = URL.createObjectURL(new Blob(
            ['(' + window.arcadeStockfishLocal.toString() + ')();'],
            { type: 'text/javascript' }
          ));
          try {
            resolve(new Worker(url));
          } finally {
            URL.revokeObjectURL(url);
          }
        } catch (error) {
          reject(error);
        }
      };
      script.onerror = () => {
        script.remove();
        reject(new Error('Could not load the local Stockfish script'));
      };
      document.head.append(script);
    });
  }

  async function startEngine() {
    const request = {};
    pendingEngine = request;
    try {
      const worker = await createEngine();
      if (pendingEngine !== request) {
        worker.terminate();
        return;
      }
      engine = worker;
      worker.onerror = () => {
        if (engine === worker) failEngine();
      };
      worker.onmessage = ({ data }) => {
        if (engine !== worker || typeof data !== 'string') return;
        const line = data.trim();
        if (line === 'uciok') {
          worker.postMessage('setoption name Skill Level value ' + level.value);
          worker.postMessage('setoption name UCI_LimitStrength value false');
          worker.postMessage('setoption name Hash value 64');
          worker.postMessage('isready');
        } else if (line === 'readyok' && !engineReady) {
          clearTimeout(engineTimer);
          engineReady = true;
          render();
          search();
        } else if (line.startsWith('bestmove ') && computerTurn() && !game.isGameOver()) {
          clearTimeout(engineTimer);
          const [, uci] = line.split(/\s+/);
          const move = game.moves({ verbose: true }).find(candidate =>
            candidate.from + candidate.to + (candidate.promotion || '') === uci);
          if (move) play(move);
          else failEngine();
        }
      };
      engineTimer = setTimeout(failEngine, 60000);
      worker.postMessage('uci');
    } catch {
      if (pendingEngine === request) failEngine();
    }
  }

  function play(move) {
    const turnNumber = game.moveNumber();
    lastMove = game.move(move);
    if (lastMove.color === 'w') {
      const row = document.createElement('li');
      row.value = turnNumber;
      moveList.append(row);
    }
    const notation = document.createElement('span');
    notation.textContent = lastMove.san;
    moveList.lastElementChild.append(notation);
    moveList.scrollTop = moveList.scrollHeight;
    document.getElementById('chess-no-moves').hidden = true;
    copy.disabled = false;
    copyStatus.textContent = '';
    pgnText.hidden = true;
    selected = undefined;
    destinations = [];
    render();
    if (game.isGameOver()) stopEngine();
    else if (computerTurn() && engineReady) search();
    else if (computerTurn()) startEngine();
  }

  function restart() {
    stopEngine();
    engineError = false;
    pendingPromotion = undefined;
    if (promotion.open) promotion.close();
    game.reset();
    moveList.replaceChildren();
    document.getElementById('chess-no-moves').hidden = false;
    copy.disabled = true;
    pgnText.hidden = true;
    pgnText.value = '';
    copyStatus.textContent = '';
    selected = undefined;
    destinations = [];
    lastMove = undefined;
    if (!board.contains(document.activeElement)) setFocus(0);
    render();
  }

  mode.value = 'local';
  mode.addEventListener('change', () => {
    document.getElementById('chess-level-control').hidden = mode.value !== 'solo';
    restart();
  });
  level.addEventListener('change', () => {
    stopEngine();
    engineError = false;
    if (computerTurn() && !game.isGameOver()) startEngine();
    render();
  });
  copy.addEventListener('click', async () => {
    const result = game.isCheckmate() ? (game.turn() === 'b' ? '1-0' : '0-1') : game.isDraw() ? '1/2-1/2' : '*';
    game.setHeader('Event', 'Little Arcade Chess');
    game.setHeader('White', 'White');
    game.setHeader('Black', mode.value === 'solo' ? 'Stockfish' : 'Black');
    game.setHeader('Result', result);
    const pgn = game.pgn({maxWidth:80});
    try {
      await navigator.clipboard.writeText(pgn);
      copyStatus.textContent = 'PGN copied';
    } catch {
      pgnText.value = pgn;
      pgnText.hidden = false;
      pgnText.select();
      if (document.execCommand('copy')) {
        pgnText.hidden = true;
        copy.focus();
        copyStatus.textContent = 'PGN copied';
      } else {
        copyStatus.textContent = 'Select and copy the PGN below.';
      }
    }
  });
  document.getElementById('restart').addEventListener('click', restart);
  preference('chess-board-style', 'board');
  preference('chess-piece-style', 'pieces');
  restart();
})();
