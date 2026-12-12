/**
 * DraftSight AI — Bo5 Fearless Draft Tactical Engine
 *
 * Implements:
 * - Official 20-step LoL Tournament Draft turn order (Ban/Pick Phase 1 & Phase 2)
 * - Global Fearless Draft Bo5 carryover lockouts (Games 1..5)
 * - Optimal flex-aware role assignment across TOP / JUNGLE / MID / ADC / SUPPORT
 * - 6-axis composition archetype & damage balance analyzer
 * - Real-time Blue vs Red win-probability & matchup evaluator
 * - Context-aware AI Pick & Ban recommendation engine with coaching rationale
 * - Live Fearless-adjusted opponent macro scouting & pool-exhaustion telemetry
 */

import crypto from 'node:crypto';
import { ROLES } from '../data/proMetaData.js';

export const DRAFT_SEQUENCE = [
  // Phase 1 Bans (6)
  { step: 0, phase: 1, type: 'ban', side: 'blue', slot: 1, label: 'Blue Ban 1' },
  { step: 1, phase: 1, type: 'ban', side: 'red', slot: 1, label: 'Red Ban 1' },
  { step: 2, phase: 1, type: 'ban', side: 'blue', slot: 2, label: 'Blue Ban 2' },
  { step: 3, phase: 1, type: 'ban', side: 'red', slot: 2, label: 'Red Ban 2' },
  { step: 4, phase: 1, type: 'ban', side: 'blue', slot: 3, label: 'Blue Ban 3' },
  { step: 5, phase: 1, type: 'ban', side: 'red', slot: 3, label: 'Red Ban 3' },
  // Phase 1 Picks (6)
  { step: 6, phase: 1, type: 'pick', side: 'blue', slot: 1, label: 'Blue Pick 1' },
  { step: 7, phase: 1, type: 'pick', side: 'red', slot: 1, label: 'Red Pick 1' },
  { step: 8, phase: 1, type: 'pick', side: 'red', slot: 2, label: 'Red Pick 2' },
  { step: 9, phase: 1, type: 'pick', side: 'blue', slot: 2, label: 'Blue Pick 2' },
  { step: 10, phase: 1, type: 'pick', side: 'blue', slot: 3, label: 'Blue Pick 3' },
  { step: 11, phase: 1, type: 'pick', side: 'red', slot: 3, label: 'Red Pick 3' },
  // Phase 2 Bans (4)
  { step: 12, phase: 2, type: 'ban', side: 'red', slot: 4, label: 'Red Ban 4' },
  { step: 13, phase: 2, type: 'ban', side: 'blue', slot: 4, label: 'Blue Ban 4' },
  { step: 14, phase: 2, type: 'ban', side: 'red', slot: 5, label: 'Red Ban 5' },
  { step: 15, phase: 2, type: 'ban', side: 'blue', slot: 5, label: 'Blue Ban 5' },
  // Phase 2 Picks (4)
  { step: 16, phase: 2, type: 'pick', side: 'red', slot: 4, label: 'Red Pick 4' },
  { step: 17, phase: 2, type: 'pick', side: 'blue', slot: 4, label: 'Blue Pick 4' },
  { step: 18, phase: 2, type: 'pick', side: 'blue', slot: 5, label: 'Blue Pick 5' },
  { step: 19, phase: 2, type: 'pick', side: 'red', slot: 5, label: 'Red Pick 5' }
];

const TIER_BONUS = { S: 6, A: 3, B: 0, C: -3 };

export class FearlessSeriesEngine {
  constructor(adapter, options = {}) {
    this.adapter = adapter;
    this.seriesId = options.seriesId || crypto.randomUUID().slice(0, 8);
    this.blueTeamId = options.blueTeamId || 'c9';
    this.redTeamId = options.redTeamId || 'fly';

    if (!this.adapter.getTeam(this.blueTeamId)) {
      throw new Error(`Unknown blueTeamId: ${this.blueTeamId}`);
    }
    if (!this.adapter.getTeam(this.redTeamId)) {
      throw new Error(`Unknown redTeamId: ${this.redTeamId}`);
    }

    this.maxGames = 5;
    this.winsToClinch = 3;
    this.currentGame = 1;
    this.seriesScore = { [this.blueTeamId]: 0, [this.redTeamId]: 0 };
    this.seriesWinner = null;

    // Map<champId, { gameNumber, side, teamId }>
    this.fearlessLockouts = new Map();
    this.completedGames = [];
    this.draft = this._createEmptyDraft();

    if (options.presetId) {
      this.loadPreset(options.presetId);
    }
  }

