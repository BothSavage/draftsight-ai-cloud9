/**
 * DraftSight AI — Frontend Controller
 * Connects to /api/* endpoints to drive live Bo5 Fearless Draft simulation,
 * 6-axis composition radar SVG, AI coaching recommendations, and macro scouting.
 */

const state = {
  meta: null,
  champMap: new Map(),
  series: null,
  roleFilter: 'ALL',
  searchQuery: '',
  hideLocked: false,
  scoutSide: 'red',
  simulating: false
};

const $ = (id) => document.getElementById(id);

async function api(path, options = {}) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || `HTTP ${res.status}`);
  }
  return data;
}

function showToast(msg, durationMs = 3000) {
  const el = $('toast');
  el.textContent = msg;
  el.classList.remove('hidden');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => el.classList.add('hidden'), durationMs);
}

async function init() {
  const meta = await api('/api/meta');
  state.meta = meta;
  state.champMap = new Map(meta.champions.map((c) => [c.id, c]));

  // Mode badge
  const badge = $('dataModeBadge');
  if (meta.mode === 'live-grid') {
    badge.textContent = 'GRID API LIVE';
    badge.classList.add('live');
  } else {
    badge.textContent = 'PRO META ENGINE';
  }

  // Populate presets dropdown
  const presetSelect = $('presetSelect');
  presetSelect.innerHTML = meta.presets
    .map((p) => `<option value="${p.id}">${p.name}</option>`)
    .join('');
  presetSelect.value = 'g4-c9-fly-finals';

  // Populate custom modal teams
  const teamOpts = meta.teams.map((t) => `<option value="${t.id}">${t.name} (${t.region})</option>`).join('');
  $('modalBlueTeam').innerHTML = teamOpts;
  $('modalRedTeam').innerHTML = teamOpts;
  $('modalBlueTeam').value = 'c9';
  $('modalRedTeam').value = 't1';

  bindEvents();

  // Create an isolated fresh session so concurrent judges never collide on shared draft state
  let series;
  try {
    series = await api('/api/series', {
      method: 'POST',
      body: JSON.stringify({ presetId: 'g4-c9-fly-finals' })
    });
  } catch {
    series = await api(`/api/series/${meta.defaultSeriesId}`);
  }
  state.series = series;
  renderAll();
}

