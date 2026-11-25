import { useState } from 'react';
import type { MatchPlayer, MatchSummary } from '../types';
import { RadarChart } from './RadarChart';

function KDA({ k, d, a, big = false }: { k: number; d: number; a: number; big?: boolean }) {
  const ratio = d === 0 ? (k + a).toFixed(1) : ((k + a) / d).toFixed(2);
  return (
    <span className={`font-mono ${big ? 'text-base' : 'text-xs'}`}>
      <span className="text-slate-100">{k}</span>
      <span className="text-slate-500">/</span>
      <span className="text-rose-400">{d}</span>
      <span className="text-slate-500">/</span>
      <span className="text-sky-300">{a}</span>
      <span className="ml-1 text-slate-500">({ratio})</span>
    </span>
  );
}

/** M4 · 对局详情面板：双方各 5 人 + 选中玩家雷达图（F3） */
export function MatchDetail({
  match,
  subjectName,
  onPickPlayer,
}: {
  match: MatchSummary;
  subjectName: string;
  onPickPlayer: (p: MatchPlayer) => void;
}) {
  const subjectIdx = Math.max(
    0,
    match.players.findIndex((p) => p.name === subjectName),
  );
  const [selected, setSelected] = useState(subjectIdx);
  const selectedPlayer = match.players[selected];

  const rowCls = (idx: number) =>
    `flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-xs transition ${
      idx === selected
        ? 'bg-hextech-teal/15 ring-1 ring-hextech-teal/50'
        : 'hover:bg-hextech-hover/60'
    }`;

  const renderTeam = (players: MatchPlayer[], offset: number, side: 'blue' | 'red') => (
    <div className="flex-1">
      <p
        className={`mb-1 text-[11px] font-semibold tracking-wider ${
          side === 'blue' ? 'text-sky-400' : 'text-rose-400'
        }`}
      >
        {side === 'blue' ? '蓝方' : '红方'}
        {side === (match.win ? 'blue' : 'red') ? ' · 胜利' : ' · 失败'}
      </p>
      <div className="space-y-1">
        {players.map((p, i) => {
          const idx = offset + i;
          return (
            <div
              key={`${p.name}-${idx}`}
              className={rowCls(idx)}
              onClick={() => {
                setSelected(idx);
                onPickPlayer(p);
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  setSelected(idx);
                  onPickPlayer(p);
                }
              }}
              title={`查看 ${p.name} 的最近对局`}
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${p.win ? 'bg-emerald-500' : 'bg-rose-500'}`}
              />
              <span className="w-14 shrink-0 truncate text-slate-300">{p.champion}</span>
              <span className="flex-1 truncate font-medium text-slate-200">{p.name}</span>
              <KDA k={p.kills} d={p.deaths} a={p.assists} />
            </div>
          );
        })}
      </div>
    </div>
  );

  return (
    <div className="border-t border-hextech-border/50 bg-hextech-bg/40 px-4 py-4">
      <div className="flex flex-col gap-5 md:flex-row">
        {/* 左：双方玩家 */}
        <div className="flex flex-1 flex-col gap-4 sm:flex-row">
          {renderTeam(match.players.slice(0, 5), 0, 'blue')}
          {renderTeam(match.players.slice(5, 10), 5, 'red')}
        </div>
        {/* 右：选中玩家雷达图 */}
        <div className="w-full shrink-0 rounded-xl border border-hextech-border bg-hextech-card p-3 md:w-72">
          <p className="mb-1 text-center text-sm font-medium text-slate-200">{selectedPlayer.name}</p>
          <RadarChart player={selectedPlayer} />
          <div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 px-2 text-[11px] text-slate-400">
            <span>输出 <b className="font-mono text-slate-200">{selectedPlayer.damageDealt.toLocaleString()}</b></span>
            <span>承伤 <b className="font-mono text-slate-200">{selectedPlayer.damageTaken.toLocaleString()}</b></span>
            <span>经济 <b className="font-mono text-slate-200">{selectedPlayer.goldEarned.toLocaleString()}</b></span>
            <span>视野 <b className="font-mono text-slate-200">{selectedPlayer.visionScore}</b></span>
          </div>
          <p className="mt-2 text-center text-[10px] text-slate-500">点击任意玩家行可切换雷达主体并查看其战绩</p>
        </div>
      </div>
    </div>
  );
}

/** 复用：紧凑 KDA 展示 */
export { KDA };
