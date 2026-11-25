import type {
  LeaderboardEntry,
  MatchPlayer,
  MatchSummary,
  Paged,
  Region,
  SummonerProfile,
  Tier,
} from '../types';

/**
 * 数据源抽象接口（SD-05 A1~A4 / SD-04 D7）。
 * 本期为 MockDataSource 实现；后续接真实 Riot API 时新增实现并在此切换。
 */
export interface DataSource {
  /** A1：查询召唤师，null = 查无此人。真实模式下 name 需为完整 Riot ID（名字#Tag） */
  searchSummoner(region: Region, name: string): Promise<SummonerProfile | null>;
  /** A2：分页获取召唤师最近对局；puuidHint 供穿透场景直连（免二次名称解析） */
  getRecentMatches(
    region: Region,
    name: string,
    page: number,
    pageSize: number,
    puuidHint?: string,
  ): Promise<Paged<MatchSummary>>;
  /** A3：按对局 ID 获取双方玩家（blue 5 人 / red 5 人） */
  getMatchDetail(matchId: string): Promise<{ blue: MatchPlayer[]; red: MatchPlayer[] } | null>;
  /** A4：大区 × 段位排行榜（LP 降序）；真实模式下 apex 段位（大师/宗师/王者）不开放 */
  getLeaderboard(region: Region, tier: Tier): Promise<LeaderboardEntry[]>;
}