function bindEvents() {
  $('presetSelect').addEventListener('change', async (e) => {
    const presetId = e.target.value;
    if (!presetId) return;
    try {
      state.series = await api('/api/series', {
        method: 'POST',
        body: JSON.stringify({ presetId })
      });
      renderAll();
      showToast(`Loaded scenario: ${e.target.selectedOptions[0].text}`);
    } catch (err) {
      showToast(err.message);
    }
  });

  $('btnCustomSeries').addEventListener('click', () => {
    $('customModal').classList.remove('hidden');
  });

  $('btnCancelModal').addEventListener('click', () => {
    $('customModal').classList.add('hidden');
  });

  $('btnStartCustom').addEventListener('click', async () => {
    const blueTeamId = $('modalBlueTeam').value;
    const redTeamId = $('modalRedTeam').value;
    if (blueTeamId === redTeamId) {
      showToast('Select two different teams for Blue and Red side.');
      return;
    }
    try {
      state.series = await api('/api/series', {
        method: 'POST',
        body: JSON.stringify({ blueTeamId, redTeamId })
      });
      $('customModal').classList.add('hidden');
      renderAll();
      showToast('Started new Bo5 Fearless Draft series!');
    } catch (err) {
      showToast(err.message);
    }
  });

  $('btnUndo').addEventListener('click', async () => {
    if (!state.series) return;
    try {
      const res = await api(`/api/series/${state.series.seriesId}/undo`, { method: 'POST' });
      state.series = res.state;
      renderAll();
    } catch (err) {
      showToast(err.message);
    }
  });

  $('btnAutoStep').addEventListener('click', async () => {
    if (!state.series) return;
    try {
      const res = await api(`/api/series/${state.series.seriesId}/auto-step`, { method: 'POST' });
      state.series = res.state;
      renderAll();
    } catch (err) {
      showToast(err.message);
    }
  });

  $('btnSimDraft').addEventListener('click', async () => {
    if (!state.series || state.simulating) return;
    state.simulating = true;
    $('btnSimDraft').disabled = true;
    try {
      while (!state.series.draftComplete && !state.series.seriesWinner) {
        const res = await api(`/api/series/${state.series.seriesId}/auto-step`, { method: 'POST' });
        state.series = res.state;
        renderAll();
        await new Promise((r) => setTimeout(r, 90));
      }
      showToast(`Game ${state.series.currentGame} draft complete! Record winner to advance Bo5.`);
    } catch (err) {
      showToast(err.message);
    } finally {
      state.simulating = false;
      $('btnSimDraft').disabled = false;
    }
  });

  $('btnBlueWin').addEventListener('click', () => recordGameWinner('blue'));
  $('btnRedWin').addEventListener('click', () => recordGameWinner('red'));

  // Role filter buttons
  $('roleFilters').addEventListener('click', (e) => {
    const btn = e.target.closest('.role-btn');
    if (!btn) return;
    state.roleFilter = btn.dataset.role;
    document.querySelectorAll('.role-btn').forEach((b) => b.classList.toggle('active', b === btn));
    renderChampionGrid();
  });

  $('champSearch').addEventListener('input', (e) => {
    state.searchQuery = e.target.value.trim().toLowerCase();
    renderChampionGrid();
  });

  $('chkHideLocked').addEventListener('change', (e) => {
    state.hideLocked = e.target.checked;
    renderChampionGrid();
  });

  // Analytics Deck Tabs
  document.querySelectorAll('.deck-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.deck-tab').forEach((t) => t.classList.toggle('active', t === tab));
      document.querySelectorAll('.deck-pane').forEach((p) => p.classList.toggle('active', p.id === `tab-${target}`));
    });
  });

  $('scoutRedBtn').addEventListener('click', () => {
    state.scoutSide = 'red';
    renderScouting();
  });
  $('scoutBlueBtn').addEventListener('click', () => {
    state.scoutSide = 'blue';
    renderScouting();
  });
}

async function applyChampAction(champId) {
  if (!state.series || state.series.draftComplete || state.series.seriesWinner) return;
  try {
    const res = await api(`/api/series/${state.series.seriesId}/action`, {
      method: 'POST',
      body: JSON.stringify({ champId })
    });
    state.series = res.state;
    renderAll();
  } catch (err) {
    showToast(err.message);
  }
}

async function recordGameWinner(winner) {
  if (!state.series) return;
  const swapSides = $('chkSwapSides').checked;
  try {
    state.series = await api(`/api/series/${state.series.seriesId}/complete-game`, {
      method: 'POST',
      body: JSON.stringify({ winner, swapSides })
    });
    renderAll();
    if (state.series.seriesWinner) {
      const winTeam =
        state.series.seriesWinner === state.series.blueTeam.id ? state.series.blueTeam.name : state.series.redTeam.name;
      showToast(`🏆 ${winTeam} wins the Bo5 Fearless Draft series!`, 5000);
    } else {
      showToast(`Advanced to Game ${state.series.currentGame}! 10 more champions permanently locked out.`);
    }
  } catch (err) {
    showToast(err.message);
  }
}

function renderAll() {
  renderScoreboardAndWinProb();
  renderSidePanels();
  renderTurnBanner();
  renderRecommendations();
  renderChampionGrid();
  renderCompRadar();
  renderScouting();
  renderFearlessMatrix();
}

