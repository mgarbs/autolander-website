// Content-quality gate for the Avalanche article modules. Runs on every `npm test`, so a
// future article edit that breaks a link, drops below the quality bar, or references a
// missing studio image fails CI-style instead of shipping.
import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

import { SUGGESTED_ORDER, SILOS } from '../scripts/seo/articles/article-system.mjs';
import {
  EM_DASH_RE, CONTRAST_TIC_RE, FORBIDDEN_CLAIMS, collectText,
} from '../scripts/seo/articles/content-rules.mjs';
import { NAV } from '../scripts/seo/registry.mjs';
import { ARTICLES as A } from '../scripts/seo/articles/data-articles-marketplace-a.mjs';
import { ARTICLES as B } from '../scripts/seo/articles/data-articles-marketplace-b.mjs';
import { ARTICLES as P } from '../scripts/seo/articles/data-articles-photos.mjs';
import { ARTICLES as G } from '../scripts/seo/articles/data-articles-growth.mjs';
import { ARTICLES as M } from '../scripts/seo/articles/data-articles-meta-tools.mjs';
import { ARTICLES as C } from '../scripts/seo/articles/data-articles-compare.mjs';
import { ARTICLES as AEO } from '../scripts/seo/articles/data-articles-aeo-geo.mjs';
import { ARTICLES as L27 } from '../scripts/seo/articles/data-articles-2027-01-leads.mjs';
import { ARTICLES as M27 } from '../scripts/seo/articles/data-articles-2027-01-marketplace.mjs';
import { ARTICLES as O27 } from '../scripts/seo/articles/data-articles-2027-01-other.mjs';
import { DRIP_ARTICLES } from '../scripts/seo/articles/drip-articles.mjs';
import { COMPETITORS } from '../scripts/compare-data.mjs';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const ALL = [...A, ...B, ...P, ...G, ...M, ...C, ...AEO, ...L27, ...M27, ...O27];

// Inline links may point only at evergreen pages (drafts would 404). Sibling links are
// injected by the build system, never hand-written.
const WHITELIST = new Set([
  ...Object.values(NAV).map((n) => n.path),
  ...Object.values(COMPETITORS).map((c) => `/compare/${c.slug}/`),
  '/', '/#pricing', '/compare/',
  // The AEO money page's stable in-page anchors (ids in src/ai/static-mirror.js + AiSections.jsx).
  ...['#scan-form', '#plans', '#faq', '#what-is-aeo-geo'].map((hash) => NAV.aiVisibility.path + hash),
]);

test('all 96 articles exist, slugs match the drip order exactly', () => {
  assert.equal(ALL.length, 96);
  assert.deepEqual(ALL.map((a) => a.slug).sort(), [...SUGGESTED_ORDER].sort());
  assert.deepEqual(DRIP_ARTICLES.map((a) => a.slug).sort(), ALL.map((a) => a.slug).sort(),
    'drip-articles.mjs aggregates every content module');
});

// House style for the 2026-09-12 Meta-tools, 2026-09-26 comparison and 2026-09-30 AEO and GEO
// articles (Michael): no em-dashes or en-dashes, and none of the "that's not X. It's Y."
// negation-then-reveal cadence.
test('the Meta-tools, comparison and AEO articles carry no em-dashes, en-dashes, or negation-reveal cadence', () => {
  for (const art of [...M, ...C, ...AEO, ...L27, ...M27, ...O27]) {
    const body = [
      art.title, art.description, art.h1, art.anchor, art.crumb, ...collectText(art), art.cta?.heading, art.cta?.sub,
    ].filter(Boolean).join('\n');
    assert.ok(!EM_DASH_RE.test(body), `${art.slug}: contains an em-dash or en-dash`);
    assert.ok(!CONTRAST_TIC_RE.test(body), `${art.slug}: "not X. It's Y." cadence at ${body.match(CONTRAST_TIC_RE)?.[0]}`);
  }
});

