import { useCallback, useEffect, useState } from 'react';
import { CalendarClock, CheckCircle2, Loader2, Lock, ShieldCheck, TriangleAlert } from 'lucide-react';
import { getPaySummary, openPaySession, PayApiError, redirectToCheckout } from './lib/pay-api.js';
import { buildAttributionSnapshot } from './lib/attribution.js';
import { amountPresentation, normalizeSummary, offerPresentation, trialPresentation } from './lib/summary.js';
import { formatTrialEnd } from './lib/trial.js';
import { downloadSetupHref, nextStepsSegments, trialNextStepsSegments } from './lib/next-steps.js';

// On the success view the cloud only learns some display copy once the Stripe
// webhook lands, which is usually seconds after the customer is returned here:
// a card-required trial's `trial.endsAt` (or the free first month's
// `offer.endsAt`), and (for a return that carried a
// Stripe session id) the payer e-mail on links whose checkout session is not
// complete at Stripe yet. Re-fetch the summary a handful of times (never more)
// until it arrives; the copy degrades gracefully if it does not.
const TRIAL_END_POLL_MAX = 6;
const TRIAL_END_POLL_INTERVAL_MS = 2000;

const PHASE = {
  loading: 'loading',
  ready: 'ready', // summary loaded, "Continue to secure checkout" available
  redirecting: 'redirecting',
  success: 'success', // ?state=success — presentational only, no Purchase pixel
  completed: 'completed', // record already paid (independent of the return-URL state)
  unavailable: 'unavailable', // disabled / expired / not found / 410
  error: 'error',
};

