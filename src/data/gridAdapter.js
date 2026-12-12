/**
 * GRID Esports GraphQL Adapter + Offline Pro-Meta Fallback
 *
 * When GRID_API_KEY is configured in the environment (or .env), DraftSight AI
 * queries GRID Central Data GraphQL API (https://api-op.grid.gg/central-data/graphql)
 * for live League of Legends (titleId: 3) series, teams, and rosters.
 *
 * When GRID_API_KEY is omitted or unreachable, it seamlessly operates on the
 * built-in pro-meta Fearless Draft dataset for instant zero-config evaluation.
 */

import { CHAMPIONS, TEAMS, SERIES_PRESETS, ROLES } from './proMetaData.js';

const DEFAULT_GRID_URL = 'https://api-op.grid.gg/central-data/graphql';
const LOL_TITLE_ID = '3'; // GRID title ID for League of Legends

export const GRID_SERIES_QUERY = `
  query RecentLoLSeries($first: Int!, $titleId: ID!) {
    allSeries(
      first: $first
      filter: { titleId: $titleId }
      orderBy: StartTimeScheduled
      orderDirection: DESC
    ) {
      edges {
        node {
          id
          startTimeScheduled
          format {
            name
            nameShortened
          }
          tournament {
            name
          }
          teams {
            baseInfo {
              id
              name
              nameShortened
              logoUrl
            }
          }
        }
      }
    }
  }
`;

export const GRID_TEAMS_QUERY = `
  query SearchLoLTeams($name: String!, $first: Int!) {
    teams(first: $first, filter: { name: { contains: $name } }) {
      edges {
        node {
          id
          name
          nameShortened
          colorPrimary
          logoUrl
        }
      }
    }
  }
`;

export class GridAdapter {
  constructor(options = {}) {
    this.apiKey = options.apiKey ?? process.env.GRID_API_KEY ?? '';
    this.graphqlUrl = options.graphqlUrl ?? process.env.GRID_GRAPHQL_URL ?? DEFAULT_GRID_URL;
    this.fetchImpl = options.fetchImpl ?? globalThis.fetch;
    this.timeoutMs = options.timeoutMs ?? 6000;

    this.championMap = new Map(CHAMPIONS.map((c) => [c.id, c]));
    this.teamMap = new Map(TEAMS.map((t) => [t.id, t]));
    this.presetMap = new Map(SERIES_PRESETS.map((p) => [p.id, p]));
  }

  /**
   * Returns whether live GRID API credentials are configured.
   */
  isLiveConfigured() {
    return Boolean(this.apiKey && this.apiKey.trim().length > 0);
  }

  getMode() {
    return this.isLiveConfigured() ? 'live-grid' : 'pro-meta-offline';
  }

  getRoles() {
    return [...ROLES];
  }

  getChampions() {
    return CHAMPIONS;
  }

  getChampion(champId) {
    return this.championMap.get(champId) || null;
  }

  getTeams() {
    return TEAMS;
  }

  getTeam(teamId) {
    return this.teamMap.get(teamId) || null;
  }

  getPresets() {
    return SERIES_PRESETS;
  }

  getPreset(presetId) {
    return this.presetMap.get(presetId) || null;
  }

  /**
   * Executes a GraphQL query against the GRID Central Data API.
   */
  async executeGraphQL(query, variables = {}) {
    if (!this.isLiveConfigured()) {
      throw new Error('GRID_API_KEY is not configured');
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await this.fetchImpl(this.graphqlUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-api-key': this.apiKey.trim()
        },
        body: JSON.stringify({ query, variables }),
        signal: controller.signal
      });

      if (!response.ok) {
        throw new Error(`GRID GraphQL HTTP ${response.status}: ${response.statusText}`);
      }

      const payload = await response.json();
      if (payload.errors && payload.errors.length > 0) {
        throw new Error(`GRID GraphQL Error: ${payload.errors[0].message}`);
      }

      return payload.data;
    } finally {
      clearTimeout(timer);
    }
  }

  /**
   * Fetches recent League of Legends pro series from GRID when configured,
   * or returns normalized demo series from the offline dataset.
   */
  async fetchRecentSeries(limit = 6) {
    if (this.isLiveConfigured()) {
      try {
        const data = await this.executeGraphQL(GRID_SERIES_QUERY, {
          first: limit,
          titleId: LOL_TITLE_ID
        });
        const edges = data?.allSeries?.edges || [];
        return {
          source: 'live-grid',
          series: edges.map(({ node }) => ({
            id: node.id,
            startTime: node.startTimeScheduled,
            format: node.format?.nameShortened || node.format?.name || 'Bo5',
            tournament: node.tournament?.name || 'Pro Tournament',
            teams: (node.teams || []).map((t) => ({
              id: t.baseInfo?.id,
              name: t.baseInfo?.name,
              tag: t.baseInfo?.nameShortened || t.baseInfo?.name?.slice(0, 3)?.toUpperCase(),
              logoUrl: t.baseInfo?.logoUrl || null
            }))
          }))
        };
      } catch (err) {
        return {
          source: 'pro-meta-offline-fallback',
          warning: err.message,
          series: this._getOfflineSeriesFeed()
        };
      }
    }

    return {
      source: 'pro-meta-offline',
      series: this._getOfflineSeriesFeed()
    };
  }

  /**
   * Searches GRID teams when live, or filters local teams offline.
   */
  async searchTeams(query = '') {
    const q = query.trim().toLowerCase();
    if (this.isLiveConfigured() && q.length > 0) {
      try {
        const data = await this.executeGraphQL(GRID_TEAMS_QUERY, { name: query, first: 10 });
        const edges = data?.teams?.edges || [];
        return {
          source: 'live-grid',
          teams: edges.map(({ node }) => ({
            id: node.id,
            name: node.name,
            tag: node.nameShortened,
            color: node.colorPrimary || '#00AEEF',
            logoUrl: node.logoUrl || null
          }))
        };
      } catch (err) {
        return {
          source: 'pro-meta-offline-fallback',
          warning: err.message,
          teams: TEAMS.filter((t) => !q || t.name.toLowerCase().includes(q) || t.tag.toLowerCase().includes(q))
        };
      }
    }

    return {
      source: 'pro-meta-offline',
      teams: TEAMS.filter((t) => !q || t.name.toLowerCase().includes(q) || t.tag.toLowerCase().includes(q))
    };
  }

  _getOfflineSeriesFeed() {
    return SERIES_PRESETS.map((preset, idx) => {
      const blue = this.getTeam(preset.blueTeamId);
      const red = this.getTeam(preset.redTeamId);
      return {
        id: preset.id,
        startTime: new Date(Date.now() - idx * 86400000).toISOString(),
        format: 'Bo5 Fearless',
        tournament: preset.name.split(':')[0],
        description: preset.description,
        lockedCount: preset.completedGames.length * 10,
        teams: [
          { id: blue.id, name: blue.name, tag: blue.tag },
          { id: red.id, name: red.name, tag: red.tag }
        ]
      };
    });
  }
}
