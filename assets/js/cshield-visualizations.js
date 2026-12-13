/* ============================================================
   C-SHIELD | ADVANCED CYBERSECURITY VISUALIZATION ENGINE
   Professional Research Dashboard
   SVG-based | Responsive | Actual scan data only
   ============================================================ */

(function () {
  "use strict";

  const C = {
    bg: "#0b1220",
    panel: "#111c2e",
    border: "#263750",
    text: "#edf4ff",
    muted: "#91a4bd",
    red: "#ff647c",
    orange: "#ffad66",
    yellow: "#f4d477",
    cyan: "#4dd8e8",
    blue: "#65a9ff",
    purple: "#ad91ff",
    green: "#52d6a0"
  };

  const SVG = "http://www.w3.org/2000/svg";

  function node(tag, attrs = {}, content = "") {
    const e = document.createElementNS(SVG, tag);
    Object.entries(attrs).forEach(([k, v]) =>
      e.setAttribute(k, String(v))
    );
    if (content !== "") e.textContent = content;
    return e;
  }

  function html(tag, className, content) {
    const e = document.createElement(tag);
    if (className) e.className = className;
    if (content !== undefined) e.textContent = content;
    return e;
  }

  function svgBox(viewBox, label) {
    return node("svg", {
      viewBox,
      role: "img",
      "aria-label": label,
      preserveAspectRatio: "xMidYMid meet"
    });
  }

  function card(number, title, subtitle, className = "") {
    const box = html("section", "cs-viz-card " + className);
    const header = html("div", "cs-viz-heading");

    const index = html("span", "cs-viz-index", number);
    const titleBox = html("div", "cs-viz-title-wrap");
    titleBox.append(
      html("h3", "cs-viz-title", title),
      html("p", "cs-viz-subtitle", subtitle)
    );

    header.append(index, titleBox);
    box.appendChild(header);

    return box;
  }

  function format(n, digits = 3) {
    return Number(n).toFixed(digits);
  }

  function normalizeFinding(f) {
    const rawSeverity = String(
      f.severity || f.s || ""
    ).toLowerCase();

    let severity = rawSeverity;

    if (rawSeverity === "h" || rawSeverity.includes("high")) {
      severity = "high";
    } else if (
      rawSeverity === "m" ||
      rawSeverity.includes("medium")
    ) {
      severity = "medium";
    } else if (
      rawSeverity === "l" ||
      rawSeverity.includes("low")
    ) {
      severity = "low";
    }

    return {
      severity,
      pattern: String(
        f.pattern || f.name || f.t || f.id || "Unknown pattern"
      ),
      line: Number(f.line ?? f.n ?? 0)
    };
  }

  function legend(items) {
    const box = html("div", "cs-viz-legend");

    items.forEach(item => {
      const entry = html("span", "cs-viz-legend-item");
      const dot = html("i", "cs-viz-dot");
      dot.style.background = item.color;
      entry.append(dot, document.createTextNode(item.label));
      box.appendChild(entry);
    });

    return box;
  }

  /* ----------------------------------------------------------
     1. MODEL SCORE | RADIAL INSTRUMENT
     ---------------------------------------------------------- */

  function gauge(score, threshold) {
    const svg = svgBox("0 0 460 300", "Model prediction score gauge");

    const cx = 230;
    const cy = 195;
    const r = 125;
    const circumference = Math.PI * r;
    const clamped = Math.max(0, Math.min(1, score));
    const t = Math.max(0, Math.min(1, threshold));

    svg.appendChild(node("path", {
      d: `M ${cx-r} ${cy} A ${r} ${r} 0 0 1 ${cx+r} ${cy}`,
      fill: "none",
      stroke: "#26364d",
      "stroke-width": 19,
      "stroke-linecap": "round"
    }));

    svg.appendChild(node("path", {
      d: `M ${cx-r} ${cy} A ${r} ${r} 0 0 1 ${cx+r} ${cy}`,
      fill: "none",
      stroke: clamped >= t ? C.red : C.cyan,
      "stroke-width": 19,
      "stroke-linecap": "round",
      "stroke-dasharray": `${circumference * clamped} ${circumference}`,
      style: "filter:drop-shadow(0 0 7px " +
        (clamped >= t ? C.red : C.cyan) + ")"
    }));

    const angle = Math.PI - Math.PI * t;
    const tx = cx + r * Math.cos(angle);
    const ty = cy - r * Math.sin(angle);

    svg.appendChild(node("line", {
      x1: tx,
      y1: ty - 16,
      x2: tx,
      y2: ty + 16,
      stroke: C.yellow,
      "stroke-width": 3,
      "stroke-linecap": "round"
    }));

    svg.appendChild(node("text", {
      x: cx,
      y: 130,
      "text-anchor": "middle",
      fill: C.text,
      "font-size": 49,
      "font-weight": 750
    }, format(clamped, 4)));

    svg.appendChild(node("text", {
      x: cx,
      y: 157,
      "text-anchor": "middle",
      fill: C.muted,
      "font-size": 12
    }, "LOGISTIC REGRESSION SCORE"));

    svg.appendChild(node("text", {
      x: cx-r,
      y: 225,
      "text-anchor": "middle",
      fill: C.muted,
      "font-size": 12
    }, "0.00"));

    svg.appendChild(node("text", {
      x: cx+r,
      y: 225,
      "text-anchor": "middle",
      fill: C.muted,
      "font-size": 12
    }, "1.00"));

    svg.appendChild(node("text", {
      x: cx,
      y: 265,
      "text-anchor": "middle",
      fill: C.yellow,
      "font-size": 13
    }, "Decision threshold: " + format(t, 4)));

    return svg;
  }

  /* ----------------------------------------------------------
     2. FEATURE CONTRIBUTION | DIVERGING BAR CHART
     ---------------------------------------------------------- */
  function featureChart(features) {
    const data = features
      .filter(x => Number.isFinite(Number(x.contribution)))
      .slice()
      .sort((a, b) =>
        Math.abs(b.contribution) - Math.abs(a.contribution)
      )
      .slice(0, 15);

    const row = 39;
    const height = Math.max(180, data.length * row + 70);
    const width = 1000;
    const center = 520;
    const max = Math.max(
      ...data.map(x => Math.abs(x.contribution)),
      0.000001
    );

    const svg = svgBox(
      `0 0 ${width} ${height}`,
      "Top feature contributions"
    );

    svg.appendChild(node("line", {
      x1: center,
      x2: center,
      y1: 35,
      y2: height - 20,
      stroke: "#52647d",
      "stroke-width": 2
    }));

    svg.appendChild(node("text", {
      x: 285, y: 20,
      fill: C.blue,
      "text-anchor": "middle",
      "font-size": 12
    }, "← PUSHES TOWARD NON-VULNERABLE"));

    svg.appendChild(node("text", {
      x: 755, y: 20,
      fill: C.red,
      "text-anchor": "middle",
      "font-size": 12
    }, "PUSHES TOWARD VULNERABLE →"));

    data.forEach((item, i) => {
      const y = 43 + i * row;
      const value = Number(item.contribution);
      const bar = 205 * Math.abs(value) / max;
      const positive = value >= 0;

      svg.appendChild(node("text", {
        x: 5,
        y: y + 17,
        fill: C.text,
        "font-size": 12
      }, item.name));

      svg.appendChild(node("rect", {
        x: positive ? center : center - bar,
        y: y,
        width: Math.max(bar, 1),
        height: 23,
        rx: 5,
        fill: positive ? C.red : C.blue,
        opacity: 0.9
      }));

      svg.appendChild(node("text", {
        x: positive ? center + bar + 8 : center - bar - 8,
        y: y + 17,
        fill: C.text,
        "font-size": 11,
        "text-anchor": positive ? "start" : "end"
      }, format(value, 4)));
    });

    return svg;
  }

  /* ----------------------------------------------------------
     3. SEVERITY | DONUT CHART
     ---------------------------------------------------------- */

  function donut(findings) {
    const counts = {
      high: findings.filter(f => f.severity === "high").length,
      medium: findings.filter(f => f.severity === "medium").length,
      low: findings.filter(f => f.severity === "low").length
    };

    const total = findings.length;
    const svg = svgBox("0 0 440 300", "Finding severity donut chart");

    const values = [
      { key: "high", color: C.red },
      { key: "medium", color: C.orange },
      { key: "low", color: C.cyan }
    ];

    const cx = 220;
    const cy = 135;
    const radius = 85;
    const circumference = 2 * Math.PI * radius;

    svg.appendChild(node("circle", {
      cx, cy, r: radius,
      fill: "none",
      stroke: "#26364d",
      "stroke-width": 25
    }));

    let offset = 0;

    values.forEach(v => {
      const value = counts[v.key];

      if (!value || !total) return;

      const length = circumference * value / total;

      svg.appendChild(node("circle", {
        cx, cy, r: radius,
        fill: "none",
        stroke: v.color,
        "stroke-width": 25,
        "stroke-dasharray": `${length} ${circumference}`,
        "stroke-dashoffset": -offset,
        transform: `rotate(-90 ${cx} ${cy})`
      }));

      offset += length;
    });

    svg.appendChild(node("text", {
      x: cx,
      y: cy - 4,
      "text-anchor": "middle",
      fill: C.text,
      "font-size": 39,
      "font-weight": 750
    }, String(total)));

    svg.appendChild(node("text", {
      x: cx,
      y: cy + 20,
      "text-anchor": "middle",
      fill: C.muted,
      "font-size": 12
    }, "TOTAL FINDINGS"));

    const legendItems = [
      ["HIGH", counts.high, C.red],
      ["MEDIUM", counts.medium, C.orange],
      ["LOW", counts.low, C.cyan]
    ];

    legendItems.forEach((item, i) => {
      const y = 248 + i * 17;
      svg.appendChild(node("circle", {
        cx: 112, cy: y - 4, r: 4, fill: item[2]
      }));

      svg.appendChild(node("text", {
        x: 124, y,
        fill: C.muted,
        "font-size": 11
      }, `${item[0]}  ${item[1]}`));
    });

    return svg;
  }
  /* ----------------------------------------------------------
     4. PATTERN FREQUENCY | HORIZONTAL RANKING
     ---------------------------------------------------------- */

  function patternsChart(findings) {
    const counts = {};

    findings.forEach(f => {
      counts[f.pattern] = (counts[f.pattern] || 0) + 1;
    });

    const rows = Object.entries(counts)
      .sort((a, b) => b[1] - a[1]);

    if (!rows.length) return null;

    const width = 900;
    const row = 45;
    const height = rows.length * row + 35;
    const max = Math.max(...rows.map(x => x[1]), 1);

    const svg = svgBox(
      `0 0 ${width} ${height}`,
      "Vulnerability pattern frequency ranking"
    );

    rows.forEach(([name, count], i) => {
      const y = 15 + i * row;
      const barWidth = 540 * count / max;

      svg.appendChild(node("text", {
        x: 5, y: y + 19,
        fill: C.text,
        "font-size": 13
      }, name));

      svg.appendChild(node("rect", {
        x: 290, y,
        width: 540,
        height: 25,
        rx: 6,
        fill: "#26364d"
      }));

      svg.appendChild(node("rect", {
        x: 290, y,
        width: Math.max(barWidth, 2),
        height: 25,
        rx: 6,
        fill: C.purple
      }));

      svg.appendChild(node("text", {
        x: 850,
        y: y + 19,
        fill: C.text,
        "font-size": 13
      }, String(count)));
    });

    return svg;
  }

  /* ----------------------------------------------------------
     5. SOURCE LINE MAP | DENSITY TIMELINE
     ---------------------------------------------------------- */

  function lineMap(findings, totalLines) {
    const counts = {};

    findings.forEach(f => {
      if (f.line > 0) {
        counts[f.line] = (counts[f.line] || 0) + 1;
      }
    });

    const entries = Object.entries(counts)
      .map(([line, count]) => ({
        line: Number(line),
        count
      }))
      .sort((a, b) => a.line - b.line);

    const width = 1000;
    const height = 240;
    const left = 65;
    const right = 30;
    const top = 30;
    const bottom = 55;
    const plotWidth = width - left - right;
    const plotHeight = height - top - bottom;

    const svg = svgBox(
      `0 0 ${width} ${height}`,
      "Source code finding distribution"
    );

    [0, 0.5, 1].forEach(v => {
      const y = top + plotHeight * v;

      svg.appendChild(node("line", {
        x1: left,
        x2: width - right,
        y1: y,
        y2: y,
        stroke: "#26364d",
        "stroke-dasharray": "4 5"
      }));
    });

    const max = Math.max(...entries.map(x => x.count), 1);

    entries.forEach(entry => {
      const x = left +
        plotWidth * (entry.line - 1) /
        Math.max(totalLines - 1, 1);

      const barHeight = plotHeight * entry.count / max;

      const color =
        entry.count >= 3 ? C.red :
        entry.count === 2 ? C.orange : C.cyan;

      svg.appendChild(node("rect", {
        x: x - 5,
        y: top + plotHeight - barHeight,
        width: 10,
        height: barHeight,
        rx: 4,
        fill: color
      }));

      svg.appendChild(node("circle", {
        cx: x,
        cy: top + plotHeight - barHeight,
        r: 3,
        fill: color
      }));
    });

    svg.appendChild(node("text", {
      x: left,
      y: height - 20,
      fill: C.muted,
      "font-size": 12
    }, "LINE 1"));

    svg.appendChild(node("text", {
      x: width - right,
      y: height - 20,
      fill: C.muted,
      "font-size": 12,
      "text-anchor": "end"
    }, "LINE " + totalLines));

    return svg;
  }

  /* ----------------------------------------------------------
     6. KPI SUMMARY
     ---------------------------------------------------------- */

  function summary(data, findings) {
    const box = html("div", "cs-viz-summary");

    const high = findings.filter(x => x.severity === "high").length;
    const medium = findings.filter(x => x.severity === "medium").length;
    const low = findings.filter(x => x.severity === "low").length;

    const metrics = [
      {
        label: "TOTAL FINDINGS",
        value: findings.length,
        color: C.red
      },
      {
        label: "HIGH SEVERITY",
        value: high,
        color: C.orange
      },
      {
        label: "MEDIUM SEVERITY",
        value: medium,
        color: C.yellow
      },
      {
        label: "SOURCE LINES",
        value: data.totalLines,
        color: C.cyan
      }
    ];

    metrics.forEach(m => {
      const item = html("div", "cs-viz-metric");
      item.style.setProperty("--metric-color", m.color);

      item.append(
        html("span", "cs-viz-metric-label", m.label),
        html("strong", "cs-viz-metric-value", String(m.value))
      );

      box.appendChild(item);
    });

    return box;
  }
  const GROUPS = {
    "Size and complexity": ["code_length","line_count","token_count","identifier_count","numeric_constant_count"],
    "Control flow": ["loops","conditions","function_definitions","function_calls"],
    "Memory and pointers": ["pointer_indicators","array_access","sizeof_usage","malloc_calls","calloc_calls","realloc_calls","free_calls","memset_calls"],
    "Copy and string APIs": ["memcpy_calls","memmove_calls","strcpy_calls","strncpy_calls","strcat_calls","strncat_calls","sprintf_calls","snprintf_calls"]
  };

  function logit(p) { const q = Math.min(Math.max(p, 1e-6), 1 - 1e-6); return Math.log(q / (1 - q)); }
  function sigmoid(z) { return 1 / (1 + Math.exp(-z)); }
  function nice(v) { const a = Math.abs(v); return (a >= 100 ? v.toFixed(0) : a >= 10 ? v.toFixed(1) : v.toFixed(2)); }

  function sigmoidChart(score, threshold) {
    const W = 460, H = 300, L = 46, R = 18, T = 20, B = 46;
    const svg = svgBox(`0 0 ${W} ${H}`, "Logistic curve with the scanned code marked");
    const zMin = -6, zMax = 6;
    const X = z => L + (W - L - R) * (z - zMin) / (zMax - zMin);
    const Y = p => H - B - (H - B - T) * p;
    const z0 = Math.max(zMin, Math.min(zMax, logit(score)));
    const zt = logit(threshold);
    svg.appendChild(node("rect", { x: X(zt), y: T, width: X(zMax) - X(zt), height: H - B - T, fill: C.red, opacity: 0.07 }));
    [0, 0.25, 0.5, 0.75, 1].forEach(p => {
      svg.appendChild(node("line", { x1: L, x2: W - R, y1: Y(p), y2: Y(p), stroke: "#26364d", "stroke-width": 1 }));
      svg.appendChild(node("text", { x: L - 8, y: Y(p) + 4, "text-anchor": "end", fill: C.muted, "font-size": 11 }, p.toFixed(2)));
    });
    [-6, -3, 0, 3, 6].forEach(z => {
      svg.appendChild(node("text", { x: X(z), y: H - B + 18, "text-anchor": "middle", fill: C.muted, "font-size": 11 }, String(z)));
    });
    svg.appendChild(node("text", { x: (L + W - R) / 2, y: H - 8, "text-anchor": "middle", fill: C.muted, "font-size": 11 },
      "LOGIT (weighted sum of standardized features)"));
    let d = "";
    for (let z = zMin; z <= zMax + 1e-9; z += 0.2) d += (d ? " L " : "M ") + X(z).toFixed(1) + " " + Y(sigmoid(z)).toFixed(1);
    svg.appendChild(node("path", { d, fill: "none", stroke: C.blue, "stroke-width": 3, "stroke-linecap": "round" }));
    svg.appendChild(node("line", { x1: L, x2: W - R, y1: Y(threshold), y2: Y(threshold), stroke: C.yellow, "stroke-width": 1.5, "stroke-dasharray": "5 4" }));
    svg.appendChild(node("text", { x: W - R, y: Y(threshold) - 6, "text-anchor": "end", fill: C.yellow, "font-size": 11 }, "threshold " + format(threshold, 4)));
    const flagged = score >= threshold;
    svg.appendChild(node("line", { x1: X(z0), x2: X(z0), y1: Y(score), y2: H - B, stroke: flagged ? C.red : C.cyan, "stroke-width": 1.5, "stroke-dasharray": "3 3" }));
    svg.appendChild(node("circle", { cx: X(z0), cy: Y(score), r: 8, fill: flagged ? C.red : C.cyan, stroke: "#0b1220", "stroke-width": 3 }));
    svg.appendChild(node("text", { x: X(z0), y: Y(score) - 14, "text-anchor": z0 > 3 ? "end" : "middle", fill: C.text, "font-size": 12, "font-weight": 700 },
      "this code " + format(score, 4)));
    return svg;
  }

  function waterfallChart(model) {
    const feats = model.features.filter(x => Number.isFinite(Number(x.contribution)))
      .slice().sort((a, b) => Math.abs(b.contribution) - Math.abs(a.contribution));
    const top = feats.slice(0, 6), rest = feats.slice(6);
    const restSum = rest.reduce((s, x) => s + Number(x.contribution), 0);
    const intercept = Number(model.intercept) || 0;
    const z = logit(model.score), zt = logit(model.threshold);
    const steps = [{ label: "intercept (bias)", delta: intercept }];
    top.forEach(x => steps.push({ label: x.name, delta: Number(x.contribution) }));
    if (rest.length) steps.push({ label: `other ${rest.length} features`, delta: restSum });
    let cum = 0;
    const rows = steps.map(s => { const from = cum; cum += s.delta; return { label: s.label, from, to: cum, delta: s.delta }; });
    rows.push({ label: "final logit", from: 0, to: cum, delta: cum, total: true });
    const vals = [0, zt, z].concat(rows.flatMap(r => [r.from, r.to]));
    let lo = Math.min(...vals), hi = Math.max(...vals);
    const pad = (hi - lo) * 0.08 || 0.5; lo -= pad; hi += pad;
    const W = 1000, rowH = 40, L = 215, R = 90, T = 38;
    const H = T + rows.length * rowH + 44;
    const svg = svgBox(`0 0 ${W} ${H}`, "Waterfall of how the model score is built");
    const X = v => L + (W - L - R) * (v - lo) / (hi - lo);
    for (let t = Math.ceil(lo); t <= Math.floor(hi); t++) {
      svg.appendChild(node("line", { x1: X(t), x2: X(t), y1: T - 8, y2: H - 30, stroke: t === 0 ? "#52647d" : "#1d2b40", "stroke-width": t === 0 ? 2 : 1 }));
      svg.appendChild(node("text", { x: X(t), y: H - 12, "text-anchor": "middle", fill: C.muted, "font-size": 11 }, String(t)));
    }
    svg.appendChild(node("line", { x1: X(zt), x2: X(zt), y1: T - 8, y2: H - 30, stroke: C.yellow, "stroke-width": 2, "stroke-dasharray": "6 5" }));
    svg.appendChild(node("text", { x: X(zt), y: 16, "text-anchor": "middle", fill: C.yellow, "font-size": 12 }, "decision threshold (logit " + nice(zt) + ")"));
    rows.forEach((r, i) => {
      const y = T + i * rowH, a = Math.min(r.from, r.to), b = Math.max(r.from, r.to);
      const color = r.total ? (r.to >= zt ? C.red : C.cyan) : (r.delta >= 0 ? C.red : C.blue);
      svg.appendChild(node("text", { x: L - 12, y: y + 22, "text-anchor": "end", fill: r.total ? C.text : C.muted, "font-size": 12, "font-weight": r.total ? 700 : 400 }, r.label));
      svg.appendChild(node("rect", { x: X(a), y: y + 6, width: Math.max(X(b) - X(a), 2), height: 24, rx: 5, fill: color, opacity: r.total ? 1 : 0.88 }));
      svg.appendChild(node("text", { x: X(b) + 8, y: y + 23, fill: C.text, "font-size": 11 }, (r.total ? "" : (r.delta >= 0 ? "+" : "")) + format(r.delta, 3)));
      if (i < rows.length - 2) svg.appendChild(node("line", { x1: X(r.to), x2: X(r.to), y1: y + 30, y2: y + rowH + 6, stroke: "#52647d", "stroke-width": 1, "stroke-dasharray": "2 3" }));
    });
    return svg;
  }

  function divergingBars(items, label) {
    const data = items.slice().sort((a, b) => Math.abs(b.value) - Math.abs(a.value));
    const row = 40, W = 520, center = 300, T = 34, H = T + data.length * row + 14;
    const max = Math.max(...data.map(x => Math.abs(x.value)), 1e-6);
    const svg = svgBox(`0 0 ${W} ${H}`, label);
    svg.appendChild(node("line", { x1: center, x2: center, y1: T - 8, y2: H - 8, stroke: "#52647d", "stroke-width": 2 }));
    svg.appendChild(node("text", { x: center - 8, y: 16, "text-anchor": "end", fill: C.blue, "font-size": 11 }, "← NON-VULNERABLE"));
    svg.appendChild(node("text", { x: center + 8, y: 16, fill: C.red, "font-size": 11 }, "VULNERABLE →"));
    data.forEach((it, i) => {
      const y = T + i * row, pos = it.value >= 0, len = 150 * Math.abs(it.value) / max;
      svg.appendChild(node("text", { x: 4, y: y + 21, fill: C.text, "font-size": 12 }, it.name));
      svg.appendChild(node("rect", { x: pos ? center : center - len, y: y + 6, width: Math.max(len, 1), height: 24, rx: 5, fill: pos ? C.red : C.blue, opacity: 0.9 }));
      svg.appendChild(node("text", { x: pos ? center + len + 7 : center - len - 7, y: y + 23, "text-anchor": pos ? "start" : "end", fill: C.text, "font-size": 11 }, format(it.value, 3)));
    });
    return svg;
  }
  function groupItems(features) {
    const byName = {};
    features.forEach(f => { byName[f.name] = Number(f.contribution) || 0; });
    return Object.keys(GROUPS).map(g => ({ name: g, value: GROUPS[g].reduce((s, n) => s + (byName[n] || 0), 0) }));
  }

  function zscoreChart(stats) {
    const data = stats.filter(s => Number.isFinite(s.z)).slice()
      .sort((a, b) => Math.abs(b.z) - Math.abs(a.z)).slice(0, 8);
    const W = 520, row = 38, T = 34, L = 150, R = 20, H = T + data.length * row + 30, lim = 6;
    const svg = svgBox(`0 0 ${W} ${H}`, "Feature values compared with the training data");
    const X = z => L + (W - L - R) * (Math.max(-lim, Math.min(lim, z)) + lim) / (2 * lim);
    [-6, -3, 0, 3, 6].forEach(t => {
      svg.appendChild(node("line", { x1: X(t), x2: X(t), y1: T - 8, y2: H - 28, stroke: t === 0 ? "#52647d" : "#1d2b40", "stroke-width": t === 0 ? 2 : 1 }));
      svg.appendChild(node("text", { x: X(t), y: H - 10, "text-anchor": "middle", fill: C.muted, "font-size": 11 }, (t > 0 ? "+" : "") + t + "σ"));
    });
    svg.appendChild(node("text", { x: L, y: 16, fill: C.muted, "font-size": 11 }, "STANDARD DEVIATIONS FROM THE TRAINING MEAN (Big-Vul)"));
    data.forEach((s, i) => {
      const y = T + i * row + 19, color = Math.abs(s.z) >= 3 ? C.orange : C.cyan;
      svg.appendChild(node("text", { x: 4, y: y + 4, fill: C.text, "font-size": 12 }, s.name));
      svg.appendChild(node("line", { x1: X(0), x2: X(s.z), y1: y, y2: y, stroke: color, "stroke-width": 3, "stroke-linecap": "round" }));
      const dot = node("circle", { cx: X(s.z), cy: y, r: 7, fill: color, stroke: "#0b1220", "stroke-width": 2 });
      dot.appendChild(node("title", {}, `${s.name}: value ${s.value}, training mean ${nice(s.mean)}, z = ${nice(s.z)}`));
      svg.appendChild(dot);
      svg.appendChild(node("text", { x: X(s.z) + (s.z >= 0 ? 12 : -12), y: y + 4, "text-anchor": s.z >= 0 ? "start" : "end", fill: C.muted, "font-size": 10 }, "value " + s.value));
    });
    return svg;
  }

  function annotatedSource(code, findings) {
    const lines = String(code).split(/\r\n|\r|\n/);
    const rank = { high: 3, medium: 2, low: 1 }, byLine = {};
    findings.forEach(f => { (byLine[f.line] = byLine[f.line] || []).push(f); });
    const box = html("div", "cs-viz-code");
    lines.forEach((text, i) => {
      const n = i + 1, hits = byLine[n] || [];
      const worst = hits.reduce((w, f) => (rank[f.severity] > rank[w] ? f.severity : w), "low");
      const row = html("div", "cs-viz-code-row" + (hits.length ? " cs-viz-hit cs-viz-hit-" + worst : ""));
      row.append(html("span", "cs-viz-code-no", String(n)), html("code", "cs-viz-code-text", text === "" ? " " : text));
      if (hits.length) {
        const tags = html("span", "cs-viz-code-tags");
        hits.forEach(h => tags.appendChild(html("em", "cs-viz-tag cs-viz-tag-" + h.severity, h.pattern)));
        row.appendChild(tags);
      }
      box.appendChild(row);
    });
    return box;
  }
  function verdict(data, findings) {
    const hasModel = data.model && Number.isFinite(Number(data.model.score));
    const modelFlag = hasModel && Number(data.model.score) >= Number(data.model.threshold);
    const ruleHigh = findings.filter(f => f.severity === "high").length, ruleAny = findings.length > 0;
    let kind = "safe", title, text;
    if (modelFlag && ruleAny) {
      kind = "danger"; title = "Review recommended";
      text = "The model score is above its threshold and " + findings.length + " rule pattern" + (findings.length === 1 ? "" : "s") + " matched" + (ruleHigh ? " (" + ruleHigh + " high severity)." : ".");
    } else if (modelFlag) {
      kind = "warn"; title = "Review suggested"; text = "The model score is above its threshold, but no rule pattern matched.";
    } else if (ruleAny) {
      kind = "warn"; title = "Review suggested";
      text = findings.length + " rule pattern" + (findings.length === 1 ? "" : "s") + " matched, while the model score stays below its threshold.";
    } else {
      title = "No signal raised";
      text = hasModel ? "Neither the model nor the rules raised a flag. This is not proof that the code is safe." : "No rule pattern matched. This is not proof that the code is safe.";
    }
    const box = html("div", "cs-viz-verdict cs-viz-verdict-" + kind);
    box.append(html("strong", "", title), html("span", "", text));
    return box;
  }

  /* ----------------------------------------------------------
     PUBLIC RENDER API
     ---------------------------------------------------------- */

  window.CShieldVisualizations = {
    render: function (data, root) {
      if (!root || !data) return;
      root.replaceChildren();

      const findings = (data.findings || []).map(normalizeFinding);
      const totalLines = Math.max(Number(data.totalLines) || 1, 1);
      const model = data.model &&
        Number.isFinite(Number(data.model.score)) &&
        Number.isFinite(Number(data.model.threshold)) ? data.model : null;

      const dashboard = html("div", "cs-viz-dashboard");
      const header = html("div", "cs-viz-dashboard-header");
      header.append(
        html("div", "cs-viz-eyebrow", "C-SHIELD / ANALYSIS REPORT"),
        html("h2", "cs-viz-main-title", "Security Intelligence Dashboard"),
        html("p", "cs-viz-main-subtitle", "Model prediction and rule-based screening for the pasted code.")
      );
      dashboard.append(header, verdict(data, findings), summary(data, findings));

      const grid = html("div", "cs-viz-grid");

      if (model) {
        const gaugeCard = card("01", "Model Score", "Logistic regression output against the decision threshold.");
        gaugeCard.appendChild(gauge(Number(model.score), Number(model.threshold)));
        gaugeCard.appendChild(html("div",
          Number(model.score) >= Number(model.threshold) ? "cs-viz-status cs-viz-danger" : "cs-viz-status cs-viz-safe",
          Number(model.score) >= Number(model.threshold) ? "ABOVE THRESHOLD · FLAGGED" : "BELOW THRESHOLD · NOT FLAGGED"));
        grid.appendChild(gaugeCard);

        const curveCard = card("02", "Position on the Logistic Curve", "Where this code falls between clearly safe and clearly flagged.");
        curveCard.appendChild(sigmoidChart(Number(model.score), Number(model.threshold)));
        curveCard.appendChild(html("p", "cs-viz-note",
          "The score is not a calibrated probability. On Big-Vul about four in five flagged functions were false alarms."));
        grid.appendChild(curveCard);
      }

      if (model && Array.isArray(model.features) && model.features.length) {
        const wf = card("03", "How the Score Is Built",
          "Starting from the intercept, each feature pushes the logit up (red) or down (blue).", "cs-viz-large");
        wf.appendChild(waterfallChart(model));
        wf.appendChild(legend([
          { label: "Pushes toward vulnerable", color: C.red },
          { label: "Pushes toward non-vulnerable", color: C.blue },
          { label: "Decision threshold", color: C.yellow }
        ]));
        grid.appendChild(wf);

        const gc = card("04", "Contribution by Feature Group", "Sum of the contributions inside each family of features.");
        gc.appendChild(divergingBars(groupItems(model.features), "Contribution by feature group"));
        grid.appendChild(gc);

        if (Array.isArray(model.stats) && model.stats.length) {
          const zc = card("05", "How Unusual Is This Code",
            "Feature values measured against the training-set mean. Beyond 3σ is unusual.");
          zc.appendChild(zscoreChart(model.stats));
          grid.appendChild(zc);
        }

        const fc = card("06", "Top Feature Contributions",
          "Standardized feature value multiplied by its trained coefficient.", "cs-viz-large");
        fc.appendChild(featureChart(model.features));
        fc.appendChild(legend([
          { label: "Positive contribution", color: C.red },
          { label: "Negative contribution", color: C.blue }
        ]));
        grid.appendChild(fc);
      }

      const sev = card("07", "Finding Severity Profile", "Distribution of rule-based pattern matches.");
      sev.appendChild(donut(findings));
      grid.appendChild(sev);

      const pat = card("08", "Vulnerability Pattern Ranking", "Most frequently matched rule-based patterns.");
      const patSvg = patternsChart(findings);
      pat.appendChild(patSvg || html("p", "cs-viz-empty", "No rule-based patterns detected."));
      grid.appendChild(pat);

      if (typeof data.code === "string" && data.code.length) {
        const src = card("09", "Annotated Source", "Your code with every rule match highlighted by severity.", "cs-viz-large");
        src.appendChild(annotatedSource(data.code, findings));
        grid.appendChild(src);
      }

      const lineCard = card("10", "Source Code Risk Distribution", "Where the rule-based matches sit across the file.", "cs-viz-large");
      lineCard.appendChild(lineMap(findings, totalLines));
      grid.appendChild(lineCard);

      dashboard.appendChild(grid);
      dashboard.appendChild(html("div", "cs-viz-footer",
        "C-SHIELD · Research visualization · Screening results are not a confirmed vulnerability report."));
      root.appendChild(dashboard);
    },

    clear: function (root) { if (root) root.replaceChildren(); }
  };

})();