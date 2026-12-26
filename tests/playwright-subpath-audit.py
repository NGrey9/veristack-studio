#!/usr/bin/env python3
"""
Playwright Chromium Subpath Audit for VeriStack Studio Flagship Portal (`docs/`).

Mounts `docs/` at GitHub Pages subpath `/veristack-studio/` on 127.0.0.1 and verifies:
  1. All 4 HTML pages (`index.html`, `privacy.html`, `terms.html`, `refund.html`) render cleanly
     at Desktop (`1440x900`) and Mobile (`390x844`) with 0 console errors, 0 page errors,
     0 failed responses (>=400), 0 external network requests, and 0px horizontal overflow.
  2. All 6 interactive catalog filter tabs (`all`, `mcp-ai`, `eu-compliance`, `devops-security`,
     `saas-productivity`, `showcase`) click cleanly and display exact expected card counts (21/4/4/4/4/5).
  3. All 20/20 live Polar.sh checkout links resolve in the rendered DOM with 0 unauthorized links
     and target="_blank" + rel="noopener noreferrer".
  4. Live XSS probe injected into the Scope Estimator `#project-note` field triggers zero script execution
     (`window.__xss === undefined`, 0 dialogs) and strips angle brackets in the generated scope brief.
"""

from __future__ import annotations

import functools
import http.server
import json
import os
import socketserver
import threading
from pathlib import Path
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parent.parent
DOCS_DIR = ROOT / "docs"
SUBPATH = "/veristack-studio"

VIEWPORTS = [
    ("desktop-1440x900", {"width": 1440, "height": 900}),
    ("mobile-390x844", {"width": 390, "height": 844}),
]

PAGES = ["index.html", "privacy.html", "terms.html", "refund.html"]

EXPECTED_POLAR_LINKS = {
    "https://buy.polar.sh/polar_cl_h5maDK7K2JyWm8ktN55I0OWttdWpZ0AmDSzwc0XtGQt",
    "https://buy.polar.sh/polar_cl_TtNUjskS84qjLJT0QkDkOc2zecuk8UCSAyBel0FlSPy",
    "https://buy.polar.sh/polar_cl_0mHchsCblpdbS93PtJCSiXGApQB9sij3iiEE23Hc6Et",
    "https://buy.polar.sh/polar_cl_xk6mV8sTK3shHiafTZmJAnRYEUAjFXegHNi6H2O7gVL",
    "https://buy.polar.sh/polar_cl_MEMuHSn6WPp6FbUtZcr0HiwLJ9Tx3j2Ts3VmF4XzAHy",
    "https://buy.polar.sh/polar_cl_6Gcbn4eWT1eNlTLQfqzgjVDH1lkpUSIHwB7PO0ttGcM",
    "https://buy.polar.sh/polar_cl_vV6KFNoYWvdGcXVqilNfCjnJLKrsZ8iwToqFd4Xbio5",
    "https://buy.polar.sh/polar_cl_OsI3n70CNoIne0ShKTEuTAY51c4GJRxbO7FWF4e6LQK",
    "https://buy.polar.sh/polar_cl_rkZydixJXerDisAccHGmJJnWnSppFGsuSI5vt4eA1JU",
    "https://buy.polar.sh/polar_cl_EspE4Y0w5jDkROFKunZtbQCoq6T9cqrluxIjs0kPsHI",
    "https://buy.polar.sh/polar_cl_Ecg7jBMaMuCuO8c88FbUi8gv3fRfF7Ih168TK2LUhVG",
    "https://buy.polar.sh/polar_cl_hSkScguYzT1T7E9G771Du2MqtoK9DiWVBnffI1geyzY",
    "https://buy.polar.sh/polar_cl_R03T6zzlREf8CQoz9aMsKToWfpHrIcNnqFak44UNwpH",
    "https://buy.polar.sh/polar_cl_soDAz1LrPLMdegwSv8tk5uU4MRdhrdRj1s2LY0YdeAe",
    "https://buy.polar.sh/polar_cl_GgOPdjmB2jJVqeBFtTG6yPl75nRbScQDl8KXu2HGcKp",
    "https://buy.polar.sh/polar_cl_mQYGjLkcAirzHpv16nnM7lzfBu2PnouGH9Xx44cfo2W",
    "https://buy.polar.sh/polar_cl_R7ydcgNGEYVaz7Nscma25HeWdJer3rkWaJkJS46xwpr",
    "https://buy.polar.sh/polar_cl_G49aQu90RoCFnpbTjUOqicAmTomKp1UQoyTC33DkfoQ",
    "https://buy.polar.sh/polar_cl_yLtimau3JayAkoPGq2BPqwxjpGMI7pCitlBWC2eZezF",
    "https://buy.polar.sh/polar_cl_PBHQyF7ZSez45sKAUj06dDtk0m89eWWzRX3ok1ukK6J",
}

