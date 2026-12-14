import { lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Loader2, RefreshCw } from 'lucide-react';
import LazySection from './LazySection.jsx';
import AccountsGrid from './overview/AccountsGrid.jsx';
import DealerLot from './overview/DealerLot.jsx';
import FacetCard from './overview/FacetCard.jsx';
import KpiStrip from './overview/KpiStrip.jsx';
import PostingTrendCard from './overview/PostingTrendCard.jsx';
import { clockTime, formatInt, plural } from './overview/format.js';
import { ApiError } from './lib/api.js';
import {
  QUIET_RECENCY,
  SCOPES,
  SCOPE_LABELS,
  SCOPE_NOUNS,
  SORT_OPTIONS,
  accountsToCsv,
  activeFilterChips,
  buildFacets,
  clearFilters,
  decodeViewState,
  effectiveScope,
  encodeViewState,
  filterAccounts,
  hasActiveFilters,
  inScope,
  localDateKey,
  normalizeAccounts,
  scopeCounts,
  sortAccounts,
  summarizeAccounts,
  toggleFilterValue,
} from './lib/account-insights.js';
import {
  OPS_SETUP_NOTE,
  fetchAccount,
  fetchAccountFeedFailures,
  fetchAccountMatches,
  fetchAllAccountFailures,
  fetchAllAccounts,
  fetchAnalyticsMeta,
  fetchFailedPostOrgIds,
  fetchOverview,
  fetchPostingUsage,
  fetchTickets,
  isOpsNotConfigured,
  saveCsMeta,
  saveNote,
} from './lib/analytics.js';
import { buildPostingTrend } from './lib/posting-trend.js';

// The account detail (and the charting library it uses) loads the first time a row is opened.
const AccountDetail = lazy(() => import('./AccountDetailDiagnostics.jsx'));

const EMPTY_FAILURES = { rows: [], total: 0, limit: 1_000, offset: 0, available: false, summary: {} };
const EMPTY_FEED_FAILURES = {
  rows: [],
  available: false,
  summary: { total: 0, windowDays: 30, byCode: {} },
  truncated: false,
};
const EMPTY_DETAIL = {
  account: null,
  tickets: { rows: [], sheetUrl: '' },
  failures: EMPTY_FAILURES,
  feedFailures: EMPTY_FEED_FAILURES,
  error: '',
  failuresError: '',
  feedFailuresError: '',
};
const EMPTY_DATA = {
  rawRows: [],
  total: 0,
  truncated: false,
  overview: null,
  meta: null,
  usage: null,
  usageError: '',
  failedOrgIds: null,
  loadedAt: 0,
};
const EMPTY_MATCH = { q: '', orgIds: null, matchedUsers: new Map() };
const PAGE_SIZE = 50;
// The cloud caches its snapshot for 60 s, so polling faster than that only repeats it.
const REFRESH_MS = 60_000;
// The 90-day posting aggregate is the heaviest read, and the failed-post lookup is one request
// per subscription status. Both move slowly, so they are refetched every few minutes (and on
// Refresh) rather than every minute, which keeps an open tab to a handful of requests a minute.
const SLOW_REFRESH_MS = 5 * 60_000;

function findingFor(scope, summary) {
  const noun = SCOPE_NOUNS[scope] || 'accounts';
  if (summary.total === 0) return `There are no ${noun} yet.`;
  if (summary.quiet7plus === 0) {
    return summary.unstarted > 0
      ? `None of the ${formatInt(summary.total)} ${noun} has gone quiet; ${formatInt(summary.unstarted)} new ${plural(summary.unstarted, 'account has', 'accounts have')} not posted yet.`
      : `All ${formatInt(summary.total)} ${noun} posted a new car in the last 7 days.`;
  }
  const lead = `${formatInt(summary.quiet7plus)} of ${formatInt(summary.total)} ${noun} have not posted a new car in 7 or more days`;
  return summary.dormant > 0
    ? `${lead}, ${formatInt(summary.dormant)} of them in 30 or more.`
    : `${lead}.`;
}

