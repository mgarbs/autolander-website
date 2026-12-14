// Colour roles for the staff console, set once on the shell root as CSS custom properties and
// used by every new surface as `bg-(--al-surface)`, `text-(--al-muted)` and so on.
//
// The look is flat near-black: elevation is a lightness step, never a shadow. Colour is kept
// for data. `data` (the brand's electric blue) marks post volume; the three status steps mean
// state and nothing else. Checked with the dataviz palette validator on the #101113 surface:
// good/warn/bad separate under colour-vision deficiency (worst pair dE 9.7) and all clear 3:1.
// `warn` sits above the validator's equal-weight lightness band on purpose (a warning may be
// the brightest mark), and health is always labelled as well as coloured.
export const CONSOLE_VARS = Object.freeze({
  '--al-ground': '#050505',
  '--al-surface': '#101113',
  '--al-raised': '#1a1b1f',
  '--al-active': '#25272c',
  '--al-border': '#1f2125',
  '--al-rule': '#18191d',
  '--al-control': '#3d4047',
  '--al-text': '#ffffff',
  '--al-muted': '#b4b4b4',
  '--al-faint': '#949494',
  '--al-data': '#338ced',
  '--al-good': '#19b394',
  '--al-warn': '#e5a93b',
  '--al-bad': '#e5484d',
  '--al-idle': '#6f7379',
});

export const HEALTH_COLOR = Object.freeze({
  red: 'var(--al-bad)',
  yellow: 'var(--al-warn)',
  green: 'var(--al-good)',
  gray: 'var(--al-idle)',
});
