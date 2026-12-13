const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {
  SPEC,
  TOOL_META,
  run,
  parsePlaywrightAriaYaml,
  parseChromiumAxTree,
  parseExternalFormat,
  analyzeArtifact,
  toSarif,
  toMarkdown
} = require('./logic.js');
const sample = require('./sample.json');

// ── Existing Backward-Compatibility Contracts ─────────────────────────────
test('T134 catches stripped accessible names, role demotion, and tabIndex lockout', () => {
  const r = run(sample.input);
  assert.equal(r.case.gate, 'Blocked');
  assert.ok(r.findings.length >= 4);
});

test('T134 preserved semantic tree reaches Ready', () => {
  assert.equal(run(SPEC.presets[1].input).case.gate, 'Ready');
});

test('T134 rejects empty trees and invalid inputs', () => {
  assert.throws(() => run(null));
  assert.throws(() => run(''));
  assert.throws(() => run('   '));
  assert.throws(() => run({ before: '', after: 'a|button|ok||0' }));
});

test('T134 exposes its catalog case gate and TOOL_META', () => {
  const r = run(sample.input);
  assert.equal(r.case.id, SPEC.case.id);
  assert.equal(r.case.gate, r.metrics.find((m) => m.label === 'Case gate').value);
  assert.equal(r.case.acceptance.length, 3);
  assert.equal(TOOL_META.id, 'T134');
  assert.equal(TOOL_META.slug, 'a11y-tree-diff');
  assert.equal(TOOL_META.version, '3.5.0');
  assert.ok(TOOL_META.acceptedExtensions.includes('.yaml'));
  assert.ok(TOOL_META.acceptedExtensions.includes('.json'));
});

// ── Wave 1.5: Playwright toMatchAriaSnapshot() YAML Parsing & Diffing ─────
test('T134 parses Playwright toMatchAriaSnapshot() YAML with depth, attributes, and exact source lines', () => {
  const yaml = [
    '- navigation "Main":',
    '  - link "Home"',
    '- main:',
    '  - heading "Checkout" [level=1]',
    '  - checkbox "Remember card" [checked]',
    '  - button "Billing FAQ" [expanded=false]',
    '  - button "Bold" [pressed]',
    '  - tab "Summary" [selected]',
    '  - button "Pay Now" [disabled]'
  ].join('\n');

  const parsed = parsePlaywrightAriaYaml(yaml);
  assert.equal(parsed.format, 'playwright-aria-yaml');
  assert.equal(parsed.nodes.length, 9);

  const nav = parsed.nodes[0];
  assert.equal(nav.role, 'navigation');
  assert.equal(nav.name, 'Main');
  assert.equal(nav.depth, 0);
  assert.equal(nav.sourceLine, 1);

  const link = parsed.nodes[1];
  assert.equal(link.role, 'link');
  assert.equal(link.depth, 1);
  assert.equal(link.parentRole, 'navigation');
  assert.equal(link.sourceLine, 2);

  const h1 = parsed.nodes[3];
  assert.equal(h1.role, 'heading');
  assert.equal(h1.level, 1);
  assert.equal(h1.sourceLine, 4);

  const chk = parsed.nodes[4];
  assert.equal(chk.checked, true);

  const faq = parsed.nodes[5];
  assert.equal(faq.expanded, false);

  const bold = parsed.nodes[6];
  assert.equal(bold.pressed, true);

  const tab = parsed.nodes[7];
  assert.equal(tab.selected, true);

  const pay = parsed.nodes[8];
  assert.equal(pay.disabled, true);
  assert.equal(pay.sourceLine, 9);
});

test('T134 diffs two Playwright ARIA YAML trees catching button->generic downgrade, lost name, and h1->h4 heading jump', () => {
  const beforeYaml = [
    '- banner:',
    '  - navigation "Main":',
    '    - link "Terms"',
    '- main:',
    '  - heading "Checkout" [level=1]',
    '  - heading "Payment" [level=2]',
    '  - textbox "Card number"',
    '  - button "Pay Now"',
    '  - button "Close dialog"'
  ].join('\n');

  const afterYaml = [
    '- banner:',
    '  - navigation "Main":',
    '    - link "Terms"',
    '- main:',
    '  - heading "Checkout" [level=1]',
    '  - heading "Payment" [level=4]',
    '  - textbox "Card number"',
    '  - generic "Pay Now"',
    '  - button ""'
  ].join('\n');

  const res = run({ before: beforeYaml, after: afterYaml });
  assert.equal(res.case.gate, 'Blocked');

  const roleFinding = res.findings.find((f) => f.ruleId === 'T134-ROLE-DEMOTION');
  assert.ok(roleFinding, 'expected button->generic role demotion finding');
  assert.equal(roleFinding.severity, 'critical');
  assert.equal(roleFinding.startLine, 8);
  assert.ok(roleFinding.fixPatch && roleFinding.fixPatch.includes('<button'));

  const nameFinding = res.findings.find((f) => f.ruleId === 'T134-NAME-LOST');
  assert.ok(nameFinding, 'expected lost accessible name finding');
  assert.equal(nameFinding.severity, 'critical');
  assert.equal(nameFinding.startLine, 9);
  assert.ok(nameFinding.fixPatch && nameFinding.fixPatch.includes('Close dialog'));

  const headingFinding = res.findings.find((f) => f.ruleId === 'T134-HEADING-SKIP');
  assert.ok(headingFinding, 'expected h1->h4 broken heading hierarchy finding');
  assert.equal(headingFinding.startLine, 6);
  assert.ok(/h1\s*->\s*h4/i.test(headingFinding.title));
  assert.ok(headingFinding.fixPatch && headingFinding.fixPatch.includes('h2'));
});

