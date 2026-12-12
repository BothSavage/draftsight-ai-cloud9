import test from 'node:test';
import assert from 'node:assert/strict';
import { createAppServer } from '../server.js';
import { GridAdapter } from '../src/data/gridAdapter.js';

let server;
let baseUrl;

test.before(async () => {
  const adapter = new GridAdapter({ apiKey: '' });
  const app = createAppServer({ adapter });
  server = app.server;
  await new Promise((resolve) => {
    server.listen(0, '127.0.0.1', () => {
      const addr = server.address();
      baseUrl = `http://127.0.0.1:${addr.port}`;
      resolve();
    });
  });
});

test.after(async () => {
  await new Promise((resolve) => server.close(resolve));
});

async function jsonReq(path, options = {}) {
  const res = await fetch(`${baseUrl}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  return { status: res.status, data };
}

test('GET /api/health, /api/meta, /api/grid/series, and static UI', async () => {
  const health = await jsonReq('/api/health');
  assert.equal(health.status, 200);
  assert.equal(health.data.status, 'ok');
  assert.equal(health.data.mode, 'pro-meta-offline');

  const meta = await jsonReq('/api/meta');
  assert.equal(meta.status, 200);
  assert.equal(meta.data.champions.length, 50);
  assert.ok(meta.data.presets.length >= 4);

  const gridFeed = await jsonReq('/api/grid/series');
  assert.equal(gridFeed.status, 200);
  assert.equal(gridFeed.data.source, 'pro-meta-offline');

  const uiRes = await fetch(`${baseUrl}/`);
  assert.equal(uiRes.status, 200);
  const html = await uiRes.text();
  assert.match(html, /DraftSight AI/i);
});

test('Full Bo5 Fearless Draft API flow: create -> auto-step -> undo -> complete game -> lockout enforced', async () => {
  // 1. Create fresh Bo5 series
  const created = await jsonReq('/api/series', {
    method: 'POST',
    body: JSON.stringify({ blueTeamId: 'c9', redTeamId: 't1' })
  });
  assert.equal(created.status, 201);
  const seriesId = created.data.seriesId;
  assert.equal(created.data.currentGame, 1);
  assert.equal(created.data.fearlessLockedCount, 0);

  // 2. Manual action + undo
  const act1 = await jsonReq(`/api/series/${seriesId}/action`, {
    method: 'POST',
    body: JSON.stringify({ champId: 'aurora' })
  });
  assert.equal(act1.status, 200);
  assert.equal(act1.data.state.draft.blueBans[0], 'aurora');

  const undoRes = await jsonReq(`/api/series/${seriesId}/undo`, { method: 'POST' });
  assert.equal(undoRes.status, 200);
  assert.equal(undoRes.data.state.draft.blueBans.length, 0);

  // 3. Auto-step all 20 turns of Game 1
  let lastState = null;
  for (let i = 0; i < 20; i++) {
    const step = await jsonReq(`/api/series/${seriesId}/auto-step`, { method: 'POST' });
    assert.equal(step.status, 200);
    lastState = step.data.state;
  }
  assert.equal(lastState.draftComplete, true);
  const lockedFromG1 = lastState.draft.bluePicks[0];

  // 4. Complete Game 1 -> advances to Game 2 with 10 Fearless lockouts
  const g2 = await jsonReq(`/api/series/${seriesId}/complete-game`, {
    method: 'POST',
    body: JSON.stringify({ winner: 'blue' })
  });
  assert.equal(g2.status, 200);
  assert.equal(g2.data.currentGame, 2);
  assert.equal(g2.data.fearlessLockedCount, 10);

  // 5. Attempting to pick/ban a Game 1 locked champion in Game 2 returns 400
  const rejected = await jsonReq(`/api/series/${seriesId}/action`, {
    method: 'POST',
    body: JSON.stringify({ champId: lockedFromG1 })
  });
  assert.equal(rejected.status, 400);
  assert.match(rejected.data.error, /Fearless Lockout/i);

  // 6. Scouting endpoint reflects live Fearless lockouts
  const scout = await jsonReq(`/api/scouting/t1?seriesId=${seriesId}`);
  assert.equal(scout.status, 200);
  assert.equal(scout.data.teamId, 't1');
  assert.equal(scout.data.players.length, 5);
});
