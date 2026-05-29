// UI layer — renders board, pickers, and wires up interactions

const { TRAIT_META, RULERS, UNITS_DATA, BOARD_ROWS, BOARD_COLS, BOARD_CELLS, makeUnit } = window.GameData;

const MAX_HP = 30;
let playerRuler = null, oppRuler = null;
let playerBoard = Array(BOARD_CELLS).fill(null); // flat 12 cells: row*4+col
let oppBoard    = Array(BOARD_CELLS).fill(null);
let editTarget  = { side: null, idx: null };
let battleResult = null;

// ── Helpers ─────────────────────────────────────

function traitColor(trait) { return TRAIT_META[trait]?.color || '#888'; }
function traitGlow(trait)  { return TRAIT_META[trait]?.glow  || '#88888844'; }
function traitIcon(trait)  { return TRAIT_META[trait]?.icon  || '·'; }
function unitColor(trait)  {
  const map = { Boss:'#3a2a08', Forest:'#0f2410', Goblin:'#162206', Clan:'#082030', Royal:'#1a0c30', Undead:'#2a0808' };
  return map[trait] || '#161b27';
}
function rarityColor(r) {
  return { common:'#9B9B9B', rare:'#56CCF2', epic:'#BB86FC', legendary:'#F2C94C' }[r] || '#888';
}
function starsDisplay(n) { return '★'.repeat(n) + '☆'.repeat(3 - n); }

// ── Tab switching ────────────────────────────────

function switchTab(t) {
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === t));
  document.querySelectorAll('.pane').forEach(p => p.classList.toggle('active', p.id === 'pane-' + t));
}
window.switchTab = switchTab;

// ── Ruler rendering ──────────────────────────────

function renderRulers() {
  ['player', 'opp'].forEach(side => {
    const el = document.getElementById(side + '-rulers');
    const sel = side === 'player' ? playerRuler : oppRuler;
    el.innerHTML = RULERS.map(r => `
      <div class="ruler-card ${sel === r.id ? 'selected' : ''}" style="--ruler-color:${r.color}" onclick="selectRuler('${side}','${r.id}')">
        <div class="ruler-name" style="color:${r.color}">${r.name}</div>
        <div class="ruler-ability">${r.passive}</div>
        <div class="ruler-season">Season ${r.season}</div>
      </div>`).join('');
  });
}

window.selectRuler = (side, id) => {
  if (side === 'player') playerRuler = id; else oppRuler = id;
  renderRulers();
  syncRulerLabels();
};

function syncRulerLabels() {
  const pr = RULERS.find(r => r.id === playerRuler);
  const or = RULERS.find(r => r.id === oppRuler);
  const pe = document.getElementById('player-ruler-label');
  const oe = document.getElementById('opp-ruler-label');
  if (pe) pe.textContent = pr ? pr.name : '—';
  if (oe) oe.textContent = or ? or.name : '—';
  if (pe) pe.style.color = pr ? pr.color : 'var(--text-dim)';
  if (oe) oe.style.color = or ? or.color : 'var(--text-dim)';
}

// ── Unit list ────────────────────────────────────

function renderUnitList() {
  const tf = document.getElementById('filter-trait')?.value || '';
  const units = tf ? UNITS_DATA.filter(u => u.trait === tf) : UNITS_DATA;
  document.getElementById('unit-roster').innerHTML = units.map(u => `
    <button class="unit-btn ${u.new ? 'new-unit' : ''}" onclick="addUnit('${u.id}')"
      style="border-left: 3px solid ${traitColor(u.trait)}">
      <div class="u-name">${u.name}</div>
      <div class="u-trait" style="color:${traitColor(u.trait)}">${traitIcon(u.trait)} ${u.trait}</div>
      <div class="u-stats" style="color:${rarityColor(u.rarity)}">${u.rarity}</div>
    </button>`).join('');
}
window.renderUnitList = renderUnitList;

function fillTraitFilter() {
  const sel = document.getElementById('filter-trait');
  const traits = [...new Set(UNITS_DATA.map(u => u.trait))].sort();
  sel.innerHTML = '<option value="">All traits</option>' +
    traits.map(t => `<option value="${t}">${traitIcon(t)} ${t}</option>`).join('');
}

// ── Board add unit ───────────────────────────────

window.addUnit = (uid) => {
  const side = document.getElementById('target-side').value;
  const board = side === 'player' ? playerBoard : oppBoard;
  const emptyIdx = board.findIndex(x => x === null);
  if (emptyIdx === -1) { showToast('Board is full (12 units max)'); return; }
  board[emptyIdx] = makeUnit(uid, 1);
  renderBoards();
};

// ── Board rendering ──────────────────────────────

