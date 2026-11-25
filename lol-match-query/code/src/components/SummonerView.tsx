import { useEffect, useMemo, useState } from 'react';
import { dataSourceWithFallback } from '../services/MockDataSource';
import type { MatchPlayer, MatchSummary, Paged, Region, SummonerProfile } from '../types';
import { EmptyState, Skeleton, TierBadge } from './common';
import { KDA, MatchDetail } from './MatchDetail';

const PAGE_SIZE = 10;

function fmtTime(minAgo: number): string {
  if (minAgo < 60) return `${minAgo} 分钟前`;
  if (minAgo < 1440) return `${Math.floor(minAgo / 60)} 小时前`;
  return `${Math.floor(minAgo / 1440)} 天前`;
}

/** M3 · 战绩视图：概览卡 + 对局列表 + 空态/错误态（F1/F2/F8） */
export function SummonerView({
  region,
  name,
  onGoLeaderboard,
  onPickPlayer,
}: {
  region: Region;
  name: string;
  onGoLeaderboard: () => void;
  onPickPlayer: (p: MatchPlayer) => void;
}) {
  const [profile, setProfile] = useState<SummonerProfile | null>(null);
  const [profileLoading, setProfileLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [matchesLoading, setMatchesLoading] = useState(false);
  const [expandedId, setExpandedId] = useState<string | null>(null);

  // 首次查询：概览 + 第一页对局
  useEffect(() => {
    let cancelled = false;
    setProfileLoading(true);
    setErrorMsg(null);
    setMatches([]);
    setPage(1);
    setHasMore(false);
    setExpandedId(null);
    dataSourceWithFallback
      .searchSummoner(region, name)
      .then((p) => {
        if (cancelled) return;
        setProfile(p);
        setProfileLoading(false);
        if (p) {
          setMatchesLoading(true);
          dataSourceWithFallback
            .getRecentMatches(region, name, 1, PAGE_SIZE, p.puuid)
            .then((res: Paged<MatchSummary>) => {
              if (cancelled) return;
              setMatches(res.items);
              setTotal(res.total);
              setHasMore(Boolean(res.hasMore));
              setMatchesLoading(false);
            })
            .catch((e: Error) => {
              if (cancelled) return;
              setMatches([]);
              setTotal(-1);
              setHasMore(false);
              setMatchesLoading(false);
              setErrorMsg(e.message);
            });
        }
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setProfile(null);
        setProfileLoading(false);
        setErrorMsg(e.message);
      });
    return () => {
      cancelled = true;
    };
  }, [region, name]);

  const loadMore = () => {
    const next = page + 1;
    setMatchesLoading(true);
    dataSourceWithFallback
      .getRecentMatches(region, name, next, PAGE_SIZE, profile?.puuid)
      .then((res) => {
        setMatches((prev) => [...prev, ...res.items]);
        setPage(next);
        setHasMore(Boolean(res.hasMore));
        setMatchesLoading(false);
      })
      .catch(() => setMatchesLoading(false));
  };

  // 常用英雄：从已加载对局统计（真实模式无熟练度接口）
  const topChampions = useMemo(() => {
    if (profile && profile.topChampions.length > 0) return profile.topChampions;
    const counts = new Map<string, number>();
    for (const m of matches) counts.set(m.champion, (counts.get(m.champion) ?? 0) + 1);
    return [...counts.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 3)
      .map(([c]) => c);
  }, [profile, matches]);

  if (profileLoading) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-6">
        <div className="h-28 animate-pulse rounded-xl bg-slate-800/60" />
        <Skeleton rows={6} />
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="mx-auto max-w-5xl px-4 py-6">
        <EmptyState
          title={errorMsg ?? `没有找到召唤师「${name}」`}
          hint={errorMsg ? '请检查 Riot ID 格式（名字#Tag）与网络后重试' : '请检查名称拼写，或先去排行榜看看高手们'}
          actionLabel="查看排行榜"
          onAction={onGoLeaderboard}
        />
      </section>
    );
  }

  const canLoadMore = total >= 0 ? page < Math.ceil(total / PAGE_SIZE) : hasMore;

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      {/* 概览卡 */}
      <div className="mb-5 flex flex-wrap items-center gap-5 rounded-xl border border-hextech-border bg-hextech-card p-5">
        <div className="flex h-16 w-16 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-hextech-teal/40 to-hextech-gold/30 text-2xl font-bold text-slate-100">
          {profile.profileIconId ? (
            <img
              src={`https://ddragon.leagueoflegends.com/cdn/img/profileicon/${profile.profileIconId}.png`}
              alt={profile.name}
              className="h-16 w-16 object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          ) : (
            profile.name.slice(0, 1)
          )}
        </div>
        <div className="min-w-[140px]">
          <p className="text-lg font-bold text-slate-100">{profile.name}</p>
          <p className="text-xs text-slate-500">
            {profile.region}
            {profile.level > 0 ? ` · 等级 ${profile.level}` : ''}
          </p>
          <div className="mt-1.5 flex items-center gap-2">
            <TierBadge tier={profile.tier} />
            {profile.lp > 0 && <span className="font-mono text-sm text-hextech-teal">{profile.lp} LP</span>}
          </div>
        </div>
        <div className="min-w-[100px]">
          <p className="text-xs text-slate-500">近期胜率</p>
          <p className={`font-mono text-xl font-bold ${profile.winRate >= 50 ? 'text-emerald-400' : profile.winRate > 0 ? 'text-rose-400' : 'text-slate-500'}`}>
            {profile.winRate > 0 ? `${profile.winRate}%` : '—'}
          </p>
        </div>
        {topChampions.length > 0 && (
          <div className="min-w-[180px]">
            <p className="mb-1 text-xs text-slate-500">常用英雄（近 10 局统计）</p>
            <div className="flex flex-wrap gap-1.5">
              {topChampions.map((c) => (
                <span key={c} className="rounded border border-hextech-border px-2 py-0.5 text-xs text-slate-300">
                  {c}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* 对局列表 */}
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="text-base font-semibold text-slate-200">最近对局</h3>
        <span className="text-xs text-slate-500">
          {total >= 0 ? `第 ${matches.length} / ${total} 局` : `已显示第 ${matches.length} 局${matches.length > 0 ? '，可继续加载' : ''}`}
        </span>
      </div>

      <div className="space-y-2">
        {matches.map((m) => {
          const expanded = expandedId === m.matchId;
          return (
            <div
              key={m.matchId}
              className={`overflow-hidden rounded-xl border bg-hextech-card transition ${
                expanded ? 'border-hextech-teal/50' : 'border-hextech-border'
              }`}
            >
              <button
                type="button"
                onClick={() => setExpandedId(expanded ? null : m.matchId)}
                className="flex w-full items-center gap-3 px-4 py-3 text-left hover:bg-hextech-hover/50"
              >
                <span className={`h-10 w-1 shrink-0 rounded ${m.win ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                <span className="w-16 shrink-0 text-sm font-medium text-slate-200">{m.champion}</span>
                <span className="hidden w-32 shrink-0 text-xs text-slate-500 sm:block">{m.mode}</span>
                <KDA k={m.kills} d={m.deaths} a={m.assists} big />
                <span className="text-xs text-slate-500">参团 {m.teamRate}%</span>
                <span className="ml-auto flex items-center gap-3">
                  <span className={`text-sm font-semibold ${m.win ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {m.win ? '胜利' : '失败'}
                  </span>
                  <span className="text-xs text-slate-500">{fmtTime(m.playedAtMinAgo)}</span>
                  <span className={`text-slate-500 transition-transform ${expanded ? 'rotate-180' : ''}`}>▾</span>
                </span>
              </button>
              {expanded && <MatchDetail match={m} subjectName={name} onPickPlayer={onPickPlayer} />}
            </div>
          );
        })}
      </div>

      {matchesLoading && <Skeleton rows={3} />}

      {!matchesLoading && matches.length === 0 && errorMsg && (
        <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-4 py-3 text-sm text-rose-300">
          {errorMsg}
        </p>
      )}

      {!matchesLoading && canLoadMore && (
        <div className="py-4 text-center">
          <button
            type="button"
            onClick={loadMore}
            className="rounded-lg border border-hextech-border px-5 py-2 text-sm text-slate-300 hover:bg-hextech-hover"
          >
            加载更多
          </button>
        </div>
      )}
    </section>
  );
}