  _createEmptyDraft() {
    return {
      stepIndex: 0,
      blueBans: [],
      redBans: [],
      bluePicks: [],
      redPicks: [],
      history: [] // array of { step, side, type, champId }
    };
  }

  /**
   * Loads a preset Bo5 mid-series state (e.g. Game 4 with 30 locked champions).
   */
  loadPreset(presetId) {
    const preset = this.adapter.getPreset(presetId);
    if (!preset) {
      throw new Error(`Unknown presetId: ${presetId}`);
    }

    this.blueTeamId = preset.blueTeamId;
    this.redTeamId = preset.redTeamId;
    this.seriesScore = { [this.blueTeamId]: 0, [this.redTeamId]: 0 };
    this.seriesWinner = null;
    this.fearlessLockouts.clear();
    this.completedGames = [];
    this.currentGame = 1;
    this.draft = this._createEmptyDraft();

    for (const game of preset.completedGames) {
      const winnerTeamId = game.winner === 'blue' ? this.blueTeamId : this.redTeamId;
      this.seriesScore[winnerTeamId] = (this.seriesScore[winnerTeamId] || 0) + 1;

      for (const champId of game.bluePicks) {
        this.fearlessLockouts.set(champId, {
          gameNumber: game.gameNumber,
          side: 'blue',
          teamId: this.blueTeamId
        });
      }
      for (const champId of game.redPicks) {
        this.fearlessLockouts.set(champId, {
          gameNumber: game.gameNumber,
          side: 'red',
          teamId: this.redTeamId
        });
      }

      this.completedGames.push({
        gameNumber: game.gameNumber,
        blueTeamId: this.blueTeamId,
        redTeamId: this.redTeamId,
        winnerSide: game.winner,
        winnerTeamId,
        blueBans: [...game.blueBans],
        redBans: [...game.redBans],
        bluePicks: [...game.bluePicks],
        redPicks: [...game.redPicks]
      });

      this.currentGame = game.gameNumber + 1;
    }

    return this.getFullState();
  }

  /**
   * Returns the current active draft turn metadata, or null if draft is complete.
   */
  getCurrentTurn() {
    if (this.seriesWinner) return null;
    if (this.draft.stepIndex >= DRAFT_SEQUENCE.length) return null;
    return DRAFT_SEQUENCE[this.draft.stepIndex];
  }

  isDraftComplete() {
    return this.draft.stepIndex >= DRAFT_SEQUENCE.length;
  }

  /**
   * Checks whether a champion is available in the current game.
   * Returns { available: boolean, reason?: string, lockedInGame?: number }
   */
  checkChampionAvailability(champId) {
    const champ = this.adapter.getChampion(champId);
    if (!champ) {
      return { available: false, reason: `Unknown champion: ${champId}` };
    }

    if (this.fearlessLockouts.has(champId)) {
      const info = this.fearlessLockouts.get(champId);
      return {
        available: false,
        reason: `Fearless Lockout: ${champ.name} was already picked in Game ${info.gameNumber}`,
        lockedInGame: info.gameNumber
      };
    }

    if (this.draft.blueBans.includes(champId) || this.draft.redBans.includes(champId)) {
      return { available: false, reason: `${champ.name} is already banned in Game ${this.currentGame}` };
    }

    if (this.draft.bluePicks.includes(champId) || this.draft.redPicks.includes(champId)) {
      return { available: false, reason: `${champ.name} is already picked in Game ${this.currentGame}` };
    }

    return { available: true };
  }

  /**
   * Applies a ban or pick for the current turn, enforcing turn order and Fearless rules.
   */
  applyAction(champId) {
    if (this.seriesWinner) {
      throw new Error(`Series already concluded (Winner: ${this.seriesWinner})`);
    }
    const turn = this.getCurrentTurn();
    if (!turn) {
      throw new Error(`Game ${this.currentGame} draft is already complete. Record the game winner to advance.`);
    }

    const availability = this.checkChampionAvailability(champId);
    if (!availability.available) {
      throw new Error(availability.reason);
    }

    if (turn.type === 'ban') {
      if (turn.side === 'blue') this.draft.blueBans.push(champId);
      else this.draft.redBans.push(champId);
    } else {
      if (turn.side === 'blue') this.draft.bluePicks.push(champId);
      else this.draft.redPicks.push(champId);
    }

    this.draft.history.push({
      step: turn.step,
      side: turn.side,
      type: turn.type,
      champId
    });
    this.draft.stepIndex += 1;

    return {
      applied: { ...turn, champId },
      state: this.getFullState()
    };
  }