function renderBoards() {
  renderBoard('player', playerBoard);
  renderBoard('opp', oppBoard);
}

function renderBoard(side, board) {
  const grid = document.getElementById(side + '-hex-grid');
  if (!grid) return;

  let html = '';
  for (let row = 0; row < BOARD_ROWS; row++) {
    const isOffset = row % 2 === 1;
    html += `<div class="hex-row${isOffset ? ' offset' : ''}">`;
    for (let col = 0; col < BOARD_COLS; col++) {
      const idx = row * BOARD_COLS + col;
      const u = board[idx];
      if (!u) {
        html += `<div class="hex-cell empty" onclick="handleCellClick('${side}',${idx})"></div>`;
      } else {
        const hpPct = Math.round((u.hp / u.maxHp) * 100);
        const hpClass = hpPct > 60 ? '' : hpPct > 30 ? 'mid' : 'low';
        const dead = u.dead ? 'dead' : '';
        html += `<div class="hex-cell occupied ${dead}" style="--unit-color:${unitColor(u.trait)};background:${unitColor(u.trait)}"
          onclick="openEdit('${side}',${idx})">
          <div class="unit-name" style="color:${traitColor(u.trait)}">${u.name}</div>
          <div class="unit-stars">${starsDisplay(u.stars)}</div>
          <div class="unit-hp-bar"><div class="unit-hp-fill ${hpClass}" style="width:${hpPct}%"></div></div>
        </div>`;
      }
    }
    html += '</div>';
  }
  grid.innerHTML = html;

  // Trait counts
  renderTraitBar(side, board);
}

function renderTraitBar(side, board) {
  const el = document.getElementById(side + '-traits');
  if (!el) return;
  const counts = {};
  board.filter(Boolean).forEach(u => { counts[u.trait] = (counts[u.trait] || 0) + 1; });
  el.innerHTML = Object.entries(counts).map(([t, c]) =>
    `<span class="trait-badge" style="background:${TRAIT_META[t]?.glow||'rgba(255,255,255,0.08)'};color:${traitColor(t)};border:1px solid ${traitColor(t)}44">
      ${traitIcon(t)} ${t} ×${c}</span>`).join('');
}

window.handleCellClick = (side, idx) => {
  // Empty cell: open unit picker targeting this side
  document.getElementById('target-side').value = side;
};

// ── Edit modal ───────────────────────────────────

window.openEdit = (side, idx) => {
  const board = side === 'player' ? playerBoard : oppBoard;
  const u = board[idx];
  if (!u) return;
  editTarget = { side, idx };
  document.getElementById('edit-title').textContent = u.name;
  document.getElementById('edit-trait').textContent = `${traitIcon(u.trait)} ${u.trait}`;
  document.getElementById('edit-trait').style.color = traitColor(u.trait);
  document.getElementById('edit-stats').textContent = `HP: ${u.maxHp}  ·  DMG: ${u.dmg}  ·  ${u.rarity}`;
  document.querySelectorAll('.star-btn').forEach((b, i) => b.classList.toggle('active', i + 1 === u.stars));
  document.getElementById('edit-modal').classList.add('open');
};

window.closeEdit = () => {
  document.getElementById('edit-modal').classList.remove('open');
  renderBoards();
};

window.setStars = (s) => {
  const board = editTarget.side === 'player' ? playerBoard : oppBoard;
  const u = board[editTarget.idx];
  if (!u) return;
  const base = UNITS_DATA.find(d => d.id === u.id) || { baseHp: u.maxHp, baseDmg: u.dmg };
  const m = window.GameData.STAR_MULT[s];
  u.stars = s;
  u.hp = Math.round(base.baseHp * m);
  u.maxHp = u.hp;
  u.dmg = Math.round(base.baseDmg * m);
  document.querySelectorAll('.star-btn').forEach((b, i) => b.classList.toggle('active', i + 1 === s));
  document.getElementById('edit-stats').textContent = `HP: ${u.maxHp}  ·  DMG: ${u.dmg}  ·  ${u.rarity}`;
};

window.removeUnit = () => {
  const board = editTarget.side === 'player' ? playerBoard : oppBoard;
  board[editTarget.idx] = null;
  closeEdit();
};

window.clearBoards = () => {
  playerBoard = Array(BOARD_CELLS).fill(null);
  oppBoard = Array(BOARD_CELLS).fill(null);
  renderBoards();
};

// ── HP bars ──────────────────────────────────────