export default function CustomerActivity({
  active = true,
  search = '',
  selectedCandidate = null,
  initialViewState = '',
  onViewStateChange,
  onClearSearch,
  onOpenView,
  onUnauthorized,
}) {
  const [data, setData] = useState(EMPTY_DATA);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');
  const [opsUnavailable, setOpsUnavailable] = useState(false);

  const [view, setView] = useState(() => decodeViewState(initialViewState));
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [facetTab, setFacetTab] = useState('plan');
  const [serverMatch, setServerMatch] = useState(EMPTY_MATCH);
  const [pinnedOrgId, setPinnedOrgId] = useState('');
  const [actionError, setActionError] = useState('');

  const [expandedOrgId, setExpandedOrgId] = useState('');
  const [detail, setDetail] = useState(EMPTY_DETAIL);
  const [detailLoading, setDetailLoading] = useState(false);
  const [failuresLoading, setFailuresLoading] = useState(false);
  const [failureDays, setFailureDays] = useState(30);
  const [feedFailuresLoading, setFeedFailuresLoading] = useState(false);
  const [feedFailureDays, setFeedFailureDays] = useState(30);
  const [writePending, setWritePending] = useState(false);
  const [followUpPendingId, setFollowUpPendingId] = useState('');

  const loadSeq = useRef(0);
  const loadAbortRef = useRef(null);
  const metaRef = useRef(null);
  const usageLoadedAtRef = useRef(0);
  const failedLoadedAtRef = useRef(0);
  const lastLoadAtRef = useRef(0);
  const listRef = useRef(null);
  const detailSeq = useRef(0);
  const failuresSeq = useRef(0);
  const feedFailuresSeq = useRef(0);
  const detailAbortRef = useRef(null);
  const failuresAbortRef = useRef(null);
  const feedFailuresAbortRef = useRef(null);

  const { filters, sort } = view;
  const q = search.trim();

  const handleError = useCallback((err, fallback) => {
    if (err instanceof ApiError && err.status === 401) {
      onUnauthorized?.();
      return 'Your admin session expired.';
    }
    if (isOpsNotConfigured(err)) {
      setOpsUnavailable(true);
      return '';
    }
    if (err?.reason === 'ops_token_rejected') return 'The analytics service token was rejected. Check the matching Worker and cloud secrets.';
    if (err?.reason === 'cloud_unreachable') return 'The analytics service is temporarily unreachable.';
    return fallback;
  }, [onUnauthorized]);

  // One load fills the whole screen: every account row, then the pieces that hang off it.
  // `fresh` (the Refresh button) makes the cloud rebuild its snapshot once; routine loads
  // read the cloud's cached snapshot.
  const load = useCallback(async ({ fresh = false } = {}) => {
    const seq = loadSeq.current + 1;
    loadSeq.current = seq;
    loadAbortRef.current?.abort();
    const controller = new AbortController();
    loadAbortRef.current = controller;
    const { signal } = controller;
    lastLoadAtRef.current = Date.now();
    setRefreshing(true);
    try {
      const accounts = await fetchAllAccounts({ fresh, signal });
      if (loadSeq.current !== seq) return;
      // The rows go on screen now. The trend, failed-post lookup and totals below are slower
      // and must never hold the list back.
      setData((current) => ({
        ...current,
        rawRows: accounts.rows,
        total: accounts.total,
        truncated: accounts.truncated,
        loadedAt: Date.now(),
      }));
      setLoading(false);
      setLoadError('');
      setOpsUnavailable(false);
      const statuses = accounts.rows.map((row) => String(row?.subStatus || 'none').toLowerCase());
      const stamp = accounts.stamp ? { _: accounts.stamp } : {};
      const usageDue = fresh || Date.now() - usageLoadedAtRef.current > SLOW_REFRESH_MS;
      const failedDue = fresh || Date.now() - failedLoadedAtRef.current > SLOW_REFRESH_MS;
      const [overviewResult, metaResult, usageResult, failedResult] = await Promise.allSettled([
        fetchOverview(stamp, { signal }),
        metaRef.current ? Promise.resolve(metaRef.current) : fetchAnalyticsMeta({ signal }),
        usageDue ? fetchPostingUsage({ signal }) : Promise.resolve(undefined),
        failedDue ? fetchFailedPostOrgIds(statuses, { signal, stamp: accounts.stamp }) : Promise.resolve(undefined),
      ]);
      if (loadSeq.current !== seq) return;
      if (metaResult.status === 'fulfilled') metaRef.current = metaResult.value;
      if (usageDue && usageResult.status === 'fulfilled') usageLoadedAtRef.current = Date.now();
      if (failedDue && failedResult.status === 'fulfilled') failedLoadedAtRef.current = Date.now();
      setData((current) => ({
        ...current,
        overview: overviewResult.status === 'fulfilled' ? overviewResult.value : current.overview,
        meta: metaResult.status === 'fulfilled' ? metaResult.value : current.meta,
        usage: usageResult.status === 'fulfilled' && usageResult.value !== undefined ? usageResult.value : current.usage,
        usageError: usageResult.status === 'rejected' ? 'The posting trend could not be loaded.' : '',
        failedOrgIds: failedResult.status === 'fulfilled' && failedResult.value !== undefined
          ? failedResult.value
          : current.failedOrgIds,
      }));
    } catch (err) {
      if (loadSeq.current !== seq || err?.name === 'AbortError') return;
      const message = handleError(err, 'Customer accounts could not be loaded.');
      if (message) setLoadError(message);
    } finally {
      if (loadSeq.current === seq) {
        loadAbortRef.current = null;
        setLoading(false);
        setRefreshing(false);
      }
    }
  }, [handleError]);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => { load(); }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [load]);

  useEffect(() => {
    if (!active) return undefined;
    const refreshIfStale = () => {
      // A load in flight (a manual Refresh waiting on the cloud's rebuild) is left alone.
      if (document.hidden || loadAbortRef.current) return;
      if (Date.now() - lastLoadAtRef.current >= REFRESH_MS - 1_000) load();
    };
    // Coming back to the Overview from another tool: catch up at once if the data has aged.
    const catchUpId = window.setTimeout(() => {
      if (lastLoadAtRef.current > 0) refreshIfStale();
    }, 0);
    const intervalId = window.setInterval(refreshIfStale, REFRESH_MS);
    document.addEventListener('visibilitychange', refreshIfStale);
    return () => {
      window.clearTimeout(catchUpId);
      window.clearInterval(intervalId);
      document.removeEventListener('visibilitychange', refreshIfStale);
    };
  }, [active, load]);

  useEffect(() => () => {
    loadAbortRef.current?.abort();
    detailAbortRef.current?.abort();
    failuresAbortRef.current?.abort();
    feedFailuresAbortRef.current?.abort();
  }, []);

  // Users are not part of the account rows, so a search also asks the cloud which accounts
  // have a matching user. Local matches show at once; cloud matches join them when they land.
  useEffect(() => {
    if (q.length < 2) return undefined;
    const controller = new AbortController();
    const timeoutId = window.setTimeout(async () => {
      try {
        const result = await fetchAccountMatches(q, { signal: controller.signal });
        setServerMatch({ q, orgIds: result.orgIds, matchedUsers: result.matchedUsers });
      } catch (err) {
        if (err?.name !== 'AbortError') setServerMatch({ q, orgIds: null, matchedUsers: new Map() });
      }
    }, 250);
    return () => {
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [q]);

  useEffect(() => {
    if (active) onViewStateChange?.(encodeViewState(filters, sort));
  }, [active, filters, onViewStateChange, sort]);

  const rows = useMemo(
    () => normalizeAccounts(data.rawRows, { now: data.loadedAt, failedOrgIds: data.failedOrgIds }),
    [data.failedOrgIds, data.loadedAt, data.rawRows],
  );
  const serverMatches = serverMatch.q === q ? serverMatch.orgIds : null;
  const effectiveFilters = useMemo(() => ({ ...filters, q }), [filters, q]);
  const scopedRows = useMemo(() => rows.filter((row) => inScope(row, filters.scope)), [filters.scope, rows]);
  const summary = useMemo(() => summarizeAccounts(scopedRows), [scopedRows]);
  const counts = useMemo(() => scopeCounts(rows), [rows]);
  const facets = useMemo(
    () => buildFacets(rows, effectiveFilters, { serverMatches, failedPostsKnown: Boolean(data.failedOrgIds) }),
    [data.failedOrgIds, effectiveFilters, rows, serverMatches],
  );
  const filteredRows = useMemo(
    () => filterAccounts(rows, effectiveFilters, { serverMatches }),
    [effectiveFilters, rows, serverMatches],
  );
  const filtered = hasActiveFilters(effectiveFilters);
  const sortedRows = useMemo(() => sortAccounts(filteredRows, sort), [filteredRows, sort]);
  // An account opened from the health map is shown first, whether or not it passes the filters.
  const listRows = useMemo(() => {
    const pinned = pinnedOrgId ? rows.find((row) => row.orgId === pinnedOrgId) : null;
    return pinned ? [pinned, ...sortedRows.filter((row) => row.orgId !== pinnedOrgId)] : sortedRows;
  }, [pinnedOrgId, rows, sortedRows]);
  const listScope = effectiveScope(effectiveFilters);
  const listScopeTotal = listScope === filters.scope ? scopedRows.length : rows.length;
  // The three accounts to phone first: red health, then whoever has gone longest without a post.
  const callQueue = useMemo(
    () => sortAccounts(scopedRows.filter((row) => row.health === 'red' || row.health === 'yellow')).slice(0, 3),
    [scopedRows],
  );
  const matchIds = useMemo(
    () => (filtered ? new Set(filteredRows.map((row) => row.orgId)) : null),
    [filtered, filteredRows],
  );
  const trend = useMemo(
    () => (data.usage ? buildPostingTrend(data.usage, { todayKey: localDateKey(new Date(data.loadedAt)) }) : null),
    [data.loadedAt, data.usage],
  );
  const matchedUsers = useMemo(() => {
    const merged = new Map(serverMatch.q === q ? serverMatch.matchedUsers : []);
    const candidateId = String(selectedCandidate?.orgId || '');
    const candidateUsers = selectedCandidate?.matchedUsers || selectedCandidate?.admins;
    if (candidateId && Array.isArray(candidateUsers) && candidateUsers.length > 0) merged.set(candidateId, candidateUsers);
    return merged;
  }, [q, selectedCandidate, serverMatch]);
  const chips = useMemo(() => {
    const list = activeFilterChips(effectiveFilters);
    return q ? [{ facet: 'q', value: q, label: `Search: ${q}`, id: 'q' }, ...list] : list;
  }, [effectiveFilters, q]);

  const noun = SCOPE_NOUNS[filters.scope] || 'accounts';
  const latestDesktopVersion = data.meta?.latestDesktopVersion;
  const generatedAt = data.overview?.generatedAt ? Date.parse(data.overview.generatedAt) : data.loadedAt;
  const firstLoad = loading && rows.length === 0;
  const failedFirstLoad = Boolean(loadError) && data.loadedAt === 0;

  function updateFilters(change) {
    setView((current) => ({ ...current, filters: typeof change === 'function' ? change(current.filters) : change }));
    setVisibleCount(PAGE_SIZE);
    setPinnedOrgId('');
  }

  function scrollToList() {
    window.requestAnimationFrame(() => listRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  }

  function toggleFacet(facet, value) {
    updateFilters((current) => toggleFilterValue(current, facet, value));
  }

  function removeChip(chip) {
    if (chip.facet === 'q') onClearSearch?.();
    else toggleFacet(chip.facet, chip.value);
  }

  function clearAll() {
    updateFilters((current) => clearFilters(current));
    onClearSearch?.();
  }

  function toggleSort(key) {
    setView((current) => {
      const option = SORT_OPTIONS.find((item) => item.key === key) || SORT_OPTIONS[0];
      const next = current.sort.key === key
        ? { key, dir: current.sort.dir === 'desc' ? 'asc' : 'desc' }
        : { key, dir: option.defaultDir };
      return { ...current, sort: next };
    });
    setVisibleCount(PAGE_SIZE);
  }

  function chooseSort(key) {
    const option = SORT_OPTIONS.find((item) => item.key === key) || SORT_OPTIONS[0];
    setView((current) => ({ ...current, sort: { key: option.key, dir: option.defaultDir } }));
    setVisibleCount(PAGE_SIZE);
  }

  function exportCsv() {
    const blob = new Blob(['\ufeff', accountsToCsv(sortedRows)], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `autolander-${listScope}-accounts-${localDateKey()}.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1_000);
  }

  // A local edit must not be overwritten by a refresh that started before it.
  function patchRow(orgId, patch) {
    loadSeq.current += 1;
    loadAbortRef.current?.abort();
    loadAbortRef.current = null;
    setRefreshing(false);
    setData((current) => ({
      ...current,
      rawRows: current.rawRows.map((row) => (String(row?.orgId || row?.id || '') === orgId ? { ...row, ...patch } : row)),
    }));
  }

  const loadDetail = useCallback(async (
    orgId,
    {
      silent = false,
      failureWindowDays = failureDays,
      feedFailureWindowDays = feedFailureDays,
    } = {},
  ) => {
    const seq = detailSeq.current + 1;
    detailSeq.current = seq;
    detailAbortRef.current?.abort();
    failuresAbortRef.current?.abort();
    feedFailuresAbortRef.current?.abort();
    const detailController = new AbortController();
    const failuresController = new AbortController();
    const feedFailuresController = new AbortController();
    detailAbortRef.current = detailController;
    failuresAbortRef.current = failuresController;
    feedFailuresAbortRef.current = feedFailuresController;
    const failureRequestSeq = failuresSeq.current + 1;
    failuresSeq.current = failureRequestSeq;
    const feedFailureRequestSeq = feedFailuresSeq.current + 1;
    feedFailuresSeq.current = feedFailureRequestSeq;
    if (!silent) setDetailLoading(true);
    setFailuresLoading(true);
    setFeedFailuresLoading(true);
    setDetail((current) => ({
      ...current,
      error: '',
      failuresError: '',
      feedFailuresError: '',
    }));

    const detailPromise = Promise.allSettled([
      fetchAccount(orgId, { signal: detailController.signal }),
      fetchTickets(orgId, { signal: detailController.signal }),
    ]);
    const failuresPromise = Promise.allSettled([
      fetchAllAccountFailures(orgId, {
        days: failureWindowDays,
        limit: 1_000,
        maxRows: 5_000,
        signal: failuresController.signal,
      }),
    ]).then(([result]) => result);
    const feedFailuresPromise = Promise.allSettled([
      fetchAccountFeedFailures(orgId, {
        days: feedFailureWindowDays,
        limit: 200,
        offset: 0,
        signal: feedFailuresController.signal,
      }),
    ]).then(([result]) => result);

    const results = await detailPromise;
    if (detailSeq.current !== seq) return;

    const rejected = results.find((result) => result.status === 'rejected');
    if (rejected) {
      const message = handleError(rejected.reason, 'Some account details could not be loaded.');
      setDetail((current) => ({
        ...current,
        account: results[0].status === 'fulfilled' ? results[0].value : current.account,
        tickets: results[1].status === 'fulfilled' ? results[1].value : current.tickets,
        error: message,
      }));
    } else {
      setDetail((current) => ({
        ...current,
        account: results[0].value,
        tickets: results[1].value,
        error: '',
      }));
      setOpsUnavailable(false);
    }
    setDetailLoading(false);
    if (detailAbortRef.current === detailController) detailAbortRef.current = null;

    const failuresResult = await failuresPromise;
    if (detailSeq.current !== seq) return;

    if (failuresSeq.current === failureRequestSeq) {
      if (failuresResult.status === 'fulfilled') {
        setDetail((current) => ({
          ...current,
          failures: failuresResult.value,
          failuresError: '',
        }));
      } else {
        const message = handleError(failuresResult.reason, 'Could not load failure diagnostics.');
        setDetail((current) => ({ ...current, failuresError: message }));
      }
      setFailuresLoading(false);
      if (failuresAbortRef.current === failuresController) failuresAbortRef.current = null;
    }

    const feedFailuresResult = await feedFailuresPromise;
    if (detailSeq.current !== seq) return;

    if (feedFailuresSeq.current === feedFailureRequestSeq) {
      if (feedFailuresResult.status === 'fulfilled') {
        setDetail((current) => ({
          ...current,
          feedFailures: feedFailuresResult.value,
          feedFailuresError: '',
        }));
      } else {
        const message = handleError(
          feedFailuresResult.reason,
          'Could not load feed failure diagnostics.',
        );
        setDetail((current) => ({ ...current, feedFailuresError: message }));
      }
      setFeedFailuresLoading(false);
      if (feedFailuresAbortRef.current === feedFailuresController) {
        feedFailuresAbortRef.current = null;
      }
    }
  }, [failureDays, feedFailureDays, handleError]);

  function closeDetail() {
    detailSeq.current += 1;
    failuresSeq.current += 1;
    feedFailuresSeq.current += 1;
    detailAbortRef.current?.abort();
    failuresAbortRef.current?.abort();
    feedFailuresAbortRef.current?.abort();
    setExpandedOrgId('');
    setDetail(EMPTY_DETAIL);
    setDetailLoading(false);
    setFailuresLoading(false);
    setFeedFailuresLoading(false);
  }

  function openDetail(orgId) {
    setExpandedOrgId(orgId);
    setFailureDays(30);
    setFeedFailureDays(30);
    setDetail(EMPTY_DETAIL);
    setDetailLoading(true);
    setFailuresLoading(true);
    setFeedFailuresLoading(true);
    loadDetail(orgId, { failureWindowDays: 30, feedFailureWindowDays: 30 });
  }

  function toggleAccount(row) {
    const orgId = String(row.orgId || '');
    if (!orgId) return;
    if (expandedOrgId === orgId) {
      closeDetail();
      if (pinnedOrgId === orgId) setPinnedOrgId('');
      return;
    }
    openDetail(orgId);
  }

  // From the health map: bring that account to the top of the list and open it.
  function openFromLot(row) {
    setPinnedOrgId(row.orgId);
    setVisibleCount(PAGE_SIZE);
    if (expandedOrgId !== row.orgId) openDetail(row.orgId);
    scrollToList();
  }

  async function changeFailureDays(days) {
    if (!expandedOrgId || days === failureDays) return;
    setFailureDays(days);
    setFailuresLoading(true);
    const seq = failuresSeq.current + 1;
    failuresSeq.current = seq;
    failuresAbortRef.current?.abort();
    const controller = new AbortController();
    failuresAbortRef.current = controller;
    setDetail((current) => ({
      ...current,
      failures: {
        ...EMPTY_FAILURES,
        summary: { windowDays: days },
      },
      failuresError: '',
    }));
    try {
      const failures = await fetchAllAccountFailures(
        expandedOrgId,
        { days, limit: 1_000, maxRows: 5_000, signal: controller.signal },
      );
      if (failuresSeq.current === seq) {
        setDetail((current) => ({ ...current, failures, failuresError: '' }));
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (failuresSeq.current === seq) {
        const message = handleError(err, 'Could not load failure diagnostics.');
        setDetail((current) => ({ ...current, failuresError: message }));
      }
    } finally {
      if (failuresAbortRef.current === controller) failuresAbortRef.current = null;
      if (failuresSeq.current === seq) setFailuresLoading(false);
    }
  }

  async function changeFeedFailureDays(days) {
    if (!expandedOrgId || days === feedFailureDays) return;
    setFeedFailureDays(days);
    setFeedFailuresLoading(true);
    const seq = feedFailuresSeq.current + 1;
    feedFailuresSeq.current = seq;
    feedFailuresAbortRef.current?.abort();
    const controller = new AbortController();
    feedFailuresAbortRef.current = controller;
    setDetail((current) => ({
      ...current,
      feedFailures: {
        ...EMPTY_FEED_FAILURES,
        summary: { ...EMPTY_FEED_FAILURES.summary, windowDays: days },
      },
      feedFailuresError: '',
    }));
    try {
      const feedFailures = await fetchAccountFeedFailures(
        expandedOrgId,
        { days, limit: 200, offset: 0, signal: controller.signal },
      );
      if (feedFailuresSeq.current === seq) {
        setDetail((current) => ({ ...current, feedFailures, feedFailuresError: '' }));
      }
    } catch (err) {
      if (err?.name === 'AbortError') return;
      if (feedFailuresSeq.current === seq) {
        const message = handleError(err, 'Could not load feed failure diagnostics.');
        setDetail((current) => ({ ...current, feedFailuresError: message }));
      }
    } finally {
      if (feedFailuresAbortRef.current === controller) feedFailuresAbortRef.current = null;
      if (feedFailuresSeq.current === seq) setFeedFailuresLoading(false);
    }
  }

  async function addNote(note) {
    if (!expandedOrgId) return;
    setWritePending(true);
    try {
      await saveNote(expandedOrgId, note);
      await loadDetail(expandedOrgId, { silent: true });
    } finally {
      setWritePending(false);
    }
  }

  async function saveMeta(meta) {
    if (!expandedOrgId) return;
    setWritePending(true);
    try {
      await saveCsMeta(expandedOrgId, meta);
      patchRow(expandedOrgId, { csOwner: meta.owner || '', followUp: Boolean(meta.followUp) });
      await loadDetail(expandedOrgId, { silent: true });
    } finally {
      setWritePending(false);
    }
  }

  async function setRowFollowUp(row, followUp) {
    const orgId = String(row.orgId || '');
    if (!orgId) return;
    setFollowUpPendingId(orgId);
    setActionError('');
    try {
      await saveCsMeta(orgId, { followUp });
      patchRow(orgId, { followUp });
      if (expandedOrgId === orgId) {
        setDetail((current) => ({
          ...current,
          account: current.account
            ? { ...current.account, csMeta: { ...(current.account.csMeta || {}), followUp } }
            : current.account,
        }));
      }
    } catch (err) {
      const message = handleError(err, 'The follow-up flag could not be saved.');
      if (message) setActionError(message);
    } finally {
      setFollowUpPendingId((current) => (current === orgId ? '' : current));
    }
  }

  function renderExpanded(row) {
    const orgId = row.orgId;
    if (!detail.account && detailLoading) {
      return (
        <div className="flex items-center justify-center gap-2 px-5 py-12 text-sm text-(--al-muted)">
          <Loader2 size={16} className="animate-spin" aria-hidden="true" /> Loading account detail
        </div>
      );
    }
    if (!detail.account) {
      return <div className="px-5 py-8 text-center text-sm text-(--al-text)">{detail.error || 'Account detail is unavailable.'}</div>;
    }
    return (
      <LazySection label="Loading account detail">
        {detail.error && <div className="border-b border-amber-500/20 bg-amber-500/10 px-5 py-3 text-[13px] font-bold text-amber-200">{detail.error}</div>}
        <AccountDetail
          key={`${orgId}:${Boolean(row.followUp)}`}
          orgId={orgId}
          summary={row.raw}
          latestDesktopVersion={latestDesktopVersion}
          detail={detail.account}
          tickets={detail.tickets}
          failures={detail.failures}
          failuresLoading={failuresLoading}
          failuresError={detail.failuresError}
          failureDays={failureDays}
          feedFailures={detail.feedFailures}
          feedFailuresLoading={feedFailuresLoading}
          feedFailuresError={detail.feedFailuresError}
          feedFailureDays={feedFailureDays}
          refreshing={detailLoading || failuresLoading || feedFailuresLoading}
          writePending={writePending}
          onUnauthorized={onUnauthorized}
          onFailureDaysChange={changeFailureDays}
          onFeedFailureDaysChange={changeFeedFailureDays}
          onRefresh={() => loadDetail(orgId)}
          onAddNote={addNote}
          onSaveCs={saveMeta}
        />
      </LazySection>
    );
  }

  function refreshAll() {
    load({ fresh: true });
    if (expandedOrgId) loadDetail(expandedOrgId, { silent: true });
  }

  const planTab = facetTab === 'status' ? 'status' : 'plan';

  return (
    <div className="min-w-0 space-y-[14px]">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 className="text-2xl font-semibold tracking-tight text-(--al-text)">Overview</h1>
          <p className="mt-1 max-w-3xl text-base leading-6 text-(--al-muted)">
            {firstLoad
              ? 'Loading every account…'
              : opsUnavailable
                ? 'Customer analytics is not connected.'
                : failedFirstLoad
                  ? 'The accounts could not be loaded, so there is nothing to show yet.'
                  : findingFor(filters.scope, summary)}
          </p>
        </div>
        {!firstLoad && !opsUnavailable && !failedFirstLoad && summary.quiet7plus > 0 && (
          <button
            type="button"
            onClick={() => {
              updateFilters((current) => ({ ...current, recency: [...QUIET_RECENCY] }));
              scrollToList();
            }}
            className="h-9 shrink-0 rounded-full bg-(--al-text) px-4 text-sm font-medium text-black transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            Review {formatInt(summary.quiet7plus)} quiet {plural(summary.quiet7plus, 'account')}
          </button>
        )}
      </div>

      {opsUnavailable ? (
        <p className="rounded-[20px] bg-(--al-surface) p-[22px] text-sm leading-6 text-(--al-text)">{OPS_SETUP_NOTE}</p>
      ) : failedFirstLoad ? (
        <div role="alert" className="rounded-[20px] bg-(--al-surface) p-[22px] text-sm leading-6 text-(--al-text)">
          <p>
            <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-[2px] bg-(--al-bad)" />
            {loadError}
          </p>
          <button
            type="button"
            onClick={() => load()}
            disabled={refreshing}
            className="mt-3 h-9 rounded-full bg-(--al-text) px-4 text-sm font-medium text-black transition-opacity hover:opacity-85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white disabled:cursor-wait disabled:opacity-50"
          >
            {refreshing ? 'Trying again' : 'Try again'}
          </button>
        </div>
      ) : (
        <>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label="Which accounts to show" className="flex max-w-full overflow-x-auto rounded-full bg-(--al-surface) p-1">
              {SCOPES.map((scope) => (
                <button
                  key={scope}
                  type="button"
                  aria-pressed={filters.scope === scope}
                  onClick={() => updateFilters((current) => ({ ...current, scope }))}
                  className={`flex h-8 shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-3.5 text-sm transition-colors focus-visible:outline-2 focus-visible:outline-white/70 ${filters.scope === scope ? 'bg-(--al-text) font-medium text-black' : 'text-(--al-muted) hover:text-(--al-text)'}`}
                >
                  {SCOPE_LABELS[scope]}
                  <span className={`tabular-nums ${filters.scope === scope ? 'text-black/60' : 'text-(--al-faint)'}`}>
                    {firstLoad ? '' : formatInt(counts[scope])}
                  </span>
                </button>
              ))}
            </div>
            <div className="flex items-center gap-3 text-sm text-(--al-faint)">
              <span aria-live="polite">
                {refreshing && !firstLoad ? 'Refreshing…' : generatedAt ? `Data as of ${clockTime(generatedAt)}` : ''}
              </span>
              <button
                type="button"
                onClick={refreshAll}
                disabled={refreshing}
                className="inline-flex h-9 items-center gap-2 rounded-full border border-(--al-control) px-3.5 text-sm text-(--al-text) transition-colors hover:border-(--al-faint) focus-visible:outline-2 focus-visible:outline-white/70 disabled:cursor-wait disabled:text-(--al-faint)"
              >
                <RefreshCw size={14} aria-hidden="true" className={refreshing ? 'animate-spin' : ''} /> Refresh
              </button>
            </div>
          </div>

          {loadError && (
            <p role="alert" className="rounded-[20px] bg-(--al-surface) px-[22px] py-4 text-sm text-(--al-text)">
              <span aria-hidden="true" className="mr-2 inline-block h-2 w-2 rounded-[2px] bg-(--al-bad)" />
              {loadError}
              {data.loadedAt > 0 && ` Showing the data from ${clockTime(data.loadedAt)}.`}{' '}
              <button type="button" onClick={() => load()} className="underline decoration-(--al-control) underline-offset-4">Try again</button>
            </p>
          )}
          {data.truncated && (
            <p className="rounded-[20px] bg-(--al-surface) px-[22px] py-4 text-sm text-(--al-text)">
              Loaded {formatInt(rows.length)} of {formatInt(data.total)} accounts. Totals on this page cover only the loaded accounts.
            </p>
          )}

          <KpiStrip
            summary={summary}
            scope={filters.scope}
            loading={firstLoad}
            onShowQuiet={() => {
              updateFilters((current) => ({ ...current, recency: [...QUIET_RECENCY] }));
              scrollToList();
            }}
            onShowAttention={() => {
              updateFilters((current) => ({ ...current, health: ['red'] }));
              scrollToList();
            }}
          />

          <div className="grid min-w-0 items-stretch gap-[14px] xl:grid-cols-[minmax(0,1fr)_384px]">
            <DealerLot
              rows={scopedRows}
              queue={callQueue}
              matchIds={matchIds}
              selectedHealth={filters.health}
              openOrgId={expandedOrgId}
              onToggleHealth={(value) => toggleFacet('health', value)}
              onOpen={openFromLot}
              noun={noun}
              loading={firstLoad}
            />
            <PostingTrendCard
              trend={trend}
              loading={firstLoad || (refreshing && !data.usage)}
              error={data.usageError}
              onOpenMonitor={() => onOpenView?.('posting')}
            />
          </div>

          {/* One panel, four breakdowns: every row is a filter for the whole screen. */}
          <div className="grid min-w-0 gap-px overflow-hidden rounded-[20px] bg-(--al-border) sm:grid-cols-2 xl:grid-cols-4">
            <FacetCard
              title="Last new post"
              caption="Most recent new listing"
              items={facets.recency.items}
              max={facets.recency.max}
              loading={firstLoad}
              onToggle={(value) => toggleFacet('recency', value)}
            />
            <FacetCard
              title={planTab === 'status' ? 'Subscription' : 'Plan'}
              caption={planTab === 'status' ? 'Billing state' : 'Subscription plan'}
              items={facets[planTab].items}
              max={facets[planTab].max}
              loading={firstLoad}
              onToggle={(value) => toggleFacet(planTab, value)}
              tabs={[{ value: 'plan', label: 'Plan' }, { value: 'status', label: 'Billing' }]}
              activeTab={planTab}
              onTab={setFacetTab}
            />
            <FacetCard
              title="Signals"
              caption="Pick several to combine them"
              items={facets.signals.items}
              max={facets.signals.max}
              hideEmpty
              loading={firstLoad}
              onToggle={(value) => toggleFacet('signals', value)}
            />
            <FacetCard
              title="Why accounts are flagged"
              caption="Reasons behind the health marks"
              items={facets.reasons.items}
              max={facets.reasons.max}
              rank
              loading={firstLoad}
              emptyText="No account in this view is flagged."
              onToggle={(value) => toggleFacet('reasons', value)}
            />
          </div>

          <div ref={listRef} className="scroll-mt-20">
            <AccountsGrid
              rows={listRows}
              matchCount={sortedRows.length}
              scopeTotal={listScopeTotal}
              noun={SCOPE_NOUNS[listScope] || 'accounts'}
              searching={listScope !== filters.scope}
              loading={firstLoad}
              error={actionError}
              onDismissError={() => setActionError('')}
              filtered={filtered}
              chips={chips}
              onRemoveChip={removeChip}
              onClear={clearAll}
              sort={sort}
              onSort={toggleSort}
              onSortChange={chooseSort}
              ownerItems={facets.owner.items}
              ownerValue={filters.owner[0] || ''}
              onOwner={(value) => updateFilters((current) => ({ ...current, owner: value ? [value] : [] }))}
              visibleCount={visibleCount}
              onShowMore={() => setVisibleCount((current) => current + PAGE_SIZE)}
              onShowAll={() => setVisibleCount(listRows.length)}
              expandedOrgId={expandedOrgId}
              onToggle={toggleAccount}
              renderExpanded={renderExpanded}
              followUpPendingId={followUpPendingId}
              onFollowUp={setRowFollowUp}
              matchedUsers={matchedUsers}
              onExport={exportCsv}
              now={data.loadedAt}
            />
          </div>
        </>
      )}
    </div>
  );
}