function renderScoreboardAndWinProb() {
  const s = state.series;
  $('blueTag').textContent = s.blueTeam.tag;
  $('blueName').textContent = s.blueTeam.name;
  $('redTag').textContent = s.redTeam.tag;
  $('redName').textContent = s.redTeam.name;

  const blueWins = s.seriesScore[s.blueTeam.id] || 0;
  const redWins = s.seriesScore[s.redTeam.id] || 0;

  $('bluePips').innerHTML = [0, 1, 2]
    .map((i) => `<span class="pip ${i < blueWins ? 'blue-win' : ''}"></span>`)
    .join('');
  $('redPips').innerHTML = [0, 1, 2]
    .map((i) => `<span class="pip ${i < redWins ? 'red-win' : ''}"></span>`)
    .join('');

  if (s.seriesWinner) {
    const winName = s.seriesWinner === s.blueTeam.id ? s.blueTeam.name : s.redTeam.name;
    $('gameIndicator').textContent = `SERIES COMPLETE · ${winName.toUpperCase()} WINS (${blueWins}-${redWins})`;
  } else {
    $('gameIndicator').textContent = `GAME ${s.currentGame} OF ${s.maxGames} · BO5 FEARLESS`;
  }
  $('fearlessCounter').textContent = `${s.fearlessLockedCount} / ${s.totalChampionPool} CHAMPIONS FEARLESS LOCKED`;

  // Win prob bar
  const m = s.matchup;
  $('blueWinProb').textContent = `${m.blueWinProb.toFixed(1)}%`;
  $('redWinProb').textContent = `${m.redWinProb.toFixed(1)}%`;
  $('winprobBlueFill').style.width = `${m.blueWinProb}%`;

  const f = m.factors;
  const pill = (label, val) => {
    const cls = val > 0.2 ? 'pos' : val < -0.2 ? 'neg' : '';
    const sign = val > 0 ? '+' : '';
    return `<span class="factor-pill ${cls}">${label}: ${sign}${val}%</span>`;
  };
  $('factorPills').innerHTML = [
    pill('Counters', f.counterDelta),
    pill('Synergy', f.synergyDelta),
    pill('Comp', f.compDelta),
    pill('Mastery', f.masteryDelta),
    s.currentGame >= 3 ? pill('Fearless Pool', f.fearlessDelta) : ''
  ].join('');

  $('btnUndo').disabled = s.draft.history.length === 0 || Boolean(s.seriesWinner);
  $('btnAutoStep').disabled = s.draftComplete || Boolean(s.seriesWinner);
  $('btnSimDraft').disabled = s.draftComplete || Boolean(s.seriesWinner) || state.simulating;
}

function renderSidePanels() {
  const s = state.series;
  const turn = s.currentTurn;

  $('blueArchetypeChip').textContent = s.matchup.blueComp.archetype;
  $('redArchetypeChip').textContent = s.matchup.redComp.archetype;

  const renderBans = (side, bans) =>
    [0, 1, 2, 3, 4]
      .map((i) => {
        const champId = bans[i];
        const champ = champId ? state.champMap.get(champId) : null;
        const isActive = turn && turn.type === 'ban' && turn.side === side && turn.slot === i + 1;
        return `<div class="ban-slot ${champ ? 'filled' : ''} ${isActive ? 'active-turn' : ''}">
          ${champ ? champ.name : isActive ? 'BANNING' : `B${i + 1}`}
        </div>`;
      })
      .join('');

  $('blueBans').innerHTML = renderBans('blue', s.draft.blueBans);
  $('redBans').innerHTML = renderBans('red', s.draft.redBans);

  const renderPicks = (side, picks, comp) => {
    const rolesByChamp = {};
    for (const [role, cId] of Object.entries(comp.assignment || {})) {
      rolesByChamp[cId] = role;
    }

    return [0, 1, 2, 3, 4]
      .map((i) => {
        const champId = picks[i];
        const champ = champId ? state.champMap.get(champId) : null;
        const isActive = turn && turn.type === 'pick' && turn.side === side && turn.slot === i + 1;
        const roleLabel = champ ? rolesByChamp[champ.id] || champ.roles[0] : `PICK ${i + 1}`;
        return `<div class="pick-slot ${champ ? `filled-${side}` : ''} ${isActive ? 'active-turn' : ''}">
          <div>
            <div class="pick-role">${roleLabel}</div>
            <div class="pick-champ-name">${champ ? champ.name : isActive ? 'Selecting...' : '—'}</div>
          </div>
          ${
            champ
              ? `<div class="pick-meta">
                  <span class="dmg-badge dmg-${champ.damageType}">${champ.damageType}</span>
                  <span class="tier-dot tier-${champ.proMeta.tier}">${champ.proMeta.tier}</span>
                </div>`
              : ''
          }
        </div>`;
      })
      .join('');
  };

  $('bluePicks').innerHTML = renderPicks('blue', s.draft.bluePicks, s.matchup.blueComp);
  $('redPicks').innerHTML = renderPicks('red', s.draft.redPicks, s.matchup.redComp);
}

