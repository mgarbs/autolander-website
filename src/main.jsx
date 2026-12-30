import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Root from './Root.jsx'
import { stashCheckoutSessionFromLocation } from './pay/lib/checkout-session.js'
import { pickBoot } from './lib/boot.js'
import { addressWithDemoForm, bring, opensOnArrival } from './lib/load-part.js'
import { pageView } from './lib/tags.js'

// Must run before Root's pageView() so the Stripe session id never reaches Meta Pixel/CAPI
// (tracker.js sourceUrl, identity.js current_page): on a /pay/<token>?session_id=cs_… return
// it moves into sessionStorage and leaves the address bar. Effects run after render, so this
// beats every tracking call. A no-op on every other URL.
stashCheckoutSessionFromLocation()

const container = document.getElementById('root')
const boot = pickBoot(container?.getAttribute('data-al-hydrate'), window.location.pathname)

if (boot === 'spa') {
  createRoot(container).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  )
} else {
  // Prerendered marketing routes (see lib/boot.js). Root is not mounted on this path, so its one
  // PageView is sent here instead. If the route chunk does not come (no connection, or a release went live
  // while the page was open), bring() gets it or loads the current version; until then the static page stays as it is.
  // ?demo=1 opens the demo form on arrival, like a tap before the app was up.
  if (opensOnArrival()) window.__alPendingDemo = true
  pageView()
  const [load, start] = boot === 'ai-visibility'
    ? [() => import('./ai/AiVisibilityApp.jsx'), (m) => m.hydrateAiVisibility(container)]
    : boot === 'paid-ads'
      ? [() => import('./ads/PaidAdsApp.jsx'), (m) => m.bootPaidAds(container)]
      : boot === 'dealer-websites'
        ? [() => import('./websites/DealerWebsitesApp.jsx'), (m) => m.bootDealerWebsites(container)]
        : boot === 'team-free'
          ? [() => import('./team-free/TeamFreeApp.jsx'), (m) => m.bootTeamFree(container)]
          : boot === 'reps'
            ? [() => import('./reps/RepsApp.jsx'), (m) => m.bootReps(container)]
            : [() => import('./team/TeamApp.jsx'), (m) => m.bootTeam(container)]
  load()
    .catch(() => bring(load, { seconds: 180, url: () => (window.__alPendingDemo ? addressWithDemoForm() : '') }))
    .then((m) => { if (m) start(m) })
}
