import { useState } from 'react';
import { Check } from 'lucide-react';
import { formatInt } from './format.js';

// A breakdown that is also a filter: each row's fill is its bar, and clicking the row narrows
// every other block on the screen to it. Counts are passed in already computed against the
// other active filters, so a row's number is what the list will show if you pick it.
export default function FacetCard({
  title,
  caption,
  items,
  max,
  onToggle,
  limit = 6,
  rank = false,
  hideEmpty = false,
  loading = false,
  emptyText = 'Nothing to show in this view.',
  tabs,
  activeTab,
  onTab,
}) {
  const [expanded, setExpanded] = useState(false);
  const present = rank || hideEmpty ? items.filter((item) => item.count > 0 || item.selected) : items;
  const ordered = rank ? [...present].sort((left, right) => right.count - left.count) : present;
  const visible = expanded ? ordered : ordered.filter((item, index) => index < limit || item.selected);
  const hidden = ordered.length - visible.length;
  const scale = Math.max(1, max);

  return (
    <section className="min-w-0 bg-(--al-surface) p-[22px]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-base font-semibold text-(--al-text)">{title}</h2>
          {caption && <p className="mt-0.5 text-sm text-(--al-faint)">{caption}</p>}
        </div>
        {tabs && (
          <div role="group" aria-label={`${title} breakdown`} className="flex shrink-0 rounded-full bg-(--al-raised) p-0.5">
            {tabs.map((tab) => (
              <button
                key={tab.value}
                type="button"
                aria-pressed={activeTab === tab.value}
                onClick={() => onTab(tab.value)}
                className={`rounded-full px-2.5 py-1 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-white/70 ${activeTab === tab.value ? 'bg-(--al-text) font-medium text-black' : 'text-(--al-muted) hover:text-(--al-text)'}`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        )}
      </div>

      <ul className="mt-4 space-y-0.5">
        {loading ? (
          Array.from({ length: 4 }, (_, index) => (
            <li key={index} className="h-8 rounded-lg bg-(--al-raised)" style={{ width: `${88 - index * 17}%` }} />
          ))
        ) : visible.length === 0 ? (
          <li className="flex h-10 items-center rounded-lg border border-dashed border-(--al-control) px-3 text-sm text-(--al-muted)">{emptyText}</li>
        ) : (
          visible.map((item) => {
            const empty = item.count === 0 && !item.selected;
            return (
              <li key={item.value}>
                <button
                  type="button"
                  aria-pressed={item.selected}
                  disabled={empty}
                  onClick={() => onToggle(item.value)}
                  title={item.selected ? `Remove filter: ${item.label}` : `Filter to: ${item.label}`}
                  className="group relative flex h-8 w-full items-center gap-2 overflow-hidden rounded-lg px-2.5 text-left text-sm focus-visible:outline-2 focus-visible:outline-white/70 disabled:cursor-default"
                >
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 left-0 rounded-lg transition-colors ${item.selected ? 'bg-(--al-data)/40' : 'bg-(--al-raised) group-hover:bg-(--al-active)'}`}
                    style={{ width: item.count > 0 ? `${Math.max(2, (item.count / scale) * 100)}%` : 0 }}
                  />
                  {item.selected && <Check size={13} aria-hidden="true" className="relative shrink-0 text-(--al-text)" />}
                  <span className={`relative min-w-0 flex-1 truncate ${item.selected ? 'font-medium text-(--al-text)' : empty ? 'text-(--al-faint)' : 'text-(--al-muted) group-hover:text-(--al-text)'}`}>
                    {item.label}
                  </span>
                  <span className={`relative shrink-0 tabular-nums ${empty ? 'text-(--al-faint)' : 'text-(--al-text)'}`}>{formatInt(item.count)}</span>
                </button>
              </li>
            );
          })
        )}
      </ul>

      {!loading && (hidden > 0 || expanded) && ordered.length > limit && (
        <button
          type="button"
          onClick={() => setExpanded((current) => !current)}
          className="mt-2 text-sm text-(--al-muted) underline decoration-(--al-control) underline-offset-4 hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70"
        >
          {expanded ? 'Show fewer' : `Show all ${ordered.length}`}
        </button>
      )}
    </section>
  );
}