EXPECTED_FILTER_COUNTS = [
    ("all", 21),
    ("mcp-ai", 4),
    ("eu-compliance", 4),
    ("devops-security", 4),
    ("saas-productivity", 4),
    ("showcase", 5),
]


class SubpathHandler(http.server.SimpleHTTPRequestHandler):
    def translate_path(self, path: str) -> str:
        clean = path.split("?", 1)[0].split("#", 1)[0]
        if clean == SUBPATH or clean == SUBPATH + "/":
            rel = "index.html"
        elif clean.startswith(SUBPATH + "/"):
            rel = clean[len(SUBPATH) + 1 :]
        else:
            return str(DOCS_DIR / "__subpath_violation_404__")
        return str((DOCS_DIR / rel).resolve())

    def log_message(self, format: str, *args) -> None:
        return


class ReusableTCPServer(socketserver.TCPServer):
    allow_reuse_address = True


def _launch_browser(p):
    candidates = [
        {"headless": True},
        {"headless": True, "channel": "chrome"},
        {"headless": True, "channel": "msedge"},
    ]
    ms_pw = Path(os.environ.get("LOCALAPPDATA", "")) / "ms-playwright"
    if ms_pw.is_dir():
        for exe in sorted(ms_pw.glob("chromium-*/chrome-win*/chrome.exe"), reverse=True):
            candidates.append({"headless": True, "executable_path": str(exe)})
    for kwargs in candidates:
        try:
            return p.chromium.launch(**kwargs)
        except Exception:
            continue
    raise RuntimeError("No Chromium/Chrome/Edge executable available for Playwright")


def start_subpath_server():
    handler = functools.partial(SubpathHandler, directory=str(DOCS_DIR))
    httpd = ReusableTCPServer(("127.0.0.1", 0), handler)
    port = httpd.server_address[1]
    thread = threading.Thread(target=httpd.serve_forever, daemon=True)
    thread.start()
    return httpd, port


