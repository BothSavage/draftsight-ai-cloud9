/**
 * Pro-Tier League of Legends Fearless Draft Meta Dataset (2025/2026 Pro Meta)
 * Provides 50 pro-meta champions, synergy/counter matrices, pro team macro scouting
 * profiles, and historical Bo5 Fearless Draft presets for offline/demo execution.
 */

export const ROLES = ['TOP', 'JUNGLE', 'MID', 'ADC', 'SUPPORT'];

export const CHAMPIONS = [
  // ==================== TOP LANE (10) ====================
  {
    id: 'ksante',
    name: "K'Sante",
    roles: ['TOP'],
    damageType: 'TANK',
    stats: { engage: 82, poke: 25, splitPush: 76, teamfight: 88, scaling: 78, earlyPower: 64 },
    proMeta: { pickRate: 44, banRate: 38, winRate: 52.4, tier: 'S' },
    counters: ['gnar', 'aatrox', 'jayce', 'renekton'],
    synergies: ['orianna', 'azir', 'sejuani', 'kaisa', 'jinx'],
    tags: ['Frontline', 'Skirmisher', 'Displace']
  },
  {
    id: 'rumble',
    name: 'Rumble',
    roles: ['TOP', 'MID'],
    damageType: 'AP',
    stats: { engage: 78, poke: 74, splitPush: 58, teamfight: 95, scaling: 72, earlyPower: 86 },
    proMeta: { pickRate: 41, banRate: 52, winRate: 53.8, tier: 'S' },
    counters: ['ksante', 'ornn', 'sion', 'renekton'],
    synergies: ['jarvaniv', 'vi', 'rell', 'rakan', 'jhin', 'missfortune'],
    tags: ['Wombo', 'Lane Bully', 'Objective Control']
  },
  {
    id: 'gnar',
    name: 'Gnar',
    roles: ['TOP'],
    damageType: 'AD',
    stats: { engage: 84, poke: 62, splitPush: 82, teamfight: 86, scaling: 76, earlyPower: 70 },
    proMeta: { pickRate: 36, banRate: 18, winRate: 51.2, tier: 'A' },
    counters: ['ornn', 'sion', 'aatrox', 'renekton'],
    synergies: ['orianna', 'sejuani', 'kaisa', 'ezreal', 'rakan'],
    tags: ['Blindable', 'Mega Engage', 'Side Lane']
  },
  {
    id: 'renekton',
    name: 'Renekton',
    roles: ['TOP'],
    damageType: 'AD',
    stats: { engage: 72, poke: 20, splitPush: 74, teamfight: 68, scaling: 48, earlyPower: 92 },
    proMeta: { pickRate: 34, banRate: 24, winRate: 50.6, tier: 'A' },
    counters: ['jax', 'ambessa', 'yone', 'camille'],
    synergies: ['nidalee', 'taliyah', 'sejuani', 'elise', 'ahri'],
    tags: ['Early Dive', 'Point-Click CC', 'Skirmish']
  },
  {
    id: 'jax',
    name: 'Jax',
    roles: ['TOP'],
    damageType: 'MIXED',
    stats: { engage: 70, poke: 18, splitPush: 95, teamfight: 76, scaling: 90, earlyPower: 62 },
    proMeta: { pickRate: 31, banRate: 26, winRate: 51.9, tier: 'A' },
    counters: ['camille', 'gnar', 'jayce', 'varus'],
    synergies: ['orianna', 'ahri', 'lulu', 'braum', 'sejuani'],
    tags: ['1v1 Duelist', 'Split-Push', 'Scaling']
  },
  {
    id: 'ambessa',
    name: 'Ambessa',
    roles: ['TOP', 'MID'],
    damageType: 'AD',
    stats: { engage: 86, poke: 30, splitPush: 84, teamfight: 84, scaling: 82, earlyPower: 72 },
    proMeta: { pickRate: 38, banRate: 41, winRate: 53.1, tier: 'S' },
    counters: ['jayce', 'gnar', 'rumble', 'corki'],
    synergies: ['orianna', 'vi', 'rakan', 'kaisa', 'galio'],
    tags: ['Backline Access', 'Dive', 'Mobility']
  },
  {
    id: 'ornn',
    name: 'Ornn',
    roles: ['TOP'],
    damageType: 'TANK',
    stats: { engage: 92, poke: 32, splitPush: 45, teamfight: 94, scaling: 92, earlyPower: 55 },
    proMeta: { pickRate: 25, banRate: 11, winRate: 51.5, tier: 'A' },
    counters: ['jayce', 'renekton', 'ambessa'],
    synergies: ['azir', 'jinx', 'aphelios', 'orianna', 'braum'],
    tags: ['Long-Range Engage', 'Item Scaling', 'Weakside']
  },
  {
    id: 'jayce',
    name: 'Jayce',
    roles: ['TOP', 'MID'],
    damageType: 'AD',
    stats: { engage: 35, poke: 96, splitPush: 85, teamfight: 64, scaling: 70, earlyPower: 88 },
    proMeta: { pickRate: 28, banRate: 21, winRate: 50.8, tier: 'A' },
    counters: ['gnar', 'aatrox', 'renekton', 'rumble'],
    synergies: ['nidalee', 'maokai', 'ezreal', 'karma', 'varus'],
    tags: ['Poke & Siege', 'Lane Prio', 'Flex']
  },
  {
    id: 'aatrox',
    name: 'Aatrox',
    roles: ['TOP'],
    damageType: 'AD',
    stats: { engage: 66, poke: 44, splitPush: 78, teamfight: 84, scaling: 72, earlyPower: 76 },
    proMeta: { pickRate: 26, banRate: 15, winRate: 50.4, tier: 'B' },
    counters: ['ornn', 'sion', 'rumble'],
    synergies: ['sejuani', 'rell', 'orianna', 'nautilus', 'kaisa'],
    tags: ['Drain Tank', 'Mid-Game Spike', 'Skirmish']
  },
  {
    id: 'camille',
    name: 'Camille',
    roles: ['TOP'],
    damageType: 'AD',
    stats: { engage: 84, poke: 28, splitPush: 92, teamfight: 72, scaling: 88, earlyPower: 64 },
    proMeta: { pickRate: 22, banRate: 14, winRate: 51.7, tier: 'B' },
    counters: ['gnar', 'jayce', 'aatrox', 'rumble'],
    synergies: ['galio', 'vi', 'ahri', 'kaisa', 'rakan'],
    tags: ['Pick Isolation', 'Split-Push', 'Dive']
  },

  // ==================== JUNGLE (10) ====================
  {
    id: 'vi',
    name: 'Vi',
    roles: ['JUNGLE'],
    damageType: 'AD',
    stats: { engage: 94, poke: 15, splitPush: 52, teamfight: 82, scaling: 66, earlyPower: 82 },
    proMeta: { pickRate: 46, banRate: 39, winRate: 53.2, tier: 'S' },
    counters: ['nidalee', 'viego', 'zeri', 'jinx', 'corki'],
    synergies: ['ahri', 'orianna', 'rumble', 'kaisa', 'ambessa', 'taliyah'],
    tags: ['Point-Click Lock', 'Dive', 'Pick Comp']
  },
  {
    id: 'sejuani',
    name: 'Sejuani',
    roles: ['JUNGLE'],
    damageType: 'TANK',
    stats: { engage: 90, poke: 20, splitPush: 35, teamfight: 90, scaling: 76, earlyPower: 70 },
    proMeta: { pickRate: 39, banRate: 28, winRate: 52.1, tier: 'S' },
    counters: ['nidalee', 'leesin', 'xinzhao'],
    synergies: ['renekton', 'jax', 'yone', 'sylas', 'ksante', 'gnar'],
    tags: ['Melee Synergy', 'Frontline', 'Engage']
  },
  {
    id: 'maokai',
    name: 'Maokai',
    roles: ['JUNGLE', 'SUPPORT'],
    damageType: 'TANK',
    stats: { engage: 86, poke: 66, splitPush: 30, teamfight: 92, scaling: 80, earlyPower: 68 },
    proMeta: { pickRate: 37, banRate: 34, winRate: 52.8, tier: 'S' },
    counters: ['viego', 'leesin', 'skarner'],
    synergies: ['jayce', 'varus', 'ezreal', 'corki', 'hwei', 'rumble'],
    tags: ['Vision Control', 'Zone Ult', 'Objective Setup']
  },
  {
    id: 'skarner',
    name: 'Skarner',
    roles: ['JUNGLE', 'TOP'],
    damageType: 'TANK',
    stats: { engage: 92, poke: 28, splitPush: 42, teamfight: 93, scaling: 80, earlyPower: 74 },
    proMeta: { pickRate: 43, banRate: 49, winRate: 54.0, tier: 'S' },
    counters: ['xinzhao', 'viego', 'wukong', 'leesin'],
    synergies: ['orianna', 'azir', 'rumble', 'jinx', 'varus', 'hwei'],
    tags: ['Multi-Suppress', 'Wall Gank', 'Frontline']
  },
  {
    id: 'xinzhao',
    name: 'Xin Zhao',
    roles: ['JUNGLE'],
    damageType: 'AD',
    stats: { engage: 80, poke: 22, splitPush: 55, teamfight: 78, scaling: 58, earlyPower: 90 },
    proMeta: { pickRate: 35, banRate: 19, winRate: 51.3, tier: 'A' },
    counters: ['nidalee', 'viego', 'maokai', 'varus'],
    synergies: ['orianna', 'ahri', 'kaisa', 'rakan', 'taliyah'],
    tags: ['Early Skirmish', 'Zone Denial', 'Tempo']
  },
  {
    id: 'viego',
    name: 'Viego',
    roles: ['JUNGLE'],
    damageType: 'AD',
    stats: { engage: 58, poke: 20, splitPush: 68, teamfight: 84, scaling: 82, earlyPower: 74 },
    proMeta: { pickRate: 33, banRate: 25, winRate: 51.6, tier: 'A' },
    counters: ['sejuani', 'maokai', 'ornn'],
    synergies: ['nautilus', 'rell', 'leona', 'ahri', 'galio', 'lissandra'],
    tags: ['Reset Carry', 'Skirmish', 'Snowball']
  },
  {
    id: 'nidalee',
    name: 'Nidalee',
    roles: ['JUNGLE'],
    damageType: 'AP',
    stats: { engage: 32, poke: 88, splitPush: 66, teamfight: 56, scaling: 62, earlyPower: 94 },
    proMeta: { pickRate: 24, banRate: 31, winRate: 51.8, tier: 'A' },
    counters: ['sejuani', 'maokai', 'skarner'],
    synergies: ['renekton', 'jayce', 'twistedfate', 'pantheon', 'varus', 'karma'],
    tags: ['AP Carry Jungle', 'Early Invade', 'Poke']
  },
  {
    id: 'wukong',
    name: 'Wukong',
    roles: ['JUNGLE'],
    damageType: 'AD',
    stats: { engage: 88, poke: 22, splitPush: 66, teamfight: 89, scaling: 74, earlyPower: 76 },
    proMeta: { pickRate: 30, banRate: 22, winRate: 52.0, tier: 'A' },
    counters: ['vi', 'xinzhao', 'leesin', 'jinx'],
    synergies: ['orianna', 'rumble', 'yone', 'kaisa', 'rakan', 'ahri'],
    tags: ['Double Knockup', 'Teamfight', 'Armor Shred']
  },
  {
    id: 'zyra',
    name: 'Zyra',
    roles: ['JUNGLE', 'SUPPORT'],
    damageType: 'AP',
    stats: { engage: 62, poke: 86, splitPush: 32, teamfight: 84, scaling: 76, earlyPower: 84 },
    proMeta: { pickRate: 21, banRate: 18, winRate: 51.1, tier: 'B' },
    counters: ['sejuani', 'skarner', 'rell', 'nautilus'],
    synergies: ['jhin', 'varus', 'corki', 'tristana', 'jayce'],
    tags: ['Fast Clear', 'Zone Control', 'AP Jungle']
  },
  {
    id: 'leesin',
    name: 'Lee Sin',
    roles: ['JUNGLE'],
    damageType: 'AD',
    stats: { engage: 82, poke: 24, splitPush: 62, teamfight: 72, scaling: 52, earlyPower: 93 },
    proMeta: { pickRate: 27, banRate: 16, winRate: 50.5, tier: 'B' },
    counters: ['nidalee', 'zyra', 'viego'],
    synergies: ['orianna', 'ahri', 'leblanc', 'kaisa', 'rakan'],
    tags: ['Playmaker', 'Early Tempo', 'Insec Kick']
  },

  // ==================== MID LANE (10) ====================
  {
    id: 'azir',
    name: 'Azir',
    roles: ['MID'],
    damageType: 'AP',
    stats: { engage: 76, poke: 80, splitPush: 72, teamfight: 96, scaling: 95, earlyPower: 62 },
    proMeta: { pickRate: 45, banRate: 42, winRate: 53.0, tier: 'S' },
    counters: ['orianna', 'sylas', 'galio', 'taliyah'],
    synergies: ['ksante', 'ornn', 'skarner', 'sejuani', 'rell', 'braum'],
    tags: ['Hyper-Scaling', 'Shurima Shuffle', 'DPS Control']
  },
  {
    id: 'orianna',
    name: 'Orianna',
    roles: ['MID'],
    damageType: 'AP',
    stats: { engage: 78, poke: 82, splitPush: 48, teamfight: 95, scaling: 88, earlyPower: 74 },
    proMeta: { pickRate: 42, banRate: 30, winRate: 52.3, tier: 'S' },
    counters: ['ahri', 'taliyah', 'aurora', 'hwei'],
    synergies: ['vi', 'wukong', 'skarner', 'ambessa', 'rakan', 'gnar', 'ksante'],
    tags: ['Ball Delivery', 'Zone Control', 'Teamfight']
  },
  {
    id: 'ahri',
    name: 'Ahri',
    roles: ['MID'],
    damageType: 'AP',
    stats: { engage: 74, poke: 68, splitPush: 66, teamfight: 80, scaling: 74, earlyPower: 76 },
    proMeta: { pickRate: 40, banRate: 24, winRate: 51.9, tier: 'S' },
    counters: ['taliyah', 'syndra', 'hwei', 'varus'],
    synergies: ['vi', 'viego', 'xinzhao', 'wukong', 'kaisa', 'camille'],
    tags: ['Pick & Reset', 'Mobility', 'Safe Blind']
  },
  {
    id: 'taliyah',
    name: 'Taliyah',
    roles: ['MID', 'JUNGLE'],
    damageType: 'AP',
    stats: { engage: 72, poke: 76, splitPush: 58, teamfight: 86, scaling: 80, earlyPower: 74 },
    proMeta: { pickRate: 36, banRate: 29, winRate: 52.5, tier: 'S' },
    counters: ['yone', 'sylas', 'ambessa', 'vi', 'kaisa'],
    synergies: ['renekton', 'vi', 'xinzhao', 'nautilus', 'poppy'],
    tags: ['Anti-Dash', 'Global Roam', 'Zone Control']
  },
  {
    id: 'yone',
    name: 'Yone',
    roles: ['MID', 'TOP'],
    damageType: 'MIXED',
    stats: { engage: 86, poke: 32, splitPush: 92, teamfight: 88, scaling: 92, earlyPower: 64 },
    proMeta: { pickRate: 38, banRate: 47, winRate: 53.4, tier: 'S' },
    counters: ['azir', 'orianna', 'hwei', 'corki'],
    synergies: ['sejuani', 'maokai', 'rell', 'rakan', 'wukong', 'rumble'],
    tags: ['Side Lane Threat', 'Wombo Ult', 'Flex']
  },
  {
    id: 'aurora',
    name: 'Aurora',
    roles: ['MID', 'TOP'],
    damageType: 'AP',
    stats: { engage: 82, poke: 74, splitPush: 76, teamfight: 92, scaling: 84, earlyPower: 78 },
    proMeta: { pickRate: 39, banRate: 54, winRate: 54.2, tier: 'S' },
    counters: ['azir', 'ksante', 'jinx', 'varus'],
    synergies: ['rumble', 'jarvaniv', 'skarner', 'missfortune', 'rakan'],
    tags: ['Arena Trap', 'Burst Mobility', 'Flex']
  },
  {
    id: 'corki',
    name: 'Corki',
    roles: ['MID', 'ADC'],
    damageType: 'AD',
    stats: { engage: 34, poke: 90, splitPush: 68, teamfight: 82, scaling: 86, earlyPower: 78 },
    proMeta: { pickRate: 35, banRate: 27, winRate: 51.7, tier: 'A' },
    counters: ['azir', 'orianna', 'galio'],
    synergies: ['maokai', 'zyra', 'nidalee', 'rumble', 'braum'],
    tags: ['AD Mid', 'Poke', 'Flex']
  },
  {
    id: 'sylas',
    name: 'Sylas',
    roles: ['MID'],
    damageType: 'AP',
    stats: { engage: 78, poke: 40, splitPush: 76, teamfight: 84, scaling: 80, earlyPower: 74 },
    proMeta: { pickRate: 31, banRate: 22, winRate: 51.4, tier: 'A' },
    counters: ['gnar', 'alistar', 'maokai', 'rakan', 'malphite'],
    synergies: ['sejuani', 'vi', 'nautilus', 'kaisa', 'camille'],
    tags: ['Ult Theft', 'Skirmish', 'Counter-Pick']
  },
  {
    id: 'galio',
    name: 'Galio',
    roles: ['MID', 'SUPPORT'],
    damageType: 'AP',
    stats: { engage: 88, poke: 44, splitPush: 50, teamfight: 90, scaling: 74, earlyPower: 72 },
    proMeta: { pickRate: 24, banRate: 14, winRate: 52.0, tier: 'A' },
    counters: ['rumble', 'aurora', 'ahri', 'sylas', 'leblanc'],
    synergies: ['camille', 'vi', 'ambessa', 'viego', 'kaisa'],
    tags: ['Anti-AP', 'Global Follow-Up', 'Taunt']
  },
  {
    id: 'hwei',
    name: 'Hwei',
    roles: ['MID'],
    damageType: 'AP',
    stats: { engage: 54, poke: 92, splitPush: 42, teamfight: 90, scaling: 86, earlyPower: 72 },
    proMeta: { pickRate: 25, banRate: 16, winRate: 51.2, tier: 'A' },
    counters: ['azir', 'taliyah', 'varus'],
    synergies: ['skarner', 'maokai', 'ornn', 'jhin', 'rell'],
    tags: ['Artillery Control', 'Waveclear', 'Zone Denial']
  },

  // ==================== ADC / BOT LANE (10) ====================
  {
    id: 'kaisa',
    name: "Kai'Sa",
    roles: ['ADC'],
    damageType: 'MIXED',
    stats: { engage: 62, poke: 68, splitPush: 60, teamfight: 88, scaling: 88, earlyPower: 68 },
    proMeta: { pickRate: 48, banRate: 32, winRate: 52.6, tier: 'S' },
    counters: ['ezreal', 'jhin', 'sivir'],
    synergies: ['nautilus', 'rell', 'rakan', 'vi', 'ambessa', 'galio', 'alistar'],
    tags: ['Dive Follow-Up', 'Hybrid DPS', 'Carry']
  },
  {
    id: 'varus',
    name: 'Varus',
    roles: ['ADC'],
    damageType: 'AD',
    stats: { engage: 72, poke: 92, splitPush: 42, teamfight: 84, scaling: 74, earlyPower: 88 },
    proMeta: { pickRate: 44, banRate: 40, winRate: 52.9, tier: 'S' },
    counters: ['kaisa', 'jinx', 'zeri', 'xayah'],
    synergies: ['karma', 'ashe', 'maokai', 'jayce', 'tahmkench', 'renata'],
    tags: ['Lane Bully', 'Poke / On-Hit', 'Pick Ult']
  },
  {
    id: 'kalista',
    name: 'Kalista',
    roles: ['ADC'],
    damageType: 'AD',
    stats: { engage: 78, poke: 36, splitPush: 48, teamfight: 78, scaling: 58, earlyPower: 96 },
    proMeta: { pickRate: 34, banRate: 46, winRate: 53.3, tier: 'S' },
    counters: ['kaisa', 'ezreal', 'xayah'],
    synergies: ['renata', 'nautilus', 'rell', 'alistar', 'neeko', 'poppy'],
    tags: ['Objective Secure', 'Early Domination', 'Engage Ult']
  },
  {
    id: 'ezreal',
    name: 'Ezreal',
    roles: ['ADC'],
    damageType: 'AD',
    stats: { engage: 24, poke: 94, splitPush: 58, teamfight: 76, scaling: 80, earlyPower: 76 },
    proMeta: { pickRate: 39, banRate: 18, winRate: 51.0, tier: 'A' },
    counters: ['ashe', 'jhin', 'kalista'],
    synergies: ['karma', 'leona', 'braum', 'maokai', 'jayce', 'gnar'],
    tags: ['Safe Weakside', 'Poke', 'Mid-Game Spike']
  },
  {
    id: 'jinx',
    name: 'Jinx',
    roles: ['ADC'],
    damageType: 'AD',
    stats: { engage: 26, poke: 66, splitPush: 52, teamfight: 96, scaling: 96, earlyPower: 56 },
    proMeta: { pickRate: 35, banRate: 21, winRate: 52.2, tier: 'A' },
    counters: ['ezreal', 'jhin', 'sivir'],
    synergies: ['tahmkench', 'braum', 'lulu', 'ornn', 'skarner', 'ksante'],
    tags: ['Hypercarry', 'Reset Teamfight', 'Front-to-Back']
  },
  {
    id: 'jhin',
    name: 'Jhin',
    roles: ['ADC'],
    damageType: 'AD',
    stats: { engage: 68, poke: 82, splitPush: 38, teamfight: 78, scaling: 72, earlyPower: 80 },
    proMeta: { pickRate: 33, banRate: 16, winRate: 51.5, tier: 'A' },
    counters: ['ashe', 'varus', 'xayah'],
    synergies: ['rumble', 'hwei', 'nautilus', 'rell', 'karma', 'zyra'],
    tags: ['Long-Range Catch', 'Utility ADC', 'Pick']
  },
  {
    id: 'xayah',
    name: 'Xayah',
    roles: ['ADC'],
    damageType: 'AD',
    stats: { engage: 34, poke: 44, splitPush: 50, teamfight: 90, scaling: 88, earlyPower: 68 },
    proMeta: { pickRate: 30, banRate: 14, winRate: 51.8, tier: 'A' },
    counters: ['vi', 'kaisa', 'ambessa', 'nautilus', 'wukong'],
    synergies: ['rakan', 'rell', 'braum', 'orianna', 'azir'],
    tags: ['Anti-Dive', 'Self-Peel', 'Front-to-Back']
  },
  {
    id: 'ashe',
    name: 'Ashe',
    roles: ['ADC', 'SUPPORT'],
    damageType: 'AD',
    stats: { engage: 86, poke: 76, splitPush: 36, teamfight: 82, scaling: 74, earlyPower: 86 },
    proMeta: { pickRate: 32, banRate: 30, winRate: 52.1, tier: 'A' },
    counters: ['kaisa', 'kalista', 'jinx'],
    synergies: ['braum', 'renata', 'karma', 'varus', 'taliyah'],
    tags: ['Global Pick', 'Vision Hawkshot', 'Lane Prio']
  },
  {
    id: 'zeri',
    name: 'Zeri',
    roles: ['ADC'],
    damageType: 'AD',
    stats: { engage: 44, poke: 54, splitPush: 60, teamfight: 94, scaling: 94, earlyPower: 54 },
    proMeta: { pickRate: 26, banRate: 20, winRate: 51.4, tier: 'A' },
    counters: ['ezreal', 'sivir', 'jhin'],
    synergies: ['lulu', 'rakan', 'rell', 'ornn', 'sejuani'],
    tags: ['Hypercarry', 'Wall Mobility', 'Teamfight']
  },
  {
    id: 'missfortune',
    name: 'Miss Fortune',
    roles: ['ADC'],
    damageType: 'AD',
    stats: { engage: 48, poke: 72, splitPush: 40, teamfight: 92, scaling: 76, earlyPower: 82 },
    proMeta: { pickRate: 23, banRate: 12, winRate: 51.1, tier: 'B' },
    counters: ['jhin', 'ashe', 'varus'],
    synergies: ['rell', 'rumble', 'aurora', 'leona', 'skarner', 'amumu'],
    tags: ['Wombo Ult', 'Lane Pressure', 'Objective Fight']
  },

  // ==================== SUPPORT (10) ====================
  {
    id: 'rell',
    name: 'Rell',
    roles: ['SUPPORT'],
    damageType: 'TANK',
    stats: { engage: 96, poke: 15, splitPush: 15, teamfight: 95, scaling: 76, earlyPower: 74 },
    proMeta: { pickRate: 47, banRate: 36, winRate: 53.1, tier: 'S' },
    counters: ['nautilus', 'leona', 'tahmkench', 'jinx'],
    synergies: ['rumble', 'missfortune', 'kaisa', 'yone', 'kalista', 'hwei', 'azir'],
    tags: ['AoE Engage', 'Shield Break', 'Wombo']
  },
  {
    id: 'rakan',
    name: 'Rakan',
    roles: ['SUPPORT'],
    damageType: 'TANK',
    stats: { engage: 92, poke: 28, splitPush: 20, teamfight: 92, scaling: 80, earlyPower: 68 },
    proMeta: { pickRate: 44, banRate: 31, winRate: 52.8, tier: 'S' },
    counters: ['jhin', 'varus', 'hwei', 'jinx'],
    synergies: ['xayah', 'kaisa', 'orianna', 'rumble', 'yone', 'aurora', 'ambessa'],
    tags: ['Fast Engage', 'Mobility', 'Peel']
  },
  {
    id: 'nautilus',
    name: 'Nautilus',
    roles: ['SUPPORT'],
    damageType: 'TANK',
    stats: { engage: 94, poke: 22, splitPush: 15, teamfight: 84, scaling: 64, earlyPower: 86 },
    proMeta: { pickRate: 41, banRate: 25, winRate: 51.5, tier: 'A' },
    counters: ['kaisa', 'zeri', 'ahri', 'kalista'],
    synergies: ['kaisa', 'kalista', 'jhin', 'viego', 'taliyah', 'sylas'],
    tags: ['Point-Click CC', 'Early Roam', 'Pick']
  },
  {
    id: 'renata',
    name: 'Renata Glasc',
    roles: ['SUPPORT'],
    damageType: 'AP',
    stats: { engage: 60, poke: 58, splitPush: 15, teamfight: 92, scaling: 84, earlyPower: 76 },
    proMeta: { pickRate: 35, banRate: 38, winRate: 53.0, tier: 'S' },
    counters: ['rell', 'nautilus', 'leona', 'alistar', 'vi', 'wukong'],
    synergies: ['kalista', 'varus', 'ashe', 'jinx', 'azir'],
    tags: ['Anti-Engage', 'Revive W', 'Teamfight Turn']
  },
  {
    id: 'braum',
    name: 'Braum',
    roles: ['SUPPORT'],
    damageType: 'TANK',
    stats: { engage: 64, poke: 26, splitPush: 15, teamfight: 88, scaling: 78, earlyPower: 74 },
    proMeta: { pickRate: 34, banRate: 22, winRate: 52.4, tier: 'A' },
    counters: ['nautilus', 'leona', 'ornn', 'missfortune', 'ezreal'],
    synergies: ['ashe', 'jinx', 'ezreal', 'corki', 'azir', 'jax'],
    tags: ['Disengage', 'Projectile Wall', 'Counter-Engage']
  },
  {
    id: 'alistar',
    name: 'Alistar',
    roles: ['SUPPORT'],
    damageType: 'TANK',
    stats: { engage: 90, poke: 12, splitPush: 15, teamfight: 90, scaling: 76, earlyPower: 74 },
    proMeta: { pickRate: 33, banRate: 24, winRate: 52.0, tier: 'A' },
    counters: ['rell', 'rakan', 'nautilus', 'leona'],
    synergies: ['kaisa', 'kalista', 'orianna', 'yone', 'jinx'],
    tags: ['Tower Dive', 'Knockback Peel', 'Frontline']
  },
  {
    id: 'poppy',
    name: 'Poppy',
    roles: ['SUPPORT', 'JUNGLE', 'TOP'],
    damageType: 'TANK',
    stats: { engage: 76, poke: 22, splitPush: 40, teamfight: 86, scaling: 74, earlyPower: 82 },
    proMeta: { pickRate: 32, banRate: 35, winRate: 53.2, tier: 'S' },
    counters: ['rakan', 'rell', 'vi', 'kaisa', 'kalista', 'ambessa', 'leesin', 'wukong'],
    synergies: ['taliyah', 'kalista', 'varus', 'jhin', 'corki'],
    tags: ['Anti-Dash', '3-Way Flex', 'Disengage Ult']
  },
  {
    id: 'leona',
    name: 'Leona',
    roles: ['SUPPORT'],
    damageType: 'TANK',
    stats: { engage: 95, poke: 18, splitPush: 15, teamfight: 86, scaling: 68, earlyPower: 84 },
    proMeta: { pickRate: 30, banRate: 19, winRate: 51.3, tier: 'A' },
    counters: ['karma', 'lulu', 'jinx', 'varus'],
    synergies: ['missfortune', 'ezreal', 'kaisa', 'viego', 'rumble'],
    tags: ['Hard Engage', 'Lockdown', 'Tower Dive']
  },
  {
    id: 'karma',
    name: 'Karma',
    roles: ['SUPPORT', 'MID'],
    damageType: 'AP',
    stats: { engage: 42, poke: 90, splitPush: 25, teamfight: 80, scaling: 70, earlyPower: 92 },
    proMeta: { pickRate: 28, banRate: 21, winRate: 51.6, tier: 'A' },
    counters: ['braum', 'tahmkench', 'alistar'],
    synergies: ['ezreal', 'varus', 'ashe', 'jhin', 'jayce', 'nidalee'],
    tags: ['Bot Lane Prio', 'Poke', 'MS Enchanter']
  },
  {
    id: 'lulu',
    name: 'Lulu',
    roles: ['SUPPORT'],
    damageType: 'AP',
    stats: { engage: 34, poke: 62, splitPush: 15, teamfight: 86, scaling: 88, earlyPower: 74 },
    proMeta: { pickRate: 24, banRate: 17, winRate: 51.8, tier: 'B' },
    counters: ['vi', 'ambessa', 'camille', 'wukong'],
    synergies: ['jinx', 'zeri', 'kaisa', 'jax', 'xayah'],
    tags: ['Hypercarry Peel', 'Polymorph', 'Enchanter']
  }
];

