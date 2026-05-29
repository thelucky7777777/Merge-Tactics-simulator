# Merge Tactics Simulator

A browser-based battle simulator for Clash Royale's **Merge Tactics** mini-game, based on the **Season 9 update (May 26, 2026)**.

## Features

- **All 9 Rulers** — Tomb Queen, Echo Sage, Elixir Loong, Spirit Empress, Goblin Queen, Royale King, Battle Machine, Dagger Duchess, Grand Warden (with passive abilities modelled in battle)
- **20 Season 9 troops** across 6 traits — including new S9 units: Boss Bandit, Firecracker, Goblin Cage, Magic Archer
- **Hexagonal battlefield** — 3 rows × 4 columns per side, matching the real game layout
- **Turn-by-turn combat log** — targeting, damage, death events, trait triggers, special abilities
- **Trait system** — Boss, Clan, Royal, Forest, Undead, Goblin bonuses at breakpoints
- **Star levels** — 1★ / 2★ / 3★ scaling (×1.0 / ×1.5 / ×2.2 stats)
- **Special mechanics** — Skeleton King summons, Goblin Cage release, Skeleton Dragon absorb, Tomb Queen Tombstone spawns, Grand Warden shields, Mini P.E.K.K.A pancake

## How to Use

### Play directly (no server needed)
Open `index.html` in any modern browser.

### GitHub Pages
1. Fork or push this repo to GitHub
2. Go to **Settings → Pages → Source: main branch / root**
3. Your simulator will be live at `https://<username>.github.io/<repo-name>/`

## File Structure

```
merge-tactics-sim/
├── index.html          # Main app shell + tab structure
├── css/
│   └── style.css       # Full dark theme, hex grid, animations
├── js/
│   ├── data.js         # All game data (units, rulers, traits, makeUnit)
│   ├── engine.js       # Battle simulation engine (BattleEngine class)
│   └── ui.js           # Rendering, board management, event handlers
└── README.md
```

## Extending the Simulator

### Add a new unit
In `js/data.js`, append to `UNITS_DATA`:
```js
{ id: 'my_unit', name: 'My Unit', trait: 'Clan', baseHp: 600, baseDmg: 150,
  speed: 1.2, range: 'ranged', rarity: 'rare', row: 1, new: true },
```

### Add a ruler passive
In `js/engine.js`, add a case inside `init()` or `tick_()` checking `this.playerRuler === 'your_ruler_id'`.

### Change board size
Edit `BOARD_ROWS` / `BOARD_COLS` in `js/data.js` and update the hex grid CSS in `css/style.css`.

## Data Sources

Based on official Season 9 patch notes (May 26, 2026):
- Tomb Queen as new Ruler with Regal Revival ability
- Echo Sage returning Ruler
- 4 new troops: Boss Bandit, Firecracker, Goblin Cage, Magic Archer
- Single-trait system (all troops have exactly one trait)
- Trait reworks: Boss, Forest, Goblin, Clan, Royal, Undead
- 25-troop main pool + 9 Quest Orb exclusives

## Season 9 Trait Reference

| Trait | Breakpoint | Effect |
|-------|-----------|--------|
| Boss | 1+ | +15% HP, +10% DMG to all Boss units |
| Clan | 2+ | Strongest Clan unit gains +20% HP |
| Royal | 2+ | Royal troops take 15% less damage |
| Forest | 2+ | Lowest-HP Forest troop gains invisibility |
| Undead | 2+ | Each death permanently buffs surviving Undead (+50 HP, +20 DMG) |
| Goblin | 2+ | Periodic Goblin Orbs spawn additional goblins |

---
*Fan-made simulator — not affiliated with Supercell.*
