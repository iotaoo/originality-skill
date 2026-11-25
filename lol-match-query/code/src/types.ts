export type Region = '韩服' | '日服' | '美服' | '欧洲西部';

export type Tier =
  | '未定级'
  | '钢铁'
  | '黄铜'
  | '白银'
  | '黄金'
  | '铂金'
  | '翡翠'
  | '钻石'
  | '大师'
  | '宗师'
  | '王者';

export interface SummonerProfile {
  name: string;
  region: Region;
  level: number;
  tier: Tier;
  lp: number;
  winRate: number;
  topChampions: string[];
  /** Riot 真实数据扩展（可选） */
  profileIconId?: number;
  puuid?: string;
}

export interface MatchPlayer {
  name: string;
  region: Region;
  champion: string;
  kills: number;
  deaths: number;
  assists: number;
  damageDealt: number;
  damageTaken: number;
  goldEarned: number;
  visionScore: number;
  win: boolean;
  /** Riot puuid：穿透查询直连用 */
  puuid?: string;
}

export interface MatchSummary {
  matchId: string;
  mode: string;
  /** 距今多少分钟 */
  playedAtMinAgo: number;
  durationMin: number;
  /** 主体玩家视角 */
  win: boolean;
  champion: string;
  kills: number;
  deaths: number;
  assists: number;
  /** 参团率 % */
  teamRate: number;
  players: MatchPlayer[];
}

export interface Paged<T> {
  items: T[];
  page: number;
  pageSize: number;
  /** -1 表示未知总量（真实 API 模式），配合 hasMore 判断 */
  total: number;
  hasMore?: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  name: string;
  region: Region;
  tier: Tier;
  lp: number;
  winRate: number;
}
