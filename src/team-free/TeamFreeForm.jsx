import { useEffect, useRef, useState } from 'react';
import { Check, Loader2, ShieldCheck, UserRound, X, createLucideIcon } from 'lucide-react';
import { clearDraft, hasTyped, keepDraft, readDraft, storeSite } from '../lib/demo-form.js';
import { useFormLeft } from '../lib/form-left.js';
import {
  formatPhoneInput,
  hasFirstAndLastName,
  isValidEmail,
  noteFormOpened,
  phoneE164,
  sendRequest,
} from './request.js';

/**
 * The request form of /team-first-month-free/: the look and the questions of the /team/ demo form
 * (components/DemoApplication.jsx) with this offer's words around them, sent by request.js. It opens in the page's own dialog and says so there when the
 * request has arrived. If it could not be sent, the phone number stands right beside the message; the page hands it in
 * (`contact`), because importing the page's copy here would tie the two chunks together.
 */

// Lucide's globe and warehouse, drawn here: only the shared demo form uses them, and importing them from this file too
// would split them out of its chunk.
const Globe = createLucideIcon('globe', [
  ['circle', { cx: '12', cy: '12', r: '10', key: 'ring' }],
  ['path', { d: 'M12 2a14.5 14.5 0 0 0 0 20 14.5 14.5 0 0 0 0-20', key: 'meridian' }],
  ['path', { d: 'M2 12h20', key: 'equator' }],
]);
const Warehouse = createLucideIcon('warehouse', [
  ['path', { d: 'M18 21V10a1 1 0 0 0-1-1H7a1 1 0 0 0-1 1v11', key: 'door' }],
  ['path', { d: 'M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 1.132-1.803l7.95-3.974a2 2 0 0 1 1.837 0l7.948 3.974A2 2 0 0 1 22 8z', key: 'hall' }],
  ['path', { d: 'M6 13h12', key: 'upper' }],
  ['path', { d: 'M6 17h12', key: 'lower' }],
]);

// What stands around the questions: the offer stays in sight from the ad to the confirmation.
const FORM = {
  badge: 'New teams of 3 or more',
  heading: 'Get your first month free',
  text: "It starts with a 15-minute demo on your own cars, and you don't need a card for it. Send this, then pick your time from the link we send you.",
  button: 'Get my free month',
  foot: 'Nothing starts and nothing is charged until you say so.',
  sentHeading: "You're in. Now pick your 15 minutes.",
  sent: (way) => `We just sent you the link by ${way}. Open it now and grab a time that fits your day.`,
  sentComputer: "Pick a time when you'll be at a computer. AutoLander runs on Windows or Mac, so that's where the demo happens. We go through your free month on the same call.",
  sentLost: "Can't find it?",
  sentLostEnd: "and we'll set it up with you.",
};

// Salespeople see the ad too, and the free month is for a whole store. Once they say who they are, the form says what
// they can have on their own. The questions, their order and what is sent stay the same.
const FORM_SALESPERSON = {
  ...FORM,
  badge: 'For salespeople',
  heading: 'Post your first 5 cars free',
  note: "You don't have to wait for your manager. Your first 5 cars go up free, no card. The free month is for a whole store, so an owner or manager signs up for that one.",
  button: 'Get my 5 free posts',
  sentComputer: "Pick a time when you'll be at a computer. AutoLander runs on Windows or Mac, so that's where the demo happens. We go through your 5 free posts on the same call.",
};

// The value sent and the wording shown for it.
const ROLES = [['Owner', 'Owner / Dealer principal'], ['Manager', 'GM / Sales manager'], ['Sales Rep', 'Salesperson']];
const VEHICLE_COUNTS = ['1-50', '51-150', '151+'];
const NO_ERRORS = { fullName: false, email: false, phone: false, role: false, vehicleCount: false, inventoryUrl: false };

const initialForm = {
  fullName: '',
  email: '',
  phone: '',
  role: '',
  inventoryUrl: '',
  vehicleCount: '',
  smsConsent: true,
  company: '',
};

