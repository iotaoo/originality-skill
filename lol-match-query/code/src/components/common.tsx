import { TIERS, TIER_COLORS } from '../constants';
import type { Tier } from '../types';

/** M8 · 段位徽章 */
export function TierBadge({ tier, className = '' }: { tier: Tier; className?: string }) {
  return (
    <span
      className={`inline-flex items-center rounded border px-2 py-0.5 text-xs font-medium ${TIER_COLORS[tier]} ${className}`}
    >
      {tier}
    </span>
  );
}

/** M8 · 通用分页控件（上一页/下一页/页码，越界禁用） */
export function Pagination({
  page,
  totalPages,
  onChange,
}: {
  page: number;
  totalPages: number;
  onChange: (page: number) => void;
}) {
  const disabledCls = 'opacity-40 cursor-not-allowed';
  return (
    <div className="flex items-center justify-center gap-2 py-3 text-sm">
      <button
        type="button"
        disabled={page <= 1}
        onClick={() => onChange(page - 1)}
        className={`rounded-lg border border-hextech-border px-3 py-1 hover:bg-hextech-hover disabled:hover:bg-transparent ${page <= 1 ? disabledCls : ''}`}
      >
        上一页
      </button>
      <span className="font-mono text-slate-400">
        {page} / {totalPages}
      </span>
      <button
        type="button"
        disabled={page >= totalPages}
        onClick={() => onChange(page + 1)}
        className={`rounded-lg border border-hextech-border px-3 py-1 hover:bg-hextech-hover disabled:hover:bg-transparent ${page >= totalPages ? disabledCls : ''}`}
      >
        下一页
      </button>
    </div>
  );
}

/** M8 · 空态（查无此人等），可带引导动作 */
export function EmptyState({
  title,
  hint,
  actionLabel,
  onAction,
}: {
  title: string;
  hint?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center gap-3 py-16 text-center">
      <div className="text-5xl opacity-40">🔍</div>
      <p className="text-lg font-medium text-slate-300">{title}</p>
      {hint && <p className="text-sm text-slate-500">{hint}</p>}
      {actionLabel && onAction && (
        <button
          type="button"
          onClick={onAction}
          className="mt-2 rounded-lg bg-hextech-gold/90 px-4 py-2 text-sm font-medium text-slate-900 hover:bg-hextech-gold"
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
}

/** M8 · 加载骨架 */
export function Skeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="animate-pulse space-y-2 py-2" aria-busy="true">
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="h-12 rounded-lg bg-slate-800/60" style={{ opacity: 1 - i * 0.12 }} />
      ))}
    </div>
  );
}

/** M8 · 段位 Tab 条 */
export function TierTabs({ value, onChange }: { value: Tier; onChange: (t: Tier) => void }) {
  return (
    <div className="flex flex-wrap gap-1.5">
      {TIERS.map((t) => (
        <button
          key={t}
          type="button"
          onClick={() => onChange(t)}
          className={`rounded-lg border px-3 py-1.5 text-sm transition ${
            t === value
              ? 'border-hextech-gold/70 bg-hextech-gold/15 text-hextech-gold'
              : 'border-hextech-border text-slate-400 hover:bg-hextech-hover hover:text-slate-200'
          }`}
        >
          {t}
        </button>
      ))}
    </div>
  );
}
