export const GA_EVENTS = Object.freeze(['generate_lead', 'ai_scan_request', 'application_opened', 'outbound_click', 'chat_opened']);
// Where a form was left and which question showed an error (form-left.js). Counted by Cloudflare under this name only: no
// Zaraz trigger, so no tool is told.
export const FORM_LEFT = /^form_(?:(?:left|away)_(?:none|name|email|phone|role|vehicles|website)(?:_error)?|error_(?:name|email|phone|role|vehicles|website|server))$/;

export function gaEvent(name, params = {}) {
  if (!(GA_EVENTS.includes(name) || FORM_LEFT.test(name)) || typeof window === 'undefined') return false;
  try {
    if (window.alTags?.ga) return window.alTags.ga(name, params);
    (window.alTagsQ = window.alTagsQ || []).push(['ga', name, params]);
    return true;
  } catch { return false; }
}