const FIELD = 'w-full rounded-xl border bg-white/5 text-white outline-none placeholder:text-slate-500 focus:ring-2 focus:ring-blue-500/30';
const fieldBorder = (bad) => (bad ? 'border-red-500/70 focus:border-red-500/70' : 'border-white/10 focus:border-blue-500/60');
const CHOICE = 'flex min-h-[2.75rem] items-center justify-center rounded-lg font-black tracking-tight transition-all';
const choiceColor = (active) => (active ? 'bg-blue-600 text-white shadow-lg shadow-blue-600/30' : 'text-slate-400 hover:text-white');
const REACH_US = 'flex min-h-[2.75rem] flex-1 items-center justify-center whitespace-nowrap rounded-xl border border-white/15 bg-white/5 px-4 text-sm font-bold text-white transition-colors hover:bg-white/10';

// What stops the form from being sent: the message and the field it belongs to.
function problemWith(form) {
  if (!hasFirstAndLastName(form.fullName)) return ['Enter your first and last name.', 'fullName'];
  if (!isValidEmail(form.email)) return ['Enter a valid email, like you@dealership.com.', 'email'];
  if (!phoneE164(form.phone)) return ['Enter a valid mobile number, e.g. (212) 555-0123.', 'phone'];
  if (!form.role) return ['Tell us your role at the dealership.', 'role'];
  if (!form.vehicleCount) return ['Select how many vehicles are in your inventory.', 'vehicleCount'];
  if (!storeSite(form.inventoryUrl)) return ['Type your store’s website, or just the store’s name.', 'inventoryUrl'];
  return null;
}