function renderTurnBanner() {
  const s = state.series;
  const banner = $('turnBanner');
  const completeActions = $('gameCompleteActions');
  banner.classList.remove('blue-turn', 'red-turn', 'complete-turn');

  if (s.seriesWinner) {
    banner.classList.add('complete-turn');
    $('turnPhaseTag').textContent = 'BO5 SERIES CONCLUDED';
    const winName = s.seriesWinner === s.blueTeam.id ? s.blueTeam.name : s.redTeam.name;
    $('turnTitle').textContent = `🏆 ${winName} Wins the Fearless Draft Series!`;
    completeActions.classList.add('hidden');
    return;
  }

  if (s.draftComplete) {
    banner.classList.add('complete-turn');
    $('turnPhaseTag').textContent = `GAME ${s.currentGame} DRAFT LOCKED · READY FOR RESULT`;
    $('turnTitle').textContent = 'Record Game Winner to Carry Over 10 Fearless Lockouts';
    completeActions.classList.remove('hidden');
    return;
  }

  completeActions.classList.add('hidden');
  const turn = s.currentTurn;
  banner.classList.add(`${turn.side}-turn`);
  const actingTeam = turn.side === 'blue' ? s.blueTeam.name : s.redTeam.name;
  $('turnPhaseTag').textContent = `GAME ${s.currentGame} · PHASE ${turn.phase} ${turn.type.toUpperCase()} · STEP ${turn.step + 1}/20`;
  $('turnTitle').textContent = `${actingTeam} (${turn.label}) — Select a Champion`;
}

function renderRecommendations() {
  const s = state.series;
  const grid = $('recsGrid');

  if (s.seriesWinner || s.draftComplete) {
    $('recContextHint').textContent = s.seriesWinner
      ? 'Series concluded — start a new Bo5 or load another scenario.'
      : 'Draft complete — record Game winner above to advance to next Fearless game.';
    grid.innerHTML = '';
    return;
  }

  const turn = s.currentTurn;
  $('recContextHint').textContent = `Click any card to execute ${turn.label} immediately`;

  grid.innerHTML = s.recommendations
    .map(
      (r, idx) => `
      <div class="rec-card" data-champ="${r.champId}">
        <div class="rec-top">
          <span class="rec-name">#${idx + 1} ${r.name}</span>
          <span class="rec-score ${r.actionType === 'ban' ? 'ban-score' : ''}">${r.actionType.toUpperCase()} ${r.score}</span>
        </div>
        <div class="rec-tags">
          <span class="mini-tag">${r.recommendedRole}</span>
          <span class="dmg-badge dmg-${r.damageType}">${r.damageType}</span>
          <span class="tier-dot tier-${r.tier}">Tier ${r.tier}</span>
        </div>
        <div class="rec-rationale">${r.rationale}</div>
      </div>`
    )
    .join('');

  grid.querySelectorAll('.rec-card').forEach((card) => {
    card.addEventListener('click', () => applyChampAction(card.dataset.champ));
  });
}

