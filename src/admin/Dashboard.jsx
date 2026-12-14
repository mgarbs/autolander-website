import { lazy, useCallback, useEffect, useRef, useState } from 'react';
import {
  BarChart3,
  CreditCard,
  FileText,
  LayoutDashboard,
  Link2,
  LogOut,
  Menu,
  MessageSquare,
  RefreshCw,
  SlidersHorizontal,
  TriangleAlert,
  X,
} from 'lucide-react';
import { ApiError, apiGet, apiPost, setStoredToken } from './lib/api.js';
import { CONSOLE_VARS } from './console-theme.js';
import CustomerActivity from './CustomerActivity.jsx';
import CustomerSearch from './CustomerSearch.jsx';
import LazySection from './LazySection.jsx';

// The Overview ships in the first bundle; every other tool is fetched when it is first
// opened, and warmed in the background a moment after the Overview is on screen.
const TOOL_LOADERS = {
  posting: () => import('./GlobalPostMonitor.jsx'),
  failures: () => import('./GlobalFailureMonitor.jsx'),
  messages: () => import('./SupportInbox.jsx'),
  linking: () => import('./OpsLinking.jsx'),
  adjustments: () => import('./SupportAdjustments.jsx'),
  'payment-links': () => import('./BillingLinks.jsx'),
  content: () => import('./ContentPublisher.jsx'),
  detail: () => import('./AccountDetailDiagnostics.jsx'),
};
const GlobalPostMonitor = lazy(TOOL_LOADERS.posting);
const GlobalFailureMonitor = lazy(TOOL_LOADERS.failures);
const SupportInbox = lazy(TOOL_LOADERS.messages);
const OpsLinking = lazy(TOOL_LOADERS.linking);
const SupportAdjustments = lazy(TOOL_LOADERS.adjustments);
const BillingLinks = lazy(TOOL_LOADERS['payment-links']);
const ContentPublisher = lazy(TOOL_LOADERS.content);
const WARM_DELAY_MS = 3_000;

const NAV_GROUPS = [
  {
    label: 'Customers',
    items: [
      { view: 'overview', label: 'Overview', icon: LayoutDashboard },
      { view: 'posting', label: 'Posting monitor', icon: BarChart3 },
      { view: 'failures', label: 'Failure monitor', icon: TriangleAlert },
    ],
  },
  {
    label: 'Support',
    items: [
      { view: 'messages', label: 'Chatbot messages', icon: MessageSquare },
      { view: 'linking', label: 'Account linking', icon: Link2 },
      { view: 'adjustments', label: 'Support adjustments', icon: SlidersHorizontal },
    ],
  },
  {
    label: 'Billing',
    items: [{ view: 'payment-links', label: 'Payment links', icon: CreditCard }],
  },
  {
    label: 'Content',
    items: [{ view: 'content', label: 'Content publisher', icon: FileText }],
  },
];

const PAGES = {
  posting: {
    title: 'Posting monitor',
    description: 'New posts and delivery receipts across every customer. Pick a bar to drill into a customer, a user and a single receipt.',
  },
  failures: {
    title: 'Failure monitor',
    description: 'Failed post attempts across every customer, grouped so one stuck car does not read as fifty problems.',
  },
  messages: {
    title: 'Chatbot messages',
    description: 'Recent support requests and chatbot transcripts from the website.',
  },
  linking: {
    title: 'Account linking',
    description: 'People who paid through a payment link and are not attached to an account yet.',
  },
  adjustments: {
    title: 'Support adjustments',
    description: 'Credits, billing dates and next-month discounts for one customer at a time.',
  },
  'payment-links': {
    title: 'Payment links',
    description: 'Centralized billing links, served at autolander.ai/pay/{token}.',
  },
  content: {
    title: 'Content publisher',
    description: 'Publish the article library one piece at a time: Marketplace guides and the numbered AEO and GEO series.',
  },
};

const VIEWS = new Set(['overview', ...Object.keys(PAGES)]);

