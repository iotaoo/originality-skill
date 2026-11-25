import { REGIONS } from '../constants';
import type { Region } from '../types';

/** M1 · 顶部导航：Logo + 大区选择 + 搜索 + 视图 Tab（F7） */
export function TopBar({
  region,
  onRegionChange,
  view,
  onViewChange,
  keyword,
  onKeywordChange,
  onSearch,
}: {
  region: Region;
  onRegionChange: (r: Region) => void;
  view: 'leaderboard' | 'summoner';
  onViewChange: (v: 'leaderboard' | 'summoner') => void;
  keyword: string;
  onKeywordChange: (kw: string) => void;
  onSearch: () => void;
}) {
  const tabCls = (active: boolean) =>
    `rounded-lg px-4 py-1.5 text-sm font-medium transition ${
      active
        ? 'bg-hextech-gold/20 text-hextech-gold'
        : 'text-slate-400 hover:bg-hextech-hover hover:text-slate-200'
    }`;

  return (
    <header className="sticky top-0 z-20 border-b border-hextech-border bg-hextech-bg/95 backdrop-blur">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-2 px-4 py-3">
        <h1 className="mr-2 select-none text-lg font-bold tracking-wider text-hextech-gold">
          峡谷战绩
        </h1>

        <select
          value={region}
          onChange={(e) => onRegionChange(e.target.value as Region)}
          className="rounded-lg border border-hextech-border bg-hextech-card px-2.5 py-1.5 text-sm text-slate-200 outline-none focus:border-hextech-teal"
          aria-label="选择大区"
        >
          {REGIONS.map((r) => (
            <option key={r} value={r}>
              {r}
            </option>
          ))}
        </select>

        <form
          className="flex flex-1 min-w-[220px] items-center gap-2"
          onSubmit={(e) => {
            e.preventDefault();
            onSearch();
          }}
        >
          <input
            value={keyword}
            onChange={(e) => onKeywordChange(e.target.value)}
            placeholder="输入召唤师 Riot ID（名字#Tag），回车查询…"
            className="w-full rounded-lg border border-hextech-border bg-hextech-card px-3 py-1.5 text-sm text-slate-200 placeholder:text-slate-500 outline-none focus:border-hextech-teal"
            aria-label="召唤师名称"
          />
          <button
            type="submit"
            className="shrink-0 rounded-lg bg-hextech-teal/90 px-3.5 py-1.5 text-sm font-medium text-slate-900 hover:bg-hextech-teal"
          >
            查询
          </button>
        </form>

        <nav className="flex items-center gap-1" aria-label="视图切换">
          <button type="button" className={tabCls(view === 'leaderboard')} onClick={() => onViewChange('leaderboard')}>
            排行榜
          </button>
          <button type="button" className={tabCls(view === 'summoner')} onClick={() => onViewChange('summoner')}>
            战绩
          </button>
        </nav>
      </div>
    </header>
  );
}
