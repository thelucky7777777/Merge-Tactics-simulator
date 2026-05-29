// Battle Engine — turn-by-turn simulation

class BattleEngine {
  constructor(playerUnits, oppUnits, playerRuler, oppRuler) {
    const { makeUnit, applyTraitBonuses } = window.GameData;
    this.pUnits = playerUnits.filter(Boolean).map(u => ({ ...u }));
    this.oUnits = oppUnits.filter(Boolean).map(u => ({ ...u }));
    this.playerRuler = playerRuler;
    this.oppRuler = oppRuler;
    this.log = [];
    this.tick = 0;
    this.MAX_TICKS = 50;
    this.playerHp = 30;
    this.oppHp = 30;
    this.pTraitCounts = {};
    this.oTraitCounts = {};
    this.state = { tombstoneSpawned: false, wardenShielded: false };
    this.done = false;
    this.winner = null;
  }

  addLog(text, type = 'info') { this.log.push({ text, type, tick: this.tick }); }

  init() {
    this.addLog('═══════════ BATTLE START ═══════════', 'round');
    const pRuler = window.GameData.RULERS.find(r => r.id === this.playerRuler);
    const oRuler = window.GameData.RULERS.find(r => r.id === this.oppRuler);
    if (pRuler) this.addLog(`Player Ruler: ${pRuler.name} — ${pRuler.passive}`, 'ruler');
    if (oRuler) this.addLog(`Opponent Ruler: ${oRuler.name} — ${oRuler.passive}`, 'ruler');

    // Grand Warden shield at start
    if (this.playerRuler === 'grand_warden') {
      this.pUnits.forEach(u => { u.shield = Math.round(u.maxHp * 0.2); });
      this.addLog('🛡 Grand Warden shields all player allies (20% HP)', 'trait');
    }
    if (this.oppRuler === 'grand_warden') {
      this.oUnits.forEach(u => { u.shield = Math.round(u.maxHp * 0.2); });
      this.addLog('🛡 Grand Warden shields all opponent allies (20% HP)', 'trait');
    }

    this.pTraitCounts = window.GameData.applyTraitBonuses(this.pUnits, (t, type) => this.addLog('[Player] ' + t, type || 'trait'));
    this.oTraitCounts = window.GameData.applyTraitBonuses(this.oUnits, (t, type) => this.addLog('[Opp] ' + t, type || 'trait'));

    // Skeleton Dragon absorb at start
    this.absorbEffect(this.pUnits, '[Player]');
    this.absorbEffect(this.oUnits, '[Opp]');

    this.addLog('──────── Deploy complete · Battle! ────────', 'round');
  }

  absorbEffect(units, label) {
    const dragon = units.find(u => u.id === 'skeleton_dragon' && !u.dead);
    if (!dragon) return;
    const mults = { 1: 0.10, 2: 0.20, 3: 0.40 };
    const pct = mults[dragon.stars] || 0.10;
    const allies = units.filter(u => u.id !== 'skeleton_dragon' && !u.dead);
    let totalHp = 0, totalDmg = 0;
    allies.forEach(u => { const h = Math.round(u.hp * pct); totalHp += h; u.hp -= h; u.maxHp -= h; totalDmg += Math.round(u.dmg * pct); u.dmg = Math.round(u.dmg * (1 - pct)); });
    dragon.hp += totalHp; dragon.maxHp += totalHp; dragon.dmg += totalDmg;
    this.addLog(`${label} Skeleton Dragon absorbs ${pct*100}% HP+DMG from ${allies.length} allies`, 'trait');
  }

  alive(units) { return units.filter(u => !u.dead && u.hp > 0); }

  dealDamage(attacker, target, dmg) {
    if (target.shield > 0) {
      const shieldAbs = Math.min(target.shield, dmg);
      target.shield -= shieldAbs;
      dmg -= shieldAbs;
    }
    const dr = attacker.invisible ? 0 : (target.dmgReduction || 0);
    const finalDmg = Math.round(dmg * (1 - dr));
    target.hp = Math.max(0, target.hp - finalDmg);
    if (target.hp === 0) target.dead = true;
    return finalDmg;
  }

  tick_() {
    if (this.done) return;
    this.tick++;

    const pAlive = this.alive(this.pUnits);
    const oAlive = this.alive(this.oUnits);

    if (pAlive.length === 0 || oAlive.length === 0) { this.resolveEnd(pAlive, oAlive); return; }
    if (this.tick > this.MAX_TICKS) { this.resolveEnd(pAlive, oAlive, true); return; }

    this.addLog(`─── Tick ${this.tick} ───`, 'tick');

    // Tomb Queen skeleton spawn
    if (this.playerRuler === 'tomb_queen' && this.tick % 3 === 0) {
      const sk = window.GameData.makeUnit('skeleton', 1);
      this.pUnits.push(sk);
      this.addLog(`🪦 Tomb Queen Tombstone spawns a Skeleton!`, 'special');
    }
    if (this.oppRuler === 'tomb_queen' && this.tick % 3 === 0) {
      const sk = window.GameData.makeUnit('skeleton', 1);
      this.oUnits.push(sk);
      this.addLog(`🪦 [Opp] Tomb Queen spawns a Skeleton!`, 'special');
    }

    this.executeAttacks(this.alive(this.pUnits), this.alive(this.oUnits), this.oTraitCounts, this.oUnits, this.pUnits, 'Player');
    this.executeAttacks(this.alive(this.oUnits), this.alive(this.pUnits), this.pTraitCounts, this.pUnits, this.oUnits, 'Opp');
  }

