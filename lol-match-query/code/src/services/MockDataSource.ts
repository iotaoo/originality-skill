import { CHAMPIONS, MODES, NAME_PREFIX, NAME_SUFFIX, REGIONS, TIERS, TIER_LP_BAND } from '../constants';
import type {
  LeaderboardEntry,
  MatchPlayer,
  MatchSummary,
  Paged,
  Region,
  SummonerProfile,
  Tier,
} from '../types';
import type { DataSource } from './DataSource';
import { RiotDataSource } from './RiotDataSource';

/** 每名召唤师固定 40 局历史（供分页） */
const TOTAL_MATCHES = 40;
/** 榜单每大区 × 段位固定条数 */
const BOARD_SIZE = 20;

/** 命中此规则视为"查无此人"，用于演示空态 */
const NO_SUCH_PATTERN = /^(test|不存在|null|none|none123|123|abc)$/i;

// ---------- 确定性伪随机（mulberry32） ----------

function hashStr(s: string): number {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) {
    h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  }
  return h >>> 0;
}

function mulberry32(seed: number): () => number {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pick = <T,>(rng: () => number, arr: T[]): T => arr[Math.floor(rng() * arr.length)];
const int = (rng: () => number, min: number, max: number) =>
  min + Math.floor(rng() * (max - min + 1));

/** 模拟网络延迟 */
const sleep = () => new Promise<void>((r) => setTimeout(r, 150 + Math.random() * 200));

// ---------- 生成器 ----------

function genName(rng: () => number): string {
  return `${pick(rng, NAME_PREFIX)}${pick(rng, NAME_SUFFIX)}${int(rng, 100, 999)}`;
}

function genPlayer(
  rng: () => number,
  region: Region,
  name: string,
  champion: string,
  win: boolean,
): MatchPlayer {
  const fights = int(rng, 8, 32);
  const kills = Math.min(fights, int(rng, 0, 14));
  const deaths = int(rng, 0, 11);
  const assists = Math.max(0, Math.min(fights - kills, int(rng, 0, 18)));
  return {
    name,
    region,
    champion,
    kills,
    deaths,
    assists,
    damageDealt: int(rng, 8000, 40000),
    damageTaken: int(rng, 6000, 34000),
    goldEarned: int(rng, 9000, 22000),
    visionScore: int(rng, 10, 78),
    win,
  };
}

function genSubjectMatch(
  region: Region,
  name: string,
  idx: number,
  winRate: number,
  championPool: string[],
): MatchSummary {
  const seed = hashStr(`${region}|${name}|m${idx}`);
  const rng = mulberry32(seed);
  const modeRng = rng();
  const mode =
    modeRng < 0.45 ? MODES[0] : modeRng < 0.8 ? MODES[1] : MODES[2];
  const durationMin = mode === '极地大乱斗' ? int(rng, 12, 24) : int(rng, 18, 42);
  const win = rng() * 100 < winRate;
  const champion = pick(rng, championPool);
  const kills = int(rng, 0, 14);
  const deaths = int(rng, 0, 11);
  const assists = int(rng, 0, 18);
  const teamRate = int(rng, 40, 95);
  const playedAtMinAgoBase = int(rng, 30, 360) * (idx + 1);

  const players: MatchPlayer[] = [];
  // 主体玩家（蓝方 1 楼）——KDA 与对局摘要保持一致
  const subject = genPlayer(rng, region, name, champion, win);
  subject.kills = kills;
  subject.deaths = deaths;
  subject.assists = assists;
  players.push(subject);
  // 蓝方队友 4 人
  for (let j = 1; j < 5; j++) {
    const prng = mulberry32(hashStr(`${region}|${name}|m${idx}t${j}`));
    players.push(genPlayer(prng, region, genName(prng), pick(prng, CHAMPIONS), win));
  }
  // 红方 5 人
  for (let j = 0; j < 5; j++) {
    const prng = mulberry32(hashStr(`${region}|${name}|m${idx}e${j}`));
    players.push(genPlayer(prng, region, genName(prng), pick(prng, CHAMPIONS), !win));
  }

  return {
    matchId: `${region}|${name}|${idx}`,
    mode,
    playedAtMinAgo: playedAtMinAgoBase,
    durationMin,
    win,
    champion,
    kills,
    deaths,
    assists,
    teamRate,
    players,
  };
}

function genMatches(region: Region, name: string, winRate: number, championPool: string[]): MatchSummary[] {
  const list: MatchSummary[] = [];
  for (let i = 0; i < TOTAL_MATCHES; i++) {
    const m = genSubjectMatch(region, name, i, winRate, championPool);
    // 修正历史对局的相对时间：越旧越大
    m.playedAtMinAgo = 20 + i * 240 + (hashStr(m.matchId) % 200);
    list.push(m);
  }
  return list;
}

function genProfile(region: Region, name: string): SummonerProfile {
  const rng = mulberry32(hashStr(`${region}|${name}|profile`));
  const tierIdx = Math.min(TIERS.length - 1, Math.floor(Math.pow(rng(), 1.5) * TIERS.length));
  const tier = TIERS[tierIdx];
  const [lo, hi] = TIER_LP_BAND[tier];
  const championPool = [...CHAMPIONS].sort(() => rng() - 0.5).slice(0, 8);
  return {
    name,
    region,
    level: int(rng, 30, 320),
    tier,
    lp: int(rng, lo, hi - 1),
    winRate: int(rng, 41, 64),
    topChampions: championPool.slice(0, 3),
  };
}

// ---------- 缓存与实现 ----------

const profileCache = new Map<string, SummonerProfile>();
const matchCache = new Map<string, MatchSummary[]>();
const boardCache = new Map<string, LeaderboardEntry[]>();

export class MockDataSource implements DataSource {
  async searchSummoner(region: Region, name: string): Promise<SummonerProfile | null> {
    const key = `${region}|${name}`;
    if (profileCache.has(key)) {
      await sleep();
      return profileCache.get(key)!;
    }
    await sleep();
    const trimmed = name.trim();
    if (!trimmed || NO_SUCH_PATTERN.test(trimmed)) return null;
    const profile = genProfile(region, trimmed);
    profileCache.set(key, profile);
    return profile;
  }

  async getRecentMatches(
    region: Region,
    name: string,
    page: number,
    pageSize: number,
  ): Promise<Paged<MatchSummary>> {
    const profile = await this.searchSummoner(region, name);
    if (!profile) {
      return { items: [], page, pageSize, total: 0 };
    }
    const key = `${region}|${name}`;
    if (!matchCache.has(key)) {
      matchCache.set(key, genMatches(region, name, profile.winRate, profile.topChampions));
    }
    await sleep();
    const all = matchCache.get(key)!;
    const start = (page - 1) * pageSize;
    const items = all.slice(start, start + pageSize);
    return { items, page, pageSize, total: all.length };
  }

  async getMatchDetail(matchId: string): Promise<{ blue: MatchPlayer[]; red: MatchPlayer[] } | null> {
    const [region, name, idxStr] = matchId.split('|');
    const key = `${region}|${name}`;
    if (profileCache.has(key) && !matchCache.has(key)) {
      const p = profileCache.get(key)!;
      matchCache.set(key, genMatches(region as Region, name, p.winRate, p.topChampions));
    }
    const all = matchCache.get(key);
    const match = all?.[Number(idxStr)];
    await sleep();
    if (!match) return null;
    return { blue: match.players.slice(0, 5), red: match.players.slice(5, 10) };
  }

  async getLeaderboard(region: Region, tier: Tier): Promise<LeaderboardEntry[]> {
    const key = `${region}|${tier}`;
    if (boardCache.has(key)) {
      await sleep();
      return boardCache.get(key)!;
    }
    await sleep();
    const rng = mulberry32(hashStr(`${region}|${tier}|board`));
    const [lo, hi] = TIER_LP_BAND[tier];
    const used = new Set<string>();
    const entries: LeaderboardEntry[] = [];
    let lp = Math.min(hi - 1, Math.round(lo + (hi - lo) * 0.98));
    for (let i = 0; i < BOARD_SIZE; i++) {
      let name = genName(rng);
      while (used.has(name)) name = genName(rng);
      used.add(name);
      entries.push({
        rank: i + 1,
        name,
        region,
        tier,
        lp,
        winRate: int(rng, 45, 78),
      });
      lp -= int(rng, 5, Math.max(6, Math.round((hi - lo) / BOARD_SIZE)));
      if (lp < lo) lp = lo;
    }
    boardCache.set(key, entries);
    return entries;
  }
}

export const dataSource: DataSource = new MockDataSource();

/** 校验用：确定性自检（同名同区多次生成一致） */
export function verifyDeterminism(name: string, region: Region = REGIONS[0]): boolean {
  const a = genProfile(region, name);
  const b = genProfile(region, name);
  const ma = genMatches(region, name, a.winRate, a.topChampions);
  const mb = genMatches(region, name, b.winRate, b.topChampions);
  return JSON.stringify(a) === JSON.stringify(b) && JSON.stringify(ma) === JSON.stringify(mb);
}

// ---- 数据源选择（D8）：配置了密钥走真实 Riot API，否则降级 mock ----

const riotKey = import.meta.env.VITE_RIOT_API_KEY as string | undefined;

export const dataSourceWithFallback: DataSource = riotKey ? new RiotDataSource() : dataSource;

/** 当前是否真实数据模式 */
export const USING_REAL_API = Boolean(riotKey);