function renderChampionGrid() {
  const s = state.series;
  const lockoutMap = new Map(s.fearlessLockouts.map((l) => [l.champId, l.gameNumber]));
  const bannedSet = new Set([...s.draft.blueBans, ...s.draft.redBans]);
  const pickedSet = new Set([...s.draft.bluePicks, ...s.draft.redPicks]);

  const filtered = state.meta.champions.filter((c) => {
    if (state.roleFilter !== 'ALL' && !c.roles.includes(state.roleFilter)) return false;
    if (state.searchQuery && !c.name.toLowerCase().includes(state.searchQuery)) return false;
    const isUnavailable = lockoutMap.has(c.id) || bannedSet.has(c.id) || pickedSet.has(c.id);
    if (state.hideLocked && isUnavailable) return false;
    return true;
  });

  const grid = $('championGrid');
  grid.innerHTML = filtered
    .map((c) => {
      const lockGame = lockoutMap.get(c.id);
      const isBanned = bannedSet.has(c.id);
      const isPicked = pickedSet.has(c.id);
      const disabled = Boolean(lockGame || isBanned || isPicked || s.draftComplete || s.seriesWinner);

      let statusBadge = `<span class="dmg-badge dmg-${c.damageType}">${c.damageType}</span>`;
      let extraCls = '';
      if (lockGame) {
        extraCls = 'fearless-locked disabled';
        statusBadge = `<span class="lock-pill">LOCK G${lockGame}</span>`;
      } else if (isBanned) {
        extraCls = 'banned-now disabled';
        statusBadge = `<span class="mini-tag">BANNED</span>`;
      } else if (isPicked) {
        extraCls = 'disabled';
        statusBadge = `<span class="mini-tag">PICKED</span>`;
      } else if (disabled) {
        extraCls = 'disabled';
      }

      return `<div class="champ-tile ${extraCls}" data-champ="${c.id}" title="${c.name} (${c.roles.join('/')}) — ${c.tags.join(', ')}">
        <div class="champ-tile-top">
          <span class="champ-tile-name">${c.name}</span>
          <span class="tier-dot tier-${c.proMeta.tier}">${c.proMeta.tier}</span>
        </div>
        <div class="champ-tile-sub">
          <span>${c.roles[0]}</span>
          ${statusBadge}
        </div>
      </div>`;
    })
    .join('');

  grid.querySelectorAll('.champ-tile:not(.disabled)').forEach((tile) => {
    tile.addEventListener('click', () => applyChampAction(tile.dataset.champ));
  });
}

function renderCompRadar() {
  const { blueComp, redComp } = state.series.matchup;
  const blueName = state.series.blueTeam.name;
  const redName = state.series.redTeam.name;

  const renderCompCard = (teamName, comp) => {
    const dp = comp.damageProfile;
    return `
      <div class="comp-head">
        <span class="comp-arch-title">${teamName} · ${comp.archetype}</span>
        <span class="mini-tag">Balance ${dp.balanceScore}/100</span>
      </div>
      <div>
        <div class="dmg-bar-track">
          <div class="dmg-seg-ad" style="width:${dp.adPct}%"></div>
          <div class="dmg-seg-ap" style="width:${dp.apPct}%"></div>
          <div class="dmg-seg-tank" style="width:${dp.tankPct}%"></div>
        </div>
        <div class="dmg-legend" style="margin-top:4px;">
          <span>AD ${dp.adPct}%</span>
          <span>AP ${dp.apPct}%</span>
          <span>Tank ${dp.tankPct}%</span>
        </div>
      </div>
      <ul class="comp-bullets">
        ${comp.strengths.map((s) => `<li class="pro">${s}</li>`).join('')}
        ${comp.vulnerabilities.map((v) => `<li class="con">${v}</li>`).join('')}
        ${comp.count === 0 ? '<li style="color:var(--text-muted)">Lock picks to generate composition telemetry.</li>' : ''}
      </ul>
    `;
  };

  $('blueCompCard').innerHTML = renderCompCard(blueName, blueComp);
  $('redCompCard').innerHTML = renderCompCard(redName, redComp);
  $('radarSvgHost').innerHTML = buildRadarSvg(blueComp.radar, redComp.radar);
}