  /**
   * Undoes the most recent pick or ban in the current game.
   */
  undoLastAction() {
    if (this.draft.history.length === 0) {
      throw new Error('No actions to undo in the current game');
    }

    const last = this.draft.history.pop();
    if (last.type === 'ban') {
      if (last.side === 'blue') this.draft.blueBans.pop();
      else this.draft.redBans.pop();
    } else {
      if (last.side === 'blue') this.draft.bluePicks.pop();
      else this.draft.redPicks.pop();
    }

    this.draft.stepIndex -= 1;
    return {
      undone: last,
      state: this.getFullState()
    };
  }

  /**
   * Completes the current game, permanently locking all picked champions for the rest
   * of the Bo5 series under Global Fearless Draft rules, and advances to the next game.
   */
  completeGame(winnerSide, options = {}) {
    if (this.seriesWinner) {
      throw new Error(`Series is already complete (Winner: ${this.seriesWinner})`);
    }
    if (winnerSide !== 'blue' && winnerSide !== 'red') {
      throw new Error(`winnerSide must be 'blue' or 'red', got '${winnerSide}'`);
    }
    if (!options.force && !this.isDraftComplete()) {
      throw new Error(
        `Cannot complete Game ${this.currentGame}: draft has ${DRAFT_SEQUENCE.length - this.draft.stepIndex} steps remaining`
      );
    }

    const winnerTeamId = winnerSide === 'blue' ? this.blueTeamId : this.redTeamId;
    const matchup = this.evaluateMatchup();

    // Global Fearless Lockout: every champion picked by EITHER team is locked out for all future games
    for (const champId of this.draft.bluePicks) {
      this.fearlessLockouts.set(champId, {
        gameNumber: this.currentGame,
        side: 'blue',
        teamId: this.blueTeamId
      });
    }
    for (const champId of this.draft.redPicks) {
      this.fearlessLockouts.set(champId, {
        gameNumber: this.currentGame,
        side: 'red',
        teamId: this.redTeamId
      });
    }

    this.completedGames.push({
      gameNumber: this.currentGame,
      blueTeamId: this.blueTeamId,
      redTeamId: this.redTeamId,
      winnerSide,
      winnerTeamId,
      blueWinProbAtLock: matchup.blueWinProb,
      blueBans: [...this.draft.blueBans],
      redBans: [...this.draft.redBans],
      bluePicks: [...this.draft.bluePicks],
      redPicks: [...this.draft.redPicks]
    });

    this.seriesScore[winnerTeamId] = (this.seriesScore[winnerTeamId] || 0) + 1;

    if (this.seriesScore[winnerTeamId] >= this.winsToClinch || this.currentGame >= this.maxGames) {
      this.seriesWinner = winnerTeamId;
    } else {
      this.currentGame += 1;
      if (options.swapSides) {
        const tmp = this.blueTeamId;
        this.blueTeamId = this.redTeamId;
        this.redTeamId = tmp;
      }
      this.draft = this._createEmptyDraft();
    }

    return this.getFullState();
  }

  /**
   * Flex-aware optimal role assignment for an array of picked champion IDs.
   * Returns an object mapping role -> champId (for assigned roles) plus openRoles.
   */
  assignRoles(pickIds) {
    const champs = pickIds.map((id) => this.adapter.getChampion(id)).filter(Boolean);
    let bestAssignment = {};
    let bestScore = -1;

    const backtrack = (idx, current, usedRoles, score) => {
      if (idx === champs.length) {
        if (score > bestScore) {
          bestScore = score;
          bestAssignment = { ...current };
        }
        return;
      }

      const champ = champs[idx];
      let placed = false;

      for (let rIdx = 0; rIdx < champ.roles.length; rIdx++) {
        const role = champ.roles[rIdx];
        if (!usedRoles.has(role)) {
          placed = true;
          usedRoles.add(role);
          current[role] = champ.id;
          // Primary role gets weight 10, secondary flex gets 7, tertiary gets 5
          const weight = rIdx === 0 ? 10 : rIdx === 1 ? 7 : 5;
          backtrack(idx + 1, current, usedRoles, score + weight);
          delete current[role];
          usedRoles.delete(role);
        }
      }

      // If no natural role is free, place into any open role with low weight
      if (!placed) {
        for (const role of ROLES) {
          if (!usedRoles.has(role)) {
            usedRoles.add(role);
            current[role] = champ.id;
            backtrack(idx + 1, current, usedRoles, score + 1);
            delete current[role];
            usedRoles.delete(role);
            break;
          }
        }
      }
    };

    backtrack(0, {}, new Set(), 0);

    const openRoles = ROLES.filter((r) => !bestAssignment[r]);
    return { assignment: bestAssignment, openRoles };
  }

