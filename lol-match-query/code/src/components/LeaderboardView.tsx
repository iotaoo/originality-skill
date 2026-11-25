import { useEffect, useState } from 'react';
import { APEX_TIERS } from '../constants';
import { dataSourceWithFallback } from '../services/MockDataSource';
import type { LeaderboardEntry, Region, Tier } from '../types';
import { EmptyState, Skeleton, TierBadge, TierTabs } from './common';

/** M2 · 排行榜视图：段位 Tab + LP 降序 Top20 表格（F5/F6/F8） */
export function LeaderboardView({ region }: { region: Region }) {
  const [tier, setTier] = useState<Tier>('钻石');
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (APEX_TIERS.includes(tier)) {
      setEntries([]);
      setError(null);
      setLoading(false);
      return;
    }
    let cancelled = false;
    setLoading(true);
    setError(null);
    dataSourceWithFallback
      .getLeaderboard(region, tier)
      .then((list) => {
        if (cancelled) return;
        setEntries(list);
        setLoading(false);
      })
      .catch((e: Error) => {
        if (cancelled) return;
        setError(e.message);
        setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [region, tier]);

  const isApex = APEX_TIERS.includes(tier);

  return (
    <section className="mx-auto max-w-5xl px-4 py-6">
      <div className="mb-4 flex items-baseline justify-between">
        <h2 className="text-xl font-bold text-slate-200">
          {region} · 排位排行榜
        </h2>
        <span className="text-xs text-slate-500">LP 降序 · Top {entries.length || 20}</span>
      </div>

      <div className="mb-4">
        <TierTabs value={tier} onChange={setTier} />
      </div>

      <div className="overflow-hidden rounded-xl border border-hextech-border bg-hextech-card">
        {loading ? (
          <div className="px-4">
            <Skeleton rows={8} />
          </div>
        ) : isApex ? (
          <EmptyState
            title="大师 / 宗师 / 王者 apex 榜单暂不可用"
            hint="Riot 开发者密钥不开放 apex 榜单接口（403），请查看钢铁~钻石段位"
          />
        ) : error ? (
          <EmptyState title={error} hint="可尝试切换大区或稍后再试" />
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-hextech-border text-left text-xs text-slate-500">
                <th className="px-4 py-3 font-medium">排名</th>
                <th className="px-4 py-3 font-medium">召唤师</th>
                <th className="px-4 py-3 font-medium">段位</th>
                <th className="px-4 py-3 font-medium">胜率</th>
                <th className="px-4 py-3 text-right font-medium">LP</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((e) => (
                <tr
                  key={`${e.name}-${e.rank}`}
                  className="border-b border-hextech-border/40 last:border-0 hover:bg-hextech-hover/60"
                >
                  <td className="px-4 py-3">
                    <span
                      className={`inline-flex h-6 w-6 items-center justify-center rounded font-mono text-xs ${
                        e.rank <= 3
                          ? 'bg-hextech-gold/20 font-bold text-hextech-gold'
                          : 'text-slate-400'
                      }`}
                    >
                      {e.rank}
                    </span>
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-200">{e.name}</td>
                  <td className="px-4 py-3">
                    <TierBadge tier={e.tier} />
                  </td>
                  <td className="px-4 py-3 font-mono text-slate-300">{e.winRate}%</td>
                  <td className="px-4 py-3 text-right font-mono font-semibold text-hextech-teal">
                    {e.lp.toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </section>
  );
}
