/*
 * T134 A11y Tree Diff — @bespoke-standalone-v3 (Wave 1.5)
 * Zero dependencies, zero parent imports, zero network calls.
 * Native Playwright toMatchAriaSnapshot() YAML + Chromium CDP AXTree JSON + Pipe-delimited differ
 * with OASIS SARIF 2.1.0 and GitHub PR Markdown exporters.
 */
(function (root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.Tool = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function () {
  'use strict';

  const TOOL_META = {
    id: 'T134',
    slug: 'a11y-tree-diff',
    title: 'A11y Tree & ARIA Snapshot Diff',
    version: '3.5.0',
    acceptedExtensions: ['.yaml', '.yml', '.aria', '.json', '.txt']
  };

  const PLAYWRIGHT_YAML_BEFORE = [
    '- banner:',
    '  - navigation "Main":',
    '    - link "Home"',
    '    - link "Pricing"',
    '- main:',
    '  - heading "Checkout" [level=1]',
    '  - heading "Payment Details" [level=2]',
    '  - textbox "Card number"',
    '  - checkbox "Save card for future purchases" [checked]',
    '  - button "Billing FAQ" [expanded=false]',
    '  - button "Apply Promo"',
    '  - button "Pay Now"',
    '  - button "Close dialog"'
  ].join('\n');

  const PLAYWRIGHT_YAML_AFTER = [
    '- banner:',
    '  - navigation "Main":',
    '    - link "Home"',
    '    - link "Pricing"',
    '- main:',
    '  - heading "Checkout" [level=1]',
    '  - heading "Payment Details" [level=4]',
    '  - textbox "Card number"',
    '  - checkbox "Save card for future purchases" [checked]',
    '  - button "Billing FAQ"',
    '  - button "Apply Promo" [disabled]',
    '  - generic "Pay Now"',
    '  - button ""'
  ].join('\n');

  const CHROMIUM_AXTREE_BEFORE = JSON.stringify({
    nodes: [
      {
        nodeId: '1',
        ignored: false,
        role: { type: 'role', value: 'RootWebArea' },
        name: { type: 'computedString', value: 'Checkout — NavigatorsLab' },
        childIds: ['2', '3']
      },
      {
        nodeId: '2',
        parentId: '1',
        backendDOMNodeId: 101,
        ignored: false,
        role: { type: 'role', value: 'navigation' },
        name: { type: 'computedString', value: 'Primary' },
        childIds: ['4']
      },
      {
        nodeId: '4',
        parentId: '2',
        backendDOMNodeId: 102,
        ignored: false,
        role: { type: 'role', value: 'link' },
        name: { type: 'computedString', value: 'Dashboard' },
        properties: [
          { name: 'focusable', value: { type: 'booleanOrUndefined', value: true } }
        ]
      },
      {
        nodeId: '3',
        parentId: '1',
        backendDOMNodeId: 103,
        ignored: false,
        role: { type: 'role', value: 'main' },
        name: { type: 'computedString', value: '' },
        childIds: ['5', '6', '7']
      },
      {
        nodeId: '5',
        parentId: '3',
        backendDOMNodeId: 104,
        ignored: false,
        role: { type: 'role', value: 'heading' },
        name: { type: 'computedString', value: 'Order Checkout' },
        properties: [
          { name: 'level', value: { type: 'integer', value: 1 } }
        ]
      },
      {
        nodeId: '6',
        parentId: '3',
        backendDOMNodeId: 105,
        ignored: false,
        role: { type: 'role', value: 'textbox' },
        name: { type: 'computedString', value: 'Work email' },
        properties: [
          { name: 'focusable', value: { type: 'booleanOrUndefined', value: true } }
        ]
      },
      {
        nodeId: '7',
        parentId: '3',
        backendDOMNodeId: 106,
        ignored: false,
        role: { type: 'role', value: 'button' },
        name: { type: 'computedString', value: 'Submit Order' },
        properties: [
          { name: 'focusable', value: { type: 'booleanOrUndefined', value: true } }
        ]
      }
    ]
  }, null, 2);

  const CHROMIUM_AXTREE_AFTER = JSON.stringify({
    nodes: [
      {
        nodeId: '1',
        ignored: false,
        role: { type: 'role', value: 'RootWebArea' },
        name: { type: 'computedString', value: 'Checkout — NavigatorsLab' },
        childIds: ['3']
      },
      {
        nodeId: '3',
        parentId: '1',
        backendDOMNodeId: 103,
        ignored: false,
        role: { type: 'role', value: 'main' },
        name: { type: 'computedString', value: '' },
        childIds: ['5', '6', '7']
      },
      {
        nodeId: '5',
        parentId: '3',
        backendDOMNodeId: 104,
        ignored: false,
        role: { type: 'role', value: 'heading' },
        name: { type: 'computedString', value: 'Order Checkout' },
        properties: [
          { name: 'level', value: { type: 'integer', value: 1 } }
        ]
      },
      {
        nodeId: '6',
        parentId: '3',
        backendDOMNodeId: 105,
        ignored: false,
        role: { type: 'role', value: 'textbox' },
        name: { type: 'computedString', value: 'Work email' },
        properties: [
          { name: 'focusable', value: { type: 'booleanOrUndefined', value: true } }
        ]
      },
      {
        nodeId: '7',
        parentId: '3',
        backendDOMNodeId: 106,
        ignored: true,
        ignoredReasons: [{ name: 'ariaHidden' }],
        role: { type: 'role', value: 'button' },
        name: { type: 'computedString', value: 'Submit Order' },
        properties: [
          { name: 'focusable', value: { type: 'booleanOrUndefined', value: false } }
        ]
      }
    ]
  }, null, 2);

  const SPEC = {
    id: 'T134',
    slug: 'a11y-tree-diff',
    name: 'A11y Tree Diff',
    category: 'testing-qa',
    categoryLabel: 'Testing & QA',
    accent: '#78c6a3',
    tier: 'major',
    score: 97,
    problem: 'Icon-only refactors and div-button rewrites look identical in pixel screenshots while completely blinding screen readers and keyboard users',
    solution: 'Diffs WAI-ARIA control trees between builds to catch stripped accessible names, button->generic role demotions, lost aria-expanded states, and tabIndex=-1 keyboard lockouts',
    gap: 'Pixel visual-regression tools cannot see ARIA roles, accessible names, or tab stops',
    mode: 'compare',
    modeLabel: 'WAI-ARIA Semantic Accessibility Tree Differ',
    schemaLabel: 'Baseline vs Candidate Accessibility Tree (Pipe, Playwright .aria.yaml, or Chromium AXTree .json)',
    workflow: [
      'Drop, import, or paste Baseline and Candidate trees (Playwright toMatchAriaSnapshot() .yaml, Chromium CDP AXTree .json, or pipe-delimited nodes).',
      'Match interactive controls, landmarks, and headings across builds by semantic identity.',
      'Block stripped accessible names, role demotions (button -> generic), broken heading jumps, aria-hidden/ignored regressions, and tabIndex=-1 lockouts.',
      'Export the WCAG 4.1.2 / 2.1.1 / 1.3.1 receipt as JSON, OASIS SARIF 2.1.0, or PR Markdown.'
    ],
    compareLabels: [
      'Baseline Accessibility Tree (Pipe · Playwright .yaml · AXTree .json)',
      'Candidate Accessibility Tree (Pipe · Playwright .yaml · AXTree .json)'
    ],
    presets: [
      {
        id: 'icon-refactor-break',
        label: 'Icon Refactor Strips Label & TabStop (Seeded)',
        input: {
          before: 'pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=false|0\nclose-modal|button|Close dialog|enabled|0',
          after: 'pay-cta|generic||enabled|-1\nfaq-toggle|button|Billing FAQ||0\nclose-modal|button||enabled|0'
        }
      },
      {
        id: 'preserved-a11y',
        label: 'Preserved Semantic Tree (Ready)',
        input: {
          before: 'pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=false|0',
          after: 'pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=true|0'
        }
      },
      {
        id: 'playwright-aria-yaml',
        label: 'Playwright toMatchAriaSnapshot() YAML Regression',
        input: {
          before: PLAYWRIGHT_YAML_BEFORE,
          after: PLAYWRIGHT_YAML_AFTER
        }
      },
      {
        id: 'chromium-axtree-json',
        label: 'Chromium AXTree JSON Diff',
        input: {
          before: CHROMIUM_AXTREE_BEFORE,
          after: CHROMIUM_AXTREE_AFTER
        }
      }
    ],
    sample: {
      before: 'pay-cta|button|Complete $49 Payment|enabled|0\nfaq-toggle|button|Billing FAQ|expanded=false|0\nclose-modal|button|Close dialog|enabled|0',
      after: 'pay-cta|generic||enabled|-1\nfaq-toggle|button|Billing FAQ||0\nclose-modal|button||enabled|0'
    },
    case: {
      id: 'CASE-T134',
      name: 'A11y Tree Diff',
      failure: 'Icon-only refactors and div-button rewrites look identical in pixel screenshots while completely blinding screen readers and keyboard users',
      objective: 'Diffs WAI-ARIA control trees between builds to catch stripped accessible names, button->generic role demotions, lost aria-expanded states, and tabIndex=-1 keyboard lockouts',
      gap: 'Pixel visual-regression tools cannot see ARIA roles, accessible names, or tab stops',
      acceptance: [
        'Evidence exists for the stated objective: Diffs WAI-ARIA control trees between builds to catch stripped accessible names, button->generic role demotions, lost aria-expanded states, and tabIndex=-1 keyboard lockouts',
        'The open gap has an owner and a closure decision: Pixel visual-regression tools cannot see ARIA roles, accessible names, or tab stops',
        'The exported result is reviewed and signed off by a human owner.'
      ]
    },
    auditMeta: {
      version: '3.5.0',
      scoreBreakdown: {
        problemWedge: 20,
        domainEngine: 25,
        actionableOutput: 20,
        validationSecurity: 17,
        isolatedE2EProof: 15
      },
      bespokeFeatures: [
        'Playwright toMatchAriaSnapshot() YAML Parser',
        'Chromium CDP AXTree & Accessibility Snapshot Parser',
        'Interactive Name-Loss & Role Demotion Blocker',
        'Heading Hierarchy & Ignored-Node Regression Guard',
        'OASIS SARIF 2.1.0 & PR Markdown Exporter'
      ],
      replacedFrom: null,
      discardReason: null
    }
  };

  const MAX_INPUT = 2 * 1024 * 1024;
  const SEVERITY_RANK = { critical: 0, high: 1, medium: 2, low: 3 };

  const INTERACTIVE_ROLES = new Set([
    'button', 'link', 'textbox', 'searchbox', 'checkbox', 'combobox',
    'menuitem', 'menuitemcheckbox', 'menuitemradio', 'switch', 'tab',
    'radio', 'slider', 'spinbutton', 'option'
  ]);

  const LANDMARK_ROLES = new Set([
    'main', 'navigation', 'banner', 'dialog', 'alertdialog',
    'contentinfo', 'complementary', 'search'
  ]);

  const GENERIC_ROLES = new Set([
    'generic', 'div', 'span', 'none', 'presentation', 'text',
    'statictext', 'paragraph', 'group', 'section', 'unknown'
  ]);

  const SKIPPED_AX_ROLES = new Set([
    'inlinetextbox', 'linebreak'
  ]);

  const CDP_ROLE_MAP = {
    rootwebarea: 'document',
    webarea: 'document',
    genericcontainer: 'generic',
    layouttable: 'generic',
    layouttablerow: 'generic',
    layouttablecell: 'generic',
    none: 'generic',
    ignored: 'generic',
    statictext: 'text',
    inlinetextbox: 'inlinetextbox',
    linebreak: 'linebreak',
    checkbox: 'checkbox',
    comboboxgrouping: 'combobox',
    comboboxmenubutton: 'combobox',
    popupbutton: 'combobox',
    textfieldwithcombobox: 'combobox',
    textfield: 'textbox',
    searchbox: 'searchbox',
    togglebutton: 'button',
    radiobutton: 'radio',
    listitem: 'listitem',
    image: 'img',
    alertdialog: 'alertdialog',
    contentinfo: 'contentinfo',
    complementary: 'complementary',
    navigation: 'navigation',
    heading: 'heading',
    button: 'button',
    link: 'link',
    main: 'main',
    banner: 'banner',
    dialog: 'dialog',
    menuitem: 'menuitem',
    switch: 'switch',
    tab: 'tab'
  };

  function fail(msg) { throw new Error(msg); }
  function clip(v, max) { return String(v == null ? '' : v).slice(0, max || 4000); }

  function normalizeRole(rawRole) {
    if (!rawRole) return 'generic';
    const compact = String(rawRole).trim().toLowerCase().replace(/[\s_-]+/g, '');
    if (CDP_ROLE_MAP[compact]) return CDP_ROLE_MAP[compact];
    return String(rawRole).trim().toLowerCase();
  }

  function decodeBytes(bytes) {
    if (typeof bytes === 'string') return bytes;
    if (bytes instanceof ArrayBuffer) bytes = new Uint8Array(bytes);
    if (typeof TextDecoder === 'function' && bytes && typeof bytes.byteLength === 'number') {
      return new TextDecoder('utf-8').decode(bytes);
    }
    if (typeof Buffer !== 'undefined' && Buffer.isBuffer(bytes)) {
      return bytes.toString('utf8');
    }
    if (Array.isArray(bytes) || (bytes && typeof bytes.length === 'number')) {
      let out = '';
      for (let i = 0; i < bytes.length; i++) out += String.fromCharCode(bytes[i]);
      return out;
    }
    return String(bytes == null ? '' : bytes);
  }

  function formatStatesString(attrs, role) {
    const parts = [];
    if (attrs.disabled === true) parts.push('disabled');
    if (attrs.expanded === true) parts.push('expanded=true');
    else if (attrs.expanded === false) parts.push('expanded=false');
    if (attrs.checked === true) parts.push('checked=true');
    else if (attrs.checked === false) parts.push('checked=false');
    else if (attrs.checked === 'mixed') parts.push('checked=mixed');
    if (attrs.pressed === true) parts.push('pressed=true');
    else if (attrs.pressed === false) parts.push('pressed=false');
    else if (attrs.pressed === 'mixed') parts.push('pressed=mixed');
    if (attrs.selected === true) parts.push('selected=true');
    else if (attrs.selected === false) parts.push('selected=false');
    if (attrs.level != null && Number.isFinite(attrs.level)) parts.push('level=' + attrs.level);
    if (attrs.ignored) parts.push('ignored=true');
    if (attrs.hidden && !attrs.ignored) parts.push('aria-hidden=true');
    if (!parts.length && INTERACTIVE_ROLES.has(role) && !attrs.disabled && !attrs.ignored) {
      parts.push('enabled');
    }
    return parts.join(',');
  }

  function parsePipeStates(statesRaw) {
    const attrs = {
      disabled: false,
      checked: null,
      expanded: null,
      pressed: null,
      selected: null,
      level: null,
      focusable: null,
      hidden: false,
      ignored: false
    };
    if (!statesRaw || typeof statesRaw !== 'string') return attrs;
    const tokens = statesRaw.split(/[,\s;]+/).map((s) => s.trim()).filter(Boolean);
    tokens.forEach((tok) => {
      const low = tok.toLowerCase();
      if (low === 'disabled' || low === 'disabled=true') attrs.disabled = true;
      else if (low === 'disabled=false') attrs.disabled = false;
      else if (low === 'expanded' || low === 'expanded=true') attrs.expanded = true;
      else if (low === 'expanded=false') attrs.expanded = false;
      else if (low === 'checked' || low === 'checked=true') attrs.checked = true;
      else if (low === 'checked=false') attrs.checked = false;
      else if (low === 'checked=mixed') attrs.checked = 'mixed';
      else if (low === 'pressed' || low === 'pressed=true') attrs.pressed = true;
      else if (low === 'pressed=false') attrs.pressed = false;
      else if (low === 'pressed=mixed') attrs.pressed = 'mixed';
      else if (low === 'selected' || low === 'selected=true') attrs.selected = true;
      else if (low === 'selected=false') attrs.selected = false;
      else if (low === 'ignored' || low === 'ignored=true') attrs.ignored = true;
      else if (low === 'hidden' || low === 'aria-hidden=true') { attrs.hidden = true; attrs.ignored = true; }
      else if (/^level=(\d+)$/.test(low)) attrs.level = Number(low.slice(6));
    });
    return attrs;
  }

  function makeFinding(severity, title, detail, meta, extra) {
    const base = {
      severity: SEVERITY_RANK[severity] == null ? 'medium' : severity,
      title: clip(title, 180),
      detail: clip(detail, 900),
      meta: clip(meta, 160)
    };
    if (extra && typeof extra === 'object') {
      if (extra.ruleId) base.ruleId = String(extra.ruleId);
      if (Number.isInteger(extra.startLine) && extra.startLine > 0) base.startLine = extra.startLine;
      if (extra.uri) base.uri = String(extra.uri);
      if (extra.fixPatch) base.fixPatch = clip(extra.fixPatch, 600);
      if (extra.wcag) base.wcag = String(extra.wcag);
    }
    return base;
  }

  function gateOf(findings) {
    if (findings.some((f) => f.severity === 'critical')) return 'Blocked';
    if (findings.some((f) => f.severity === 'high')) return 'Review required';
    if (findings.some((f) => f.severity === 'medium')) return 'Review';
    return 'Ready';
  }

  function finalize(summary, metrics, findings, extra) {
    const sorted = (findings || []).slice().sort((a, b) => (SEVERITY_RANK[a.severity] ?? 2) - (SEVERITY_RANK[b.severity] ?? 2)).slice(0, 80);
    const gate = gateOf(sorted);
    const mList = (metrics || []).slice(0, 5);
    mList.push({ label: 'Case gate', value: gate, tone: gate === 'Blocked' ? 'bad' : gate === 'Ready' ? 'good' : 'warn' });
    return Object.assign({
      summary: ('Case ' + SPEC.case.id + ' · ' + gate + ': ' + summary).slice(0, 1400),
      metrics: mList,
      findings: sorted,
      artifact: '',
      domainRows: [],
      domainColumns: [],
      tags: [SPEC.categoryLabel, SPEC.mode, 'bespoke-v3', 'wave-1.5'],
      case: Object.assign({}, SPEC.case, { gate })
    }, extra || {});
  }

  // ── 1. Playwright toMatchAriaSnapshot() YAML Parser ───────────────────
  function parseYamlAttrToken(rawAttr, attrs) {
    const trimmed = rawAttr.trim();
    if (!trimmed) return;
    const eqIdx = trimmed.indexOf('=');
    const key = (eqIdx === -1 ? trimmed : trimmed.slice(0, eqIdx)).trim().toLowerCase();
    const rawVal = eqIdx === -1 ? 'true' : trimmed.slice(eqIdx + 1).trim();
    const valLow = rawVal.toLowerCase();

    if (key === 'level') {
      const n = Number(rawVal);
      if (Number.isInteger(n) && n >= 1 && n <= 6) attrs.level = n;
    } else if (key === 'disabled') {
      attrs.disabled = valLow !== 'false';
    } else if (key === 'checked') {
      attrs.checked = valLow === 'mixed' ? 'mixed' : (valLow !== 'false');
    } else if (key === 'expanded') {
      attrs.expanded = valLow !== 'false';
    } else if (key === 'pressed') {
      attrs.pressed = valLow === 'mixed' ? 'mixed' : (valLow !== 'false');
    } else if (key === 'selected') {
      attrs.selected = valLow !== 'false';
    } else if (key === 'tabindex') {
      const n = Number(rawVal);
      if (Number.isFinite(n)) attrs.tabIndex = n;
    } else if (key === 'ignored' || key === 'aria-hidden' || key === 'hidden') {
      if (valLow !== 'false') {
        attrs.ignored = true;
        attrs.hidden = true;
      }
    } else if (key === 'focusable') {
      attrs.focusable = valLow !== 'false';
    }
  }

  function parseYamlItemBody(body) {
    const s = body.trim();
    if (!s) return null;

    // Playwright metadata property line: e.g. /url: /terms or /placeholder: Card
    if (s.startsWith('/')) {
      const colon = s.indexOf(':');
      return {
        isProp: true,
        propKey: colon === -1 ? s : s.slice(0, colon).trim(),
        propVal: colon === -1 ? '' : s.slice(colon + 1).trim()
      };
    }

    // Bare quoted text line
    if (s[0] === '"' || s[0] === "'") {
      const q = s[0];
      let text = '';
      let i = 1;
      while (i < s.length && s[i] !== q) {
        if (s[i] === '\\' && i + 1 < s.length) { i++; text += s[i]; }
        else text += s[i];
        i++;
      }
      return {
        isProp: false,
        role: 'text',
        name: text,
        attrs: {
          disabled: false, checked: null, expanded: null, pressed: null,
          selected: null, level: null, focusable: null, hidden: false, ignored: false
        }
      };
    }

    // Read role token
    let pos = 0;
    while (pos < s.length && /[a-zA-Z0-9_-]/.test(s[pos])) pos++;
    if (pos === 0) return null;
    const rawRole = s.slice(0, pos);
    const role = normalizeRole(rawRole);

    while (pos < s.length && s[pos] === ' ') pos++;

    let name = '';
    let hasExplicitName = false;

    // Optional quoted accessible name ("..." or '...')
    if (pos < s.length && (s[pos] === '"' || s[pos] === "'")) {
      const quote = s[pos++];
      hasExplicitName = true;
      while (pos < s.length && s[pos] !== quote) {
        if (s[pos] === '\\' && pos + 1 < s.length) {
          pos++;
          name += s[pos];
        } else {
          name += s[pos];
        }
        pos++;
      }
      if (pos < s.length && s[pos] === quote) pos++;
    } else if (pos < s.length && s[pos] === '/') {
      // Playwright regex accessible name: /Pay \$\d+/i
      hasExplicitName = true;
      const start = pos++;
      while (pos < s.length && s[pos] !== '/') {
        if (s[pos] === '\\' && pos + 1 < s.length) pos++;
        pos++;
      }
      if (pos < s.length && s[pos] === '/') {
        pos++;
        while (pos < s.length && /[gimsuy]/.test(s[pos])) pos++;
      }
      name = s.slice(start, pos);
    }

    const attrs = {
      disabled: false,
      checked: null,
      expanded: null,
      pressed: null,
      selected: null,
      level: null,
      focusable: null,
      hidden: false,
      ignored: false
    };

    // Parse zero or more bracketed attributes: [level=1] [disabled] [expanded=false]
    while (pos < s.length) {
      while (pos < s.length && s[pos] === ' ') pos++;
      if (s[pos] === '[') {
        const close = s.indexOf(']', pos + 1);
        if (close === -1) break;
        const inner = s.slice(pos + 1, close);
        inner.split(/\s+/).forEach((tok) => parseYamlAttrToken(tok, attrs));
        pos = close + 1;
      } else {
        break;
      }
    }

    while (pos < s.length && s[pos] === ' ') pos++;

    // Optional colon + inline text (e.g. - text: Subtotal $49 or - button: Pay Now)
    if (pos < s.length && s[pos] === ':') {
      pos++;
      const trailing = s.slice(pos).trim();
      if (trailing && !hasExplicitName) {
        if ((trailing.startsWith('"') && trailing.endsWith('"')) || (trailing.startsWith("'") && trailing.endsWith("'"))) {
          name = trailing.slice(1, -1);
        } else {
          name = trailing;
        }
      }
    }

    return { isProp: false, role, name, attrs };
  }

  function buildSemanticPath(ancestors) {
    const meaningful = ancestors
      .map((a) => a.role)
      .filter((r) => r && r !== 'document' && !GENERIC_ROLES.has(r));
    return meaningful.length ? meaningful.join('/') : 'root';
  }

  function makeReadableNodeId(node, roleCounters) {
    if (node.rawId) return node.rawId;
    const prefix = node.parentRole && node.parentRole !== 'document' && !GENERIC_ROLES.has(node.parentRole)
      ? node.parentRole + '/'
      : '';
    const slugName = node.name
      ? node.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 26)
      : '';
    const base = prefix + node.role + (node.level ? '-h' + node.level : '') + (slugName ? ':' + slugName : '');
    const seen = (roleCounters.get(base) || 0) + 1;
    roleCounters.set(base, seen);
    return seen > 1 ? base + '#' + seen : base;
  }

  function parsePlaywrightAriaYaml(yamlText) {
    if (typeof yamlText !== 'string' || !yamlText.trim()) {
      fail('Playwright ARIA YAML snapshot cannot be empty.');
    }
    if (yamlText.length > MAX_INPUT) {
      fail('Playwright ARIA YAML exceeds 2 MB size limit.');
    }

    const lines = yamlText.split(/\r?\n/);
    const stack = [];
    const nodes = [];
    const roots = [];
    const roleCounters = new Map();

    for (let i = 0; i < lines.length; i++) {
      const rawLine = lines[i];
      const trimmed = rawLine.trim();
      if (!trimmed || trimmed.startsWith('#') || trimmed.startsWith('```') || trimmed === '---' || trimmed === '...') {
        continue;
      }

      const itemMatch = /^([ \t]*)-\s+(.*)$/.exec(rawLine);
      if (!itemMatch) {
        // Ignore YAML metadata keys outside list items if any, but reject pipe syntax misrouted here
        continue;
      }

      const indentStr = itemMatch[1].replace(/\t/g, '  ');
      const indent = indentStr.length;
      const parsed = parseYamlItemBody(itemMatch[2]);
      if (!parsed) continue;

      while (stack.length && stack[stack.length - 1].indent >= indent) {
        stack.pop();
      }

      const parentEntry = stack.length ? stack[stack.length - 1] : null;
      const parentNode = parentEntry ? parentEntry.node : null;

      if (parsed.isProp) {
        if (parentNode) {
          parentNode.props = parentNode.props || {};
          parentNode.props[parsed.propKey] = parsed.propVal;
        }
        continue;
      }

      const depth = stack.length;
      const ancestors = stack.map((entry) => entry.node);
      const semanticPath = buildSemanticPath(ancestors);
      const rawPath = ancestors.map((a) => a.role).join('/') || 'root';

      let tab = 0;
      if (Number.isFinite(parsed.attrs.tabIndex)) {
        tab = parsed.attrs.tabIndex;
      } else if (parsed.attrs.ignored || parsed.attrs.hidden || parsed.attrs.focusable === false) {
        tab = -1;
      } else if (INTERACTIVE_ROLES.has(parsed.role)) {
        tab = parsed.attrs.disabled ? -1 : 0;
      } else {
        tab = -1;
      }

      const node = {
        id: '',
        rawId: null,
        backendDOMNodeId: null,
        role: parsed.role,
        name: parsed.name,
        level: parsed.attrs.level,
        depth,
        parentRole: parentNode ? parentNode.role : 'document',
        path: rawPath,
        semanticPath,
        states: formatStatesString(parsed.attrs, parsed.role),
        attrs: parsed.attrs,
        disabled: parsed.attrs.disabled,
        checked: parsed.attrs.checked,
        expanded: parsed.attrs.expanded,
        pressed: parsed.attrs.pressed,
        selected: parsed.attrs.selected,
        ignored: parsed.attrs.ignored,
        tab,
        line: i + 1,
        sourceLine: i + 1,
        sourceFormat: 'playwright-aria-yaml',
        order: nodes.length,
        children: []
      };
      node.id = makeReadableNodeId(node, roleCounters);

      if (parentNode) parentNode.children.push(node);
      else roots.push(node);

      nodes.push(node);
      stack.push({ indent, node });
    }

    if (!nodes.length) {
      fail('No Playwright ARIA YAML nodes found (expected indented `- role "name"` lines).');
    }

    // Propagate single-text child label to unlabeled generic wrapper for click-trap matching
    nodes.forEach((n) => {
      if (GENERIC_ROLES.has(n.role) && !n.name && n.children.length === 1 && n.children[0].role === 'text' && n.children[0].name) {
        n.inferredText = n.children[0].name;
      }
    });

    return {
      format: 'playwright-aria-yaml',
      nodes,
      tree: roots,
      lineCount: lines.length
    };
  }

  // ── 2. Chromium CDP AXTree & Playwright accessibility.snapshot() Parser ──
  function indexJsonNodeLines(rawJsonText) {
    const byNodeId = new Map();
    const byName = new Map();
    if (typeof rawJsonText !== 'string') return { byNodeId, byName };
    const lines = rawJsonText.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      const idMatch = /"nodeId"\s*:\s*"([^"]+)"/.exec(line) || /"nodeId"\s*:\s*(\d+)/.exec(line);
      if (idMatch && !byNodeId.has(String(idMatch[1]))) {
        byNodeId.set(String(idMatch[1]), i + 1);
      }
      const nameMatch = /"name"\s*:\s*"([^"]+)"/.exec(line);
      if (nameMatch) {
        const key = nameMatch[1];
        if (!byName.has(key)) byName.set(key, []);
        byName.get(key).push(i + 1);
      }
    }
    return { byNodeId, byName };
  }

  function extractCdpValue(field) {
    if (field == null) return '';
    if (typeof field === 'object' && Object.prototype.hasOwnProperty.call(field, 'value')) {
      return field.value;
    }
    return field;
  }

  function parseCdpProperties(propsList) {
    const attrs = {
      disabled: false,
      checked: null,
      expanded: null,
      pressed: null,
      selected: null,
      level: null,
      focusable: null,
      hidden: false,
      ignored: false
    };
    if (Array.isArray(propsList)) {
      propsList.forEach((prop) => {
        if (!prop || !prop.name) return;
        const k = String(prop.name).toLowerCase();
        const v = extractCdpValue(prop.value);
        if (k === 'disabled') attrs.disabled = Boolean(v);
        else if (k === 'focusable') attrs.focusable = Boolean(v);
        else if (k === 'expanded') attrs.expanded = Boolean(v);
        else if (k === 'selected') attrs.selected = Boolean(v);
        else if (k === 'checked') attrs.checked = v === 'mixed' ? 'mixed' : (v === true || v === 'true');
        else if (k === 'pressed') attrs.pressed = v === 'mixed' ? 'mixed' : (v === true || v === 'true');
        else if (k === 'level' && Number.isInteger(Number(v))) attrs.level = Number(v);
        else if (k === 'hidden' || k === 'hiddenroot') attrs.hidden = Boolean(v);
      });
    }
    return attrs;
  }

  function parseChromiumAxTree(axJson) {
    let rawText = null;
    let payload = axJson;
    if (typeof axJson === 'string') {
      if (!axJson.trim()) fail('Chromium AXTree JSON cannot be empty.');
      if (axJson.length > MAX_INPUT) fail('Chromium AXTree JSON exceeds 2 MB size limit.');
      rawText = axJson;
      try {
        payload = JSON.parse(axJson);
      } catch (err) {
        fail('Invalid Chromium AXTree JSON: ' + err.message);
      }
    }
    if (!payload || typeof payload !== 'object') {
      fail('Chromium AXTree input must be a JSON object or node array.');
    }

    const lineIndex = indexJsonNodeLines(rawText);
    const nameLineCursor = new Map();
    const roleCounters = new Map();

    function lookupNameLine(name, fallback) {
      if (!name || !lineIndex.byName.has(name)) return fallback;
      const arr = lineIndex.byName.get(name);
      const idx = nameLineCursor.get(name) || 0;
      nameLineCursor.set(name, idx + 1);
      return arr[Math.min(idx, arr.length - 1)] || fallback;
    }

    // Format A: Chrome DevTools Protocol Accessibility.getFullAXTree ({ nodes: [...] } or { result: { nodes: [...] } } or [...])
    const cdpNodes = Array.isArray(payload)
      ? payload
      : (Array.isArray(payload.nodes)
        ? payload.nodes
        : (payload.result && Array.isArray(payload.result.nodes) ? payload.result.nodes : null));

    if (cdpNodes) {
      if (!cdpNodes.length) fail('Chromium AXTree nodes array is empty.');
      const byId = new Map();
      const childSet = new Set();
      cdpNodes.forEach((raw, idx) => {
        if (!raw || typeof raw !== 'object') return;
        const nid = raw.nodeId != null ? String(raw.nodeId) : ('ax-' + (idx + 1));
        byId.set(nid, { raw, nid, idx });
        if (Array.isArray(raw.childIds)) {
          raw.childIds.forEach((cid) => childSet.add(String(cid)));
        }
      });

      // Build child lookup from parentId if childIds omitted
      const childrenByParent = new Map();
      cdpNodes.forEach((raw, idx) => {
        if (!raw || typeof raw !== 'object') return;
        const nid = raw.nodeId != null ? String(raw.nodeId) : ('ax-' + (idx + 1));
        if (Array.isArray(raw.childIds) && raw.childIds.length) {
          childrenByParent.set(nid, raw.childIds.map(String));
        }
        if (raw.parentId != null) {
          const pid = String(raw.parentId);
          if (!childrenByParent.has(pid)) childrenByParent.set(pid, []);
          const list = childrenByParent.get(pid);
          if (!list.includes(nid)) list.push(nid);
          childSet.add(nid);
        }
      });

      const roots = cdpNodes
        .map((raw, idx) => (raw && raw.nodeId != null ? String(raw.nodeId) : ('ax-' + (idx + 1))))
        .filter((nid) => !childSet.has(nid));
      if (!roots.length && cdpNodes.length) {
        roots.push(cdpNodes[0].nodeId != null ? String(cdpNodes[0].nodeId) : 'ax-1');
      }

      const visited = new Set();
      const nodes = [];

      function walkCdp(nid, ancestors) {
        if (visited.has(nid) || !byId.has(nid)) return;
        visited.add(nid);
        const { raw, idx } = byId.get(nid);
        const role = normalizeRole(extractCdpValue(raw.role));
        const name = String(extractCdpValue(raw.name) || '');
        const attrs = parseCdpProperties(raw.properties);
        const ignored = Boolean(raw.ignored) || attrs.hidden;
        attrs.ignored = ignored;

        const shouldSkip = SKIPPED_AX_ROLES.has(role);
        let nodeObj = null;

        if (!shouldSkip) {
          const parentNode = ancestors.length ? ancestors[ancestors.length - 1] : null;
          let tab = -1;
          if (ignored) {
            tab = -1;
          } else if (attrs.focusable === true) {
            tab = attrs.disabled ? -1 : 0;
          } else if (attrs.focusable === false) {
            tab = -1;
          } else if (INTERACTIVE_ROLES.has(role)) {
            tab = attrs.disabled ? -1 : 0;
          }

          const srcLine = lineIndex.byNodeId.get(nid) || lookupNameLine(name, idx + 1);
          const backendId = raw.backendDOMNodeId != null ? String(raw.backendDOMNodeId) : null;
          const displayId = raw.nodeId != null
            ? (role + '#' + nid + (name ? ':' + name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 20) : ''))
            : null;

          nodeObj = {
            id: '',
            rawId: nid,
            backendDOMNodeId: backendId,
            role,
            name,
            level: attrs.level,
            depth: ancestors.length,
            parentRole: parentNode ? parentNode.role : 'document',
            path: ancestors.map((a) => a.role).join('/') || 'root',
            semanticPath: buildSemanticPath(ancestors),
            states: formatStatesString(attrs, role),
            attrs,
            disabled: attrs.disabled,
            checked: attrs.checked,
            expanded: attrs.expanded,
            pressed: attrs.pressed,
            selected: attrs.selected,
            ignored,
            ignoredReasons: Array.isArray(raw.ignoredReasons)
              ? raw.ignoredReasons.map((r) => (r && r.name) || String(r)).filter(Boolean)
              : [],
            tab,
            line: srcLine,
            sourceLine: srcLine,
            sourceFormat: 'chromium-axtree',
            order: nodes.length,
            children: []
          };
          nodeObj.id = displayId || makeReadableNodeId(nodeObj, roleCounters);
          if (parentNode) parentNode.children.push(nodeObj);
          nodes.push(nodeObj);
        }

        const nextAncestors = nodeObj ? ancestors.concat([nodeObj]) : ancestors;
        const kids = childrenByParent.get(nid) || [];
        kids.forEach((cid) => walkCdp(cid, nextAncestors));
      }

      roots.forEach((r) => walkCdp(r, []));
      // Visit any disconnected nodes as well
      cdpNodes.forEach((raw, idx) => {
        const nid = raw && raw.nodeId != null ? String(raw.nodeId) : ('ax-' + (idx + 1));
        if (!visited.has(nid)) walkCdp(nid, []);
      });

      if (!nodes.length) fail('No semantic nodes extracted from Chromium AXTree JSON.');
      return {
        format: 'chromium-axtree',
        nodes,
        lineCount: rawText ? rawText.split(/\r?\n/).length : nodes.length
      };
    }

    // Format B: Playwright page.accessibility.snapshot() recursive tree ({ role, name, children: [...] })
    if (typeof payload.role === 'string') {
      const nodes = [];

      function walkSnapshot(raw, ancestors) {
        if (!raw || typeof raw !== 'object') return;
        const role = normalizeRole(raw.role);
        if (SKIPPED_AX_ROLES.has(role)) return;

        const name = String(raw.name == null ? '' : raw.name);
        const attrs = {
          disabled: Boolean(raw.disabled),
          checked: raw.checked === 'mixed' ? 'mixed' : (typeof raw.checked === 'boolean' ? raw.checked : null),
          expanded: typeof raw.expanded === 'boolean' ? raw.expanded : null,
          pressed: raw.pressed === 'mixed' ? 'mixed' : (typeof raw.pressed === 'boolean' ? raw.pressed : null),
          selected: typeof raw.selected === 'boolean' ? raw.selected : null,
          level: Number.isInteger(raw.level) ? raw.level : null,
          focusable: typeof raw.focusable === 'boolean' ? raw.focusable : null,
          hidden: Boolean(raw.hidden),
          ignored: Boolean(raw.ignored || raw.hidden)
        };

        const parentNode = ancestors.length ? ancestors[ancestors.length - 1] : null;
        let tab = -1;
        if (attrs.ignored) tab = -1;
        else if (attrs.focusable === true) tab = attrs.disabled ? -1 : 0;
        else if (attrs.focusable === false) tab = -1;
        else if (INTERACTIVE_ROLES.has(role)) tab = attrs.disabled ? -1 : 0;

        const srcLine = lookupNameLine(name, nodes.length + 1);
        const nodeObj = {
          id: '',
          rawId: raw.id != null ? String(raw.id) : null,
          backendDOMNodeId: null,
          role,
          name,
          level: attrs.level,
          depth: ancestors.length,
          parentRole: parentNode ? parentNode.role : 'document',
          path: ancestors.map((a) => a.role).join('/') || 'root',
          semanticPath: buildSemanticPath(ancestors),
          states: formatStatesString(attrs, role),
          attrs,
          disabled: attrs.disabled,
          checked: attrs.checked,
          expanded: attrs.expanded,
          pressed: attrs.pressed,
          selected: attrs.selected,
          ignored: attrs.ignored,
          tab,
          line: srcLine,
          sourceLine: srcLine,
          sourceFormat: 'playwright-ax-snapshot',
          order: nodes.length,
          children: []
        };
        nodeObj.id = makeReadableNodeId(nodeObj, roleCounters);
        if (parentNode) parentNode.children.push(nodeObj);
        nodes.push(nodeObj);

        if (Array.isArray(raw.children)) {
          const nextAnc = ancestors.concat([nodeObj]);
          raw.children.forEach((child) => walkSnapshot(child, nextAnc));
        }
      }

      walkSnapshot(payload, []);
      if (!nodes.length) fail('No semantic nodes extracted from Playwright accessibility snapshot.');
      return {
        format: 'playwright-ax-snapshot',
        nodes,
        lineCount: rawText ? rawText.split(/\r?\n/).length : nodes.length
      };
    }

    fail('Unrecognized AXTree JSON structure (expected Chromium CDP `{ nodes: [...] }` or Playwright `{ role, name, children }`).');
  }

  // ── 3. Legacy Pipe-Delimited Parser & Unified Format Router ──────────
  function parsePipeTree(raw, label) {
    if (typeof raw !== 'string' || !raw.trim()) fail(label + ' tree is required.');
    if (raw.length > MAX_INPUT) fail(label + ' exceeds 2 MB.');
    const lines = raw.split(/\r?\n/);
    const nodes = [];
    lines.forEach((rawLine, idx) => {
      const line = rawLine.trim();
      if (!line) return;
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length < 2) fail(label + ' line ' + (idx + 1) + ' must be id|role|name|states|tabIndex.');
      const id = parts[0];
      const role = normalizeRole(parts[1] || 'generic');
      const name = parts[2] || '';
      const statesRaw = parts[3] || '';
      const tabNum = Number(parts[4] == null || parts[4] === '' ? 0 : parts[4]);
      const tab = Number.isFinite(tabNum) ? tabNum : 0;
      const attrs = parsePipeStates(statesRaw);
      nodes.push({
        id,
        rawId: id,
        backendDOMNodeId: null,
        role,
        name,
        level: attrs.level,
        depth: 0,
        parentRole: 'document',
        path: 'root',
        semanticPath: 'root',
        states: statesRaw,
        attrs,
        disabled: attrs.disabled,
        checked: attrs.checked,
        expanded: attrs.expanded,
        pressed: attrs.pressed,
        selected: attrs.selected,
        ignored: attrs.ignored,
        tab,
        line: idx + 1,
        sourceLine: idx + 1,
        sourceFormat: 'pipe',
        order: nodes.length,
        children: []
      });
    });
    if (!nodes.length) fail(label + ' tree is required.');
    return { format: 'pipe', nodes, lineCount: lines.length };
  }

  function detectFormat(raw) {
    if (raw && typeof raw === 'object') return 'chromium-axtree';
    if (typeof raw !== 'string') return 'unknown';
    const trimmed = raw.trim();
    if (!trimmed) return 'empty';
    if (trimmed[0] === '{' || trimmed[0] === '[') return 'chromium-axtree';
    const nonEmpty = trimmed.split(/\r?\n/).map((l) => l.trim()).filter((l) => l && !l.startsWith('#') && !l.startsWith('```'));
    if (!nonEmpty.length) return 'empty';
    const yamlHits = nonEmpty.filter((l) => /^-\s+/.test(l)).length;
    const pipeHits = nonEmpty.filter((l) => !l.startsWith('- ') && l.includes('|')).length;
    if (yamlHits > 0 && yamlHits >= pipeHits) return 'playwright-aria-yaml';
    if (pipeHits > 0) return 'pipe';
    return 'unknown';
  }

  function parseTreeNodes(raw, label) {
    const tag = label || 'Accessibility';
    if (raw == null) fail(tag + ' tree is required.');
    if (typeof raw === 'string' && !raw.trim()) fail(tag + ' tree is required.');
    if (typeof raw === 'string' && raw.length > MAX_INPUT) fail(tag + ' exceeds 2 MB.');

    const fmt = detectFormat(raw);
    if (fmt === 'chromium-axtree') return parseChromiumAxTree(raw);
    if (fmt === 'playwright-aria-yaml') return parsePlaywrightAriaYaml(raw);
    if (fmt === 'pipe') return parsePipeTree(raw, tag);
    fail(tag + ' format unrecognized. Expected pipe-delimited (`id|role|name|states|tabIndex`), Playwright ARIA YAML (`- button "Pay"`), or Chromium AXTree JSON (`{ "nodes": [...] }`).');
  }

  function splitMultiDocYaml(rawText) {
    if (typeof rawText !== 'string') return null;
    const docs = rawText
      .split(/^\s*---\s*$/m)
      .map((chunk) => chunk.trim())
      .filter((chunk) => chunk && chunk !== '...');
    if (docs.length >= 2) {
      return { before: docs[0], after: docs[1] };
    }
    return null;
  }

  function stringifySide(val) {
    if (typeof val === 'string') return val;
    if (val && typeof val === 'object') return JSON.stringify(val, null, 2);
    return '';
  }

  function parseExternalFormat(rawText, filename) {
    const text = decodeBytes(rawText);
    if (typeof text !== 'string' || !text.trim()) {
      fail('Imported file' + (filename ? ' (' + filename + ')' : '') + ' is empty.');
    }
    if (text.length > MAX_INPUT) {
      fail('Imported file exceeds 2 MB limit.');
    }

    const trimmed = text.trim();

    // 1. JSON payload: sample.json, { before, after }, { baseline, candidate }, [before, after], or single AXTree
    if (trimmed[0] === '{' || trimmed[0] === '[') {
      let parsed;
      try {
        parsed = JSON.parse(trimmed);
      } catch (err) {
        fail('Invalid JSON in ' + (filename || 'input') + ': ' + err.message);
      }
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        if (parsed.input && typeof parsed.input === 'object' && (parsed.input.before != null || parsed.input.after != null)) {
          return {
            format: 'sample-json',
            single: false,
            before: stringifySide(parsed.input.before),
            after: stringifySide(parsed.input.after)
          };
        }
        if (parsed.before != null && parsed.after != null) {
          return {
            format: 'json-pair',
            single: false,
            before: stringifySide(parsed.before),
            after: stringifySide(parsed.after)
          };
        }
        if (parsed.baseline != null && parsed.candidate != null) {
          return {
            format: 'json-pair',
            single: false,
            before: stringifySide(parsed.baseline),
            after: stringifySide(parsed.candidate)
          };
        }
      }
      if (Array.isArray(parsed) && parsed.length === 2 && parsed[0] && parsed[1] && (parsed[0].nodes || parsed[0].role || typeof parsed[0] === 'string')) {
        return {
          format: 'json-pair',
          single: false,
          before: stringifySide(parsed[0]),
          after: stringifySide(parsed[1])
        };
      }
      // Single Chromium AXTree or Playwright accessibility snapshot
      const ax = parseChromiumAxTree(trimmed);
      return {
        format: ax.format,
        single: true,
        nodes: ax.nodes,
        raw: trimmed,
        before: trimmed,
        after: null
      };
    }

    // 2. Multi-document YAML separated by ---
    const multiYaml = splitMultiDocYaml(trimmed);
    if (multiYaml && detectFormat(multiYaml.before) === 'playwright-aria-yaml' && detectFormat(multiYaml.after) === 'playwright-aria-yaml') {
      return {
        format: 'playwright-aria-yaml-pair',
        single: false,
        before: multiYaml.before,
        after: multiYaml.after
      };
    }

    // 3. Single Playwright ARIA YAML snapshot
    if (detectFormat(trimmed) === 'playwright-aria-yaml') {
      const yaml = parsePlaywrightAriaYaml(trimmed);
      return {
        format: 'playwright-aria-yaml',
        single: true,
        nodes: yaml.nodes,
        raw: trimmed,
        before: trimmed,
        after: null
      };
    }

    // 4. Single pipe-delimited tree
    if (detectFormat(trimmed) === 'pipe') {
      const pipe = parsePipeTree(trimmed, filename || 'Input');
      return {
        format: 'pipe',
        single: true,
        nodes: pipe.nodes,
        raw: trimmed,
        before: trimmed,
        after: null
      };
    }

    fail('Could not recognize accessibility tree format in ' + (filename || 'file') + '.');
  }

  // ── 4. Multi-Pass Semantic Node Matching & Regression Engine ──────────
  function fixPatchForRoleDemotion(bNode, cNode) {
    const nameHint = bNode.name ? ' "' + bNode.name + '"' : '';
    if (bNode.role === 'button') {
      return 'Replace <div/generic> with native `<button type="button">' + (bNode.name || 'Action') + '</button>` (or add `role="button" tabIndex={0}` with Enter/Space handlers) (WCAG 4.1.2).';
    }
    if (bNode.role === 'link') {
      return 'Restore semantic `<a href="...">' + (bNode.name || 'Link') + '</a>` instead of non-interactive `' + cNode.role + '` (WCAG 4.1.2).';
    }
    if (bNode.role === 'textbox' || bNode.role === 'searchbox') {
      return 'Restore semantic `<input type="' + (bNode.role === 'searchbox' ? 'search' : 'text') + '" aria-label="' + (bNode.name || 'Input') + '" />` (WCAG 4.1.2).';
    }
    return 'Restore semantic ARIA role="' + bNode.role + '" on' + nameHint + ' instead of non-semantic `' + cNode.role + '` (WCAG 4.1.2).';
  }

  function matchStructuredTrees(baseTree, candTree) {
    const baseNodes = baseTree.nodes;
    const candNodes = candTree.nodes;

    // Pipe format: direct 1:1 matching by stable explicit ID
    if (baseTree.format === 'pipe' && candTree.format === 'pipe') {
      const candById = new Map();
      candNodes.forEach((n) => candById.set(n.id, n));
      const matchedCand = new Set();
      const pairs = baseNodes.map((b) => {
        const c = candById.get(b.id) || null;
        if (c) matchedCand.add(c.order);
        return { before: b, after: c };
      });
      const added = candNodes.filter((c) => !matchedCand.has(c.order));
      return { pairs, added };
    }

    // Filter out root `document` / `text` noise when matching semantic trees while keeping landmarks, headings, interactive controls, and generic nodes
    const isMatchableNode = (n) => n.role !== 'document' && n.role !== 'text';
    const bList = baseNodes.filter(isMatchableNode);
    const cList = candNodes.filter(isMatchableNode);

    const pairedBefore = new Map(); // b.order -> c
    const usedCand = new Set();     // c.order

    function link(b, c) {
      pairedBefore.set(b.order, c);
      usedCand.add(c.order);
    }

    // Pass 1: Exact backendDOMNodeId match (Chrome DevTools Protocol gold-standard identity)
    bList.forEach((b) => {
      if (!b.backendDOMNodeId) return;
      const hit = cList.find((c) => !usedCand.has(c.order) && c.backendDOMNodeId && c.backendDOMNodeId === b.backendDOMNodeId);
      if (hit) link(b, hit);
    });

    // Pass 2: Exact (semanticPath, role, name) match for named nodes or unique landmarks
    bList.forEach((b) => {
      if (pairedBefore.has(b.order)) return;
      if (!b.name && !LANDMARK_ROLES.has(b.role)) return;
      const hit = cList.find((c) =>
        !usedCand.has(c.order) &&
        c.semanticPath === b.semanticPath &&
        c.role === b.role &&
        c.name === b.name
      );
      if (hit) link(b, hit);
    });

    // Pass 3: Exact (role, name) match anywhere in tree (handles moved/re-wrapped controls)
    bList.forEach((b) => {
      if (pairedBefore.has(b.order)) return;
      if (!b.name && !LANDMARK_ROLES.has(b.role)) return;
      const hit = cList.find((c) =>
        !usedCand.has(c.order) &&
        c.role === b.role &&
        c.name === b.name
      );
      if (hit) link(b, hit);
    });

    // Pass 4: Exact CDP nodeId (`rawId`) match for remaining nodes (catches ignored:true / role mutation / name loss)
    bList.forEach((b) => {
      if (pairedBefore.has(b.order) || !b.rawId) return;
      const hit = cList.find((c) => !usedCand.has(c.order) && c.rawId && c.rawId === b.rawId);
      if (hit) link(b, hit);
    });

    // Pass 5: Same non-empty accessible name, DIFFERENT role (catches button -> generic, link -> text, heading -> generic)
    bList.forEach((b) => {
      if (pairedBefore.has(b.order) || !b.name) return;
      const hit = cList.find((c) => {
        if (usedCand.has(c.order)) return false;
        const cEffective = c.name || c.inferredText || '';
        return cEffective === b.name && c.semanticPath === b.semanticPath;
      }) || cList.find((c) => {
        if (usedCand.has(c.order)) return false;
        const cEffective = c.name || c.inferredText || '';
        return cEffective === b.name;
      });
      if (hit) link(b, hit);
    });

    // Pass 6: Same semanticPath + same role where baseline was named and candidate lost its name (e.g. button "Close" -> button "")
    bList.forEach((b) => {
      if (pairedBefore.has(b.order)) return;
      if (!INTERACTIVE_ROLES.has(b.role) && b.role !== 'heading' && !LANDMARK_ROLES.has(b.role)) return;
      const hit = cList.find((c) =>
        !usedCand.has(c.order) &&
        c.semanticPath === b.semanticPath &&
        c.role === b.role &&
        !c.name
      );
      if (hit) link(b, hit);
    });

    // Pass 7: Interactive control in baseline -> leaf generic/div with empty name in same semanticPath
    bList.forEach((b) => {
      if (pairedBefore.has(b.order) || !INTERACTIVE_ROLES.has(b.role)) return;
      const hit = cList.find((c) =>
        !usedCand.has(c.order) &&
        c.semanticPath === b.semanticPath &&
        GENERIC_ROLES.has(c.role) &&
        !c.name &&
        (!c.children || c.children.length === 0)
      );
      if (hit) link(b, hit);
    });

    const pairs = bList.map((b) => ({ before: b, after: pairedBefore.get(b.order) || null }));
    const added = cList.filter((c) => !usedCand.has(c.order));
    return { pairs, added };
  }

  function formatNodeSummary(node) {
    if (!node) return 'REMOVED';
    const levelTag = node.role === 'heading' && node.level ? ' [level=' + node.level + ']' : '';
    const ignoredTag = node.ignored ? ' [ignored]' : '';
    const disabledTag = node.disabled ? ' [disabled]' : '';
    const tabTag = node.sourceFormat === 'pipe' ? ' [tab=' + node.tab + ']' : '';
    return node.role + ' "' + node.name + '"' + levelTag + disabledTag + ignoredTag + tabTag;
  }

  function analyzeHeadingHierarchy(baseNodes, candNodes, findings, candidateUri, baseUri, headingImpactsByOrder) {
    const baseHeadings = baseNodes.filter((n) => n.role === 'heading' && !n.ignored && Number.isInteger(n.level));
    const candHeadings = candNodes.filter((n) => n.role === 'heading' && !n.ignored && Number.isInteger(n.level));

    let headingIssues = 0;

    // 1. Dropped primary h1
    const baseHasH1 = baseHeadings.some((h) => h.level === 1);
    const candHasH1 = candHeadings.some((h) => h.level === 1);
    if (baseHasH1 && !candHasH1) {
      headingIssues++;
      const droppedH1 = baseHeadings.find((h) => h.level === 1);
      const firstCandH = candHeadings[0] || null;
      const targetLine = firstCandH ? firstCandH.sourceLine : (droppedH1 ? droppedH1.sourceLine : 1);
      const targetUri = firstCandH ? candidateUri : baseUri;
      const targetId = (firstCandH && firstCandH.id) || (droppedH1 && droppedH1.id) || 'heading-h1';
      findings.push(makeFinding(
        'high',
        'Primary heading (h1) dropped from accessibility tree',
        'Baseline exposed heading [level=1] "' + (droppedH1 ? droppedH1.name : '') + '", but Candidate has no h1 heading (WCAG 1.3.1 / 2.4.6).',
        targetId,
        {
          ruleId: 'T134-HEADING-H1-DROPPED',
          startLine: targetLine,
          uri: targetUri,
          wcag: 'WCAG 1.3.1 / 2.4.6',
          fixPatch: 'Restore a primary `<h1>` (`heading [level=1]`) for "' + (droppedH1 && droppedH1.name ? droppedH1.name : 'page title') + '" so screen-reader outline navigation has a top-level anchor.'
        }
      ));
      if (firstCandH) {
        headingImpactsByOrder.set(firstCandH.order, 'Dropped h1');
      }
    }

    // Build set of pre-existing baseline jumps (name + level + prevLevel) so clean baselines don't double-report unchanged jumps
    const baseJumpKeys = new Set();
    for (let i = 1; i < baseHeadings.length; i++) {
      const prev = baseHeadings[i - 1];
      const curr = baseHeadings[i];
      if (curr.level > prev.level + 1) {
        baseJumpKeys.add(curr.name + '|' + prev.level + '->' + curr.level);
      }
    }

    // 2. Broken heading hierarchy jump (e.g., h1 -> h4)
    for (let i = 1; i < candHeadings.length; i++) {
      const prev = candHeadings[i - 1];
      const curr = candHeadings[i];
      if (curr.level > prev.level + 1) {
        const key = curr.name + '|' + prev.level + '->' + curr.level;
        if (baseNodes.length > 0 && baseJumpKeys.has(key)) continue;
        headingIssues++;
        const expectedLevel = prev.level + 1;
        const skippedRange = expectedLevel === curr.level - 1
          ? 'h' + expectedLevel
          : 'h' + expectedLevel + '–h' + (curr.level - 1);
        const sev = (curr.level - prev.level) >= 3 ? 'high' : 'medium';
        findings.push(makeFinding(
          sev,
          'Broken heading hierarchy jump (h' + prev.level + ' -> h' + curr.level + ') on "' + (curr.name || curr.id) + '"',
          'Heading "' + (curr.name || curr.id) + '" jumped from h' + prev.level + ' ("' + prev.name + '") to h' + curr.level + ', skipping ' + skippedRange + ' (WCAG 1.3.1 / 2.4.6).',
          curr.id,
          {
            ruleId: 'T134-HEADING-SKIP',
            startLine: curr.sourceLine,
            uri: candidateUri,
            wcag: 'WCAG 1.3.1 / 2.4.6',
            fixPatch: 'Change `<h' + curr.level + '>` ("' + (curr.name || curr.id) + '") to `<h' + expectedLevel + '>` (`[level=' + expectedLevel + ']`) so heading levels increment sequentially.'
          }
        ));
        headingImpactsByOrder.set(curr.order, 'Heading Jump (h' + prev.level + ' -> h' + curr.level + ')');
      }
    }

    return { headingIssues, baseHeadings, candHeadings };
  }

  function diffTrees(baseTree, candTree, uriOpts) {
    const baseUri = (uriOpts && uriOpts.baselineUri) || 'baseline';
    const candUri = (uriOpts && uriOpts.candidateUri) || 'candidate';

    const { pairs, added } = matchStructuredTrees(baseTree, candTree);
    const findings = [];
    const domainRows = [];
    const nodePairs = [];
    const headingImpactsByOrder = new Map();

    let nameDrops = 0;
    let focusDrops = 0;
    let roleBreaks = 0;
    let stateDrops = 0;

    // Heading hierarchy check (runs before building row impacts so rows reflect heading jumps)
    const headingCheck = analyzeHeadingHierarchy(
      baseTree.nodes,
      candTree.nodes,
      findings,
      candUri,
      baseUri,
      headingImpactsByOrder
    );

    const isPipeMode = baseTree.format === 'pipe' && candTree.format === 'pipe';

    pairs.forEach(({ before: b, after: c }) => {
      // Skip non-interesting generic/structural nodes if completely unchanged in structured YAML/AXTree
      const bImportant = INTERACTIVE_ROLES.has(b.role) || LANDMARK_ROLES.has(b.role) || b.role === 'heading';

      if (!c) {
        if (INTERACTIVE_ROLES.has(b.role)) {
          roleBreaks++;
          findings.push(makeFinding(
            'high',
            'Interactive control removed from A11y tree: ' + b.id,
            'Control `' + b.id + '` (' + b.role + ' "' + b.name + '") disappeared or gained aria-hidden=true.',
            b.id,
            {
              ruleId: 'T134-CONTROL-REMOVED',
              startLine: b.sourceLine,
              uri: baseUri,
              wcag: 'WCAG 4.1.2 / 2.1.1',
              fixPatch: 'Restore removed interactive `' + b.role + '` ("' + (b.name || b.id) + '") or verify it was not unintentionally hidden with `aria-hidden="true"`.'
            }
          ));
          domainRows.push({ id: b.id, before: formatNodeSummary(b), after: 'REMOVED', impact: 'Control Missing' });
          nodePairs.push({
            id: b.id,
            before: b,
            after: null,
            impact: 'Control Missing',
            flags: { isRemoved: true, isLandmarkRemoved: false, isRoleDemoted: false, isNameStripped: false, isFocusLocked: false, isExpandedDropped: false, isIgnored: false, isDisabledAdded: false, isHeadingJump: false, isPreserved: false }
          });
        } else if (LANDMARK_ROLES.has(b.role)) {
          roleBreaks++;
          findings.push(makeFinding(
            'high',
            'Landmark region removed from A11y tree: ' + b.role + (b.name ? ' "' + b.name + '"' : ''),
            'Landmark `' + b.id + '` (' + b.role + (b.name ? ' "' + b.name + '"' : '') + ') was removed from the candidate accessibility tree (WCAG 1.3.1 / 2.4.1).',
            b.id,
            {
              ruleId: 'T134-LANDMARK-REMOVED',
              startLine: b.sourceLine,
              uri: baseUri,
              wcag: 'WCAG 1.3.1 / 2.4.1',
              fixPatch: 'Restore semantic landmark `' + b.role + '`' + (b.name ? ' (`aria-label="' + b.name + '"`) ' : ' ') + 'so screen-reader landmark navigation remains intact.'
            }
          ));
          domainRows.push({ id: b.id, before: formatNodeSummary(b), after: 'REMOVED', impact: 'Landmark Removed' });
          nodePairs.push({
            id: b.id,
            before: b,
            after: null,
            impact: 'Landmark Removed',
            flags: { isRemoved: true, isLandmarkRemoved: true, isRoleDemoted: false, isNameStripped: false, isFocusLocked: false, isExpandedDropped: false, isIgnored: false, isDisabledAdded: false, isHeadingJump: false, isPreserved: false }
          });
        } else if (isPipeMode) {
          domainRows.push({ id: b.id, before: formatNodeSummary(b), after: 'REMOVED', impact: 'Control Missing' });
          nodePairs.push({
            id: b.id,
            before: b,
            after: null,
            impact: 'Control Missing',
            flags: { isRemoved: true, isLandmarkRemoved: false, isRoleDemoted: false, isNameStripped: false, isFocusLocked: false, isExpandedDropped: false, isIgnored: false, isDisabledAdded: false, isHeadingJump: false, isPreserved: false }
          });
        }
        return;
      }

      const impacts = [];
      let isRoleDemoted = false;
      let isLandmarkRemoved = false;
      let isNameStripped = false;
      let isFocusLocked = false;
      let isExpandedDropped = false;
      let isIgnored = false;
      let isDisabledAdded = false;
      let isHeadingJump = false;

      // 1. Ignored / aria-hidden regression on interactive or landmark node
      if (!b.ignored && c.ignored && (INTERACTIVE_ROLES.has(b.role) || LANDMARK_ROLES.has(b.role) || b.role === 'heading')) {
        isIgnored = true;
        roleBreaks++;
        impacts.push('Hidden / Ignored in AXTree');
        const reasonNote = c.ignoredReasons && c.ignoredReasons.length
          ? ' (reason: ' + c.ignoredReasons.join(', ') + ')'
          : '';
        findings.push(makeFinding(
          'critical',
          'Accessible node flipped to ignored/hidden: ' + b.id,
          'Previously exposed `' + b.role + '` "' + b.name + '" became `ignored: true` in candidate AXTree' + reasonNote + ', making it invisible to screen readers (WCAG 4.1.2).',
          b.id,
          {
            ruleId: 'T134-NODE-IGNORED',
            startLine: c.sourceLine,
            uri: candUri,
            wcag: 'WCAG 4.1.2',
            fixPatch: 'Remove `aria-hidden="true"`, `inert`, or hidden styling from `' + b.role + '` "' + (b.name || b.id) + '" so it remains exposed in the accessibility tree.'
          }
        ));
      }

      // 2. Role downgrade (interactive -> non-interactive)
      if (!isIgnored && INTERACTIVE_ROLES.has(b.role) && !INTERACTIVE_ROLES.has(c.role)) {
        isRoleDemoted = true;
        roleBreaks++;
        impacts.push('Role Demoted -> ' + c.role);
        findings.push(makeFinding(
          'critical',
          'Semantic role demoted (' + b.role + ' -> ' + c.role + ') on ' + b.id,
          'Replacing native <' + b.role + '> with non-semantic `' + c.role + '` breaks assistive tech activation (WCAG 4.1.2).',
          b.id,
          {
            ruleId: 'T134-ROLE-DEMOTION',
            startLine: c.sourceLine,
            uri: candUri,
            wcag: 'WCAG 4.1.2',
            fixPatch: fixPatchForRoleDemotion(b, c)
          }
        ));
      } else if (!isIgnored && LANDMARK_ROLES.has(b.role) && !LANDMARK_ROLES.has(c.role)) {
        isLandmarkRemoved = true;
        roleBreaks++;
        impacts.push('Landmark Downgraded -> ' + c.role);
        findings.push(makeFinding(
          'high',
          'Landmark role downgraded (' + b.role + ' -> ' + c.role + ') on ' + b.id,
          'Landmark `' + b.role + '` "' + b.name + '" became non-landmark `' + c.role + '` (WCAG 1.3.1 / 2.4.1).',
          b.id,
          {
            ruleId: 'T134-LANDMARK-REMOVED',
            startLine: c.sourceLine,
            uri: candUri,
            wcag: 'WCAG 1.3.1 / 2.4.1',
            fixPatch: 'Restore semantic landmark `' + b.role + '` instead of `' + c.role + '` on "' + (b.name || b.id) + '".'
          }
        ));
      }

      // 3. Lost or empty accessible name
      if (!isIgnored && b.name && !c.name) {
        isNameStripped = true;
        nameDrops++;
        impacts.push('Accessible Name Stripped');
        findings.push(makeFinding(
          'critical',
          'Accessible name stripped on ' + b.id,
          'Previously announced as "' + b.name + '", now unnamed (icon-only control without aria-label).',
          b.id,
          {
            ruleId: 'T134-NAME-LOST',
            startLine: c.sourceLine,
            uri: candUri,
            wcag: 'WCAG 4.1.2',
            fixPatch: 'Restore accessible name "' + b.name + '" via visible label text, `aria-label="' + b.name + '"`, or `aria-labelledby`.'
          }
        ));
      }

      // 4. Unexpected [disabled] regression
      if (!isIgnored && INTERACTIVE_ROLES.has(b.role) && !b.disabled && c.disabled) {
        isDisabledAdded = true;
        focusDrops++;
        impacts.push('Unexpected [disabled]');
        findings.push(makeFinding(
          'high',
          'Interactive control unexpectedly disabled: ' + b.id,
          'Control `' + b.id + '` (' + b.role + ' "' + (c.name || b.name) + '") gained `[disabled]` in candidate build, blocking activation and keyboard focus.',
          b.id,
          {
            ruleId: 'T134-DISABLED-REGRESSION',
            startLine: c.sourceLine,
            uri: candUri,
            wcag: 'WCAG 2.1.1 / 4.1.2',
            fixPatch: 'Remove unintended `disabled` / `aria-disabled="true"` from "' + (c.name || b.name || b.id) + '" or verify conditional disable logic.'
          }
        ));
      }

      // 5. Keyboard focusability lost (tabIndex >= 0 -> < 0, not already explained solely by disabled or role demotion in YAML)
      const explicitFocusLoss = isPipeMode
        ? (b.tab >= 0 && c.tab < 0)
        : (!isIgnored && !isDisabledAdded && !isRoleDemoted && b.tab >= 0 && c.tab < 0);
      if (explicitFocusLoss) {
        isFocusLocked = true;
        focusDrops++;
        impacts.push('Keyboard Focus Removed');
        findings.push(makeFinding(
          'high',
          'Keyboard focusability lost (tabIndex ' + b.tab + ' -> ' + c.tab + ') on ' + b.id,
          'Keyboard-only users can no longer reach `' + b.id + '` (WCAG 2.1.1).',
          b.id,
          {
            ruleId: 'T134-FOCUS-LOCKOUT',
            startLine: c.sourceLine,
            uri: candUri,
            wcag: 'WCAG 2.1.1',
            fixPatch: 'Remove `tabIndex={-1}` and restore native focusable element or `tabIndex={0}` on `' + b.id + '`.'
          }
        ));
      }

      // 6. Dropped ARIA state attributes (expanded, checked, pressed, selected)
      const hadExpanded = /expanded=/.test(b.states) || b.expanded !== null;
      const hasExpanded = /expanded=/.test(c.states) || c.expanded !== null;
      if (!isIgnored && hadExpanded && !hasExpanded) {
        isExpandedDropped = true;
        stateDrops++;
        impacts.push('Dropped aria-expanded');
        findings.push(makeFinding(
          'medium',
          'Disclosure state attribute (aria-expanded) dropped on ' + b.id,
          'Screen readers can no longer announce open/collapsed state.',
          b.id,
          {
            ruleId: 'T134-STATE-DROPPED',
            startLine: c.sourceLine,
            uri: candUri,
            wcag: 'WCAG 4.1.2',
            fixPatch: 'Restore `aria-expanded={isOpen}` on `' + b.id + '` ("' + (c.name || b.name) + '").'
          }
        ));
      }

      const otherStates = [
        { key: 'checked', attr: 'aria-checked', bVal: b.checked, cVal: c.checked },
        { key: 'pressed', attr: 'aria-pressed', bVal: b.pressed, cVal: c.pressed },
        { key: 'selected', attr: 'aria-selected', bVal: b.selected, cVal: c.selected }
      ];
      otherStates.forEach((st) => {
        if (!isIgnored && st.bVal !== null && st.cVal === null) {
          stateDrops++;
          impacts.push('Dropped ' + st.attr);
          findings.push(makeFinding(
            'medium',
            'ARIA state attribute (' + st.attr + ') dropped on ' + b.id,
            'Candidate control `' + b.id + '` lost `' + st.attr + '` state previously present in baseline.',
            b.id,
            {
              ruleId: 'T134-STATE-DROPPED',
              startLine: c.sourceLine,
              uri: candUri,
              wcag: 'WCAG 4.1.2',
              fixPatch: 'Restore `' + st.attr + '` binding on `' + b.id + '` ("' + (c.name || b.name) + '").'
            }
          ));
        }
      });

      // 7. Heading jump attached to this candidate node
      const headingImpact = headingImpactsByOrder.get(c.order);
      if (headingImpact) {
        isHeadingJump = true;
        impacts.push(headingImpact);
      }

      if (isPipeMode || bImportant || impacts.length > 0) {
        const impactText = impacts.length ? impacts.join(' + ') : 'Preserved';
        domainRows.push({
          id: b.id,
          before: formatNodeSummary(b),
          after: formatNodeSummary(c),
          impact: impactText
        });
        nodePairs.push({
          id: b.id,
          before: b,
          after: c,
          impact: impactText,
          flags: {
            isRemoved: false,
            isLandmarkRemoved,
            isRoleDemoted,
            isNameStripped,
            isFocusLocked,
            isExpandedDropped,
            isIgnored,
            isDisabledAdded,
            isHeadingJump,
            isPreserved: impacts.length === 0
          }
        });
      }
    });

    // Inspect newly added candidate nodes for glaring a11y defects (unnamed interactive controls or heading jumps)
    added.forEach((c) => {
      const headingImpact = headingImpactsByOrder.get(c.order);
      if (INTERACTIVE_ROLES.has(c.role) && !c.name && !c.ignored) {
        nameDrops++;
        findings.push(makeFinding(
          'high',
          'New interactive control has empty accessible name: ' + c.id,
          'Added `' + c.role + '` at line ' + c.sourceLine + ' has no accessible name (WCAG 4.1.2).',
          c.id,
          {
            ruleId: 'T134-NAME-MISSING',
            startLine: c.sourceLine,
            uri: candUri,
            wcag: 'WCAG 4.1.2',
            fixPatch: 'Add visible text or `aria-label` to the new `' + c.role + '` control at line ' + c.sourceLine + '.'
          }
        ));
        domainRows.push({ id: c.id, before: 'ADDED', after: formatNodeSummary(c), impact: 'Unnamed New Control' });
        nodePairs.push({
          id: c.id,
          before: null,
          after: c,
          impact: 'Unnamed New Control',
          flags: {
            isRemoved: false, isAdded: true, isLandmarkRemoved: false, isRoleDemoted: false,
            isNameStripped: true, isFocusLocked: false, isExpandedDropped: false,
            isIgnored: false, isDisabledAdded: false, isHeadingJump: Boolean(headingImpact), isPreserved: false
          }
        });
      } else if (headingImpact) {
        domainRows.push({ id: c.id, before: 'ADDED', after: formatNodeSummary(c), impact: headingImpact });
        nodePairs.push({
          id: c.id,
          before: null,
          after: c,
          impact: headingImpact,
          flags: {
            isRemoved: false, isAdded: true, isLandmarkRemoved: false, isRoleDemoted: false,
            isNameStripped: false, isFocusLocked: false, isExpandedDropped: false,
            isIgnored: false, isDisabledAdded: false, isHeadingJump: true, isPreserved: false
          }
        });
      }
    });

    const totalDiffed = isPipeMode ? baseTree.nodes.length : Math.max(domainRows.length, pairs.length);
    const focusAndHeading = focusDrops + headingCheck.headingIssues + stateDrops;
    const fmtLabel = baseTree.format === candTree.format
      ? baseTree.format
      : (baseTree.format + ' vs ' + candTree.format);

    return finalize(
      'Diffed ' + totalDiffed + ' A11y node(s) [' + fmtLabel + ']: ' +
      nameDrops + ' stripped label(s), ' + roleBreaks + ' role/landmark break(s), ' +
      focusDrops + ' focus/disabled issue(s)' +
      (headingCheck.headingIssues ? ', ' + headingCheck.headingIssues + ' heading hierarchy break(s)' : '') + '.',
      [
        { label: 'Controls diffed', value: String(totalDiffed) },
        { label: 'Stripped labels', value: String(nameDrops), tone: nameDrops ? 'bad' : 'good' },
        { label: 'Role demotions', value: String(roleBreaks), tone: roleBreaks ? 'bad' : 'good' },
        { label: 'Focus & structure', value: String(focusAndHeading), tone: focusAndHeading ? 'warn' : 'good' }
      ],
      findings,
      {
        sourceFormats: { before: baseTree.format, after: candTree.format },
        domainTitle: 'WAI-ARIA Node-by-Node Semantic Diff',
        domainColumns: [
          { key: 'id', label: 'Control ID' },
          { key: 'before', label: 'Baseline Node' },
          { key: 'after', label: 'Candidate Node' },
          { key: 'impact', label: 'WCAG Impact' }
        ],
        domainRows,
        nodePairs,
        headings: { before: headingCheck.baseHeadings, after: headingCheck.candHeadings }
      }
    );
  }

  function auditSingleTree(tree, uri) {
    const findings = [];
    const domainRows = [];
    const nodePairs = [];
    const headingImpactsByOrder = new Map();
    let nameDrops = 0;
    let roleBreaks = 0;

    const headingCheck = analyzeHeadingHierarchy([], tree.nodes, findings, uri, uri, headingImpactsByOrder);

    tree.nodes.forEach((n) => {
      if (n.role === 'document' || n.role === 'text') return;
      const impacts = [];
      let isNameStripped = false;
      let isIgnored = false;
      const headingImpact = headingImpactsByOrder.get(n.order);

      if (INTERACTIVE_ROLES.has(n.role) && !n.name && !n.ignored) {
        isNameStripped = true;
        nameDrops++;
        impacts.push('Unnamed Interactive Control');
        findings.push(makeFinding(
          'critical',
          'Interactive control missing accessible name: ' + n.id,
          'Control `' + n.role + '` at line ' + n.sourceLine + ' has no accessible name (WCAG 4.1.2).',
          n.id,
          {
            ruleId: 'T134-NAME-MISSING',
            startLine: n.sourceLine,
            uri,
            wcag: 'WCAG 4.1.2',
            fixPatch: 'Add visible label text or `aria-label` to `' + n.role + '` at line ' + n.sourceLine + '.'
          }
        ));
      }
      if (n.ignored && (INTERACTIVE_ROLES.has(n.role) || LANDMARK_ROLES.has(n.role))) {
        isIgnored = true;
        roleBreaks++;
        impacts.push('Ignored in AXTree');
        findings.push(makeFinding(
          'high',
          'Interactive/landmark node ignored in AXTree: ' + n.id,
          'Node `' + n.role + '` "' + n.name + '" is marked `ignored: true` (WCAG 4.1.2).',
          n.id,
          {
            ruleId: 'T134-NODE-IGNORED',
            startLine: n.sourceLine,
            uri,
            wcag: 'WCAG 4.1.2',
            fixPatch: 'Verify `aria-hidden` / `inert` is not hiding `' + n.role + '` "' + (n.name || n.id) + '" from assistive technology.'
          }
        ));
      }
      if (headingImpact) impacts.push(headingImpact);

      if (INTERACTIVE_ROLES.has(n.role) || LANDMARK_ROLES.has(n.role) || n.role === 'heading' || impacts.length) {
        domainRows.push({
          id: n.id,
          before: 'SINGLE SNAPSHOT',
          after: formatNodeSummary(n),
          impact: impacts.length ? impacts.join(' + ') : 'Preserved'
        });
        nodePairs.push({
          id: n.id,
          before: n,
          after: n,
          impact: impacts.length ? impacts.join(' + ') : 'Preserved',
          flags: {
            isRemoved: false, isLandmarkRemoved: false, isRoleDemoted: false,
            isNameStripped, isFocusLocked: false, isExpandedDropped: false,
            isIgnored, isDisabledAdded: false, isHeadingJump: Boolean(headingImpact),
            isPreserved: impacts.length === 0
          }
        });
      }
    });

    return finalize(
      'Audited single A11y tree (' + tree.format + ', ' + tree.nodes.length + ' nodes): ' +
      nameDrops + ' unnamed control(s), ' + headingCheck.headingIssues + ' heading jump(s).',
      [
        { label: 'Controls audited', value: String(domainRows.length || tree.nodes.length) },
        { label: 'Unnamed controls', value: String(nameDrops), tone: nameDrops ? 'bad' : 'good' },
        { label: 'Ignored controls', value: String(roleBreaks), tone: roleBreaks ? 'bad' : 'good' },
        { label: 'Heading issues', value: String(headingCheck.headingIssues), tone: headingCheck.headingIssues ? 'warn' : 'good' }
      ],
      findings,
      {
        sourceFormats: { before: tree.format, after: tree.format },
        domainTitle: 'WAI-ARIA Single-Snapshot Audit',
        domainColumns: [
          { key: 'id', label: 'Control ID' },
          { key: 'before', label: 'Mode' },
          { key: 'after', label: 'Snapshot Node' },
          { key: 'impact', label: 'WCAG Impact' }
        ],
        domainRows,
        nodePairs,
        headings: { before: [], after: headingCheck.candHeadings }
      }
    );
  }

  function normalizePairInput(input) {
    if (input == null) fail('Provide before and after accessibility trees.');
    if (typeof input === 'string') {
      if (!input.trim()) fail('Provide before and after accessibility trees.');
      const parsed = parseExternalFormat(input, 'input');
      if (parsed.single) {
        fail('Provide both Baseline and Candidate accessibility trees (or a --- YAML pair / JSON { before, after } pair).');
      }
      return { before: parsed.before, after: parsed.after };
    }
    if (typeof input === 'object') {
      if (input.input && typeof input.input === 'object' && (input.input.before != null || input.input.after != null)) {
        return { before: input.input.before, after: input.input.after };
      }
      const before = input.before !== undefined ? input.before : input.baseline;
      const after = input.after !== undefined ? input.after : input.candidate;
      return { before, after };
    }
    fail('Provide before and after accessibility trees.');
  }

  function runEngine(input) {
    const pair = normalizePairInput(input);
    const baseTree = parseTreeNodes(pair.before, 'Baseline');
    const candTree = parseTreeNodes(pair.after, 'Candidate');
    return diffTrees(baseTree, candTree, {
      baselineUri: 'baseline',
      candidateUri: 'candidate'
    });
  }

  // ── 5. Wave 1.5 Dual-Runtime Analyzer + SARIF 2.1.0 + PR Markdown ─────
  function findingToDiagnostic(f, idx, fallbackUri) {
    const rawSev = String(f.severity || 'medium').toLowerCase();
    const severity = (rawSev === 'critical' || rawSev === 'high' || rawSev === 'error')
      ? 'error'
      : (rawSev === 'low' || rawSev === 'note' || rawSev === 'info' ? 'note' : 'warning');
    return {
      ruleId: f.ruleId || ('T134-' + String(idx + 1).padStart(3, '0')),
      title: f.title || 'A11y tree regression',
      severity,
      uri: f.uri || fallbackUri || 'artifact',
      startLine: Number.isInteger(f.startLine) && f.startLine > 0 ? f.startLine : 1,
      message: f.detail || f.message || f.title || 'Accessibility tree regression detected.',
      fixPatch: f.fixPatch || null
    };
  }

  function buildAnalysisFromLegacy(legacyResult, sourceUri, durationMs) {
    const diagnostics = (legacyResult.findings || []).map((f, i) => findingToDiagnostic(f, i, sourceUri));
    const errorCount = diagnostics.filter((d) => d.severity === 'error').length;
    const warningCount = diagnostics.filter((d) => d.severity === 'warning').length;
    const noteCount = diagnostics.length - errorCount - warningCount;
    const gate = (legacyResult.case && legacyResult.case.gate) || gateOf(legacyResult.findings || []);
    const status = (errorCount > 0 || gate === 'Blocked') ? 'fail' : 'pass';

    return {
      summary: {
        status,
        errorCount,
        warningCount,
        noteCount,
        durationMs: Number.isFinite(durationMs) ? durationMs : 0,
        gate,
        text: legacyResult.summary
      },
      diagnostics,
      visualModel: {
        formats: legacyResult.sourceFormats || { before: 'pipe', after: 'pipe' },
        metrics: legacyResult.metrics || [],
        case: legacyResult.case || null,
        nodePairs: legacyResult.nodePairs || [],
        headings: legacyResult.headings || { before: [], after: [] }
      },
      legacyResult
    };
  }

  function extractFileText(fileItem) {
    if (typeof fileItem === 'string') return { name: 'artifact', text: fileItem };
    if (!fileItem || typeof fileItem !== 'object') fail('Invalid file descriptor passed to analyzeArtifact().');
    const name = String(fileItem.name || fileItem.uri || fileItem.path || 'artifact');
    const raw = fileItem.bytes !== undefined
      ? decodeBytes(fileItem.bytes)
      : (fileItem.content !== undefined ? String(fileItem.content) : String(fileItem.text || ''));
    return { name, text: raw };
  }

  async function analyzeArtifact(files, options) {
    const t0 = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const opts = options || {};
    const list = Array.isArray(files) ? files : (files ? [files] : []);
    if (!list.length) fail('analyzeArtifact() requires 1 or 2 accessibility tree files.');

    let legacyResult;
    let defaultUri = opts.sourceUri || 'artifact';

    if (list.length >= 2) {
      const fBase = extractFileText(list[0]);
      const fCand = extractFileText(list[1]);
      defaultUri = fCand.name;
      const baseTree = parseTreeNodes(fBase.text, fBase.name);
      const candTree = parseTreeNodes(fCand.text, fCand.name);
      legacyResult = diffTrees(baseTree, candTree, {
        baselineUri: fBase.name,
        candidateUri: fCand.name
      });
    } else {
      const f0 = extractFileText(list[0]);
      defaultUri = f0.name;
      const ext = parseExternalFormat(f0.text, f0.name);
      if (!ext.single) {
        const baseTree = parseTreeNodes(ext.before, f0.name + ' (baseline)');
        const candTree = parseTreeNodes(ext.after, f0.name + ' (candidate)');
        legacyResult = diffTrees(baseTree, candTree, {
          baselineUri: f0.name,
          candidateUri: f0.name
        });
      } else {
        const singleTree = parseTreeNodes(ext.raw, f0.name);
        legacyResult = auditSingleTree(singleTree, f0.name);
      }
    }

    const t1 = typeof performance !== 'undefined' && performance.now ? performance.now() : Date.now();
    const durationMs = Math.max(0, Math.round((t1 - t0) * 100) / 100);
    return buildAnalysisFromLegacy(legacyResult, defaultUri, durationMs);
  }

  function normalizeForExport(result, sourceUri) {
    const uri = sourceUri || 'a11y-tree-diff';
    if (result && Array.isArray(result.diagnostics) && result.summary && typeof result.summary === 'object') {
      return {
        summary: result.summary,
        diagnostics: result.diagnostics.map((d) => Object.assign({}, d, {
          uri: (d.uri && d.uri !== 'candidate' && d.uri !== 'baseline') ? d.uri : (sourceUri || d.uri || uri)
        }))
      };
    }
    if (result && Array.isArray(result.findings)) {
      const built = buildAnalysisFromLegacy(result, uri, 0);
      if (sourceUri) {
        built.diagnostics = built.diagnostics.map((d) => Object.assign({}, d, {
          uri: (d.uri === 'candidate' || d.uri === 'baseline') ? sourceUri : d.uri
        }));
      }
      return built;
    }
    fail('Expected an analyzeArtifact() or run() result object.');
  }

  function toSarif(result, sourceUri) {
    const norm = normalizeForExport(result, sourceUri);
    const rulesMap = new Map();
    norm.diagnostics.forEach((d) => {
      if (!rulesMap.has(d.ruleId)) {
        rulesMap.set(d.ruleId, {
          id: d.ruleId,
          shortDescription: { text: d.title || d.ruleId },
          help: { text: d.fixPatch ? ('Suggested fix:\n' + d.fixPatch) : d.message }
        });
      }
    });

    return {
      $schema: 'https://json.schemastore.org/sarif-2.1.0.json',
      version: '2.1.0',
      runs: [
        {
          tool: {
            driver: {
              name: '@navigatorslab/' + TOOL_META.id.toLowerCase() + '-' + TOOL_META.slug,
              version: TOOL_META.version,
              informationUri: 'https://navigatorslab.com/#catalog',
              rules: Array.from(rulesMap.values())
            }
          },
          results: norm.diagnostics.map((d) => ({
            ruleId: d.ruleId,
            level: (d.severity === 'critical' || d.severity === 'error') ? 'error' : (d.severity === 'warning' ? 'warning' : 'note'),
            message: { text: d.fixPatch ? (d.message + ' Suggested fix: ' + d.fixPatch) : d.message },
            locations: [
              {
                physicalLocation: {
                  artifactLocation: { uri: d.uri || sourceUri || 'a11y-tree-diff' },
                  region: {
                    startLine: Math.max(1, Number.isInteger(d.startLine) ? d.startLine : 1)
                  }
                }
              }
            ]
          }))
        }
      ]
    };
  }

  function toMarkdown(result, sourceUri) {
    const norm = normalizeForExport(result, sourceUri);
    const status = String((norm.summary && norm.summary.status) || 'pass').toUpperCase();
    const esc = (s) => String(s == null ? '' : s).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
    const rows = norm.diagnostics.slice(0, 40).map((d) =>
      '| `' + String(d.severity || 'info').toUpperCase() + '` | `' + esc(d.ruleId) + '` | `' +
      esc(d.uri || sourceUri || 'input') + ':' + (d.startLine || 1) + '` | ' +
      esc(d.message) + ' | ' + esc(d.fixPatch || '—') + ' |'
    );
    const lines = [
      '### ' + TOOL_META.id + ' · ' + TOOL_META.title + ' (' + status + ')',
      ''
    ];
    if (norm.summary && norm.summary.text) {
      lines.push('> ' + norm.summary.text, '');
    }
    lines.push(
      '| Severity | Rule | Location | Finding | Suggested Fix |',
      '| :--- | :--- | :--- | :--- | :--- |'
    );
    if (rows.length) lines.push.apply(lines, rows);
    else lines.push('| `PASS` | `-` | `-` | Zero accessibility regressions detected. | None required. |');
    return lines.join('\n');
  }

  return {
    SPEC,
    TOOL_META,
    run: runEngine,
    parsePlaywrightAriaYaml,
    parseChromiumAxTree,
    parseExternalFormat,
    parseTreeNodes,
    analyzeArtifact,
    toSarif,
    toMarkdown,
    version: TOOL_META.version
  };
});