export const TEAMS = [
  {
    id: 'c9',
    name: 'Cloud9',
    tag: 'C9',
    region: 'LTA North',
    color: '#00AEEF',
    winRate: 68.4,
    fearlessWinRate: 71.2,
    playstyle: 'Early-to-Mid Tempo Skirmish & Jungle-Mid Snowball',
    macro: {
      firstBloodRate: 64,
      firstTowerRate: 67,
      firstDragonRate: 58,
      heraldControl: 72,
      baronControl: 66,
      avgGameDurationMin: 30.8,
      goldDiffAt15: 1180,
      visionScorePerMin: 3.18
    },
    junglePathing: {
      botSideBias: 46,
      topSideBias: 54,
      earlyInvadeRate: 38,
      avgFirstGankSec: 214,
      preferredPathLabel: '3-Camp Red -> Top/Grubs Contest (High Tempo)'
    },
    players: [
      {
        name: 'Thanatos',
        role: 'TOP',
        poolDepthScore: 88,
        fearlessDropoff: 4,
        championPool: [
          { champId: 'ksante', games: 14, winRate: 71, kda: 4.4, mastery: 94 },
          { champId: 'ambessa', games: 11, winRate: 73, kda: 4.8, mastery: 93 },
          { champId: 'jax', games: 9, winRate: 67, kda: 3.9, mastery: 90 },
          { champId: 'rumble', games: 8, winRate: 75, kda: 4.6, mastery: 89 },
          { champId: 'gnar', games: 7, winRate: 71, kda: 4.1, mastery: 85 }
        ]
      },
      {
        name: 'Blaber',
        role: 'JUNGLE',
        poolDepthScore: 91,
        fearlessDropoff: 3,
        championPool: [
          { champId: 'vi', games: 15, winRate: 73, kda: 4.7, mastery: 95 },
          { champId: 'xinzhao', games: 12, winRate: 67, kda: 4.2, mastery: 92 },
          { champId: 'sejuani', games: 11, winRate: 73, kda: 5.1, mastery: 90 },
          { champId: 'wukong', games: 9, winRate: 78, kda: 4.9, mastery: 91 },
          { champId: 'nidalee', games: 7, winRate: 71, kda: 5.3, mastery: 88 }
        ]
      },
      {
        name: 'Loki',
        role: 'MID',
        poolDepthScore: 87,
        fearlessDropoff: 5,
        championPool: [
          { champId: 'azir', games: 13, winRate: 69, kda: 4.9, mastery: 93 },
          { champId: 'ahri', games: 12, winRate: 75, kda: 5.8, mastery: 92 },
          { champId: 'orianna', games: 10, winRate: 70, kda: 5.2, mastery: 90 },
          { champId: 'yone', games: 8, winRate: 63, kda: 4.1, mastery: 88 },
          { champId: 'aurora', games: 7, winRate: 71, kda: 5.4, mastery: 89 }
        ]
      },
      {
        name: 'Zven',
        role: 'ADC',
        poolDepthScore: 92,
        fearlessDropoff: 2,
        championPool: [
          { champId: 'kaisa', games: 14, winRate: 71, kda: 5.9, mastery: 93 },
          { champId: 'varus', games: 12, winRate: 75, kda: 5.4, mastery: 92 },
          { champId: 'ezreal', games: 11, winRate: 64, kda: 5.6, mastery: 91 },
          { champId: 'jinx', games: 9, winRate: 78, kda: 6.4, mastery: 90 },
          { champId: 'xayah', games: 8, winRate: 63, kda: 5.1, mastery: 88 }
        ]
      },
      {
        name: 'Vulcan',
        role: 'SUPPORT',
        poolDepthScore: 89,
        fearlessDropoff: 4,
        championPool: [
          { champId: 'rell', games: 14, winRate: 71, kda: 4.2, mastery: 94 },
          { champId: 'rakan', games: 13, winRate: 77, kda: 5.0, mastery: 95 },
          { champId: 'nautilus', games: 11, winRate: 64, kda: 3.8, mastery: 91 },
          { champId: 'alistar', games: 9, winRate: 67, kda: 4.1, mastery: 90 },
          { champId: 'poppy', games: 7, winRate: 71, kda: 4.5, mastery: 88 }
        ]
      }
    ]
  },
  {
    id: 'fly',
    name: 'FlyQuest',
    tag: 'FLY',
    region: 'LTA North',
    color: '#22C55E',
    winRate: 66.7,
    fearlessWinRate: 64.5,
    playstyle: 'Objective-First Macro & Creative Pocket Picks',
    macro: {
      firstBloodRate: 54,
      firstTowerRate: 61,
      firstDragonRate: 69,
      heraldControl: 63,
      baronControl: 71,
      avgGameDurationMin: 33.4,
      goldDiffAt15: 640,
      visionScorePerMin: 3.42
    },
    junglePathing: {
      botSideBias: 64,
      topSideBias: 36,
      earlyInvadeRate: 24,
      avgFirstGankSec: 238,
      preferredPathLabel: 'Full Clear -> Bot Crab & Dragon Stacking'
    },
    players: [
      {
        name: 'Bwipo',
        role: 'TOP',
        poolDepthScore: 93,
        fearlessDropoff: 2,
        championPool: [
          { champId: 'renekton', games: 13, winRate: 69, kda: 3.8, mastery: 92 },
          { champId: 'rumble', games: 10, winRate: 70, kda: 4.1, mastery: 90 },
          { champId: 'ornn', games: 9, winRate: 67, kda: 4.6, mastery: 89 },
          { champId: 'aatrox', games: 8, winRate: 63, kda: 3.7, mastery: 87 },
          { champId: 'gnar', games: 7, winRate: 57, kda: 3.5, mastery: 84 }
        ]
      },
      {
        name: 'Inspired',
        role: 'JUNGLE',
        poolDepthScore: 90,
        fearlessDropoff: 4,
        championPool: [
          { champId: 'skarner', games: 14, winRate: 79, kda: 5.6, mastery: 96 },
          { champId: 'maokai', games: 12, winRate: 75, kda: 5.8, mastery: 94 },
          { champId: 'viego', games: 10, winRate: 70, kda: 5.2, mastery: 92 },
          { champId: 'zyra', games: 8, winRate: 75, kda: 5.5, mastery: 91 },
          { champId: 'sejuani', games: 7, winRate: 57, kda: 4.4, mastery: 86 }
        ]
      },
      {
        name: 'Quad',
        role: 'MID',
        poolDepthScore: 84,
        fearlessDropoff: 7,
        championPool: [
          { champId: 'orianna', games: 14, winRate: 71, kda: 5.5, mastery: 94 },
          { champId: 'hwei', games: 11, winRate: 73, kda: 5.9, mastery: 93 },
          { champId: 'azir', games: 10, winRate: 70, kda: 4.8, mastery: 91 },
          { champId: 'taliyah', games: 8, winRate: 63, kda: 4.5, mastery: 88 },
          { champId: 'corki', games: 6, winRate: 50, kda: 4.0, mastery: 83 }
        ]
      },
      {
        name: 'Massu',
        role: 'ADC',
        poolDepthScore: 86,
        fearlessDropoff: 6,
        championPool: [
          { champId: 'kaisa', games: 15, winRate: 73, kda: 6.1, mastery: 95 },
          { champId: 'varus', games: 11, winRate: 73, kda: 5.3, mastery: 92 },
          { champId: 'jhin', games: 10, winRate: 70, kda: 6.0, mastery: 91 },
          { champId: 'kalista', games: 8, winRate: 63, kda: 4.7, mastery: 88 },
          { champId: 'ashe', games: 7, winRate: 57, kda: 4.9, mastery: 85 }
        ]
      },
      {
        name: 'Busio',
        role: 'SUPPORT',
        poolDepthScore: 85,
        fearlessDropoff: 6,
        championPool: [
          { champId: 'renata', games: 13, winRate: 77, kda: 5.2, mastery: 94 },
          { champId: 'rell', games: 12, winRate: 67, kda: 4.0, mastery: 92 },
          { champId: 'braum', games: 10, winRate: 70, kda: 4.8, mastery: 90 },
          { champId: 'rakan', games: 9, winRate: 67, kda: 4.6, mastery: 89 },
          { champId: 'karma', games: 6, winRate: 50, kda: 4.2, mastery: 84 }
        ]
      }
    ]
  },
  {
    id: 'tl',
    name: 'Team Liquid',
    tag: 'TL',
    region: 'LTA North',
    color: '#3B82F6',
    winRate: 63.2,
    fearlessWinRate: 59.8,
    playstyle: 'Structured Lane-Swap & Mid-Game Vision Chokehold',
    macro: {
      firstBloodRate: 51,
      firstTowerRate: 68,
      firstDragonRate: 62,
      heraldControl: 69,
      baronControl: 64,
      avgGameDurationMin: 32.6,
      goldDiffAt15: 920,
      visionScorePerMin: 3.36
    },
    junglePathing: {
      botSideBias: 58,
      topSideBias: 42,
      earlyInvadeRate: 19,
      avgFirstGankSec: 245,
      preferredPathLabel: 'Structured Bot-Side Hover & Voidgrub Swap'
    },
    players: [
      {
        name: 'Impact',
        role: 'TOP',
        poolDepthScore: 85,
        fearlessDropoff: 5,
        championPool: [
          { champId: 'ksante', games: 16, winRate: 75, kda: 4.8, mastery: 95 },
          { champId: 'ornn', games: 12, winRate: 75, kda: 5.1, mastery: 94 },
          { champId: 'renekton', games: 10, winRate: 60, kda: 3.7, mastery: 89 },
          { champId: 'gnar', games: 9, winRate: 67, kda: 4.2, mastery: 88 },
          { champId: 'rumble', games: 6, winRate: 50, kda: 3.4, mastery: 82 }
        ]
      },
      {
        name: 'UmTi',
        role: 'JUNGLE',
        poolDepthScore: 80,
        fearlessDropoff: 9,
        championPool: [
          { champId: 'sejuani', games: 15, winRate: 73, kda: 4.9, mastery: 94 },
          { champId: 'maokai', games: 13, winRate: 69, kda: 5.0, mastery: 93 },
          { champId: 'vi', games: 10, winRate: 60, kda: 3.9, mastery: 88 },
          { champId: 'skarner', games: 8, winRate: 63, kda: 4.3, mastery: 87 },
          { champId: 'xinzhao', games: 6, winRate: 50, kda: 3.6, mastery: 82 }
        ]
      },
      {
        name: 'APA',
        role: 'MID',
        poolDepthScore: 76,
        fearlessDropoff: 12,
        championPool: [
          { champId: 'taliyah', games: 14, winRate: 71, kda: 4.7, mastery: 94 },
          { champId: 'corki', games: 12, winRate: 67, kda: 4.5, mastery: 92 },
          { champId: 'hwei', games: 9, winRate: 67, kda: 4.8, mastery: 89 },
          { champId: 'azir', games: 7, winRate: 57, kda: 4.1, mastery: 84 },
          { champId: 'ahri', games: 5, winRate: 40, kda: 3.6, mastery: 79 }
        ]
      },
      {
        name: 'Yeon',
        role: 'ADC',
        poolDepthScore: 89,
        fearlessDropoff: 4,
        championPool: [
          { champId: 'kalista', games: 14, winRate: 79, kda: 5.7, mastery: 95 },
          { champId: 'varus', games: 13, winRate: 69, kda: 5.2, mastery: 93 },
          { champId: 'ashe', games: 11, winRate: 73, kda: 5.6, mastery: 92 },
          { champId: 'kaisa', games: 9, winRate: 67, kda: 5.4, mastery: 89 },
          { champId: 'jinx', games: 8, winRate: 63, kda: 5.1, mastery: 87 }
        ]
      },
      {
        name: 'CoreJJ',
        role: 'SUPPORT',
        poolDepthScore: 90,
        fearlessDropoff: 3,
        championPool: [
          { champId: 'rell', games: 14, winRate: 71, kda: 4.4, mastery: 94 },
          { champId: 'leona', games: 12, winRate: 75, kda: 4.5, mastery: 93 },
          { champId: 'rakan', games: 11, winRate: 64, kda: 4.9, mastery: 92 },
          { champId: 'braum', games: 9, winRate: 67, kda: 4.7, mastery: 90 },
          { champId: 'renata', games: 8, winRate: 63, kda: 4.6, mastery: 89 }
        ]
      }
    ]
  },
  {
    id: 't1',
    name: 'T1',
    tag: 'T1',
    region: 'LCK',
    color: '#E11D48',
    winRate: 74.1,
    fearlessWinRate: 76.5,
    playstyle: 'Relentless Bot Prio, Baron Tempo & Clutch Teamfighting',
    macro: {
      firstBloodRate: 61,
      firstTowerRate: 73,
      firstDragonRate: 66,
      heraldControl: 74,
      baronControl: 78,
      avgGameDurationMin: 29.9,
      goldDiffAt15: 1540,
      visionScorePerMin: 3.55
    },
    junglePathing: {
      botSideBias: 61,
      topSideBias: 39,
      earlyInvadeRate: 33,
      avgFirstGankSec: 208,
      preferredPathLabel: 'Dynamic Bot Dive -> Early Baron Setup'
    },
    players: [
      {
        name: 'Doran',
        role: 'TOP',
        poolDepthScore: 89,
        fearlessDropoff: 4,
        championPool: [
          { champId: 'gnar', games: 14, winRate: 79, kda: 4.7, mastery: 94 },
          { champId: 'ksante', games: 13, winRate: 77, kda: 4.6, mastery: 93 },
          { champId: 'rumble', games: 11, winRate: 73, kda: 4.5, mastery: 92 },
          { champId: 'jax', games: 9, winRate: 67, kda: 4.0, mastery: 90 },
          { champId: 'ambessa', games: 8, winRate: 75, kda: 4.8, mastery: 91 }
        ]
      },
      {
        name: 'Oner',
        role: 'JUNGLE',
        poolDepthScore: 92,
        fearlessDropoff: 3,
        championPool: [
          { champId: 'vi', games: 15, winRate: 80, kda: 5.4, mastery: 96 },
          { champId: 'leesin', games: 13, winRate: 77, kda: 5.6, mastery: 95 },
          { champId: 'xinzhao', games: 12, winRate: 75, kda: 4.9, mastery: 93 },
          { champId: 'sejuani', games: 10, winRate: 70, kda: 5.1, mastery: 91 },
          { champId: 'wukong', games: 9, winRate: 78, kda: 5.2, mastery: 92 }
        ]
      },
      {
        name: 'Faker',
        role: 'MID',
        poolDepthScore: 96,
        fearlessDropoff: 1,
        championPool: [
          { champId: 'azir', games: 16, winRate: 81, kda: 5.8, mastery: 98 },
          { champId: 'orianna', games: 14, winRate: 79, kda: 6.0, mastery: 96 },
          { champId: 'ahri', games: 13, winRate: 77, kda: 6.2, mastery: 95 },
          { champId: 'sylas', games: 11, winRate: 73, kda: 5.1, mastery: 94 },
          { champId: 'galio', games: 10, winRate: 80, kda: 5.9, mastery: 95 }
        ]
      },
      {
        name: 'Gumayusi',
        role: 'ADC',
        poolDepthScore: 91,
        fearlessDropoff: 3,
        championPool: [
          { champId: 'varus', games: 15, winRate: 80, kda: 6.3, mastery: 96 },
          { champId: 'kalista', games: 13, winRate: 77, kda: 5.8, mastery: 95 },
          { champId: 'jhin', games: 12, winRate: 75, kda: 6.9, mastery: 94 },
          { champId: 'xayah', games: 11, winRate: 73, kda: 6.1, mastery: 93 },
          { champId: 'ashe', games: 10, winRate: 80, kda: 6.4, mastery: 94 }
        ]
      },
      {
        name: 'Keria',
        role: 'SUPPORT',
        poolDepthScore: 97,
        fearlessDropoff: 1,
        championPool: [
          { champId: 'renata', games: 14, winRate: 86, kda: 6.1, mastery: 97 },
          { champId: 'poppy', games: 13, winRate: 77, kda: 5.4, mastery: 96 },
          { champId: 'rakan', games: 12, winRate: 75, kda: 5.7, mastery: 95 },
          { champId: 'karma', games: 10, winRate: 80, kda: 6.2, mastery: 94 },
          { champId: 'nautilus', games: 10, winRate: 70, kda: 4.5, mastery: 92 }
        ]
      }
    ]
  }
];