  /**
   * Analyzes a team's drafted composition: 6-axis radar stats, damage profile,
   * detected archetype, strengths, and vulnerabilities.
   */
  analyzeComposition(pickIds) {
    const champs = pickIds.map((id) => this.adapter.getChampion(id)).filter(Boolean);
    const { assignment, openRoles } = this.assignRoles(pickIds);

    if (champs.length === 0) {
      return {
        count: 0,
        assignment,
        openRoles,
        radar: { engage: 0, poke: 0, splitPush: 0, teamfight: 0, scaling: 0, earlyPower: 0 },
        damageProfile: { ad: 0, ap: 0, tank: 0, mixed: 0, adPct: 0, apPct: 0, tankPct: 0, balanceScore: 100, warning: null },
        archetype: 'Unformed Draft',
        strengths: [],
        vulnerabilities: []
      };
    }

    const avg = (key) => Math.round(champs.reduce((sum, c) => sum + c.stats[key], 0) / champs.length);
    const radar = {
      engage: avg('engage'),
      poke: avg('poke'),
      splitPush: avg('splitPush'),
      teamfight: avg('teamfight'),
      scaling: avg('scaling'),
      earlyPower: avg('earlyPower')
    };

    // Damage balance analysis
    let ad = 0;
    let ap = 0;
    let tank = 0;
    let mixed = 0;
    for (const c of champs) {
      if (c.damageType === 'AD') ad++;
      else if (c.damageType === 'AP') ap++;
      else if (c.damageType === 'TANK') tank++;
      else if (c.damageType === 'MIXED') mixed++;
    }

    const effectiveAd = ad + mixed * 0.5;
    const effectiveAp = ap + mixed * 0.5;
    const total = champs.length;
    const adPct = Math.round((effectiveAd / total) * 100);
    const apPct = Math.round((effectiveAp / total) * 100);
    const tankPct = Math.round((tank / total) * 100);

    let balanceScore = 100;
    let warning = null;
    if (total >= 3) {
      if (effectiveAp < 0.5) {
        balanceScore -= 28;
        warning = 'Full-AD threat profile: vulnerable to enemy armor stacking (Plated Steelcaps / Frozen Heart).';
      } else if (effectiveAd < 0.5) {
        balanceScore -= 24;
        warning = 'Heavy-AP threat profile: vulnerable to Force of Nature / Kaenic Rookern.';
      }
      if (tank === 0 && total >= 4 && radar.engage < 68) {
        balanceScore -= 14;
        warning = warning || 'Squishy frontline: lacks primary engage/soak for Baron/Dragon river fights.';
      }
    }

    // Archetype detection
    let archetype = 'Balanced Pick & Teamfight';
    if (radar.teamfight >= 84 && radar.engage >= 78) {
      archetype = 'Hard Engage Wombo';
    } else if (radar.poke >= 72) {
      archetype = 'Poke & Siege';
    } else if (radar.splitPush >= 68 && radar.scaling >= 76) {
      archetype = '1-3-1 Split-Push';
    } else if (radar.scaling >= 81 && radar.teamfight >= 82) {
      archetype = 'Hyper-Scaling Front-to-Back';
    } else if (radar.earlyPower >= 80) {
      archetype = 'Early Skirmish Tempo';
    }

    const strengths = [];
    const vulnerabilities = [];
    if (radar.engage >= 78) strengths.push('Reliable hard engage & pick initiation');
    if (radar.teamfight >= 85) strengths.push('Elite 5v5 objective teamfighting');
    if (radar.poke >= 70) strengths.push('Strong pre-objective poke & range advantage');
    if (radar.scaling >= 80) strengths.push('High late-game insurance & DPS scaling');
    if (radar.earlyPower >= 78) strengths.push('Dominant early lane priority & Voidgrub/Herald tempo');
    if (radar.splitPush >= 66) strengths.push('Dangerous side-lane pressure & tower threat');

    if (radar.engage < 55 && total >= 3) vulnerabilities.push('Low primary engage — struggles to force fights from behind');
    if (radar.earlyPower < 66 && total >= 3) vulnerabilities.push('Slow early curve — vulnerable to level 3–6 jungle invades');
    if (radar.scaling < 68 && total >= 3) vulnerabilities.push('Must snowball before 28 minutes or risk getting outscaled');
    if (warning) vulnerabilities.push(warning);

    return {
      count: champs.length,
      assignment,
      openRoles,
      radar,
      damageProfile: { ad, ap, tank, mixed, adPct, apPct, tankPct, balanceScore, warning },
      archetype,
      strengths: strengths.slice(0, 3),
      vulnerabilities: vulnerabilities.slice(0, 3)
    };
  }

