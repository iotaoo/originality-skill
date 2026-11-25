import { useState } from 'react';
import { DrilldownPanel } from './components/DrilldownPanel';
import { LeaderboardView } from './components/LeaderboardView';
import { SummonerView } from './components/SummonerView';
import { TopBar } from './components/TopBar';
import { REGIONS } from './constants';
import type { MatchPlayer, Region } from './types';

type View = 'leaderboard' | 'summoner';

export default function App() {
  const [region, setRegion] = useState<Region>(REGIONS[0]);
  const [view, setView] = useState<View>('leaderboard');
  const [keyword, setKeyword] = useState('');
  const [query, setQuery] = useState<string | null>(null);
  const [drilldown, setDrilldown] = useState<MatchPlayer | null>(null);

  const handleSearch = () => {
    const name = keyword.trim();
    if (!name) return;
    setQuery(name);
    setDrilldown(null);
    setView('summoner');
  };

  const pickPlayer = (p: MatchPlayer) => {
    setDrilldown(p);
    // 穿透面板出现在内容下方，滚动过去
    requestAnimationFrame(() => {
      document.getElementById('drilldown-anchor')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  };

  return (
    <div className="min-h-screen">
      <TopBar
        region={region}
        onRegionChange={setRegion}
        view={view}
        onViewChange={setView}
        keyword={keyword}
        onKeywordChange={setKeyword}
        onSearch={handleSearch}
      />

      {view === 'leaderboard' ? (
        <LeaderboardView region={region} />
      ) : query ? (
        <SummonerView
          key={`${region}|${query}`}
          region={region}
          name={query}
          onGoLeaderboard={() => setView('leaderboard')}
          onPickPlayer={pickPlayer}
        />
      ) : (
        <section className="mx-auto max-w-5xl px-4 py-16 text-center">
          <p className="text-lg text-slate-300">在顶部输入召唤师名称，回车查询战绩</p>
          <p className="mt-1 text-sm text-slate-500">或切换到「排行榜」浏览大区 / 段位排名</p>
        </section>
      )}

      {drilldown && (
        <div id="drilldown-anchor">
          <DrilldownPanel
            target={{ name: drilldown.name, region: drilldown.region, puuid: drilldown.puuid }}
            onClose={() => setDrilldown(null)}
            onPickPlayer={setDrilldown}
          />
        </div>
      )}
    </div>
  );
}
