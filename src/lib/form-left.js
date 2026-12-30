import { useEffect, useRef } from 'react';
import { errorField, lastField } from './demo-form.js';
import { gaEvent } from './ga.js';

// Where people stop filling in a form, so the question that sends them away can be mended. Told is only the NAME of the
// last filled field, never what was typed, and never to Meta. The field stands in the event's own name: Cloudflare counts
// page events by name and page, so nothing has to be set up there or in Analytics (names: FORM_LEFT in ga.js).
//   form_left_<field>   the form was closed or the page was left without sending it
//   form_away_<field>   the first time the tab went to the background with the form open; the visitor may come back
//   ..._error           an error message stood in the form at that moment
//   form_error_<field>  a question showed an error for the first time while the form was open ('server' = it could not be sent)
// Returns the function the form calls once it has been sent: from then on nothing is told.
export function useFormLeft(form, error) {
  const now = useRef({ form, error, sent: false, refused: new Set() });
  useEffect(() => { now.current.form = form; now.current.error = error; }, [form, error]);
  useEffect(() => {
    const field = errorField(error);
    if (!field || now.current.refused.has(field)) return;
    now.current.refused.add(field);
    gaEvent(`form_error_${field}`);
  }, [error]);
  useEffect(() => {
    const told = new Set();
    const tell = (how) => {
      const { form: seen, error: shown, sent } = now.current;
      if (sent || told.has('left') || told.has(how)) return;
      told.add(how);
      gaEvent(`form_${how}_${lastField(seen)}${shown ? '_error' : ''}`);
    };
    const onPageHide = () => tell('left');
    const onHidden = () => { if (document.visibilityState === 'hidden') tell('away'); };
    window.addEventListener('pagehide', onPageHide);
    document.addEventListener('visibilitychange', onHidden);
    return () => {
      window.removeEventListener('pagehide', onPageHide);
      document.removeEventListener('visibilitychange', onHidden);
      tell('left');
    };
  }, []);
  return () => { now.current.sent = true; };
}
