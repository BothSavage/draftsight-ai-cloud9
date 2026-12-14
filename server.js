/**
 * DraftSight AI — Zero-Dependency Node.js Server
 * Serves the esports-broadcast dark UI and REST API for Bo5 Fearless Draft
 * simulation, AI recommendations, and GRID/offline macro scouting.
 */

import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { GridAdapter } from './src/data/gridAdapter.js';
import { FearlessSeriesEngine } from './src/engine/fearlessEngine.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PUBLIC_DIR = path.join(__dirname, 'public');

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon'
};

/**
 * Lightweight zero-dependency .env loader (does not overwrite existing env vars).
 */
export function loadEnvFile(envPath = path.join(__dirname, '.env')) {
  if (!fs.existsSync(envPath)) return;
  const content = fs.readFileSync(envPath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eqIdx = line.indexOf('=');
    if (eqIdx === -1) continue;
    const key = line.slice(0, eqIdx).trim();
    let val = line.slice(eqIdx + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && !(key in process.env)) {
      process.env[key] = val;
    }
  }
}

const CORS_HEADERS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type'
};

const MAX_SERIES_STORE = 200;

function sendJson(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...CORS_HEADERS
  });
  res.end(body);
}

async function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 1_000_000) {
        reject(new Error('Request body too large'));
      }
    });
    req.on('end', () => {
      if (!raw.trim()) return resolve({});
      try {
        resolve(JSON.parse(raw));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });
    req.on('error', reject);
  });
}

function serveStaticFile(res, reqPath) {
  const cleanPath = reqPath === '/' ? '/index.html' : reqPath;
  const safePath = path.normalize(cleanPath).replace(/^(\.\.[/\\])+/, '');
  const fullPath = path.join(PUBLIC_DIR, safePath);

  if (!fullPath.startsWith(PUBLIC_DIR) || !fs.existsSync(fullPath) || fs.statSync(fullPath).isDirectory()) {
    res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end('Not Found');
    return;
  }

  const ext = path.extname(fullPath);
  const contentType = MIME_TYPES[ext] || 'application/octet-stream';
  res.writeHead(200, { 'Content-Type': contentType });
  fs.createReadStream(fullPath).pipe(res);
}