function buildRadarSvg(blueRadar, redRadar) {
  const axes = [
    { key: 'engage', label: 'Engage' },
    { key: 'teamfight', label: 'Teamfight' },
    { key: 'scaling', label: 'Scaling' },
    { key: 'splitPush', label: 'Split' },
    { key: 'poke', label: 'Poke' },
    { key: 'earlyPower', label: 'Early' }
  ];
  const size = 250;
  const cx = size / 2;
  const cy = size / 2;
  const maxR = 88;

  const pt = (val, idx) => {
    const angle = (Math.PI * 2 * idx) / axes.length - Math.PI / 2;
    const r = (Math.max(5, val) / 100) * maxR;
    return [cx + r * Math.cos(angle), cy + r * Math.sin(angle)];
  };

  const rings = [25, 50, 75, 100]
    .map((lvl) => {
      const pts = axes.map((_, i) => pt(lvl, i).join(',')).join(' ');
      return `<polygon points="${pts}" fill="none" stroke="rgba(148,163,184,0.18)" stroke-width="1" />`;
    })
    .join('');

  const spokes = axes
    .map((a, i) => {
      const [x, y] = pt(100, i);
      const [lx, ly] = pt(120, i);
      return `
        <line x1="${cx}" y1="${cy}" x2="${x}" y2="${y}" stroke="rgba(148,163,184,0.18)" stroke-width="1" />
        <text x="${lx}" y="${ly}" fill="#94a3b8" font-size="10" font-weight="700" text-anchor="middle" dominant-baseline="middle">${a.label}</text>
      `;
    })
    .join('');

  const poly = (radar, stroke, fill) => {
    const hasData = Object.values(radar).some((v) => v > 0);
    if (!hasData) return '';
    const pts = axes.map((a, i) => pt(radar[a.key] || 0, i).join(',')).join(' ');
    return `<polygon points="${pts}" fill="${fill}" stroke="${stroke}" stroke-width="2" />`;
  };

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 ${size} ${size}">
      ${rings}
      ${spokes}
      ${poly(blueRadar, '#00AEEF', 'rgba(0,174,239,0.24)')}
      ${poly(redRadar, '#EF4444', 'rgba(239,68,68,0.22)')}
    </svg>
  `;
}

function renderScouting() {
  const s = state.series;
  const report = state.scoutSide === 'red' ? s.scouting.red : s.scouting.blue;

  $('scoutReadinessSummary').textContent =
    `${report.name} Fearless Readiness: ${report.fearlessReadinessScore}/100 · ${report.remainingComfortTotal}/${report.totalComfortTracked} Comfort Picks Left`;

  const m = report.macro;
  const j = report.junglePathing;

  $('scoutingBody').innerHTML = `
    <div class="macro-card">
      <div>
        <div style="font-size:15px;font-weight:800;">${report.name} (${report.region})</div>
        <div style="font-size:11px;color:var(--text-secondary);margin-top:2px;">${report.playstyle}</div>
      </div>

      <div class="kpi-grid">
        <div class="kpi-box"><div class="kpi-val">${m.firstDragonRate}%</div><div class="kpi-lbl">1st Dragon</div></div>
        <div class="kpi-box"><div class="kpi-val">${m.heraldControl}%</div><div class="kpi-lbl">Grubs/Herald</div></div>
        <div class="kpi-box"><div class="kpi-val">${m.baronControl}%</div><div class="kpi-lbl">Baron Ctrl</div></div>
        <div class="kpi-box"><div class="kpi-val">${m.firstBloodRate}%</div><div class="kpi-lbl">1st Blood</div></div>
        <div class="kpi-box"><div class="kpi-val">+${m.goldDiffAt15}</div><div class="kpi-lbl">Avg GD@15</div></div>
        <div class="kpi-box"><div class="kpi-val">${m.visionScorePerMin}</div><div class="kpi-lbl">Vision/Min</div></div>
      </div>

      <div>
        <div style="font-size:11px;font-weight:800;letter-spacing:0.8px;color:var(--text-secondary);margin-bottom:5px;">
          JUNGLE PATHING TENDENCY
        </div>
        <div class="pathing-bar">
          <div class="path-bot" style="width:${j.botSideBias}%"></div>
          <div class="path-top" style="width:${j.topSideBias}%"></div>
        </div>
        <div style="display:flex;justify-content:space-between;font-size:11px;color:var(--text-secondary);margin-top:4px;">
          <span>Bot-Side Hover: <strong>${j.botSideBias}%</strong></span>
          <span>Top-Side Hover: <strong>${j.topSideBias}%</strong></span>
        </div>
        <div style="font-size:11px;color:var(--text-muted);margin-top:6px;">
          Early Invade Rate: <strong style="color:var(--text-primary)">${j.earlyInvadeRate}%</strong> ·
          Avg 1st Gank: <strong style="color:var(--text-primary)">${Math.floor(j.avgFirstGankSec / 60)}:${String(j.avgFirstGankSec % 60).padStart(2, '0')}</strong><br/>
          Pattern: <span style="color:#7dd3fc">${j.preferredPathLabel}</span>
        </div>
      </div>
    </div>

    <div class="players-card">
      <div style="display:flex;justify-content:space-between;align-items:center;">
        <span style="font-size:12px;font-weight:800;letter-spacing:0.8px;color:var(--c9-cyan);">
          CHAMPION POOL DEPTH UNDER FEARLESS PRESSURE (GAME ${s.currentGame})
        </span>
        <span style="font-size:11px;color:var(--text-muted);">Strikethrough = Locked/Banned</span>
      </div>
      ${report.players
        .map(
          (p) => `
          <div class="player-row">
            <div>
              <div style="font-size:10px;font-weight:800;color:var(--text-muted);">${p.role}</div>
              <div style="font-size:13px;font-weight:800;">${p.name}</div>
              <div style="font-size:10px;color:var(--text-secondary);">Depth ${p.poolDepthScore} · ${p.availableComfortCount}/${p.totalComfortCount} left</div>
            </div>
            <div class="player-pool-chips">
              ${p.championPool
                .map(
                  (c) => `<span class="pool-chip ${c.status}" title="${c.games}g · ${c.winRate}% WR · ${c.kda} KDA">
                    ${c.name}${c.lockedInGame ? ` (G${c.lockedInGame})` : ''}
                  </span>`
                )
                .join('')}
            </div>
            <span class="pressure-badge pressure-${p.pressureStatus}">${p.pressureStatus}</span>
          </div>`
        )
        .join('')}
    </div>
  `;
}

function renderFearlessMatrix() {
  const s = state.series;

  $('roleScarcityBar').innerHTML = s.roleScarcity
    .map((r) => {
      const pct = Math.round((r.locked / r.total) * 100);
      return `
        <div class="scarcity-box">
          <div class="scarcity-top">
            <span>${r.role}</span>
            <span style="color:var(--gold-fearless)">${r.locked}/${r.total} Locked</span>
          </div>
          <div class="scarcity-track"><div class="scarcity-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    })
    .join('');

  if (s.completedGames.length === 0) {
    $('fearlessTimeline').innerHTML =
      '<div style="color:var(--text-secondary);font-size:13px;">No completed games yet in this Bo5 series. Once Game 1 finishes, all 10 picked champions will lock out here for Games 2–5.</div>';
    return;
  }

  $('fearlessTimeline').innerHTML = s.completedGames
    .map((g) => {
      const allLocked = [...g.bluePicks, ...g.redPicks].map((id) => state.champMap.get(id)?.name || id);
      const winColor = g.winnerSide === 'blue' ? 'var(--c9-cyan)' : '#f87171';
      return `
        <div class="game-history-card">
          <div class="game-history-head">
            <span>GAME ${g.gameNumber} LOCKOUTS (10)</span>
            <span style="color:${winColor}">${g.winnerTeamId.toUpperCase()} WIN</span>
          </div>
          <div class="locked-chips">
            ${allLocked.map((name) => `<span class="locked-chip">${name}</span>`).join('')}
          </div>
        </div>
      `;
    })
    .join('');
}

init().catch((err) => showToast(`Failed to initialize DraftSight AI: ${err.message}`, 6000));
