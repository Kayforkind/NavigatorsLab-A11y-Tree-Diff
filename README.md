# ♿ A11y Tree Diff

> Catch stripped accessible names, role demotions & keyboard lockouts before deploy

![License](https://img.shields.io/badge/license-MIT-blue) ![Privacy](https://img.shields.io/badge/privacy-no%20uploads-black) ![Offline](https://img.shields.io/badge/offline-first-8b5cf6) ![Audited](https://img.shields.io/badge/audited-97%2F100-10b981) ![PRs](https://img.shields.io/badge/PRs-welcome-green) ![CI](https://img.shields.io/github/actions/workflow/status/Kayforkind/NavigatorsLab-A11y-Tree-Diff/ci.yml?label=CI)

<h4 align="center">
  &#9654; <a href="https://navigatorslab.com/A11y-Tree-Diff"><strong>Open on navigatorslab.com/A11y-Tree-Diff</strong></a> &mdash; free, MIT open source, zero sign-up, nothing uploaded<br>
  <a href="https://navigatorslab.com/#cataloga11ytreediff.html">Direct Tool URL</a> &middot; <a href="https://kayforkind.github.io/NavigatorsLab-A11y-Tree-Diff/demo.html">Run on GitHub Pages</a> &middot; <a href="./demo.mp4">🎬 Watch Walkthrough Video (demo.mp4)</a>
</h4>

![A11y Tree Diff Hero Preview](poster.jpg)

**Problem solved:** Icon-only refactors and div-button rewrites look identical in pixel screenshots while completely blinding screen readers and keyboard users.

**Why existing tools miss it:** Pixel visual-regression tools cannot see ARIA roles, accessible names, or tab stops.

---

## 🎬 Live Walkthrough Video

- **1280×720 Walkthrough Video:** [`demo.mp4`](./demo.mp4) (also hosted at [`https://navigatorslab.com/#catalogvideos/a11ytreediff.mp4`](https://navigatorslab.com/#catalogvideos/a11ytreediff.mp4))
- **Visual Identity:** WCAG-AAA Editorial Accessibility Blueprint (Warm Archival Paper & Cobalt)

![A11y Tree Diff Live Diagnostic Interface](shot.png)

---

## 📖 Complete Step-by-Step User Guide

### Step 1: Paste Baseline & Candidate ARIA Trees
- **UI Control:** Dual-Pane Editor (#field-before & #field-after)
- **How to do it:** Paste pipe-delimited accessibility snapshots (`nodeId|role|name|states|tabIndex`) into the **Baseline** and **Candidate** panes, or load a preset from `#preset-bar`.
- **Expected result:** Live node counts update in both panes locally with zero external requests.

### Step 2: Run Semantic Diff & Inspect Screen-Reader Speech
- **UI Control:** Run Button (#run / Ctrl+Enter) & Speech Diff Cards
- **How to do it:** Click **Run A11y Tree Diff**. Each card contrasts what VoiceOver/NVDA announced before (`"Complete $49 Payment, button"`) versus after (`SILENT — generic, unlabeled`) alongside keyboard `TAB 0` vs `TAB -1` lockouts.
- **Expected result:** Invisible accessibility regressions missed by pixel screenshot diffs stand out immediately.

### Step 3: Toggle Visual Cards vs Compact Matrix & Filter
- **UI Control:** View Toggle & All / Regressions Filter Pills
- **How to do it:** Switch between **Visual Tree Cards** and **Compact Matrix Table**, filter to **Regressions Only**, or click **Highlight findings** on any control card.
- **Expected result:** Focused WCAG 4.1.2 / 2.1.1 remediation list for your pull request.

### Step 4: Export WCAG Diff Receipt
- **UI Control:** Export JSON (#result [data-export-json])
- **How to do it:** Click **Export JSON** to save `t134-receipt.json` with full before/after node diffs, metrics, and case gate decision.
- **Expected result:** Auditable local accessibility sign-off artifact saved to disk.


---

## 🎛️ UI Controls, Shortcuts & Standard Parameters

| Control / Shortcut | Selector / Hook | What It Does |
| --- | --- | --- |
| **Scenario Presets** | `#preset-bar [data-preset]` | One-click seeded fault scenario vs clean `Ready` baseline scenario. |
| **Local File Import** | `.file-drop input[type="file"]` | Loads local JSON/XML/text evidence directly in browser memory via `FileReader`. |
| **Input Editor** | `#fields` | Paste or edit trace/schema/register payloads with live validation. |
| **Load Sample** | `#load-sample` | Restores the canonical seeded verification sample (`sample.json`). |
| **Run Analysis** | `#run` or `Ctrl+Enter` | Executes the deterministic `Tool.run(input)` engine locally. |
| **Interactive Domain Panel** | `#result [data-domain-panel="T134"]` | Bespoke visual breakdown (waterfall / tree diff / swimlanes / blast-radius / wire bridge / radar). |
| **Severity Filters** | `#result .sev-filter-bar` | Filter findings by `ALL`, `CRITICAL`, `HIGH`, `MEDIUM`, or `LOW`. |
| **Export Signed JSON Receipt** | `#result [data-export-json]` | Downloads `t134-receipt.json` with schema `500-standalone-v3-receipt`. |
| **Clear** | `#clear` | Clears all input fields and resets validation state. |

---

## 🧪 Concrete Example: Input → Engine → Verified Output

| Stage | Summary | Details |
| --- | --- | --- |
| **1. Raw Input** | **baseline-a11y.txt vs candidate-a11y.txt (3 controls)** | Icon refactor changes `#pay-cta` from `button "Complete $49 Payment" [tab=0]` to `generic "" [tab=-1]`, strips `#close-modal` label, and drops `aria-expanded` on `#faq-toggle`. |
| **2. On-Device Engine** | **Deterministic Zero-Dependency Core (`logic.js`)** | Deterministic WAI-ARIA node matcher diffs roles, accessible names, disclosure states, and keyboard tabIndex across builds against WCAG 4.1.2 & 2.1.1. |
| **3. Verified Output** | **Screen-Reader Announcement Diff Cards + WCAG Matrix + JSON Receipt** | Case Gate: Blocked · 2 Stripped Labels · 1 Role Demotion (`button -> generic`) · 1 Keyboard Focus Lockout (`tab=-1`). |

```text
GATE: BLOCKED | #pay-cta: "Complete $49 Payment, button" [tab=0] -> SILENT generic [tab=-1] (WCAG 4.1.2 / 2.1.1)
```

<details>
<summary>View canonical sample payload (<code>sample.json</code>)</summary>

```json
{
  "before": "pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=false|0\nclose-modal|button|Close dialog|enabled|0",
  "after": "pay-cta|generic||enabled|-1\nfaq-toggle|button|Billing FAQ||0\nclose-modal|button||enabled|0"
}
```

</details>

---

## 💡 Pro Tips & CI Workflows

- 💡 Designed itself at WCAG-AAA contrast (>15:1 ink on archival paper) with full keyboard skip links and focus-visible rings.
- 💡 Pair with Playwright `page.accessibility.snapshot()` exports in CI to block div-button refactors before merge.
- 💡 Import `logic.js` directly in Node (`const Tool = require("./logic.js")`) for zero-dependency PR gating.

---

## 🚀 Local Self-Hosting & Zero-Dependency Node API

No build step, no `npm install`, and zero runtime dependencies required:

```bash
git clone https://github.com/Kayforkind/NavigatorsLab-A11y-Tree-Diff.git
cd NavigatorsLab-A11y-Tree-Diff

# Run the deterministic unit test suite
npm test

# Launch local standalone server (http://127.0.0.1:5000)
npm start
```

Use the exact same deterministic engine programmatically in Node CI scripts:

```js
const { SPEC, run } = require('./logic.js');
const sample = require('./sample.json');

const report = run(sample.input);
console.log(report.case.gate, report.metrics);
// Exit non-zero in CI if Blocked:
if (report.case.gate === 'Blocked') process.exit(1);
```

---

## 🔒 Private by Design & Security Guarantees

- **100% On-Device:** All processing happens in your browser tab or local Node process. Nothing is uploaded, logged, or sent over the network.
- **Strict Content Security Policy (CSP):** Zero inline scripts, zero external CDNs, zero trackers, zero cookies.
- **Cleanroom E2E Verified:** Tested in headless Chromium for zero console errors, zero external network requests, desktop & mobile responsive layouts, and safe HTTP headers.
- **MIT Open Source:** Inspect every line in [`logic.js`](./logic.js) and [`assets/app.js`](./assets/app.js). See [`LICENSE`](./LICENSE), [`NOTICE`](./NOTICE), [`CONTRIBUTING.md`](./CONTRIBUTING.md), and [`SECURITY.md`](./SECURITY.md).

---

## 🗂️ NavigatorsLab Open-Source Dev & QA Wave 1 Suite

| Tool | What It Solves | Live App | GitHub |
| --- | --- | --- | --- |
| 🛰️ **Playwright Trace Forensics** | Pinpoint pre-hydration dead clicks, brittle selectors & 5xx trace waterfalls locally | [Open](https://navigatorslab.com/Playwright-Trace-Forensics) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Playwright-Trace-Forensics) |
| ♿ **A11y Tree Diff** | Catch stripped accessible names, role demotions & keyboard lockouts before deploy | [Open](https://navigatorslab.com/A11y-Tree-Diff) | [Repo](https://github.com/Kayforkind/NavigatorsLab-A11y-Tree-Diff) |
| 🔐 **Webhook Idempotency** | Block double-billing retries, 300s timestamp skew breaches & stale event overwrites | [Open](https://navigatorslab.com/Webhook-Idempotency) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Webhook-Idempotency) |
| 🏗️ **Migration Rig** | Catch ACCESS EXCLUSIVE write locks, checksum drift & broken DB rollbacks offline | [Open](https://navigatorslab.com/Migration-Rig) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Migration-Rig) |
| 📐 **Contract Harness** | Brokerless consumer-vs-provider JSON contract verifier for breaking renames & enums | [Open](https://navigatorslab.com/Contract-Harness) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Contract-Harness) |
| 📡 **Flake Radar** | Expose retry-masked CI flakes, compute transition entropy & enforce quarantine SLAs | [Open](https://navigatorslab.com/Flake-Radar) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Flake-Radar) |
| 📖 **A11y Tree Diff Guide** | Full 4-step workflow guide, specs & conceptual architecture | [Guide](https://navigatorslab.com/apps/a11y-tree-diff/) | [Repo](https://github.com/Kayforkind/NavigatorsLab-A11y-Tree-Diff) |
| 🧭 **All 29 NavigatorsLab Tools** | Explore all Dev & QA sandboxes, privacy utilities & studios | [Catalog](https://navigatorslab.com/#catalog) | [Repo](https://github.com/Kayforkind/NavigatorsLab-Tools) |

## What's New in v3.5.0

- Native Playwright `toMatchAriaSnapshot()` `.yaml` and Chromium CDP `Accessibility.getFullAXTree` `.json` diffing with exact source lines, WCAG `fixPatch` hints, OASIS SARIF `2.1.0` export, and PR Markdown.
- Compatible with local zero-dependency CLI (`--sarif`, `--md`) and MCP stdio server.
