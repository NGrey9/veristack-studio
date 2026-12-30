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

const EXPECTED_STRICT_CSP =
  "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'none'; base-uri 'none'; form-action 'self'; object-src 'none';";

// All 34 live authorized Polar.sh checkout links for VeriStack Studio (ngrey9-studio) across 14 commercial lines + $49 All-in-One Bundle:
// All-in-One Bundle ($49) + RowFence ($9/$19/$39) + HookGuard ($9/$19/$39) + PinFence ($9/$19/$39) + BurnClamp ($9/$19/$39) + ReqMCP ($29/$49/yr) + MCPKit Pro ($79/$199) + CertCliff 2027 ($39/$129)
// + DataExit Kit ($19/$79/$199) + CRAGuard ($49/$149) + EUFlow E-Invoice ($49/$149) + VaultShield ($24/$49)
// + RunnerFuse ($39/$129) + BugSnap MCP ($29/$99) + TagPulse ($49/$149).
const POLAR_MCP_BUNDLE =
  'https://buy.polar.sh/polar_cl_TrhWQPsqLPKw417NECe9P3SpXUyCEUv7LlsAE1LO8fC';
const POLAR_ROWFENCE_SOLO =
  'https://buy.polar.sh/polar_cl_OVNEGzC96d6FzcPV8SMUrbC2HaRVMhDSrXB7L2Rpz8g';
const POLAR_ROWFENCE_AGENCY =
  'https://buy.polar.sh/polar_cl_X941p5Y3WvmzkG0mow3hwUTpqdRVya0BnrQSc0FRfWF';
const POLAR_ROWFENCE_TEAM =
  'https://buy.polar.sh/polar_cl_RpetNsleWCiEJzyfABqnu1jQrxXwTN5oM3pLE2R9dO5';
const POLAR_HOOKGUARD_SOLO =
  'https://buy.polar.sh/polar_cl_SCZ6ZLmC8eRfGQ1fe49DccxICfYUJ3kukCEWi1QSbQL';
const POLAR_HOOKGUARD_AGENCY =
  'https://buy.polar.sh/polar_cl_duoVpgA2BjqWziYoAp2i1WjfDuYfGk7MzcrnY4VG8y6';
const POLAR_HOOKGUARD_TEAM =
  'https://buy.polar.sh/polar_cl_uolJvjcmuBO3twa6qvjjBTvs0hTohrnmh8tFA1wk5xr';
const POLAR_PINFENCE_SOLO =
  'https://buy.polar.sh/polar_cl_6ZsPAeTxdSxqlsDZQqka8SQj1VO5V72cKOlgd416v9F';
const POLAR_PINFENCE_AGENCY =
  'https://buy.polar.sh/polar_cl_spwlOO7c9KykPiw5nZLE6nKPKWGZaZMRt8OFu174XQh';
const POLAR_PINFENCE_SECOPS =
  'https://buy.polar.sh/polar_cl_bnJicFLUUQ6pU6x7XEK1E60Vbh9ctMMj5alEP2Hudxb';
const POLAR_BURNCLAMP_SOLO =
  'https://buy.polar.sh/polar_cl_pU3ngu6wN1TKhyR8FjNNkXLnlZWBPOpqKQ74B48V3yM';
const POLAR_BURNCLAMP_AGENCY =
  'https://buy.polar.sh/polar_cl_Q3N77m9KDWeIUmbHWWhPd9IZoivWlhNEWR94H0sZx3h';
const POLAR_BURNCLAMP_TEAM =
  'https://buy.polar.sh/polar_cl_ip6Q4liImTa6AukpEtmfyLCRT2JBkiQ6raHj50oRIyj';
const POLAR_REQMCP_INDIE =
  'https://buy.polar.sh/polar_cl_h5maDK7K2JyWm8ktN55I0OWttdWpZ0AmDSzwc0XtGQt';
const POLAR_REQMCP_TEAM =
  'https://buy.polar.sh/polar_cl_TtNUjskS84qjLJT0QkDkOc2zecuk8UCSAyBel0FlSPy';
const POLAR_MCPKIT_SOLO =
  'https://buy.polar.sh/polar_cl_0mHchsCblpdbS93PtJCSiXGApQB9sij3iiEE23Hc6Et';
const POLAR_MCPKIT_AGENCY =
  'https://buy.polar.sh/polar_cl_xk6mV8sTK3shHiafTZmJAnRYEUAjFXegHNi6H2O7gVL';
const POLAR_CERTCLIFF_INDIE =
  'https://buy.polar.sh/polar_cl_MEMuHSn6WPp6FbUtZcr0HiwLJ9Tx3j2Ts3VmF4XzAHy';
const POLAR_CERTCLIFF_TEAM =
  'https://buy.polar.sh/polar_cl_6Gcbn4eWT1eNlTLQfqzgjVDH1lkpUSIHwB7PO0ttGcM';
const POLAR_DATAEXIT_STARTER =
  'https://buy.polar.sh/polar_cl_RVO7fN4waq024PEGisT6WznCNQ334u5aE7qwk3HGJdU';
const POLAR_DATAEXIT_SOLO =
  'https://buy.polar.sh/polar_cl_vV6KFNoYWvdGcXVqilNfCjnJLKrsZ8iwToqFd4Xbio5';
const POLAR_DATAEXIT_ENTERPRISE =
  'https://buy.polar.sh/polar_cl_OsI3n70CNoIne0ShKTEuTAY51c4GJRxbO7FWF4e6LQK';
const POLAR_CRAGUARD_INDIE =
  'https://buy.polar.sh/polar_cl_rkZydixJXerDisAccHGmJJnWnSppFGsuSI5vt4eA1JU';
const POLAR_CRAGUARD_TEAM =
  'https://buy.polar.sh/polar_cl_EspE4Y0w5jDkROFKunZtbQCoq6T9cqrluxIjs0kPsHI';
const POLAR_EUFLOW_SOLO =
  'https://buy.polar.sh/polar_cl_Ecg7jBMaMuCuO8c88FbUi8gv3fRfF7Ih168TK2LUhVG';
const POLAR_EUFLOW_TEAM =
  'https://buy.polar.sh/polar_cl_hSkScguYzT1T7E9G771Du2MqtoK9DiWVBnffI1geyzY';
const POLAR_VAULTSHIELD_SOLO =
  'https://buy.polar.sh/polar_cl_R03T6zzlREf8CQoz9aMsKToWfpHrIcNnqFak44UNwpH';
const POLAR_VAULTSHIELD_TEAM =
  'https://buy.polar.sh/polar_cl_soDAz1LrPLMdegwSv8tk5uU4MRdhrdRj1s2LY0YdeAe';
const POLAR_RUNNERFUSE_INDIE =
  'https://buy.polar.sh/polar_cl_GgOPdjmB2jJVqeBFtTG6yPl75nRbScQDl8KXu2HGcKp';
const POLAR_RUNNERFUSE_TEAM =
  'https://buy.polar.sh/polar_cl_mQYGjLkcAirzHpv16nnM7lzfBu2PnouGH9Xx44cfo2W';
const POLAR_BUGSNAP_INDIE =
  'https://buy.polar.sh/polar_cl_R7ydcgNGEYVaz7Nscma25HeWdJer3rkWaJkJS46xwpr';
const POLAR_BUGSNAP_TEAM =
  'https://buy.polar.sh/polar_cl_G49aQu90RoCFnpbTjUOqicAmTomKp1UQoyTC33DkfoQ';
const POLAR_TAGPULSE_INDIE =
  'https://buy.polar.sh/polar_cl_yLtimau3JayAkoPGq2BPqwxjpGMI7pCitlBWC2eZezF';
const POLAR_TAGPULSE_AGENCY =
  'https://buy.polar.sh/polar_cl_PBHQyF7ZSez45sKAUj06dDtk0m89eWWzRX3ok1ukK6J';

const ALLOWED_POLAR_CHECKOUT_URLS = new Set([
  POLAR_MCP_BUNDLE,
  POLAR_ROWFENCE_SOLO,
  POLAR_ROWFENCE_AGENCY,
  POLAR_ROWFENCE_TEAM,
  POLAR_HOOKGUARD_SOLO,
  POLAR_HOOKGUARD_AGENCY,
  POLAR_HOOKGUARD_TEAM,
  POLAR_PINFENCE_SOLO,
  POLAR_PINFENCE_AGENCY,
  POLAR_PINFENCE_SECOPS,
  POLAR_BURNCLAMP_SOLO,
  POLAR_BURNCLAMP_AGENCY,
  POLAR_BURNCLAMP_TEAM,
  POLAR_REQMCP_INDIE,
  POLAR_REQMCP_TEAM,
  POLAR_MCPKIT_SOLO,
  POLAR_MCPKIT_AGENCY,
  POLAR_CERTCLIFF_INDIE,
  POLAR_CERTCLIFF_TEAM,
  POLAR_DATAEXIT_STARTER,
  POLAR_DATAEXIT_SOLO,
  POLAR_DATAEXIT_ENTERPRISE,
  POLAR_CRAGUARD_INDIE,
  POLAR_CRAGUARD_TEAM,
  POLAR_EUFLOW_SOLO,
  POLAR_EUFLOW_TEAM,
  POLAR_VAULTSHIELD_SOLO,
  POLAR_VAULTSHIELD_TEAM,
  POLAR_RUNNERFUSE_INDIE,
  POLAR_RUNNERFUSE_TEAM,
  POLAR_BUGSNAP_INDIE,
  POLAR_BUGSNAP_TEAM,
  POLAR_TAGPULSE_INDIE,
  POLAR_TAGPULSE_AGENCY,
]);

const EXPECTED_UPWORK_URL = 'https://www.upwork.com/freelancers/~01cf418859265ced48';

