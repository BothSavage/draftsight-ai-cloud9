import test from 'node:test';
import assert from 'node:assert/strict';
import { GridAdapter } from '../src/data/gridAdapter.js';

test('GridAdapter offline dataset integrity: 50 champions, valid team pools & presets', () => {
  const adapter = new GridAdapter({ apiKey: '' });
  assert.equal(adapter.getMode(), 'pro-meta-offline');
  assert.equal(adapter.isLiveConfigured(), false);

  const champs = adapter.getChampions();
  assert.equal(champs.length, 50);

  // Every player's champion pool must reference valid champion IDs
  for (const team of adapter.getTeams()) {
    assert.equal(team.players.length, 5, `${team.name} must have 5 players`);
    for (const player of team.players) {
      for (const entry of player.championPool) {
        assert.ok(
          adapter.getChampion(entry.champId),
          `Invalid champId '${entry.champId}' in ${team.name} -> ${player.name}`
        );
      }
    }
  }

  // Every preset's historical picks/bans must reference valid champion IDs with no Fearless violations
  for (const preset of adapter.getPresets()) {
    assert.ok(adapter.getTeam(preset.blueTeamId));
    assert.ok(adapter.getTeam(preset.redTeamId));
    const seenPicked = new Set();
    for (const game of preset.completedGames) {
      for (const c of [...game.blueBans, ...game.redBans, ...game.bluePicks, ...game.redPicks]) {
        assert.ok(adapter.getChampion(c), `Invalid champId '${c}' in preset ${preset.id}`);
      }
      for (const p of [...game.bluePicks, ...game.redPicks]) {
        assert.equal(seenPicked.has(p), false, `Duplicate Fearless pick '${p}' in preset ${preset.id}`);
        seenPicked.add(p);
      }
    }
  }
});

test('GridAdapter live-grid mode sends x-api-key GraphQL query and normalizes response', async () => {
  let capturedUrl = '';
  let capturedHeaders = null;

  const mockFetch = async (url, init) => {
    capturedUrl = url;
    capturedHeaders = init.headers;
    return {
      ok: true,
      status: 200,
      json: async () => ({
        data: {
          allSeries: {
            edges: [
              {
                node: {
                  id: 'grid-series-991',
                  startTimeScheduled: '2026-08-15T18:00:00Z',
                  format: { name: 'Best of 5', nameShortened: 'Bo5' },
                  tournament: { name: 'LTA North Playoffs' },
                  teams: [
                    { baseInfo: { id: '1', name: 'Cloud9', nameShortened: 'C9', logoUrl: null } },
                    { baseInfo: { id: '2', name: 'FlyQuest', nameShortened: 'FLY', logoUrl: null } }
                  ]
                }
              }
            ]
          }
        }
      })
    };
  };

  const adapter = new GridAdapter({ apiKey: 'test-grid-key-123', fetchImpl: mockFetch });
  assert.equal(adapter.getMode(), 'live-grid');

  const res = await adapter.fetchRecentSeries(3);
  assert.equal(res.source, 'live-grid');
  assert.equal(capturedHeaders['x-api-key'], 'test-grid-key-123');
  assert.match(capturedUrl, /grid\.gg/);
  assert.equal(res.series.length, 1);
  assert.equal(res.series[0].id, 'grid-series-991');
  assert.equal(res.series[0].teams[0].tag, 'C9');
});

test('GridAdapter falls back gracefully to offline feed when live GRID call fails', async () => {
  const failingFetch = async () => ({ ok: false, status: 503, statusText: 'Service Unavailable' });
  const adapter = new GridAdapter({ apiKey: 'test-key', fetchImpl: failingFetch });

  const res = await adapter.fetchRecentSeries(4);
  assert.equal(res.source, 'pro-meta-offline-fallback');
  assert.match(res.warning, /503/);
  assert.ok(res.series.length >= 3);
});
