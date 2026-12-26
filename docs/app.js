/**
 * VeriStack Studio (ngrey9-studio) — Interactive Scope & Budget Estimator + Systems Filtering
 * Pure vanilla JS (zero dependencies, DOM-safe textContent rendering, zero inline handlers).
 * Runs directly in browsers (GitHub Pages subpath or file://) and exports pure
 * estimator functions for Node.js automated verification.
 */
(function (root) {
  'use strict';

  const TRACKS = Object.freeze({
    'eu-cra': {
      id: 'eu-cra',
      name: 'EU CRA Article 14 SBOM / OpenVEX Pipeline',
      unitNoun: 'repositories & release streams',
      defaultUnits: 6,
      tiers: {
        wedge: {
          label: 'Stage 1 — CRA Gap Audit & Blueprint',
          baseMin: 2000,
          baseMax: 2600,
          includedUnits: 6,
          perUnitMin: 90,
          perUnitMax: 120,
          daysMin: 4,
          daysMax: 5,
          capMax: 3000,
        },
        core: {
          label: 'Stage 2 — Core Post-Release Hub Rollout',
          baseMin: 6000,
          baseMax: 10500,
          includedUnits: 12,
          perUnitMin: 220,
          perUnitMax: 320,
          daysMin: 12,
          daysMax: 18,
          capMax: 14500,
        },
        enterprise: {
          label: 'Stage 2 — Enterprise Multi-Org CRA Pipeline',
          baseMin: 10500,
          baseMax: 15500,
          includedUnits: 20,
          perUnitMin: 260,
          perUnitMax: 350,
          daysMin: 15,
          daysMax: 25,
          capMax: 18000,
        },
      },
      retainerMonthly: 1000,
      criteria: [
        'Validated CycloneDX 1.6 SBOM + OpenVEX v0.2.0 artifacts from client lockfiles',
        'Simulated 24h CISA-KEV exit-code-2 drill with 24h/72h/14d ENISA draft output',
        'SHA-256 tamper-evident audit chain, SSRF-hardened alerts & 14-day warranty (technical tooling only; not legal advice)',
      ],
    },
    'eu-einvoice': {
      id: 'eu-einvoice',
      name: 'Germany EN 16931 / Shopify & ERP E-Rechnung',
      unitNoun: 'tax/document scenarios',
      defaultUnits: 8,
      tiers: {
        wedge: {
          label: 'Stage 1 — Audit & Staging Blueprint',
          baseMin: 950,
          baseMax: 1250,
          includedUnits: 8,
          perUnitMin: 55,
          perUnitMax: 75,
          daysMin: 4,
          daysMax: 5,
          capMax: 1500,
        },
        core: {
          label: 'Stage 2 — Core Production Integration',
          baseMin: 4500,
          baseMax: 7500,
          includedUnits: 14,
          perUnitMin: 160,
          perUnitMax: 220,
          daysMin: 10,
          daysMax: 15,
          capMax: 9500,
        },
        enterprise: {
          label: 'Stage 2 — Multi-Store EN 16931 + ERP/DATEV',
          baseMin: 7500,
          baseMax: 10500,
          includedUnits: 20,
          perUnitMin: 190,
          perUnitMax: 250,
          daysMin: 14,
          daysMax: 20,
          capMax: 12000,
        },
      },
      retainerMonthly: 650,
      criteria: [
        'Valid XRechnung 3.0.2 & ZUGFeRD 2.3 PDF/A-3B (0-cent rounding variance)',
        'Immutable GoBD sequential ledger + TypeCode 381 Credit Note & DATEV EXTF CSV',
        'Automated Vitest concurrency & HMAC/VIES report ready for Steuerberater review',
      ],
    },
    'mcp-n8n': {
      id: 'mcp-n8n',
      name: 'Enterprise MCP Server + GitHub Actions CI FinOps',
      unitNoun: 'MCP tools & workflow guards',
      defaultUnits: 6,
      tiers: {
        wedge: {
          label: 'Stage 1 — MCP Security & CI FinOps Audit',
          baseMin: 1500,
          baseMax: 2100,
          includedUnits: 6,
          perUnitMin: 80,
          perUnitMax: 105,
          daysMin: 4,
          daysMax: 5,
          capMax: 2500,
        },
        core: {
          label: 'Stage 2 — Hardened MCP + RunnerFuse Core',
          baseMin: 5500,
          baseMax: 9500,
          includedUnits: 12,
          perUnitMin: 200,
          perUnitMax: 280,
          daysMin: 10,
          daysMax: 16,
          capMax: 12500,
        },
        enterprise: {
          label: 'Stage 2 — Enterprise MCP Platform + Org FinOps',
          baseMin: 9000,
          baseMax: 13500,
          includedUnits: 18,
          perUnitMin: 230,
          perUnitMax: 310,
          daysMin: 14,
          daysMax: 22,
          capMax: 15000,
        },
      },
      retainerMonthly: 800,
      criteria: [
        'Scoped OAuth 2.1 / RBAC MCP server with dual-stage Zero-Leak redaction & idempotency',
        'ReqMCP CI contract diff gates (JUnit/SARIF) + RunnerFuse BigInt micro-cent CI circuit breaker',
        'Adversarial SSRF, HMAC & runaway-loop kill tests passing 100% + Docker/VPC runbook',
      ],
    },
    'voice-ai': {
      id: 'voice-ai',
      name: 'Twilio ConversationRelay Voice AI + CRM',
      unitNoun: 'call intents & tool actions',
      defaultUnits: 5,
      tiers: {
        wedge: {
          label: 'Stage 1 — Voice AI Prototype Wedge',
          baseMin: 950,
          baseMax: 1300,
          includedUnits: 5,
          perUnitMin: 55,
          perUnitMax: 75,
          daysMin: 4,
          daysMax: 5,
          capMax: 1500,
        },
        core: {
          label: 'Stage 2 — Core Multilingual Receptionist',
          baseMin: 4500,
          baseMax: 7200,
          includedUnits: 10,
          perUnitMin: 170,
          perUnitMax: 230,
          daysMin: 10,
          daysMax: 15,
          capMax: 8500,
        },
        enterprise: {
          label: 'Stage 2 — Voice AI + CRM + 24/7 QA Platform',
          baseMin: 6800,
          baseMax: 9000,
          includedUnits: 16,
          perUnitMin: 180,
          perUnitMax: 240,
          daysMin: 14,
          daysMax: 20,
          capMax: 10000,
        },
      },
      retainerMonthly: 650,
      criteria: [
        'Live Twilio ConversationRelay WebSocket + verified HMAC-SHA1 signature security',
        'Async mid-stream barge-in cancellation, <1ms safety escalation & PCI redaction',
        'Pytest atomic slot-lock concurrency proof (0 double-bookings) + operator telemetry UI',
      ],
    },
    'playwright-qa': {
      id: 'playwright-qa',
      name: 'Playwright E2E QA & GA4/Consent Mode v2',
      unitNoun: 'core user flows',
      defaultUnits: 10,
      tiers: {
        wedge: {
          label: 'Entry Wedge — Playwright + Consent v2 Gate',
          baseMin: 600,
          baseMax: 950,
          includedUnits: 10,
          perUnitMin: 45,
          perUnitMax: 65,
          daysMin: 3,
          daysMax: 4,
          capMax: 1500,
        },
        core: {
          label: 'Stage 2 — Core Production QA Suite',
          baseMin: 2500,
          baseMax: 4500,
          includedUnits: 20,
          perUnitMin: 110,
          perUnitMax: 150,
          daysMin: 8,
          daysMax: 12,
          capMax: 6500,
        },
        enterprise: {
          label: 'Stage 2 — Full Platform QA + Analytics Ops',
          baseMin: 5000,
          baseMax: 7800,
          includedUnits: 30,
          perUnitMin: 130,
          perUnitMax: 175,
          daysMin: 14,
          daysMax: 20,
          capMax: 10000,
        },
      },
      retainerMonthly: 450,
      criteria: [
        '100% passing Playwright specs with downloadable HTML trace artifacts & screenshots',
        'Verified GA4 GET/POST & EEA Consent Mode v2 (gcs/gcd) pre/post-CMP assertions',
        '1-command README, CI workflow pipeline, Slack/Discord alerts & 14-day warranty',
      ],
    },
    'chrome-mv3': {
      id: 'chrome-mv3',
      name: 'Chrome Extension MV3 & Figma Plugin Engineering',
      unitNoun: 'views & integration hooks',
      defaultUnits: 6,
      tiers: {
        wedge: {
          label: 'Entry Wedge — MV3 / Plugin Prototype',
          baseMin: 750,
          baseMax: 1050,
          includedUnits: 6,
          perUnitMin: 50,
          perUnitMax: 65,
          daysMin: 3,
          daysMax: 5,
          capMax: 1500,
        },
        core: {
          label: 'Stage 2 — Core Production MV3 / Plugin Build',
          baseMin: 2500,
          baseMax: 4800,
          includedUnits: 12,
          perUnitMin: 120,
          perUnitMax: 165,
          daysMin: 10,
          daysMax: 14,
          capMax: 7000,
        },
        enterprise: {
          label: 'Stage 2 — Extension / Plugin + Sync Backend',
          baseMin: 5200,
          baseMax: 8000,
          includedUnits: 18,
          perUnitMin: 150,
          perUnitMax: 200,
          daysMin: 14,
          daysMax: 20,
          capMax: 10000,
        },
      },
      retainerMonthly: 450,
      criteria: [
        'Least-privilege Manifest V3 or Figma plugin engineered for clean store review',
        'Zero-PII ephemeral storage architecture & XSS-safe textContent UI rendering',
        'Automated Chromium MV3 / compiler test suite + store Privacy Practices copy',
      ],
    },
  });

  const ADDON_COSTS = Object.freeze({
    'ci-cd': { wedge: 150, core: 500, enterprise: 750, days: 1, label: 'CI/CD & Docker Pipeline' },
    'eu-compliance': { wedge: 200, core: 750, enterprise: 1000, days: 2, label: 'Compliance Hardening Pack' },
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
      maxUsd = Math.max(minUsd, Math.min(maxUsd, tier.capMax));
    } else {
      minUsd = Math.max(4500, Math.min(minUsd, tier.capMax));
      maxUsd = Math.max(minUsd, Math.min(maxUsd, tier.capMax));
    }

    let milestones;
    if (tierKey === 'wedge') {
      milestones = [
        {
          title: 'Milestone 1 (100% Escrow on Acceptance)',
          percent: 100,
          minUsd: minUsd,
          maxUsd: maxUsd,
        },
      ];
    } else if (tierKey === 'core') {
      const m1Min = Math.round(minUsd * 0.4);
      const m1Max = Math.round(maxUsd * 0.4);
      milestones = [
        {
          title: 'Milestone 1 — Architecture & Staging Proof (40%)',
          percent: 40,
          minUsd: m1Min,
          maxUsd: m1Max,
        },
        {
          title: 'Milestone 2 — Verified Production Handoff (60%)',
          percent: 60,
          minUsd: minUsd - m1Min,
          maxUsd: maxUsd - m1Max,
        },
      ];
    } else {
      const m1Pct = track.id === 'eu-cra' ? 35 : 40;
      const m2Pct = 40;
      const m3Pct = 100 - m1Pct - m2Pct;
      const m1Min = Math.round(minUsd * (m1Pct / 100));
      const m1Max = Math.round(maxUsd * (m1Pct / 100));
      const m2Min = Math.round(minUsd * (m2Pct / 100));
      const m2Max = Math.round(maxUsd * (m2Pct / 100));
      milestones = [
        {
          title: 'Milestone 1 — Core Ingestion & Ledger (' + m1Pct + '%)',
          percent: m1Pct,
          minUsd: m1Min,
          maxUsd: m1Max,
        },
        {
          title: 'Milestone 2 — Automation, UI & Guardrails (' + m2Pct + '%)',
          percent: m2Pct,
          minUsd: m2Min,
          maxUsd: m2Max,
        },
        {
          title: 'Milestone 3 — Adversarial Tests & Handoff (' + m3Pct + '%)',
          percent: m3Pct,
          minUsd: minUsd - m1Min - m2Min,
          maxUsd: maxUsd - m1Max - m2Max,
        },
      ];
    }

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

    // Engineering systems catalog filtering (100% safe DOM classList + textContent)
    const filterButtons = Array.from(document.querySelectorAll('.filter-btn'));
    const systemCards = Array.from(document.querySelectorAll('#systems-grid .system-card'));
    const catalogStatus = document.getElementById('catalog-filter-status');

    function applyCategoryFilter(btn) {
      const filter = btn.getAttribute('data-filter') || 'all';
      const labelText = (btn.getAttribute('data-filter-label') || btn.textContent || 'All').trim();
      filterButtons.forEach(function (b) {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
        b.setAttribute('tabindex', active ? '0' : '-1');
      });
      let visibleCount = 0;
      systemCards.forEach(function (card) {
        const cat = card.getAttribute('data-category');
        const visible = filter === 'all' || cat === filter;
        card.classList.toggle('is-hidden', !visible);
        card.hidden = !visible;
        if (visible) {
          visibleCount += 1;
        }
      });
      if (catalogStatus) {
        catalogStatus.textContent =
          filter === 'all'
            ? 'Showing all ' + visibleCount + ' live products, workbenches & showcases'
            : 'Showing ' + visibleCount + ' of ' + systemCards.length + ' in ' + labelText;
      }
    }

    filterButtons.forEach(function (btn, index) {
      btn.addEventListener('click', function () {
        applyCategoryFilter(btn);
      });
      btn.addEventListener('keydown', function (evt) {
        if (!filterButtons.length) {
          return;
        }
        let nextIndex = -1;
        if (evt.key === 'ArrowRight') {
          nextIndex = (index + 1) % filterButtons.length;
        } else if (evt.key === 'ArrowLeft') {
          nextIndex = (index - 1 + filterButtons.length) % filterButtons.length;
        } else if (evt.key === 'Home') {
          nextIndex = 0;
        } else if (evt.key === 'End') {
          nextIndex = filterButtons.length - 1;
        }
        if (nextIndex >= 0) {
          evt.preventDefault();
          const targetBtn = filterButtons[nextIndex];
          applyCategoryFilter(targetBtn);
          targetBtn.focus();
        }
      });
    });

    const initialActiveFilter = filterButtons.find(function (b) {
      return b.classList.contains('is-active');
    });
    if (initialActiveFilter) {
      applyCategoryFilter(initialActiveFilter);
    }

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