// All 10 live code-verified Dev.to Engineering Deep-Dive URLs (+ Bonus #11 AI Verification Playbook)
const EXPECTED_10_DEVTO_DEEP_DIVES = Object.freeze({
  'euflow-einvoice':
    'https://dev.to/nhan_cua_chung_ta/why-ieee-754-floats-break-germanys-jan-1-2027-xrechnung-302-mandate-br-co-15-br-de-15--i69',
  runnerfuse:
    'https://dev.to/nhan_cua_chung_ta/how-an-unattended-ai-coding-agent-loop-can-burn-4000-on-github-actions-overnight-bigint-circuit-3b5h',
  'mcpkit-pro':
    'https://dev.to/nhan_cua_chung_ta/why-prototype-mcp-servers-fail-enterprise-appsec-oauth-21-rfc-9728-15-vector-ssrf-defense--78f',
  'dataexit-kit':
    'https://dev.to/nhan_cua_chung_ta/16-days-to-eu-data-act-article-29-jan-12-2027-auditing-awsgcpazure-egress-fees-with-bigint-1len',
  craguard:
    'https://dev.to/nhan_cua_chung_ta/eu-cra-article-14-is-live-engineering-a-zero-dep-rust-cyclonedx-16-openvex-v020-24-hour-13pd',
  'certcliff-2027':
    'https://dev.to/nhan_cua_chung_ta/preparing-for-the-100-day-tls-cliff-cab-sc-081v3-chrome-164-ca-distrust-offline-asn1-der-21le',
  tagpulse:
    'https://dev.to/nhan_cua_chung_ta/auditing-ga4-consent-mode-v2-gcsgcd-silent-roas-double-fires-cookie-banner-race-conditions-in-3kgb',
  'bugsnap-mcp':
    'https://dev.to/nhan_cua_chung_ta/zero-leak-browser-debugging-for-ai-coding-agents-local-stdio-mcp-3-layer-secret-redaction-in-3lh1',
  vaultshield:
    'https://dev.to/nhan_cua_chung_ta/client-side-secret-pii-dlp-for-obsidian-vaults-context-aware-markdown-parsing-algorithmic-2f72',
  'reqmcp-studio':
    'https://dev.to/nhan_cua_chung_ta/deterministic-local-testing-protocol-inspection-for-stdio-and-streamable-http-mcp-servers-inside-1g16',
});

const BONUS_AI_VERIFICATION_PLAYBOOK_URL =
  'https://dev.to/nhan_cua_chung_ta/deterministic-ai-engineering-local-stdio-mcp-grounding-adversarial-verifier-loops-zero-leak-n6b';

const ALLOWED_DEVTO_URLS = new Set([
  ...Object.values(EXPECTED_10_DEVTO_DEEP_DIVES),
  BONUS_AI_VERIFICATION_PLAYBOOK_URL,
]);

const CLOUDEXIT_RADAR_REPO_URL = 'https://github.com/NGrey9/cloudexit-radar-amplify';
const CLOUDEXIT_RADAR_PAGES_URL = 'https://ngrey9.github.io/cloudexit-radar-amplify/';

const EXPECTED_26_PUBLIC_REPOS = [
  'https://github.com/NGrey9/veristack-studio',
  'https://github.com/NGrey9/rowfence',
  'https://github.com/NGrey9/hookguard',
  'https://github.com/NGrey9/pinfence',
  'https://github.com/NGrey9/burnclamp',
  'https://github.com/NGrey9/reqmcp-studio',
  'https://github.com/NGrey9/mcpkit-pro',
  'https://github.com/NGrey9/certcliff-2027',
  'https://github.com/NGrey9/dataexit-eu-act',
  'https://github.com/NGrey9/obsidian-vaultshield',
  'https://github.com/NGrey9/euflow-einvoice',
  'https://github.com/NGrey9/craguard',
  'https://github.com/NGrey9/runnerfuse',
  'https://github.com/NGrey9/bugsnap-mcp',
  'https://github.com/NGrey9/tagpulse',
  'https://github.com/NGrey9/fairreturn',
  'https://github.com/NGrey9/jira-worklog-pulse',
  'https://github.com/NGrey9/anchorpulse',
  'https://github.com/NGrey9/n8n-nodes-compliance-guard',
  'https://github.com/NGrey9/askbridge',
  'https://github.com/NGrey9/layoutmail-figma',
  'https://github.com/NGrey9/veilescrow-bnb',
  'https://github.com/NGrey9/stylusclear-arbitrum',
  'https://github.com/NGrey9/skyline9-valorant',
  'https://github.com/NGrey9/carerelay-twilio',
  'https://github.com/NGrey9/idemgate-knolo',
];

