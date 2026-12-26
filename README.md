# VeriStack Studio (`ngrey9-studio`) — Official Commercial Website

Official static commercial homepage, live Polar.sh product storefront, verified engineering systems catalog, interactive B2B scope estimator, and compliance legal center for **VeriStack Studio (`ngrey9-studio`)** — an independent technical studio based in Vietnam (UTC+07:00).

- **GitHub Pages Target URL:** `https://ngrey9.github.io/veristack-studio/`
- **Repository:** `https://github.com/NGrey9/veristack-studio`
- **Publisher / Studio ID:** `VeriStack Studio (ngrey9-studio)`
- **Direct Contact:** `nguyennhanqng123@gmail.com`
- **GitHub Profile:** `https://github.com/NGrey9`
- **Upwork Profile:** `https://www.upwork.com/freelancers/~01cf418859265ced48`

Designed as the official verified commercial domain for **Polar.sh**, **Upwork**, **Contra**, **VS Code Marketplace**, **Open VSX**, **Chrome Web Store**, **Figma Community**, **Shopify Partners**, and **Atlassian Marketplace**.

---

## Live Commercial Product (Polar.sh Merchant of Record)

### ReqMCP Studio — Git-Native API, OpenAPI & Native MCP Inspector
- **Product Homepage:** `https://ngrey9.github.io/reqmcp-studio/`
- **GitHub Repository:** `https://github.com/NGrey9/reqmcp-studio`
- **Automated Verification:** `35/35 PASS`
- **Pricing & Live Checkout Links:**
  - **Free Core — `$0` Forever** (MIT Core · VS Code, Cursor, VSCodium, Windsurf, WSL & CLI)
  - **Indie Pro — `$29` One-Time** (`https://buy.polar.sh/polar_cl_h5maDK7K2JyWm8ktN55I0OWttdWpZ0AmDSzwc0XtGQt`)
  - **Team CI Pack — `$49/yr`** (`https://buy.polar.sh/polar_cl_TtNUjskS84qjLJT0QkDkOc2zecuk8UCSAyBel0FlSPy`)
- **Merchant of Record & Guarantee:** Checkout, VAT/GST/Sales Tax compliance, and receipts are powered by **Polar.sh** with a **14-day money-back refund policy** (`docs/refund.html`).

---

## Engineering Systems Ready for Deployment (`258/258 PASS` + `35/35` ReqMCP = `293/293 PASS`)

| # | System | Domain / Platform | Verified Tests |
|---|---|---|---|
| 1 | **EUFlow E-Invoice** | Shopify EN 16931 (XRechnung 3.0.2, ZUGFeRD 2.3 PDF/A-3B, GoBD WAL, DATEV EXTF) | `25/25 PASS` |
| 2 | **FairReturn** | Shopify Self-Service Returns, Delivery-Date Windows, Instant Exchange & Store Credit | `24/24 PASS` |
| 3 | **TagPulse** | Chrome MV3 Extension + 24/7 Playwright GA4 & EEA Consent Mode v2 Monitor | `34/34 PASS` |
| 4 | **BugSnap MCP** | Chrome MV3 + Local `stdio` MCP Server with Dual-Stage Zero-Leak Redaction | `20/20 PASS` |
| 5 | **LayoutMail** | Offline-First Figma Auto-Layout to Outlook MSO/VML HTML, MJML 4 & React Email TSX | `15/15 PASS` |
| 6 | **Worklog & SLA Pulse** | Atlassian Forge (*Runs on Atlassian* Zero-Egress) Jira SLA & Billable Worklog Ledger | `28/28 PASS` |
| 7 | **RunnerFuse** | GitHub Actions AI-Agent CI Loop Circuit Breaker & BigInt Micro-Cent FinOps Ledger | `35/35 PASS` |
| 8 | **AskBridge** | Two-Way Slack & Zero-Auth Web Form to Linear Triage Bridge (5-Layer Loop Guard) | `22/22 PASS` |
| 9 | **CRAGuard Hub** | EU CRA Article 14 Rust CLI, CycloneDX 1.6 SBOM, OpenVEX v0.2.0 & ENISA SLA Drafts | `27/27 PASS` |
| 10 | **CareRelay** | Twilio ConversationRelay Multilingual Voice AI Receptionist & 8-Thread Slot Lock | `22/22 PASS` |
| 11 | **IdemGate** | Open-Source Apache-2.0 Deterministic API Idempotency & Knolo V5 MCP Verifier (`https://github.com/NGrey9/idemgate-knolo`) | `6/6 PASS` |

---

## Security & Static Architecture Guarantees

- **Zero External CDNs / Zero Trackers:** 100% self-contained static HTML, CSS, and vanilla JavaScript — zero third-party fonts, zero cookies, zero analytics pixels.
- **Zero XSS Sinks:** Strictly `0 innerHTML`, `0 outerHTML`, `0 insertAdjacentHTML`, `0 eval`, and `0 inline onclick` / `on*` handlers across the entire site.
- **Subpath-Safe Relative Paths:** All internal asset and page links use `./` relative references (`./styles.css`, `./app.js`, `./privacy.html`, `./terms.html`, `./refund.html`) so the site deploys cleanly under `https://ngrey9.github.io/veristack-studio/` and opens cleanly offline.
- **Complete Legal Center:** Includes `docs/privacy.html`, `docs/terms.html`, and `docs/refund.html` (14-day Polar.sh refund guarantee).

---

## Repository Structure

```text
veristack-studio/
├── docs/
│   ├── .nojekyll          # Disables Jekyll processing on GitHub Pages
│   ├── index.html         # Main VeriStack Studio homepage & Scope Estimator
│   ├── styles.css         # Zero-CDN B2B design system
│   ├── app.js             # Pure vanilla JS estimator & catalog filter (0 innerHTML)
│   ├── privacy.html       # Privacy Policy & Zero Data Retention
│   ├── terms.html         # Terms of Service & IP Charter
│   └── refund.html        # 14-Day Refund Policy (Polar.sh Merchant of Record)
├── tests/
│   └── verify-site.test.mjs  # Zero-dependency Node.js automated verification suite
├── .gitignore
├── LICENSE                # MIT License
└── README.md
```

---

## Local Verification

Requires Node.js `>= 20` (tested on Node.js `v24.11.1`, zero `npm install` dependencies required):

```bash
node --test tests/verify-site.test.mjs
```

---

## Deploying to GitHub Pages

1. Push the `main` branch to `https://github.com/NGrey9/veristack-studio.git`.
2. Open **Repository Settings → Pages**.
3. Under **Build and deployment**, select **Source: Deploy from a branch**, choose **Branch: `main`**, folder **`/docs`**, and click **Save**.
4. Your commercial site goes live at `https://ngrey9.github.io/veristack-studio/`.

---

## License

MIT License — Copyright (c) 2026 VeriStack Studio (`ngrey9-studio`). See [LICENSE](./LICENSE).
