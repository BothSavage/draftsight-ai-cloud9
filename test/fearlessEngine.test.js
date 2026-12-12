import test from 'node:test';
import assert from 'node:assert/strict';
import { GridAdapter } from '../src/data/gridAdapter.js';
import { FearlessSeriesEngine, DRAFT_SEQUENCE } from '../src/engine/fearlessEngine.js';

const adapter = new GridAdapter({ apiKey: '' });

function runFullAutoDraft(engine) {
  for (let i = 0; i < DRAFT_SEQUENCE.length; i++) {
    const recs = engine.getRecommendations(1);
    assert.ok(recs.length === 1, `Expected recommendation at step ${i}`);
    engine.applyAction(recs[0].champId);
  }
  assert.equal(engine.isDraftComplete(), true);
}

test('DRAFT_SEQUENCE enforces official 20-step LoL tournament order', () => {
  assert.equal(DRAFT_SEQUENCE.length, 20);
  // Phase 1 bans: B1, R1, B2, R2, B3, R3
  assert.deepEqual(
    DRAFT_SEQUENCE.slice(0, 6).map((s) => `${s.side[0]}_${s.type}`),
    ['b_ban', 'r_ban', 'b_ban', 'r_ban', 'b_ban', 'r_ban']
  );
  // Phase 1 picks: B1, R1, R2, B2, B3, R3
  assert.deepEqual(
    DRAFT_SEQUENCE.slice(6, 12).map((s) => `${s.side[0]}_${s.type}`),
    ['b_pick', 'r_pick', 'r_pick', 'b_pick', 'b_pick', 'r_pick']
  );
  // Phase 2 bans: R4, B4, R5, B5
  assert.deepEqual(
    DRAFT_SEQUENCE.slice(12, 16).map((s) => `${s.side[0]}_${s.type}`),
    ['r_ban', 'b_ban', 'r_ban', 'b_ban']
  );
  // Phase 2 picks: R4, B4, B5, R5
  assert.deepEqual(
    DRAFT_SEQUENCE.slice(16, 20).map((s) => `${s.side[0]}_${s.type}`),
    ['r_pick', 'b_pick', 'b_pick', 'r_pick']
  );
});

test('FearlessSeriesEngine rejects duplicate bans/picks and supports undo', () => {
  const engine = new FearlessSeriesEngine(adapter, { blueTeamId: 'c9', redTeamId: 'fly' });
  engine.applyAction('rumble'); // Blue Ban 1
  assert.throws(() => engine.applyAction('rumble'), /already banned/i);

  const undone = engine.undoLastAction();
  assert.equal(undone.undone.champId, 'rumble');
  assert.equal(engine.getCurrentTurn().step, 0);

  // Now rumble can be banned again
  engine.applyAction('rumble');
  assert.equal(engine.getCurrentTurn().step, 1);
});

test('Global Fearless Draft locks picked champions across Games 1->5 while unlocking prior bans', () => {
  const engine = new FearlessSeriesEngine(adapter, { blueTeamId: 'c9', redTeamId: 'fly' });

  // Complete Game 1 via AI auto-draft
  runFullAutoDraft(engine);
  const g1BlueBan1 = engine.draft.blueBans[0];
  const g1BluePick1 = engine.draft.bluePicks[0];
  const g1RedPick1 = engine.draft.redPicks[0];

  // Cannot complete game with invalid winner
  assert.throws(() => engine.completeGame('purple'), /must be 'blue' or 'red'/i);

  // Complete Game 1 -> Blue wins
  engine.completeGame('blue');
  assert.equal(engine.currentGame, 2);
  assert.equal(engine.fearlessLockouts.size, 10);

  // Champions picked in Game 1 are globally locked out in Game 2
  assert.throws(() => engine.applyAction(g1BluePick1), /Fearless Lockout.*Game 1/i);
  assert.throws(() => engine.applyAction(g1RedPick1), /Fearless Lockout.*Game 1/i);

  // Champion ONLY banned in Game 1 is available again in Game 2!
  assert.equal(engine.checkChampionAvailability(g1BlueBan1).available, true);
  engine.applyAction(g1BlueBan1);

  // Undo that test ban and play out Game 2, Game 3, Game 4 (3-1 clinch)
  engine.undoLastAction();
  runFullAutoDraft(engine);
  engine.completeGame('red', { swapSides: true });
  assert.equal(engine.currentGame, 3);
  assert.equal(engine.fearlessLockouts.size, 20);
  assert.equal(engine.blueTeamId, 'fly'); // Swapped sides!

  runFullAutoDraft(engine);
  engine.completeGame('red'); // c9 is on red now -> c9 leads 2-1
  assert.equal(engine.currentGame, 4);
  assert.equal(engine.fearlessLockouts.size, 30);

  runFullAutoDraft(engine);
  engine.completeGame('red'); // c9 clinches 3-1!
  assert.equal(engine.seriesWinner, 'c9');
  assert.equal(engine.fearlessLockouts.size, 40);
  assert.throws(() => engine.applyAction('gnar'), /already concluded/i);
});

test('Composition analyzer detects full-AD damage imbalance and archetypes', () => {
  const engine = new FearlessSeriesEngine(adapter, { blueTeamId: 'c9', redTeamId: 'fly' });

  // Full AD comp
  const fullAd = engine.analyzeComposition(['renekton', 'vi', 'corki', 'varus', 'ashe']);
  assert.ok(fullAd.damageProfile.balanceScore < 80, 'Expected full-AD balance penalty');
  assert.match(fullAd.damageProfile.warning, /Full-AD/i);

  // Hard Engage Wombo comp
  const wombo = engine.analyzeComposition(['rumble', 'skarner', 'orianna', 'missfortune', 'rell']);
  assert.equal(wombo.archetype, 'Hard Engage Wombo');
  assert.ok(wombo.radar.teamfight >= 90);
  assert.equal(wombo.damageProfile.warning, null);

  // Flex-aware role assignment (Rumble TOP/MID, Corki MID/ADC, Poppy SUP/JGL/TOP)
  const roles = engine.assignRoles(['rumble', 'vi', 'corki', 'kaisa', 'poppy']);
  assert.equal(roles.openRoles.length, 0);
  assert.equal(roles.assignment.TOP, 'rumble');
  assert.equal(roles.assignment.MID, 'corki');
  assert.equal(roles.assignment.SUPPORT, 'poppy');
});

test('Win probability and recommendations respond to counters, synergies, and Fearless lockouts', () => {
  const engine = new FearlessSeriesEngine(adapter, { presetId: 'g4-c9-fly-finals' });
  const initialState = engine.getFullState();

  assert.equal(initialState.currentGame, 4);
  assert.equal(initialState.fearlessLockedCount, 30);

  // Recommendations must never include any Fearless-locked champion
  const lockedSet = new Set(initialState.fearlessLockouts.map((l) => l.champId));
  for (const rec of initialState.recommendations) {
    assert.equal(lockedSet.has(rec.champId), false, `Recommended locked champ ${rec.champId}`);
    assert.ok(rec.score >= 10 && rec.score <= 99);
    assert.ok(rec.rationale.length > 5);
  }

  // Opponent scouting reflects Fearless pressure in Game 4
  const flyScout = engine.getScoutingReport('fly');
  assert.ok(flyScout.remainingComfortTotal < flyScout.totalComfortTracked);
  assert.ok(flyScout.vulnerablePlayers.length >= 1, 'Expected at least one FlyQuest player under Fearless pressure in G4');
});
