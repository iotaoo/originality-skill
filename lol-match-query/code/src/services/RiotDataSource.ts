import { APEX_TIERS, REGION_ROUTES, TIER_EN, UNRANKED } from '../constants';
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

/**
 * 真实数据源（A5/D8）：经 Vite 代理访问 Riot 国际服 API。
 * 能力矩阵（开发者密钥实测）：
 *  ✅ account-v1 by-riot-id（名字#Tag → puuid）
 *  ✅ summoner-v4 by-puuid（等级/头像）
 *  ✅ match-v5（对局历史与详情）
 *  ✅ league-v4 entries（钢铁~钻石榜单）
 *  ❌ apex 榜单（大师/宗师/王者）与按召唤师 ID 查段位 —— 403
 */

const BOARD_SIZE = 20;
const ACCOUNT_CONCURRENCY = 5;

class RiotApiError extends Error {}

function errByStatus(status: number): Error {
  if (status === 404) return new RiotApiError('未找到该召唤师（请检查 Riot ID 拼写：名字#Tag）');
  if (status === 403)
    return new RiotApiError('请求被拒绝（403）：开发者密钥无效/已过期，或该端点对开发者密钥不开放');
  if (status === 429)
    return new RiotApiError('请求过于频繁（429）：已超出开发者密钥速率限制，请稍后再试');
  return new RiotApiError(`Riot API 请求失败（HTTP ${status}）`);
}

const FETCH_TIMEOUT_MS = 15000;

/** 网络抖动/5xx 自动重试一次；带超时，避免永久挂起 */
async function riotFetch<T>(path: string, retried = false): Promise<T> {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), FETCH_TIMEOUT_MS);
  let res: Response;
  try {
    res = await fetch(path, { signal: ctrl.signal });
  } catch (e) {
    clearTimeout(timer);
    if (!retried) return riotFetch<T>(path, true);
    throw new RiotApiError('网络连接 Riot API 失败（超时或连接中断），请稍后再试');
  }
  clearTimeout(timer);
  if (!res.ok) {
    if ((res.status >= 500 || res.status === 0) && !retried) return riotFetch<T>(path, true);
    throw errByStatus(res.status);
  }
  return (await res.json()) as T;
}

/** 并发受限映射（开发者密钥限速 20 req/s / 100 per 2min） */
async function pMap<T, R>(
  items: T[],
  fn: (item: T, index: number) => Promise<R>,
  concurrency = ACCOUNT_CONCURRENCY,
): Promise<R[]> {
  const results: R[] = new Array(items.length);
  let cursor = 0;
  const worker = async () => {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await fn(items[i], i);
    }
  };
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, worker));
  return results;
}

// ---- 英文中文名（Data Dragon，进程内缓存） ----

let championNameMap: Map<string, string> | null = null;

async function getChampionNames(): Promise<Map<string, string>> {
  if (championNameMap) return championNameMap;
  try {
    const versions = await riotFetch<string[]>('https://ddragon.leagueoflegends.com/api/versions.json');
    const data = await riotFetch<{ data: Record<string, { key: string; id: string; name: string }> }>(
      `https://ddragon.leagueoflegends.com/cdn/${versions[0]}/data/zh_CN/champion.json`,
    );
    const map = new Map<string, string>();
    for (const c of Object.values(data.data)) {
      map.set(String(c.key), c.name);
      map.set(c.id, c.name);
    }
    championNameMap = map;
  } catch {
    championNameMap = new Map();
  }
  return championNameMap;
}

// ---- Riot DTO ----

interface RiotAccount {
  puuid: string;
  gameName: string;
  tagLine: string;
}
interface RiotSummoner {
  puuid: string;
  profileIconId: number;
  summonerLevel: number;
}
interface RiotParticipant {
  puuid: string;
  teamId: number;
  participantId: number;
  championId: number;
  championName: string;
  kills: number;
  deaths: number;
  assists: number;
  totalDamageDealtToChampions: number;
  totalDamageTaken: number;
  goldEarned: number;
  visionScore: number;
  win: boolean;
  riotIdGameName?: string;
  summonerName?: string;
}
interface RiotMatch {
  metadata: { matchId: string };
  info: {
    queueId: number;
    gameDuration: number;
    gameEndTimestamp?: number;
    gameCreation?: number;
    participants: RiotParticipant[];
  };
}
interface RiotLeagueEntry {
  puuid: string;
  tier: string;
  rank: string;
  leaguePoints: number;
  wins: number;
  losses: number;
}