  executeAttacks(attackers, defenders, defTraitCounts, defAll, atkAll, label) {
    attackers.forEach(atk => {
      if (atk.dead) return;
      const alive = defenders.filter(u => !u.dead && u.hp > 0);
      if (alive.length === 0) return;

      // Skip invisible targets (50% evade chance)
      const targets = [];
      if (atk.range === 'splash' || atk.range === 'aoe') {
        targets.push(...alive.slice(0, Math.min(3, alive.length)));
      } else if (atk.range === 'bounce') {
        targets.push(...alive.slice(0, Math.min(2, alive.length)));
      } else {
        // Dash ignores first target, jumps to back
        const t = atk.range === 'dash' && alive.length > 1 ? alive[alive.length - 1] : alive[0];
        targets.push(t);
      }

      const baseDmg = atk.range === 'dash' ? Math.round(atk.dmg * 2) : atk.dmg;
      const rangeTag = { melee:'[M]', ranged:'[R]', splash:'[S]', aoe:'[A]', dash:'[D]', bounce:'[B]', building:'[B]' }[atk.range] || '';

      targets.forEach(tgt => {
        if (tgt.dead) return;
        if (tgt.invisible && Math.random() < 0.5) {
          this.addLog(`  ${label} ${atk.name}${rangeTag} → ${tgt.name}: MISS (invisible)`, 'miss');
          tgt.invisible = false; // breaks invisibility after attempt
          return;
        }
        const dealt = this.dealDamage(atk, tgt, baseDmg);
        const hpStr = tgt.dead ? '☠' : `${tgt.hp} HP`;
        const shieldStr = tgt.shield > 0 ? ` (shield: ${tgt.shield})` : '';
        this.addLog(`  ${label} ${atk.name}${rangeTag} → ${tgt.name}: ${dealt} dmg · ${hpStr}${shieldStr}`, 'attack');

        if (tgt.dead) {
          this.addLog(`  ✗ ${tgt.name} is defeated!`, 'death');

          // Undead buff on death
          const undeadAllies = atkAll.filter(u => !u.dead && u.trait === 'Undead');
          if ((label === 'Player' ? this.pTraitCounts : this.oTraitCounts)['Undead'] >= 2 && undeadAllies.length > 0) {
            undeadAllies.forEach(u => { u.hp += 50; u.maxHp += 50; u.dmg += 20; });
            this.addLog(`  💀 Undead trait — all Undead allies gain +50HP +20DMG`, 'trait');
          }

          // Skeleton King summon on kill
          if (atk.id === 'skeleton_king') {
            const sk = window.GameData.makeUnit('skeleton', atk.stars);
            atkAll.push(sk);
            this.addLog(`  💀 Skeleton King summons a Skeleton!`, 'special');
          }

          // Goblin Cage release
          if (tgt.id === 'goblin_cage') {
            const gb = window.GameData.makeUnit('goblin_brawler', tgt.stars);
            defAll.push(gb);
            this.addLog(`  🧪 Goblin Cage destroyed — Goblin Brawler released!`, 'special');
          }
        }
      });

      // Mini PEKKA pancake
      if (atk.id === 'mini_pekka' && Math.random() < 0.25) {
        const allies = atkAll.filter(u => !u.dead && u.id !== 'mini_pekka');
        if (allies.length) {
          const lucky = allies[Math.floor(Math.random() * allies.length)];
          lucky.dmg = Math.round(lucky.dmg * 1.1);
          lucky.hp = Math.min(lucky.hp + 100, lucky.maxHp);
          this.addLog(`  🥞 Mini P.E.K.K.A's pancake levels up ${lucky.name}!`, 'special');
        }
      }
    });
  }

  resolveEnd(pAlive, oAlive, timeout = false) {
    this.done = true;
    if (timeout) {
      this.addLog('⏱ Time limit reached!', 'round');
    }
    const pSurv = this.alive(this.pUnits);
    const oSurv = this.alive(this.oUnits);

    if (pSurv.length > 0 && oSurv.length === 0) {
      const dmg = pSurv.length + 1;
      this.oppHp = Math.max(0, this.oppHp - dmg);
      this.addLog(`Opponent loses ${dmg} HP (${pSurv.length} survivors + Ruler)`, 'death');
      this.winner = 'player';
    } else if (oSurv.length > 0 && pSurv.length === 0) {
      const dmg = oSurv.length + 1;
      this.playerHp = Math.max(0, this.playerHp - dmg);
      this.addLog(`Player loses ${dmg} HP (${oSurv.length} survivors + Ruler)`, 'death');
      this.winner = 'opp';
    } else {
      this.addLog('Both sides fall simultaneously — Draw!', 'round');
      this.winner = 'draw';
    }

    const label = this.winner === 'player' ? '🏆 PLAYER WINS!' : this.winner === 'opp' ? '🏆 OPPONENT WINS!' : '⚖ DRAW!';
    this.addLog(`═══════ ${label} ═══════`, 'win');
    this.survivors = { player: pSurv, opp: oSurv };
  }

  runFull(onTick, onDone) {
    this.init();
    const runNext = () => {
      if (this.done) { onDone && onDone(this); return; }
      this.tick_();
      onTick && onTick(this);
      setTimeout(runNext, 60);
    };
    runNext();
  }
}

window.BattleEngine = BattleEngine;
