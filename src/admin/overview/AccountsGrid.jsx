import { ArrowDown, ArrowUp, ChevronDown, ChevronRight, Download, Flag, X } from 'lucide-react';
import { HEALTH_COLOR } from '../console-theme.js';
import { healthReasonLabel } from '../lib/analytics-format.js';
import {
  HEALTH_LABELS,
  SORT_OPTIONS,
  UNASSIGNED_OWNER,
  planLabel,
  statusLabel,
} from '../lib/account-insights.js';
import { dialablePhone } from '../lib/support-adjustments.js';
import { formatInt, lastPostLabel, plural, relativeTime } from './format.js';

// Account | Health | New posts | Last new post | Signals | Owner and contact | chevron
const GRID = '@4xl:grid-cols-[minmax(0,1.35fr)_minmax(0,1.1fr)_84px_124px_minmax(0,1.05fr)_minmax(216px,1.2fr)_20px]';
const CONTROL = 'h-9 rounded-full border border-(--al-control) bg-(--al-surface) px-3 text-sm text-(--al-text) outline-none transition-colors hover:border-(--al-faint) focus-visible:outline-2 focus-visible:outline-white/70';

const COLUMNS = [
  { label: 'Account', sortKey: 'name' },
  { label: 'Health', sortKey: 'priority' },
  { label: 'New posts', sortKey: 'posts7d', numeric: true },
  { label: 'Last new post', sortKey: 'lastPost' },
  { label: 'Signals' },
  { label: 'Owner and contact' },
];

// Exceptions first; what is fine is left unsaid. Amber only: red is kept for the health mark.
function signalTokens(row) {
  const tokens = [];
  if (!row.fbConnected) tokens.push({ flagged: true, label: 'Facebook off' });
  if (row.feedHealth === 'failing') tokens.push({ flagged: true, label: 'Feed failing' });
  else if (row.feedSyncStale) tokens.push({ flagged: true, label: 'Sync stale' });
  if (row.failedPosts) tokens.push({ flagged: true, label: 'Failed posts' });
  if (row.outdatedVersion) tokens.push({ flagged: true, label: 'Update app' });
  if (row.openTickets > 0) tokens.push({ flagged: true, label: `${row.openTickets} ${plural(row.openTickets, 'ticket')}` });
  if (row.autoPilotOn) tokens.push({ flagged: false, label: 'AutoPilot' });
  return tokens;
}

function SortHeader({ column, sort, onSort }) {
  const active = column.sortKey && sort.key === column.sortKey;
  const align = column.numeric ? 'justify-end text-right' : '';
  if (!column.sortKey) return <span className={`min-w-0 truncate ${align}`}>{column.label}</span>;
  return (
    <button
      type="button"
      onClick={() => onSort(column.sortKey)}
      aria-label={`Sort by ${column.label}`}
      className={`flex min-w-0 items-center gap-1 rounded-sm text-left transition-colors hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70 ${align} ${active ? 'text-(--al-text)' : ''}`}
    >
      <span className="min-w-0 truncate">{column.label}</span>
      {active && (sort.dir === 'desc'
        ? <ArrowDown size={12} aria-hidden="true" className="shrink-0" />
        : <ArrowUp size={12} aria-hidden="true" className="shrink-0" />)}
    </button>
  );
}

function CellLabel({ children }) {
  return <span className="mb-0.5 block text-[13px] text-(--al-faint) @4xl:hidden">{children}</span>;
}

function contactLine(matchedUsers) {
  const user = Array.isArray(matchedUsers) ? matchedUsers[0] : null;
  if (!user) return '';
  return [user.displayName || user.username, user.email].filter(Boolean).join(' · ');
}