// The view and the Overview's filters live in the URL hash (never sent to a server), so a
// screen can be bookmarked or pasted to a colleague: #overview?health=red&plan=PRO
function readRoute() {
  if (typeof window === 'undefined') return { view: 'overview', query: '' };
  const raw = window.location.hash.replace(/^#\/?/, '');
  const split = raw.indexOf('?');
  const name = split === -1 ? raw : raw.slice(0, split);
  return {
    view: VIEWS.has(name) ? name : 'overview',
    query: split === -1 ? '' : raw.slice(split + 1),
  };
}

function NavList({ view, onNavigate }) {
  return (
    <nav aria-label="Admin sections" className="space-y-6">
      {NAV_GROUPS.map((group) => (
        <div key={group.label}>
          <p className="px-3 pb-1.5 text-xs text-(--al-faint)">{group.label}</p>
          <ul>
            {group.items.map((item) => {
              const Icon = item.icon;
              const current = view === item.view;
              return (
                <li key={item.view}>
                  <a
                    href={`#${item.view}`}
                    aria-current={current ? 'page' : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      onNavigate(item.view);
                    }}
                    className={`flex h-[34px] items-center gap-2.5 rounded-lg px-3 text-sm transition-colors focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-white/70 ${current ? 'font-medium text-(--al-text)' : 'text-(--al-muted) hover:text-(--al-text)'}`}
                  >
                    <Icon size={16} strokeWidth={1.5} aria-hidden="true" className={current ? 'text-(--al-text)' : 'text-(--al-faint)'} />
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function Wordmark() {
  return (
    <span className="flex min-w-0 items-center gap-2.5">
      <img src="/autolander-logo-240.webp" alt="AutoLander" width="240" height="72" className="h-7 w-auto" />
      <span className="whitespace-nowrap text-[13px] text-(--al-faint)">Staff console</span>
    </span>
  );
}

function ToolPage({ view, active, action, children }) {
  const page = PAGES[view];
  return (
    <section hidden={!active} aria-labelledby={`page-${view}`} className="min-w-0 space-y-[14px]">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div className="min-w-0">
          <h1 id={`page-${view}`} className="text-2xl font-semibold tracking-tight text-(--al-text)">{page.title}</h1>
          <p className="mt-1 max-w-3xl text-base leading-6 text-(--al-muted)">{page.description}</p>
        </div>
        {action}
      </div>
      <LazySection label={`Loading ${page.title.toLowerCase()}`}>{children}</LazySection>
    </section>
  );
}

export default function Dashboard({ onLogout }) {
  const [route, setRoute] = useState(readRoute);
  const [visited, setVisited] = useState(() => new Set([readRoute().view]));
  const [overviewEpoch, setOverviewEpoch] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [selectedCandidate, setSelectedCandidate] = useState(null);
  const [supportRequests, setSupportRequests] = useState([]);
  const [supportLoading, setSupportLoading] = useState(true);
  const [supportError, setSupportError] = useState('');
  const [supportRefreshing, setSupportRefreshing] = useState(false);
  const [overviewQuery, setOverviewQuery] = useState(() => readRoute().query);
  const reportedQuery = useRef('');
  const menuCloseRef = useRef(null);
  const { view } = route;
  const messagesVisited = visited.has('messages');

  useEffect(() => {
    const sync = () => {
      const next = readRoute();
      setRoute(next);
      setVisited((current) => (current.has(next.view) ? current : new Set([...current, next.view])));
      setMenuOpen(false);
      // A pasted or bookmarked Overview link that differs from what is on screen replaces it.
      if (next.view === 'overview' && next.query !== reportedQuery.current) {
        reportedQuery.current = next.query;
        setOverviewQuery(next.query);
        setOverviewEpoch((current) => current + 1);
      }
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  useEffect(() => {
    const timeoutId = window.setTimeout(() => {
      for (const load of Object.values(TOOL_LOADERS)) load().catch(() => {});
    }, WARM_DELAY_MS);
    return () => window.clearTimeout(timeoutId);
  }, []);

  // The phone menu covers the screen: put focus inside it and let Escape close it.
  useEffect(() => {
    if (!menuOpen) return undefined;
    menuCloseRef.current?.focus();
    const onKeyDown = (event) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const navigate = useCallback((nextView) => {
    setMenuOpen(false);
    const target = nextView === 'overview' && reportedQuery.current
      ? `#overview?${reportedQuery.current}`
      : `#${nextView}`;
    if (window.location.hash === target) return;
    window.location.hash = target;
    window.scrollTo({ top: 0 });
  }, []);

  const reportOverviewState = useCallback((query) => {
    reportedQuery.current = query;
    const target = `#overview${query ? `?${query}` : ''}`;
    if (window.location.hash !== target && readRoute().view === 'overview') {
      window.history.replaceState(null, '', `${window.location.pathname}${window.location.search}${target}`);
    }
  }, []);

  const loadSupportRequests = useCallback(async ({ silent = false } = {}) => {
    if (silent) setSupportRefreshing(true);
    else setSupportLoading(true);
    setSupportError('');
    try {
      const supportResp = await apiGet('/admin/support/recent?limit=100');
      setSupportRequests(supportResp?.requests || []);
      setSupportError(supportResp?.ok === false ? supportResp.message || 'Chatbot messages are unavailable.' : '');
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onLogout();
        return;
      }
      setSupportRequests([]);
      setSupportError(err?.message || 'Chatbot messages are unavailable.');
    } finally {
      setSupportLoading(false);
      setSupportRefreshing(false);
    }
  }, [onLogout]);

  useEffect(() => {
    if (!messagesVisited) return undefined;
    const timeoutId = window.setTimeout(() => { loadSupportRequests(); }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadSupportRequests, messagesVisited]);

  const handleLogout = useCallback(async () => {
    try {
      await apiPost('/admin/logout', {});
    } catch {
      /* ignore */
    }
    setStoredToken('');
    onLogout();
  }, [onLogout]);

  const handleDeleteSupportRequest = useCallback(async (id) => {
    setSupportError('');
    try {
      await apiPost('/admin/support/delete', { id });
      setSupportRequests((current) => current.filter((request) => request.id !== id));
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onLogout();
        return;
      }
      setSupportError(err?.message || 'Could not delete chatbot message.');
      throw err;
    }
  }, [onLogout]);

  const clearSearch = useCallback(() => {
    setSearch('');
    setSelectedCandidate(null);
  }, []);

  return (
    <div className="min-h-screen bg-(--al-ground) font-sans tabular-nums text-(--al-text)" style={CONSOLE_VARS}>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[220px] flex-col border-r border-(--al-border) bg-(--al-ground) lg:flex">
        <div className="flex h-16 shrink-0 items-center border-b border-(--al-border) px-5">
          <Wordmark />
        </div>
        <div className="flex-1 overflow-y-auto px-2 py-5">
          <NavList view={view} onNavigate={navigate} />
        </div>
      </aside>

      <div className="lg:pl-[220px]">
        <header className="sticky top-0 z-20 flex h-16 items-center gap-3 border-b border-(--al-border) bg-(--al-ground) px-4 lg:px-[29px]">
          <button
            type="button"
            aria-label="Open the menu"
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen(true)}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full text-(--al-muted) hover:bg-(--al-surface) hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70 lg:hidden"
          >
            <Menu size={18} aria-hidden="true" />
          </button>
          <form
            role="search"
            className="flex min-w-0 max-w-[620px] flex-1"
            onSubmit={(event) => {
              event.preventDefault();
              navigate('overview');
            }}
          >
            <CustomerSearch
              value={search}
              onChange={(value) => {
                setSearch(value);
                if (String(value) !== String(selectedCandidate?.orgId || '')) setSelectedCandidate(null);
              }}
              onSelectCandidate={(_orgId, candidate) => {
                setSelectedCandidate(candidate);
                navigate('overview');
              }}
            />
          </form>
          <div className="ml-auto hidden h-full shrink-0 items-center border-l border-(--al-border) pl-4 sm:flex">
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex h-9 items-center gap-2 rounded-full px-3 text-sm text-(--al-muted) transition-colors hover:bg-(--al-surface) hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70"
            >
              <LogOut size={15} strokeWidth={1.5} aria-hidden="true" /> Sign out
            </button>
          </div>
        </header>

        <main className="min-w-0 px-4 pb-16 pt-7 lg:px-[29px]">
          {visited.has('overview') && (
            <div hidden={view !== 'overview'}>
              <CustomerActivity
                key={overviewEpoch}
                active={view === 'overview'}
                search={search}
                selectedCandidate={selectedCandidate}
                initialViewState={overviewQuery}
                onViewStateChange={reportOverviewState}
                onClearSearch={clearSearch}
                onOpenView={navigate}
                onUnauthorized={onLogout}
              />
            </div>
          )}

          {visited.has('posting') && (
            <ToolPage view="posting" active={view === 'posting'}>
              <GlobalPostMonitor pinnedOpen onUnauthorized={onLogout} />
            </ToolPage>
          )}

          {visited.has('failures') && (
            <ToolPage view="failures" active={view === 'failures'}>
              <GlobalFailureMonitor pinnedOpen onUnauthorized={onLogout} />
            </ToolPage>
          )}

          {visited.has('messages') && (
            <ToolPage
              view="messages"
              active={view === 'messages'}
              action={(
                <button
                  type="button"
                  onClick={() => loadSupportRequests({ silent: true })}
                  disabled={supportRefreshing || supportLoading}
                  className="inline-flex h-9 shrink-0 items-center gap-2 rounded-full border border-(--al-control) px-3.5 text-sm text-(--al-text) transition-colors hover:border-(--al-faint) focus-visible:outline-2 focus-visible:outline-white/70 disabled:cursor-wait disabled:text-(--al-faint)"
                >
                  <RefreshCw size={14} aria-hidden="true" className={supportRefreshing ? 'animate-spin' : ''} /> Refresh
                </button>
              )}
            >
              <div className="min-w-0 overflow-hidden rounded-[20px] bg-(--al-surface)">
                <SupportInbox
                  embedded
                  requests={supportRequests}
                  loading={supportLoading}
                  error={supportError}
                  onDelete={handleDeleteSupportRequest}
                />
              </div>
            </ToolPage>
          )}

          {visited.has('linking') && (
            <ToolPage view="linking" active={view === 'linking'}>
              <div className="min-w-0 rounded-[20px] bg-(--al-surface)"><OpsLinking embedded /></div>
            </ToolPage>
          )}

          {visited.has('adjustments') && (
            <ToolPage view="adjustments" active={view === 'adjustments'}>
              <div className="min-w-0 rounded-[20px] bg-(--al-surface)"><SupportAdjustments embedded /></div>
            </ToolPage>
          )}

          {visited.has('payment-links') && (
            <ToolPage view="payment-links" active={view === 'payment-links'}>
              <div className="min-w-0 rounded-[20px] bg-(--al-surface)"><BillingLinks embedded /></div>
            </ToolPage>
          )}

          {visited.has('content') && (
            <ToolPage view="content" active={view === 'content'}>
              <div className="min-w-0 rounded-[20px] bg-(--al-surface)"><ContentPublisher onUnauthorized={onLogout} /></div>
            </ToolPage>
          )}
        </main>
      </div>

      {menuOpen && (
        <div role="dialog" aria-label="Menu" className="fixed inset-0 z-40 flex flex-col bg-(--al-ground) lg:hidden">
          <div className="flex h-16 shrink-0 items-center justify-between border-b border-(--al-border) px-4">
            <Wordmark />
            <button
              ref={menuCloseRef}
              type="button"
              aria-label="Close the menu"
              onClick={() => setMenuOpen(false)}
              className="flex h-10 w-10 items-center justify-center rounded-full text-(--al-muted) hover:bg-(--al-surface) hover:text-(--al-text) focus-visible:outline-2 focus-visible:outline-white/70"
            >
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto px-2 py-5">
            <NavList view={view} onNavigate={navigate} />
          </div>
          <div className="border-t border-(--al-border) p-3">
            <button
              type="button"
              onClick={handleLogout}
              className="flex h-11 w-full items-center gap-2.5 rounded-lg px-3 text-sm text-(--al-muted) hover:bg-(--al-surface) hover:text-(--al-text)"
            >
              <LogOut size={16} strokeWidth={1.5} aria-hidden="true" /> Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
