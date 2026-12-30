// Two small rules for the demo form (DemoApplication) and the buttons that open it.

// A mouse press opens the form at once. A finger or a pen waits for the click: a scroll that only starts on a demo
// button (the bar at the bottom of the phone screen) sends a pointerdown and no click, and must not open the form.
export function skipDemoPress(event) {
  if (event?.type !== 'pointerdown') return false;
  if (event.button !== undefined && event.button !== 0) return true;
  if (event.pointerType && event.pointerType !== 'mouse') return true;
  event.preventDefault?.();
  return false;
}

const TYPED_FIELDS = ['fullName', 'email', 'phone', 'role', 'vehicleCount', 'inventoryUrl'];

export function hasTyped(form) {
  return TYPED_FIELDS.some((key) => String(form?.[key] || '').trim() !== '');
}

const FIELD_NAMES = { fullName: 'name', email: 'email', phone: 'phone', role: 'role', vehicleCount: 'vehicles', inventoryUrl: 'website' };

// How far a visitor came: the name of the last filled field, in the order of the form. The name only, never what was typed.
export function lastField(form) {
  const filled = TYPED_FIELDS.filter((key) => String(form?.[key] || '').trim() !== '');
  return filled.length ? FIELD_NAMES[filled[filled.length - 1]] : 'none';
}

// What a visitor typed before closing the form, so opening it again does not start from empty. Kept in this page's
// memory only: nothing is stored, and a sent application clears it.
let draft = null;

export function readDraft() {
  return draft;
}

export function keepDraft(form) {
  draft = hasTyped(form) ? { ...form } : null;
}

export function clearDraft() {
  draft = null;
}
