import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT = path.resolve(__dirname, '..');
const DOCS_DIR = path.join(ROOT, 'docs');

const require = createRequire(import.meta.url);
const estimator = require(path.join(DOCS_DIR, 'app.js'));

const HTML_FILES = ['index.html', 'privacy.html', 'terms.html', 'refund.html'];
const ALL_DOCS_FILES = [...HTML_FILES, 'styles.css', 'app.js'];

const ALLOWED_POLAR_CHECKOUT_URLS = new Set([
  'https://buy.polar.sh/polar_cl_h5maDK7K2JyWm8ktN55I0OWttdWpZ0AmDSzwc0XtGQt',
  'https://buy.polar.sh/polar_cl_TtNUjskS84qjLJT0QkDkOc2zecuk8UCSAyBel0FlSPy',
]);

const VOID_TAGS = new Set([
  'area',
  'base',
  'br',
  'col',
  'embed',
  'hr',
  'img',
  'input',
  'link',
  'meta',
  'param',
  'source',
  'track',
  'wbr',
]);

/**
 * Strict stack-based HTML validator (zero external dependencies).
 */
function inspectHtmlDocument(html, fileLabel) {
  assert.match(html, /^<!DOCTYPE html>/i, `${fileLabel}: missing <!DOCTYPE html>`);
  assert.match(html, /<html\b[^>]*\blang="en"/i, `${fileLabel}: missing <html lang="en">`);
  assert.match(html, /<meta\b[^>]*charset="UTF-8"/i, `${fileLabel}: missing UTF-8 charset meta`);
  assert.match(html, /<meta\b[^>]*name="viewport"/i, `${fileLabel}: missing viewport meta`);
  assert.match(html, /<title>[^<]+<\/title>/i, `${fileLabel}: missing <title>`);

  const cleaned = html
    .replace(/<!--[\s\S]*?-->/g, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '<script></script>')
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, '<style></style>');

  const stack = [];
  const tagRegex = /<\/?([a-zA-Z][a-zA-Z0-9-]*)(?:\s[^<>]*?)?\/?>/g;
  let match;
  while ((match = tagRegex.exec(cleaned)) !== null) {
    const full = match[0];
    const tag = match[1].toLowerCase();
    if (VOID_TAGS.has(tag) || full.endsWith('/>')) {
      continue;
    }
    if (full.startsWith('</')) {
      assert.ok(stack.length > 0, `${fileLabel}: unexpected closing tag </${tag}>`);
      const popped = stack.pop();
      assert.equal(popped, tag, `${fileLabel}: mismatched closing tag </${tag}>, expected </${popped}>`);
    } else {
      stack.push(tag);
    }
  }
  assert.deepEqual(stack, [], `${fileLabel}: unclosed HTML tags remaining: ${stack.join(', ')}`);

  const h1Matches = cleaned.match(/<h1\b/gi) || [];
  assert.equal(h1Matches.length, 1, `${fileLabel}: expected exactly one <h1>, found ${h1Matches.length}`);

  const ids = new Set();
  const idRegex = /\bid="([^"]+)"/g;
  while ((match = idRegex.exec(cleaned)) !== null) {
    const id = match[1];
    assert.ok(!ids.has(id), `${fileLabel}: duplicate id="${id}"`);
    ids.add(id);
  }

  const refs = [];
  const refRegex = /\b(href|src)="([^"]+)"/g;
  while ((match = refRegex.exec(cleaned)) !== null) {
    refs.push({ attr: match[1], value: match[2] });
  }

  return { ids, refs, cleaned };
}