export function createAppServer(options = {}) {
  const adapter = options.adapter || new GridAdapter();
  const seriesStore = new Map();

  // Seed default demo series (Game 4 LTA Finals C9 vs FLY so landing experience is immediately rich)
  const defaultSeries = new FearlessSeriesEngine(adapter, {
    seriesId: 'demo-finals',
    presetId: 'g4-c9-fly-finals'
  });
  seriesStore.set(defaultSeries.seriesId, defaultSeries);

  const server = http.createServer(async (req, res) => {
    try {
      const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
      const pathname = url.pathname;
      const method = req.method;

      if (method === 'OPTIONS') {
        res.writeHead(204, CORS_HEADERS);
        res.end();
        return;
      }

      // ==================== API ROUTES ====================
      if (pathname === '/api/health' && method === 'GET') {
        return sendJson(res, 200, {
          status: 'ok',
          service: 'DraftSight AI',
          mode: adapter.getMode(),
          nodeVersion: process.version,
          activeSeriesCount: seriesStore.size
        });
      }

      if (pathname === '/api/meta' && method === 'GET') {
        return sendJson(res, 200, {
          mode: adapter.getMode(),
          roles: adapter.getRoles(),
          champions: adapter.getChampions(),
          teams: adapter.getTeams().map((t) => ({
            id: t.id,
            name: t.name,
            tag: t.tag,
            region: t.region,
            color: t.color,
            playstyle: t.playstyle,
            winRate: t.winRate,
            fearlessWinRate: t.fearlessWinRate
          })),
          presets: adapter.getPresets().map((p) => ({
            id: p.id,
            name: p.name,
            description: p.description,
            blueTeamId: p.blueTeamId,
            redTeamId: p.redTeamId,
            lockedCount: p.completedGames.length * 10
          })),
          defaultSeriesId: defaultSeries.seriesId
        });
      }

      if (pathname === '/api/grid/series' && method === 'GET') {
        const limit = Number(url.searchParams.get('limit')) || 6;
        const feed = await adapter.fetchRecentSeries(limit);
        return sendJson(res, 200, feed);
      }

      if (pathname === '/api/series' && method === 'POST') {
        const body = await readJsonBody(req);
        const engine = new FearlessSeriesEngine(adapter, {
          blueTeamId: body.blueTeamId || 'c9',
          redTeamId: body.redTeamId || 'fly',
          presetId: body.presetId || undefined
        });
        if (seriesStore.size >= MAX_SERIES_STORE) {
          for (const key of seriesStore.keys()) {
            if (key !== defaultSeries.seriesId) {
              seriesStore.delete(key);
              break;
            }
          }
        }
        seriesStore.set(engine.seriesId, engine);
        return sendJson(res, 201, engine.getFullState());
      }

      // Series-specific routes: /api/series/:id[/:action]
      const seriesMatch = pathname.match(/^\/api\/series\/([^/]+)(?:\/([^/]+))?$/);
      if (seriesMatch) {
        const seriesId = seriesMatch[1];
        const subAction = seriesMatch[2];
        const engine = seriesStore.get(seriesId);

        if (!engine) {
          return sendJson(res, 404, { error: `Series '${seriesId}' not found` });
        }

        if (!subAction && method === 'GET') {
          return sendJson(res, 200, engine.getFullState());
        }

        if (subAction === 'action' && method === 'POST') {
          const body = await readJsonBody(req);
          if (!body.champId) {
            return sendJson(res, 400, { error: 'Missing required field: champId' });
          }
          const result = engine.applyAction(body.champId);
          return sendJson(res, 200, result);
        }

        if (subAction === 'undo' && method === 'POST') {
          const result = engine.undoLastAction();
          return sendJson(res, 200, result);
        }

        if (subAction === 'auto-step' && method === 'POST') {
          const recs = engine.getRecommendations(1);
          if (recs.length === 0) {
            return sendJson(res, 400, { error: 'No active draft turn available for auto-step' });
          }
          const result = engine.applyAction(recs[0].champId);
          return sendJson(res, 200, { ...result, chosenRecommendation: recs[0] });
        }

        if (subAction === 'complete-game' && method === 'POST') {
          const body = await readJsonBody(req);
          const state = engine.completeGame(body.winner, {
            swapSides: Boolean(body.swapSides),
            force: Boolean(body.force)
          });
          return sendJson(res, 200, state);
        }
      }

      // Scouting route: /api/scouting/:teamId
      const scoutMatch = pathname.match(/^\/api\/scouting\/([^/]+)$/);
      if (scoutMatch && method === 'GET') {
        const teamId = scoutMatch[1];
        const seriesId = url.searchParams.get('seriesId');
        const engine = seriesId && seriesStore.has(seriesId)
          ? seriesStore.get(seriesId)
          : new FearlessSeriesEngine(adapter, { blueTeamId: teamId, redTeamId: teamId === 'c9' ? 'fly' : 'c9' });
        const report = engine.getScoutingReport(teamId);
        return sendJson(res, 200, report);
      }

      // ==================== STATIC UI ====================
      if (method === 'GET' && !pathname.startsWith('/api/')) {
        return serveStaticFile(res, pathname);
      }

      return sendJson(res, 404, { error: 'Route not found' });
    } catch (err) {
      const status = /not found/i.test(err.message) ? 404 : 400;
      return sendJson(res, status, { error: err.message });
    }
  });

  return { server, adapter, seriesStore };
}

// Start directly when executed as main entry point
const isMain = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMain) {
  loadEnvFile();
  const PORT = Number(process.env.PORT) || 3000;
  const { server, adapter } = createAppServer();
  server.listen(PORT, () => {
    console.log(`\n  ⚡ DraftSight AI — Fearless Draft Tactical Workbench`);
    console.log(`  ➜ Local UI:    http://localhost:${PORT}`);
    console.log(`  ➜ Data Source: ${adapter.getMode()}`);
    console.log(`  ➜ Node.js:     ${process.version}\n`);
  });
}
