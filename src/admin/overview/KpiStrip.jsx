import { ArrowDownRight } from 'lucide-react';
import { SCOPE_NOUNS } from '../lib/account-insights.js';
import { formatInt, plural } from './format.js';

const HEADINGS = { paying: 'Paying dealers', past_due: 'Past-due accounts', trialing: 'Trial accounts', all: 'Accounts' };

// One container split by hairlines. Every figure is a sum over the rows in the current scope,
// so the cells always agree with each other and with the list below.
export default function KpiStrip({ summary, scope, loading, onShowQuiet, onShowAttention }) {
  const planMix = summary.planMix.map((item) => `${item.label} ${formatInt(item.count)}`).join(' · ');
  const cells = [
    {
      key: 'total',
      label: HEADINGS[scope] || 'Accounts',
      value: formatInt(summary.total),
      caption: planMix || `No ${SCOPE_NOUNS[scope] || 'accounts'} yet`,
    },
    {
      key: 'quiet',
      label: 'Quiet 7+ days',
      value: formatInt(summary.quiet7plus),
      caption: summary.dormant > 0
        ? `${formatInt(summary.dormant)} with no new post in 30+ days`
        : `${formatInt(summary.postedIn7d)} posted in the last 7 days`,
      lead: true,
      onClick: summary.quiet7plus > 0 ? onShowQuiet : undefined,
      hint: 'Show accounts with no new post in 7 or more days',
    },
    {
      key: 'attention',
      label: 'Need attention',
      value: formatInt(summary.needAttention),
      caption: `${formatInt(summary.watch)} more to watch`,
      onClick: summary.needAttention > 0 ? onShowAttention : undefined,
      hint: 'Show accounts whose health is red',
    },
    {
      key: 'posts',
      label: 'New posts, 7 days',
      value: formatInt(summary.posts7d),
      caption: `${formatInt(summary.posts30d)} in 30 days`,
    },
    {
      key: 'seats',
      label: 'Posting users',
      value: formatInt(summary.seatsOccupied),
      suffix: `of ${formatInt(summary.seatsPurchased)} paid ${plural(summary.seatsPurchased, 'seat')}`,
      caption: summary.repSeats > 0
        ? `${formatInt(summary.repSeatsActive7d)} of ${formatInt(summary.repSeats)} rep seats posted in 7 days`
        : 'No rep seats assigned',
    },
  ];

  return (
    <div className="grid grid-cols-2 gap-px overflow-hidden rounded-[20px] bg-(--al-border) lg:grid-cols-5">
      {cells.map((cell, index) => {
        const body = (
          <>
            <span className="flex items-center justify-between gap-2 text-sm text-(--al-muted)">
              <span className="min-w-0 truncate">{cell.label}</span>
              {cell.onClick && <ArrowDownRight size={14} aria-hidden="true" className="shrink-0 text-(--al-faint)" />}
            </span>
            {loading ? (
              <span className={`mt-2 block w-20 rounded-md bg-(--al-raised) ${cell.lead ? 'h-9' : 'h-8'}`} />
            ) : (
              <span className={`mt-1.5 flex items-baseline gap-2 font-semibold tracking-tight text-(--al-text) ${cell.lead ? 'text-[32px] leading-9' : 'text-2xl leading-8'}`}>
                {cell.value}
                {cell.suffix && <span className="min-w-0 truncate text-sm font-normal tracking-normal text-(--al-faint)">{cell.suffix}</span>}
              </span>
            )}
            <span className="mt-1 block text-[13px] leading-[18px] text-(--al-faint)">
              {loading ? '\u00a0' : cell.caption}
            </span>
          </>
        );
        // flex-col + justify-start: a <button> would otherwise centre its content vertically.
        const base = `flex min-w-0 flex-col justify-start bg-(--al-surface) px-[22px] py-4 text-left ${index === cells.length - 1 ? 'col-span-2 lg:col-span-1' : ''}`;
        return cell.onClick ? (
          <button
            key={cell.key}
            type="button"
            onClick={cell.onClick}
            title={cell.hint}
            className={`${base} transition-colors hover:bg-(--al-raised) focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/70`}
          >
            {body}
          </button>
        ) : (
          <div key={cell.key} className={base}>{body}</div>
        );
      })}
    </div>
  );
}