export default function TeamFreeForm({ onClose, contact }) {
  const [phase, setPhase] = useState('capture');
  const [form, setForm] = useState(() => readDraft() || initialForm);
  const [formError, setFormError] = useState('');
  const [notSent, setNotSent] = useState(false);
  const [invalid, setInvalid] = useState(NO_ERRORS);
  const errorRef = useRef(null);
  const words = form.role === 'Sales Rep' ? FORM_SALESPERSON : FORM;

  useEffect(() => { noteFormOpened(); }, []);
  useEffect(() => { keepDraft(form); }, [form]);
  const markSent = useFormLeft(form, formError);
  // The panel is back at its top after a failed sending, the message stands at its end.
  useEffect(() => { if (notSent) errorRef.current?.scrollIntoView({ block: 'center' }); }, [notSent]);

  const mark = (key, bad) => setInvalid((current) => (current[key] === bad ? current : { ...current, [key]: bad }));
  const update = (key, value) => {
    setForm((current) => ({ ...current, [key]: value }));
    if (key in NO_ERRORS) mark(key, false);
  };

  // As in the shared form: a tap beside it closes it while it is still empty, afterwards only the X does.
  const onBackdrop = () => {
    if (phase !== 'success' && hasTyped(form)) return;
    onClose();
  };

  const submit = async (event) => {
    event.preventDefault();
    setNotSent(false);
    const problem = problemWith(form);
    if (problem) {
      setFormError(problem[0]);
      if (problem[1]) mark(problem[1], true);
      return;
    }
    setPhase('submitting');
    setFormError('');
    let message = 'Something went wrong submitting your application. Try again.';
    try {
      if (await sendRequest(form)) {
        markSent();
        clearDraft();
        setPhase('success');
        return;
      }
    } catch {
      message = 'Network hiccup. Try again.';
    }
    setFormError(message);
    setNotSent(true);
    setPhase('capture');
  };

  return (
    <div
      onClick={onBackdrop}
      className="demo-application-backdrop fixed inset-0 z-[100] flex items-center justify-center bg-black/80 px-4 py-8 backdrop-blur-md"
    >
      <div
        onClick={(event) => event.stopPropagation()}
        className="demo-application-panel relative max-h-[88vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/10 bg-[#0a0a0f]/95 p-6 shadow-2xl shadow-black/60"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/5 text-slate-400 transition-colors hover:bg-white/10 hover:text-white"
        >
          <X className="h-4 w-4" />
        </button>

        {phase !== 'success' && (
          <div className="mb-5 pr-10">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-3 py-1 text-[10px] font-black uppercase tracking-widest text-emerald-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              {words.badge}
            </div>
            <h2 className="text-2xl font-black uppercase italic tracking-tight text-white">{words.heading}</h2>
            <p className="mt-2 text-sm font-medium leading-relaxed text-slate-300">{words.text}</p>
          </div>
        )}

        {phase === 'capture' && (
          <form onSubmit={submit} noValidate className="space-y-4">
            <input
              required
              type="text"
              placeholder="First and last name"
              aria-label="First and last name"
              autoComplete="name"
              value={form.fullName}
              onChange={(event) => update('fullName', event.target.value)}
              aria-invalid={invalid.fullName}
              className={`${FIELD} ${fieldBorder(invalid.fullName)} p-3`}
            />

            <input
              required
              type="email"
              inputMode="email"
              placeholder="Email"
              aria-label="Email"
              autoComplete="email"
              value={form.email}
              onChange={(event) => update('email', event.target.value)}
              onBlur={() => mark('email', form.email.trim() !== '' && !isValidEmail(form.email))}
              aria-invalid={invalid.email}
              className={`${FIELD} ${fieldBorder(invalid.email)} p-3`}
            />

            <input
              required
              type="tel"
              inputMode="tel"
              placeholder="Mobile phone"
              aria-label="Mobile phone"
              autoComplete="tel"
              value={form.phone}
              onChange={(event) => update('phone', formatPhoneInput(event.target.value))}
              onBlur={() => mark('phone', form.phone.trim() !== '' && !phoneE164(form.phone))}
              aria-invalid={invalid.phone}
              className={`${FIELD} ${fieldBorder(invalid.phone)} p-3`}
            />

            <div className="space-y-3 border-t border-white/5 pt-4">
              <p className="text-[11px] font-black uppercase tracking-[0.18em] text-slate-500">Dealership profile</p>

              <div>
                <span
                  id="team-free-role"
                  className={`mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest ${invalid.role ? 'text-red-400' : 'text-slate-400'}`}
                >
                  <UserRound className="h-3.5 w-3.5" /> Your role <span aria-hidden="true">*</span>
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="team-free-role"
                  aria-required="true"
                  aria-invalid={invalid.role}
                  className={`grid grid-cols-3 gap-1 rounded-xl border bg-white/[0.03] p-1 ${invalid.role ? 'border-red-500/70' : 'border-white/[0.06]'}`}
                >
                  {ROLES.map(([role, label]) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={form.role === role}
                      key={role}
                      onClick={() => update('role', role)}
                      className={`${CHOICE} px-1 text-center text-[11px] uppercase leading-tight ${choiceColor(form.role === role)}`}
                    >
                      {label}
                    </button>
                  ))}
                </div>
                <div role="status">
                  {words.note && (
                    <p className="mt-2 rounded-xl border border-emerald-400/20 bg-emerald-400/10 p-3 text-xs font-semibold leading-relaxed text-emerald-100">{words.note}</p>
                  )}
                </div>
              </div>

              <div>
                <span
                  id="team-free-vehicles"
                  className={`mb-1.5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest ${invalid.vehicleCount ? 'text-red-400' : 'text-slate-400'}`}
                >
                  <Warehouse className="h-3.5 w-3.5" /> Vehicles in inventory <span aria-hidden="true">*</span>
                </span>
                <div
                  role="radiogroup"
                  aria-labelledby="team-free-vehicles"
                  aria-required="true"
                  aria-invalid={invalid.vehicleCount}
                  className={`grid grid-cols-3 gap-1 rounded-xl border bg-white/[0.03] p-1 ${invalid.vehicleCount ? 'border-red-500/70' : 'border-white/[0.06]'}`}
                >
                  {VEHICLE_COUNTS.map((option) => (
                    <button
                      type="button"
                      role="radio"
                      aria-checked={form.vehicleCount === option}
                      key={option}
                      onClick={() => update('vehicleCount', option)}
                      className={`${CHOICE} text-sm ${choiceColor(form.vehicleCount === option)}`}
                    >
                      {option}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <div className="relative">
                  <Globe className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
                  <input
                    required
                    type="text"
                    inputMode="url"
                    placeholder="Website or inventory link"
                    aria-label="Website or inventory link"
                    autoComplete="url"
                    value={form.inventoryUrl}
                    onChange={(event) => update('inventoryUrl', event.target.value)}
                    onBlur={() => mark('inventoryUrl', form.inventoryUrl.trim() !== '' && !storeSite(form.inventoryUrl))}
                    aria-invalid={invalid.inventoryUrl}
                    className={`${FIELD} ${fieldBorder(invalid.inventoryUrl)} py-3 pl-9 pr-3`}
                  />
                </div>
                <p className="mt-1.5 pl-1 text-xs font-semibold leading-snug text-slate-300">
                  AutoLander is for dealers and sales reps. We do not sell vehicles or offer financing.
                </p>
              </div>
            </div>

            <label className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/[0.06] bg-white/[0.03] p-3 text-[11px] font-semibold leading-relaxed text-slate-500">
              <input
                type="checkbox"
                checked={form.smsConsent}
                onChange={(event) => update('smsConsent', event.target.checked)}
                className="h-4 w-4 rounded border-white/10 bg-white/5 accent-blue-600"
              />
              <span>Text me about my demo.</span>
            </label>

            {/* Left empty by people. Not named "company": Chrome fills that from a saved address, and the application is refused. */}
            <input
              type="text"
              name="al_hp_q"
              tabIndex="-1"
              autoComplete="off"
              value={form.company}
              onChange={(event) => update('company', event.target.value)}
              className="absolute left-[-9999px] h-px w-px opacity-0"
              aria-hidden="true"
            />

            {formError && (
              <div ref={errorRef} role="alert" className="space-y-3">
                <p className="text-xs font-semibold text-red-400">{formError}</p>
                {notSent && (
                  <div className="flex flex-wrap gap-2">
                    <a href={contact.tel} className={REACH_US}>{contact.call}</a>
                    <a href={contact.sms} className={REACH_US}>{contact.text}</a>
                  </div>
                )}
              </div>
            )}

            <button
              type="submit"
              className="w-full rounded-xl bg-green-600 p-4 text-sm font-black uppercase italic tracking-wider text-white shadow-lg shadow-green-900/30 transition-all hover:bg-green-500 active:scale-[0.99]"
            >
              {words.button}
            </button>
          </form>
        )}

        {phase === 'submitting' && (
          <div className="grid place-items-center gap-3 py-14 text-slate-300">
            <Loader2 className="h-9 w-9 animate-spin text-blue-500" />
            <p className="text-xs font-bold uppercase italic tracking-widest">Submitting application...</p>
          </div>
        )}

        {phase === 'success' && (
          <div role="status" className="grid place-items-center gap-3 py-12 text-center">
            <div className="grid h-16 w-16 place-items-center rounded-full bg-green-500/20 text-green-400">
              <Check className="h-8 w-8" />
            </div>
            <h2 className="text-2xl font-black uppercase italic text-white">{words.sentHeading}</h2>
            <p className="max-w-sm text-base font-semibold leading-relaxed text-white">{words.sent(form.smsConsent ? 'text and email' : 'email')}</p>
            <p className="max-w-sm text-sm leading-relaxed text-amber-100">{words.sentComputer}</p>
            {contact && (
              <p className="max-w-sm text-sm leading-relaxed text-slate-400">
                {words.sentLost} <a href={contact.tel} className="font-bold text-blue-400 underline">{contact.call}</a> {words.sentLostEnd}
              </p>
            )}
          </div>
        )}

        {phase === 'capture' && (
          <div className="mt-5 flex items-center justify-center gap-2 border-t border-white/5 pt-4 text-[10px] font-bold uppercase tracking-tight text-slate-500">
            <Check className="h-3 w-3" />
            {words.foot}
          </div>
        )}
      </div>
    </div>
  );
}