def run_audit() -> dict:
    httpd, port = start_subpath_server()
    base_url = f"http://127.0.0.1:{port}{SUBPATH}"
    summary: dict = {"subpathBaseUrl": base_url, "pagesChecked": [], "filtersVerified": {}, "polarLinksVerified": 0, "xssProbePassed": False}

    try:
        with sync_playwright() as p:
            browser = _launch_browser(p)
            try:
                for page_name in PAGES:
                    for vp_name, vp_size in VIEWPORTS:
                        context = browser.new_context(viewport=vp_size)
                        page = context.new_page()
                        console_errors: list[str] = []
                        page_errors: list[str] = []
                        failed_requests: list[str] = []
                        external_requests: list[str] = []
                        dialogs: list[str] = []

                        page.on(
                            "console",
                            lambda msg: console_errors.append(f"{msg.type}: {msg.text}")
                            if msg.type == "error"
                            else None,
                        )
                        page.on("pageerror", lambda err: page_errors.append(str(err)))
                        page.on("dialog", lambda dlg: (dialogs.append(dlg.message), dlg.dismiss()))
                        page.on(
                            "request",
                            lambda req: external_requests.append(req.url)
                            if not (
                                req.url.startswith(f"http://127.0.0.1:{port}/")
                                or req.url.startswith("data:")
                                or req.url.startswith("blob:")
                            )
                            else None,
                        )
                        page.on(
                            "response",
                            lambda resp: failed_requests.append(f"{resp.status} {resp.url}")
                            if resp.status >= 400
                            else None,
                        )

                        page.goto(f"{base_url}/{page_name}", wait_until="networkidle")
                        metrics = page.evaluate(
                            """() => {
                              const docEl = document.documentElement;
                              const body = document.body;
                              const h1 = document.querySelector('h1');
                              return {
                                innerWidth: window.innerWidth,
                                docScrollWidth: docEl.scrollWidth,
                                bodyScrollWidth: body.scrollWidth,
                                overflowPx: Math.max(docEl.scrollWidth, body.scrollWidth) - window.innerWidth,
                                h1Visible: Boolean(h1 && h1.getBoundingClientRect().height > 0),
                                xssType: typeof window.__xss,
                              };
                            }"""
                        )

                        assert len(console_errors) == 0, f"Console errors on {page_name} ({vp_name}): {console_errors}"
                        assert len(page_errors) == 0, f"Page errors on {page_name} ({vp_name}): {page_errors}"
                        assert len(failed_requests) == 0, f"Failed requests on {page_name} ({vp_name}): {failed_requests}"
                        assert len(external_requests) == 0, f"External requests on {page_name} ({vp_name}): {external_requests}"
                        assert len(dialogs) == 0, f"Unexpected dialogs on {page_name} ({vp_name}): {dialogs}"
                        assert metrics["overflowPx"] <= 0, (
                            f"Horizontal overflow {metrics['overflowPx']}px on {page_name} ({vp_name})"
                        )
                        assert metrics["h1Visible"], f"Missing visible <h1> on {page_name} ({vp_name})"
                        assert metrics["xssType"] == "undefined"

                        if page_name == "index.html" and vp_name == "desktop-1440x900":
                            # Verify all 20/20 Polar.sh checkout links rendered in DOM with safe rel/target
                            polar_anchors = page.evaluate(
                                """() => Array.from(document.querySelectorAll('a[href^="https://buy.polar.sh/"]'))
                                  .map((a) => ({
                                    href: a.getAttribute('href'),
                                    rel: a.getAttribute('rel') || '',
                                    target: a.getAttribute('target') || '',
                                  }))"""
                            )
                            polar_hrefs = {item["href"] for item in polar_anchors}
                            assert polar_hrefs == EXPECTED_POLAR_LINKS, (
                                f"DOM Polar.sh link mismatch: got {len(polar_hrefs)} links ({polar_hrefs})"
                            )
                            for item in polar_anchors:
                                assert item["target"] == "_blank", f"Polar link missing target=_blank: {item}"
                                assert "noopener" in item["rel"] and "noreferrer" in item["rel"], (
                                    f"Polar link missing rel='noopener noreferrer': {item}"
                                )
                            summary["polarLinksVerified"] = len(polar_hrefs)

                            # Click every single filter tab and assert exact visible counts
                            for filter_key, expected_count in EXPECTED_FILTER_COUNTS:
                                btn = page.locator(f'.filter-btn[data-filter="{filter_key}"]')
                                btn.click()
                                visible_count = page.evaluate(
                                    """() => Array.from(document.querySelectorAll('#systems-grid .system-card'))
                                      .filter((el) => !el.hidden && !el.classList.contains('is-hidden')).length"""
                                )
                                status_text = page.locator("#catalog-filter-status").inner_text()
                                assert visible_count == expected_count, (
                                    f"Filter '{filter_key}' expected {expected_count} visible cards, got {visible_count}"
                                )
                                assert str(expected_count) in status_text, (
                                    f"Filter '{filter_key}' status text '{status_text}' missing count {expected_count}"
                                )
                                summary["filtersVerified"][filter_key] = visible_count

                            # Reset filter to All
                            page.locator('.filter-btn[data-filter="all"]').click()

                            # Active XSS probe in Scope Estimator #project-note
                            xss_payload = '<img src=x onerror="window.__xss=1"><script>window.__xss=2</script> DACH Audit'
                            page.fill("#project-note", xss_payload)
                            page.select_option("#track-select", "eu-cra")
                            page.click("#copy-brief-btn")

                            xss_check = page.evaluate(
                                """() => {
                                  const est = window.VeriStackEstimator.calculateEstimate({
                                    track: 'eu-cra',
                                    tier: 'wedge',
                                    units: 6,
                                    addons: [],
                                  });
                                  const brief = window.VeriStackEstimator.formatScopeBrief(
                                    est,
                                    document.getElementById('project-note').value
                                  );
                                  return {
                                    xssType: typeof window.__xss,
                                    briefHasAngles: /[<>]/.test(brief),
                                  };
                                }"""
                            )
                            assert xss_check["xssType"] == "undefined", "XSS executed on VeriStack Studio page!"
                            assert not xss_check["briefHasAngles"], "Scope brief failed to strip HTML angle brackets!"
                            assert len(dialogs) == 0, f"Dialogs triggered during XSS probe: {dialogs}"
                            assert len(console_errors) == 0, f"Console errors after interactions: {console_errors}"
                            assert len(page_errors) == 0, f"Page errors after interactions: {page_errors}"
                            summary["xssProbePassed"] = True

                        summary["pagesChecked"].append(
                            {
                                "page": page_name,
                                "viewport": vp_name,
                                "overflowPx": metrics["overflowPx"],
                                "consoleErrors": len(console_errors),
                                "pageErrors": len(page_errors),
                                "failedRequests": len(failed_requests),
                                "externalRequests": len(external_requests),
                            }
                        )
                        context.close()
            finally:
                browser.close()
    finally:
        httpd.shutdown()
        httpd.server_close()

    return summary


if __name__ == "__main__":
    result = run_audit()
    print(json.dumps({"status": "PASS", **result}, indent=2))