  /**
   * Computes real-time Blue vs Red win probability and transparent factor breakdown.
   */
  evaluateMatchup() {
    const blueComp = this.analyzeComposition(this.draft.bluePicks);
    const redComp = this.analyzeComposition(this.draft.redPicks);
    const blueTeam = this.adapter.getTeam(this.blueTeamId);
    const redTeam = this.adapter.getTeam(this.redTeamId);

    // Slight baseline blue-side pro LoL advantage (+0.8%)
    const blueSideBase = 0.8;

    // 1. Meta strength delta
    const metaScore = (picks) =>
      picks.reduce((acc, id) => {
        const c = this.adapter.getChampion(id);
        return acc + (c ? (c.proMeta.winRate - 50) * 0.9 + (TIER_BONUS[c.proMeta.tier] || 0) * 0.25 : 0);
      }, 0);
    const metaDelta = metaScore(this.draft.bluePicks) - metaScore(this.draft.redPicks);

    // 2. Direct counter-pick edge
    let blueCounters = 0;
    let redCounters = 0;
    for (const bId of this.draft.bluePicks) {
      const bChamp = this.adapter.getChampion(bId);
      for (const rId of this.draft.redPicks) {
        const rChamp = this.adapter.getChampion(rId);
        if (bChamp?.counters.includes(rId)) blueCounters++;
        if (rChamp?.counters.includes(bId)) redCounters++;
      }
    }
    const counterDelta = (blueCounters - redCounters) * 2.4;

    // 3. Internal synergy edge
    const countSynergies = (picks) => {
      let pairs = 0;
      for (let i = 0; i < picks.length; i++) {
        const c1 = this.adapter.getChampion(picks[i]);
        for (let j = i + 1; j < picks.length; j++) {
          const c2 = this.adapter.getChampion(picks[j]);
          if (c1?.synergies.includes(picks[j]) || c2?.synergies.includes(picks[i])) {
            pairs++;
          }
        }
      }
      return pairs;
    };
    const blueSynergies = countSynergies(this.draft.bluePicks);
    const redSynergies = countSynergies(this.draft.redPicks);
    const synergyDelta = (blueSynergies - redSynergies) * 1.9;

    // 4. Damage balance delta
    const balanceDelta = (blueComp.damageProfile.balanceScore - redComp.damageProfile.balanceScore) * 0.14;

    // 5. Composition archetype rock-paper-scissors
    let compDelta = 0;
    if (blueComp.count >= 2 && redComp.count >= 2) {
      // Hard engage punishes poke; poke punishes low-engage; early tempo pressures scaling
      compDelta += (blueComp.radar.teamfight - redComp.radar.teamfight) * 0.12;
      if (blueComp.radar.engage >= 78 && redComp.radar.poke >= 70) compDelta += 2.2;
      if (redComp.radar.engage >= 78 && blueComp.radar.poke >= 70) compDelta -= 2.2;
      if (blueComp.radar.earlyPower >= 80 && redComp.radar.earlyPower <= 64) compDelta += 1.6;
      if (redComp.radar.earlyPower >= 80 && blueComp.radar.earlyPower <= 64) compDelta -= 1.6;
    }

    // 6. Player comfort mastery & Fearless fatigue
    const calcMasteryBonus = (picks, team) => {
      if (!team || picks.length === 0) return 0;
      let bonus = 0;
      for (const champId of picks) {
        for (const p of team.players) {
          const entry = p.championPool.find((e) => e.champId === champId);
          if (entry) {
            bonus += (entry.mastery - 82) * 0.18;
            break;
          }
        }
      }
      return bonus;
    };
    const masteryDelta = calcMasteryBonus(this.draft.bluePicks, blueTeam) - calcMasteryBonus(this.draft.redPicks, redTeam);

    // Fearless pool depth pressure (matters most in Games 3-5)
    const blueScout = this.getScoutingReport(this.blueTeamId);
    const redScout = this.getScoutingReport(this.redTeamId);
    const fearlessDelta =
      this.currentGame >= 3
        ? (blueScout.fearlessReadinessScore - redScout.fearlessReadinessScore) * 0.12
        : 0;

    const rawDelta = blueSideBase + metaDelta + counterDelta + synergyDelta + balanceDelta + compDelta + masteryDelta + fearlessDelta;
    const blueWinProb = Math.round(Math.max(15, Math.min(85, 50 + rawDelta)) * 10) / 10;
    const redWinProb = Math.round((100 - blueWinProb) * 10) / 10;

    return {
      blueWinProb,
      redWinProb,
      blueComp,
      redComp,
      factors: {
        blueSideBase: Number(blueSideBase.toFixed(1)),
        metaDelta: Number(metaDelta.toFixed(1)),
        counterDelta: Number(counterDelta.toFixed(1)),
        synergyDelta: Number(synergyDelta.toFixed(1)),
        balanceDelta: Number(balanceDelta.toFixed(1)),
        compDelta: Number(compDelta.toFixed(1)),
        masteryDelta: Number(masteryDelta.toFixed(1)),
        fearlessDelta: Number(fearlessDelta.toFixed(1)),
        blueCounters,
        redCounters,
        blueSynergies,
        redSynergies
      }
    };
  }