test('T134 clean additive Playwright ARIA YAML diff reaches Ready', () => {
  const beforeYaml = [
    '- main:',
    '  - heading "Checkout" [level=1]',
    '  - textbox "Card number"',
    '  - button "Pay Now"'
  ].join('\n');

  const afterYaml = [
    '- main:',
    '  - heading "Checkout" [level=1]',
    '  - heading "Order Summary" [level=2]',
    '  - textbox "Card number"',
    '  - button "Pay Now"',
    '  - link "Refund Policy":',
    '    - /url: /refunds'
  ].join('\n');

  const res = run({ before: beforeYaml, after: afterYaml });
  assert.equal(res.case.gate, 'Ready');
  assert.equal(res.findings.length, 0);
});

// ── Wave 1.5: Chromium CDP AXTree & Playwright accessibility.snapshot() ───
test('T134 diffs Chromium CDP Accessibility.getFullAXTree payloads catching ignored:true interactive node and removed landmark', () => {
  const beforeAx = {
    nodes: [
      {
        nodeId: '1',
        ignored: false,
        role: { type: 'role', value: 'RootWebArea' },
        name: { type: 'computedString', value: 'Dashboard' },
        childIds: ['2', '3']
      },
      {
        nodeId: '2',
        parentId: '1',
        backendDOMNodeId: 200,
        ignored: false,
        role: { type: 'role', value: 'navigation' },
        name: { type: 'computedString', value: 'Sidebar' },
        childIds: ['4']
      },
      {
        nodeId: '4',
        parentId: '2',
        backendDOMNodeId: 201,
        ignored: false,
        role: { type: 'role', value: 'link' },
        name: { type: 'computedString', value: 'Billing' },
        properties: [{ name: 'focusable', value: { type: 'boolean', value: true } }]
      },
      {
        nodeId: '3',
        parentId: '1',
        backendDOMNodeId: 202,
        ignored: false,
        role: { type: 'role', value: 'main' },
        name: { type: 'computedString', value: '' },
        childIds: ['5']
      },
      {
        nodeId: '5',
        parentId: '3',
        backendDOMNodeId: 203,
        ignored: false,
        role: { type: 'role', value: 'button' },
        name: { type: 'computedString', value: 'Deploy Production' },
        properties: [{ name: 'focusable', value: { type: 'boolean', value: true } }]
      }
    ]
  };

  const afterAx = {
    nodes: [
      {
        nodeId: '1',
        ignored: false,
        role: { type: 'role', value: 'RootWebArea' },
        name: { type: 'computedString', value: 'Dashboard' },
        childIds: ['3']
      },
      {
        nodeId: '3',
        parentId: '1',
        backendDOMNodeId: 202,
        ignored: false,
        role: { type: 'role', value: 'main' },
        name: { type: 'computedString', value: '' },
        childIds: ['5']
      },
      {
        nodeId: '5',
        parentId: '3',
        backendDOMNodeId: 203,
        ignored: true,
        ignoredReasons: [{ name: 'ariaHidden' }],
        role: { type: 'role', value: 'button' },
        name: { type: 'computedString', value: 'Deploy Production' },
        properties: [{ name: 'focusable', value: { type: 'boolean', value: false } }]
      }
    ]
  };

  const parsedBefore = parseChromiumAxTree(beforeAx);
  assert.equal(parsedBefore.format, 'chromium-axtree');
  assert.ok(parsedBefore.nodes.some((n) => n.role === 'button' && n.name === 'Deploy Production'));

  const res = run({ before: JSON.stringify(beforeAx, null, 2), after: JSON.stringify(afterAx, null, 2) });
  assert.equal(res.case.gate, 'Blocked');

  const ignoredFinding = res.findings.find((f) => f.ruleId === 'T134-NODE-IGNORED');
  assert.ok(ignoredFinding, 'expected ignored:true interactive node finding');
  assert.equal(ignoredFinding.severity, 'critical');
  assert.ok(ignoredFinding.detail.includes('ariaHidden'));

  const landmarkFinding = res.findings.find((f) => f.ruleId === 'T134-LANDMARK-REMOVED');
  assert.ok(landmarkFinding, 'expected removed navigation landmark finding');
  assert.equal(landmarkFinding.severity, 'high');
});