/**
 * Preset Bo5 Fearless Draft scenarios for instant demoing of mid/late-series lockouts.
 */
export const SERIES_PRESETS = [
  {
    id: 'fresh-c9-fly',
    name: 'Fresh Bo5: Cloud9 vs FlyQuest (Game 1)',
    description: 'Clean Game 1 Fearless Draft slate — full 50-champion pro meta pool unlocked.',
    blueTeamId: 'c9',
    redTeamId: 'fly',
    completedGames: []
  },
  {
    id: 'g4-c9-fly-finals',
    name: 'LTA Finals Game 4: Cloud9 vs FlyQuest (2-1, 30 Locked)',
    description: 'High-stakes Game 4 with 30 S/A-tier champions already locked out across Games 1–3. Tests deep Fearless pool pressure.',
    blueTeamId: 'c9',
    redTeamId: 'fly',
    completedGames: [
      {
        gameNumber: 1,
        winner: 'blue',
        blueBans: ['skarner', 'aurora', 'renata', 'hwei', 'zyra'],
        redBans: ['rumble', 'vi', 'rakan', 'ambessa', 'yone'],
        bluePicks: ['ksante', 'sejuani', 'azir', 'kaisa', 'rell'],
        redPicks: ['renekton', 'maokai', 'orianna', 'varus', 'braum']
      },
      {
        gameNumber: 2,
        winner: 'red',
        blueBans: ['aurora', 'rumble', 'kalista', 'poppy', 'galio'],
        redBans: ['vi', 'yone', 'rakan', 'ambessa', 'jinx'],
        bluePicks: ['gnar', 'xinzhao', 'ahri', 'ezreal', 'nautilus'],
        redPicks: ['ornn', 'skarner', 'hwei', 'jhin', 'renata']
      },
      {
        gameNumber: 3,
        winner: 'blue',
        blueBans: ['kalista', 'viego', 'poppy', 'taliyah', 'alistar'],
        redBans: ['rumble', 'aurora', 'rakan', 'jinx', 'jax'],
        bluePicks: ['ambessa', 'vi', 'yone', 'ashe', 'leona'],
        redPicks: ['aatrox', 'wukong', 'corki', 'xayah', 'karma']
      }
    ]
  },
  {
    id: 'g3-c9-t1-msi',
    name: 'MSI Quarterfinal Game 3: Cloud9 vs T1 (1-1, 20 Locked)',
    description: 'Tied 1-1 international Bo5 entering Game 3 with 20 priority champions locked out.',
    blueTeamId: 'c9',
    redTeamId: 't1',
    completedGames: [
      {
        gameNumber: 1,
        winner: 'red',
        blueBans: ['azir', 'renata', 'kalista', 'poppy', 'galio'],
        redBans: ['rumble', 'aurora', 'skarner', 'yone', 'ambessa'],
        bluePicks: ['ksante', 'vi', 'orianna', 'kaisa', 'rakan'],
        redPicks: ['gnar', 'leesin', 'ahri', 'varus', 'nautilus']
      },
      {
        gameNumber: 2,
        winner: 'blue',
        blueBans: ['poppy', 'kalista', 'renata', 'sylas', 'ashe'],
        redBans: ['aurora', 'skarner', 'yone', 'xinzhao', 'jinx'],
        bluePicks: ['rumble', 'wukong', 'taliyah', 'ezreal', 'rell'],
        redPicks: ['ambessa', 'sejuani', 'galio', 'jhin', 'karma']
      }
    ]
  },
  {
    id: 'g4-c9-tl-squeeze',
    name: 'Fearless Mid-Pool Squeeze: Cloud9 vs Team Liquid (Game 4)',
    description: 'Highlights Fearless Draft pool exhaustion on opponent mid/jungle comfort picks.',
    blueTeamId: 'c9',
    redTeamId: 'tl',
    completedGames: [
      {
        gameNumber: 1,
        winner: 'blue',
        blueBans: ['kalista', 'sejuani', 'rell', 'ornn', 'ashe'],
        redBans: ['rumble', 'aurora', 'vi', 'rakan', 'yone'],
        bluePicks: ['ambessa', 'xinzhao', 'azir', 'kaisa', 'nautilus'],
        redPicks: ['ksante', 'maokai', 'taliyah', 'varus', 'leona']
      },
      {
        gameNumber: 2,
        winner: 'red',
        blueBans: ['kalista', 'skarner', 'rell', 'braum', 'hwei'],
        redBans: ['rumble', 'aurora', 'yone', 'wukong', 'jinx'],
        bluePicks: ['jax', 'vi', 'orianna', 'ezreal', 'rakan'],
        redPicks: ['ornn', 'sejuani', 'corki', 'ashe', 'renata']
      },
      {
        gameNumber: 3,
        winner: 'blue',
        blueBans: ['kalista', 'skarner', 'hwei', 'poppy', 'galio'],
        redBans: ['rumble', 'aurora', 'yone', 'ahri', 'alistar'],
        bluePicks: ['gnar', 'wukong', 'sylas', 'jinx', 'lulu'],
        redPicks: ['renekton', 'viego', 'hwei', 'jhin', 'braum']
      }
    ]
  }
];
