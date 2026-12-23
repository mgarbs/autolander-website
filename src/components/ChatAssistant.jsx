import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Bot,
  ClipboardCheck,
  Loader2,
  Mail,
  MessageCircle,
  Send,
  ShieldCheck,
  UserRound,
  X,
} from 'lucide-react';

const DEFAULT_CHAT_API_URL = '';
const CHAT_API_BASE = (import.meta.env.VITE_CHAT_API_URL || DEFAULT_CHAT_API_URL).replace(/\/$/, '');
const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || '';

const starterMessages = [
  {
    role: 'assistant',
    content:
      'Hi! Pick a question below or type your own. If I cannot answer it, our team will.',
  },
];

// Instant answers for the questions visitors ask most. No AI call, so they always work.
// Prices follow the PRICING cards in src/sections/DeferredLandingSections.jsx.
const quickAnswers = [
  {
    q: 'How does it work?',
    a: 'Connect your cars once: your dealership website, CarGurus, Cars.com or a file from your DMS. AutoLander writes the listings and AutoPilot posts them to Facebook Marketplace for you, day and night. Prices get updated and sold cars come down. Your first 5 posts are free, no card needed.',
  },
  {
    q: 'Does it read my website?',
    a: 'Yes, most dealer websites work. Paste your address and AutoLander pulls in your cars with photos, prices and details. CarGurus, Cars.com and files from your DMS (vAuto, HomeNet, DealerCenter and more) work too. We check yours with you on the demo.',
  },
  {
    q: 'Which plan do I need?',
    a: 'Every plan includes AutoPilot. The difference is how many cars it posts a day: Pro is $79 a month for 15, Growth $59 for 10, Starter $39 for 5. Three or more reps? The Dealer Plan starts at $117 a month and adds a manager dashboard.',
  },
  {
    q: 'Can one salesperson use it?',
    a: 'Yes, salespeople use it on their own every day. Your cars go live from your own Facebook profile, so buyers message you directly. Starter is $39 a month, and your first 5 posts are free.',
  },
];

const supportDefaults = {
  name: '',
  email: '',
  phone: '',
  details: '',
};

function endpoint(path) {
  return `${CHAT_API_BASE}${path}`;
}