function updateHp(pHp, oHp) {
  ['player-hp-val', 'res-player-hp'].forEach(id => { const e = document.getElementById(id); if (e) e.textContent = pHp; });
  ['opp-hp-val', 'res-opp-hp'].forEach(id => { const e = document.getElementById(id); if (e) e.textContent = oHp; });
  const pFill = document.getElementById('player-hp-fill');
  const oFill = document.getElementById('opp-hp-fill');
  if (pFill) pFill.style.width = Math.round(pHp / MAX_HP * 100) + '%';
  if (oFill) oFill.style.width = Math.round(oHp / MAX_HP * 100) + '%';
}

// ── Battle log ───────────────────────────────────

function addLog(text, type) {
  const log = document.getElementById('battle-log');
  if (!log) return;
  const d = document.createElement('div');
  d.className = 'log-line ' + (type || 'info');
  d.textContent = text;
  log.appendChild(d);
  log.scrollTop = log.scrollHeight;
}

// ── Start battle ─────────────────────────────────

window.startBattle = () => {
  const pUnits = playerBoard.filter(Boolean);
  const oUnits = oppBoard.filter(Boolean);
  if (!pUnits.length || !oUnits.length) { showToast('Both sides need at least one unit'); return; }

  switchTab('battle');
  const log = document.getElementById('battle-log');
  if (log) log.innerHTML = '';

  const engine = new window.BattleEngine(pUnits, oUnits, playerRuler, oppRuler);

  engine.runFull(
    (eng) => {
      // Drain new log entries
      while (eng.log.length > (eng._lastLogLen || 0)) {
        const entry = eng.log[eng._lastLogLen || 0];
        addLog(entry.text, entry.type);
        eng._lastLogLen = (eng._lastLogLen || 0) + 1;
      }
      updateHp(eng.playerHp, eng.oppHp);
    },
    (eng) => {
      // Final log flush
      while (eng.log.length > (eng._lastLogLen || 0)) {
        const entry = eng.log[eng._lastLogLen || 0];
        addLog(entry.text, entry.type);
        eng._lastLogLen = (eng._lastLogLen || 0) + 1;
      }
      updateHp(eng.playerHp, eng.oppHp);
      battleResult = eng;
      populateResults(eng);
    }
  );
};

// ── Results ──────────────────────────────────────

function populateResults(eng) {
  const winEl = document.getElementById('result-winner');
  const subEl = document.getElementById('result-sub');
  if (!winEl) return;
  if (eng.winner === 'player') {
    winEl.textContent = '🏆 Player Wins!';
    winEl.style.color = 'var(--gold)';
    subEl.textContent = `Opponent HP reduced to ${eng.oppHp}`;
  } else if (eng.winner === 'opp') {
    winEl.textContent = '🏆 Opponent Wins!';
    winEl.style.color = 'var(--red)';
    subEl.textContent = `Player HP reduced to ${eng.playerHp}`;
  } else {
    winEl.textContent = '⚖ Draw!';
    winEl.style.color = 'var(--text-sec)';
    subEl.textContent = 'Both sides fell simultaneously';
  }
  document.getElementById('res-player-hp').textContent = eng.playerHp;
  document.getElementById('res-opp-hp').textContent = eng.oppHp;
  const pSurv = document.getElementById('res-player-units');
  const oSurv = document.getElementById('res-opp-units');
  if (pSurv) pSurv.innerHTML = (eng.survivors?.player?.length
    ? eng.survivors.player.map(u => `<div style="padding:3px 0;color:${traitColor(u.trait)};font-size:12px">${u.name} — ${Math.round(u.hp)} HP</div>`).join('')
    : '<em style="color:var(--text-dim)">None survived</em>');
  if (oSurv) oSurv.innerHTML = (eng.survivors?.opp?.length
    ? eng.survivors.opp.map(u => `<div style="padding:3px 0;color:${traitColor(u.trait)};font-size:12px">${u.name} — ${Math.round(u.hp)} HP</div>`).join('')
    : '<em style="color:var(--text-dim)">None survived</em>');
}

// ── Toast ────────────────────────────────────────

function showToast(msg) {
  let t = document.getElementById('toast');
  if (!t) { t = document.createElement('div'); t.id = 'toast'; t.style.cssText='position:fixed;bottom:24px;left:50%;transform:translateX(-50%);background:#1e2535;border:1px solid rgba(255,255,255,0.15);color:#e8e8f0;padding:8px 20px;border-radius:8px;font-size:13px;z-index:300;transition:opacity .3s'; document.body.appendChild(t); }
  t.textContent = msg; t.style.opacity = '1';
  setTimeout(() => { t.style.opacity = '0'; }, 2000);
}

// ── Init ─────────────────────────────────────────

document.addEventListener('DOMContentLoaded', () => {
  fillTraitFilter();
  renderUnitList();
  renderRulers();
  renderBoards();
  updateHp(MAX_HP, MAX_HP);
  document.getElementById('filter-trait').addEventListener('change', renderUnitList);
});
