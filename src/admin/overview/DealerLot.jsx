import { useMemo, useRef, useState } from 'react';
import { Check } from 'lucide-react';
import { HEALTH_COLOR } from '../console-theme.js';
import { healthReasonLabel } from '../lib/analytics-format.js';
import { HEALTH_LABELS, HEALTH_ORDER, planLabel, statusLabel } from '../lib/account-insights.js';
import { dialablePhone } from '../lib/support-adjustments.js';
import { formatInt, lastPostLabel } from './format.js';

const MAX_SQUARES_PER_GROUP = 400;
const TIP_WIDTH = 248;

function quietRank(row) {
  return row.quietDays === null ? 999 : row.quietDays;
}

// The lot: one square per account, parked in its health row. Colour is never the only cue:
// every row is named and counted, and the same accounts are listed in the table below.
export default function DealerLot({
  rows,
  queue = [],
  matchIds,
  selectedHealth,
  openOrgId,
  onToggleHealth,
  onOpen,
  noun,
  loading,
}) {
  const containerRef = useRef(null);
  const [tip, setTip] = useState(null);

  const groups = useMemo(() => HEALTH_ORDER.map((health) => ({
    health,
    label: HEALTH_LABELS[health],
    rows: rows
      .filter((row) => row.health === health)
      .sort((left, right) => quietRank(right) - quietRank(left) || left.name.localeCompare(right.name)),
  })), [rows]);

  // Bigger squares while they fit: easier to hit, and the card fills its row.
  const squareSize = rows.length > 260
    ? 'h-2.5 w-2.5 rounded-[2px]'
    : rows.length > 150
      ? 'h-3.5 w-3.5 rounded-[3px]'
      : 'h-[18px] w-[18px] rounded-[4px]';
  const squareGap = rows.length > 150 ? 'gap-[3px]' : 'gap-1';

  function showTip(event, row) {
    const container = containerRef.current;
    if (!container) return;
    const box = container.getBoundingClientRect();
    const target = event.currentTarget.getBoundingClientRect();
    const center = target.left - box.left + target.width / 2;
    setTip({
      row,
      left: Math.max(0, Math.min(center - TIP_WIDTH / 2, box.width - TIP_WIDTH)),
      top: target.bottom - box.top + 8,
    });
  }

  return (
    <section ref={containerRef} aria-labelledby="dealer-lot-title" className="relative flex min-w-0 flex-col rounded-[20px] bg-(--al-surface) p-[22px]">
      <h2 id="dealer-lot-title" className="text-base font-semibold text-(--al-text)">Dealer health</h2>
      <p className="mt-0.5 text-sm text-(--al-faint)">
        Each square is one of the {formatInt(rows.length)} {noun}, the longest-quiet first.
      </p>

      <div className="mt-4 space-y-3">
        {groups.map((group) => {
          const selected = selectedHealth.includes(group.health);
          const shown = group.rows.slice(0, MAX_SQUARES_PER_GROUP);
          return (
            <div key={group.health} className="grid grid-cols-1 gap-x-4 gap-y-1.5 sm:grid-cols-[172px_minmax(0,1fr)] sm:items-start">
              <button
                type="button"
                aria-pressed={selected}
                disabled={loading || (group.rows.length === 0 && !selected)}
                onClick={() => onToggleHealth(group.health)}
                title={selected ? `Stop filtering by ${group.label}` : `Show only ${group.label}`}
                className={`-mx-2 flex min-w-0 items-center gap-2 rounded-full px-2 py-1 text-left text-sm transition-colors hover:bg-(--al-raised) focus-visible:outline-2 focus-visible:outline-white/70 disabled:cursor-default disabled:hover:bg-transparent ${selected ? 'bg-(--al-active) text-(--al-text)' : 'text-(--al-muted)'}`}
              >
                <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: HEALTH_COLOR[group.health] }} />
                <span className="min-w-0 flex-1 truncate">{group.label}</span>
                {selected && <Check size={13} aria-hidden="true" className="shrink-0" />}
                <span className="shrink-0 text-(--al-text)">{loading ? '-' : formatInt(group.rows.length)}</span>
              </button>
              <div className={`flex min-h-[18px] flex-wrap content-start pt-1.5 sm:pt-[5px] ${squareGap}`}>
                {loading ? (
                  <span className="block h-[18px] w-40 rounded-[4px] bg-(--al-raised)" />
                ) : shown.length === 0 ? (
                  <span className="text-[13px] leading-[18px] text-(--al-faint)">None</span>
                ) : (
                  shown.map((row) => {
                    const dimmed = matchIds ? !matchIds.has(row.orgId) : false;
                    const open = openOrgId === row.orgId;
                    return (
                      <button
                        key={row.orgId}
                        type="button"
                        tabIndex={-1}
                        aria-label={`${row.name}: ${group.label}`}
                        onClick={() => onOpen(row)}
                        onPointerEnter={(event) => showTip(event, row)}
                        onPointerLeave={() => setTip(null)}
                        onFocus={(event) => showTip(event, row)}
                        onBlur={() => setTip(null)}
                        className={`${squareSize} shrink-0 transition-opacity hover:outline-2 hover:outline-offset-1 hover:outline-white focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-white ${dimmed ? 'opacity-20' : ''} ${open ? 'outline-2 outline-offset-1 outline-white' : ''}`}
                        style={{ backgroundColor: HEALTH_COLOR[group.health] }}
                      />
                    );
                  })
                )}
                {!loading && group.rows.length > shown.length && (
                  <span className="pl-1 text-[13px] text-(--al-faint)">+{formatInt(group.rows.length - shown.length)} more in the list</span>
                )}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-auto pt-5">
        <div className="border-t border-(--al-rule) pt-4">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="shrink-0 whitespace-nowrap text-sm font-semibold text-(--al-text)">Call first</h3>
            <p className="hidden truncate text-[13px] text-(--al-faint) sm:block">Red health first, then the longest without a new post</p>
          </div>
          <ul className="mt-2">
            {loading ? (
              Array.from({ length: 3 }, (_, index) => (
                <li key={index} className="flex h-9 items-center"><span className="block h-4 w-2/3 rounded bg-(--al-raised)" /></li>
              ))
            ) : queue.length === 0 ? (
              <li className="flex h-9 items-center text-sm text-(--al-muted)">Nobody in this view needs a call right now.</li>
            ) : (
              queue.map((row) => {
                const dial = dialablePhone(row.phone);
                return (
                  <li key={row.orgId} className="flex h-9 min-w-0 items-center gap-3 text-sm">
                    <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: HEALTH_COLOR[row.health] }} />
                    <button
                      type="button"
                      onClick={() => onOpen(row)}
                      className="min-w-0 max-w-[40%] shrink-0 truncate rounded-sm text-left font-medium text-(--al-text) hover:underline focus-visible:outline-2 focus-visible:outline-white/70"
                      title={`Open ${row.name}`}
                    >
                      {row.name}
                    </button>
                    <span className="min-w-0 flex-1 truncate text-(--al-muted)">
                      {row.reasons.length > 0 ? healthReasonLabel(row.reasons[0]) : HEALTH_LABELS[row.health]}
                    </span>
                    <span className="hidden shrink-0 whitespace-nowrap text-[13px] text-(--al-faint) md:inline">Last post: {lastPostLabel(row).toLowerCase()}</span>
                    {dial ? (
                      <a href={`tel:${dial}`} aria-label={`Call ${row.name} at ${row.phone}`} title={row.phone} className="shrink-0 text-(--al-text) underline decoration-(--al-control) underline-offset-4 hover:decoration-(--al-text)">Call</a>
                    ) : (
                      <span className="shrink-0 text-[13px] text-(--al-faint)">No phone</span>
                    )}
                  </li>
                );
              })
            )}
          </ul>
        </div>
      </div>

      {tip && (
        <div
          role="status"
          className="pointer-events-none absolute z-30 rounded-xl border border-(--al-control) bg-(--al-raised) p-3 text-[13px] shadow-xl shadow-black/60"
          style={{ left: tip.left, top: tip.top, width: TIP_WIDTH }}
        >
          <p className="truncate text-sm font-semibold text-(--al-text)">{tip.row.name}</p>
          <p className="mt-0.5 text-(--al-muted)">{planLabel(tip.row.plan)} · {statusLabel(tip.row.status)}</p>
          <p className="mt-2 flex items-start gap-1.5 text-(--al-text)">
            <span aria-hidden="true" className="mt-[5px] h-2 w-2 shrink-0 rounded-[2px]" style={{ backgroundColor: HEALTH_COLOR[tip.row.health] }} />
            <span>{tip.row.reasons.length > 0 ? healthReasonLabel(tip.row.reasons[0]) : HEALTH_LABELS[tip.row.health]}</span>
          </p>
          <p className="mt-1 text-(--al-muted)">Last new post: {lastPostLabel(tip.row).toLowerCase()}</p>
          <p className="mt-1 text-(--al-faint)">{formatInt(tip.row.posts30d)} new posts in 30 days</p>
        </div>
      )}
    </section>
  );
}
