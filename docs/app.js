/**
 * VeriStack Studio (ngrey9-studio) — Interactive Scope & Budget Estimator + Systems Filtering
 * Pure vanilla JS (zero dependencies, DOM-safe textContent rendering, zero inline handlers).
 * Runs directly in browsers (GitHub Pages subpath or file://) and exports pure
 * estimator functions for Node.js automated verification.
 */
(function (root) {
  'use strict';

  const TRACKS = Object.freeze({
    'playwright-qa': {
      id: 'playwright-qa',
      name: 'Playwright E2E QA & GA4/Consent v2',
      unitNoun: 'core user flows',
      defaultUnits: 10,
      tiers: {
        wedge: {
          label: 'Fixed-Price Wedge',
          baseMin: 600,
          baseMax: 600,
          includedUnits: 10,
          perUnitMin: 40,
          perUnitMax: 55,
          daysMin: 3,
          daysMax: 4,
          capMax: 1200,
        },
        core: {
          label: 'Core Production Suite',
          baseMin: 2500,
          baseMax: 3400,
          includedUnits: 20,
          perUnitMin: 90,
          perUnitMax: 130,
          daysMin: 8,
          daysMax: 12,
          capMax: 6500,
        },
        enterprise: {
          label: 'Full Platform QA + Analytics Ops',
          baseMin: 5000,
          baseMax: 6800,
          includedUnits: 30,
          perUnitMin: 110,
          perUnitMax: 150,
          daysMin: 14,
          daysMax: 20,
          capMax: 9500,
        },
      },
      retainerMonthly: 450,
      criteria: [
        '100% passing Playwright specs with HTML trace artifacts & screenshots',
        'Verified GA4 GET/POST & Consent Mode v2 (gcs/gcd) regression assertions',
        '1-command README, CI workflow file & 14-day bug-fix warranty',
      ],
    },
    'eu-einvoice': {
      id: 'eu-einvoice',
      name: 'Shopify / EU EN 16931 E-Rechnung',
      unitNoun: 'tax/document scenarios',
      defaultUnits: 8,
      tiers: {
        wedge: {
          label: 'Fixed-Price Wedge',
          baseMin: 950,
          baseMax: 950,
          includedUnits: 8,
          perUnitMin: 50,
          perUnitMax: 65,
          daysMin: 4,
          daysMax: 5,
          capMax: 1200,
        },
        core: {
          label: 'Core Production Integration',
          baseMin: 4500,
          baseMax: 5800,
          includedUnits: 14,
          perUnitMin: 130,
          perUnitMax: 180,
          daysMin: 10,
          daysMax: 15,
          capMax: 7500,
        },
        enterprise: {
          label: 'Multi-Store EN 16931 + ERP/DATEV',
          baseMin: 6800,
          baseMax: 8400,
          includedUnits: 20,
          perUnitMin: 150,
          perUnitMax: 200,
          daysMin: 15,
          daysMax: 22,
          capMax: 9500,
        },
      },
      retainerMonthly: 550,
      criteria: [
        'Valid XRechnung 3.0.2 & ZUGFeRD 2.3 PDF/A-3B (0-cent rounding variance)',
        'GoBD sequential ledger + TypeCode 381 Credit Note & DATEV EXTF CSV',
        'Automated Vitest validation report covering VAT/VIES & HMAC webhooks',
      ],
    },
    'voice-ai': {
      id: 'voice-ai',
      name: 'Twilio ConversationRelay Voice AI',
      unitNoun: 'call intents & tool actions',
      defaultUnits: 5,
      tiers: {
        wedge: {
          label: 'Fixed-Price Wedge',
          baseMin: 1050,
          baseMax: 1200,
          includedUnits: 5,
          perUnitMin: 50,
          perUnitMax: 60,
          daysMin: 4,
          daysMax: 5,
          capMax: 1200,
        },
        core: {
          label: 'Core Production Receptionist',
          baseMin: 3600,
          baseMax: 5200,
          includedUnits: 10,
          perUnitMin: 140,
          perUnitMax: 190,
          daysMin: 10,
          daysMax: 15,
          capMax: 8000,
        },
        enterprise: {
          label: 'Multi-Clinic Voice + CRM + Telemetry',
          baseMin: 6200,
          baseMax: 8200,
          includedUnits: 16,
          perUnitMin: 160,
          perUnitMax: 210,
          daysMin: 15,
          daysMax: 22,
          capMax: 9500,
        },
      },
      retainerMonthly: 650,
      criteria: [
        'Live Twilio ConversationRelay WebSocket + verified HMAC-SHA1 security',
        'Async mid-stream barge-in cancellation, SMS confirmation & fallback escalation',
        'Pytest concurrency proof (0 double-bookings) + telemetry dashboard',
      ],
    },
    'chrome-mv3': {
      id: 'chrome-mv3',
      name: 'Chrome Extension MV3 & Plugin Engineering',
      unitNoun: 'views & integration hooks',
      defaultUnits: 6,
      tiers: {
        wedge: {
          label: 'Fixed-Price Wedge',
          baseMin: 750,
          baseMax: 950,
          includedUnits: 6,
          perUnitMin: 45,
          perUnitMax: 60,
          daysMin: 3,
          daysMax: 5,
          capMax: 1200,
        },
        core: {
          label: 'Core Production MV3 / Plugin Build',
          baseMin: 2500,
          baseMax: 4200,
          includedUnits: 12,
          perUnitMin: 110,
          perUnitMax: 150,
          daysMin: 10,
          daysMax: 14,
          capMax: 7000,
        },
        enterprise: {
          label: 'Extension / Plugin SaaS + Sync Backend',
          baseMin: 5200,
          baseMax: 7400,
          includedUnits: 18,
          perUnitMin: 140,
          perUnitMax: 185,
          daysMin: 14,
          daysMax: 20,
          capMax: 9500,
        },
      },
      retainerMonthly: 400,
      criteria: [
        'Least-privilege Manifest V3 / plugin package passing automated store audit',
        'Zero-PII ephemeral storage architecture & XSS-safe textContent UI rendering',
        'Automated Chromium / compiler test suite + store Privacy Practices copy',
      ],
    },
    'mcp-n8n': {
      id: 'mcp-n8n',
      name: 'Custom MCP Servers, FinOps & DevOps Apps',
      unitNoun: 'workflows & MCP tools',
      defaultUnits: 6,
      tiers: {
        wedge: {
          label: 'Fixed-Price Wedge',
          baseMin: 900,
          baseMax: 1100,
          includedUnits: 6,
          perUnitMin: 50,
          perUnitMax: 60,
          daysMin: 4,
          daysMax: 5,
          capMax: 1200,
        },
        core: {
          label: 'Core Production MCP / Automation Pack',
          baseMin: 3200,
          baseMax: 5200,
          includedUnits: 12,
          perUnitMin: 135,
          perUnitMax: 180,
          daysMin: 10,
          daysMax: 14,
          capMax: 7500,
        },
        enterprise: {
          label: 'Multi-System AI Automation Platform',
          baseMin: 5500,
          baseMax: 8000,
          includedUnits: 18,
          perUnitMin: 160,
          perUnitMax: 210,
          daysMin: 14,
          daysMax: 21,
          capMax: 9500,
        },
      },
      retainerMonthly: 600,
      criteria: [
        'Scoped read/write MCP server or Forge/GitHub app with deterministic auth guards',
        'Self-hosted Docker Compose / zero-egress architecture with SSRF & HMAC checks',
        'Automated unit/integration tests + webhook replay & failure alerting',
      ],
    },
  });

  const ADDON_COSTS = Object.freeze({
    'ci-cd': { wedge: 100, core: 450, enterprise: 600, days: 1, label: 'CI/CD & Docker Pipeline' },
    'eu-compliance': { wedge: 150, core: 650, enterprise: 850, days: 2, label: 'Compliance Hardening Pack' },
  });

  function roundToNearest50(amount) {
    return Math.round(amount / 50) * 50;
  }

  function clampInt(value, min, max, fallback) {
    const parsed = Number.parseInt(String(value), 10);
    if (!Number.isFinite(parsed)) {
      return fallback;
    }
    return Math.min(max, Math.max(min, parsed));
  }

  function formatUsd(amount) {
    const rounded = Math.round(Number(amount) || 0);
    return '$' + rounded.toLocaleString('en-US');
  }

  function sanitizePlainText(input, maxLen) {
    const str = String(input == null ? '' : input)
      .replace(/[\u0000-\u001F\u007F]/g, ' ')
      .replace(/[<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim();
    return str.slice(0, maxLen || 140);
  }

  /**
   * Computes transparent fixed-price scope, milestone breakdown & timeline.
   */
  function calculateEstimate(options) {
    const opts = options || {};
    const track = TRACKS[opts.track] || TRACKS['eu-einvoice'];
    const tierKey = ['wedge', 'core', 'enterprise'].includes(opts.tier) ? opts.tier : 'wedge';
    const tier = track.tiers[tierKey];
    const units = clampInt(opts.units, 3, 35, track.defaultUnits);
    const addons = Array.isArray(opts.addons) ? Array.from(new Set(opts.addons)) : [];

    const extraUnits = Math.max(0, units - tier.includedUnits);
    let minUsd = tier.baseMin + extraUnits * tier.perUnitMin;
    let maxUsd = tier.baseMax + extraUnits * tier.perUnitMax;
    let daysMin = tier.daysMin;
    let daysMax = tier.daysMax;

    if (extraUnits > 0 && tierKey !== 'wedge') {
      const extraDays = Math.ceil(extraUnits / 6);
      daysMin += extraDays;
      daysMax += extraDays + 1;
    }

    const activeAddonLabels = [];
    for (const addonKey of addons) {
      const cfg = ADDON_COSTS[addonKey];
      if (cfg) {
        const fee = cfg[tierKey];
        minUsd += fee;
        maxUsd += fee;
        if (tierKey !== 'wedge') {
          daysMax += cfg.days;
        }
        activeAddonLabels.push(cfg.label);
      }
    }

    const isRush = addons.includes('urgent');
    if (isRush) {
      minUsd = roundToNearest50(minUsd * 1.2);
      maxUsd = roundToNearest50(maxUsd * 1.2);
      daysMin = Math.max(2, Math.ceil(daysMin * 0.75));
      daysMax = Math.max(daysMin + 1, Math.ceil(daysMax * 0.75));
      activeAddonLabels.push('Priority Sprint (+20%)');
    } else {
      minUsd = roundToNearest50(minUsd);
      maxUsd = roundToNearest50(maxUsd);
    }

    if (tierKey === 'wedge') {
      minUsd = Math.max(600, Math.min(minUsd, tier.capMax));
      maxUsd = Math.max(minUsd, Math.min(maxUsd, tier.capMax));
      daysMin = Math.max(3, Math.min(daysMin, 5));
      daysMax = Math.max(daysMin, Math.min(daysMax, 5));
    } else if (tierKey === 'core') {
      minUsd = Math.max(2500, Math.min(minUsd, tier.capMax));
      maxUsd = Math.max(minUsd, Math.min(maxUsd, 9500));
    } else {
      minUsd = Math.max(4500, minUsd);
      maxUsd = Math.max(minUsd, Math.min(maxUsd, 12000));
    }

    const milestones =
      tierKey === 'wedge'
        ? [
            {
              title: 'Milestone 1 (100% Escrow on Acceptance)',
              percent: 100,
              minUsd: minUsd,
              maxUsd: maxUsd,
            },
          ]
        : [
            {
              title: 'Milestone 1 — Architecture & Staging Proof',
              percent: 40,
              minUsd: Math.round(minUsd * 0.4),
              maxUsd: Math.round(maxUsd * 0.4),
            },
            {
              title: 'Milestone 2 — Verified Production Handoff',
              percent: 60,
              minUsd: minUsd - Math.round(minUsd * 0.4),
              maxUsd: maxUsd - Math.round(maxUsd * 0.4),
            },
          ];

    const includeRetainer = addons.includes('retainer');
    const retainerMonthlyUsd = includeRetainer ? track.retainerMonthly : 0;

    return {
      trackId: track.id,
      trackName: track.name,
      unitNoun: track.unitNoun,
      tierKey: tierKey,
      tierLabel: tier.label,
      units: units,
      minUsd: minUsd,
      maxUsd: maxUsd,
      daysMin: daysMin,
      daysMax: daysMax,
      milestones: milestones,
      criteria: track.criteria.slice(),
      activeAddons: activeAddonLabels,
      retainerMonthlyUsd: retainerMonthlyUsd,
    };
  }

  function formatPriceRange(minUsd, maxUsd) {
    if (minUsd === maxUsd) {
      return formatUsd(minUsd) + ' USD';
    }
    return formatUsd(minUsd) + ' – ' + formatUsd(maxUsd) + ' USD';
  }

  function formatTimeline(daysMin, daysMax) {
    if (daysMin === daysMax) {
      return daysMin + ' business days';
    }
    return daysMin + '–' + daysMax + ' business days';
  }

  function formatScopeBrief(estimate, rawNote) {
    const cleanNote = sanitizePlainText(rawNote, 140);
    const lines = [
      'VeriStack Studio (ngrey9-studio) — Async Scope Request',
      '------------------------------------------------------',
      'Track: ' + estimate.trackName,
      'Engagement Tier: ' + estimate.tierLabel + ' (Fixed-Price Milestone)',
      'Estimated Scope: ' + estimate.units + ' ' + estimate.unitNoun,
      'Indicative Budget: ' + formatPriceRange(estimate.minUsd, estimate.maxUsd),
      'Target Timeline: ' + formatTimeline(estimate.daysMin, estimate.daysMax),
      'Add-ons: ' + (estimate.activeAddons.length ? estimate.activeAddons.join(', ') : 'Standard Handoff Pack'),
    ];
    if (estimate.retainerMonthlyUsd > 0) {
      lines.push('Optional Monthly SLA Retainer: ' + formatUsd(estimate.retainerMonthlyUsd) + '/month');
    }
    if (cleanNote) {
      lines.push('Context: ' + cleanNote);
    }
    lines.push('Governance: AI-Accelerated Engineering + Zero Data Retention + 100% Client IP Transfer');
    lines.push('Direct Email: nguyennhanqng123@gmail.com | Upwork: https://www.upwork.com/freelancers/~01cf418859265ced48');
    return lines.join('\n');
  }

  function initBrowserUi() {
    if (typeof document === 'undefined') {
      return;
    }

    // Mobile nav toggle
    const navToggle = document.getElementById('nav-toggle');
    const primaryNav = document.getElementById('primary-nav');
    if (navToggle && primaryNav) {
      navToggle.addEventListener('click', function () {
        const isOpen = primaryNav.classList.toggle('is-open');
        navToggle.setAttribute('aria-expanded', String(isOpen));
      });
      primaryNav.addEventListener('click', function (evt) {
        if (evt.target && evt.target.tagName === 'A') {
          primaryNav.classList.remove('is-open');
          navToggle.setAttribute('aria-expanded', 'false');
        }
      });
    }

    // Engineering systems catalog filtering
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const systemCards = Array.from(document.querySelectorAll('#systems-grid .system-card'));
    filterButtons.forEach(function (btn) {
      btn.addEventListener('click', function () {
        const filter = btn.getAttribute('data-filter') || 'all';
        filterButtons.forEach(function (b) {
          const active = b === btn;
          b.classList.toggle('is-active', active);
          b.setAttribute('aria-selected', String(active));
        });
        systemCards.forEach(function (card) {
          const cat = card.getAttribute('data-category');
          const visible = filter === 'all' || cat === filter;
          card.classList.toggle('is-hidden', !visible);
        });
      });
    });

    // Estimator DOM bindings
    const form = document.getElementById('estimator-form');
    if (!form) {
      return;
    }

    const trackSelect = document.getElementById('track-select');
    const unitsRange = document.getElementById('units-range');
    const unitsLabel = document.getElementById('units-label');
    const unitsValue = document.getElementById('units-value');
    const projectNote = document.getElementById('project-note');

    const estTrackBadge = document.getElementById('est-track-badge');
    const estPrice = document.getElementById('est-price');
    const estTimeline = document.getElementById('est-timeline');
    const estMilestones = document.getElementById('est-milestones');
    const estCriteria = document.getElementById('est-criteria');
    const estRetainer = document.getElementById('est-retainer');
    const copyBtn = document.getElementById('copy-brief-btn');
    const copyFeedback = document.getElementById('copy-feedback');

    let latestEstimate = null;

    function readSelectedTier() {
      const checked = form.querySelector('input[name="tier"]:checked');
      return checked ? checked.value : 'wedge';
    }

    function readSelectedAddons() {
      return Array.from(form.querySelectorAll('input[name="addons"]:checked')).map(function (el) {
        return el.value;
      });
    }

    function renderEstimate() {
      const trackId = trackSelect.value;
      const track = TRACKS[trackId] || TRACKS['eu-einvoice'];
      const units = clampInt(unitsRange.value, 3, 35, track.defaultUnits);

      unitsLabel.textContent = '3. Scope Scale (' + track.unitNoun + ')';
      unitsValue.textContent = units + ' ' + track.unitNoun;

      const est = calculateEstimate({
        track: trackId,
        tier: readSelectedTier(),
        units: units,
        addons: readSelectedAddons(),
      });
      latestEstimate = est;

      estTrackBadge.textContent = est.trackName + ' · ' + est.tierLabel;
      estPrice.textContent = formatPriceRange(est.minUsd, est.maxUsd);
      estTimeline.textContent = 'Estimated delivery: ' + formatTimeline(est.daysMin, est.daysMax);

      // Build DOM nodes safely via createElement + textContent (zero raw HTML injection)
      estMilestones.textContent = '';
      est.milestones.forEach(function (ms) {
        const li = document.createElement('li');
        li.className = 'milestone-row';
        const left = document.createElement('span');
        left.textContent = ms.title;
        const right = document.createElement('strong');
        right.textContent = formatPriceRange(ms.minUsd, ms.maxUsd);
        li.appendChild(left);
        li.appendChild(right);
        estMilestones.appendChild(li);
      });

      estCriteria.textContent = '';
      est.criteria.forEach(function (item) {
        const li = document.createElement('li');
        li.textContent = '✓ ' + item;
        estCriteria.appendChild(li);
      });

      if (est.retainerMonthlyUsd > 0) {
        estRetainer.hidden = false;
        estRetainer.textContent =
          'Optional Monthly Monitoring & SLA Retainer: ' + formatUsd(est.retainerMonthlyUsd) + '/month (cancel anytime with 30 days notice).';
      } else {
        estRetainer.hidden = true;
        estRetainer.textContent = '';
      }
    }

    trackSelect.addEventListener('change', function () {
      const track = TRACKS[trackSelect.value];
      if (track) {
        unitsRange.value = String(track.defaultUnits);
      }
      renderEstimate();
    });

    form.addEventListener('input', renderEstimate);
    form.addEventListener('change', renderEstimate);

    // Preset links from pricing & system cards
    Array.from(document.querySelectorAll('[data-preset-track]')).forEach(function (el) {
      el.addEventListener('click', function () {
        const presetTrack = el.getAttribute('data-preset-track');
        const presetTier = el.getAttribute('data-preset-tier') || 'wedge';
        if (presetTrack && TRACKS[presetTrack]) {
          trackSelect.value = presetTrack;
          unitsRange.value = String(TRACKS[presetTrack].defaultUnits);
        }
        const tierRadio = form.querySelector('input[name="tier"][value="' + presetTier + '"]');
        if (tierRadio) {
          tierRadio.checked = true;
        }
        renderEstimate();
      });
    });

    // Copy Async Scope Brief button
    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        if (!latestEstimate) {
          renderEstimate();
        }
        const text = formatScopeBrief(latestEstimate, projectNote ? projectNote.value : '');
        if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
          navigator.clipboard
            .writeText(text)
            .then(function () {
              copyFeedback.textContent = 'Scope brief copied — paste directly into Upwork, Contra, or email.';
            })
            .catch(function () {
              copyFeedback.textContent = 'Clipboard blocked — use email or Upwork link below.';
            });
        } else {
          copyFeedback.textContent = 'Scope summary prepared (' + text.split('\n').length + ' lines).';
        }
      });
    }

    renderEstimate();
  }

  const exportedApi = {
    TRACKS: TRACKS,
    ADDON_COSTS: ADDON_COSTS,
    calculateEstimate: calculateEstimate,
    formatPriceRange: formatPriceRange,
    formatTimeline: formatTimeline,
    formatScopeBrief: formatScopeBrief,
    sanitizePlainText: sanitizePlainText,
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = exportedApi;
  }
  if (root) {
    root.VeriStackEstimator = exportedApi;
  }

  if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', initBrowserUi);
    } else {
      initBrowserUi();
    }
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
