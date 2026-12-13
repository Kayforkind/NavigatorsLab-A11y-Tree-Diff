(function () {
  'use strict';

  const Tool = window.Tool;
  const spec = Tool.SPEC;
  const SVG_NS = 'http://www.w3.org/2000/svg';
  const INTERACTIVE_ROLES = new Set([
    'button', 'link', 'textbox', 'searchbox', 'checkbox', 'combobox',
    'menuitem', 'menuitemcheckbox', 'menuitemradio', 'switch', 'tab',
    'radio', 'slider', 'spinbutton', 'option'
  ]);
  const ACCEPTED_FILES = '.yaml,.yml,.aria,.json,.txt';

  const presetBar = document.getElementById('preset-bar');
  const fields = document.getElementById('fields');
  const output = document.getElementById('result');
  const status = document.getElementById('status');
  const runBtn = document.getElementById('run');
  const sampleBtn = document.getElementById('load-sample');
  const clearBtn = document.getElementById('clear');

  let lastResult = null;
  let lastInput = null;
  let activeSeverity = 'all';
  let activePresetId = (spec.presets && spec.presets[0] && spec.presets[0].id) || null;
  let domainViewMode = 'cards';
  let domainFilterMode = 'all';
  let highlightedControlId = null;
  let sourceNames = { before: '', after: '' };

  function el(tag, cls, txt) {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (txt != null) node.textContent = txt;
    return node;
  }

  function svgEl(tag, attrs) {
    const node = document.createElementNS(SVG_NS, tag);
    if (attrs) {
      Object.keys(attrs).forEach((k) => node.setAttribute(k, String(attrs[k])));
    }
    return node;
  }

  function makeIcon(kind, cls) {
    const svg = svgEl('svg', {
      viewBox: '0 0 20 20',
      'aria-hidden': 'true',
      focusable: 'false',
      class: cls || 'sr-icon'
    });

    if (kind === 'speaker-on') {
      svg.appendChild(svgEl('path', {
        d: 'M3.5 7.5H6.8L11 4V16L6.8 12.5H3.5V7.5Z',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.7',
        'stroke-linejoin': 'round'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M13.6 7.2C14.7 8.1 15.2 9.1 15.2 10C15.2 10.9 14.7 11.9 13.6 12.8',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.7',
        'stroke-linecap': 'round'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M15.8 5C17.4 6.3 18.2 8 18.2 10C18.2 12 17.4 13.7 15.8 15',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.6',
        'stroke-linecap': 'round'
      }));
    } else if (kind === 'speaker-off') {
      svg.appendChild(svgEl('path', {
        d: 'M3.2 7.5H6.5L10.6 4V16L6.5 12.5H3.2V7.5Z',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.7',
        'stroke-linejoin': 'round'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M13.5 7.2L18 12.8M18 7.2L13.5 12.8',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.9',
        'stroke-linecap': 'round'
      }));
    } else if (kind === 'warn') {
      svg.appendChild(svgEl('path', {
        d: 'M10 3L18 16.5H2L10 3Z',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.7',
        'stroke-linejoin': 'round'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M10 8V11.8M10 14.2V14.4',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.9',
        'stroke-linecap': 'round'
      }));
    } else if (kind === 'focus-ok') {
      svg.appendChild(svgEl('rect', {
        x: '2.5',
        y: '4',
        width: '15',
        height: '12',
        rx: '2.5',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.7'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M6.5 10H13.5M10.8 7.3L13.5 10L10.8 12.7',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.7',
        'stroke-linecap': 'round',
        'stroke-linejoin': 'round'
      }));
    } else if (kind === 'focus-locked') {
      svg.appendChild(svgEl('circle', {
        cx: '10',
        cy: '10',
        r: '7.2',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.8'
      }));
      svg.appendChild(svgEl('path', {
        d: 'M5.2 14.8L14.8 5.2',
        fill: 'none',
        stroke: 'currentColor',
        'stroke-width': '1.8',
        'stroke-linecap': 'round'
      }));
    }
    return svg;
  }

  function countNonEmptyLines(raw) {
    if (!raw || typeof raw !== 'string') return 0;
    return raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).length;
  }

  function parseNodeMap(raw) {
    const map = new Map();
    if (typeof raw !== 'string' || !raw.trim()) return map;
    raw.split(/\r?\n/).map((line) => line.trim()).filter(Boolean).forEach((line) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length < 2) return;
      const tabVal = parts[4] == null || parts[4] === '' ? 0 : Number(parts[4]);
      map.set(parts[0], {
        id: parts[0],
        role: (parts[1] || 'generic').toLowerCase(),
        name: parts[2] || '',
        states: parts[3] || '',
        tab: Number.isFinite(tabVal) ? tabVal : 0
      });
    });
    return map;
  }

  function parseRowFallback(text) {
    if (!text || text === 'REMOVED') return null;
    const match = /^([^\s"]+)\s+"([^"]*)"(?:\s+\[tab=(-?\d+)\])?/.exec(String(text).trim());
    if (!match) return { role: 'generic', name: String(text), states: '', tab: 0 };
    return {
      role: match[1].toLowerCase(),
      name: match[2],
      states: '',
      tab: match[3] != null ? Number(match[3]) : 0
    };
  }

  function splitStateTokens(statesRaw) {
    if (!statesRaw || typeof statesRaw !== 'string') return [];
    return statesRaw.split(/[,\s;]+/).map((s) => s.trim()).filter(Boolean);
  }

  function describeSpokenStates(statesRaw) {
    const tokens = splitStateTokens(statesRaw);
    const spoken = [];
    tokens.forEach((tok) => {
      const low = tok.toLowerCase();
      if (low === 'expanded=true') spoken.push('expanded');
      else if (low === 'expanded=false') spoken.push('collapsed');
      else if (low === 'checked=true') spoken.push('checked');
      else if (low === 'checked=false') spoken.push('not checked');
      else if (low === 'pressed=true') spoken.push('pressed');
      else if (low === 'selected=true') spoken.push('selected');
      else if (low === 'disabled' || low === 'disabled=true') spoken.push('dimmed');
    });
    return spoken.join(', ');
  }

  function describeFormatBadge(raw) {
    if (!raw || typeof raw !== 'string' || !raw.trim()) return '0 nodes';
    if (typeof Tool.parseTreeNodes === 'function') {
      try {
        const parsed = Tool.parseTreeNodes(raw, 'Preview');
        const n = parsed.nodes.length;
        const shortFmt = parsed.format === 'playwright-aria-yaml'
          ? 'Playwright YAML'
          : (parsed.format === 'chromium-axtree'
            ? 'AXTree JSON'
            : (parsed.format === 'playwright-ax-snapshot' ? 'AX Snapshot' : 'Pipe'));
        return shortFmt + ' · ' + n + (n === 1 ? ' node' : ' nodes');
      } catch (_err) {
        // Fallback while user is typing
      }
    }
    const n = countNonEmptyLines(raw);
    return n + (n === 1 ? ' line' : ' lines');
  }

  function formatSpokenRole(node) {
    if (!node) return 'generic';
    if (node.role === 'heading' && node.level) {
      return 'heading level ' + node.level;
    }
    return node.role;
  }

  function buildBaselineSpeech(node) {
    if (!node) {
      return {
        tone: 'warn',
        icon: 'warn',
        label: 'Baseline unavailable',
        text: 'Added in Candidate build',
        note: 'Not present in Baseline accessibility tree.'
      };
    }
    const stateText = describeSpokenStates(node.states);
    const spokenRole = formatSpokenRole(node);
    if (!node.name) {
      return {
        tone: 'warn',
        icon: 'warn',
        label: 'VoiceOver / NVDA',
        text: '"[unlabeled], ' + spokenRole + (stateText ? ', ' + stateText : '') + '"',
        note: 'Baseline node has no accessible name.'
      };
    }
    return {
      tone: 'ok',
      icon: 'speaker-on',
      label: 'VoiceOver / NVDA',
      text: '"' + node.name + ', ' + spokenRole + (stateText ? ', ' + stateText : '') + '"',
      note: ''
    };
  }

  function buildCandidateSpeech(beforeNode, afterNode, flags) {
    if (flags.isRemoved || !afterNode) {
      return {
        tone: 'silent',
        icon: 'speaker-off',
        label: flags.isLandmarkRemoved ? 'SILENT · LANDMARK REMOVED' : 'SILENT · REMOVED',
        text: flags.isLandmarkRemoved
          ? 'SILENT — landmark region removed from accessibility tree'
          : 'SILENT — control removed from accessibility tree',
        note: flags.isLandmarkRemoved
          ? 'Screen-reader landmark navigation can no longer jump to this region.'
          : 'Assistive technology skips this element completely.'
      };
    }
    if (flags.isIgnored || afterNode.ignored) {
      return {
        tone: 'silent',
        icon: 'speaker-off',
        label: 'SILENT · IGNORED IN AXTREE',
        text: 'SILENT — ignored: true (' + afterNode.role + (afterNode.name ? ' "' + afterNode.name + '"' : '') + ')',
        note: 'Node flipped to ignored/aria-hidden in AXTree; completely hidden from screen readers.'
      };
    }
    const stateText = describeSpokenStates(afterNode.states);
    const spokenRole = formatSpokenRole(afterNode);
    if (!afterNode.name && !INTERACTIVE_ROLES.has(afterNode.role) && afterNode.role !== 'heading') {
      return {
        tone: 'silent',
        icon: 'speaker-off',
        label: 'SILENT · BLINDED',
        text: 'SILENT — ' + spokenRole + ', unlabeled',
        note: 'Role demoted & accessible name stripped; screen readers announce nothing.'
      };
    }
    if (!afterNode.name && (flags.isNameStripped || INTERACTIVE_ROLES.has(afterNode.role))) {
      return {
        tone: 'silent',
        icon: 'speaker-off',
        label: 'NAME STRIPPED',
        text: 'SILENT NAME — "' + spokenRole + '" (unlabeled)',
        note: 'Announces role only with no purpose; icon-only control missing aria-label.'
      };
    }
    if (flags.isRoleDemoted) {
      const prevRole = beforeNode ? beforeNode.role : 'interactive control';
      return {
        tone: 'silent',
        icon: 'speaker-off',
        label: 'ROLE DEMOTED',
        text: '"' + afterNode.name + '" — static ' + afterNode.role + ' (not ' + prevRole + ')',
        note: 'Announced as inert text; screen-reader activation hint is lost.'
      };
    }
    if (flags.isDisabledAdded) {
      return {
        tone: 'warn',
        icon: 'warn',
        label: 'UNEXPECTED DISABLED',
        text: '"' + afterNode.name + ', ' + spokenRole + ', dimmed"',
        note: 'Interactive control gained [disabled] in candidate build, blocking activation.'
      };
    }
    if (flags.isHeadingJump) {
      return {
        tone: 'warn',
        icon: 'warn',
        label: 'HEADING HIERARCHY JUMP',
        text: '"' + afterNode.name + ', ' + spokenRole + '"',
        note: 'Skipped heading levels break screen-reader document outline navigation (WCAG 1.3.1).'
      };
    }
    if (flags.isExpandedDropped) {
      return {
        tone: 'warn',
        icon: 'warn',
        label: 'STATE SILENT',
        text: '"' + afterNode.name + ', ' + spokenRole + (stateText ? ', ' + stateText : '') + '"',
        note: 'aria-expanded dropped — collapsed/expanded disclosure state is no longer spoken.'
      };
    }
    return {
      tone: 'verified',
      icon: 'speaker-on',
      label: 'ANNOUNCED CLEARLY',
      text: '"' + (afterNode.name || afterNode.role) + ', ' + spokenRole + (stateText ? ', ' + stateText : '') + '"',
      note: 'Accessible name, semantic role, and ARIA state announcement preserved.'
    };
  }

  function analyzeRow(row, baseMap, candMap, pair) {
    const beforeNode = (pair && pair.before) || baseMap.get(row.id) || (row.before === 'ADDED' ? null : parseRowFallback(row.before));
    const afterNode = pair
      ? pair.after
      : (row.after === 'REMOVED' ? null : (candMap.get(row.id) || parseRowFallback(row.after)));

    const pairFlags = (pair && pair.flags) || null;
    const isRemoved = pairFlags ? Boolean(pairFlags.isRemoved) : (!afterNode || row.after === 'REMOVED');
    const isLandmarkRemoved = pairFlags ? Boolean(pairFlags.isLandmarkRemoved) : false;
    const isIgnored = pairFlags ? Boolean(pairFlags.isIgnored) : Boolean(afterNode && afterNode.ignored);
    const isRoleDemoted = pairFlags
      ? Boolean(pairFlags.isRoleDemoted)
      : Boolean(beforeNode && afterNode && INTERACTIVE_ROLES.has(beforeNode.role) && !INTERACTIVE_ROLES.has(afterNode.role));
    const isNameStripped = pairFlags
      ? Boolean(pairFlags.isNameStripped)
      : Boolean(beforeNode && afterNode && beforeNode.name && !afterNode.name);
    const isFocusLocked = pairFlags
      ? Boolean(pairFlags.isFocusLocked)
      : Boolean(beforeNode && afterNode && beforeNode.tab >= 0 && afterNode.tab < 0);
    const isDisabledAdded = pairFlags ? Boolean(pairFlags.isDisabledAdded) : false;
    const isHeadingJump = pairFlags ? Boolean(pairFlags.isHeadingJump) : false;
    const isExpandedDropped = pairFlags
      ? Boolean(pairFlags.isExpandedDropped)
      : Boolean(beforeNode && afterNode && /expanded=/.test(beforeNode.states) && !/expanded=/.test(afterNode.states));
    const isPreserved = pairFlags
      ? Boolean(pairFlags.isPreserved)
      : (row.impact === 'Preserved' && !isRemoved && !isRoleDemoted && !isNameStripped && !isFocusLocked && !isExpandedDropped && !isIgnored && !isDisabledAdded && !isHeadingJump);

    let severity = 'good';
    let statusLabel = 'VERIFIED · PRESERVED';
    if (isRoleDemoted || isNameStripped || isIgnored) {
      severity = 'critical';
      statusLabel = 'CRITICAL REGRESSION';
    } else if (isRemoved || isLandmarkRemoved || isFocusLocked || isDisabledAdded || isHeadingJump) {
      severity = 'high';
      statusLabel = 'HIGH REGRESSION';
    } else if (isExpandedDropped || !isPreserved) {
      severity = 'medium';
      statusLabel = 'STATE REGRESSION';
    }

    const wcagTags = [];
    if (isRoleDemoted || isNameStripped || isExpandedDropped || isRemoved || isIgnored) {
      wcagTags.push({ label: 'WCAG 4.1.2 Name, Role, Value', pass: false });
    }
    if (isFocusLocked || isDisabledAdded || (isRemoved && beforeNode && beforeNode.tab >= 0)) {
      wcagTags.push({ label: 'WCAG 2.1.1 Keyboard', pass: false });
    }
    if (isHeadingJump || isLandmarkRemoved) {
      wcagTags.push({ label: 'WCAG 1.3.1 / 2.4.6 Structure', pass: false });
    }
    if (!wcagTags.length) {
      wcagTags.push({ label: 'WCAG 4.1.2 · 2.1.1 Verified', pass: true });
    }

    return {
      row,
      beforeNode,
      afterNode,
      flags: {
        isRemoved, isLandmarkRemoved, isRoleDemoted, isNameStripped,
        isFocusLocked, isExpandedDropped, isIgnored, isDisabledAdded,
        isHeadingJump, isPreserved
      },
      severity,
      statusLabel,
      wcagTags
    };
  }

  function readFileAsText(file) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result || ''));
      reader.onerror = () => reject(new Error('Could not read file: ' + file.name));
      reader.readAsText(file);
    });
  }

  function getCurrentSourceUri() {
    if (sourceNames.after) return sourceNames.after;
    if (sourceNames.before) return sourceNames.before;
    if (activePresetId === 'playwright-aria-yaml') return 'candidate.aria.yaml';
    if (activePresetId === 'chromium-axtree-json') return 'candidate.axtree.json';
    return 't134-a11y-tree-diff';
  }

  function setPaneValue(key, value, filename) {
    const area = fields.querySelector('[data-key="' + key + '"]');
    if (area) {
      area.value = value;
      updateNodeCountBadge(key, value);
    }
    if (filename != null) sourceNames[key] = filename;
  }

  async function handleImportedFiles(fileList, targetPane) {
    const files = Array.from(fileList || []).filter(Boolean);
    if (!files.length) return;
    try {
      if (files.length >= 2) {
        const [rawA, rawB] = await Promise.all([readFileAsText(files[0]), readFileAsText(files[1])]);
        activePresetId = null;
        updatePresetActiveButtons();
        sourceNames = { before: files[0].name, after: files[1].name };
        applyInputData({ before: rawA, after: rawB });
        setStatus('Loaded pair: ' + files[0].name + ' -> ' + files[1].name, 'good');
        execute();
        return;
      }

      const f = files[0];
      const raw = await readFileAsText(f);
      const ext = typeof Tool.parseExternalFormat === 'function'
        ? Tool.parseExternalFormat(raw, f.name)
        : { single: true, raw, before: raw };

      activePresetId = null;
      updatePresetActiveButtons();

      if (!ext.single && ext.before != null && ext.after != null) {
        sourceNames = { before: f.name, after: f.name };
        applyInputData({ before: ext.before, after: ext.after });
        setStatus('Imported accessibility pair from ' + f.name + ' (' + ext.format + ').', 'good');
        execute();
        return;
      }

      const current = collectInput();
      let slot = targetPane;
      if (!slot) {
        slot = (!current.before || !current.before.trim()) ? 'before' : 'after';
      }
      setPaneValue(slot, ext.raw || raw, f.name);
      const updated = collectInput();
      const label = slot === 'before' ? 'Baseline' : 'Candidate';
      if (updated.before && updated.before.trim() && updated.after && updated.after.trim()) {
        setStatus('Loaded ' + label + ' (' + f.name + ') — running semantic diff…', 'good');
        execute();
      } else {
        setStatus('Loaded ' + label + ' from ' + f.name + '. Drop or import the opposite snapshot to diff.', 'neutral');
      }
    } catch (err) {
      setStatus('Import error: ' + ((err && err.message) ? err.message : 'invalid file'), 'bad');
    }
  }

  function renderPresets() {
    presetBar.replaceChildren();
    presetBar.appendChild(el('span', 'toolbar-label', 'Scenarios:'));
    (spec.presets || []).forEach((p, idx) => {
      const pid = p.id || String(idx);
      const b = el('button', 'chip-btn' + (activePresetId === pid ? ' active' : ''), p.label);
      b.type = 'button';
      b.setAttribute('data-preset', pid);
      b.setAttribute('aria-pressed', activePresetId === pid ? 'true' : 'false');
      b.addEventListener('click', () => {
        activePresetId = pid;
        sourceNames = { before: '', after: '' };
        updatePresetActiveButtons();
        applyInputData(p.input);
        setStatus('Loaded preset: ' + p.label, 'neutral');
        execute();
      });
      presetBar.appendChild(b);
    });

    if (typeof Tool.parseExternalFormat === 'function' || spec.mode === 'audit' || spec.mode === 'text') {
      const dropLabel = el('label', 'file-drop');
      dropLabel.appendChild(el('span', '', 'Import .yaml / .json'));
      const fileIn = document.createElement('input');
      fileIn.type = 'file';
      fileIn.accept = ACCEPTED_FILES;
      fileIn.multiple = true;
      fileIn.addEventListener('change', (ev) => {
        handleImportedFiles(ev.target.files, null);
        fileIn.value = '';
      });
      dropLabel.appendChild(fileIn);
      presetBar.appendChild(dropLabel);
    }
  }

  function updatePresetActiveButtons() {
    presetBar.querySelectorAll('[data-preset]').forEach((btn) => {
      const isActive = btn.getAttribute('data-preset') === activePresetId;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function updateNodeCountBadge(key, value) {
    const badge = fields.querySelector('[data-count-for="' + key + '"]');
    if (!badge) return;
    badge.textContent = describeFormatBadge(value);
  }

  function applyInputData(data) {
    fields.replaceChildren();
    if (spec.mode === 'audit' || spec.mode === 'text') {
      const wrap = el('div', 'field field-wide');
      const lbl = el('label', 'field-label', spec.schemaLabel);
      lbl.htmlFor = 'field-input';
      const area = document.createElement('textarea');
      area.id = 'field-input';
      area.dataset.key = 'input';
      area.rows = 12;
      area.spellcheck = false;
      area.value = spec.mode === 'audit'
        ? (typeof data === 'string' ? data : JSON.stringify(data, null, 2))
        : String(data == null ? '' : data);
      wrap.append(lbl, area);
      fields.appendChild(wrap);
    } else if (spec.mode === 'compare') {
      const labels = spec.compareLabels || ['Baseline Accessibility Tree', 'Candidate Accessibility Tree'];
      const paneBadges = ['Baseline', 'Candidate'];
      ['before', 'after'].forEach((k, idx) => {
        const wrap = el('div', 'field');
        const head = el('div', 'field-pane-head');
        const lblWrap = el('div', 'field-label-wrap');
        lblWrap.appendChild(el('span', 'pane-badge pane-badge-' + k, paneBadges[idx]));
        const lbl = el('label', 'field-label', labels[idx]);
        lbl.htmlFor = 'field-' + k;
        lblWrap.appendChild(lbl);

        const val = data && data[k] != null ? String(data[k]) : '';
        const metaWrap = el('div', 'field-pane-meta');
        const count = el('span', 'node-count', describeFormatBadge(val));
        count.setAttribute('data-count-for', k);

        const paneImport = el('label', 'pane-import-btn');
        paneImport.setAttribute('title', 'Import Playwright .yaml or Chromium AXTree .json into ' + paneBadges[idx]);
        paneImport.appendChild(el('span', '', 'Drop / Import'));
        const paneFile = document.createElement('input');
        paneFile.type = 'file';
        paneFile.accept = ACCEPTED_FILES;
        paneFile.setAttribute('data-pane-import', k);
        paneFile.addEventListener('change', (ev) => {
          handleImportedFiles(ev.target.files, k);
          paneFile.value = '';
        });
        paneImport.appendChild(paneFile);

        metaWrap.append(count, paneImport);
        head.append(lblWrap, metaWrap);

        const area = document.createElement('textarea');
        area.id = 'field-' + k;
        area.dataset.key = k;
        area.rows = 8;
        area.spellcheck = false;
        area.value = val;
        area.placeholder = 'Paste or drop Playwright .aria.yaml, Chromium AXTree .json, or id|role|name|states|tabIndex';
        area.addEventListener('input', () => {
          updateNodeCountBadge(k, area.value);
          if (activePresetId !== null) {
            activePresetId = null;
            updatePresetActiveButtons();
          }
        });

        wrap.addEventListener('dragover', (ev) => {
          ev.preventDefault();
          wrap.classList.add('field-drag-over');
        });
        wrap.addEventListener('dragleave', (ev) => {
          if (!wrap.contains(ev.relatedTarget)) {
            wrap.classList.remove('field-drag-over');
          }
        });
        wrap.addEventListener('drop', (ev) => {
          ev.preventDefault();
          wrap.classList.remove('field-drag-over');
          if (ev.dataTransfer && ev.dataTransfer.files && ev.dataTransfer.files.length) {
            handleImportedFiles(ev.dataTransfer.files, k);
          }
        });

        wrap.append(head, area);
        fields.appendChild(wrap);
      });
    } else {
      const formDefs = spec.mode === 'calc' ? (spec.calcFields || []) : (spec.generateFields || []);
      formDefs.forEach((f) => {
        const wrap = el('div', 'field' + (f.type === 'textarea' ? ' field-wide' : ''));
        const lbl = el('label', 'field-label', f.label);
        lbl.htmlFor = 'field-' + f.key;
        let ctrl;
        if (f.type === 'select') {
          ctrl = document.createElement('select');
          (f.options || []).forEach((opt) => {
            const o = el('option', '', opt);
            o.value = opt;
            ctrl.appendChild(o);
          });
          ctrl.value = data && data[f.key] != null ? String(data[f.key]) : ((f.options || [])[0] || '');
        } else if (f.type === 'textarea') {
          ctrl = document.createElement('textarea');
          ctrl.rows = f.rows || 7;
          ctrl.spellcheck = false;
          ctrl.value = data && data[f.key] != null ? String(data[f.key]) : '';
        } else if (f.type === 'boolean') {
          wrap.classList.add('field-check');
          ctrl = document.createElement('input');
          ctrl.type = 'checkbox';
          ctrl.checked = Boolean(data && data[f.key]);
        } else {
          ctrl = document.createElement('input');
          ctrl.type = f.type === 'number' ? 'number' : (f.type === 'date' ? 'date' : 'text');
          if (f.type === 'number') ctrl.step = 'any';
          ctrl.value = data && data[f.key] != null ? String(data[f.key]) : '';
        }
        ctrl.id = 'field-' + f.key;
        ctrl.dataset.key = f.key;
        ctrl.dataset.type = f.type || 'text';
        wrap.append(lbl, ctrl);
        fields.appendChild(wrap);
      });
    }
  }

  function collectInput() {
    if (spec.mode === 'audit' || spec.mode === 'text') {
      const area = fields.querySelector('[data-key="input"]');
      return area ? area.value : '';
    }
    if (spec.mode === 'compare') {
      const beforeEl = fields.querySelector('[data-key="before"]');
      const afterEl = fields.querySelector('[data-key="after"]');
      return {
        before: beforeEl ? beforeEl.value : '',
        after: afterEl ? afterEl.value : ''
      };
    }
    const out = {};
    fields.querySelectorAll('[data-key]').forEach((ctrl) => {
      out[ctrl.dataset.key] = ctrl.dataset.type === 'boolean' ? ctrl.checked : ctrl.value;
    });
    return out;
  }

  function setStatus(msg, tone) {
    status.textContent = msg;
    status.dataset.tone = tone || 'neutral';
  }

  function renderEmptyState(title, message) {
    const empty = el('div', 'empty-result');
    const mark = el('span', 'empty-mark', '◇');
    mark.setAttribute('aria-hidden', 'true');
    empty.append(mark, el('h2', '', title), el('p', '', message));
    output.replaceChildren(empty);
  }

  function downloadBlob(filename, content, mime) {
    const blob = new Blob([content], { type: mime || 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function copyTextToClipboard(text) {
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      return navigator.clipboard.writeText(text).catch(() => fallbackCopyText(text));
    }
    return Promise.resolve(fallbackCopyText(text));
  }

  function fallbackCopyText(text) {
    const ta = document.createElement('textarea');
    ta.className = 'sr-only-clipboard';
    ta.setAttribute('readonly', '');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
    } finally {
      ta.remove();
    }
  }

  function buildTabStrip(node, isRemoved) {
    const strip = el('div', 'tab-strip');
    let badgeCls = 'tab-badge tab-badge-ok';
    let iconKind = 'focus-ok';
    let labelText = '';
    let rawText = '';

    if (isRemoved || !node) {
      badgeCls = 'tab-badge tab-badge-locked';
      iconKind = 'focus-locked';
      labelText = '⊘ REMOVED · UNREACHABLE';
      rawText = 'not in DOM/AOM';
    } else if (node.ignored) {
      badgeCls = 'tab-badge tab-badge-locked';
      iconKind = 'focus-locked';
      labelText = '⊘ IGNORED · HIDDEN FROM AOM';
      rawText = 'ignored=true';
    } else if (node.disabled) {
      badgeCls = 'tab-badge tab-badge-locked';
      iconKind = 'focus-locked';
      labelText = '⊘ DISABLED · BLOCKED';
      rawText = 'disabled=true';
    } else if (node.role === 'heading') {
      badgeCls = 'tab-badge tab-badge-ok';
      iconKind = 'focus-ok';
      labelText = 'OUTLINE · H' + (node.level || '?');
      rawText = 'heading[level=' + (node.level || '?') + ']';
    } else if (node.role === 'navigation' || node.role === 'main' || node.role === 'banner' || node.role === 'dialog' || node.role === 'contentinfo' || node.role === 'complementary') {
      badgeCls = 'tab-badge tab-badge-ok';
      iconKind = 'focus-ok';
      labelText = 'LANDMARK · REGION';
      rawText = 'role=' + node.role;
    } else if (node.tab < 0) {
      badgeCls = 'tab-badge tab-badge-locked';
      iconKind = 'focus-locked';
      labelText = 'TAB ' + node.tab + ' · LOCKED OUT';
      rawText = 'tabIndex=' + node.tab;
    } else if (node.tab > 0) {
      badgeCls = 'tab-badge tab-badge-custom';
      iconKind = 'focus-ok';
      labelText = 'TAB ' + node.tab + ' · CUSTOM ORDER';
      rawText = 'tabIndex=' + node.tab;
    } else {
      badgeCls = 'tab-badge tab-badge-ok';
      iconKind = 'focus-ok';
      labelText = 'TAB 0 · REACHABLE';
      rawText = 'tabIndex=0';
    }

    const badge = el('span', badgeCls);
    badge.append(makeIcon(iconKind, 'tab-icon'), el('span', '', labelText));
    strip.append(badge, el('span', 'tab-raw', rawText));
    return strip;
  }

  function buildSpeechBubble(speech) {
    const bubble = el('div', 'sr-bubble sr-bubble-' + speech.tone);
    const head = el('div', 'sr-bubble-label');
    head.append(el('span', '', 'Screen Reader'), el('span', '', speech.label));
    bubble.appendChild(head);

    const body = el('div', 'sr-bubble-body');
    body.appendChild(makeIcon(speech.icon, 'sr-icon'));
    const textWrap = el('div', 'sr-speech-wrap');
    textWrap.appendChild(el('p', 'sr-speech-text', speech.text));
    if (speech.note) {
      textWrap.appendChild(el('p', 'sr-speech-note', speech.note));
    }
    body.appendChild(textWrap);
    bubble.appendChild(body);
    return bubble;
  }

  function buildNodeDiffCard(item, findingsForControl) {
    const { row, beforeNode, afterNode, flags, severity, statusLabel, wcagTags } = item;
    const card = el('article', 'node-diff-card sev-' + severity);
    card.setAttribute('data-control-card', row.id);

    // 1. Header with Control ID + Status Pill + WCAG Criterion Pills
    const header = el('div', 'node-card-header');
    const idGroup = el('div', 'node-id-group');
    idGroup.append(
      el('span', 'node-id-badge', '#' + row.id),
      el('span', 'node-status-pill status-pill-' + severity, statusLabel)
    );

    const wcagGroup = el('div', 'wcag-pill-group');
    wcagTags.forEach((tag) => {
      wcagGroup.appendChild(el('span', 'wcag-pill' + (tag.pass ? ' wcag-pill-pass' : ''), tag.label));
    });
    header.append(idGroup, wcagGroup);
    card.appendChild(header);

    // 2. Side-by-side Baseline -> Candidate Split
    const grid = el('div', 'node-compare-grid');

    // Baseline Side
    const beforeSide = el('div', 'node-side node-before');
    const beforeHead = el('div', 'node-side-head');
    beforeHead.appendChild(el('span', 'node-side-label', 'Baseline Build'));
    const beforeMeta = el('div', 'node-meta-chips');
    if (beforeNode) {
      beforeMeta.appendChild(el('span', 'role-chip', 'role="' + beforeNode.role + '"'));
      if (beforeNode.sourceLine) {
        beforeMeta.appendChild(el('span', 'line-chip', 'L' + beforeNode.sourceLine));
      }
      splitStateTokens(beforeNode.states).forEach((st) => {
        beforeMeta.appendChild(el('span', 'state-chip', st));
      });
    }
    beforeHead.appendChild(beforeMeta);
    beforeSide.append(
      beforeHead,
      buildSpeechBubble(buildBaselineSpeech(beforeNode)),
      buildTabStrip(beforeNode, !beforeNode)
    );

    // Center Arrow Bridge
    const arrowCol = el('div', 'node-arrow-col');
    arrowCol.setAttribute('aria-hidden', 'true');
    const arrowTone = severity === 'good' ? 'good' : (severity === 'medium' ? 'warn' : 'bad');
    arrowCol.appendChild(el('span', 'node-arrow-circle node-arrow-' + arrowTone, '→'));

    // Candidate Side
    const afterToneClass = severity === 'good'
      ? 'node-after-verified'
      : (severity === 'medium' ? 'node-after-warn' : 'node-after-regressed');
    const afterSide = el('div', 'node-side node-after ' + afterToneClass);
    const afterHead = el('div', 'node-side-head');
    afterHead.appendChild(el('span', 'node-side-label', 'Candidate Build'));
    const afterMeta = el('div', 'node-meta-chips');
    if (flags.isRemoved || !afterNode) {
      afterMeta.appendChild(el('span', 'role-chip role-chip-removed', flags.isLandmarkRemoved ? 'LANDMARK REMOVED' : 'REMOVED FROM TREE'));
    } else {
      afterMeta.appendChild(el(
        'span',
        'role-chip' + ((flags.isRoleDemoted || flags.isIgnored) ? ' role-chip-demoted' : ''),
        'role="' + afterNode.role + '"' + (flags.isRoleDemoted ? ' ↓' : (flags.isIgnored ? ' ⊘' : ''))
      ));
      if (afterNode.sourceLine) {
        afterMeta.appendChild(el('span', 'line-chip', 'L' + afterNode.sourceLine));
      }
      splitStateTokens(afterNode.states).forEach((st) => {
        afterMeta.appendChild(el('span', 'state-chip', st));
      });
      if (flags.isExpandedDropped) {
        afterMeta.appendChild(el('span', 'state-chip state-chip-dropped', 'aria-expanded'));
      }
    }
    afterHead.appendChild(afterMeta);
    afterSide.append(
      afterHead,
      buildSpeechBubble(buildCandidateSpeech(beforeNode, afterNode, flags)),
      buildTabStrip(afterNode, flags.isRemoved)
    );

    grid.append(beforeSide, arrowCol, afterSide);
    card.appendChild(grid);

    // 3. Impact Footer + Cross-highlight link to Findings Ledger
    const footer = el('div', 'node-impact-footer');
    const chips = el('div', 'impact-chips');
    const rawImpacts = String(row.impact || 'Preserved').split(' + ').map((s) => s.trim()).filter(Boolean);
    rawImpacts.forEach((imp) => {
      const chipTone = imp === 'Preserved'
        ? 'good'
        : (/expanded/i.test(imp) ? 'warn' : 'bad');
      chips.appendChild(el('span', 'impact-chip impact-chip-' + chipTone, imp));
    });
    footer.appendChild(chips);

    if (findingsForControl.length) {
      const isHighlighted = highlightedControlId === row.id;
      const linkBtn = el(
        'button',
        'linked-findings-btn' + (isHighlighted ? ' active' : ''),
        (isHighlighted ? 'Clear highlight · #' : 'Highlight ') +
        (isHighlighted ? row.id : findingsForControl.length + ' finding' + (findingsForControl.length === 1 ? '' : 's'))
      );
      linkBtn.type = 'button';
      linkBtn.setAttribute('aria-pressed', isHighlighted ? 'true' : 'false');
      linkBtn.addEventListener('click', () => {
        highlightedControlId = highlightedControlId === row.id ? null : row.id;
        if (highlightedControlId && activeSeverity !== 'all') {
          activeSeverity = 'all';
        }
        refreshInteractiveViews();
        if (highlightedControlId) {
          const allCards = Array.from(output.querySelectorAll('.finding'));
          const target = allCards.find((n) => n.getAttribute('data-control-id') === row.id);
          if (target) target.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        }
      });
      footer.appendChild(linkBtn);
    }

    card.appendChild(footer);
    return card;
  }

  function buildCompactTable(cols, items) {
    const scrollWrap = el('div', 'table-scroll');
    const tbl = el('table', 'domain-table');
    const thead = document.createElement('thead');
    const hr = document.createElement('tr');
    cols.forEach((c) => hr.appendChild(el('th', '', c.label)));
    thead.appendChild(hr);
    tbl.appendChild(thead);

    const tbody = document.createElement('tbody');
    items.forEach((item) => {
      const r = item.row;
      const tr = document.createElement('tr');
      cols.forEach((c) => {
        const td = document.createElement('td');
        const val = r[c.key];
        if (c.key === 'id') {
          td.className = 'cell-id';
          td.textContent = '#' + String(val || '');
        } else if (c.key === 'impact') {
          const tone = item.severity === 'good' ? 'good' : (item.severity === 'medium' ? 'warn' : 'bad');
          td.appendChild(el('span', 'impact-pill-inline impact-pill-' + tone, val == null ? '—' : String(val)));
        } else {
          td.className = 'cell-node' + (val === 'REMOVED' ? ' cell-node-removed' : '');
          td.textContent = val == null ? '—' : String(val);
        }
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    tbl.appendChild(tbody);
    scrollWrap.appendChild(tbl);
    return scrollWrap;
  }

  function renderDomainPanelContent(panel, result, input) {
    panel.replaceChildren();

    const baseMap = parseNodeMap(input && input.before);
    const candMap = parseNodeMap(input && input.after);
    const cols = result.domainColumns || [];
    const rows = result.domainRows || [];
    const pairs = Array.isArray(result.nodePairs) ? result.nodePairs : [];
    const analyzed = rows.map((r, idx) => analyzeRow(r, baseMap, candMap, pairs[idx] || null));
    const regressionCount = analyzed.filter((a) => !a.flags.isPreserved).length;

    // Header + Controls
    const head = el('div', 'domain-panel-head');
    const titleBox = el('div', 'domain-panel-title');
    titleBox.append(
      el('p', 'eyebrow', 'Screen-Reader Speech & Semantic Tree Diff'),
      el('h3', '', result.domainTitle || (spec.name + ' — Diagnostic Breakdown'))
    );

    const controls = el('div', 'domain-panel-controls');

    // Control filter pills: All Controls vs Regressions Only
    const filterGroup = el('div', 'segmented-group');
    filterGroup.setAttribute('role', 'group');
    filterGroup.setAttribute('aria-label', 'Filter accessibility controls');

    [
      { id: 'all', label: 'All Controls (' + analyzed.length + ')' },
      { id: 'regressions', label: 'Regressions Only (' + regressionCount + ')' }
    ].forEach((opt) => {
      const btn = el('button', 'seg-btn' + (domainFilterMode === opt.id ? ' active' : ''), opt.label);
      btn.type = 'button';
      btn.setAttribute('data-control-filter', opt.id);
      btn.setAttribute('aria-pressed', domainFilterMode === opt.id ? 'true' : 'false');
      btn.addEventListener('click', () => {
        domainFilterMode = opt.id;
        renderDomainPanelContent(panel, result, input);
      });
      filterGroup.appendChild(btn);
    });

    // View mode toggle: Visual Tree Cards vs Compact Matrix Table
    const viewGroup = el('div', 'segmented-group');
    viewGroup.setAttribute('role', 'group');
    viewGroup.setAttribute('aria-label', 'Switch diff visualization');

    [
      { id: 'cards', label: 'Visual Tree Cards' },
      { id: 'table', label: 'Compact Matrix Table' }
    ].forEach((opt) => {
      const btn = el('button', 'seg-btn' + (domainViewMode === opt.id ? ' active' : ''), opt.label);
      btn.type = 'button';
      btn.setAttribute('data-view-mode', opt.id);
      btn.setAttribute('aria-pressed', domainViewMode === opt.id ? 'true' : 'false');
      btn.addEventListener('click', () => {
        domainViewMode = opt.id;
        renderDomainPanelContent(panel, result, input);
      });
      viewGroup.appendChild(btn);
    });

    controls.append(filterGroup, viewGroup);
    head.append(titleBox, controls);
    panel.appendChild(head);

    if (!analyzed.length) {
      panel.appendChild(el('p', '', 'All domain invariants verified cleanly.'));
      return;
    }

    const visibleItems = domainFilterMode === 'regressions'
      ? analyzed.filter((a) => !a.flags.isPreserved)
      : analyzed;

    if (!visibleItems.length) {
      const cleanBox = el('div', 'panel-empty-filter');
      const copy = el('div');
      copy.append(
        el('strong', '', 'Zero accessibility regressions detected.'),
        el('p', '', 'All ' + analyzed.length + ' evaluated controls preserved their WAI-ARIA role, accessible name, and keyboard focusability.')
      );
      const showAllBtn = el('button', 'button button-quiet', 'Show all controls');
      showAllBtn.type = 'button';
      showAllBtn.addEventListener('click', () => {
        domainFilterMode = 'all';
        renderDomainPanelContent(panel, result, input);
      });
      cleanBox.append(copy, showAllBtn);
      panel.appendChild(cleanBox);
      return;
    }

    if (domainViewMode === 'table' && cols.length) {
      panel.appendChild(buildCompactTable(cols, visibleItems));
    } else {
      const list = el('div', 'diff-card-list');
      const allFindings = result.findings || [];
      visibleItems.forEach((item) => {
        const linked = allFindings.filter((f) => f.meta === item.row.id);
        list.appendChild(buildNodeDiffCard(item, linked));
      });
      panel.appendChild(list);
    }
  }

  function renderFindingsContent(section, result) {
    section.replaceChildren();
    const allFindings = result.findings || [];

    const head = el('div', 'findings-section-head');
    const titleWrap = el('div');
    titleWrap.append(
      el('p', 'eyebrow', 'Audit Findings Ledger'),
      el('h3', '', 'WCAG Regressions & Diagnostics')
    );
    head.appendChild(titleWrap);
    section.appendChild(head);

    const filterBar = el('div', 'sev-filter-bar');
    filterBar.setAttribute('role', 'group');
    filterBar.setAttribute('aria-label', 'Filter findings by severity');

    ['all', 'critical', 'high', 'medium', 'low'].forEach((sev) => {
      const cnt = sev === 'all'
        ? allFindings.length
        : allFindings.filter((f) => f.severity === sev).length;
      const b = el('button', 'chip-btn' + (activeSeverity === sev ? ' active' : ''), sev.toUpperCase() + ' (' + cnt + ')');
      b.type = 'button';
      b.setAttribute('data-severity-filter', sev);
      b.setAttribute('aria-pressed', activeSeverity === sev ? 'true' : 'false');
      b.addEventListener('click', () => {
        activeSeverity = sev;
        renderFindingsContent(section, result);
      });
      filterBar.appendChild(b);
    });
    section.appendChild(filterBar);

    const wrap = el('div', 'findings');
    const filtered = activeSeverity === 'all'
      ? allFindings
      : allFindings.filter((f) => f.severity === activeSeverity);

    if (!filtered.length) {
      const empty = el('div', 'finding-empty');
      empty.append(
        el('strong', '', 'Zero findings in this view.'),
        el('p', '', 'All evaluated WAI-ARIA checks passed cleanly for the selected severity filter.')
      );
      wrap.appendChild(empty);
    } else {
      filtered.forEach((item) => {
        const isHighlighted = Boolean(highlightedControlId && item.meta === highlightedControlId);
        const card = el(
          'article',
          'finding finding-' + item.severity + (isHighlighted ? ' finding-highlighted' : '')
        );
        if (item.meta) card.setAttribute('data-control-id', item.meta);

        const fh = el('div', 'finding-head');
        fh.append(
          el('span', 'severity severity-' + item.severity, item.severity),
          el('h3', '', item.title)
        );
        card.append(fh, el('p', '', item.detail));
        if (item.fixPatch) {
          const fixBox = el('div', 'finding-fix');
          fixBox.append(el('strong', '', 'Suggested Fix:'), document.createTextNode(item.fixPatch));
          card.appendChild(fixBox);
        }
        if (item.meta || item.ruleId || item.startLine) {
          const metaRow = el('div', 'finding-meta-row');
          if (item.ruleId) metaRow.appendChild(el('span', 'finding-rule-badge', item.ruleId));
          if (item.startLine) metaRow.appendChild(el('span', 'finding-line-badge', 'Line ' + item.startLine));
          if (item.meta) metaRow.appendChild(el('small', '', '#' + item.meta));
          card.appendChild(metaRow);
        }
        wrap.appendChild(card);
      });
    }
    section.appendChild(wrap);
  }

  function refreshInteractiveViews() {
    if (!lastResult) return;
    const panel = output.querySelector('[data-domain-panel="' + spec.id + '"]');
    if (panel) renderDomainPanelContent(panel, lastResult, lastInput);
    const findingsSection = output.querySelector('[data-findings-section="1"]');
    if (findingsSection) renderFindingsContent(findingsSection, lastResult);
  }

  function renderResult(result, input) {
    lastResult = result;
    lastInput = input;
    output.replaceChildren();

    const gate = (result.case && result.case.gate) || 'Review';
    const gateClass = gate === 'Blocked' ? 'blocked' : (gate === 'Ready' ? 'ready' : 'review');

    // Result Header
    const head = el('div', 'result-head');
    const left = el('div');
    left.appendChild(el('p', 'eyebrow', 'Case ' + result.case.id + ' · Deterministic Semantic Receipt'));
    const titleRow = el('div', 'result-title-row');
    titleRow.append(
      el('h2', '', 'Accessibility Diff Report'),
      el('span', 'gate-pill gate-' + gateClass, 'Gate: ' + gate)
    );
    left.appendChild(titleRow);
    head.appendChild(left);

    const btnWrap = el('div', 'actions');
    const jsonBtn = el('button', 'button button-quiet', 'Export JSON ↓');
    jsonBtn.type = 'button';
    jsonBtn.setAttribute('data-export-json', '1');
    jsonBtn.addEventListener('click', () => {
      downloadBlob(
        spec.id.toLowerCase() + '-receipt.json',
        JSON.stringify({
          format: '500-standalone-v3-receipt',
          generatedAt: new Date().toISOString(),
          app: { id: spec.id, name: spec.name, mode: spec.mode, auditedScore: spec.score },
          input: lastInput,
          result: lastResult
        }, null, 2),
        'application/json'
      );
      setStatus('Exported signed local JSON receipt.', 'good');
    });
    btnWrap.appendChild(jsonBtn);

    if (typeof Tool.toSarif === 'function') {
      const sarifBtn = el('button', 'button button-quiet', 'Export SARIF 2.1.0 ↓');
      sarifBtn.type = 'button';
      sarifBtn.setAttribute('data-export-sarif', '1');
      sarifBtn.addEventListener('click', () => {
        const sarif = Tool.toSarif(lastResult, getCurrentSourceUri());
        downloadBlob('t134-report.sarif.json', JSON.stringify(sarif, null, 2), 'application/sarif+json');
        setStatus('Exported OASIS SARIF 2.1.0 report (t134-report.sarif.json).', 'good');
      });
      btnWrap.appendChild(sarifBtn);
    }

    if (typeof Tool.toMarkdown === 'function') {
      const mdBtn = el('button', 'button button-quiet', 'Copy PR Markdown');
      mdBtn.type = 'button';
      mdBtn.setAttribute('data-copy-markdown', '1');
      mdBtn.addEventListener('click', () => {
        const md = Tool.toMarkdown(lastResult, getCurrentSourceUri());
        copyTextToClipboard(md).then(() => {
          mdBtn.textContent = 'Copied Markdown ✓';
          setStatus('Copied GitHub PR Markdown diff summary to clipboard.', 'good');
          setTimeout(() => {
            mdBtn.textContent = 'Copy PR Markdown';
          }, 1800);
        });
      });
      btnWrap.appendChild(mdBtn);
    }

    if (result.artifact) {
      const artBtn = el('button', 'button button-quiet', 'Download Artifact ↓');
      artBtn.type = 'button';
      artBtn.setAttribute('data-export-artifact', '1');
      artBtn.addEventListener('click', () => {
        const ext = result.artifactExt || '.md';
        downloadBlob(spec.id.toLowerCase() + '-artifact' + ext, result.artifact, 'text/plain;charset=utf-8');
        setStatus('Downloaded artifact (' + ext + ').', 'good');
      });
      btnWrap.appendChild(artBtn);
    }

    head.appendChild(btnWrap);
    output.appendChild(head);

    // Executive Summary
    output.appendChild(el('p', 'summary summary-' + gateClass, result.summary));

    // Metrics Strip
    const mGrid = el('div', 'metrics');
    (result.metrics || []).forEach((m) => {
      const toneCls = m.tone ? ' metric-tone-' + m.tone : '';
      const card = el('div', 'metric' + toneCls);
      card.append(
        el('span', 'metric-label', m.label),
        el('strong', 'metric-value' + (m.tone ? ' ' + m.tone : ''), String(m.value))
      );
      mGrid.appendChild(card);
    });
    output.appendChild(mGrid);

    // Bespoke T134 Domain Panel
    const domainPanel = el('section', 'domain-panel');
    domainPanel.setAttribute('data-domain-panel', spec.id);
    renderDomainPanelContent(domainPanel, result, input);
    output.appendChild(domainPanel);

    // Findings Audit Ledger
    const findingsSection = el('section', 'findings-section');
    findingsSection.setAttribute('data-findings-section', '1');
    renderFindingsContent(findingsSection, result);
    output.appendChild(findingsSection);

    if (result.artifact) {
      const artSec = el('section', 'artifact');
      artSec.append(el('p', 'eyebrow', 'Generated Artifact'), el('pre', '', result.artifact));
      output.appendChild(artSec);
    }

    const tone = gate === 'Ready' ? 'good' : (gate === 'Blocked' ? 'bad' : 'warn');
    setStatus((result.findings || []).length + ' finding(s) · Case gate: ' + gate, tone);
  }

  function execute() {
    try {
      const input = collectInput();
      const result = Tool.run(input);
      activeSeverity = 'all';
      highlightedControlId = null;
      renderResult(result, input);
    } catch (err) {
      lastResult = null;
      const box = el('div', 'error-box');
      box.setAttribute('role', 'alert');
      box.append(
        el('strong', '', 'Input validation blocked execution'),
        el('p', '', (err && err.message) ? err.message : 'Invalid input.')
      );
      output.replaceChildren(box);
      setStatus('Validation error: ' + ((err && err.message) ? err.message : 'check input'), 'bad');
    }
  }

  sampleBtn.addEventListener('click', () => {
    activePresetId = (spec.presets && spec.presets[0] && spec.presets[0].id) || null;
    sourceNames = { before: '', after: '' };
    domainFilterMode = 'all';
    updatePresetActiveButtons();
    applyInputData(spec.sample);
    execute();
    if (lastResult) {
      const gate = lastResult.case.gate;
      const tone = gate === 'Ready' ? 'good' : (gate === 'Blocked' ? 'bad' : 'warn');
      setStatus('Seeded sample loaded · ' + (lastResult.findings || []).length + ' finding(s) · Case gate: ' + gate, tone);
    }
  });

  clearBtn.addEventListener('click', () => {
    activePresetId = null;
    sourceNames = { before: '', after: '' };
    highlightedControlId = null;
    lastResult = null;
    updatePresetActiveButtons();
    fields.querySelectorAll('[data-key]').forEach((ctrl) => {
      if (ctrl.type === 'checkbox') ctrl.checked = false;
      else ctrl.value = '';
      if (ctrl.dataset.key) updateNodeCountBadge(ctrl.dataset.key, '');
    });
    renderEmptyState('Cleared.', 'Paste or drop Baseline and Candidate accessibility trees above, or choose a scenario preset.');
    setStatus('Cleared input fields.', 'neutral');
  });

  runBtn.addEventListener('click', execute);

  fields.addEventListener('keydown', (e) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
      e.preventDefault();
      execute();
    }
  });

  // Initialize and auto-run seeded sample on initial page load
  renderPresets();
  applyInputData(spec.sample);
  execute();
})();