test('T134 normalizes Playwright page.accessibility.snapshot() trees and multi-document YAML pairs', () => {
  const snapBefore = {
    role: 'WebArea',
    name: 'Settings',
    children: [
      { role: 'heading', name: 'Settings', level: 1 },
      { role: 'button', name: 'Save changes' }
    ]
  };
  const snapAfter = {
    role: 'WebArea',
    name: 'Settings',
    children: [
      { role: 'heading', name: 'Settings', level: 1 },
      { role: 'button', name: 'Save changes', disabled: true }
    ]
  };

  const parsedSnap = parseChromiumAxTree(snapBefore);
  assert.equal(parsedSnap.format, 'playwright-ax-snapshot');
  assert.equal(parsedSnap.nodes.length, 3);

  const diffSnap = run({ before: snapBefore, after: snapAfter });
  assert.ok(diffSnap.findings.some((f) => f.ruleId === 'T134-DISABLED-REGRESSION'));

  const multiYaml = [
    '- main:',
    '  - button "Continue"',
    '---',
    '- main:',
    '  - generic "Continue"'
  ].join('\n');
  const ext = parseExternalFormat(multiYaml, 'pair.aria.yaml');
  assert.equal(ext.single, false);
  const pairRes = run(multiYaml);
  assert.equal(pairRes.case.gate, 'Blocked');
  assert.ok(pairRes.findings.some((f) => f.ruleId === 'T134-ROLE-DEMOTION'));
});

// ── Wave 1.5: analyzeArtifact(), OASIS SARIF 2.1.0, and PR Markdown ───────
test('T134 analyzeArtifact(), toSarif() 2.1.0, and toMarkdown() work for 2-file YAML pairs and sample.json', async () => {
  const enc = new TextEncoder();
  const baseYaml = SPEC.presets[2].input.before;
  const candYaml = SPEC.presets[2].input.after;

  const analysis = await analyzeArtifact([
    { name: 'snapshots/baseline.aria.yaml', bytes: enc.encode(baseYaml) },
    { name: 'snapshots/candidate.aria.yaml', bytes: enc.encode(candYaml) }
  ]);

  assert.equal(analysis.summary.status, 'fail');
  assert.ok(analysis.summary.errorCount >= 3);
  assert.ok(analysis.summary.warningCount >= 1);
  assert.equal(typeof analysis.summary.durationMs, 'number');
  assert.ok(Array.isArray(analysis.diagnostics) && analysis.diagnostics.length >= 4);
  assert.ok(analysis.visualModel && Array.isArray(analysis.visualModel.nodePairs));
  assert.ok(analysis.legacyResult && analysis.legacyResult.case.id === 'CASE-T134');

  const sarif = toSarif(analysis, 'snapshots/candidate.aria.yaml');
  assert.equal(sarif.version, '2.1.0');
  assert.equal(sarif.$schema, 'https://json.schemastore.org/sarif-2.1.0.json');
  assert.equal(sarif.runs.length, 1);
  assert.equal(sarif.runs[0].tool.driver.name, '@navigatorslab/t134-a11y-tree-diff');
  assert.ok(sarif.runs[0].tool.driver.rules.length >= 4);
  assert.ok(sarif.runs[0].results.length >= 4);
  sarif.runs[0].results.forEach((r) => {
    const startLine = r.locations[0].physicalLocation.region.startLine;
    assert.ok(Number.isInteger(startLine) && startLine >= 1);
  });

  const md = toMarkdown(analysis, 'snapshots/candidate.aria.yaml');
  assert.ok(md.includes('### T134 · A11y Tree & ARIA Snapshot Diff (FAIL)'));
  assert.ok(md.includes('T134-ROLE-DEMOTION'));
  assert.ok(md.includes('T134-HEADING-SKIP'));
  assert.ok(md.includes('snapshots/candidate.aria.yaml:'));

  // Verify single-file sample.json path used by run-tool-cli.mjs --sample
  const sampleBytes = new Uint8Array(fs.readFileSync(path.join(__dirname, 'sample.json')));
  const sampleAnalysis = await analyzeArtifact([{ name: 'T134-a11y-tree-diff/sample.json', bytes: sampleBytes }]);
  assert.equal(sampleAnalysis.summary.status, 'fail');
  assert.ok(sampleAnalysis.diagnostics.length >= 4);
  const sampleSarif = toSarif(sampleAnalysis);
  assert.equal(sampleSarif.version, '2.1.0');
});
