import { useEffect, useMemo, useRef, useState } from 'react';
import { recentDays } from '../lib/posting-trend.js';
import { formatInt, longDay, niceCeiling, shortDay, signedPercent } from './format.js';

const RANGES = [30, 90];
const MIN_PLOT_HEIGHT = 104;
const TOP_PAD = 8;
const AXIS_BAND = 22;
const Y_LANE = 40;
const RIGHT_PAD = 2;
const MIN_CHART_HEIGHT = TOP_PAD + MIN_PLOT_HEIGHT + AXIS_BAND;

function useMeasuredSize() {
  const ref = useRef(null);
  const [size, setSize] = useState({ width: 0, height: 0 });
  useEffect(() => {
    const element = ref.current;
    if (!element || typeof ResizeObserver === 'undefined') return undefined;
    const observer = new ResizeObserver((entries) => {
      const box = entries[0].contentRect;
      setSize({ width: Math.round(box.width), height: Math.round(box.height) });
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  return [ref, size];
}

// Rounded at the data end, square on the baseline.
function columnPath(x, baseline, width, height) {
  if (height <= 0) return '';
  const radius = Math.min(4, width / 2, height);
  const top = baseline - height;
  return [
    `M${x},${baseline}`,
    `V${top + radius}`,
    `Q${x},${top} ${x + radius},${top}`,
    `H${x + width - radius}`,
    `Q${x + width},${top} ${x + width},${top + radius}`,
    `V${baseline}`,
    'Z',
  ].join(' ');
}

function Change({ change, days }) {
  if (!change) return <span className="text-[13px] text-(--al-faint)">Not enough history yet</span>;
  const pct = signedPercent(change.pct);
  const tone = change.abs > 0 ? 'text-(--al-good)' : change.abs < 0 ? 'text-(--al-bad)' : 'text-(--al-faint)';
  const text = pct || (change.abs > 0 ? `+${formatInt(change.abs)} (new)` : '0%');
  return (
    <span className="text-[13px] text-(--al-faint)">
      <span className={tone}>{text}</span> vs prior {days} days
    </span>
  );
}

// With no trend to read from, a figure is a grey dash: a printed 0 would claim nobody posted.
function Figure({ label, value, children, loading, missing }) {
  return (
    <div className="min-w-0">
      <p className="truncate text-[13px] text-(--al-muted)">{label}</p>
      {loading
        ? <span className="mt-1 block h-6 w-14 rounded-md bg-(--al-raised)" />
        : missing
          ? <p className="mt-0.5 text-xl leading-7 text-(--al-faint)" aria-label="Not available">-</p>
          : <p className="mt-0.5 text-xl font-semibold leading-7 tracking-tight text-(--al-text)">{value}</p>}
      {children && <p className={`leading-[18px] ${loading || missing ? 'invisible' : ''}`}>{children}</p>}
    </div>
  );
}

export default function PostingTrendCard({ trend, loading, error, onOpenMonitor }) {
  const [range, setRange] = useState(30);
  const [hover, setHover] = useState(-1);
  const [chartRef, size] = useMeasuredSize();
  const { width } = size;

  const days = useMemo(() => (trend?.available ? recentDays(trend, range) : []), [range, trend]);
  const peak = days.reduce((max, day) => Math.max(max, day.total), 0);
  const axisMax = niceCeiling(peak);
  const chartHeight = Math.max(MIN_CHART_HEIGHT, size.height);
  const plotHeight = chartHeight - TOP_PAD - AXIS_BAND;
  const plotWidth = Math.max(0, width - Y_LANE - RIGHT_PAD);
  const slot = days.length > 0 ? plotWidth / days.length : 0;
  const barWidth = Math.max(1.5, Math.min(24, slot - 2));
  const baseline = TOP_PAD + plotHeight;
  const ticks = [0, axisMax / 2, axisMax];
  const labelIndexes = days.length > 0
    ? [...new Set([0, Math.round((days.length - 1) / 3), Math.round(((days.length - 1) * 2) / 3), days.length - 1])]
    : [];
  const hovered = hover >= 0 && hover < days.length ? days[hover] : null;
  const pending = loading && !trend;
  const unavailable = !pending && !trend?.available;

  return (
    <section aria-labelledby="posting-trend-title" className="flex min-w-0 flex-col rounded-[20px] bg-(--al-surface) p-[22px]">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 id="posting-trend-title" className="text-base font-semibold text-(--al-text)">New posts</h2>
          <p className="mt-0.5 text-sm text-(--al-faint)">Every account, per dealer-local day</p>
        </div>
        <div role="group" aria-label="Chart range" className="flex shrink-0 rounded-full bg-(--al-raised) p-0.5">
          {RANGES.map((option) => (
            <button
              key={option}
              type="button"
              aria-pressed={range === option}
              onClick={() => { setRange(option); setHover(-1); }}
              className={`rounded-full px-2.5 py-1 text-[13px] transition-colors focus-visible:outline-2 focus-visible:outline-white/70 ${range === option ? 'bg-(--al-text) font-medium text-black' : 'text-(--al-muted) hover:text-(--al-text)'}`}
            >
              {option} days
            </button>
          ))}
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
        <Figure label="Today so far" value={formatInt(trend?.today)} loading={pending} missing={unavailable} />
        <Figure label="Yesterday" value={formatInt(trend?.yesterday)} loading={pending} missing={unavailable} />
        <Figure label="7 days to yesterday" value={formatInt(trend?.last7)} loading={pending} missing={unavailable}>
          <Change change={trend?.change7} days={7} />
        </Figure>
        <Figure label="30 days to yesterday" value={formatInt(trend?.last30)} loading={pending} missing={unavailable}>
          <Change change={trend?.change30} days={30} />
        </Figure>
      </div>

      <div ref={chartRef} className="relative mt-4 min-w-0 flex-1" style={{ minHeight: MIN_CHART_HEIGHT }}>
        {pending ? (
          <div className="absolute inset-x-0 bottom-[22px] top-2 rounded-lg bg-(--al-raised)" />
        ) : unavailable ? (
          <p className="absolute inset-x-0 bottom-[22px] top-2 flex items-center justify-center rounded-lg border border-dashed border-(--al-control) px-4 text-center text-sm text-(--al-muted)">
            {error || 'The cloud returned no metered post history for this window.'}
          </p>
        ) : width > 0 && (
          <>
            <svg width={width} height={chartHeight} role="img" aria-label={`New posts per day for the last ${range} days. Peak ${formatInt(peak)} in a day.`} className="absolute inset-0 block">
              {ticks.map((tick, index) => {
                const y = baseline - (tick / axisMax) * plotHeight;
                return (
                  <g key={tick}>
                    <line x1={Y_LANE} x2={width - RIGHT_PAD} y1={y} y2={y} stroke={index === 0 ? 'var(--al-control)' : 'var(--al-border)'} strokeWidth="1" />
                    <text x={Y_LANE - 8} y={y + 4} textAnchor="end" fontSize="12" fill="var(--al-faint)">
                      {formatInt(tick)}
                    </text>
                  </g>
                );
              })}
              {days.map((day, index) => {
                const height = (day.total / axisMax) * plotHeight;
                const x = Y_LANE + index * slot + (slot - barWidth) / 2;
                return (
                  <path
                    key={day.key}
                    d={columnPath(x, baseline, barWidth, Math.max(day.total > 0 ? 1.5 : 0, height))}
                    fill={hover === index ? '#84b9f3' : 'var(--al-data)'}
                    opacity={day.isToday && hover !== index ? 0.5 : 1}
                  />
                );
              })}
              {labelIndexes.map((index, position) => (
                <text
                  key={days[index].key}
                  x={Y_LANE + index * slot + slot / 2}
                  y={baseline + 17}
                  textAnchor={position === 0 ? 'start' : position === labelIndexes.length - 1 ? 'end' : 'middle'}
                  fontSize="12"
                  fill="var(--al-faint)"
                >
                  {days[index].isToday ? 'Today' : shortDay(days[index].key)}
                </text>
              ))}
              {days.map((day, index) => (
                <rect
                  key={`hit-${day.key}`}
                  x={Y_LANE + index * slot}
                  y={0}
                  width={slot}
                  height={baseline}
                  fill="transparent"
                  onPointerEnter={() => setHover(index)}
                  onPointerMove={() => setHover(index)}
                  onPointerLeave={() => setHover((current) => (current === index ? -1 : current))}
                />
              ))}
            </svg>
            {hovered && (
              <div
                className="pointer-events-none absolute top-0 z-10 -translate-y-full whitespace-nowrap rounded-lg border border-(--al-control) bg-(--al-raised) px-2.5 py-1.5 text-[13px] shadow-lg shadow-black/60"
                style={{ left: Math.max(0, Math.min(Y_LANE + hover * slot + slot / 2 - 70, width - 150)) }}
              >
                <span className="font-semibold text-(--al-text)">{formatInt(hovered.total)}</span>
                <span className="text-(--al-muted)"> new {hovered.total === 1 ? 'post' : 'posts'}{hovered.isToday ? ' so far' : ''}</span>
                <span className="block text-(--al-faint)">{hovered.isToday ? 'Today' : longDay(hovered.key)}</span>
              </div>
            )}
          </>
        )}
        {!pending && !unavailable && (
          <table className="sr-only">
            <caption>New posts per day, last {range} days</caption>
            <thead><tr><th scope="col">Day</th><th scope="col" className="text-right">New posts</th></tr></thead>
            <tbody>
              {days.map((day) => (
                <tr key={day.key}><th scope="row">{longDay(day.key)}</th><td className="text-right tabular-nums">{day.total}</td></tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <div className="pt-3">
        <button
          type="button"
          onClick={onOpenMonitor}
          className="text-sm text-(--al-muted) underline decoration-(--al-control) underline-offset-4 transition-colors hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70"
        >
          Open the posting monitor
        </button>
      </div>
    </section>
  );
}
