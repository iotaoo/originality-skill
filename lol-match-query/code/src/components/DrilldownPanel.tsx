import { useEffect, useState } from 'react';
import { dataSourceWithFallback } from '../services/MockDataSource';
import type { MatchPlayer, MatchSummary, Region, Tier } from '../types';
import { Pagination, Skeleton } from './common';
import { KDA, MatchDetail } from './MatchDetail';

const PAGE_SIZE = 5;

export interface DrilldownTarget {
  name: string;
  region: Region;
  /** 真实模式：带 puuid 直连，免二次名称解析 */
  puuid?: string;
}

function fmtTime(minAgo: number): string {
  if (minAgo < 60) return `${minAgo} 分钟前`;
  if (minAgo < 1440) return `${Math.floor(minAgo / 60)} 小时前`;
  return `${Math.floor(minAgo / 1440)} 天前`;
}

/** M6 · 穿透面板：任意玩家的最近对局，每页 5 局分页（F4/F8） */
export function DrilldownPanel({
  target,
  onClose,
  onPickPlayer,
}: {
  target: DrilldownTarget;
  onClose: () => void;
  onPickPlayer: (p: MatchPlayer) => void;
}) {
  const [matches, setMatches] = useState<MatchSummary[]>([]);
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [tier, setTier] = useState<Tier | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);
    setExpandedId(null);
    dataSourceWithFallback
      .getRecentMatches(target.region, target.name, page, PAGE_SIZE, target.puuid)
      .then((res) => {
        if (cancelled) return;
        setMatches(res.items);
        setTotal(res.total);
        setHasMore(Boolean(res.hasMore));
        setLoading(false);
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setError(e.message);
        setLoading(false);
      });
    dataSourceWithFallback
      .searchSummoner(target.region, target.name)
      .then((p) => {
        if (!cancelled && p) setTier(p.tier);
      })
      .catch(() => {
        // 段位信息可选
      });
    return () => {
      cancelled = true;
    };
  }, [target, page]);

  const totalPages = total >= 0 ? Math.max(1, Math.ceil(total / PAGE_SIZE)) : page + (hasMore ? 1 : 0);

  return (
    <section className="mx-auto max-w-5xl px-4 pb-10">
      <div className="rounded-xl border border-hextech-teal/40 bg-hextech-card">
        {/* 面包屑 + 关闭 */}
        <div className="flex items-center gap-2 border-b border-hextech-border/60 px-4 py-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-hextech-border px-2.5 py-1 text-xs text-slate-300 hover:bg-hextech-hover"
          >
            ← 返回原对局
          </button>
          <span className="text-sm text-slate-300">
            <b className="text-hextech-teal">{target.name}</b> 的最近对局
            {tier && <span className="ml-2 text-xs text-slate-500">{tier}</span>}
          </span>
          <button
            type="button"
            onClick={onClose}
            className="ml-auto text-slate-500 hover:text-slate-200"
            aria-label="关闭穿透面板"
          >
            ✕
          </button>
        </div>

        <div className="px-4 py-3">
          {loading ? (
            <Skeleton rows={5} />
          ) : error ? (
            <p className="py-8 text-center text-sm text-rose-300">{error}</p>
          ) : total === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">该召唤师暂无对局记录</p>
          ) : (
            <>
              <div className="space-y-2">
                {matches.map((m) => {
                  const expanded = expandedId === m.matchId;
                  return (
                    <div
                      key={m.matchId}
                      className={`overflow-hidden rounded-lg border bg-hextech-bg/40 ${
                        expanded ? 'border-hextech-teal/50' : 'border-hextech-border'
                      }`}
                    >
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : m.matchId)}
                        className="flex w-full items-center gap-3 px-3 py-2.5 text-left text-sm hover:bg-hextech-hover/50"
                      >
                        <span className={`h-8 w-1 shrink-0 rounded ${m.win ? 'bg-emerald-500' : 'bg-rose-500'}`} />
                        <span className="w-16 shrink-0 text-slate-200">{m.champion}</span>
                        <span className="hidden w-28 shrink-0 text-xs text-slate-500 sm:block">{m.mode}</span>
                        <KDA k={m.kills} d={m.deaths} a={m.assists} />
                        <span className={`ml-auto text-sm font-semibold ${m.win ? 'text-emerald-400' : 'text-rose-400'}`}>
                          {m.win ? '胜' : '负'}
                        </span>
                        <span className="w-20 text-right text-xs text-slate-500">{fmtTime(m.playedAtMinAgo)}</span>
                        <span className={`text-slate-500 transition-transform ${expanded ? 'rotate-180' : ''}`}>▾</span>
                      </button>
                      {expanded && <MatchDetail match={m} subjectName={target.name} onPickPlayer={onPickPlayer} />}
                    </div>
                  );
                })}
              </div>
              <Pagination page={page} totalPages={totalPages} onChange={setPage} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}
