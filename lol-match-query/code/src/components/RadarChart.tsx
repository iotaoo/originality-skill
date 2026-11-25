import { useState } from 'react';
import type { MatchPlayer } from '../types';

/**
 * M5 · 六维能力雷达图（纯 SVG 自绘，D5）。
 * 维度：击杀 / 助攻 / 输出 / 承伤 / 经济 / 视野，按典型上限归一化到 0~1。
 */
const SIZE = 280;
const CX = SIZE / 2;
const CY = SIZE / 2 + 4;
const R = 95;

interface Dim {
  label: string;
  value: number;
  norm: number;
}

function buildDims(p: MatchPlayer): Dim[] {
  const clamp = (v: number) => Math.max(0.08, Math.min(1, v));
  const dims: Array<[string, number, number]> = [
    ['击杀', p.kills, p.kills / 12],
    ['助攻', p.assists, p.assists / 18],
    ['输出', p.damageDealt, p.damageDealt / 42000],
    ['承伤', p.damageTaken, p.damageTaken / 36000],
    ['经济', p.goldEarned, p.goldEarned / 24000],
    ['视野', p.visionScore, p.visionScore / 80],
  ];
  return dims.map(([label, value, norm]) => ({ label, value, norm: clamp(norm) }));
}

function point(idx: number, ratio: number): { x: number; y: number } {
  const angle = -Math.PI / 2 + (idx * 2 * Math.PI) / 6;
  return {
    x: CX + R * ratio * Math.cos(angle),
    y: CY + R * ratio * Math.sin(angle),
  };
}

export function RadarChart({ player }: { player: MatchPlayer }) {
  const dims = buildDims(player);
  const [hovered, setHovered] = useState<number | null>(null);

  const ringPoly = (ratio: number) =>
    Array.from({ length: 6 }, (_, i) => point(i, ratio))
      .map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`)
      .join(' ');
  const dataPoly = dims.map((d, i) => point(i, d.norm)).map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');

  return (
    <div className="relative">
      <svg width="100%" viewBox={`0 0 ${SIZE} ${SIZE + 8}`} role="img" aria-label="能力雷达图">
        {/* 网格环 */}
        {[0.25, 0.5, 0.75, 1].map((ratio) => (
          <polygon
            key={ratio}
            points={ringPoly(ratio)}
            fill="none"
            stroke="#25415f"
            strokeWidth={ratio === 1 ? 1.5 : 1}
          />
        ))}
        {/* 轴线 */}
        {dims.map((_, i) => {
          const p = point(i, 1);
          return <line key={i} x1={CX} y1={CY} x2={p.x} y2={p.y} stroke="#25415f" strokeWidth={1} />;
        })}
        {/* 数据面 */}
        <polygon points={dataPoly} fill="rgba(10,200,185,0.28)" stroke="#0ac8b9" strokeWidth={2} />
        {/* 顶点命中圆 + 标签 */}
        {dims.map((d, i) => {
          const p = point(i, d.norm);
          const lp = point(i, 1.24);
          return (
            <g key={d.label}>
              <circle
                cx={p.x}
                cy={p.y}
                r={hovered === i ? 6 : 4}
                fill={hovered === i ? '#0ac8b9' : '#c8aa6e'}
                className="cursor-pointer transition-all"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              />
              {/* 扩大命中区 */}
              <circle
                cx={p.x}
                cy={p.y}
                r={12}
                fill="transparent"
                className="cursor-pointer"
                onMouseEnter={() => setHovered(i)}
                onMouseLeave={() => setHovered(null)}
              />
              <text
                x={lp.x}
                y={lp.y}
                textAnchor="middle"
                dominantBaseline="middle"
                className="fill-slate-400 text-[12px]"
              >
                {d.label}
              </text>
            </g>
          );
        })}
      </svg>
      {/* 悬停数值 tooltip */}
      <div className="pointer-events-none absolute left-1/2 top-0 -translate-x-1/2 text-center">
        {hovered !== null ? (
          <span className="rounded bg-slate-900/90 px-2 py-1 font-mono text-xs text-hextech-teal">
            {dims[hovered].label}：{dims[hovered].value.toLocaleString()}
          </span>
        ) : (
          <span className="text-xs text-slate-500">{player.champion} · 六维能力</span>
        )}
      </div>
    </div>
  );
}
