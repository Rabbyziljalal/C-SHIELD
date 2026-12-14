/* ==========================================================================
   C-SHIELD Results: tabbed result explorer (no dependencies)
   Every number below is copied from the final paper (table or figure noted).
   ========================================================================== */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';

  function h(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function sv(tag, attrs, text) {
    var e = document.createElementNS(NS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (text != null) e.textContent = text;
    return e;
  }
  function f3(v) { return v.toFixed(3); }
  function f4(v) { return v.toFixed(4); }
  function pct(v) { return (v > 0 ? '+' : '') + v.toFixed(1) + '%'; }

  function card(title, caption, body, cls) {
    var c = h('div', 'rt-card' + (cls ? ' ' + cls : ''));
    c.appendChild(h('h3', '', title));
    if (caption) c.appendChild(h('p', 'rt-cap', caption));
    if (body) c.appendChild(body);
    return c;
  }

  function kpis(items) {
    var w = h('div', 'rt-kpis');
    items.forEach(function (k) {
      w.appendChild(h('div', 'rt-kpi', '<b>' + k[0] + '</b><span>' + k[1] + '</span>'));
    });
    return w;
  }

  function note(text, warn) {
    return h('p', 'rt-note' + (warn ? ' rt-warn' : ''), text);
  }

  function seg(options, initial, onChange) {
    var w = h('div', 'rt-seg'), btns = [];
    options.forEach(function (o) {
      var b = h('button', '', o[1]);
      b.type = 'button';
      b.setAttribute('aria-pressed', o[0] === initial ? 'true' : 'false');
      b.addEventListener('click', function () {
        btns.forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        b.setAttribute('aria-pressed', 'true');
        onChange(o[0]);
      });
      btns.push(b);
      w.appendChild(b);
    });
    return w;
  }

  function table(head, rows, cls) {
    var t = h('table', 'rt-table' + (cls ? ' ' + cls : ''));
    var th = '<thead><tr>' + head.map(function (x) { return '<th>' + x + '</th>'; }).join('') + '</tr></thead>';
    var tb = '<tbody>' + rows.map(function (r) {
      return '<tr>' + r.map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>';
    }).join('') + '</tbody>';
    t.innerHTML = th + tb;
    var s = h('div', 'rt-scroll');
    s.appendChild(t);
    return s;
  }

  function hbars(o) {
    var wrap = h('div', 'rb');
    if (o.series.length > 1) {
      var lg = h('div', 'rb-leg');
      o.series.forEach(function (s) {
        lg.appendChild(h('span', '', '<i class="' + s.cls + '"></i>' + s.name));
      });
      wrap.appendChild(lg);
    }
    o.cats.forEach(function (c, i) {
      var row = h('div', 'rb-row');
      row.appendChild(h('div', 'rb-lab', c));
      var bars = h('div', 'rb-bars');
      o.series.forEach(function (s) {
        var v = s.vals[i], line = h('div', 'rb-line'), tr = h('span', 'rb-track');
        if (v != null) {
          var b = h('b', s.cls + (v < 0 ? ' neg' : ''));
          b.style.width = Math.max(0, Math.min(100, Math.abs(v) / o.max * 100)) + '%';
          tr.appendChild(b);
        }
        line.appendChild(tr);
        line.appendChild(h('span', 'rb-val', v == null ? 'n/a' : o.fmt(v)));
        bars.appendChild(line);
      });
      row.appendChild(bars);
      wrap.appendChild(row);
    });
    return wrap;
  }

  function forest(rows, max, dec) {
    var w = h('div', 'rf');
    rows.forEach(function (r) {
      var row = h('div', 'rf-row');
      row.appendChild(h('div', 'rf-lab', r.label));
      var tr = h('div', 'rf-track');
      if (r.lo != null) {
        var ci = h('i', 'rf-ci');
        ci.style.left = (r.lo / max * 100) + '%';
        ci.style.width = ((r.hi - r.lo) / max * 100) + '%';
        tr.appendChild(ci);
      }
      var d = h('b', 'rf-dot');
      d.style.left = (r.v / max * 100) + '%';
      tr.appendChild(d);
      row.appendChild(tr);
      row.appendChild(h('div', 'rf-val', r.v.toFixed(dec) + (r.lo != null
        ? ' <small>[' + r.lo.toFixed(dec) + ', ' + r.hi.toFixed(dec) + ']</small>'
        : ' <small>single run</small>')));
      w.appendChild(row);
    });
    var ax = h('div', 'rf-axis');
    for (var t = 0; t <= max + 1e-9; t += 0.1) ax.appendChild(h('span', '', t.toFixed(1)));
    w.appendChild(ax);
    return w;
  }

  /* ---------- tab machinery ---------- */
  var tabs = [].slice.call(document.querySelectorAll('.rt-tabs [role=tab]'));
  var panels = [].slice.call(document.querySelectorAll('.rt-panel'));
  if (!tabs.length) return;
  function panel(name) { return document.querySelector('.rt-panel[data-panel="' + name + '"]'); }

  function activate(name, focus) {
    tabs.forEach(function (b) {
      var on = b.getAttribute('data-tab') === name;
      b.setAttribute('aria-selected', on ? 'true' : 'false');
      b.tabIndex = on ? 0 : -1;
      if (on && focus) b.focus();
    });
    panels.forEach(function (p) { p.hidden = p.getAttribute('data-panel') !== name; });
  }
  tabs.forEach(function (b, i) {
    b.addEventListener('click', function () { activate(b.getAttribute('data-tab')); });
    b.addEventListener('keydown', function (e) {
      var j = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : null;
      if (j === null) return;
      j = (j + tabs.length) % tabs.length;
      activate(tabs[j].getAttribute('data-tab'), true);
      e.preventDefault();
    });
  });
  window.openResultsTab = function (name) { activate(name); };

  /* ====================================================================
     TAB 1: In-domain
     ==================================================================== */
  (function () {
    var p = panel('indomain');
    p.appendChild(kpis([
      ['0.296', 'Best F1 on Big-Vul (logistic regression), AP lift 3.0'],
      ['0.464', 'Best F1 on Draper (extra trees), AP lift 9.3'],
      ['4 of 5', 'alerts on Big-Vul are false (precision 0.198)']
    ]));

    var BV = {
      f1: [['Logistic regression', .2960, .192, .431], ['XGBoost', .2568, .165, .374], ['Extra trees', .2488, .157, .356], ['Random forest', .2453, .159, .353]],
      ap: [['Logistic regression', .2436, .156, .366], ['XGBoost', .1851, .114, .294], ['Extra trees', .1632, .107, .258], ['Random forest', .1689, .109, .270]]
    };
    var DR = {
      f1: [['Extra trees', .4636, .4541, .4730], ['Random forest', .4554, .4450, .4646], ['Logistic regression', .3943], ['XGBoost', .3249, .3200, .3295]],
      ap: [['Extra trees', .3655, .3530, .3788], ['Random forest', .3645, .3519, .3778], ['XGBoost', .3411, .3301, .3532], ['Logistic regression', .2731]]
    };
    function rows(src) {
      return src.map(function (r) { return { label: r[0], v: r[1], lo: r[2], hi: r[3] }; });
    }

    var holder = h('div');
    function draw(metric) {
      holder.innerHTML = '';
      holder.appendChild(card('Big-Vul', 'Dot = test score, bar = 95% interval from the CVE-cluster bootstrap. The intervals overlap almost completely.', forest(rows(BV[metric]), .5, 3)));
      holder.appendChild(card('Draper', 'Row-level bootstrap intervals (rows can be resampled because the partitions contain no duplicates). Logistic regression was run once.', forest(rows(DR[metric]), .5, 3)));
    }
    var head = h('div', 'rt-head');
    head.appendChild(h('h3', '', 'Test scores with uncertainty'));
    head.appendChild(seg([['f1', 'F1'], ['ap', 'Average precision']], 'f1', draw));
    p.appendChild(head);
    p.appendChild(holder);
    draw('f1');
    p.appendChild(note('Paper Tables 9, 10, 13 and Fig. 7. Seed-42 models, thresholds chosen on validation data only.'));

    p.appendChild(card('Is logistic regression really better? (Big-Vul, paired CVE-level bootstrap)',
      'LR minus tree model on identical resamples. A difference is significant when its 95% interval excludes zero.',
      table(['Comparison', 'ΔF1 [95% CI]', 'Sig.', 'ΔAP [95% CI]', 'Sig.'], [
        ['LR − random forest', '+0.0507 [0.0011, 0.1098]', 'Yes', '+0.0747 [0.0241, 0.1389]', 'Yes'],
        ['LR − extra trees', '+0.0472 [−0.0107, 0.1117]', 'No', '+0.0803 [0.0250, 0.1485]', 'Yes'],
        ['LR − XGBoost', '+0.0393 [0.0010, 0.0793]', 'Yes', '+0.0585 [0.0172, 0.1091]', 'Yes']
      ])));

    var thr = hbars({
      cats: ['Random forest', 'Extra trees', 'XGBoost'],
      series: [
        { name: 'Default threshold 0.5', cls: 'c-risk', vals: [.150, .151, .3232] },
        { name: 'Validation-selected threshold', cls: 'c-safe', vals: [.4569, .4572, .3232] }
      ], max: .5, fmt: f3
    });
    p.appendChild(card('Why the default 0.5 threshold misleads (Draper validation F1)',
      'At 0.5 random forest and extra trees recall below 9% of vulnerable functions. Lowering the threshold to 0.20 triples F1. XGBoost keeps 0.50, where F1 was still rising.', thr));

    p.appendChild(card('Big-Vul test results at validation-selected thresholds (Table 9)', null,
      table(['Model', 'Threshold', 'Precision', 'Recall', 'F1', 'AP', 'FPR'], [
        ['Logistic regression', '0.4664', '0.1978', '0.5880', '0.2960', '0.2436', '20.8%'],
        ['XGBoost', '0.0796', '0.1658', '0.5694', '0.2568', '0.1851', '25.0%'],
        ['Extra trees', '0.1033', '0.1656', '0.5000', '0.2488', '0.1632', '22.0%'],
        ['Random forest', '0.0800', '0.1538', '0.6065', '0.2453', '0.1689', '29.2%']
      ])));
  })();

  /* ====================================================================
     TAB 2: Transfer
     ==================================================================== */
  (function () {
    var p = panel('transfer');
    var D = {
      f1: { bvIn: .2960, dToB: .2811, lossDB: 5.0, drIn: .3943, bToD: .2404, lossBD: 39.0 },
      ap: { bvIn: .2436, dToB: .2079, lossDB: 14.7, drIn: .2731, bToD: .1632, lossBD: 40.2 }
    };
    var holder = h('div', 'rt-two');
    function side(title, inLabel, inV, outLabel, outV, loss, bad) {
      var c = h('div', 'rt-asym' + (bad ? ' bad' : ' good'));
      c.appendChild(h('h4', '', title));
      c.appendChild(hbars({
        cats: [inLabel, outLabel],
        series: [{ name: 'score', cls: bad ? 'c-risk' : 'c-safe', vals: [inV, outV] }],
        max: .5, fmt: f4
      }));
      c.appendChild(h('div', 'rt-loss', '<b>−' + loss.toFixed(1) + '%</b> relative loss'));
      return c;
    }
    function draw(m) {
      var d = D[m];
      holder.innerHTML = '';
      holder.appendChild(side('Draper → Big-Vul', 'Big-Vul in-domain', d.bvIn, 'Trained on Draper', d.dToB, d.lossDB, false));
      holder.appendChild(side('Big-Vul → Draper', 'Draper in-domain', d.drIn, 'Trained on Big-Vul', d.bToD, d.lossBD, true));
    }
    var head = h('div', 'rt-head');
    head.appendChild(h('h3', '', 'Transfer is strongly asymmetric'));
    head.appendChild(seg([['f1', 'F1'], ['ap', 'Average precision']], 'f1', draw));
    p.appendChild(head);
    p.appendChild(holder);
    draw('f1');
    p.appendChild(note('Logistic regression, 25 features, target-calibrated threshold (Table 14, Fig. 12). A model trained on a million Draper functions works almost as well on Big-Vul as one trained on Big-Vul itself. The reverse does not hold. Big-Vul is also a hard target in-domain, so part of the small gap reflects a low ceiling.'));

    var why = h('div', 'rt-three');
    why.appendChild(card('The datasets are distinguishable', 'A domain classifier tells Big-Vul from Draper within each class.',
      kpis([['0.652', 'ROC-AUC, non-vulnerable'], ['0.790', 'ROC-AUC, vulnerable']])));
    why.appendChild(card('The positive classes differ', 'Same label "CWE-119 OR CWE-120", different content.',
      kpis([['2,127 / 2,134', 'Big-Vul positives that are CWE-119'], ['99.96%', 'Draper positives that carry CWE-120']])));
    why.appendChild(card('The labels come from different sources', 'This limits direct comparison.',
      h('p', 'rt-cap', 'Big-Vul: functions modified by a fixing commit.<br>Draper: flagged by static analysers.')));
    p.appendChild(why);

    var rel = h('div', 'rt-two');
    rel.appendChild(card('Big-Vul models lean on size', 'Mean importance, S1 tree models (Sec. 4.5).', hbars({
      cats: ['code_length', 'line_count', 'token_count'],
      series: [{ name: 'importance', cls: 'c-blue', vals: [.131, .112, .085] }], max: .2, fmt: f3
    })));
    rel.appendChild(card('Draper models lean on API counts', 'Mean importance, S1 tree models (Sec. 4.5).', hbars({
      cats: ['memcpy_calls', 'array_access', 'sizeof_usage', 'sprintf_calls', 'strcpy_calls'],
      series: [{ name: 'importance', cls: 'c-amber', vals: [.181, .104, .087, .073, .058] }], max: .2, fmt: f3
    })));
    p.appendChild(rel);
    p.appendChild(note('A model that relies on size in one dataset and on API counts in the other transfers poorly. These are supported explanations, not proven causes: the study is observational.'));

    p.appendChild(card('Tree models under the source-threshold protocol (Table 15)',
      'Split S1, no target labels. Not comparable with the logistic-regression numbers above (different model family, split and threshold protocol).',
      hbars({
        cats: ['Random forest', 'Extra trees', 'XGBoost'],
        series: [
          { name: 'Big-Vul → Draper', cls: 'c-risk', vals: [.1054, .1497, .1142] },
          { name: 'Draper → Big-Vul', cls: 'c-safe', vals: [.1818, .1992, .2500] }
        ], max: .5, fmt: f4
      })));
  })();

  /* ====================================================================
     TAB 3: BoundsFeat
     ==================================================================== */
  (function () {
    var p = panel('bounds');
    p.appendChild(note('BoundsFeat is the paper’s new extractor: 16 regular-expression features about capacity, length argument, loops and guards (13 retained). It has a lower in-domain ceiling but loses much less when a model leaves its training dataset.'));

    // Table 25 (unified transfer). order: [25, B13, 25+B13] x [LR, ET, XGB]
    var T = {
      bd: {
        src: { LR: [.2001, .3032, .2282], ET: [.1079, .2762, .1287], XGB: [.1054, .3069, .1099] },
        cal: { LR: [.2107, .3491, .2312], ET: [.1301, .3084, .1400], XGB: [.1160, .3149, .1151] },
        loss: { LR: [51.5, 25.5, 48.9], ET: [76.2, 32.2, 73.0], XGB: [76.7, 24.9, 77.0] }
      },
      db: {
        src: { LR: [.2760, .2205, .2715], ET: [.1576, .2073, .1602], XGB: [.1298, .2028, .1567] },
        cal: { LR: [.2570, .2277, .2823], ET: [.2333, .2282, .2368], XGB: [.2126, .2284, .2201] },
        loss: { LR: [-5.3, 1.7, -3.7], ET: [13.4, -3.9, 14.9], XGB: [17.2, -0.2, 21.2] }
      }
    };
    var state = { dir: 'bd', met: 'cal' };
    var chartBox = h('div');
    function draw() {
      var d = T[state.dir][state.met], isLoss = state.met === 'loss';
      chartBox.innerHTML = '';
      chartBox.appendChild(hbars({
        cats: ['25 features', 'BoundsFeat (13)', '25 + BoundsFeat'],
        series: [
          { name: 'Logistic regression', cls: 'c-blue', vals: d.LR },
          { name: 'Extra trees', cls: 'c-amber', vals: d.ET },
          { name: 'XGBoost', cls: 'c-safe', vals: d.XGB }
        ],
        max: isLoss ? 80 : .4,
        fmt: isLoss ? pct : f4
      }));
      chartBox.appendChild(note(isLoss
        ? 'Relative F1 loss against the in-domain F1 of the same feature set and model on the target (source-threshold protocol). Negative values are gains. Lower is better.'
        : 'Target-set F1. Higher is better.'));
    }
    var ctl = h('div', 'rt-head');
    ctl.appendChild(h('h3', '', 'Transfer under one protocol (Table 25)'));
    var ctlBox = h('div', 'rt-ctl');
    ctlBox.appendChild(seg([['bd', 'Big-Vul → Draper'], ['db', 'Draper → Big-Vul']], 'bd', function (v) { state.dir = v; draw(); }));
    ctlBox.appendChild(seg([['cal', 'F1 (target-calibrated)'], ['src', 'F1 (source threshold)'], ['loss', 'Relative loss']], 'cal', function (v) { state.met = v; draw(); }));
    ctl.appendChild(ctlBox);
    p.appendChild(ctl);
    p.appendChild(chartBox);
    draw();
    p.appendChild(note('Concatenating BoundsFeat with the 25 features removes the benefit, because the size features dominate again. From Draper to Big-Vul the threshold, not the feature set, governs the result.', true));
  })();

  /* Tab 3 continued */
  (function () {
    var p = panel('bounds');
    // Table 23 heatmap
    var rows = [
      ['25', 'LR', .2622, .2064, .4127, .2942], ['25', 'RF', .1652, .1322, .4536, .3477], ['25', 'ET', .1819, .1290, .4536, .3441], ['25', 'XGBoost', .1567, .1583, .4525, .3367],
      ['B13', 'LR', .2242, .1415, .4071, .2430], ['B13', 'RF', .1900, .1149, .4014, .2560], ['B13', 'ET', .1995, .1481, .4074, .2548], ['B13', 'XGBoost', .2024, .1423, .4088, .2622],
      ['25 + B13', 'LR', .2619, .2125, .4467, .3141], ['25 + B13', 'RF', .1705, .1370, .4774, .3605], ['25 + B13', 'ET', .1883, .1313, .4769, .3513], ['25 + B13', 'XGBoost', .1988, .1604, .4775, .3558]
    ];
    var colMax = [2, 3, 4, 5].map(function (c) { return Math.max.apply(null, rows.map(function (r) { return r[c]; })); });
    var hm = h('table', 'rt-table rt-heat');
    hm.innerHTML = '<thead><tr><th>Features</th><th>Model</th><th>Big-Vul F1</th><th>Big-Vul AP</th><th>Draper F1</th><th>Draper AP</th></tr></thead><tbody>' +
      rows.map(function (r) {
        return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td>' + [2, 3, 4, 5].map(function (c, i) {
          return '<td style="background:rgba(56,189,248,' + (0.08 + 0.5 * r[c] / colMax[i]).toFixed(2) + ')">' + f4(r[c]) + '</td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody>';
    var hs = h('div', 'rt-scroll'); hs.appendChild(hm);
    p.appendChild(card('In-domain, same split and protocol (Table 23)',
      'Adding BoundsFeat to the 25 features significantly improves F1 on Draper (+0.024 to +0.034) but gives no significant gain on Big-Vul.', hs));

    p.appendChild(card('Which part carries the signal? (Table 26, F1)',
      'Write-pattern features keep most of the signal and of the transfer benefit. Capacity features are sparse and weak alone.',
      table(['Feature set', 'Model', 'Big-Vul in-domain', 'Draper in-domain', 'Big-Vul → Draper', 'Draper → Big-Vul'], [
        ['All 13', 'LR', '0.2242', '0.4071', '0.3032 / 0.3491', '0.2205 / 0.2277'],
        ['Capacity (6)', 'LR', '0.1508', '0.2892', '0.2838 / 0.2839', '0.1553 / 0.1553'],
        ['Write pattern (7)', 'LR', '0.2189', '0.3846', '0.3276 / 0.3292', '0.2072 / 0.2189'],
        ['All 13', 'ET', '0.1977', '0.4062', '0.3000 / 0.3086', '0.2066 / 0.2281'],
        ['Capacity (6)', 'ET', '0.1272', '0.2887', '0.2404 / 0.2705', '0.1447 / 0.1553'],
        ['Write pattern (7)', 'ET', '0.1863', '0.3853', '0.2754 / 0.3149', '0.2043 / 0.2197']
      ])));

    p.appendChild(card('How often do BoundsFeat features fire? (Table 18)',
      'Share of functions with a non-zero value, class-balanced Big-Vul sample (250 per class). Capacity evidence is rare in real code.',
      hbars({
        cats: ['b_copy_calls', 'b_len_variable', 'b_array_write_loops', 'b_unchecked_copy', 'b_fixed_arrays', 'b_unbounded_calls', 'b_len_sizeof_dest', 'b_literal_len_within', 'b_max_len_to_cap_ratio'],
        series: [
          { name: 'Non-vulnerable', cls: 'c-blue', vals: [10.0, 10.0, 2.8, 5.2, 1.2, 0.0, 0.0, 0.0, 0.0] },
          { name: 'Vulnerable', cls: 'c-risk', vals: [72.0, 57.2, 22.8, 16.8, 12.8, 6.8, 6.4, 1.2, 0.7] }
        ], max: 80, fmt: function (v) { return v.toFixed(1) + '%'; }
      })));

    p.appendChild(card('Shift-aware pruning: a negative result (Table 22)',
      'Removing the most-shifted features changes nothing in-domain, because the features that shift most also carry the signal.',
      table(['Dataset', 'Baseline F1 (13)', 'Pruned F1', 'Removed'], [
        ['Big-Vul', '0.2138', '0.2118', 'b_copy_calls, b_unchecked_copy'],
        ['Draper', '0.4098', '0.4096', 'b_copy_calls']
      ])));
  })();

  /* ====================================================================
     TAB 4: CodeBERT
     ==================================================================== */
  (function () {
    var p = panel('codebert');
    p.appendChild(kpis([
      ['0.627', 'CodeBERT F1 on Big-Vul (95% CI 0.491 to 0.780)'],
      ['0.030 to 0.110', 'CodeBERT F1 when transferred to Draper'],
      ['0.514', 'CodeBERT F1 on Draper, trained on only 5% of the data']
    ]));

    var M = [
      { n: 'CodeBERT', cls: 'c-amber', bv: .6266, cal: .1100, src: .0300 },
      { n: 'LR, 25 features', cls: 'c-blue', bv: .2622, cal: .1981, src: .1869 },
      { n: 'LR, BoundsFeat', cls: 'c-safe', bv: .2242, cal: .3550, src: .3060 },
      { n: 'LR, 25 + BoundsFeat', cls: 'c-mute', bv: .2619, cal: .2167, src: .2112 }
    ];
    var box = h('div');
    function nudge(ys) {
      var idx = ys.map(function (v, i) { return i; }).sort(function (a, b) { return ys[a] - ys[b]; }), out = ys.slice();
      for (var i = 1; i < idx.length; i++) if (out[idx[i]] - out[idx[i - 1]] < 15) out[idx[i]] = out[idx[i - 1]] + 15;
      return out;
    }
    function draw(prot) {
      var W = 620, H = 330, xL = 200, xR = 430, top = 30, bot = 290, max = .7;
      var Y = function (v) { return bot - (bot - top) * v / max; };
      var svg = sv('svg', { viewBox: '0 0 ' + W + ' ' + H, role: 'img', 'aria-label': 'Slope chart: F1 on Big-Vul in-domain against F1 after transfer to Draper', class: 'rt-slope' });
      [0, .2, .4, .6].forEach(function (t) {
        svg.appendChild(sv('line', { x1: xL - 30, x2: xR + 30, y1: Y(t), y2: Y(t), class: 'sl-grid' }));
        svg.appendChild(sv('text', { x: xL - 38, y: Y(t) + 4, 'text-anchor': 'end', class: 'sl-tx' }, t.toFixed(1)));
      });
      svg.appendChild(sv('text', { x: xL, y: 16, 'text-anchor': 'middle', class: 'sl-hd' }, 'Big-Vul test (in-domain)'));
      svg.appendChild(sv('text', { x: xR, y: 16, 'text-anchor': 'middle', class: 'sl-hd' }, 'Big-Vul → Draper (transfer)'));
      var yl = M.map(function (m) { return Y(m.bv); }), yr = M.map(function (m) { return Y(m[prot]); });
      var tl = nudge(yl), tr = nudge(yr);
      M.forEach(function (m, i) {
        svg.appendChild(sv('line', { x1: xL, y1: yl[i], x2: xR, y2: yr[i], class: 'sl-line ' + m.cls }));
        svg.appendChild(sv('circle', { cx: xL, cy: yl[i], r: 5, class: 'sl-dot ' + m.cls }));
        svg.appendChild(sv('circle', { cx: xR, cy: yr[i], r: 5, class: 'sl-dot ' + m.cls }));
        svg.appendChild(sv('text', { x: xL - 12, y: tl[i] + 4, 'text-anchor': 'end', class: 'sl-lb' }, m.n + '  ' + f3(m.bv)));
        svg.appendChild(sv('text', { x: xR + 12, y: tr[i] + 4, class: 'sl-lb' }, f3(m[prot])));
      });
      box.innerHTML = '';
      box.appendChild(svg);
    }
    var head = h('div', 'rt-head');
    head.appendChild(h('h3', '', 'The best model in-domain is the worst out of domain'));
    head.appendChild(seg([['cal', 'Target-calibrated threshold'], ['src', 'Source threshold']], 'cal', draw));
    p.appendChild(head);
    p.appendChild(box);
    draw('cal');
    p.appendChild(note('Table 29. Transfer on a 20,000-function Draper test subsample. CodeBERT AP after transfer is 0.055, only 1.4 times the prevalence.'));

    p.appendChild(card('Draper in-domain (Table 30, full test set)',
      'CodeBERT was trained on a 50,000-function subset (5% of the training set). It is only moderately better than the best feature-based model.',
      hbars({
        cats: ['CodeBERT (single run, 5% data)', '25 + BoundsFeat, XGBoost', '25 features, random forest', 'BoundsFeat (13), XGBoost'],
        series: [{ name: 'F1', cls: 'c-amber', vals: [.5144, .4775, .4536, .4088] }], max: .7, fmt: f4
      })));
    p.appendChild(note('Limits: one training run per dataset, 384-token truncation, transfer in one direction only (Big-Vul to Draper). The size of the Big-Vul advantage agrees with reports that Big-Vul scores are inflated for models that read the code, but this paper did not test that explanation.', true));
  })();

  /* ====================================================================
     TAB 5: Juliet
     ==================================================================== */
  (function () {
    var p = panel('juliet');
    p.appendChild(card('Unseen-variant test: what perfect scores really mean (Table 7)',
      'Held-out control-flow variants, 384 samples. The rule "overflow_margin < 0" ties with the best model.',
      hbars({
        cats: ['Structural-only RF', 'Operation-aware RF', 'Rule: overflow_margin < 0', 'Flawfinder', 'Hybrid OR', 'Hybrid AND'],
        series: [
          { name: 'Precision', cls: 'c-blue', vals: [100, 100, 100, 65.22, 66.67, 100] },
          { name: 'Recall', cls: 'c-amber', vals: [87.5, 100, 100, 93.75, 100, 93.75] },
          { name: 'F1', cls: 'c-safe', vals: [93.33, 100, 100, 76.92, 80.00, 96.77] }
        ], max: 100, fmt: function (v) { return v.toFixed(1) + '%'; }
      })));
    p.appendChild(card('What separates Bad from Good samples (Table 8)', '912 samples each. Every number is a construction artefact, not vulnerability knowledge.',
      table(['Quantity', 'Good', 'Bad'], [
        ['Source elements written', '49', '99'],
        ['overflow_margin', '+1', '−49'],
        ['write_to_capacity_ratio', '0.98', '1.98'],
        ['Mean code_length (characters)', '1,061.8', '714.3'],
        ['Mean line_count', '33.6', '20.6'],
        ['Mean function_calls', '11.5', '6.9']
      ])));
    p.appendChild(note('Cppcheck reported no finding at all on the 1,344 files. Flawfinder reported 7,842 findings, many unrelated to overflows. A pilot with Qwen2.5-Coder-1.5B labelled only 1 of 18 Bad samples as vulnerable (36 samples in total, exploratory only). Juliet scores check that a pipeline works. They are not evidence of detection ability.', true));
  })();

  /* ====================================================================
     TAB 6: Errors
     ==================================================================== */
  (function () {
    var p = panel('errors');
    p.appendChild(kpis([
      ['515', 'false positives (LR, Big-Vul test)'],
      ['89', 'false negatives'],
      ['≈ 4×', 'larger: median false positive vs false negative']
    ]));

    var two = h('div', 'rt-two');
    two.appendChild(card('Errors cluster at the threshold (Fig. 16)',
      'Count of errors by predicted probability band. Shifting the threshold trades one error type for the other.',
      hbars({
        cats: ['0.2 to 0.4', '0.4 to 0.6', '0.6 to 0.8', '0.8 to 1.0'],
        series: [
          { name: 'False positives', cls: 'c-risk', vals: [0, 364, 101, 50] },
          { name: 'False negatives', cls: 'c-safe', vals: [38, 51, 0, 0] }
        ], max: 400, fmt: function (v) { return String(v); }
      })));

    var cm = h('div', 'rt-cm');
    cm.innerHTML =
      '<div></div><div class="h">Predicted safe</div><div class="h">Predicted vulnerable</div>' +
      '<div class="h">Actually safe</div><div class="c ok"><b>1,957</b><span>true negatives</span></div><div class="c bad"><b>515</b><span>false positives</span></div>' +
      '<div class="h">Actually vulnerable</div><div class="c bad"><b>89</b><span>false negatives</span></div><div class="c ok"><b>127</b><span>true positives</span></div>';
    two.appendChild(card('Confusion matrix (Table 9)', 'Logistic regression, threshold 0.4664, 2,688 test functions.', cm));
    p.appendChild(two);

    var rows = [['code_length', 1636, 411], ['line_count', 57, 14], ['token_count', 161, 37], ['identifier_count', 149, 36], ['function_calls', 23, 6], ['pointer_indicators', 10, 3], ['conditions', 6, 1]]
      .map(function (r) { return [r[0], r[1].toLocaleString('en-US'), r[2].toLocaleString('en-US'), (r[1] / r[2]).toFixed(1) + '×']; });
    p.appendChild(card('Median feature values of the errors (Table 17)',
      'The model treats size and complexity as evidence of vulnerability: it flags large functions and misses small vulnerable ones.',
      table(['Feature', 'False positives (n=515)', 'False negatives (n=89)', 'Ratio'], rows)));

    var aud = h('div', 'rt-two');
    aud.appendChild(card('Label audit', 'How Big-Vul labels are built (Sec. 4.6).', kpis([
      ['51 of 56', 'CVEs behind sampled errors contain both classes (91.07%)'],
      ['54 of 62', 'test CVEs contain both classes']
    ])));
    aud.appendChild(card('What the patches change', 'Patch-pair inspection of five confidently missed vulnerabilities.', h('p', 'rt-cap',
      'CVE-2017-7586: the fix replaced a bound check with writes into a dynamically sized buffer.<br>' +
      'CVE-2016-9601: the fix changed signed to unsigned 32-bit parameters.<br>' +
      'CVE-2015-3835: the fix removed an empty body, likely a labelling artefact.<br>' +
      'Across 125 feature comparisons only 29 values changed.')));
    p.appendChild(aud);
    p.appendChild(note('Mixed positive and negative functions inside one CVE follow from how Big-Vul is built (functions modified by the fixing commit are positive). They do not by themselves show label noise, and no sample-level manual verification was carried out. The security-relevant change (a bound, a type, a buffer size) is not represented by any of the 25 features.', true));
  })();

  activate('indomain');
})();