export default function AccountsGrid({
  rows,
  matchCount,
  scopeTotal,
  noun,
  searching = false,
  loading,
  error,
  onDismissError,
  filtered,
  chips,
  onRemoveChip,
  onClear,
  sort,
  onSort,
  onSortChange,
  ownerItems,
  ownerValue,
  onOwner,
  visibleCount,
  onShowMore,
  onShowAll,
  expandedOrgId,
  onToggle,
  renderExpanded,
  followUpPendingId,
  onFollowUp,
  matchedUsers,
  onExport,
  now,
}) {
  const visible = rows.slice(0, visibleCount);
  const remaining = rows.length - visible.length;
  // An account opened from the health map is listed first even when it is outside the filters.
  const opened = rows.length - matchCount;

  return (
    <section aria-labelledby="accounts-title" className="@container min-w-0 rounded-[20px] bg-(--al-surface)">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-3 px-[22px] pt-[22px]">
        <h2 id="accounts-title" className="text-base font-semibold text-(--al-text)">Accounts</h2>
        <p className="text-sm tabular-nums text-(--al-muted)" aria-live="polite">
          {loading && rows.length === 0
            ? 'Loading'
            : filtered
              ? `${formatInt(matchCount)} of ${formatInt(scopeTotal)} ${noun}${searching ? ' (a search covers every account)' : ''}${opened > 0 ? ', plus the account you opened' : ''}`
              : `${formatInt(scopeTotal)} ${noun}`}
        </p>
        <div className="ml-auto flex flex-wrap items-center gap-2">
          <label className="sr-only" htmlFor="accounts-owner">Filter by CS owner</label>
          <select id="accounts-owner" value={ownerValue} onChange={(event) => onOwner(event.target.value)} className={CONTROL}>
            <option value="">Any owner</option>
            {ownerItems.map((item) => (
              <option key={item.value} value={item.value}>
                {item.value === UNASSIGNED_OWNER ? 'Unassigned' : item.label} ({formatInt(item.count)})
              </option>
            ))}
          </select>
          <label className="sr-only" htmlFor="accounts-sort">Sort accounts by</label>
          <select
            id="accounts-sort"
            value={sort.key}
            onChange={(event) => onSortChange(event.target.value)}
            className={CONTROL}
          >
            {SORT_OPTIONS.map((option) => <option key={option.key} value={option.key}>{option.label}</option>)}
          </select>
          <button
            type="button"
            onClick={() => onSort(sort.key)}
            aria-label={sort.dir === 'desc' ? 'Sorted descending. Switch to ascending.' : 'Sorted ascending. Switch to descending.'}
            title={sort.dir === 'desc' ? 'Descending' : 'Ascending'}
            className={`${CONTROL} inline-flex w-9 items-center justify-center px-0`}
          >
            {sort.dir === 'desc' ? <ArrowDown size={15} aria-hidden="true" /> : <ArrowUp size={15} aria-hidden="true" />}
          </button>
          <button type="button" onClick={onExport} disabled={matchCount === 0} className={`${CONTROL} inline-flex items-center gap-2 disabled:cursor-not-allowed disabled:text-(--al-faint)`}>
            <Download size={14} aria-hidden="true" /> Export CSV
          </button>
        </div>
      </div>

      {chips.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 px-[22px] pt-3">
          {chips.map((chip) => (
            <span key={chip.id} className="inline-flex h-7 max-w-full items-center gap-1 rounded-full bg-(--al-raised) pl-3 pr-1 text-sm text-(--al-text)">
              <span className="min-w-0 truncate">{chip.label}</span>
              <button
                type="button"
                onClick={() => onRemoveChip(chip)}
                aria-label={`Remove filter: ${chip.label}`}
                className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full text-(--al-muted) hover:bg-(--al-active) hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70"
              >
                <X size={12} aria-hidden="true" />
              </button>
            </span>
          ))}
          <button type="button" onClick={onClear} className="text-sm text-(--al-muted) underline decoration-(--al-control) underline-offset-4 hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70">
            Clear all
          </button>
        </div>
      )}

      {error && (
        <p role="alert" className="mx-[22px] mt-4 rounded-xl bg-(--al-raised) px-4 py-3 text-sm text-(--al-text)">
          <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-[2px] bg-(--al-bad)" />
          {error}{' '}
          <button type="button" onClick={onDismissError} className="underline decoration-(--al-control) underline-offset-4 hover:text-(--al-text)">Dismiss</button>
        </p>
      )}

      <div className={`sticky top-16 z-10 mt-4 hidden gap-4 bg-(--al-surface) px-[22px] py-2 text-xs text-(--al-faint) @4xl:grid ${GRID}`}>
        {COLUMNS.map((column) => <SortHeader key={column.label} column={column} sort={sort} onSort={onSort} />)}
        <span className="sr-only">Details</span>
      </div>

      <div className="mt-2 @4xl:mt-0">
        {loading && rows.length === 0 ? (
          Array.from({ length: 6 }, (_, index) => (
            <div key={index} className="flex items-center gap-4 border-t border-(--al-rule) px-[22px] py-4">
              <span className="h-9 flex-[1.5] rounded-md bg-(--al-raised)" />
              <span className="hidden h-9 flex-1 rounded-md bg-(--al-raised) @3xl:block" />
              <span className="hidden h-9 flex-1 rounded-md bg-(--al-raised) @4xl:block" />
            </div>
          ))
        ) : rows.length === 0 ? (
          <div className="border-t border-(--al-rule) px-[22px] py-12 text-center">
            <p className="text-sm text-(--al-text)">No {noun} match these filters.</p>
            {filtered && (
              <button type="button" onClick={onClear} className="mt-2 text-sm text-(--al-muted) underline decoration-(--al-control) underline-offset-4 hover:text-(--al-text)">
                Clear the filters
              </button>
            )}
          </div>
        ) : (
          visible.map((row) => {
            const expanded = expandedOrgId === row.orgId;
            const tokens = signalTokens(row);
            const shownTokens = tokens.slice(0, 2);
            const dial = dialablePhone(row.phone);
            const matched = contactLine(matchedUsers?.get(row.orgId));
            const reasons = row.reasons.map(healthReasonLabel);
            const followUpBusy = followUpPendingId === row.orgId;
            return (
              <div key={row.orgId} className={`border-t border-(--al-rule) ${expanded ? 'bg-(--al-raised)' : ''}`}>
                <div
                  onClick={() => onToggle(row)}
                  className={`relative grid cursor-pointer grid-cols-2 gap-x-4 gap-y-3 px-[22px] py-3.5 pr-12 text-sm transition-colors hover:bg-(--al-raised) @2xl:grid-cols-4 @4xl:items-center @4xl:pr-[22px] ${GRID}`}
                >
                  <div className="col-span-2 min-w-0 @4xl:col-span-1">
                    <button
                      type="button"
                      aria-expanded={expanded}
                      onClick={(event) => { event.stopPropagation(); onToggle(row); }}
                      className="block max-w-full truncate rounded-sm text-left text-sm font-medium text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70"
                      title={row.name}
                    >
                      {row.name}
                    </button>
                    <p className="mt-0.5 flex min-w-0 items-center gap-1.5 text-[13px] text-(--al-faint)">
                      <span className="shrink-0 text-(--al-muted)">{planLabel(row.plan)}</span>
                      {row.status !== 'active' && (
                        <span className="shrink-0 whitespace-nowrap rounded-full bg-(--al-active) px-1.5 py-px text-xs text-(--al-text)">{statusLabel(row.status)}</span>
                      )}
                      <span className="min-w-0 truncate" title={row.slug || row.orgId}>{row.slug || row.orgId}</span>
                    </p>
                    {matched && <p className="mt-0.5 truncate text-[13px] text-(--al-muted)" title={matched}>Matched user: {matched}</p>}
                  </div>

                  <div className="col-span-2 min-w-0 @4xl:col-span-1">
                    <p className="flex items-center gap-2 text-(--al-text)">
                      <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-[3px]" style={{ backgroundColor: HEALTH_COLOR[row.health] }} />
                      {HEALTH_LABELS[row.health]}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-(--al-faint)" title={reasons.join('\n') || undefined}>
                      {reasons.length === 0 ? 'No flags' : reasons[0]}
                      {reasons.length > 1 && <span className="text-(--al-muted)"> +{reasons.length - 1} more</span>}
                    </p>
                  </div>

                  <div className="min-w-0 @4xl:text-right">
                    <CellLabel>New posts, 7 days</CellLabel>
                    <p className="tabular-nums text-(--al-text)">{formatInt(row.posts7d)}</p>
                    <p className="mt-0.5 text-[13px] tabular-nums text-(--al-faint)">{formatInt(row.posts30d)} in 30d</p>
                  </div>

                  <div className="min-w-0">
                    <CellLabel>Last new post</CellLabel>
                    <p className={`truncate ${row.quietDays === null ? 'text-(--al-muted)' : 'text-(--al-text)'}`}>{lastPostLabel(row)}</p>
                    <p className="mt-0.5 truncate text-[13px] text-(--al-faint)" title="Last Facebook activity of any kind in the past 30 days: a post, renewal or update">
                      {row.lastActivityAt ? `Facebook ${relativeTime(row.lastActivityAt, now)}` : 'Facebook: none'}
                    </p>
                  </div>

                  <div className="col-span-2 min-w-0 @4xl:col-span-1">
                    <p className="truncate" title={tokens.map((token) => token.label).join(', ') || undefined}>
                      {shownTokens.length === 0 && <span className="text-(--al-faint)">Nothing flagged</span>}
                      {shownTokens.map((token, tokenIndex) => (
                        <span key={token.label} className={`${tokenIndex > 0 ? 'ml-3' : ''} ${token.flagged ? 'text-(--al-text)' : 'text-(--al-muted)'}`}>
                          {token.flagged && <span aria-hidden="true" className="mr-1.5 inline-block h-1.5 w-1.5 rounded-full bg-(--al-warn) align-middle" />}
                          {token.label}
                        </span>
                      ))}
                      {tokens.length > shownTokens.length && <span className="ml-2 text-(--al-faint)">+{tokens.length - shownTokens.length}</span>}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-(--al-faint)">
                      {row.seatTotal > 0 ? `${formatInt(row.seatActive7d)} of ${formatInt(row.seatTotal)} reps active` : 'No rep seats'}
                      {row.appVersion ? ` · v${row.appVersion.replace(/^v/i, '')}` : ' · version unknown'}
                    </p>
                  </div>

                  <div className="col-span-2 flex min-w-0 items-center gap-2 @2xl:col-span-4 @4xl:col-span-1">
                    <div className="min-w-0 flex-1">
                      <p className={`truncate ${row.csOwner ? 'text-(--al-text)' : 'text-(--al-faint)'}`} title={row.csOwner || 'No CS owner assigned'}>
                        {row.csOwner || 'Unassigned'}
                      </p>
                      <p className="mt-0.5 flex min-w-0 items-center gap-2 text-[13px] text-(--al-faint)">
                        {dial ? (
                          <>
                            <span className="shrink-0 whitespace-nowrap">{row.phone}</span>
                            <a href={`tel:${dial}`} onClick={(event) => event.stopPropagation()} aria-label={`Call ${row.name}`} className="shrink-0 text-(--al-muted) underline decoration-(--al-control) underline-offset-2 hover:text-(--al-text)">Call</a>
                            <a href={`sms:${dial}`} onClick={(event) => event.stopPropagation()} aria-label={`Text ${row.name}`} className="shrink-0 text-(--al-muted) underline decoration-(--al-control) underline-offset-2 hover:text-(--al-text)">Text</a>
                          </>
                        ) : 'No phone on file'}
                      </p>
                    </div>
                    <button
                      type="button"
                      aria-pressed={row.followUp}
                      aria-label={`${row.followUp ? 'Remove the' : 'Add a'} follow-up flag for ${row.name}`}
                      title={row.followUp ? 'Flagged for follow-up. Click to clear.' : 'Flag for follow-up'}
                      disabled={followUpBusy}
                      onClick={(event) => { event.stopPropagation(); onFollowUp(row, !row.followUp); }}
                      className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-(--al-active) focus-visible:outline-2 focus-visible:outline-white/70 disabled:cursor-wait disabled:opacity-50 ${row.followUp ? 'text-(--al-warn)' : 'text-(--al-faint) hover:text-(--al-text)'}`}
                    >
                      <Flag size={15} aria-hidden="true" className={row.followUp ? 'fill-current' : ''} />
                    </button>
                  </div>

                  <span aria-hidden="true" className="absolute right-[22px] top-4 text-(--al-faint) @4xl:static @4xl:justify-self-end">
                    {expanded ? <ChevronDown size={16} className="text-(--al-text)" /> : <ChevronRight size={16} />}
                  </span>
                </div>
                {expanded && <div className="min-w-0 bg-[#080808]">{renderExpanded(row)}</div>}
              </div>
            );
          })
        )}
      </div>

      {rows.length > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-(--al-rule) px-[22px] py-4 text-sm text-(--al-muted)">
          <span className="tabular-nums">
            Showing {formatInt(Math.max(0, visible.length - opened))} of {formatInt(matchCount)}
          </span>
          {remaining > 0 && (
            <span className="flex items-center gap-2">
              <button type="button" onClick={onShowMore} className={CONTROL}>
                Show {formatInt(Math.min(50, remaining))} more
              </button>
              {remaining > 50 && (
                <button type="button" onClick={onShowAll} className="text-(--al-muted) underline decoration-(--al-control) underline-offset-4 hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70">
                  Show all {formatInt(rows.length)}
                </button>
              )}
            </span>
          )}
        </div>
      )}
    </section>
  );
}