export default function TokenCheckout({ token, state, sessionId = '' }) {
  // `?state=success` is presentational-only: the return URL from Stripe.
  // The verified conversion event is emitted server-side from the Stripe
  // webhook (initial_subscription_payment_paid), never from this page — per
  // the design doc §5 and the site's conversion invariants, this view NEVER
  // fires a Meta Purchase/Schedule pixel. Seeded as the initial phase (not
  // set inside an effect, which would need a render before showing) — the
  // summary fetch below only fills in display copy (businessName) for this
  // phase and is never allowed to drive `phase` away from success.
  const isSuccessReturn = state === 'success';
  const [phase, setPhase] = useState(() => (isSuccessReturn ? PHASE.success : PHASE.loading));
  const [summary, setSummary] = useState(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [redirectPending, setRedirectPending] = useState(false);
  // Success-view trial polling (see TRIAL_END_POLL_MAX): the attempt count is
  // state (not a ref) so the view can read it, and bumping it after every
  // fetch — including one that failed and left `summary` unchanged — re-arms
  // the effect so a single transient error does not end the poll early.
  const [trialPollAttempts, setTrialPollAttempts] = useState(0);

  const loadSummary = useCallback(async () => {
    if (!isSuccessReturn) setPhase(PHASE.loading);
    setErrorMessage('');
    try {
      // The Stripe session id rides along only on the success return: it is what
      // lets the cloud reveal the payer e-mail for the next-steps copy below.
      const payload = await getPaySummary(token, { sessionId: isSuccessReturn ? sessionId : '' });
      const normalized = normalizeSummary(payload);
      setSummary(normalized);
      if (isSuccessReturn) return; // already showing the success view — never move off it

      if (normalized.status === 'completed') {
        setPhase(PHASE.completed);
      } else if (normalized.status === 'disabled' || normalized.status === 'expired' || normalized.status === 'failed') {
        setPhase(PHASE.unavailable);
      } else {
        setPhase(PHASE.ready);
      }
    } catch (err) {
      if (isSuccessReturn) return; // a stale/failed re-fetch must not bump the customer off the success view
      if (err instanceof PayApiError && (err.status === 410 || err.reason === 'expired' || err.reason === 'disabled')) {
        setPhase(PHASE.unavailable);
        return;
      }
      if (err instanceof PayApiError && (err.status === 404 || err.reason === 'not_found')) {
        setPhase(PHASE.unavailable);
        setErrorMessage('This payment link was not found.');
        return;
      }
      setPhase(PHASE.error);
      setErrorMessage(err?.message || 'Could not load this payment link.');
    }
  }, [isSuccessReturn, sessionId, token]);

  useEffect(() => {
    // Deferred via setTimeout(0) — same idiom as admin/Dashboard.jsx and
    // admin/OpsLinking.jsx's mount-fetch effects — so the fetch (and its
    // setState calls) runs outside the synchronous effect body.
    const timeoutId = window.setTimeout(() => {
      loadSummary();
    }, 0);
    return () => window.clearTimeout(timeoutId);
  }, [loadSummary]);

  useEffect(() => {
    // Success view only: keep re-fetching until the webhook-filled copy arrives
    // — a trial's `trial.endsAt`, and the payer e-mail when this return carried
    // a Stripe session id (capped either way). `loadSummary` already returns
    // before any setPhase on the success return, so this can never move the
    // customer off the success view — it only refreshes display copy. Same
    // deferred idiom as above.
    if (!isSuccessReturn || !summary) return undefined;
    const needsTrialEnd = Boolean((summary.trial && !summary.trial.endsAt) || (summary.offer && !summary.offer.endsAt));
    const needsPayerEmail = Boolean(sessionId) && !summary.payerEmail;
    if (!needsTrialEnd && !needsPayerEmail) return undefined;
    if (trialPollAttempts >= TRIAL_END_POLL_MAX) return undefined;

    const timeoutId = window.setTimeout(async () => {
      await loadSummary();
      setTrialPollAttempts((attempts) => attempts + 1);
    }, TRIAL_END_POLL_INTERVAL_MS);
    return () => window.clearTimeout(timeoutId);
  }, [isSuccessReturn, summary, sessionId, loadSummary, trialPollAttempts]);

  const continueToCheckout = useCallback(async () => {
    if (redirectPending) return;
    setRedirectPending(true);
    setErrorMessage('');
    try {
      const attribution = buildAttributionSnapshot();
      const response = await openPaySession(token, { attribution });
      if (response?.status === 'completed') {
        setPhase(PHASE.completed);
        return;
      }
      if (response?.url) {
        setPhase(PHASE.redirecting);
        redirectToCheckout(response.url);
        return;
      }
      throw new PayApiError('No checkout URL was returned.', { reason: 'missing_url' });
    } catch (err) {
      if (err instanceof PayApiError && (err.status === 410 || err.reason === 'expired' || err.reason === 'disabled')) {
        setPhase(PHASE.unavailable);
        return;
      }
      setErrorMessage(err?.message || 'Could not start checkout. Please try again.');
    } finally {
      setRedirectPending(false);
    }
  }, [redirectPending, token]);

  if (phase === PHASE.loading) {
    return <CenteredCard><LoadingBlock label="Loading your payment details…" /></CenteredCard>;
  }

  if (phase === PHASE.success) {
    const trial = trialPresentation(summary);
    if (trial) {
      const endsAtLabel = formatTrialEnd(trial.endsAt);
      const stillConfirming = !endsAtLabel && trialPollAttempts < TRIAL_END_POLL_MAX;
      return (
        <CenteredCard>
          <IconBadge tone="emerald"><CheckCircle2 size={28} /></IconBadge>
          <h1 className="mt-6 text-2xl font-black uppercase italic tracking-tight text-white sm:text-3xl">
            Your free trial is live
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-slate-400">
            Check your email for your AutoLander login and next steps. Nothing was charged today.
          </p>
          <div className="mt-6 w-full rounded-2xl border border-white/10 bg-black/40 p-5 text-left">
            <p className="flex items-start gap-2 text-sm font-bold text-white">
              <CalendarClock size={18} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
              <span>
                {endsAtLabel
                  ? `Your trial ends ${endsAtLabel}`
                  : stillConfirming
                    ? `Your ${trial.days}-day trial is live — confirming your exact end time…`
                    : `Your ${trial.days}-day trial is live — the exact end time is in your email and under Configuration → Billing.`}
              </span>
            </p>
            <p className="mt-2 pl-7 text-sm leading-relaxed text-slate-400">{trial.afterTrial}</p>
            <p className="mt-2 pl-7 text-xs font-bold uppercase tracking-widest text-slate-500">
              Cancel any time under Configuration → Billing in AutoLander
            </p>
          </div>
          <NextSteps payerEmail={summary?.payerEmail} variant="trial" />
          {summary?.businessName && (
            <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-500">{summary.businessName}</p>
          )}
        </CenteredCard>
      );
    }
    const offer = offerPresentation(summary);
    const firstChargeLabel = formatTrialEnd(offer?.endsAt);
    return (
      <CenteredCard>
        <IconBadge tone="emerald"><CheckCircle2 size={28} /></IconBadge>
        <h1 className="mt-6 text-2xl font-black uppercase italic tracking-tight text-white sm:text-3xl">
          {offer ? 'Your free month has started' : 'Payment received'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          {offer
            ? 'Nothing was charged today. Your AutoLander team will follow up shortly to get you set up.'
            : 'Check your email for your receipt and next steps. Your AutoLander team will follow up shortly to get you set up.'}
        </p>
        {offer && (
          <div className="mt-6 w-full rounded-2xl border border-white/10 bg-black/40 p-5 text-left">
            <p className="flex items-start gap-2 text-sm font-bold text-white">
              <CalendarClock size={18} className="mt-0.5 shrink-0 text-emerald-300" aria-hidden="true" />
              <span>
                {firstChargeLabel
                  ? `Free until ${firstChargeLabel}`
                  : `Your first ${summary.offer.days || 30} days are free`}
              </span>
            </p>
            <p className="mt-2 pl-7 text-sm leading-relaxed text-slate-400">{offer.afterFree}</p>
            <p className="mt-2 pl-7 text-xs font-bold uppercase tracking-widest text-slate-500">
              Cancel any time under Configuration → Billing in AutoLander
            </p>
          </div>
        )}
        <NextSteps payerEmail={summary?.payerEmail} />
        {summary?.businessName && (
          <p className="mt-4 text-xs font-bold uppercase tracking-widest text-slate-500">{summary.businessName}</p>
        )}
      </CenteredCard>
    );
  }

  if (phase === PHASE.completed) {
    return (
      <CenteredCard>
        <IconBadge tone="emerald"><CheckCircle2 size={28} /></IconBadge>
        <h1 className="mt-6 text-2xl font-black uppercase italic tracking-tight text-white sm:text-3xl">
          {summary?.offer ? 'Already started' : 'Already paid'}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          This payment link has already been used. If you have questions about your subscription, email{' '}
          <a href="mailto:sales@autolander.ai" className="text-blue-400 underline underline-offset-2">
            sales@autolander.ai
          </a>
          .
        </p>
      </CenteredCard>
    );
  }

  if (phase === PHASE.unavailable) {
    return (
      <CenteredCard>
        <IconBadge tone="amber"><TriangleAlert size={28} /></IconBadge>
        <h1 className="mt-6 text-2xl font-black uppercase italic tracking-tight text-white sm:text-3xl">
          Link no longer active
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">
          {errorMessage || 'This payment link has expired or was disabled. Please request a new one from your AutoLander contact.'}
        </p>
      </CenteredCard>
    );
  }

  if (phase === PHASE.error) {
    return (
      <CenteredCard>
        <IconBadge tone="red"><TriangleAlert size={28} /></IconBadge>
        <h1 className="mt-6 text-2xl font-black uppercase italic tracking-tight text-white sm:text-3xl">
          Something went wrong
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-400">{errorMessage}</p>
        <button
          type="button"
          onClick={loadSummary}
          className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] px-6 text-xs font-black uppercase tracking-widest text-slate-300 hover:text-white"
        >
          Try again
        </button>
      </CenteredCard>
    );
  }

  // PHASE.ready (covers both the fresh open and the `?state=cancel` return —
  // cancel just re-shows this exact same checkout button per the design doc).
  const price = amountPresentation(summary);
  const trial = trialPresentation(summary);
  const offer = offerPresentation(summary);
  return (
    <CenteredCard>
      {state === 'cancel' && (
        <div className="mb-6 flex items-center gap-2 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-xs font-bold text-amber-200">
          <TriangleAlert size={16} className="shrink-0" />
          Checkout was canceled. You can pick up right where you left off below.
        </div>
      )}

      <IconBadge tone="blue"><Lock size={26} /></IconBadge>
      <h1 className="mt-6 text-2xl font-black uppercase italic tracking-tight text-white sm:text-3xl">
        {trial ? 'Start your free trial' : offer ? 'Start your free month' : 'Complete your payment'}
      </h1>
      {summary?.businessName && (
        <p className="mt-1 text-sm font-bold text-slate-400">{summary.businessName}</p>
      )}

      <div className="mt-8 w-full rounded-2xl border border-white/10 bg-black/40 p-6 text-left">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Plan</p>
        <p className="mt-1 text-lg font-black uppercase italic tracking-tight text-white">
          {summary?.planName}
          {trial && (
            <span className="ml-2 align-middle rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] not-italic tracking-widest text-emerald-300">
              {trial.days}-day trial
            </span>
          )}
          {offer && (
            <span className="ml-2 inline-block whitespace-nowrap align-middle rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2 py-0.5 text-[10px] not-italic tracking-widest text-emerald-300">
              First month free
            </span>
          )}
        </p>
        {trial || offer ? (
          <>
            <p className="mt-3 text-3xl font-black italic tracking-tight text-white">
              {(trial || offer).todayLabel}
            </p>
            <p className="mt-2 text-sm font-semibold leading-relaxed text-slate-300">{(trial || offer).terms}</p>
            {offer && (
              <p className="mt-2 text-sm leading-relaxed text-slate-400">{offer.firstCharge} {offer.cancel}</p>
            )}
          </>
        ) : price && (
          <>
            <p className="mt-3 text-3xl font-black italic tracking-tight text-white">
              {price.amount}
              <span className="text-sm font-bold uppercase tracking-widest text-slate-500">
                {price.suffix}
              </span>
            </p>
            {price.detail && (
              <p className="mt-1 text-xs font-bold uppercase tracking-widest text-slate-500">{price.detail}</p>
            )}
          </>
        )}
      </div>

      {errorMessage && (
        <p className="mt-4 w-full rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-2 text-xs font-bold text-red-200">
          {errorMessage}
        </p>
      )}

      <button
        type="button"
        onClick={continueToCheckout}
        disabled={redirectPending || phase === PHASE.redirecting}
        className="mt-8 inline-flex h-14 w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 text-sm font-black uppercase italic tracking-tight text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {redirectPending || phase === PHASE.redirecting ? (
          <Loader2 size={18} className="animate-spin" />
        ) : (
          <ShieldCheck size={18} />
        )}
        {redirectPending || phase === PHASE.redirecting
          ? 'Redirecting to secure checkout…'
          : trial
            ? 'Start my free trial'
            : offer
              ? 'Start my free month'
              : 'Continue to secure checkout'}
      </button>
      <p className="mt-4 text-[10px] font-bold uppercase tracking-widest text-slate-600">
        {trial || offer
          ? 'You will be redirected to Stripe to add your card securely. $0 today.'
          : 'You will be redirected to Stripe to complete your payment securely.'}
      </p>
    </CenteredCard>
  );
}