function modeName(queueId: number): string {
  if (queueId === 420) return '召唤师峡谷 · 排位';
  if (queueId === 440) return '召唤师峡谷 · 灵活排位';
  if (queueId === 450) return '极地大乱斗';
  if (queueId === 400 || queueId === 430) return '召唤师峡谷 · 匹配';
  return `其他模式 (${queueId})`;
}

export class RiotDataSource implements DataSource {
  private profileCache = new Map<string, SummonerProfile>();
  private boardCache = new Map<string, LeaderboardEntry[]>();
  private accountCache = new Map<string, RiotAccount>();
  private matchCache = new Map<string, RiotMatch>();

  async searchSummoner(region: Region, name: string): Promise<SummonerProfile | null> {
    const key = `${region}|${name}`;
    const cached = this.profileCache.get(key);
    if (cached) return cached;

    const input = name.trim();
    if (!input) return null;
    const sep = input.lastIndexOf('#');
    if (sep <= 0 || sep === input.length - 1) {
      throw new RiotApiError('请输入完整 Riot ID（格式：名字#Tag，如 Hide on bush#KR1）');
    }
    const gameName = input.slice(0, sep).trim();
    const tagLine = input.slice(sep + 1).trim();
    const { regional, platform } = REGION_ROUTES[region];

    const account = await riotFetch<RiotAccount>(
      `/riot/${regional}/riot/account/v1/accounts/by-riot-id/${encodeURIComponent(gameName)}/${encodeURIComponent(tagLine)}`,
    );
    this.accountCache.set(account.puuid, account);

    let level = 0;
    let profileIconId = 0;
    try {
      const s = await riotFetch<RiotSummoner>(
        `/riot/${platform}/lol/summoner/v4/summoners/by-puuid/${account.puuid}`,
      );
      level = s.summonerLevel;
      profileIconId = s.profileIconId;
    } catch {
      // 等级/头像为可选信息，失败不阻塞
    }

    // 段位/熟练度依赖 summonerId（API 已移除）：段位显示"未定级"，常用英雄由对局历史统计
    const fullName = `${account.gameName}#${account.tagLine}`;
    const profile: SummonerProfile = {
      name: fullName,
      region,
      level,
      profileIconId,
      puuid: account.puuid,
      tier: UNRANKED,
      lp: 0,
      winRate: 0,
      topChampions: [],
    };
    this.profileCache.set(key, profile);
    this.profileCache.set(`${region}|${fullName}`, profile);
    return profile;
  }

  async getRecentMatches(
    region: Region,
    name: string,
    page: number,
    pageSize: number,
    puuidHint?: string,
  ): Promise<Paged<MatchSummary>> {
    // 穿透场景优先用 puuid 直连（对局内玩家名不含 Tag，无需也不应做名称解析）
    const puuid = puuidHint ?? (await this.searchSummoner(region, name))?.puuid;
    if (!puuid) return { items: [], page, pageSize, total: 0 };

    const { regional } = REGION_ROUTES[region];
    const ids = await riotFetch<string[]>(
      `/riot/${regional}/lol/match/v5/matches/by-puuid/${puuid}/ids?start=${(page - 1) * pageSize}&count=${pageSize + 1}`,
    );
    const hasMore = ids.length > pageSize;
    const pageIds = ids.slice(0, pageSize);

    const [matches, champNames] = await Promise.all([
      pMap(pageIds, (id) => riotFetch<RiotMatch>(`/riot/${regional}/lol/match/v5/matches/${id}`)),
      getChampionNames(),
    ]);
    for (const m of matches) this.matchCache.set(`${regional}|${m.metadata.matchId}`, m);

    const items = matches.map((m) => this.toSummary(m, region, champNames, puuid));
    return { items, page, pageSize, total: -1, hasMore };
  }