  /**
   * Generates top-N AI tactical recommendations for the current active turn (PICK or BAN).
   */
  getRecommendations(topN = 3) {
    const turn = this.getCurrentTurn();
    if (!turn) return [];

    const actingSide = turn.side;
    const actingTeamId = actingSide === 'blue' ? this.blueTeamId : this.redTeamId;
    const opponentTeamId = actingSide === 'blue' ? this.redTeamId : this.blueTeamId;
    const actingTeam = this.adapter.getTeam(actingTeamId);
    const opponentTeam = this.adapter.getTeam(opponentTeamId);

    const ownPicks = actingSide === 'blue' ? this.draft.bluePicks : this.draft.redPicks;
    const enemyPicks = actingSide === 'blue' ? this.draft.redPicks : this.draft.bluePicks;

    const ownRoles = this.assignRoles(ownPicks);
    const enemyRoles = this.assignRoles(enemyPicks);
    const ownComp = this.analyzeComposition(ownPicks);

    const candidates = this.adapter
      .getChampions()
      .filter((c) => this.checkChampionAvailability(c.id).available);

    const scored = candidates.map((champ) => {
      if (turn.type === 'pick') {
        return this._scorePickCandidate(champ, {
          actingTeam,
          ownPicks,
          enemyPicks,
          ownRoles,
          ownComp
        });
      }
      return this._scoreBanCandidate(champ, {
        opponentTeam,
        ownPicks,
        enemyPicks,
        enemyRoles
      });
    });

    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, topN);
  }

  _scorePickCandidate(champ, ctx) {
    const { actingTeam, ownPicks, enemyPicks, ownRoles, ownComp } = ctx;
    let score = 52 + (champ.proMeta.winRate - 50) * 2.2 + (TIER_BONUS[champ.proMeta.tier] || 0);
    const reasons = [];

    // 1. Role fit (critical!)
    const matchingOpenRole = champ.roles.find((r) => ownRoles.openRoles.includes(r));
    if (matchingOpenRole) {
      score += champ.roles[0] === matchingOpenRole ? 14 : 11;
      if (champ.roles.length > 1 && ownPicks.length < 3) {
        score += 3;
        reasons.push(`Flex value (${champ.roles.join('/')})`);
      } else {
        reasons.push(`Fills ${matchingOpenRole}`);
      }
    } else {
      // Heavily penalize duplicate role lock if it cannot flex into an open role
      score -= 42;
    }

    // 2. Synergy with existing allies
    const alliedMatches = [];
    for (const allyId of ownPicks) {
      const ally = this.adapter.getChampion(allyId);
      if (champ.synergies.includes(allyId) || ally?.synergies.includes(champ.id)) {
        score += 6.5;
        alliedMatches.push(ally.name);
      }
    }
    if (alliedMatches.length > 0) {
      reasons.push(`Synergy with ${alliedMatches.slice(0, 2).join(' & ')}`);
    }

    // 3. Counter value into enemy picks
    const counteredEnemies = [];
    for (const enemyId of enemyPicks) {
      const enemy = this.adapter.getChampion(enemyId);
      if (champ.counters.includes(enemyId)) {
        score += 7.5;
        counteredEnemies.push(enemy.name);
      }
      if (enemy?.counters.includes(champ.id)) {
        score -= 5.5;
      }
    }
    if (counteredEnemies.length > 0) {
      reasons.push(`Counters ${counteredEnemies.slice(0, 2).join(' & ')}`);
    }

    // 4. Damage profile balancing
    if (ownPicks.length >= 2) {
      if (ownComp.damageProfile.ap === 0 && (champ.damageType === 'AP' || champ.damageType === 'MIXED')) {
        score += 6;
        reasons.push('Adds needed AP threat');
      } else if (ownComp.damageProfile.ad === 0 && (champ.damageType === 'AD' || champ.damageType === 'MIXED')) {
        score += 5;
        reasons.push('Balances AD DPS');
      } else if (ownComp.damageProfile.tank === 0 && champ.damageType === 'TANK') {
        score += 5;
        reasons.push('Anchors frontline');
      }
    }

    // 5. Player comfort & Fearless mastery
    if (actingTeam) {
      for (const player of actingTeam.players) {
        if (champ.roles.includes(player.role)) {
          const poolEntry = player.championPool.find((e) => e.champId === champ.id);
          if (poolEntry) {
            score += (poolEntry.mastery - 80) * 0.55;
            reasons.push(`${player.name} comfort (${poolEntry.winRate}% WR)`);
            break;
          }
        }
      }
    }

    return {
      champId: champ.id,
      name: champ.name,
      actionType: 'pick',
      roles: champ.roles,
      recommendedRole: matchingOpenRole || champ.roles[0],
      damageType: champ.damageType,
      tier: champ.proMeta.tier,
      score: Math.round(Math.max(10, Math.min(99, score))),
      tags: champ.tags,
      rationale: reasons.slice(0, 3).join(' · ') || `High-priority ${champ.proMeta.tier}-tier meta pick`
    };
  }

  _scoreBanCandidate(champ, ctx) {
    const { opponentTeam, ownPicks, enemyPicks, enemyRoles } = ctx;
    let score = 46 + champ.proMeta.banRate * 0.48 + (TIER_BONUS[champ.proMeta.tier] || 0);
    const reasons = [];

    // 1. Only ban roles the opponent still needs (especially important in Phase 2 bans!)
    const enemyNeedsRole = champ.roles.some((r) => enemyRoles.openRoles.includes(r));
    if (!enemyNeedsRole && enemyPicks.length >= 3) {
      score -= 36;
    }

    // 2. Opponent player signature / comfort target ban (amplified in Fearless Games 3-5!)
    if (opponentTeam) {
      for (const player of opponentTeam.players) {
        if (enemyRoles.openRoles.includes(player.role)) {
          const poolEntry = player.championPool.find((e) => e.champId === champ.id);
          if (poolEntry) {
            const fearlessBoost = this.currentGame >= 3 ? 1.35 : 1.0;
            score += (poolEntry.mastery - 82) * 0.9 * fearlessBoost;
            reasons.push(`Target ban vs ${player.name} (${poolEntry.winRate}% WR)`);
            break;
          }
        }
      }
    }

    // 3. Counters our already-locked picks
    const threatensAllies = [];
    for (const allyId of ownPicks) {
      const ally = this.adapter.getChampion(allyId);
      if (champ.counters.includes(allyId)) {
        score += 8.5;
        threatensAllies.push(ally.name);
      }
    }
    if (threatensAllies.length > 0) {
      reasons.push(`Protects ${threatensAllies.slice(0, 2).join(' & ')}`);
    }

    // 4. Breaks enemy synergy
    const enemySynergy = [];
    for (const enemyId of enemyPicks) {
      const enemy = this.adapter.getChampion(enemyId);
      if (champ.synergies.includes(enemyId) || enemy?.synergies.includes(champ.id)) {
        score += 5.5;
        enemySynergy.push(enemy.name);
      }
    }
    if (enemySynergy.length > 0) {
      reasons.push(`Denies ${enemySynergy[0]} combo`);
    }

    if (reasons.length === 0) {
      reasons.push(`High meta threat (${champ.proMeta.banRate}% pro ban rate)`);
    }

    return {
      champId: champ.id,
      name: champ.name,
      actionType: 'ban',
      roles: champ.roles,
      recommendedRole: champ.roles[0],
      damageType: champ.damageType,
      tier: champ.proMeta.tier,
      score: Math.round(Math.max(10, Math.min(99, score))),
      tags: champ.tags,
      rationale: reasons.slice(0, 3).join(' · ')
    };
  }

  /**
   * Computes a dynamic macro scouting report for a team, adjusted live for
   * Fearless Draft lockouts and current-game bans/picks.
   */
  getScoutingReport(teamId) {
    const team = this.adapter.getTeam(teamId);
    if (!team) {
      throw new Error(`Unknown teamId: ${teamId}`);
    }

    let totalComfort = 0;
    let remainingComfort = 0;

    const players = team.players.map((p) => {
      const pool = p.championPool.map((entry) => {
        const champ = this.adapter.getChampion(entry.champId);
        const lockout = this.fearlessLockouts.get(entry.champId);
        const bannedNow = this.draft.blueBans.includes(entry.champId) || this.draft.redBans.includes(entry.champId);
        const pickedNow = this.draft.bluePicks.includes(entry.champId) || this.draft.redPicks.includes(entry.champId);

        let status = 'available';
        if (lockout) status = 'fearless-locked';
        else if (bannedNow) status = 'banned';
        else if (pickedNow) status = 'picked';

        totalComfort++;
        if (status === 'available') remainingComfort++;

        return {
          ...entry,
          name: champ ? champ.name : entry.champId,
          status,
          lockedInGame: lockout ? lockout.gameNumber : null
        };
      });

      const availCount = pool.filter((e) => e.status === 'available').length;
      let pressureStatus = 'HEALTHY';
      if (availCount <= 1) pressureStatus = 'CRITICAL';
      else if (availCount <= 2) pressureStatus = 'PRESSURED';

      return {
        name: p.name,
        role: p.role,
        poolDepthScore: p.poolDepthScore,
        fearlessDropoff: p.fearlessDropoff,
        availableComfortCount: availCount,
        totalComfortCount: pool.length,
        pressureStatus,
        championPool: pool
      };
    });

    const availabilityRatio = totalComfort > 0 ? remainingComfort / totalComfort : 1;
    const avgDepth = team.players.reduce((s, p) => s + p.poolDepthScore, 0) / team.players.length;
    const avgDropoff = team.players.reduce((s, p) => s + p.fearlessDropoff, 0) / team.players.length;
    const fearlessReadinessScore = Math.round(
      Math.max(35, Math.min(99, avgDepth * (0.55 + 0.45 * availabilityRatio) - (this.currentGame - 1) * avgDropoff * 0.4))
    );

    const vulnerablePlayers = players
      .filter((p) => p.pressureStatus !== 'HEALTHY')
      .map((p) => `${p.name} (${p.role}: ${p.availableComfortCount}/${p.totalComfortCount} comfort left)`);

    return {
      teamId: team.id,
      name: team.name,
      tag: team.tag,
      region: team.region,
      color: team.color,
      playstyle: team.playstyle,
      winRate: team.winRate,
      fearlessWinRate: team.fearlessWinRate,
      macro: team.macro,
      junglePathing: team.junglePathing,
      fearlessReadinessScore,
      remainingComfortTotal: remainingComfort,
      totalComfortTracked: totalComfort,
      vulnerablePlayers,
      players
    };
  }

  /**
   * Returns complete serializable state for UI & API consumers.
   */
  getFullState() {
    const blueTeam = this.adapter.getTeam(this.blueTeamId);
    const redTeam = this.adapter.getTeam(this.redTeamId);
    const currentTurn = this.getCurrentTurn();
    const matchup = this.evaluateMatchup();
    const recommendations = this.getRecommendations(3);

    const lockoutsList = Array.from(this.fearlessLockouts.entries()).map(([champId, info]) => {
      const champ = this.adapter.getChampion(champId);
      return {
        champId,
        name: champ?.name || champId,
        roles: champ?.roles || [],
        gameNumber: info.gameNumber,
        side: info.side,
        teamId: info.teamId
      };
    });

    // Role scarcity summary under Fearless lockouts
    const roleScarcity = ROLES.map((role) => {
      const roleChamps = this.adapter.getChampions().filter((c) => c.roles.includes(role));
      const locked = roleChamps.filter((c) => this.fearlessLockouts.has(c.id)).length;
      return {
        role,
        total: roleChamps.length,
        locked,
        remaining: roleChamps.length - locked
      };
    });

    return {
      seriesId: this.seriesId,
      currentGame: this.currentGame,
      maxGames: this.maxGames,
      winsToClinch: this.winsToClinch,
      blueTeam: { id: blueTeam.id, name: blueTeam.name, tag: blueTeam.tag, color: blueTeam.color },
      redTeam: { id: redTeam.id, name: redTeam.name, tag: redTeam.tag, color: redTeam.color },
      seriesScore: { ...this.seriesScore },
      seriesWinner: this.seriesWinner,
      draftComplete: this.isDraftComplete(),
      currentTurn,
      totalSteps: DRAFT_SEQUENCE.length,
      draft: {
        stepIndex: this.draft.stepIndex,
        blueBans: [...this.draft.blueBans],
        redBans: [...this.draft.redBans],
        bluePicks: [...this.draft.bluePicks],
        redPicks: [...this.draft.redPicks],
        history: [...this.draft.history]
      },
      fearlessLockouts: lockoutsList,
      fearlessLockedCount: lockoutsList.length,
      totalChampionPool: this.adapter.getChampions().length,
      roleScarcity,
      completedGames: this.completedGames,
      matchup,
      recommendations,
      scouting: {
        blue: this.getScoutingReport(this.blueTeamId),
        red: this.getScoutingReport(this.redTeamId)
      }
    };
  }
}