const EXPECTED_23_LIVE_PAGES = [
  'https://ngrey9.github.io/veristack-studio/',
  'https://ngrey9.github.io/rowfence/',
  'https://ngrey9.github.io/hookguard/',
  'https://ngrey9.github.io/pinfence/',
  'https://ngrey9.github.io/burnclamp/',
  'https://ngrey9.github.io/reqmcp-studio/',
  'https://ngrey9.github.io/mcpkit-pro/',
  'https://ngrey9.github.io/certcliff-2027/',
  'https://ngrey9.github.io/dataexit-eu-act/',
  'https://ngrey9.github.io/obsidian-vaultshield/',
  'https://ngrey9.github.io/euflow-einvoice/',
  'https://ngrey9.github.io/craguard/',
  'https://ngrey9.github.io/runnerfuse/',
  'https://ngrey9.github.io/bugsnap-mcp/',
  'https://ngrey9.github.io/tagpulse/',
  'https://ngrey9.github.io/fairreturn/',
  'https://ngrey9.github.io/jira-worklog-pulse/',
  'https://ngrey9.github.io/anchorpulse/',
  'https://ngrey9.github.io/n8n-nodes-compliance-guard/',
  'https://ngrey9.github.io/askbridge/',
  'https://ngrey9.github.io/layoutmail-figma/',
  'https://ngrey9.github.io/veilescrow-bnb/',
  'https://ngrey9.github.io/stylusclear-arbitrum/',
];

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

  const cspMatch = html.match(/<meta\b[^>]*http-equiv="Content-Security-Policy"[^>]*content="([^"]+)"/i);
  assert.ok(cspMatch, `${fileLabel}: missing Content-Security-Policy meta tag`);
  assert.equal(
    cspMatch[1],
    EXPECTED_STRICT_CSP,
    `${fileLabel}: CSP does not match exact required Strict CSP`
  );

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
    'docs/.well-known/ai-catalog.json',
    'docs/favicon.svg',
    'docs/index.html',
    'docs/styles.css',
    'docs/app.js',
    'docs/privacy.html',
    'docs/terms.html',
    'docs/refund.html',
    'docs/og-card.png',
    'docs/llms.txt',
    'docs/robots.txt',
    'docs/sitemap.xml',
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing required file: ${rel}`);
  }

  const nojekyllSize = fs.statSync(path.join(DOCS_DIR, '.nojekyll')).size;
  assert.equal(nojekyllSize, 0, 'docs/.nojekyll must be an empty 0-byte marker file');

  execFileSync(process.execPath, ['--check', path.join(DOCS_DIR, 'app.js')], { stdio: 'pipe' });
});

test('All HTML pages enforce Strict CSP, balanced tags, zero broken links, and subpath-safe ./ relative URLs', () => {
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
      assert.ok(
        !value.startsWith('/'),
        `docs/${file}: root-absolute path breaks GitHub Pages subpath (/veristack-studio/): ${attr}="${value}"`
      );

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
            `docs/${file}: unauthorized Polar.sh checkout URL ${value} (must be one of the 24 verified VeriStack Studio links)`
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

test('Zero raw HTML injection sinks, zero inline on* handlers, zero style=, zero external CDNs, and zero trackers', () => {
  const appJs = fs.readFileSync(path.join(DOCS_DIR, 'app.js'), 'utf8');
  const forbiddenSinks = [
    new RegExp('\\binn' + 'erHTML\\b', 'i'),
    new RegExp('\\bout' + 'erHTML\\b', 'i'),
    new RegExp('\\binsertAdj' + 'acentHTML\\s*\\(', 'i'),
    new RegExp('\\bdocument\\.wr' + 'ite\\s*\\(', 'i'),
    new RegExp('\\bev' + 'al\\s*\\('),
    new RegExp('\\bnew\\s+Fun' + 'ction\\s*\\('),
  ];
  for (const forbiddenSink of forbiddenSinks) {
    assert.doesNotMatch(appJs, forbiddenSink, `docs/app.js matched forbidden XSS/code sink ${forbiddenSink}`);
  }

  const forbiddenCdnOrTracker = [
    new RegExp('fonts\\.google' + 'apis\\.com', 'i'),
    new RegExp('fonts\\.gst' + 'atic\\.com', 'i'),
    new RegExp('cdnjs\\.cloud' + 'flare\\.com', 'i'),
    new RegExp('cdn\\.jsde' + 'livr\\.net', 'i'),
    new RegExp('unp' + 'kg\\.com', 'i'),
    new RegExp('googletagmanager' + '\\.com', 'i'),
    new RegExp('google-analytics' + '\\.com', 'i'),
    new RegExp('connect\\.facebook' + '\\.net', 'i'),
    new RegExp('hotjar' + '\\.com', 'i'),
    new RegExp('plausible' + '\\.io', 'i'),
    new RegExp('mixpanel' + '\\.com', 'i'),
    new RegExp('segment' + '\\.com', 'i'),
  ];

  for (const file of ALL_DOCS_FILES) {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    for (const pattern of forbiddenCdnOrTracker) {
      assert.doesNotMatch(content, pattern, `docs/${file}: external CDN/tracker matched ${pattern}`);
    }
  }

  const domSinkInnerRe = new RegExp('\\binn' + 'erHTML\\b', 'i');
  const domSinkOuterRe = new RegExp('\\bout' + 'erHTML\\b', 'i');
  for (const file of HTML_FILES) {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    assert.doesNotMatch(content, /\bon[a-z]+\s*=/i, `docs/${file}: forbidden inline event handler attribute found`);
    assert.doesNotMatch(content, /\bstyle\s*=/i, `docs/${file}: inline style attribute forbidden`);
    assert.doesNotMatch(content, domSinkInnerRe, `docs/${file}: forbidden DOM injection reference found`);
    assert.doesNotMatch(content, domSinkOuterRe, `docs/${file}: forbidden DOM injection reference found`);
    assert.doesNotMatch(content, /<script\b[^>]*src="https?:/i, `docs/${file}: external script forbidden`);
    assert.doesNotMatch(content, /<link\b[^>]*href="https?:/i, `docs/${file}: external stylesheet/font forbidden`);
  }
});

test('Zero placeholders, zero local workspace leaks, and zero fabricated claims', () => {
  const forbiddenPatterns = [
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
    new RegExp('Make' + 'Moneyv2', 'i'),
    new RegExp('\\btra' + 'cks/', 'i'),
    new RegExp('[A-Za-z]:\\\\proj' + 'ects\\\\', 'i'),
  ];

  const filesToScan = [
    ...ALL_DOCS_FILES.map((f) => path.join('docs', f)),
    'docs/.well-known/ai-catalog.json',
    'docs/llms.txt',
    'docs/robots.txt',
    'docs/sitemap.xml',
    'README.md',
    'LICENSE',
  ];

  for (const rel of filesToScan) {
    const content = fs.readFileSync(path.join(ROOT, rel), 'utf8');
    for (const pattern of forbiddenPatterns) {
      assert.doesNotMatch(content, pattern, `${rel}: forbidden placeholder or local path leak matched ${pattern}`);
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

test('Studio Catalog v5 (v1.13.0) verifies all 26 Public Repos, 23 Live Pages, 6 Category Filters, Showcases, 34/34 Live Polar.sh Checkouts, 10 Dev.to Deep-Dives, CloudExit Radar Showcase, and #services', () => {
  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  const readmeMd = fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8');
  const privacyHtml = fs.readFileSync(path.join(DOCS_DIR, 'privacy.html'), 'utf8');
  const termsHtml = fs.readFileSync(path.join(DOCS_DIR, 'terms.html'), 'utf8');
  const refundHtml = fs.readFileSync(path.join(DOCS_DIR, 'refund.html'), 'utf8');

  // 1. All 26 public GitHub repos & all 23 live GitHub Pages URLs MUST be linked in docs/index.html
  assert.equal(EXPECTED_26_PUBLIC_REPOS.length, 26);
  assert.equal(EXPECTED_23_LIVE_PAGES.length, 23);

  for (const repoUrl of EXPECTED_26_PUBLIC_REPOS) {
    assert.ok(indexHtml.includes(`href="${repoUrl}"`), `docs/index.html missing public repo href="${repoUrl}"`);
  }
  for (const pageUrl of EXPECTED_23_LIVE_PAGES) {
    assert.ok(indexHtml.includes(`href="${pageUrl}"`), `docs/index.html missing live GitHub Pages href="${pageUrl}"`);
  }

  // Extra verified release, checkout, legal & profile anchors
  for (const extraUrl of [
    'https://github.com/NGrey9/rowfence/releases/tag/v1.0.0',
    'https://github.com/NGrey9/hookguard/releases/tag/v1.0.0',
    'https://github.com/NGrey9/pinfence/releases/tag/v1.0.0',
    'https://github.com/NGrey9/burnclamp/releases/tag/v1.0.0',
    'https://github.com/NGrey9/reqmcp-studio/releases/tag/v1.0.0',
    'https://github.com/NGrey9/bugsnap-mcp/releases/tag/v1.0.0',
    'https://github.com/NGrey9/obsidian-vaultshield/releases/tag/1.0.0',
    'https://ngrey9.github.io/tagpulse/privacy.html',
    'https://ngrey9.github.io/jira-worklog-pulse/security.html',
    POLAR_ROWFENCE_SOLO,
    POLAR_ROWFENCE_AGENCY,
    POLAR_ROWFENCE_TEAM,
    POLAR_HOOKGUARD_SOLO,
    POLAR_HOOKGUARD_AGENCY,
    POLAR_HOOKGUARD_TEAM,
    POLAR_PINFENCE_SOLO,
    POLAR_PINFENCE_AGENCY,
    POLAR_PINFENCE_SECOPS,
    POLAR_BURNCLAMP_SOLO,
    POLAR_BURNCLAMP_AGENCY,
    POLAR_BURNCLAMP_TEAM,
    POLAR_REQMCP_INDIE,
    POLAR_REQMCP_TEAM,
    POLAR_MCPKIT_SOLO,
    POLAR_MCPKIT_AGENCY,
    POLAR_CERTCLIFF_INDIE,
    POLAR_CERTCLIFF_TEAM,
    POLAR_DATAEXIT_STARTER,
    POLAR_DATAEXIT_SOLO,
    POLAR_DATAEXIT_ENTERPRISE,
    POLAR_CRAGUARD_INDIE,
    POLAR_CRAGUARD_TEAM,
    POLAR_EUFLOW_SOLO,
    POLAR_EUFLOW_TEAM,
    POLAR_VAULTSHIELD_SOLO,
    POLAR_VAULTSHIELD_TEAM,
    POLAR_RUNNERFUSE_INDIE,
    POLAR_RUNNERFUSE_TEAM,
    POLAR_BUGSNAP_INDIE,
    POLAR_BUGSNAP_TEAM,
    POLAR_TAGPULSE_INDIE,
    POLAR_TAGPULSE_AGENCY,
    ...Object.values(EXPECTED_10_DEVTO_DEEP_DIVES),
    BONUS_AI_VERIFICATION_PLAYBOOK_URL,
    CLOUDEXIT_RADAR_REPO_URL,
    CLOUDEXIT_RADAR_PAGES_URL,
    'https://github.com/NGrey9',
    EXPECTED_UPWORK_URL,
  ]) {
    assert.ok(indexHtml.includes(`href="${extraUrl}"`), `docs/index.html missing verified anchor href="${extraUrl}"`);
  }

  // Verify all 4 Upwork links across docs/ remain 100% byte-identical
  const docsUpworkLinks = [...HTML_FILES].flatMap((file) => {
    const content = fs.readFileSync(path.join(DOCS_DIR, file), 'utf8');
    return [...content.matchAll(/href="(https:\/\/www\.upwork\.com\/[^"]+)"/g)].map((m) => m[1]);
  });
  assert.equal(docsUpworkLinks.length, 4, `Expected exactly 4 Upwork links across docs/, found ${docsUpworkLinks.length}`);
  for (const upworkHref of docsUpworkLinks) {
    assert.equal(upworkHref, EXPECTED_UPWORK_URL, `Upwork URL drift detected: ${upworkHref}`);
  }

  // 2. Verify all 34/34 live Polar.sh checkout links and zero unauthorized Polar links
  const allPolarLinks = [...indexHtml.matchAll(/https:\/\/buy\.polar\.sh\/[^\s"']+/g)].map((m) => m[0]);
  const uniquePolarLinks = new Set(allPolarLinks);
  assert.equal(
    uniquePolarLinks.size,
    34,
    `Expected exactly 34 unique Polar.sh checkout links, found ${uniquePolarLinks.size}`
  );
  assert.deepEqual(
    uniquePolarLinks,
    ALLOWED_POLAR_CHECKOUT_URLS,
    'Polar.sh checkout links on docs/index.html must match the exact 34 authorized URLs'
  );
  for (const polarUrl of ALLOWED_POLAR_CHECKOUT_URLS) {
    assert.ok(readmeMd.includes(polarUrl), `README.md missing live Polar.sh checkout URL ${polarUrl}`);
  }

  const bundleBannerMatch = indexHtml.match(/<div class="product-banner bundle-banner" id="mcp-bundle">([\s\S]*?)<div class="spotlight-grid"/);
  assert.ok(bundleBannerMatch, 'docs/index.html missing #mcp-bundle All-in-One Bundle CTA banner');
  assert.ok(bundleBannerMatch[1].includes(`href="${POLAR_MCP_BUNDLE}"`), '#mcp-bundle missing live $49 All-in-One Bundle checkout link');

  const rowfenceSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="rowfence">([\s\S]*?)<\/article>/);
  assert.ok(rowfenceSpotlightMatch, 'docs/index.html missing #rowfence spotlight card');
  assert.ok(rowfenceSpotlightMatch[1].includes('href="https://ngrey9.github.io/rowfence/"'), '#rowfence missing live workbench link');
  assert.ok(rowfenceSpotlightMatch[1].includes(`href="${POLAR_ROWFENCE_SOLO}"`), '#rowfence missing Solo $9 link');
  assert.ok(rowfenceSpotlightMatch[1].includes(`href="${POLAR_ROWFENCE_AGENCY}"`), '#rowfence missing Agency $19 link');
  assert.ok(rowfenceSpotlightMatch[1].includes(`href="${POLAR_ROWFENCE_TEAM}"`), '#rowfence missing Team $39 link');

  const hookguardSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="hookguard">([\s\S]*?)<\/article>/);
  assert.ok(hookguardSpotlightMatch, 'docs/index.html missing #hookguard spotlight card');
  assert.ok(hookguardSpotlightMatch[1].includes('href="https://ngrey9.github.io/hookguard/"'), '#hookguard missing live workbench link');
  assert.ok(hookguardSpotlightMatch[1].includes(`href="${POLAR_HOOKGUARD_SOLO}"`), '#hookguard missing Solo $9 link');
  assert.ok(hookguardSpotlightMatch[1].includes(`href="${POLAR_HOOKGUARD_AGENCY}"`), '#hookguard missing Agency $19 link');
  assert.ok(hookguardSpotlightMatch[1].includes(`href="${POLAR_HOOKGUARD_TEAM}"`), '#hookguard missing Team $39 link');

  const pinfenceSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="pinfence">([\s\S]*?)<\/article>/);
  assert.ok(pinfenceSpotlightMatch, 'docs/index.html missing #pinfence spotlight card');
  assert.ok(pinfenceSpotlightMatch[1].includes('href="https://ngrey9.github.io/pinfence/"'), '#pinfence missing live workbench link');
  assert.ok(pinfenceSpotlightMatch[1].includes(`href="${POLAR_PINFENCE_SOLO}"`), '#pinfence missing Solo $9 link');
  assert.ok(pinfenceSpotlightMatch[1].includes(`href="${POLAR_PINFENCE_AGENCY}"`), '#pinfence missing Agency $19 link');
  assert.ok(pinfenceSpotlightMatch[1].includes(`href="${POLAR_PINFENCE_SECOPS}"`), '#pinfence missing SecOps $39 link');

  const burnclampSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="burnclamp">([\s\S]*?)<\/article>/);
  assert.ok(burnclampSpotlightMatch, 'docs/index.html missing #burnclamp spotlight card');
  assert.ok(burnclampSpotlightMatch[1].includes('href="https://ngrey9.github.io/burnclamp/"'), '#burnclamp missing live studio link');
  assert.ok(burnclampSpotlightMatch[1].includes(`href="${POLAR_BURNCLAMP_SOLO}"`), '#burnclamp missing Solo $9 link');
  assert.ok(burnclampSpotlightMatch[1].includes(`href="${POLAR_BURNCLAMP_AGENCY}"`), '#burnclamp missing Agency $19 link');
  assert.ok(burnclampSpotlightMatch[1].includes(`href="${POLAR_BURNCLAMP_TEAM}"`), '#burnclamp missing Team $39 link');
  const mcpkitSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="mcpkit-pro">([\s\S]*?)<\/article>/);
  assert.ok(mcpkitSpotlightMatch, 'docs/index.html missing #mcpkit-pro spotlight card');
  assert.ok(
    mcpkitSpotlightMatch[1].includes('href="https://ngrey9.github.io/mcpkit-pro/"'),
    '#mcpkit-pro spotlight CTA must link to https://ngrey9.github.io/mcpkit-pro/'
  );
  assert.ok(
    mcpkitSpotlightMatch[1].includes(`href="${POLAR_MCPKIT_SOLO}"`),
    `#mcpkit-pro spotlight card missing live Solo $79 checkout link ${POLAR_MCPKIT_SOLO}`
  );
  assert.ok(
    mcpkitSpotlightMatch[1].includes(`href="${POLAR_MCPKIT_AGENCY}"`),
    `#mcpkit-pro spotlight card missing live Agency $199 checkout link ${POLAR_MCPKIT_AGENCY}`
  );

  const certcliffSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="certcliff-2027">([\s\S]*?)<\/article>/);
  assert.ok(certcliffSpotlightMatch, 'docs/index.html missing #certcliff-2027 spotlight card');
  assert.ok(certcliffSpotlightMatch[1].includes(`href="${POLAR_CERTCLIFF_INDIE}"`), '#certcliff-2027 missing Indie $39 link');
  assert.ok(certcliffSpotlightMatch[1].includes(`href="${POLAR_CERTCLIFF_TEAM}"`), '#certcliff-2027 missing Team $129 link');

  const dataexitSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="dataexit-kit">([\s\S]*?)<\/article>/);
  assert.ok(dataexitSpotlightMatch, 'docs/index.html missing #dataexit-kit spotlight card');
  assert.ok(dataexitSpotlightMatch[1].includes(`href="${POLAR_DATAEXIT_STARTER}"`), '#dataexit-kit missing Starter $19 link');
  assert.ok(dataexitSpotlightMatch[1].includes(`href="${POLAR_DATAEXIT_SOLO}"`), '#dataexit-kit missing Solo $79 link');
  assert.ok(dataexitSpotlightMatch[1].includes(`href="${POLAR_DATAEXIT_ENTERPRISE}"`), '#dataexit-kit missing Enterprise $199 link');

  const craguardSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="craguard">([\s\S]*?)<\/article>/);
  assert.ok(craguardSpotlightMatch, 'docs/index.html missing #craguard spotlight card');
  assert.ok(craguardSpotlightMatch[1].includes(`href="${POLAR_CRAGUARD_INDIE}"`), '#craguard missing Indie $49 link');
  assert.ok(craguardSpotlightMatch[1].includes(`href="${POLAR_CRAGUARD_TEAM}"`), '#craguard missing Team $149 link');

  const euflowSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="euflow-einvoice">([\s\S]*?)<\/article>/);
  assert.ok(euflowSpotlightMatch, 'docs/index.html missing #euflow-einvoice spotlight card');
  assert.ok(euflowSpotlightMatch[1].includes(`href="${POLAR_EUFLOW_SOLO}"`), '#euflow-einvoice missing Solo $49 link');
  assert.ok(euflowSpotlightMatch[1].includes(`href="${POLAR_EUFLOW_TEAM}"`), '#euflow-einvoice missing Team $149 link');

  const vaultshieldSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="vaultshield">([\s\S]*?)<\/article>/);
  assert.ok(vaultshieldSpotlightMatch, 'docs/index.html missing #vaultshield spotlight card');
  assert.ok(vaultshieldSpotlightMatch[1].includes(`href="${POLAR_VAULTSHIELD_SOLO}"`), '#vaultshield missing Solo $24 link');
  assert.ok(vaultshieldSpotlightMatch[1].includes(`href="${POLAR_VAULTSHIELD_TEAM}"`), '#vaultshield missing Team $49 link');

  const runnerfuseSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="runnerfuse">([\s\S]*?)<\/article>/);
  assert.ok(runnerfuseSpotlightMatch, 'docs/index.html missing #runnerfuse spotlight card');
  assert.ok(runnerfuseSpotlightMatch[1].includes(`href="${POLAR_RUNNERFUSE_INDIE}"`), '#runnerfuse missing Indie $39 link');
  assert.ok(runnerfuseSpotlightMatch[1].includes(`href="${POLAR_RUNNERFUSE_TEAM}"`), '#runnerfuse missing Team $129 link');

  const bugsnapSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="bugsnap-mcp">([\s\S]*?)<\/article>/);
  assert.ok(bugsnapSpotlightMatch, 'docs/index.html missing #bugsnap-mcp spotlight card');
  assert.ok(bugsnapSpotlightMatch[1].includes(`href="${POLAR_BUGSNAP_INDIE}"`), '#bugsnap-mcp missing Indie $29 link');
  assert.ok(bugsnapSpotlightMatch[1].includes(`href="${POLAR_BUGSNAP_TEAM}"`), '#bugsnap-mcp missing Team $99 link');

  const tagpulseSpotlightMatch = indexHtml.match(/<article class="spotlight-card" id="tagpulse">([\s\S]*?)<\/article>/);
  assert.ok(tagpulseSpotlightMatch, 'docs/index.html missing #tagpulse spotlight card');
  assert.ok(tagpulseSpotlightMatch[1].includes(`href="${POLAR_TAGPULSE_INDIE}"`), '#tagpulse missing Indie $49 link');
  assert.ok(tagpulseSpotlightMatch[1].includes(`href="${POLAR_TAGPULSE_AGENCY}"`), '#tagpulse missing Agency $149 link');

  // 2B. Verify all 10 live Dev.to Engineering Deep-Dive links + Bonus #11 AI Verification Playbook + CloudExit Radar Showcase
  const allDevtoLinks = [...indexHtml.matchAll(/https:\/\/dev\.to\/[^\s"']+/g)].map((m) => m[0]);
  const uniqueDevtoLinks = new Set(allDevtoLinks);
  assert.equal(
    uniqueDevtoLinks.size,
    11,
    `Expected exactly 11 unique Dev.to URLs (10 product deep-dives + Bonus #11 playbook), found ${uniqueDevtoLinks.size}`
  );
  assert.deepEqual(
    uniqueDevtoLinks,
    ALLOWED_DEVTO_URLS,
    'Dev.to links on docs/index.html must match the exact 10 product deep-dives + Bonus #11 playbook'
  );
  for (const devtoUrl of ALLOWED_DEVTO_URLS) {
    assert.ok(readmeMd.includes(devtoUrl), `README.md missing live Dev.to URL ${devtoUrl}`);
  }
  assert.ok(readmeMd.includes(CLOUDEXIT_RADAR_REPO_URL), 'README.md missing CloudExit Radar repo URL');
  assert.ok(readmeMd.includes(CLOUDEXIT_RADAR_PAGES_URL), 'README.md missing CloudExit Radar live Pages URL');

  // Verify ReqMCP Studio banner & all 9 spotlight cards carry their exact matching Dev.to deep-dive link
  const reqmcpBannerMatch = indexHtml.match(/<div class="product-banner" id="reqmcp-studio">([\s\S]*?)<div class="pricing-grid"/);
  assert.ok(reqmcpBannerMatch, 'docs/index.html missing #reqmcp-studio product banner');
  assert.ok(
    reqmcpBannerMatch[1].includes(`href="${EXPECTED_10_DEVTO_DEEP_DIVES['reqmcp-studio']}"`) &&
      reqmcpBannerMatch[1].includes('Read Technical Deep-Dive →'),
    '#reqmcp-studio banner missing matched Dev.to deep-dive link'
  );

  const spotlightCardMatches = {
    'mcpkit-pro': mcpkitSpotlightMatch,
    'certcliff-2027': certcliffSpotlightMatch,
    'dataexit-kit': dataexitSpotlightMatch,
    craguard: craguardSpotlightMatch,
    'euflow-einvoice': euflowSpotlightMatch,
    vaultshield: vaultshieldSpotlightMatch,
    runnerfuse: runnerfuseSpotlightMatch,
    'bugsnap-mcp': bugsnapSpotlightMatch,
    tagpulse: tagpulseSpotlightMatch,
  };
  for (const [cardId, match] of Object.entries(spotlightCardMatches)) {
    const expectedUrl = EXPECTED_10_DEVTO_DEEP_DIVES[cardId];
    assert.ok(
      match[1].includes(`href="${expectedUrl}"`) && match[1].includes('Read Technical Deep-Dive →'),
      `#${cardId} spotlight card missing matched Dev.to deep-dive link ${expectedUrl}`
    );
  }

  // Verify CloudExit Radar (NGrey9/cloudexit-radar-amplify) showcase links under #dataexit-kit
  assert.ok(
    dataexitSpotlightMatch[1].includes(`href="${CLOUDEXIT_RADAR_REPO_URL}"`) &&
      dataexitSpotlightMatch[1].includes(`href="${CLOUDEXIT_RADAR_PAGES_URL}"`),
    '#dataexit-kit spotlight card missing CloudExit Radar showcase links'
  );

  // Verify compact #deep-dives Verified Engineering Deep-Dives proof strip
  const deepDivesSection = indexHtml.match(/<section class="section section-compact" id="deep-dives"[^>]*>([\s\S]*?)<\/section>/);
  assert.ok(deepDivesSection, 'docs/index.html missing #deep-dives proof strip section');
  const deepDiveItems = [...deepDivesSection[1].matchAll(/<div class="deep-dive-item">([\s\S]*?)<\/div>\s*<\/div>/g)];
  assert.equal(deepDiveItems.length, 10, `Expected 10 items in #deep-dives proof strip, found ${deepDiveItems.length}`);
  for (const [productKey, devtoUrl] of Object.entries(EXPECTED_10_DEVTO_DEEP_DIVES)) {
    assert.ok(
      deepDivesSection[1].includes(`href="${devtoUrl}"`),
      `#deep-dives proof strip missing deep-dive URL for ${productKey}: ${devtoUrl}`
    );
  }
  assert.ok(
    deepDivesSection[1].includes(`href="${BONUS_AI_VERIFICATION_PLAYBOOK_URL}"`),
    '#deep-dives proof strip missing Bonus #11 AI Verification Playbook link'
  );

  // 3. Required Studio Catalog v5 (v1.10.0) real strings & #services B2B ladders + 60-second diagnostics
  const requiredIndexStrings = [
    'VeriStack Studio',
    'ngrey9-studio',
    'Studio Catalog v5',
    'v1.13.0',
    'RowFence',
    'HookGuard',
    'PinFence',
    'BurnClamp',
    'Verified Engineering Deep-Dives',
    'Read Technical Deep-Dive →',
    'CloudExit Radar',
    'nguyennhanqng123@gmail.com',
    'Polar.sh',
    '$0',
    '$9',
    '$19',
    '$24',
    '$29',
    '$39',
    '$49',
    '$79',
    '$99',
    '$129',
    '$149',
    '$199',
    '26 Live Repos',
    '23 Live Pages',
    '34 Polar.sh USD',
    'Competition &amp; Open-Source Engineering Showcases',
    '60-Second Quantitative Diagnostics',
    'EN 16931',
    'EU CRA Article 14',
    'MCP Security',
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
    assert.ok(indexHtml.includes(expected), `docs/index.html missing required content: ${expected}`);
  }

  // 4. Verify all 26 Open-Source Proof rows inside #open-source (23 Pages repos + 3 Full-Stack Showcases)
  const ossRows = [...indexHtml.matchAll(/<article class="oss-row[^"]*">([\s\S]*?)<\/article>/g)];
  assert.equal(ossRows.length, 26, `Expected 26 public repo rows in #open-source, found ${ossRows.length}`);

  const expectedOssRows = [
    ['VeriStack Studio', ['https://ngrey9.github.io/veristack-studio/', 'https://github.com/NGrey9/veristack-studio']],
    [
      'RowFence',
      [
        'https://ngrey9.github.io/rowfence/',
        'https://github.com/NGrey9/rowfence',
        'https://github.com/NGrey9/rowfence/releases/tag/v1.0.0',
      ],
    ],
    [
      'HookGuard',
      [
        'https://ngrey9.github.io/hookguard/',
        'https://github.com/NGrey9/hookguard',
        'https://github.com/NGrey9/hookguard/releases/tag/v1.0.0',
      ],
    ],
    [
      'PinFence',
      [
        'https://ngrey9.github.io/pinfence/',
        'https://github.com/NGrey9/pinfence',
        'https://github.com/NGrey9/pinfence/releases/tag/v1.0.0',
      ],
    ],
    [
      'BurnClamp',
      [
        'https://ngrey9.github.io/burnclamp/',
        'https://github.com/NGrey9/burnclamp',
        'https://github.com/NGrey9/burnclamp/releases/tag/v1.0.0',
      ],
    ],
    [
      'ReqMCP Studio',
      [
        'https://ngrey9.github.io/reqmcp-studio/',
        'https://github.com/NGrey9/reqmcp-studio',
        'https://github.com/NGrey9/reqmcp-studio/releases/tag/v1.0.0',
      ],
    ],
    ['MCPKit Pro', ['https://ngrey9.github.io/mcpkit-pro/', 'https://github.com/NGrey9/mcpkit-pro']],
    [
      'VaultShield',
      [
        'https://ngrey9.github.io/obsidian-vaultshield/',
        'https://github.com/NGrey9/obsidian-vaultshield',
        'https://github.com/NGrey9/obsidian-vaultshield/releases/tag/1.0.0',
      ],
    ],
    ['EUFlow E-Invoice', ['https://ngrey9.github.io/euflow-einvoice/', 'https://github.com/NGrey9/euflow-einvoice']],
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
    [
      'TagPulse',
      [
        'https://ngrey9.github.io/tagpulse/',
        'https://ngrey9.github.io/tagpulse/privacy.html',
        'https://github.com/NGrey9/tagpulse',
      ],
    ],
    ['FairReturn', ['https://ngrey9.github.io/fairreturn/', 'https://github.com/NGrey9/fairreturn']],
    [
      'Jira Worklog Pulse',
      [
        'https://ngrey9.github.io/jira-worklog-pulse/',
        'https://ngrey9.github.io/jira-worklog-pulse/security.html',
        'https://github.com/NGrey9/jira-worklog-pulse',
      ],
    ],
    ['AnchorPulse', ['https://ngrey9.github.io/anchorpulse/', 'https://github.com/NGrey9/anchorpulse']],
    [
      'n8n Compliance Guard',
      ['https://ngrey9.github.io/n8n-nodes-compliance-guard/', 'https://github.com/NGrey9/n8n-nodes-compliance-guard'],
    ],
    ['AskBridge', ['https://ngrey9.github.io/askbridge/', 'https://github.com/NGrey9/askbridge']],
    ['LayoutMail Figma', ['https://ngrey9.github.io/layoutmail-figma/', 'https://github.com/NGrey9/layoutmail-figma']],
    ['CertCliff 2027', ['https://ngrey9.github.io/certcliff-2027/', 'https://github.com/NGrey9/certcliff-2027']],
    ['DataExit Kit', ['https://ngrey9.github.io/dataexit-eu-act/', 'https://github.com/NGrey9/dataexit-eu-act']],
    ['VeilEscrow', ['https://ngrey9.github.io/veilescrow-bnb/', 'https://github.com/NGrey9/veilescrow-bnb']],
    ['StylusClear', ['https://ngrey9.github.io/stylusclear-arbitrum/', 'https://github.com/NGrey9/stylusclear-arbitrum']],
    ['Skyline9', ['https://github.com/NGrey9/skyline9-valorant']],
    ['CareRelay', ['https://github.com/NGrey9/carerelay-twilio']],
    ['IdemGate', ['https://github.com/NGrey9/idemgate-knolo']],
  ];
  for (const [repoTitle, expectedHrefs] of expectedOssRows) {
    const matchedRow = ossRows.find(([, body]) => body.includes(`<h3>${repoTitle}</h3>`));
    assert.ok(matchedRow, `docs/index.html #open-source missing row for ${repoTitle}`);
    assert.doesNotMatch(matchedRow[1], /buy\.polar\.sh/i, `${repoTitle} #open-source row must not link directly to buy.polar.sh`);
    for (const expectedHref of expectedHrefs) {
      assert.ok(
        matchedRow[1].includes(`href="${expectedHref}"`),
        `#open-source row for ${repoTitle} missing ${expectedHref}`
      );
    }
  }

  // 5. Verify exact 6 category filter buttons & all 21 system cards in #systems
  const expectedFilters = ['all', 'mcp-ai', 'eu-compliance', 'devops-security', 'saas-productivity', 'showcase'];
  const filterMatches = [...indexHtml.matchAll(/class="filter-btn[^"]*"[^>]*data-filter="([^"]+)"/g)].map((m) => m[1]);
  assert.deepEqual(filterMatches, expectedFilters, `Expected exact 6 category filters ${expectedFilters.join(', ')}`);

  const cardBlocks = [...indexHtml.matchAll(/<article class="system-card" data-category="([^"]+)">([\s\S]*?)<\/article>/g)];
  assert.equal(cardBlocks.length, 25, `Expected 25 catalog cards in #systems, found ${cardBlocks.length}`);

  const categoryCounts = new Map();
  for (const [, cat, body] of cardBlocks) {
    assert.ok(expectedFilters.includes(cat) && cat !== 'all', `Invalid system card category: ${cat}`);
    categoryCounts.set(cat, (categoryCounts.get(cat) || 0) + 1);
    if (body.includes('<h3>MCPKit Pro</h3>')) {
      assert.ok(body.includes('href="https://ngrey9.github.io/mcpkit-pro/"'), 'MCPKit Pro system card missing live portal CTA');
      assert.ok(body.includes('href="#mcpkit-pro"'), 'MCPKit Pro system card missing #mcpkit-pro purchase link');
    }
  }
  assert.equal(categoryCounts.get('mcp-ai'), 8);
  assert.equal(categoryCounts.get('eu-compliance'), 4);
  assert.equal(categoryCounts.get('devops-security'), 4);
  assert.equal(categoryCounts.get('saas-productivity'), 4);
  assert.equal(categoryCounts.get('showcase'), 5);

  const rowfenceCard = cardBlocks.find(([, cat, body]) => cat === 'mcp-ai' && body.includes('<h3>RowFence</h3>'));
  assert.ok(
    rowfenceCard &&
      rowfenceCard[2].includes(`href="${POLAR_ROWFENCE_SOLO}"`) &&
      rowfenceCard[2].includes('Solo $9 ↗') &&
      rowfenceCard[2].includes(`href="${POLAR_ROWFENCE_AGENCY}"`) &&
      rowfenceCard[2].includes('Agency $19 ↗') &&
      rowfenceCard[2].includes(`href="${POLAR_ROWFENCE_TEAM}"`) &&
      rowfenceCard[2].includes('Team $39 ↗'),
    'RowFence catalog card missing live Solo $9 / Agency $19 / Team $39 Polar.sh buttons'
  );

  const hookguardCard = cardBlocks.find(([, cat, body]) => cat === 'mcp-ai' && body.includes('<h3>HookGuard</h3>'));
  assert.ok(
    hookguardCard &&
      hookguardCard[2].includes(`href="${POLAR_HOOKGUARD_SOLO}"`) &&
      hookguardCard[2].includes('Solo $9 ↗') &&
      hookguardCard[2].includes(`href="${POLAR_HOOKGUARD_AGENCY}"`) &&
      hookguardCard[2].includes('Agency $19 ↗') &&
      hookguardCard[2].includes(`href="${POLAR_HOOKGUARD_TEAM}"`) &&
      hookguardCard[2].includes('Team $39 ↗'),
    'HookGuard catalog card missing live Solo $9 / Agency $19 / Team $39 Polar.sh buttons'
  );

  const pinfenceCard = cardBlocks.find(([, cat, body]) => cat === 'mcp-ai' && body.includes('<h3>PinFence</h3>'));
  assert.ok(
    pinfenceCard &&
      pinfenceCard[2].includes(`href="${POLAR_PINFENCE_SOLO}"`) &&
      pinfenceCard[2].includes('Solo $9 ↗') &&
      pinfenceCard[2].includes(`href="${POLAR_PINFENCE_AGENCY}"`) &&
      pinfenceCard[2].includes('Agency $19 ↗') &&
      pinfenceCard[2].includes(`href="${POLAR_PINFENCE_SECOPS}"`) &&
      pinfenceCard[2].includes('SecOps $39 ↗'),
    'PinFence catalog card missing live Solo $9 / Agency $19 / SecOps $39 Polar.sh buttons'
  );

  const burnclampCard = cardBlocks.find(([, cat, body]) => cat === 'mcp-ai' && body.includes('<h3>BurnClamp</h3>'));
  assert.ok(
    burnclampCard &&
      burnclampCard[2].includes(`href="${POLAR_BURNCLAMP_SOLO}"`) &&
      burnclampCard[2].includes('Solo $9 ↗') &&
      burnclampCard[2].includes(`href="${POLAR_BURNCLAMP_AGENCY}"`) &&
      burnclampCard[2].includes('Agency $19 ↗') &&
      burnclampCard[2].includes(`href="${POLAR_BURNCLAMP_TEAM}"`) &&
      burnclampCard[2].includes('Team $39 ↗'),
    'BurnClamp catalog card missing live Solo $9 / Agency $19 / Team $39 Polar.sh buttons'
  );

  // Verify the 4 new Catalog v5 cards specifically
  const certcliffCard = cardBlocks.find(([, cat, body]) => cat === 'devops-security' && body.includes('<h3>CertCliff 2027</h3>'));
  assert.ok(
    certcliffCard &&
      certcliffCard[2].includes(`href="${POLAR_CERTCLIFF_INDIE}"`) &&
      certcliffCard[2].includes('Indie $39 ↗') &&
      certcliffCard[2].includes(`href="${POLAR_CERTCLIFF_TEAM}"`) &&
      certcliffCard[2].includes('Team $129 ↗'),
    'CertCliff 2027 catalog card missing live Indie $39 / Team $129 Polar.sh buttons'
  );

  const dataexitCard = cardBlocks.find(([, cat, body]) => cat === 'eu-compliance' && body.includes('<h3>DataExit Kit</h3>'));
  assert.ok(
    dataexitCard &&
      dataexitCard[2].includes(`href="${POLAR_DATAEXIT_STARTER}"`) &&
      dataexitCard[2].includes('Starter $19 ↗') &&
      dataexitCard[2].includes(`href="${POLAR_DATAEXIT_SOLO}"`) &&
      dataexitCard[2].includes('Solo $79 ↗') &&
      dataexitCard[2].includes(`href="${POLAR_DATAEXIT_ENTERPRISE}"`) &&
      dataexitCard[2].includes('Enterprise $199 ↗'),
    'DataExit Kit catalog card missing live Starter $19 / Solo $79 / Enterprise $199 Polar.sh buttons'
  );

  const craguardCard = cardBlocks.find(([, cat, body]) => cat === 'eu-compliance' && body.includes('<h3>CRAGuard</h3>'));
  assert.ok(
    craguardCard &&
      craguardCard[2].includes(`href="${POLAR_CRAGUARD_INDIE}"`) &&
      craguardCard[2].includes('Indie $49 ↗') &&
      craguardCard[2].includes(`href="${POLAR_CRAGUARD_TEAM}"`) &&
      craguardCard[2].includes('Team $149 ↗'),
    'CRAGuard catalog card missing live Indie $49 / Team $149 Polar.sh buttons'
  );

  const euflowCard = cardBlocks.find(([, cat, body]) => cat === 'eu-compliance' && body.includes('<h3>EUFlow E-Invoice</h3>'));
  assert.ok(
    euflowCard &&
      euflowCard[2].includes(`href="${POLAR_EUFLOW_SOLO}"`) &&
      euflowCard[2].includes('Solo $49 ↗') &&
      euflowCard[2].includes(`href="${POLAR_EUFLOW_TEAM}"`) &&
      euflowCard[2].includes('Team $149 ↗'),
    'EUFlow E-Invoice catalog card missing live Solo $49 / Team $149 Polar.sh buttons'
  );

  const vaultshieldCard = cardBlocks.find(([, cat, body]) => cat === 'devops-security' && body.includes('<h3>VaultShield</h3>'));
  assert.ok(
    vaultshieldCard &&
      vaultshieldCard[2].includes(`href="${POLAR_VAULTSHIELD_SOLO}"`) &&
      vaultshieldCard[2].includes('Solo $24 ↗') &&
      vaultshieldCard[2].includes(`href="${POLAR_VAULTSHIELD_TEAM}"`) &&
      vaultshieldCard[2].includes('Team $49 ↗'),
    'VaultShield catalog card missing live Solo $24 / Team $49 Polar.sh buttons'
  );

  const runnerfuseCard = cardBlocks.find(([, cat, body]) => cat === 'devops-security' && body.includes('<h3>RunnerFuse</h3>'));
  assert.ok(
    runnerfuseCard &&
      runnerfuseCard[2].includes(`href="${POLAR_RUNNERFUSE_INDIE}"`) &&
      runnerfuseCard[2].includes('Indie $39 ↗') &&
      runnerfuseCard[2].includes(`href="${POLAR_RUNNERFUSE_TEAM}"`) &&
      runnerfuseCard[2].includes('Team $129 ↗'),
    'RunnerFuse catalog card missing live Indie $39 / Team $129 Polar.sh buttons'
  );

  const bugsnapCard = cardBlocks.find(([, cat, body]) => cat === 'mcp-ai' && body.includes('<h3>BugSnap MCP</h3>'));
  assert.ok(
    bugsnapCard &&
      bugsnapCard[2].includes(`href="${POLAR_BUGSNAP_INDIE}"`) &&
      bugsnapCard[2].includes('Indie $29 ↗') &&
      bugsnapCard[2].includes(`href="${POLAR_BUGSNAP_TEAM}"`) &&
      bugsnapCard[2].includes('Team $99 ↗'),
    'BugSnap MCP catalog card missing live Indie $29 / Team $99 Polar.sh buttons'
  );

  const tagpulseCard = cardBlocks.find(([, cat, body]) => cat === 'devops-security' && body.includes('<h3>TagPulse</h3>'));
  assert.ok(
    tagpulseCard &&
      tagpulseCard[2].includes(`href="${POLAR_TAGPULSE_INDIE}"`) &&
      tagpulseCard[2].includes('Indie $49 ↗') &&
      tagpulseCard[2].includes(`href="${POLAR_TAGPULSE_AGENCY}"`) &&
      tagpulseCard[2].includes('Agency $149 ↗'),
    'TagPulse catalog card missing live Indie $49 / Agency $149 Polar.sh buttons'
  );

  // Verify all 10 commercial catalog cards in #systems carry their exact matched Dev.to deep-dive link
  const systemCardDeepDiveMap = [
    ['ReqMCP Studio', 'mcp-ai', EXPECTED_10_DEVTO_DEEP_DIVES['reqmcp-studio']],
    ['MCPKit Pro', 'mcp-ai', EXPECTED_10_DEVTO_DEEP_DIVES['mcpkit-pro']],
    ['BugSnap MCP', 'mcp-ai', EXPECTED_10_DEVTO_DEEP_DIVES['bugsnap-mcp']],
    ['EUFlow E-Invoice', 'eu-compliance', EXPECTED_10_DEVTO_DEEP_DIVES['euflow-einvoice']],
    ['CRAGuard', 'eu-compliance', EXPECTED_10_DEVTO_DEEP_DIVES.craguard],
    ['DataExit Kit', 'eu-compliance', EXPECTED_10_DEVTO_DEEP_DIVES['dataexit-kit']],
    ['VaultShield', 'devops-security', EXPECTED_10_DEVTO_DEEP_DIVES.vaultshield],
    ['RunnerFuse', 'devops-security', EXPECTED_10_DEVTO_DEEP_DIVES.runnerfuse],
    ['TagPulse', 'devops-security', EXPECTED_10_DEVTO_DEEP_DIVES.tagpulse],
    ['CertCliff 2027', 'devops-security', EXPECTED_10_DEVTO_DEEP_DIVES['certcliff-2027']],
  ];
  for (const [cardHeading, expectedCat, expectedDevtoUrl] of systemCardDeepDiveMap) {
    const matchedCard = cardBlocks.find(
      ([, cat, body]) => cat === expectedCat && body.includes(`<h3>${cardHeading}</h3>`)
    );
    assert.ok(
      matchedCard &&
        matchedCard[2].includes(`href="${expectedDevtoUrl}"`) &&
        matchedCard[2].includes('Read Technical Deep-Dive →'),
      `#systems card for ${cardHeading} missing matched Dev.to deep-dive link ${expectedDevtoUrl}`
    );
  }
  assert.ok(
    dataexitCard[2].includes(`href="${CLOUDEXIT_RADAR_REPO_URL}"`) &&
      dataexitCard[2].includes(`href="${CLOUDEXIT_RADAR_PAGES_URL}"`),
    'DataExit Kit catalog card missing CloudExit Radar showcase links'
  );

  const veilEscrowCard = cardBlocks.find(([, cat, body]) => cat === 'showcase' && body.includes('<h3>VeilEscrow</h3>'));
  assert.ok(
    veilEscrowCard &&
      veilEscrowCard[2].includes('Privacy') &&
      veilEscrowCard[2].includes('https://ngrey9.github.io/veilescrow-bnb/') &&
      veilEscrowCard[2].includes('https://github.com/NGrey9/veilescrow-bnb'),
    'VeilEscrow Privacy showcase card missing required links'
  );

  const stylusClearCard = cardBlocks.find(([, cat, body]) => cat === 'showcase' && body.includes('<h3>StylusClear</h3>'));
  assert.ok(
    stylusClearCard &&
      stylusClearCard[2].includes('DeFi') &&
      stylusClearCard[2].includes('https://ngrey9.github.io/stylusclear-arbitrum/') &&
      stylusClearCard[2].includes('https://github.com/NGrey9/stylusclear-arbitrum'),
    'StylusClear DeFi showcase card missing required links'
  );

  // Verify existing Showcase cards (Skyline9, CareRelay, IdemGate)
  const skylineCard = cardBlocks.find(([, cat, body]) => cat === 'showcase' && body.includes('<h3>Skyline9</h3>'));
  assert.ok(skylineCard && skylineCard[2].includes('v1.1.0') && skylineCard[2].includes('51/51'), 'Skyline9 showcase missing v1.1.0 or 51/51');
  const careRelayCard = cardBlocks.find(([, cat, body]) => cat === 'showcase' && body.includes('<h3>CareRelay</h3>'));
  assert.ok(careRelayCard && careRelayCard[2].includes('v1.1.0') && careRelayCard[2].includes('39/39'), 'CareRelay showcase missing v1.1.0 or 39/39');
  const idemGateCard = cardBlocks.find(([, cat, body]) => cat === 'showcase' && body.includes('<h3>IdemGate</h3>'));
  assert.ok(idemGateCard && idemGateCard[2].includes('https://github.com/NGrey9/idemgate-knolo'), 'IdemGate showcase missing repo URL');

  // 6. Verify #services section contains 4 Enterprise B2B 2-Stage Consulting Ladders
  const servicesSection = indexHtml.match(/<section class="section" id="services">([\s\S]*?)<\/section>/);
  assert.ok(servicesSection, 'docs/index.html missing <section class="section" id="services">');
  const ladderCards = [...servicesSection[1].matchAll(/<article class="ladder-card[^"]*">([\s\S]*?)<\/article>/g)];
  assert.equal(ladderCards.length, 4, `Expected 4 Enterprise B2B 2-Stage Ladder cards inside #services, found ${ladderCards.length}`);

  // 7. Verify Legal Center preserves studio branding, email, Polar.sh MoR, and 14-day refund wording
  for (const [label, html] of [
    ['privacy.html', privacyHtml],
    ['terms.html', termsHtml],
    ['refund.html', refundHtml],
  ]) {
    assert.ok(html.includes('VeriStack Studio (ngrey9-studio)'), `docs/${label}: missing VeriStack Studio (ngrey9-studio)`);
    assert.ok(html.includes('nguyennhanqng123@gmail.com'), `docs/${label}: missing real email`);
    assert.ok(html.includes('Polar.sh'), `docs/${label}: missing Polar.sh Merchant of Record notice`);
    assert.ok(html.includes('RowFence'), `docs/${label}: missing RowFence product coverage`);
    assert.ok(html.includes('HookGuard'), `docs/${label}: missing HookGuard product coverage`);
    assert.ok(html.includes('PinFence'), `docs/${label}: missing PinFence product coverage`);
    assert.ok(html.includes('BurnClamp'), `docs/${label}: missing BurnClamp product coverage`);
    assert.ok(html.includes('VaultShield'), `docs/${label}: missing VaultShield product coverage`);
    assert.ok(html.includes('RunnerFuse'), `docs/${label}: missing RunnerFuse product coverage`);
    assert.ok(html.includes('BugSnap MCP'), `docs/${label}: missing BugSnap MCP product coverage`);
    assert.ok(html.includes('TagPulse'), `docs/${label}: missing TagPulse product coverage`);
  }
  assert.ok(termsHtml.includes('34 Live Products'), 'docs/terms.html: missing 34 Live Products heading');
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
    assert.ok(
      enterprise.minUsd >= 4500 && enterprise.maxUsd <= 18000,
      `${trackId} enterprise out of bounds: ${enterprise.minUsd}-${enterprise.maxUsd}`
    );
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

test('AI Catalog discovery manifest (docs/.well-known/ai-catalog.json) conforms to AI Catalog v0.9 RC & lists all 10 verified MCP repos (8 live OCI)', () => {
  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  assert.ok(
    indexHtml.includes('<link rel="ai-catalog" href="./.well-known/ai-catalog.json" type="application/ai-catalog+json">'),
    'docs/index.html missing <link rel="ai-catalog"> discovery element'
  );

  const catalogPath = path.join(DOCS_DIR, '.well-known', 'ai-catalog.json');
  assert.ok(fs.existsSync(catalogPath), 'Missing docs/.well-known/ai-catalog.json');
  const catalog = JSON.parse(fs.readFileSync(catalogPath, 'utf8'));

  // Top-level AI Catalog v0.9 RC structure (Level 2: Discoverable Catalog)
  assert.equal(catalog.specVersion, '0.9');
  assert.match(catalog.specVersion, /^[0-9]+\.[0-9]+$/);
  assert.equal(typeof catalog.host, 'object');
  assert.equal(catalog.host.displayName, 'VeriStack Studio');
  assert.equal(catalog.host.identifier, 'https://ngrey9.github.io/veristack-studio/');
  assert.equal(catalog.host.documentationUrl, 'https://ngrey9.github.io/veristack-studio/');
  assert.equal(catalog.host.logoUrl, 'https://ngrey9.github.io/veristack-studio/favicon.svg');

  assert.ok(Array.isArray(catalog.entries) && catalog.entries.length === 10, `Expected 10 MCP catalog entries, got ${catalog.entries?.length}`);

  const expectedRepos = new Map([
    ['rowfence', { repo: 'https://github.com/NGrey9/rowfence', pages: 'https://ngrey9.github.io/rowfence/' }],
    ['hookguard', { repo: 'https://github.com/NGrey9/hookguard', pages: 'https://ngrey9.github.io/hookguard/' }],
    ['burnclamp', { repo: 'https://github.com/NGrey9/burnclamp', pages: 'https://ngrey9.github.io/burnclamp/' }],
    ['pinfence', { repo: 'https://github.com/NGrey9/pinfence', pages: 'https://ngrey9.github.io/pinfence/' }],
    ['dataexit-eu-act', { repo: 'https://github.com/NGrey9/dataexit-eu-act', pages: 'https://ngrey9.github.io/dataexit-eu-act/' }],
    ['bugsnap-mcp', { repo: 'https://github.com/NGrey9/bugsnap-mcp', pages: 'https://ngrey9.github.io/bugsnap-mcp/' }],
    ['certcliff-2027', { repo: 'https://github.com/NGrey9/certcliff-2027', pages: 'https://ngrey9.github.io/certcliff-2027/' }],
    ['anchorpulse', { repo: 'https://github.com/NGrey9/anchorpulse', pages: 'https://ngrey9.github.io/anchorpulse/' }],
    ['reqmcp-studio', { repo: 'https://github.com/NGrey9/reqmcp-studio', pages: 'https://ngrey9.github.io/reqmcp-studio/' }],
    ['mcpkit-pro', { repo: 'https://github.com/NGrey9/mcpkit-pro', pages: 'https://ngrey9.github.io/mcpkit-pro/' }],
  ]);

  const seenIds = new Set();
  const matchedSlugs = new Set();
  const reverseDnsRe = /^[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?(\.[A-Za-z0-9]([A-Za-z0-9-]*[A-Za-z0-9])?)+$/;
  const urlKeyRe = /^[A-Za-z][A-Za-z0-9+.-]*:\/\/[^/?#\s]+/;

  for (const entry of catalog.entries) {
    assert.equal(typeof entry.identifier, 'string');
    assert.match(entry.identifier, /^urn:air:ngrey9\.github\.io:[a-z0-9-]+:[a-z0-9-]+$/);
    assert.ok(!seenIds.has(entry.identifier), `Duplicate AI Catalog identifier: ${entry.identifier}`);
    seenIds.add(entry.identifier);

    assert.equal(entry.type, 'application/mcp-server-card+json');
    // Strict AI Catalog mutual exclusion: exactly one of url or data
    const hasUrl = typeof entry.url === 'string' && entry.url.length > 0;
    const hasData = entry.data !== undefined && entry.data !== null;
    assert.equal(hasUrl, false, `${entry.identifier}: inline MCP card entry must not also define url`);
    assert.equal(hasData, true, `${entry.identifier}: entry must define inline data`);

    assert.equal(typeof entry.displayName, 'string');
    assert.ok(entry.displayName.length > 0);
    assert.equal(typeof entry.description, 'string');
    assert.ok(entry.description.length > 0);
    assert.ok(Array.isArray(entry.tags) && entry.tags.length >= 3);
    assert.equal(typeof entry.version, 'string');
    assert.match(entry.updatedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}Z$/);

    assert.equal(entry.publisher.displayName, 'VeriStack Studio');
    assert.equal(entry.publisher.identifier, 'https://ngrey9.github.io/veristack-studio/');

    // Inline MCP Server metadata parity (server.schema.json 2025-12-11)
    assert.equal(entry.data.$schema, 'https://static.modelcontextprotocol.io/schemas/2025-12-11/server.schema.json');
    assert.equal(entry.data.version, entry.version, `${entry.identifier}: entry.version must match data.version`);
    assert.ok(
      entry.data.description.length >= 1 && entry.data.description.length <= 100,
      `${entry.identifier}: inline data.description must be <= 100 chars (got ${entry.data.description.length})`
    );
    assert.equal(entry.data.repository.source, 'github');
    assert.match(entry.data.repository.id, /^\d+$/);

    const slug = entry.identifier.split(':')[3];
    const expected = expectedRepos.get(slug);
    assert.ok(expected, `Unexpected catalog slug: ${slug}`);
    assert.equal(entry.data.repository.url, expected.repo);
    assert.equal(entry.data.websiteUrl, expected.pages);
    matchedSlugs.add(slug);

    // Validate extension keys and official policy-urls structure
    assert.equal(typeof entry.extensions, 'object');
    for (const key of Object.keys(entry.extensions)) {
      assert.ok(urlKeyRe.test(key) || reverseDnsRe.test(key), `Invalid AI Catalog extension key: ${key}`);
    }
    const policyUrls = entry.extensions['https://ai-catalog.org/extensions/policy-urls'];
    assert.equal(typeof policyUrls, 'object');
    assert.match(policyUrls.privacyPolicyUrl, /^https:\/\/ngrey9\.github\.io\/.+\/privacy\.html$/);
    assert.match(policyUrls.termsOfServiceUrl, /^https:\/\/ngrey9\.github\.io\/.+\/terms\.html$/);

    assert.equal(entry.data.name, `io.github.NGrey9/${slug}`, `${entry.identifier}: data.name must match Official MCP Registry case-sensitive namespace`);
    if (slug === 'rowfence') {
      assert.equal(entry.data.packages[0].registryType, 'oci');
      assert.equal(entry.data.packages[0].identifier, 'ghcr.io/ngrey9/rowfence:v1.0.0');
      assert.deepEqual(entry.data.packages[0].transport, { type: 'stdio' });
    }
    if (slug === 'hookguard') {
      assert.equal(entry.data.packages[0].registryType, 'oci');
      assert.equal(entry.data.packages[0].identifier, 'ghcr.io/ngrey9/hookguard:v1.0.0');
      assert.deepEqual(entry.data.packages[0].transport, { type: 'stdio' });
    }
    if (slug === 'burnclamp') {
      assert.equal(entry.data.packages[0].registryType, 'oci');
      assert.equal(entry.data.packages[0].identifier, 'ghcr.io/ngrey9/burnclamp:v1.0.0');
      assert.deepEqual(entry.data.packages[0].transport, { type: 'stdio' });
    }
    if (slug === 'pinfence') {
      assert.equal(entry.data.packages[0].registryType, 'oci');
      assert.equal(entry.data.packages[0].identifier, 'ghcr.io/ngrey9/pinfence:v1.0.0');
      assert.deepEqual(entry.data.packages[0].transport, { type: 'stdio' });
    }
    if (slug === 'dataexit-eu-act') {
      assert.equal(entry.data.packages[0].registryType, 'oci');
      assert.equal(entry.data.packages[0].identifier, 'ghcr.io/ngrey9/dataexit-eu-act:v1.0.1');
      assert.deepEqual(entry.data.packages[0].transport, { type: 'stdio' });
    }
    if (slug === 'bugsnap-mcp') {
      assert.equal(entry.data.packages[0].registryType, 'oci');
      assert.equal(entry.data.packages[0].identifier, 'ghcr.io/ngrey9/bugsnap-mcp:v1.0.0');
      assert.deepEqual(entry.data.packages[0].transport, { type: 'stdio' });
    }
    if (slug === 'certcliff-2027') {
      assert.equal(entry.data.packages[0].registryType, 'oci');
      assert.equal(entry.data.packages[0].identifier, 'ghcr.io/ngrey9/certcliff-2027:v1.0.1');
      assert.deepEqual(entry.data.packages[0].transport, { type: 'stdio' });
    }
    if (slug === 'anchorpulse') {
      assert.equal(entry.data.packages[0].registryType, 'oci');
      assert.equal(entry.data.packages[0].identifier, 'ghcr.io/ngrey9/anchorpulse:v1.1.0');
      assert.deepEqual(entry.data.packages[0].transport, { type: 'stdio' });
    }
  }

  assert.deepEqual(matchedSlugs, new Set(expectedRepos.keys()), 'AI Catalog missing one or more expected MCP entries');
});

test('Social preview card (docs/og-card.png 1200x630), OG/Twitter meta tags, llms.txt, robots.txt, and sitemap.xml are valid', () => {
  const pngBuf = fs.readFileSync(path.join(DOCS_DIR, 'og-card.png'));
  assert.equal(pngBuf.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', 'docs/og-card.png missing PNG signature');
  assert.equal(pngBuf.readUInt32BE(16), 1200, 'docs/og-card.png width must be 1200px');
  assert.equal(pngBuf.readUInt32BE(20), 630, 'docs/og-card.png height must be 630px');

  const indexHtml = fs.readFileSync(path.join(DOCS_DIR, 'index.html'), 'utf8');
  for (const snippet of [
    '<meta property="og:title"',
    '<meta property="og:description"',
    '<meta property="og:image" content="https://ngrey9.github.io/veristack-studio/og-card.png">',
    '<meta property="og:url" content="https://ngrey9.github.io/veristack-studio/">',
    '<meta property="og:type" content="website">',
    '<meta name="twitter:card" content="summary_large_image">',
    '<meta name="twitter:image" content="https://ngrey9.github.io/veristack-studio/og-card.png">',
  ]) {
    assert.ok(indexHtml.includes(snippet), `docs/index.html missing social meta tag: ${snippet}`);
  }

  const robotsTxt = fs.readFileSync(path.join(DOCS_DIR, 'robots.txt'), 'utf8');
  assert.match(robotsTxt, /Allow:\s*\//);
  assert.ok(robotsTxt.includes('Sitemap: https://ngrey9.github.io/veristack-studio/sitemap.xml'));

  const sitemapXml = fs.readFileSync(path.join(DOCS_DIR, 'sitemap.xml'), 'utf8');
  assert.ok(sitemapXml.includes('<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'));
  for (const loc of [
    'https://ngrey9.github.io/veristack-studio/',
    'https://ngrey9.github.io/veristack-studio/llms.txt',
    'https://ngrey9.github.io/veristack-studio/privacy.html',
    'https://ngrey9.github.io/veristack-studio/terms.html',
    'https://ngrey9.github.io/veristack-studio/refund.html',
  ]) {
    assert.ok(sitemapXml.includes(`<loc>${loc}</loc>`), `docs/sitemap.xml missing <loc>${loc}</loc>`);
  }

  const llmsTxt = fs.readFileSync(path.join(DOCS_DIR, 'llms.txt'), 'utf8');
  assert.ok(llmsTxt.startsWith('# VeriStack Studio'), 'docs/llms.txt must start with H1 title');
  for (const token of [
    'https://ngrey9.github.io/veristack-studio/',
    'https://ngrey9.github.io/veristack-studio/.well-known/ai-catalog.json',
    'io.github.NGrey9/burnclamp',
    'io.github.NGrey9/pinfence',
    'io.github.NGrey9/hookguard',
    'io.github.NGrey9/rowfence',
    'ghcr.io/ngrey9/burnclamp:v1.0.0',
    'ghcr.io/ngrey9/pinfence:v1.0.0',
    'ghcr.io/ngrey9/hookguard:v1.0.0',
    'ghcr.io/ngrey9/rowfence:v1.0.0',
    POLAR_MCP_BUNDLE,
  ]) {
    assert.ok(llmsTxt.includes(token), `docs/llms.txt missing ${token}`);
  }
});