  async getMatchDetail(matchId: string): Promise<{ blue: MatchPlayer[]; red: MatchPlayer[] } | null> {
    const parts = matchId.split('|');
    if (parts.length !== 2) return null; // mock 三段格式不由本源处理
    const [regional, riotId] = parts;
    const m = await riotFetch<RiotMatch>(`/riot/${regional}/lol/match/v5/matches/${riotId}`);
    const champNames = await getChampionNames();
    const sorted = [...m.info.participants].sort(
      (a, b) => a.teamId - b.teamId || a.participantId - b.participantId,
    );
    const toPlayer = (p: RiotParticipant): MatchPlayer => ({
      name: p.riotIdGameName || p.summonerName || '未知召唤师',
      region: '韩服',
      champion: champNames.get(String(p.championId)) || p.championName || '未知英雄',
      kills: p.kills,
      deaths: p.deaths,
      assists: p.assists,
      damageDealt: p.totalDamageDealtToChampions,
      damageTaken: p.totalDamageTaken,
      goldEarned: p.goldEarned,
      visionScore: p.visionScore,
      win: p.win,
      puuid: p.puuid,
    });
    return {
      blue: sorted.filter((p) => p.teamId === 100).map(toPlayer),
      red: sorted.filter((p) => p.teamId === 200).map(toPlayer),
    };
  }

  async getLeaderboard(region: Region, tier: Tier): Promise<LeaderboardEntry[]> {
    if (APEX_TIERS.includes(tier)) {
      throw new RiotApiError('大师/宗师/王者 apex 榜单对开发者密钥不开放（403），请查看钢铁~钻石段位');
    }
    const key = `${region}|${tier}`;
    const cached = this.boardCache.get(key);
    if (cached) return cached;

    const { platform, regional } = REGION_ROUTES[region];
    const entries = await riotFetch<RiotLeagueEntry[]>(
      `/riot/${platform}/lol/league/v4/entries/RANKED_SOLO_5x5/${TIER_EN[tier]}/I?page=1`,
    );
    const top = [...entries]
      .sort((a, b) => b.leaguePoints - a.leaguePoints)
      .slice(0, BOARD_SIZE);

    const list = await pMap(top, async (e, idx) => {
      let name = '未知召唤师';
      try {
        const acc =
          this.accountCache.get(e.puuid) ??
          (await riotFetch<RiotAccount>(
            `/riot/${regional}/riot/account/v1/accounts/by-puuid/${e.puuid}`,
          ));
        this.accountCache.set(e.puuid, acc);
        name = `${acc.gameName}#${acc.tagLine}`;
      } catch {
        // 名称获取失败时占位
      }
      const games = e.wins + e.losses;
      return {
        rank: idx + 1,
        name,
        region,
        tier,
        lp: e.leaguePoints,
        winRate: games > 0 ? Math.round((e.wins / games) * 100) : 0,
      };
    });
    this.boardCache.set(key, list);
    return list;
  }

  // ---- 内部 ----

  private toSummary(
    m: RiotMatch,
    region: Region,
    champNames: Map<string, string>,
    subjectPuuid: string,
  ): MatchSummary {
    const info = m.info;
    const parts = [...info.participants].sort(
      (a, b) => a.teamId - b.teamId || a.participantId - b.participantId,
    );
    const me = parts.find((p) => p.puuid === subjectPuuid) ?? parts[0];
    const meIdx = Math.max(0, parts.findIndex((p) => p.puuid === me.puuid));

    const players: MatchPlayer[] = parts.map((p) => ({
      name: p.riotIdGameName || p.summonerName || '未知召唤师',
      region,
      champion: champNames.get(String(p.championId)) || p.championName || '未知英雄',
      kills: p.kills,
      deaths: p.deaths,
      assists: p.assists,
      damageDealt: p.totalDamageDealtToChampions,
      damageTaken: p.totalDamageTaken,
      goldEarned: p.goldEarned,
      visionScore: p.visionScore,
      win: p.win,
      puuid: p.puuid,
    }));

    const teamKills = parts.filter((p) => p.teamId === me.teamId).reduce((s, p) => s + p.kills, 0);
    const teamRate = teamKills > 0 ? Math.min(100, Math.round(((me.kills + me.assists) / teamKills) * 100)) : 0;
    const endTs = info.gameEndTimestamp ?? info.gameCreation ?? Date.now();

    return {
      matchId: `${REGION_ROUTES[region].regional}|${m.metadata.matchId}`,
      mode: modeName(info.queueId),
      playedAtMinAgo: Math.max(1, Math.round((Date.now() - endTs) / 60000)),
      durationMin: Math.max(1, Math.round(info.gameDuration / 60)),
      win: me.win,
      champion: players[meIdx].champion,
      kills: me.kills,
      deaths: me.deaths,
      assists: me.assists,
      teamRate,
      players,
    };
  }
}
