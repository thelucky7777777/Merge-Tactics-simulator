// Merge Tactics Season 9 — May 26 2026
// All game data: units, rulers, traits

const STAR_MULT = { 1: 1.0, 2: 1.5, 3: 2.2 };

const TRAIT_META = {
  Boss:   { color: '#FFB347', glow: '#FFB34755', icon: '👑', breakpoints: [1, 2] },
  Forest: { color: '#6FCF6F', glow: '#6FCF6F55', icon: '🌿', breakpoints: [2, 4] },
  Goblin: { color: '#A8E063', glow: '#A8E06355', icon: '🧪', breakpoints: [2, 4] },
  Clan:   { color: '#56CCF2', glow: '#56CCF255', icon: '⚔',  breakpoints: [2, 4] },
  Royal:  { color: '#BB86FC', glow: '#BB86FC55', icon: '♛',  breakpoints: [2, 4] },
  Undead: { color: '#EB5757', glow: '#EB575755', icon: '☠',  breakpoints: [2, 4] },
};

const RULERS = [
  { id: 'tomb_queen',     name: 'Tomb Queen',     season: 9, color: '#EB5757',
    passive: 'Spawns Tombstone at battle start — Skeletons spawn each tick, power Undead trait',
    quest: ['Tombstone summons 10 units', '25 units', '80 units'] },
  { id: 'echo_sage',      name: 'Echo Sage',      season: 9, color: '#56CCF2',
    passive: 'Knocking out an enemy copies them onto your bench',
    quest: ['Knock out 2 enemies', '6 enemies', '18 enemies'] },
  { id: 'loong',          name: 'Elixir Loong',   season: 8, color: '#FFB347',
    passive: '+3 Elixir on consecutive round wins',
    quest: ['Win 2 consecutive rounds', '3 rounds', '5 rounds'] },
  { id: 'empress',        name: 'Spirit Empress', season: 7, color: '#BB86FC',
    passive: '+1 Elixir per merge performed',
    quest: ['Merge 3 troops', '15 troops', '50 troops'] },
  { id: 'goblin_queen',   name: 'Goblin Queen',   season: 6, color: '#A8E063',
    passive: 'Chance to spawn a Goblin troop on each merge',
    quest: ['Earn 3 Goblin units', '10 units', '25 units'] },
  { id: 'royale_king',    name: 'Royale King',    season: 1, color: '#F2C94C',
    passive: '+4 Elixir every time you lose a round',
    quest: ['Lose 2 rounds', '3 rounds', '4 rounds'] },
  { id: 'battle_machine', name: 'Battle Machine', season: 5, color: '#9B9B9B',
    passive: 'Buildings deal bonus damage and count toward quest',
    quest: ['Buildings destroy 2 enemies', '8 enemies', '20 enemies'] },
  { id: 'dagger_duchess', name: 'Dagger Duchess', season: 7, color: '#F2994A',
    passive: 'Bonus damage when winning rounds in under 8 seconds',
    quest: ['Win 1 fast round', '2 rounds', '4 rounds'] },
  { id: 'grand_warden',   name: 'Grand Warden',   season: 8, color: '#27AE60',
    passive: 'Applies shields to ALL friendly troops at battle start (20% HP)',
    quest: ['Shield 3 allies', '10 allies', '25 allies'] },
];

const UNITS_DATA = [
  // Boss
  { id: 'pekka',           name: 'P.E.K.K.A',       trait: 'Boss',   baseHp: 1800, baseDmg: 320, speed: 1.0, range: 'melee',    rarity: 'epic',      row: 0, new: false },
  { id: 'mini_pekka',      name: 'Mini P.E.K.K.A',  trait: 'Boss',   baseHp: 900,  baseDmg: 260, speed: 1.1, range: 'melee',    rarity: 'rare',      row: 0, new: false },
  { id: 'mega_knight',     name: 'Mega Knight',      trait: 'Boss',   baseHp: 1400, baseDmg: 200, speed: 0.9, range: 'splash',   rarity: 'epic',      row: 0, new: false },
  { id: 'boss_bandit',     name: 'Boss Bandit',      trait: 'Boss',   baseHp: 600,  baseDmg: 180, speed: 1.3, range: 'dash',     rarity: 'rare',      row: 1, new: true },
  // Forest
  { id: 'magic_archer',    name: 'Magic Archer',     trait: 'Forest', baseHp: 500,  baseDmg: 140, speed: 1.4, range: 'bounce',   rarity: 'legendary', row: 2, new: true },
  { id: 'firecracker',     name: 'Firecracker',      trait: 'Forest', baseHp: 480,  baseDmg: 160, speed: 1.2, range: 'aoe',      rarity: 'rare',      row: 2, new: true },
  // Clan
  { id: 'valkyrie',        name: 'Valkyrie',         trait: 'Clan',   baseHp: 1000, baseDmg: 170, speed: 1.0, range: 'splash',   rarity: 'rare',      row: 0, new: false },
  { id: 'wizard',          name: 'Wizard',           trait: 'Clan',   baseHp: 550,  baseDmg: 190, speed: 0.9, range: 'aoe',      rarity: 'epic',      row: 2, new: false },
  { id: 'archer_queen',    name: 'Archer Queen',     trait: 'Clan',   baseHp: 650,  baseDmg: 210, speed: 1.3, range: 'ranged',   rarity: 'legendary', row: 2, new: false },
  { id: 'barbarian',       name: 'Barbarian',        trait: 'Clan',   baseHp: 800,  baseDmg: 130, speed: 1.2, range: 'melee',    rarity: 'common',    row: 0, new: false },
  // Royal
  { id: 'monk',            name: 'Monk',             trait: 'Royal',  baseHp: 900,  baseDmg: 155, speed: 1.1, range: 'melee',    rarity: 'legendary', row: 0, new: false },
  { id: 'golden_knight',   name: 'Golden Knight',    trait: 'Royal',  baseHp: 750,  baseDmg: 175, speed: 1.2, range: 'dash',     rarity: 'legendary', row: 1, new: false },
  { id: 'giant',           name: 'Giant',            trait: 'Royal',  baseHp: 1600, baseDmg: 100, speed: 0.8, range: 'melee',    rarity: 'rare',      row: 0, new: false },
  { id: 'royal_giant',     name: 'Royal Giant',      trait: 'Royal',  baseHp: 1400, baseDmg: 110, speed: 0.85, range: 'ranged',  rarity: 'rare',      row: 1, new: false },
  // Undead
  { id: 'skeleton_king',   name: 'Skeleton King',    trait: 'Undead', baseHp: 700,  baseDmg: 145, speed: 1.1, range: 'splash',   rarity: 'legendary', row: 0, new: false },
  { id: 'skeleton_dragon', name: 'Skel. Dragon',     trait: 'Undead', baseHp: 800,  baseDmg: 165, speed: 1.0, range: 'aoe',      rarity: 'epic',      row: 1, new: false },
  { id: 'bomber',          name: 'Bomber',           trait: 'Undead', baseHp: 420,  baseDmg: 150, speed: 1.0, range: 'aoe',      rarity: 'common',    row: 2, new: false },
  // Goblin
  { id: 'goblin_cage',     name: 'Goblin Cage',      trait: 'Goblin', baseHp: 700,  baseDmg: 0,   speed: 0,   range: 'building', rarity: 'rare',      row: 0, new: true },
  { id: 'spear_goblins',   name: 'Spear Goblins',    trait: 'Goblin', baseHp: 320,  baseDmg: 120, speed: 1.4, range: 'ranged',   rarity: 'common',    row: 2, new: true },
  { id: 'goblin_machine',  name: 'Goblin Machine',   trait: 'Goblin', baseHp: 750,  baseDmg: 140, speed: 1.0, range: 'aoe',      rarity: 'epic',      row: 1, new: false },
];