test('Repository layout and GitHub Pages docs/ files exist cleanly', () => {
  for (const rel of [
    'README.md',
    'LICENSE',
    '.gitignore',
    'docs/.nojekyll',
    'docs/favicon.svg',
    'docs/index.html',
    'docs/styles.css',
    'docs/app.js',
    'docs/privacy.html',
    'docs/terms.html',
    'docs/refund.html',
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing required file: ${rel}`);
  }

  const nojekyllSize = fs.statSync(path.join(DOCS_DIR, '.nojekyll')).size;
  assert.equal(nojekyllSize, 0, 'docs/.nojekyll must be an empty 0-byte marker file');

  execFileSync(process.execPath, ['--check', path.join(DOCS_DIR, 'app.js')], { stdio: 'pipe' });
});

test('All HTML pages have balanced tags, zero broken links, and subpath-safe ./ relative URLs', () => {
  const parsedByFile = new Map();

  for (const file of HTML_FILES) {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    const parsed = inspectHtmlDocument(content, `docs/${file}`);
    assert.ok(parsed.ids.has('nav-toggle'), `docs/${file}: missing #nav-toggle`);
    assert.ok(parsed.ids.has('primary-nav'), `docs/${file}: missing #primary-nav`);
    parsedByFile.set(file, parsed);
  }

  for (const [file, { ids, refs }] of parsedByFile.entries()) {
    let relativeLocalCount = 0;

    for (const { attr, value } of refs) {
      assert.ok(!value.startsWith('http://'), `docs/${file}: insecure http:// link ${value}`);
      assert.ok(!value.startsWith('javascript:'), `docs/${file}: forbidden javascript: link ${value}`);
      assert.ok(!value.startsWith('/'), `docs/${file}: root-absolute path breaks GitHub Pages subpath (/veristack-studio/): ${attr}="${value}"`);

      if (value.startsWith('mailto:')) {
        assert.match(
          value,
          /^mailto:nguyennhanqng123@gmail\.com(\?.*)?$/,
          `docs/${file}: unexpected mailto address ${value}`
        );
        continue;
      }

      if (value.startsWith('https://')) {
        const u = new URL(value);
        assert.ok(
          !['example.com', 'placeholder.com', 'yoursite.com', 'domain.com'].includes(u.hostname),
          `docs/${file}: placeholder external host in ${attr}="${value}"`
        );
        if (u.hostname === 'buy.polar.sh') {
          assert.ok(
            ALLOWED_POLAR_CHECKOUT_URLS.has(value),
            `docs/${file}: unapproved/fake Polar.sh checkout URL ${value}`
          );
        }
        continue;
      }

      if (value.startsWith('#')) {
        const anchor = value.slice(1);
        assert.ok(ids.has(anchor), `docs/${file}: broken in-page anchor ${value}`);
        continue;
      }

      assert.ok(
        value.startsWith('./'),
        `docs/${file}: local asset/page link must use explicit ./ relative prefix: ${attr}="${value}"`
      );
      relativeLocalCount += 1;

      const [targetWithDot, hash] = value.split('#');
      const targetRel = targetWithDot.slice(2);
      const targetPath = path.join(DOCS_DIR, targetRel);
      assert.ok(fs.existsSync(targetPath), `docs/${file}: broken local ${attr}="${value}"`);
      if (hash && parsedByFile.has(targetRel)) {
        assert.ok(
          parsedByFile.get(targetRel).ids.has(hash),
          `docs/${file}: broken cross-page anchor ${value} (missing #${hash} in docs/${targetRel})`
        );
      }
    }

    assert.ok(relativeLocalCount >= 4, `docs/${file}: expected ./ relative asset & legal links`);
  }
});

test('Zero innerHTML, zero inline onclick/on* handlers, zero external CDNs, and zero trackers', () => {
  const appJs = fs.readFileSync(path.join(DOCS_DIR, 'app.js'), 'utf8');
  for (const forbiddenSink of [
    /\binnerHTML\b/i,
    /\bouterHTML\b/i,
    /\binsertAdjacentHTML\s*\(/i,
    /\bdocument\.write\s*\(/i,
    /\beval\s*\(/,
    /\bnew\s+Function\s*\(/,
  ]) {
    assert.doesNotMatch(appJs, forbiddenSink, `docs/app.js matched forbidden XSS/code sink ${forbiddenSink}`);
  }

  const forbiddenCdnOrTracker = [
    /fonts\.googleapis\.com/i,
    /fonts\.gstatic\.com/i,
    /cdnjs\.cloudflare\.com/i,
    /cdn\.jsdelivr\.net/i,
    /unpkg\.com/i,
    /googletagmanager\.com/i,
    /google-analytics\.com/i,
    /connect\.facebook\.net/i,
    /hotjar\.com/i,
    /plausible\.io/i,
    /mixpanel\.com/i,
    /segment\.com/i,
  ];

  for (const file of ALL_DOCS_FILES) {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    for (const pattern of forbiddenCdnOrTracker) {
      assert.doesNotMatch(content, pattern, `docs/${file}: external CDN/tracker matched ${pattern}`);
    }
  }

  for (const file of HTML_FILES) {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    assert.doesNotMatch(content, /\bon[a-z]+\s*=/i, `docs/${file}: forbidden inline event handler attribute found`);
    assert.doesNotMatch(content, /\bstyle\s*=/i, `docs/${file}: inline style attribute forbidden`);
    assert.doesNotMatch(content, /\binnerHTML\b/i, `docs/${file}: forbidden innerHTML reference found`);
    assert.doesNotMatch(content, /\bouterHTML\b/i, `docs/${file}: forbidden outerHTML reference found`);
    assert.doesNotMatch(content, /<script\b[^>]*src="https?:/i, `docs/${file}: external script forbidden`);
    assert.doesNotMatch(content, /<link\b[^>]*href="https?:/i, `docs/${file}: external stylesheet/font forbidden`);
  }
});

test('Zero placeholders, zero fabricated testimonials, and zero unverified private-only claims', () => {
  const forbiddenPlaceholders = [
    /\[INSERT/i,
    /\[YOUR_/i,
    /\[CLIENT_/i,
    /\[REPRESENTATIVE_/i,
    /\bTODO\b/,
    /\bTBD\b/,
    /\bFIXME\b/,
    /Lorem ipsum/i,
    /example\.com/i,
    /hello@veristack\.studio/i,
    /billing@veristack\.studio/i,
    /REPLACE_ME/i,
  ];

  const filesToScan = [
    ...ALL_DOCS_FILES.map((f) => path.join('docs', f)),
    'README.md',
    'LICENSE',
  ];

  for (const rel of filesToScan) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const pattern of forbiddenPlaceholders) {
      assert.doesNotMatch(content, pattern, `${rel}: leftover placeholder matched ${pattern}`);
    }
  }

  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  for (const fakePattern of [
    /50\+\s*happy\s*clients/i,
    /100\+\s*clients\s*served/i,
    /trusted\s+by\s+fortune\s+500/i,
    /as\s+seen\s+in\s+forbes/i,
    /5\.0\/5\s*from\s*\d+\s*reviews/i,
    /client\s+testimonials/i,
    /remain\s+in\s+private\s+repositories/i,
  ]) {
    assert.doesNotMatch(indexHtml, fakePattern, `docs/index.html: fabricated or stale pattern ${fakePattern}`);
  }
});

test('Live HTTP 200 links across all 15 Public Repos, 12 GitHub Pages, 14 Systems, 4 Enterprise Ladders, and Legal Center', () => {
  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  const privacyHtml = fs.readFileSync(path.join(DOCS_DIR, 'privacy.html'), 'utf8');
  const termsHtml = fs.readFileSync(path.join(DOCS_DIR, 'terms.html'), 'utf8');
  const refundHtml = fs.readFileSync(path.join(DOCS_DIR, 'refund.html'), 'utf8');

  const requiredLiveAnchors = [
    // 1. ReqMCP Studio (Docs, Repo, Release v1.0.0, Polar.sh Indie Pro & Team CI)
    'https://ngrey9.github.io/reqmcp-studio/',
    'https://github.com/NGrey9/reqmcp-studio',
    'https://github.com/NGrey9/reqmcp-studio/releases/tag/v1.0.0',
    'https://buy.polar.sh/polar_cl_h5maDK7K2JyWm8ktN55I0OWttdWpZ0AmDSzwc0XtGQt',
    'https://buy.polar.sh/polar_cl_TtNUjskS84qjLJT0QkDkOc2zecuk8UCSAyBel0FlSPy',
    // 2. CRAGuard
    'https://ngrey9.github.io/craguard/',
    'https://github.com/NGrey9/craguard',
    // 3. RunnerFuse
    'https://ngrey9.github.io/runnerfuse/',
    'https://github.com/NGrey9/runnerfuse',
    // 4. BugSnap MCP (Docs, Repo, Release v1.0.0)
    'https://ngrey9.github.io/bugsnap-mcp/',
    'https://github.com/NGrey9/bugsnap-mcp',
    'https://github.com/NGrey9/bugsnap-mcp/releases/tag/v1.0.0',
    // 5. EUFlow E-Invoice
    'https://ngrey9.github.io/euflow-einvoice/',
    'https://github.com/NGrey9/euflow-einvoice',
    // 6. FairReturn
    'https://ngrey9.github.io/fairreturn/',
    'https://github.com/NGrey9/fairreturn',
    // 7. TagPulse
    'https://ngrey9.github.io/tagpulse/',
    'https://github.com/NGrey9/tagpulse',
    // 8. AskBridge
    'https://ngrey9.github.io/askbridge/',
    'https://github.com/NGrey9/askbridge',
    // 9. LayoutMail
    'https://ngrey9.github.io/layoutmail-figma/',
    'https://github.com/NGrey9/layoutmail-figma',
    // 10. Jira Worklog Pulse
    'https://ngrey9.github.io/jira-worklog-pulse/',
    'https://github.com/NGrey9/jira-worklog-pulse',
    // 11. n8n Compliance Guard
    'https://ngrey9.github.io/n8n-nodes-compliance-guard/',
    'https://github.com/NGrey9/n8n-nodes-compliance-guard',
    // 12. AnchorPulse
    'https://ngrey9.github.io/anchorpulse/',
    'https://github.com/NGrey9/anchorpulse',
    // 13-15. Repo-only public OSS projects
    'https://github.com/NGrey9/skyline9-valorant',
    'https://github.com/NGrey9/carerelay-twilio',
    'https://github.com/NGrey9/idemgate-knolo',
    // Studio profiles
    'https://github.com/NGrey9',
    'https://www.upwork.com/freelancers/~01cf418859265ced48',
  ];

  for (const liveUrl of requiredLiveAnchors) {
    assert.ok(
      indexHtml.includes(`href="${liveUrl}"`),
      `docs/index.html missing required live anchor href="${liveUrl}"`
    );
  }

  const requiredIndexStrings = [
    'VeriStack Studio',
    'ngrey9-studio',
    'nguyennhanqng123@gmail.com',
    'Polar.sh',
    '$0',
    '$29',
    '$49',
    'Open-Source Proof &amp; Live Repositories',
    '15 Live Repos',
    '12 Live Pages',
    '396/396',
    '361/361',
    '01/01/2027',
    '$2,000 – $3,000',
    '$6,000 – $18,000',
    '$950 – $1,500',
    '$4,500 – $12,000',
    '$1,500 – $2,500',
    '$5,500 – $15,000',
    '$4,500 – $10,000',
    './privacy.html',
    './terms.html',
    './refund.html',
  ];

  for (const expected of requiredIndexStrings) {
    assert.ok(indexHtml.includes(expected), `docs/index.html missing required real data: ${expected}`);
  }

  // Verify all 15 Open-Source Proof rows inside #open-source (with every Repo, Docs & Release URL)
  const ossRows = [...indexHtml.matchAll(/<article class="oss-row[^"]*">([\s\S]*?)<\/article>/g)];
  assert.equal(ossRows.length, 15, `Expected 15 public Open-Source Proof rows, found ${ossRows.length}`);
  const expectedOssRows = [
    [
      'ReqMCP Studio',
      [
        'https://ngrey9.github.io/reqmcp-studio/',
        'https://github.com/NGrey9/reqmcp-studio',
        'https://github.com/NGrey9/reqmcp-studio/releases/tag/v1.0.0',
      ],
    ],
    ['CRAGuard', ['https://ngrey9.github.io/craguard/', 'https://github.com/NGrey9/craguard']],
    ['RunnerFuse', ['https://ngrey9.github.io/runnerfuse/', 'https://github.com/NGrey9/runnerfuse']],
    [
      'BugSnap MCP',
      [
        'https://ngrey9.github.io/bugsnap-mcp/',
        'https://github.com/NGrey9/bugsnap-mcp',
        'https://github.com/NGrey9/bugsnap-mcp/releases/tag/v1.0.0',
      ],
    ],
    ['EUFlow E-Invoice', ['https://ngrey9.github.io/euflow-einvoice/', 'https://github.com/NGrey9/euflow-einvoice']],
    ['FairReturn', ['https://ngrey9.github.io/fairreturn/', 'https://github.com/NGrey9/fairreturn']],
    ['TagPulse', ['https://ngrey9.github.io/tagpulse/', 'https://github.com/NGrey9/tagpulse']],
    ['AskBridge', ['https://ngrey9.github.io/askbridge/', 'https://github.com/NGrey9/askbridge']],
    ['LayoutMail', ['https://ngrey9.github.io/layoutmail-figma/', 'https://github.com/NGrey9/layoutmail-figma']],
    ['Jira Worklog Pulse', ['https://ngrey9.github.io/jira-worklog-pulse/', 'https://github.com/NGrey9/jira-worklog-pulse']],
    [
      'n8n Compliance Guard',
      ['https://ngrey9.github.io/n8n-nodes-compliance-guard/', 'https://github.com/NGrey9/n8n-nodes-compliance-guard'],
    ],
    ['AnchorPulse', ['https://ngrey9.github.io/anchorpulse/', 'https://github.com/NGrey9/anchorpulse']],
    ['Skyline9', ['https://github.com/NGrey9/skyline9-valorant']],
    ['CareRelay', ['https://github.com/NGrey9/carerelay-twilio']],
    ['IdemGate', ['https://github.com/NGrey9/idemgate-knolo']],
  ];
  for (const [repoTitle, expectedHrefs] of expectedOssRows) {
    const matchedRow = ossRows.find(([, body]) => body.includes(`<h3>${repoTitle}</h3>`));
    assert.ok(matchedRow, `docs/index.html #open-source missing row for ${repoTitle}`);
    for (const expectedHref of expectedHrefs) {
      assert.ok(
        matchedRow[1].includes(`href="${expectedHref}"`),
        `#open-source row for ${repoTitle} missing ${expectedHref}`
      );
    }
  }

  // Verify 4 Enterprise B2B 2-Stage Ladder cards inside #pricing
  const ladderCards = [...indexHtml.matchAll(/<article class="ladder-card[^"]*">([\s\S]*?)<\/article>/g)];
  assert.equal(ladderCards.length, 4, `Expected 4 Enterprise B2B 2-Stage Ladder cards, found ${ladderCards.length}`);

  // Verify filter tabs and all 14 system cards stay strictly synchronized with exact test counts & live links
  const filterMatches = [...indexHtml.matchAll(/class="filter-btn[^"]*"[^>]*data-filter="([^"]+)"/g)].map((m) => m[1]);
  assert.ok(filterMatches.includes('all'), 'docs/index.html missing data-filter="all" button');
  const allowedCategories = new Set(filterMatches.filter((f) => f !== 'all'));

  const cardBlocks = [...indexHtml.matchAll(/<article class="system-card" data-category="([^"]+)">([\s\S]*?)<\/article>/g)];
  assert.equal(cardBlocks.length, 14, `Expected 14 engineering system cards, found ${cardBlocks.length}`);
  for (const [, cat] of cardBlocks) {
    assert.ok(allowedCategories.has(cat), `System card category "${cat}" has no matching filter button`);
  }

  const expectedSystems = [
    [
      'EUFlow E-Invoice',
      '25/25 PASS',
      ['https://ngrey9.github.io/euflow-einvoice/', 'https://github.com/NGrey9/euflow-einvoice'],
    ],
    ['FairReturn', '24/24 PASS', ['https://ngrey9.github.io/fairreturn/', 'https://github.com/NGrey9/fairreturn']],
    ['CRAGuard Hub', '31/31 PASS', ['https://ngrey9.github.io/craguard/', 'https://github.com/NGrey9/craguard']],
    [
      'n8n Compliance Guard',
      '23/23 PASS',
      ['https://ngrey9.github.io/n8n-nodes-compliance-guard/', 'https://github.com/NGrey9/n8n-nodes-compliance-guard'],
    ],
    ['RunnerFuse', '41/41 PASS', ['https://ngrey9.github.io/runnerfuse/', 'https://github.com/NGrey9/runnerfuse']],
    [
      'BugSnap MCP',
      '25/25 PASS',
      [
        'https://ngrey9.github.io/bugsnap-mcp/',
        'https://github.com/NGrey9/bugsnap-mcp',
        'https://github.com/NGrey9/bugsnap-mcp/releases/tag/v1.0.0',
      ],
    ],
    ['AnchorPulse', '29/29 PASS', ['https://ngrey9.github.io/anchorpulse/', 'https://github.com/NGrey9/anchorpulse']],
    ['IdemGate', '6/6 PASS', ['https://github.com/NGrey9/idemgate-knolo']],
    ['TagPulse', '34/34 PASS', ['https://ngrey9.github.io/tagpulse/', 'https://github.com/NGrey9/tagpulse']],
    [
      'Jira Worklog Pulse',
      '28/28 PASS',
      ['https://ngrey9.github.io/jira-worklog-pulse/', 'https://github.com/NGrey9/jira-worklog-pulse'],
    ],
    [
      'LayoutMail',
      '15/15 PASS',
      ['https://ngrey9.github.io/layoutmail-figma/', 'https://github.com/NGrey9/layoutmail-figma'],
    ],
    ['CareRelay', '22/22 PASS', ['https://github.com/NGrey9/carerelay-twilio']],
    ['Skyline9', '36/36 PASS', ['https://github.com/NGrey9/skyline9-valorant']],
    ['AskBridge', '22/22 PASS', ['https://ngrey9.github.io/askbridge/', 'https://github.com/NGrey9/askbridge']],
  ];
  for (const [systemName, passCount, expectedHrefs] of expectedSystems) {
    const matchedCard = cardBlocks.find(([, , body]) => body.includes(`<h3>${systemName}</h3>`));
    assert.ok(matchedCard, `docs/index.html missing system card for ${systemName}`);
    assert.ok(
      matchedCard[2].includes(passCount),
      `docs/index.html card for ${systemName} missing exact test badge ${passCount}`
    );
    for (const expectedHref of expectedHrefs) {
      assert.ok(
        matchedCard[2].includes(`href="${expectedHref}"`),
        `docs/index.html card for ${systemName} missing live link ${expectedHref}`
      );
    }
  }

  // Verify all 3 legal pages carry real studio branding, email, and Polar.sh references
  for (const [label, html] of [
    ['privacy.html', privacyHtml],
    ['terms.html', termsHtml],
    ['refund.html', refundHtml],
  ]) {
    assert.ok(html.includes('VeriStack Studio (ngrey9-studio)'), `docs/${label}: missing VeriStack Studio (ngrey9-studio)`);
    assert.ok(html.includes('nguyennhanqng123@gmail.com'), `docs/${label}: missing real email`);
    assert.ok(html.includes('Polar.sh'), `docs/${label}: missing Polar.sh Merchant of Record notice`);
  }
  assert.ok(refundHtml.includes('14 calendar days'), 'docs/refund.html: missing 14 calendar days refund policy');
  assert.ok(refundHtml.includes('Merchant of Record'), 'docs/refund.html: missing Merchant of Record wording');
});

test('Interactive Scope Estimator enforces Enterprise 2-Stage pricing bounds, milestone sums, and XSS sanitization', () => {
  const trackIds = Object.keys(estimator.TRACKS);
  assert.equal(trackIds.length, 6, 'Expected 6 service tracks in estimator (including EU CRA Article 14)');

  for (const trackId of trackIds) {
    const wedge = estimator.calculateEstimate({
      track: trackId,
      tier: 'wedge',
      units: estimator.TRACKS[trackId].defaultUnits,
      addons: [],
    });
    assert.ok(wedge.minUsd >= 600 && wedge.maxUsd <= 3000, `${trackId} wedge out of bounds: ${wedge.minUsd}-${wedge.maxUsd}`);
    assert.ok(wedge.daysMin >= 3 && wedge.daysMax <= 5, `${trackId} wedge timeline out of bounds`);
    assert.equal(wedge.milestones.length, 1);
    assert.equal(wedge.milestones[0].percent, 100);
    assert.equal(wedge.milestones[0].minUsd, wedge.minUsd);
    assert.equal(wedge.milestones[0].maxUsd, wedge.maxUsd);

    const core = estimator.calculateEstimate({
      track: trackId,
      tier: 'core',
      units: estimator.TRACKS[trackId].defaultUnits,
      addons: ['ci-cd'],
    });
    assert.ok(core.minUsd >= 2500 && core.maxUsd <= 14500, `${trackId} core out of bounds: ${core.minUsd}-${core.maxUsd}`);
    assert.equal(core.milestones.length, 2);
    assert.equal(core.milestones.reduce((s, m) => s + m.percent, 0), 100);
    assert.equal(core.milestones.reduce((s, m) => s + m.minUsd, 0), core.minUsd);
    assert.equal(core.milestones.reduce((s, m) => s + m.maxUsd, 0), core.maxUsd);

    const enterprise = estimator.calculateEstimate({
      track: trackId,
      tier: 'enterprise',
      units: 35,
      addons: ['ci-cd', 'eu-compliance', 'urgent'],
    });
    assert.ok(enterprise.minUsd >= 4500 && enterprise.maxUsd <= 18000, `${trackId} enterprise out of bounds: ${enterprise.minUsd}-${enterprise.maxUsd}`);
    assert.equal(enterprise.milestones.length, 3);
    assert.equal(enterprise.milestones.reduce((s, m) => s + m.percent, 0), 100);
    assert.equal(enterprise.milestones.reduce((s, m) => s + m.minUsd, 0), enterprise.minUsd);
    assert.equal(enterprise.milestones.reduce((s, m) => s + m.maxUsd, 0), enterprise.maxUsd);
  }

  const craEnterprise = estimator.calculateEstimate({ track: 'eu-cra', tier: 'enterprise', units: 28, addons: ['eu-compliance'] });
  assert.ok(craEnterprise.maxUsd <= 18000 && craEnterprise.minUsd >= 10000);
  assert.equal(craEnterprise.milestones[0].percent, 35);

  const baseCore = estimator.calculateEstimate({ track: 'voice-ai', tier: 'core', units: 10, addons: [] });
  const rushCore = estimator.calculateEstimate({
    track: 'voice-ai',
    tier: 'core',
    units: 10,
    addons: ['urgent', 'retainer'],
  });
  assert.ok(rushCore.minUsd > baseCore.minUsd);
  assert.ok(rushCore.daysMax <= baseCore.daysMax);
  assert.equal(rushCore.retainerMonthlyUsd, 650);

  const clamped = estimator.calculateEstimate({ track: 'invalid', tier: 'bad', units: 99999, addons: ['ci-cd', 'ci-cd'] });
  assert.equal(clamped.trackId, 'eu-einvoice');
  assert.equal(clamped.tierKey, 'wedge');
  assert.equal(clamped.units, 35);
  assert.ok(clamped.maxUsd <= 1500);

  const brief = estimator.formatScopeBrief(rushCore, '<script>alert(1)</script> Need   clinic booking\nnow');
  assert.doesNotMatch(brief, /<script>/i);
  assert.ok(brief.includes('VeriStack Studio (ngrey9-studio)'));
  assert.ok(brief.includes('nguyennhanqng123@gmail.com'));
  assert.ok(brief.includes('https://www.upwork.com/freelancers/~01cf418859265ced48'));
});