// Paid ("Payment received"): "Next: download AutoLander and create your account or
// sign in with this same e-mail (…)" — the team's sentence. Trial ("Your free trial
// is live", variant="trial"): "Your login is on its way to <e-mail>. Download
// AutoLander and sign in with it." — the cloud already created the account and
// mailed the login. Both are built by lib/next-steps.js so the exact wording is
// unit-tested. Display only: like the rest of the success view it never fires a
// pixel or track call. The download link opens a new tab so this confirmation
// stays on screen; React escapes every segment.
function NextSteps({ payerEmail, variant = 'paid' }) {
  const linkClass = 'font-semibold text-blue-300 underline underline-offset-2';
  const downloadHref = downloadSetupHref({
    userAgent: typeof navigator === 'undefined' ? '' : navigator.userAgent,
    maxTouchPoints: typeof navigator === 'undefined' ? 0 : navigator.maxTouchPoints || 0,
  });
  return (
    <p className="mt-6 w-full rounded-2xl border border-blue-400/20 bg-blue-500/10 p-5 text-left text-sm leading-relaxed text-slate-200">
      {(variant === 'trial' ? trialNextStepsSegments : nextStepsSegments)(payerEmail).map((segment, index) => {
        if (segment.kind === 'download') {
          return (
            <a key={index} href={downloadHref} target="_blank" rel="noopener" className={linkClass}>
              {segment.text}
            </a>
          );
        }
        if (segment.kind === 'tel') {
          return (
            <a key={index} href={segment.href} className={linkClass}>
              {segment.text}
            </a>
          );
        }
        if (segment.kind === 'email') {
          return <strong key={index} className="break-all text-white">{segment.text}</strong>;
        }
        return <span key={index}>{segment.text}</span>;
      })}
    </p>
  );
}

function CenteredCard({ children }) {
  return (
    <div className="mx-auto flex max-w-md flex-col items-center rounded-[32px] border border-white/10 bg-white/[0.03] p-8 text-center shadow-2xl shadow-black/40 sm:p-10">
      {children}
    </div>
  );
}

function IconBadge({ tone = 'blue', children }) {
  const tones = {
    blue: 'border-blue-400/20 bg-blue-400/10 text-blue-300',
    emerald: 'border-emerald-400/20 bg-emerald-400/10 text-emerald-300',
    amber: 'border-amber-400/20 bg-amber-400/10 text-amber-300',
    red: 'border-red-400/20 bg-red-400/10 text-red-300',
  };
  return (
    <span className={`flex h-14 w-14 items-center justify-center rounded-2xl border ${tones[tone] || tones.blue}`}>
      {children}
    </span>
  );
}

function LoadingBlock({ label }) {
  return (
    <div className="flex flex-col items-center gap-4 py-8">
      <Loader2 size={28} className="animate-spin text-blue-400" />
      <p className="text-xs font-black uppercase tracking-widest text-slate-500">{label}</p>
    </div>
  );
}