function mailtoUrl(email, subject, body) {
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

export default function ChatAssistant({ supportEmail = 'sales@autolander.ai', onOpen, onBookDemo, onWarmDemo }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState(starterMessages);
  const [draft, setDraft] = useState('');
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState('');
  const [turnstileToken, setTurnstileToken] = useState('');
  const [showSupportForm, setShowSupportForm] = useState(false);
  const [askedTeam, setAskedTeam] = useState(false);
  const [supportForm, setSupportForm] = useState(supportDefaults);
  const [supportStatus, setSupportStatus] = useState('');
  const [supportFallbackUrl, setSupportFallbackUrl] = useState('');
  const [supportFallbackBody, setSupportFallbackBody] = useState('');
  const [isSendingSupport, setIsSendingSupport] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const messagesEndRef = useRef(null);
  const turnstileRef = useRef(null);
  const turnstileWidgetRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, isOpen, showSupportForm]);

  // On mobile, hold the chat launcher back until the hero scrolls away — same
  // 560px trigger as the mobile Book Demo bar (src/sections/MobileCtaBar.jsx)
  // — so it doesn't hover mid-screen and compete with the CTA when people land.
  // Desktop always shows it (handled by the md: classes on the button).
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 560);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!isOpen || !TURNSTILE_SITE_KEY || !turnstileRef.current) return;

    const renderTurnstile = () => {
      if (!window.turnstile || turnstileWidgetRef.current !== null) return;
      turnstileWidgetRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        size: 'invisible',
        callback: setTurnstileToken,
        'expired-callback': () => setTurnstileToken(''),
        'error-callback': () => setTurnstileToken(''),
      });
    };

    if (!window.turnstile) {
      const existingScript = document.querySelector('script[data-turnstile]');
      if (!existingScript) {
        const script = document.createElement('script');
        script.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
        script.async = true;
        script.defer = true;
        script.dataset.turnstile = 'true';
        script.onload = renderTurnstile;
        document.head.appendChild(script);
      } else {
        existingScript.addEventListener('load', renderTurnstile, { once: true });
      }
      return;
    }

    renderTurnstile();
  }, [isOpen]);

  const resetTurnstile = () => {
    setTurnstileToken('');
    if (window.turnstile && turnstileWidgetRef.current !== null) {
      window.turnstile.reset(turnstileWidgetRef.current);
    }
  };

  const addAssistantMessage = (content, meta = {}) => {
    setMessages((current) => [...current, { role: 'assistant', content, ...meta }]);
  };

  const answerQuick = ({ q, a }) => {
    setError('');
    setMessages((current) => [...current, { role: 'user', content: q }, { role: 'assistant', content: a, demo: true }]);
  };

  // The AI answer can be down. Never leave a visitor on an error: open the contact
  // form with the question already typed in, so a person can answer it.
  const askTeam = (question) => {
    addAssistantMessage('Our team will take this one.', { handoff: true });
    setSupportForm((current) => ({ ...current, details: current.details || question }));
    setAskedTeam(true);
    setShowSupportForm(true);
  };

  const sendMessage = async (messageText = draft) => {
    const message = messageText.trim();
    if (!message || isSending) return;

    setError('');
    setDraft('');
    setShowSupportForm(false);

    const conversation = messages
      .filter((item) => item.role === 'user' || item.role === 'assistant')
      .slice(-8)
      .map(({ role, content }) => ({ role, content }));

    setMessages((current) => [...current, { role: 'user', content: message }]);

    setIsSending(true);
    try {
      const response = await fetch(endpoint('/chat'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message,
          conversation,
          turnstileToken,
        }),
      });

      const data = await response.json().catch(() => ({}));
      if (response.status >= 500) {
        askTeam(message);
        return;
      }
      if (!response.ok) {
        const fallback =
          data?.answer ||
          data?.message ||
          `Chat is temporarily unavailable. Email ${supportEmail} or book a demo for help.`;
        addAssistantMessage(fallback, { handoff: true });
        setError(response.status === 429 ? 'Chat limit reached for now.' : '');
        return;
      }

      addAssistantMessage(data.answer, {
        handoff: Boolean(data.handoff),
        handoffReason: data.handoffReason,
        suggestedAction: data.suggestedAction,
      });
      resetTurnstile();
    } catch {
      askTeam(message);
    } finally {
      setIsSending(false);
    }
  };

  const submitSupportRequest = async (event) => {
    event.preventDefault();
    setSupportStatus('');
    setSupportFallbackUrl('');

    const details = supportForm.details.trim();
    if (!supportForm.email.trim() || !supportForm.phone.trim() || !details) {
      setSupportStatus('Add your email, phone, and a short description first.');
      return;
    }

    const transcript = messages
      .slice(-10)
      .map((item) => `${item.role}: ${item.content}`)
      .join('\n');

    const supportBody = `${details}\n\nName: ${supportForm.name}\nEmail: ${supportForm.email}\nPhone: ${supportForm.phone}\n\nRecent chat:\n${transcript}`;
    setSupportFallbackBody(supportBody);
    const fallbackMailto = mailtoUrl(supportEmail, 'AutoLander support request', supportBody);

    setIsSendingSupport(true);
    try {
      const response = await fetch(endpoint('/support'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...supportForm,
          transcript,
          turnstileToken,
        }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || data.mailFallback) {
        setSupportFallbackUrl(data.mailto || fallbackMailto);
        setSupportStatus(
          data?.message || 'Support request could not be sent automatically. Use the email link below so we can help.',
        );
        return;
      }

      setSupportStatus(
        data.delivery === 'stored'
          ? 'Support request saved. We will follow up by email.'
          : 'Support request sent. We will follow up by email.',
      );
      setSupportForm(supportDefaults);
      resetTurnstile();
    } catch {
      setSupportFallbackUrl(fallbackMailto);
      setSupportStatus('Support request could not be sent automatically. Use the email link below so we can help.');
    } finally {
      setIsSendingSupport(false);
    }
  };

  const toggleAssistant = () => {
    if (!isOpen) onOpen?.();
    setIsOpen((current) => !current);
  };

  // The suggested questions stay until the visitor types one of their own.
  const askedQuestions = messages.filter((item) => item.role === 'user').map((item) => item.content);
  const openQuestions = askedQuestions.every((text) => quickAnswers.some((item) => item.q === text))
    ? quickAnswers.filter((item) => !askedQuestions.includes(item.q))
    : [];

  // Launcher shows once the page is scrolled (mobile) or the chat is open;
  // desktop shows it regardless via the md: classes on the button.
  const launcherVisible = scrolled || isOpen;

  return (
    <div className="fixed bottom-24 right-5 z-[70] flex flex-col items-end gap-4 md:bottom-5">
      {isOpen && (
        <div className="flex max-h-[calc(100dvh-12.5rem)] w-[calc(100vw-2.5rem)] max-w-[420px] flex-col overflow-hidden rounded-[32px] border border-blue-500/25 bg-[#05070d]/95 shadow-2xl shadow-blue-950/40 backdrop-blur-2xl">
          <div className="flex shrink-0 items-center justify-between border-b border-white/10 bg-white/[0.03] px-5 py-4">
            <div className="flex items-center gap-3">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-blue-600 shadow-lg shadow-blue-500/25">
                <Bot className="h-6 w-6 text-white" />
              </div>
              <div>
                <p className="text-sm font-black uppercase italic tracking-tight text-white">
                  AutoLander Assistant
                </p>
                <p className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-slate-500">
                  <ShieldCheck className="h-3 w-3 text-emerald-400" />
                  Quick answers
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {!showSupportForm && (
                <button
                  type="button"
                  onClick={() => setShowSupportForm(true)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1.5 text-[10px] font-black uppercase tracking-widest text-emerald-300 transition hover:bg-emerald-500/20"
                  aria-label="Talk to our team"
                >
                  <Mail className="h-3.5 w-3.5" /> Human
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="rounded-xl p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Close chat"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">
            {showSupportForm ? (
              <>
                <button
                  type="button"
                  onClick={() => setShowSupportForm(false)}
                  className="mb-4 inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-slate-400 transition hover:text-white"
                >
                  <ArrowLeft className="h-3.5 w-3.5" /> Back to chat
                </button>
                <form
                  onSubmit={submitSupportRequest}
                  className="rounded-3xl border border-emerald-500/20 bg-emerald-500/5 p-4"
                >
                  <div className="mb-3 flex items-center gap-2 text-xs font-black uppercase italic tracking-tight text-emerald-300">
                    <AlertCircle className="h-4 w-4" />
                    Human Support
                  </div>
                  {askedTeam && (
                    <p className="mb-3 text-sm font-medium leading-relaxed text-slate-200">
                      Leave your email and phone and our team will get back to you.
                    </p>
                  )}
                  <div className="grid gap-2">
                    <input
                      value={supportForm.name}
                      onChange={(event) =>
                        setSupportForm((current) => ({ ...current, name: event.target.value }))
                      }
                      placeholder="Name"
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/50"
                    />
                    <input
                      value={supportForm.email}
                      onChange={(event) =>
                        setSupportForm((current) => ({ ...current, email: event.target.value }))
                      }
                      placeholder="Email *"
                      type="email"
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/50"
                    />
                    <input
                      value={supportForm.phone}
                      onChange={(event) =>
                        setSupportForm((current) => ({ ...current, phone: event.target.value }))
                      }
                      placeholder="Phone *"
                      type="tel"
                      className="rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/50"
                    />
                    <textarea
                      value={supportForm.details}
                      onChange={(event) =>
                        setSupportForm((current) => ({ ...current, details: event.target.value }))
                      }
                      placeholder="What do you need help with?"
                      rows={3}
                      className="resize-none rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-600 focus:border-emerald-400/50"
                    />
                  </div>
                  <button
                    type="submit"
                    disabled={isSendingSupport}
                    className="mt-3 flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-500 px-4 py-3 text-xs font-black uppercase italic text-white transition hover:bg-emerald-400 disabled:cursor-not-allowed disabled:bg-slate-700"
                  >
                    {isSendingSupport && <Loader2 className="h-4 w-4 animate-spin" />}
                    {isSendingSupport ? 'Sending Request' : 'Send Support Request'}
                  </button>
                  {supportStatus && (
                    <p className="mt-3 text-xs font-medium text-slate-400">{supportStatus}</p>
                  )}
                  {supportFallbackUrl && (
                    <div className="mt-3">
                      <p className="mb-2 text-[10px] font-black uppercase tracking-widest text-slate-500">
                        Email the team directly
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        <a
                          href={`https://mail.google.com/mail/?view=cm&fs=1&to=${supportEmail}&su=${encodeURIComponent('AutoLander support request')}&body=${encodeURIComponent(supportFallbackBody)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center rounded-xl border border-white/10 px-2 py-2 text-[11px] font-black uppercase italic text-white transition hover:bg-white/10"
                        >
                          Gmail
                        </a>
                        <a
                          href={`https://outlook.office.com/mail/deeplink/compose?to=${supportEmail}&subject=${encodeURIComponent('AutoLander support request')}&body=${encodeURIComponent(supportFallbackBody)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center justify-center rounded-xl border border-white/10 px-2 py-2 text-[11px] font-black uppercase italic text-white transition hover:bg-white/10"
                        >
                          Outlook
                        </a>
                        <a
                          href={supportFallbackUrl}
                          className="inline-flex items-center justify-center gap-1 rounded-xl border border-white/10 px-2 py-2 text-[11px] font-black uppercase italic text-white transition hover:bg-white/10"
                        >
                          <Mail className="h-3.5 w-3.5" />
                          App
                        </a>
                      </div>
                    </div>
                  )}
                </form>
              </>
            ) : (
              <div className="space-y-4">
              {messages.map((message, index) => (
                <div
                  key={`${message.role}-${index}`}
                  className={`flex gap-3 ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  {message.role === 'assistant' && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-500/15">
                      <Bot className="h-4 w-4 text-blue-400" />
                    </div>
                  )}
                  <div
                    className={`max-w-[82%] rounded-3xl px-4 py-3 text-sm font-medium leading-relaxed ${
                      message.role === 'user'
                        ? 'bg-blue-600 text-white'
                        : 'border border-white/10 bg-white/[0.04] text-slate-200'
                    }`}
                  >
                    <p>{message.content}</p>
                    {(message.handoff || message.demo) && (
                      <div className="mt-4 flex flex-col gap-2">
                        {message.handoff && (
                          <button
                            type="button"
                            onClick={() => setShowSupportForm(true)}
                            className="inline-flex items-center justify-center gap-2 rounded-2xl bg-white px-4 py-2 text-xs font-black uppercase italic text-black transition hover:bg-blue-100"
                          >
                            <Mail className="h-4 w-4" />
                            Contact Support
                          </button>
                        )}
                        <button
                          type="button"
                          data-demo-application-trigger="true"
                          onPointerEnter={onWarmDemo}
                          onPointerDown={onBookDemo}
                          onFocus={onWarmDemo}
                          onTouchStart={onWarmDemo}
                          onClick={onBookDemo}
                          className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-black uppercase italic transition ${
                            message.demo
                              ? 'bg-white text-black hover:bg-blue-100'
                              : 'border border-white/10 text-white hover:bg-white/10'
                          }`}
                        >
                          <ClipboardCheck className="h-4 w-4" />
                          Book Demo
                        </button>
                      </div>
                    )}
                  </div>
                  {message.role === 'user' && (
                    <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white/10">
                      <UserRound className="h-4 w-4 text-slate-300" />
                    </div>
                  )}
                </div>
              ))}

              {isSending && (
                <div className="flex items-center gap-3 text-xs font-bold uppercase tracking-widest text-slate-500">
                  <Loader2 className="h-4 w-4 animate-spin text-blue-400" />
                  Thinking
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
            )}
          </div>

          {!showSupportForm && (
          <div className="shrink-0 border-t border-white/10 p-4">
            {/* Once the visitor types an own question, the suggestions step aside so the
                answer gets the whole panel. */}
            {openQuestions.length > 0 && (
              <div className="mb-3 flex flex-wrap gap-2">
                {openQuestions.map((item) => (
                  <button
                    key={item.q}
                    type="button"
                    onClick={() => answerQuick(item)}
                    disabled={isSending}
                    className="rounded-full border border-white/10 px-3 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-400 transition hover:border-blue-400/50 hover:text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {item.q}
                  </button>
                ))}
              </div>
            )}

            {TURNSTILE_SITE_KEY && <div ref={turnstileRef} />}

            <form
              onSubmit={(event) => {
                event.preventDefault();
                sendMessage();
              }}
              className="flex items-center gap-2"
            >
              <input
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                placeholder="Ask about AutoLander..."
                maxLength={600}
                className="min-w-0 flex-1 rounded-2xl border border-white/10 bg-white/[0.04] px-4 py-3 text-sm font-medium text-white outline-none transition placeholder:text-slate-600 focus:border-blue-400/60"
              />
              <button
                type="submit"
                disabled={isSending || !draft.trim()}
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-600 text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:bg-slate-800 disabled:text-slate-500"
                aria-label="Send message"
              >
                {isSending ? <Loader2 className="h-5 w-5 animate-spin" /> : <Send className="h-5 w-5" />}
              </button>
            </form>
            {error && <p className="mt-3 text-xs font-bold text-amber-300">{error}</p>}
          </div>
          )}
        </div>
      )}

      <button
        type="button"
        onClick={toggleAssistant}
        className={`group flex items-center gap-3 rounded-2xl border border-blue-400/30 bg-blue-600 px-5 py-4 text-white shadow-2xl shadow-blue-600/30 transition-all duration-300 hover:-translate-y-1 hover:bg-blue-500 ${
          launcherVisible
            ? 'translate-y-0 opacity-100'
            : 'pointer-events-none translate-y-4 opacity-0 md:pointer-events-auto md:translate-y-0 md:opacity-100'
        }`}
        aria-label="Open AutoLander chat assistant"
      >
        <MessageCircle className="h-5 w-5" />
        <span className="hidden text-sm font-black uppercase italic tracking-tight sm:inline">
          Ask AutoLander
        </span>
      </button>
    </div>
  );
}