function makeUnit(id, stars = 1) {
  const base = id === 'skeleton'
    ? { id:'skeleton', name:'Skeleton', trait:'Undead', baseHp:180, baseDmg:80, speed:1.5, range:'melee', rarity:'common', row:0 }
    : id === 'goblin_brawler'
    ? { id:'goblin_brawler', name:'Goblin Brawler', trait:'Goblin', baseHp:350, baseDmg:110, speed:1.4, range:'melee', rarity:'common', row:0 }
    : UNITS_DATA.find(u => u.id === id);
  if (!base) return null;
  const m = STAR_MULT[stars] || 1;
  return { ...base, stars, hp: Math.round(base.baseHp * m), maxHp: Math.round(base.baseHp * m), dmg: Math.round(base.baseDmg * m), shield: 0, dmgReduction: 0, invisible: false, dead: false };
}

function applyTraitBonuses(units, logFn) {
  const counts = {};
  units.filter(Boolean).forEach(u => { counts[u.trait] = (counts[u.trait] || 0) + 1; });
  Object.entries(counts).forEach(([trait, count]) => {
    if (trait === 'Boss' && count >= 1) {
      units.filter(u => u && u.trait === 'Boss').forEach(u => { u.hp = Math.round(u.hp * 1.15); u.maxHp = u.hp; u.dmg = Math.round(u.dmg * 1.10); });
      logFn(`⚡ Boss (${count}) — Boss units +15% HP, +10% DMG`, 'trait');
    }
    if (trait === 'Clan' && count >= 2) {
      const s = units.filter(u => u && u.trait === 'Clan').sort((a, b) => b.hp - a.hp)[0];
      if (s) { s.hp = Math.round(s.hp * 1.20); s.maxHp = s.hp; logFn(`⚡ Clan (${count}) — ${s.name} gains +20% HP bonus`, 'trait'); }
    }
    if (trait === 'Royal' && count >= 2) {
      units.filter(u => u && u.trait === 'Royal').forEach(u => { u.dmgReduction = 0.15; });
      logFn(`⚡ Royal (${count}) — Royal troops take 15% less damage`, 'trait');
    }
    if (trait === 'Forest' && count >= 2) {
      const w = units.filter(u => u && u.trait === 'Forest').sort((a, b) => a.hp - b.hp)[0];
      if (w) { w.invisible = true; logFn(`⚡ Forest (${count}) — ${w.name} starts invisible`, 'trait'); }
    }
    if (trait === 'Undead' && count >= 2) {
      logFn(`⚡ Undead (${count}) — each death permanently buffs surviving Undead (+50HP, +20DMG)`, 'trait');
    }
    if (trait === 'Goblin' && count >= 2) {
      logFn(`⚡ Goblin (${count}) — periodic Goblin Orbs spawn during battle`, 'trait');
    }
    if (trait === 'Grand Warden bonus' && count >= 1) {
      units.forEach(u => { if (u) u.shield = Math.round(u.maxHp * 0.2); });
    }
  });
  return counts;
}

const BOARD_ROWS = 3;
const BOARD_COLS = 4;
const BOARD_CELLS = BOARD_ROWS * BOARD_COLS;

window.GameData = { STAR_MULT, TRAIT_META, RULERS, UNITS_DATA, BOARD_ROWS, BOARD_COLS, BOARD_CELLS, makeUnit, applyTraitBonuses };
