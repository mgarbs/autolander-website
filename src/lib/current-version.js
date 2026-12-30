// A page whose files are gone (a release went live while it was open) loads the current version once. Two places do that and
// share this memory, so together they do it at most once a minute: src/lib/load-part.js (a part that loads later) and the
// boot loader in scripts/spa-shell.mjs (the entry file itself).
export const CURRENT_VERSION_KEY = 'al_current_version_at';
export const CURRENT_VERSION_PAUSE_MS = 60_000;