test('every article carries the required fields and a valid silo', () => {
  for (const art of ALL) {
    for (const f of ['slug', 'silo', 'anchor', 'crumb', 'primaryKeyword', 'title', 'description', 'h1', 'tldr', 'sections', 'faq', 'cta']) {
      assert.ok(art[f], `${art.slug} missing ${f}`);
    }
    assert.ok(SILOS[art.silo], `${art.slug}: unknown silo ${art.silo}`);
    assert.ok(art.title.length <= 70, `${art.slug}: title too long (${art.title.length})`);
    assert.ok(art.description.length >= 110 && art.description.length <= 175, `${art.slug}: description ${art.description.length} chars`);
    assert.ok(art.faq.length >= 3, `${art.slug}: only ${art.faq.length} FAQ entries`);
    assert.ok(art.sections.length >= 4, `${art.slug}: only ${art.sections.length} sections`);
    assert.ok(art.cta.heading && art.cta.sub, `${art.slug}: incomplete cta`);
  }
});

// A /guide/ path is a sibling article unless the registry owns it (the evergreen guides live in
// NAV; drip articles never do). Derived from NAV so a new evergreen guide does not need this
// list touched — the 2026-09-03 guides had silently fallen off the old hardcoded version.
const EVERGREEN_GUIDE_PATHS = new Set(Object.values(NAV).map((n) => n.path).filter((p) => p.startsWith('/guide/')));
const COMPARE_ARTICLE_PATHS = new Set(C.map((a) => `/compare/${a.slug}/`));
// AEO articles live under /aeo-geo/ and reach each other ONLY through publish-aware (@slug) tokens.
const AEO_ARTICLE_PATHS = new Set(AEO.map((a) => `/aeo-geo/${a.slug}/`));

test('inline links stay on the evergreen whitelist (no hand-written sibling links)', () => {
  for (const art of ALL) {
    for (const text of collectText(art)) {
      for (const m of String(text).matchAll(/\]\((\/[^)\s]*)\)/g)) {
        const href = m[1];
        assert.ok(WHITELIST.has(href), `${art.slug}: inline link ${href} not on whitelist`);
        assert.ok(!href.startsWith('/guide/') || EVERGREEN_GUIDE_PATHS.has(href),
          `${art.slug}: links a sibling article directly (${href})`);
        assert.ok(!COMPARE_ARTICLE_PATHS.has(href),
          `${art.slug}: links a sibling article directly (${href})`);
        assert.ok(!AEO_ARTICLE_PATHS.has(href) && !href.startsWith('/aeo-geo/'),
          `${art.slug}: links an AEO article directly (${href}); use [anchor](@slug)`);
      }
    }
  }
});

test('figure/image sections reference studio files that exist (with -550 variants)', () => {
  for (const art of ALL) {
    for (const s of art.sections) {
      const paths = [];
      if (s.type === 'figure') paths.push(s.before, s.after);
      if (s.type === 'image') paths.push(s.src);
      for (const p of paths) {
        assert.ok(p.startsWith('/studio/'), `${art.slug}: image outside /studio/ (${p})`);
        assert.ok(existsSync(resolve(ROOT, 'public', p.replace(/^\//, ''))), `${art.slug}: missing file ${p}`);
        if (s.type === 'figure') {
          const variant = p.replace(/\.webp$/, '-550.webp');
          assert.ok(existsSync(resolve(ROOT, 'public', variant.replace(/^\//, ''))), `${art.slug}: missing ${variant}`);
        }
      }
      if (s.type === 'figure') {
        assert.ok(s.beforeAlt && s.afterAlt && s.caption, `${art.slug}: figure missing alt/caption`);
      }
    }
  }
});

test('substance floor: each article carries at least 700 words of body text', () => {
  for (const art of ALL) {
    const words = collectText(art).join(' ').split(/\s+/).filter(Boolean).length;
    assert.ok(words >= 700, `${art.slug}: only ${words} words`);
  }
});

test('the forbidden-claims tripwires stay silent', () => {
  // AutoLander never touches the Marketplace inbox and never guarantees account safety.
  for (const art of ALL) {
    const body = collectText(art).join('\n');
    for (const re of FORBIDDEN_CLAIMS) {
      assert.ok(!re.test(body), `${art.slug}: forbidden claim matches ${re}`);
    }
  }
});
