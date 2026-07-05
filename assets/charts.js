/* ============================================================
   charts.js — 공용 예시 차트 렌더러 (전 일차 공통)
   HTML에 <figure class="chart-fig" data-chart="TYPE"><figcaption>…</figcaption></figure>
   를 두면, 이 스크립트가 해당 SVG를 그려 figcaption 앞에 삽입한다.
   순수 SVG 문자열 생성 + DOMContentLoaded 스캔. 대상이 없으면 no-op.
   위젯/데이터 로직과 무관 — 정적 예시 차트만 담당.
   ============================================================ */
(function () {
  "use strict";
  var C = { teal: "#0e7c86", td: "#0a5860", tl: "#d8ecee", amber: "#d98324",
    coral: "#c8553d", line: "#d9e2e2", ink: "#18272b", soft: "#4a5c61",
    faint: "#7c8c91", s2: "#eef3f3", warm: "#9a5a12" };

  function svg(w, h) { return '<svg viewBox="0 0 ' + w + ' ' + h + '" role="img" aria-hidden="true">'; }
  function line(x1, y1, x2, y2, st, sw, dash) {
    return '<line x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '" stroke="' + st +
      '" stroke-width="' + (sw || 1) + '"' + (dash ? ' stroke-dasharray="' + dash + '"' : '') + ' />';
  }
  function rect(x, y, w, h, f, st, sw, rx) {
    return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' +
      (st ? ' stroke="' + st + '" stroke-width="' + (sw || 1) + '"' : '') + (rx ? ' rx="' + rx + '"' : '') + ' />';
  }
  function txt(x, y, s, o) {
    o = o || {};
    return '<text x="' + x + '" y="' + y + '" fill="' + (o.f || C.soft) + '" font-size="' + (o.s || 10) +
      '" font-family="' + (o.mono ? "'JetBrains Mono',monospace" : "inherit") + '" font-weight="' + (o.w || 400) +
      '" text-anchor="' + (o.a || "start") + '"' + (o.rot ? ' transform="rotate(' + o.rot + ' ' + x + ' ' + y + ')"' : '') +
      '>' + s + '</text>';
  }
  function circ(x, y, r, f, st) {
    return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + f + '"' +
      (st ? ' stroke="' + st + '" stroke-width="1.4"' : '') + ' />';
  }

  var R = {};

  R.histogram = function () {
    var w = 310, h = 190, L = 40, T = 22, B = 152;
    var bins = [.30, .62, 1, .72, .46, .28, .17, .10], n = bins.length, bw = (298 - L) / n, s = svg(w, h);
    s += line(L, B, 298, B, C.line, 1.5);
    for (var i = 0; i < n; i++) { var bh = bins[i] * (B - T), x = L + i * bw + 3; s += rect(x, B - bh, bw - 6, bh, "#9fcfd3", C.td, 1, 2); }
    var medX = L + 2.2 * bw, meanX = L + 3.3 * bw;
    s += line(medX, T - 4, medX, B, C.teal, 2, "4 3") + txt(medX, T - 8, "중앙값", { a: "middle", f: C.td, w: 700, s: 10 });
    s += line(meanX, T - 4, meanX, B, C.amber, 2, "4 3") + txt(meanX + 2, T + 8, "평균", { f: C.warm, w: 700, s: 10 });
    s += txt(298, B + 20, "→ 오른쪽 긴 꼬리 = 평균 > 중앙값", { a: "end", f: C.faint, s: 10.5, mono: 1 });
    return s + "</svg>";
  };

  R.heatmap = function () {
    var w = 310, h = 210, gx = 74, gy = 30, cs = 25, s = svg(w, h);
    var lab = ["나이", "소득", "지출", "부채", "신용"];
    var M = [[1, .32, .12, -.2, .18], [.32, 1, .66, -.82, .55], [.12, .66, 1, .24, -.12], [-.2, -.82, .24, 1, -.6], [.18, .55, -.12, -.6, 1]];
    function hc(v) { if (v >= .6) return "#177f88"; if (v >= .3) return "#5fa8ae"; if (v >= .1) return "#bfe0e3"; if (v > -.1) return "#eef3f3"; if (v > -.3) return "#eec3b8"; if (v > -.6) return "#dd9a8c"; return "#c8553d"; }
    for (var i = 0; i < 5; i++) {
      s += txt(gx - 6, gy + i * cs + cs / 2 + 3, lab[i], { a: "end", f: C.soft, s: 9.5 });
      s += txt(gx + i * cs + cs / 2, gy - 6, lab[i], { a: "middle", f: C.soft, s: 9 });
      for (var j = 0; j < 5; j++) {
        var v = M[i][j], x = gx + j * cs, y = gy + i * cs, dg = (i === j);
        s += rect(x, y, cs - 1.5, cs - 1.5, dg ? "#e7efef" : hc(v), "#fff", 1, 2);
        s += txt(x + (cs - 1.5) / 2, y + (cs - 1.5) / 2 + 3, dg ? "1" : v.toFixed(2).replace("0.", ".").replace("-0.", "-."),
          { a: "middle", s: 7.5, f: (Math.abs(v) >= .6 && !dg) ? "#fff" : C.soft, mono: 1 });
      }
    }
    s += rect(gx + 3 * cs, gy + 1 * cs, cs - 1.5, cs - 1.5, "none", C.amber, 2.4, 2);
    s += txt(gx + 5 * cs + 6, gy + 1 * cs + cs / 2 + 3, "← 가장 강한 음(−)", { f: C.warm, w: 700, s: 9.5 });
    var ly = gy + 5 * cs + 16, lx = gx;
    s += "<defs><linearGradient id='cjhg'><stop offset='0' stop-color='#c8553d'/><stop offset='.5' stop-color='#eef3f3'/><stop offset='1' stop-color='#177f88'/></linearGradient></defs>";
    s += rect(lx, ly, 120, 9, "url(#cjhg)", "#fff", 0, 2);
    s += txt(lx, ly + 22, "−1", { s: 9, mono: 1 }) + txt(lx + 60, ly + 22, "0", { s: 9, mono: 1, a: "middle" }) + txt(lx + 120, ly + 22, "+1", { s: 9, mono: 1, a: "end" });
    return s + "</svg>";
  };

  R.scatter = function () {
    var w = 310, h = 172, s = svg(w, h), pw = 92, gap = 14, T = 16, B = 126, pad = 10;
    var sets = [
      { t: "양의 상관 ↗", pts: [[.1, .15], [.22, .28], [.36, .3], [.5, .5], [.62, .55], [.74, .7], [.86, .8], [.92, .9]], out: null },
      { t: "음의 상관 ↘", pts: [[.1, .85], [.25, .7], [.35, .72], [.5, .5], [.6, .45], [.72, .3], [.85, .18], [.9, .12]], out: [.82, .84] },
      { t: "무상관", pts: [[.15, .4], [.3, .75], [.4, .2], [.55, .6], [.6, .35], [.72, .8], [.8, .45], [.9, .6]], out: null }
    ];
    for (var p = 0; p < 3; p++) {
      var ox = 8 + p * (pw + gap);
      s += line(ox, T, ox, B, C.line, 1.2) + line(ox, B, ox + pw, B, C.line, 1.2);
      var st = sets[p];
      for (var k = 0; k < st.pts.length; k++) { var px = ox + pad + st.pts[k][0] * (pw - pad * 1.4), py = B - st.pts[k][1] * (B - T - pad); s += circ(px, py, 3, C.teal); }
      if (st.out) { var qx = ox + pad + st.out[0] * (pw - pad * 1.4), qy = B - st.out[1] * (B - T - pad); s += circ(qx, qy, 4.4, C.coral, "#fff") + txt(qx, qy - 8, "이상치", { a: "middle", f: C.coral, w: 700, s: 8.5 }); }
      s += txt(ox + pw / 2, B + 20, st.t, { a: "middle", f: C.soft, w: 700, s: 11 });
    }
    return s + "</svg>";
  };

  R.boxplot = function () {
    var w = 310, h = 158, s = svg(w, h), L = 42, Rr = 286, cy = 74, bh = 32;
    function X(v) { return L + v / 100 * (Rr - L); }
    var mn = 6, q1 = 30, md = 45, q3 = 63, mx = 86, ot = 97;
    s += line(X(mn), cy, X(mx), cy, C.td, 1.6);
    s += line(X(mn), cy - 9, X(mn), cy + 9, C.td, 1.6) + line(X(mx), cy - 9, X(mx), cy + 9, C.td, 1.6);
    s += rect(X(q1), cy - bh / 2, X(q3) - X(q1), bh, "#cfe6e8", C.td, 1.6, 3);
    s += line(X(md), cy - bh / 2, X(md), cy + bh / 2, C.teal, 2.6);
    s += circ(X(ot), cy, 4.4, C.coral, "#fff");
    s += txt(X(q1), cy + bh / 2 + 15, "Q1", { a: "middle", s: 9.5, w: 700, f: C.td, mono: 1 });
    s += txt(X(md), cy - bh / 2 - 6, "중앙값", { a: "middle", s: 9.5, w: 700, f: C.teal });
    s += txt(X(q3), cy + bh / 2 + 15, "Q3", { a: "middle", s: 9.5, w: 700, f: C.td, mono: 1 });
    s += txt(X(mn), cy + bh / 2 + 15, "수염", { a: "middle", s: 9, f: C.faint }) + txt(X(mx), cy + bh / 2 + 15, "수염", { a: "middle", s: 9, f: C.faint });
    s += txt(X(ot), cy + 18, "이상치", { a: "middle", s: 9, w: 700, f: C.coral });
    s += line(X(q1), cy - bh / 2 - 22, X(q3), cy - bh / 2 - 22, C.amber, 1.4)
      + line(X(q1), cy - bh / 2 - 22, X(q1), cy - bh / 2 - 18, C.amber, 1.4)
      + line(X(q3), cy - bh / 2 - 22, X(q3), cy - bh / 2 - 18, C.amber, 1.4)
      + txt((X(q1) + X(q3)) / 2, cy - bh / 2 - 26, "IQR = Q3 − Q1", { a: "middle", s: 9, w: 700, f: C.warm });
    return s + "</svg>";
  };

  R.confusion = function () {
    var w = 310, h = 182, s = svg(w, h), cs = 40;
    function mat(ox, oy, hi) {
      var cells = [["TP", C.teal], ["FP", C.coral], ["FN", C.coral], ["TN", C.teal]], out = "";
      out += txt(ox + cs, oy - 16, "예측", { a: "middle", s: 8.5, f: C.faint }) + txt(ox + cs * 0.5, oy - 5, "양성", { a: "middle", s: 8, f: C.faint }) + txt(ox + cs * 1.5, oy - 5, "음성", { a: "middle", s: 8, f: C.faint });
      out += txt(ox - 8, oy + cs * 0.5 + 3, "실제", { a: "end", s: 8.5, f: C.faint, rot: -90 });
      for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
        var idx = r * 2 + c, x = ox + c * cs, y = oy + r * cs, base = "#fff";
        var lit = (hi === "col" && c === 0) || (hi === "row" && r === 0);
        if (lit) base = hi === "col" ? "#fbedda" : "#e2f0f1";
        out += rect(x, y, cs - 2, cs - 2, base, C.line, 1, 3);
        out += txt(x + (cs - 2) / 2, y + (cs - 2) / 2 + 4, cells[idx][0], { a: "middle", s: 12, w: 700, mono: 1, f: cells[idx][1] });
      }
      return out;
    }
    s += mat(30, 32, "col") + txt(30 + cs, 32 + cs * 2 + 22, "정밀도 = TP / (예측 양성 열)", { a: "middle", s: 9.5, w: 700, f: C.warm });
    s += mat(190, 32, "row") + txt(190 + cs, 32 + cs * 2 + 22, "재현율 = TP / (실제 양성 행)", { a: "middle", s: 9.5, w: 700, f: C.td });
    return s + "</svg>";
  };

  R.regscatter = function () {
    var w = 310, h = 172, s = svg(w, h), L = 40, Rr = 288, T = 16, B = 140;
    s += line(L, T, L, B, C.line, 1.2) + line(L, B, Rr, B, C.line, 1.2);
    s += line(L, B, Rr, T, C.faint, 1.4, "5 4") + txt(Rr - 4, T + 12, "y = x (완벽)", { a: "end", s: 9, f: C.faint, mono: 1 });
    var pts = [[.12, .18], [.24, .2], [.33, .38], [.42, .36], [.5, .55], [.55, .48], [.63, .66], [.7, .6], [.78, .8], [.86, .83], [.92, .9]];
    for (var i = 0; i < pts.length; i++) { var px = L + pts[i][0] * (Rr - L), py = B - pts[i][1] * (B - T); s += circ(px, py, 3.2, C.teal); }
    s += txt(L + 4, B + 16, "실제값 →", { s: 9, f: C.faint, mono: 1 }) + txt(L - 6, T + 2, "예측값", { s: 9, f: C.faint, mono: 1, a: "end", rot: -90 });
    s += txt((L + Rr) / 2 + 20, B - 14, "대각선에 붙을수록 정확", { a: "middle", s: 10, w: 700, f: C.td });
    return s + "</svg>";
  };

  R.learncurve = function () {
    var w = 310, h = 170, s = svg(w, h), L = 42, Rr = 288, T = 18, B = 138;
    s += line(L, T, L, B, C.line, 1.2) + line(L, B, Rr, B, C.line, 1.2);
    function path(arr, col) { var d = "M"; for (var i = 0; i < arr.length; i++) { var x = L + i / (arr.length - 1) * (Rr - L), y = B - arr[i] * (B - T); d += (i ? "L" : "") + x.toFixed(1) + " " + y.toFixed(1) + " "; } return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>'; }
    var tr = [.92, .7, .52, .38, .28, .2, .15, .11, .08, .06], va = [.9, .68, .5, .4, .36, .35, .4, .5, .62, .75];
    s += path(tr, C.teal) + path(va, C.amber);
    var esi = 5, ex = L + esi / 9 * (Rr - L);
    s += line(ex, T, ex, B, C.faint, 1.4, "4 3") + circ(ex, B - va[esi] * (B - T), 4, C.amber, "#fff");
    s += txt(ex + 4, T + 12, "Early Stopping", { s: 9, w: 700, f: C.faint });
    s += txt(Rr - 2, B - tr[9] * (B - T) - 6, "train ↓", { a: "end", s: 9.5, w: 700, f: C.td, mono: 1 });
    s += txt(Rr - 2, B - va[9] * (B - T) + 2, "val ↑(과적합)", { a: "end", s: 9.5, w: 700, f: C.warm, mono: 1 });
    s += txt((L + Rr) / 2, B + 16, "Epoch →", { a: "middle", s: 9, f: C.faint, mono: 1 });
    return s + "</svg>";
  };

  R.imbalance = function () {
    var w = 310, h = 172, s = svg(w, h), B = 132, T = 20;
    function bar(x, vp, col, lab) { var bh = vp / 100 * (B - T), y = B - bh; return rect(x, y, 34, bh, col, "#fff", 0, 3) + txt(x + 17, y - 4, vp + "%", { a: "middle", s: 9, w: 700, f: C.soft, mono: 1 }) + txt(x + 17, B + 14, lab, { a: "middle", s: 9, f: C.faint }); }
    s += txt(60, T - 6, "원본", { a: "middle", s: 11, w: 700, f: C.ink });
    s += bar(30, 95, C.teal, "정상") + bar(74, 5, C.coral, "이탈");
    s += txt(160, B - 46, "→", { a: "middle", s: 26, f: C.faint }) + txt(160, B - 24, "SMOTE", { a: "middle", s: 9, w: 700, f: C.td, mono: 1 });
    s += txt(250, T - 6, "보정 후", { a: "middle", s: 11, w: 700, f: C.ink });
    s += bar(220, 95, C.teal, "정상") + bar(264, 82, C.coral, "이탈↑");
    s += line(14, B, 296, B, C.line, 1.2);
    return s + "</svg>";
  };

  R.prcurve = function () {
    var w = 310, h = 172, s = svg(w, h), L = 42, Rr = 288, T = 20, B = 140;
    s += line(L, T, L, B, C.line, 1.2) + line(L, B, Rr, B, C.line, 1.2);
    function path(fn, col) { var d = "M", N = 20; for (var i = 0; i <= N; i++) { var t = i / N, x = L + t * (Rr - L), y = B - fn(t) * (B - T); d += (i ? "L" : "") + x.toFixed(1) + " " + y.toFixed(1) + " "; } return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>'; }
    s += path(function (t) { return .25 + .7 * t; }, C.teal);   // precision ↑ with threshold
    s += path(function (t) { return .95 - .7 * t; }, C.amber);  // recall ↓ with threshold
    var cx = L + .5 * (Rr - L); s += circ(cx, B - .6 * (B - T), 3.5, C.coral, "#fff");
    s += txt(Rr - 2, B - .93 * (B - T), "정밀도 ↑", { a: "end", s: 9.5, w: 700, f: C.td, mono: 1 });
    s += txt(Rr - 2, B - .28 * (B - T), "재현율 ↓", { a: "end", s: 9.5, w: 700, f: C.warm, mono: 1 });
    s += txt((L + Rr) / 2, B + 16, "임계값 높임 →", { a: "middle", s: 9, f: C.faint, mono: 1 });
    return s + "</svg>";
  };

  R.flow = function () {
    // 조건부 필터 → 통계 절차
    var w = 310, h = 130, s = svg(w, h), cy = 52;
    function box(x, wd, top, sub, col) {
      var o = rect(x, cy - 22, wd, 44, "#fff", col, 1.6, 6);
      o += txt(x + wd / 2, cy - 3, top, { a: "middle", s: 10.5, w: 700, f: C.ink });
      o += txt(x + wd / 2, cy + 13, sub, { a: "middle", s: 8.5, f: C.faint, mono: 1 });
      return o;
    }
    function arr(x) { return line(x, cy, x + 18, cy, C.faint, 1.6) + '<path d="M' + (x + 18) + ' ' + cy + ' l-5 -3 v6 z" fill="' + C.faint + '"/>'; }
    s += box(8, 78, "전체 데이터", "1000행", C.line) + arr(88);
    s += box(108, 90, "조건 필터", "failure=1", C.amber) + arr(200);
    s += box(220, 82, "부분집합만", "120행 통계", C.teal);
    s += txt(155, h - 10, "★ 조건을 먼저 걸지 않으면 통계가 통째로 틀어짐 (반복 오답 1위)", { a: "middle", s: 9, f: C.coral, w: 700 });
    return s + "</svg>";
  };

  R.pipeline = function () {
    // 7일 회고 흐름도
    var w = 310, h = 128, s = svg(w, h), cy = 46;
    var steps = [["EDA", "1·2일", C.teal], ["전처리", "2일", C.teal], ["모델", "3·4일", C.amber], ["평가·시험", "5~7일", C.td]];
    var x = 8, wd = 66, gap = 8;
    function arr(px) { return line(px, cy, px + gap - 1, cy, C.faint, 1.6) + '<path d="M' + (px + gap - 1) + ' ' + cy + ' l-5 -3 v6 z" fill="' + C.faint + '"/>'; }
    for (var i = 0; i < steps.length; i++) {
      s += rect(x, cy - 20, wd, 40, "#fff", steps[i][2], 1.6, 7);
      s += txt(x + wd / 2, cy - 2, steps[i][0], { a: "middle", s: 11, w: 700, f: C.ink });
      s += txt(x + wd / 2, cy + 13, steps[i][1], { a: "middle", s: 8, f: C.faint, mono: 1 });
      if (i < 3) s += arr(x + wd);
      x += wd + gap;
    }
    s += txt(w / 2, h - 12, "앞 단계의 결과가 뒤 단계의 재료 — 하나의 흐름", { a: "middle", s: 9.5, f: C.soft, w: 600 });
    return s + "</svg>";
  };

  R.roc = function () {
    var w = 310, h = 178, s = svg(w, h), L = 44, Rr = 288, T = 18, B = 142;
    function X(f) { return L + f * (Rr - L); } function Y(t) { return B - t * (B - T); }
    s += line(L, T, L, B, C.line, 1.2) + line(L, B, Rr, B, C.line, 1.2);
    s += line(L, B, Rr, T, C.faint, 1.4, "5 4");
    var pts = [[0, 0], [.05, .42], [.1, .63], [.2, .79], [.35, .89], [.55, .95], [1, 1]];
    var d = "M" + X(0) + " " + B;
    for (var i = 0; i < pts.length; i++) d += " L" + X(pts[i][0]).toFixed(1) + " " + Y(pts[i][1]).toFixed(1);
    d += " L" + X(1) + " " + B + " Z";
    s += '<path d="' + d + '" fill="' + C.teal + '" fill-opacity="0.15" stroke="none"/>';
    var dl = "M";
    for (var j = 0; j < pts.length; j++) dl += (j ? "L" : "") + X(pts[j][0]).toFixed(1) + " " + Y(pts[j][1]).toFixed(1) + " ";
    s += '<path d="' + dl + '" fill="none" stroke="' + C.teal + '" stroke-width="2.4"/>';
    s += txt(X(.55), B - 44, "AUC", { a: "middle", s: 13, w: 700, f: C.td }) + txt(X(.55), B - 31, "(곡선 아래 면적)", { a: "middle", s: 8, f: C.faint });
    s += txt(X(.73), Y(.57), "무작위 0.5", { a: "start", s: 8.5, f: C.faint, mono: 1 });
    s += txt((L + Rr) / 2, B + 16, "FPR (거짓 양성률) →", { a: "middle", s: 9, f: C.faint, mono: 1 });
    s += txt(L - 6, T + 4, "TPR", { a: "end", s: 9, f: C.faint, mono: 1, rot: -90 });
    return s + "</svg>";
  };

  R.kfold = function () {
    var w = 310, h = 184, s = svg(w, h), x0 = 48, y0 = 22, cw = 42, ch = 22, g = 3;
    for (var r = 0; r < 5; r++) {
      s += txt(x0 - 6, y0 + r * (ch + g) + ch / 2 + 3, (r + 1) + "회", { a: "end", s: 9, f: C.soft, mono: 1 });
      for (var c = 0; c < 5; c++) {
        var x = x0 + c * (cw + g), y = y0 + r * (ch + g), val = (c === r);
        s += rect(x, y, cw, ch, val ? "#fbedda" : C.tl, val ? C.amber : "#bcdadd", val ? 1.6 : 1, 3);
        s += txt(x + cw / 2, y + ch / 2 + 3, val ? "검증" : "학습", { a: "middle", s: 8.5, w: val ? 700 : 400, f: val ? C.warm : C.td });
      }
    }
    s += txt(w / 2, h - 8, "회차마다 다른 조각을 검증에 — 모든 데이터가 한 번씩 검증됨", { a: "middle", s: 9, f: C.faint });
    return s + "</svg>";
  };

  R.activation = function () {
    var w = 310, h = 178, s = svg(w, h), pw = 118, T = 22, B = 126, pad = 8;
    function panel(ox, fn, title, sub) {
      var out = line(ox, T, ox, B, C.line, 1.1) + line(ox, B, ox + pw, B, C.line, 1.1);
      var d = "M", N = 40;
      for (var i = 0; i <= N; i++) {
        var t = i / N, xv = -6 + 12 * t, yv = fn(xv);
        var px = ox + pad + t * (pw - pad * 1.5), py = B - yv * (B - T);
        d += (i ? "L" : "") + px.toFixed(1) + " " + py.toFixed(1) + " ";
      }
      out += '<path d="' + d + '" fill="none" stroke="' + C.teal + '" stroke-width="2.2"/>';
      out += txt(ox + pw / 2, B + 16, title, { a: "middle", s: 10.5, w: 700, f: C.td });
      out += txt(ox + pw / 2, B + 30, sub, { a: "middle", s: 8, f: C.faint });
      return out;
    }
    s += panel(20, function (x) { return 1 / (1 + Math.exp(-x)); }, "Sigmoid", "출력층 · 0~1 확률");
    s += panel(172, function (x) { return Math.max(0, x) / 6; }, "ReLU", "은닉층 · 계산 빠름");
    return s + "</svg>";
  };

  R.lrcurve = function () {
    var w = 310, h = 182, s = svg(w, h), L = 42, Rr = 288, T = 18, B = 138;
    s += line(L, T, L, B, C.line, 1.2) + line(L, B, Rr, B, C.line, 1.2);
    function path(arr, col) { var d = "M"; for (var i = 0; i < arr.length; i++) { var x = L + i / (arr.length - 1) * (Rr - L), y = B - arr[i] * (B - T); d += (i ? "L" : "") + x.toFixed(1) + " " + y.toFixed(1) + " "; } return '<path d="' + d + '" fill="none" stroke="' + col + '" stroke-width="2.2"/>'; }
    var good = [.9, .6, .38, .24, .15, .1, .07, .05, .04, .03];
    var big = [.9, .55, .78, .5, .82, .58, .85, .6, .88, .62];
    var small = [.9, .85, .8, .76, .72, .68, .65, .62, .59, .56];
    s += path(big, C.coral) + path(small, C.amber) + path(good, C.teal);
    s += txt(Rr - 2, B - good[9] * (B - T) - 4, "적정 ↓", { a: "end", s: 9, w: 700, f: C.td, mono: 1 });
    s += txt(Rr - 2, B - big[9] * (B - T) - 15, "너무 큼(발산)", { a: "end", s: 9, w: 700, f: C.coral, mono: 1 });
    s += txt(Rr - 2, B - small[9] * (B - T) + 14, "너무 작음(느림)", { a: "end", s: 9, w: 700, f: C.warm, mono: 1 });
    s += txt((L + Rr) / 2, B + 16, "Epoch →", { a: "middle", s: 9, f: C.faint, mono: 1 });
    s += txt(L - 6, T + 2, "Loss", { a: "end", s: 9, f: C.faint, mono: 1, rot: -90 });
    return s + "</svg>";
  };

  R.cluster = function () {
    var w = 310, h = 178, s = svg(w, h), L = 30, Rr = 280, T = 16, B = 140;
    s += line(L, T, L, B, C.line, 1.1) + line(L, B, Rr, B, C.line, 1.1);
    var groups = [
      { c: C.teal, cen: [.25, .3], pts: [[.18, .22], [.3, .28], [.22, .38], [.32, .4], [.26, .32]] },
      { c: C.amber, cen: [.7, .28], pts: [[.62, .2], [.75, .25], [.68, .36], [.8, .32], [.72, .3]] },
      { c: C.coral, cen: [.48, .72], pts: [[.4, .65], [.52, .7], [.45, .8], [.56, .78], [.5, .72]] }
    ];
    function PX(x) { return L + x * (Rr - L); } function PY(y) { return B - y * (B - T); }
    for (var g = 0; g < groups.length; g++) {
      var grp = groups[g];
      for (var i = 0; i < grp.pts.length; i++) s += circ(PX(grp.pts[i][0]), PY(grp.pts[i][1]), 3.4, grp.c);
      var cx = PX(grp.cen[0]), cy = PY(grp.cen[1]);
      s += circ(cx, cy, 6.5, "none", grp.c) + txt(cx, cy + 3.5, "×", { a: "middle", s: 11, w: 700, f: grp.c });
    }
    s += txt((L + Rr) / 2, B + 16, "K-Means — 비슷한 것끼리 3개 군집 (× = 중심점)", { a: "middle", s: 9.5, w: 600, f: C.soft });
    return s + "</svg>";
  };

  R.dendrogram = function () {
    var w = 310, h = 178, s = svg(w, h), B = 128, T = 24;
    var leaves = ["A", "B", "C", "D", "E"], n = leaves.length, lx = [], x0 = 42, gap = 52;
    for (var i = 0; i < n; i++) { lx[i] = x0 + i * gap; s += txt(lx[i], B + 16, leaves[i], { a: "middle", s: 10, w: 700, f: C.soft, mono: 1 }); }
    function Hb(x1, x2, y) { return line(x1, y, x2, y, C.td, 1.8); }
    function Vb(x, y1, y2) { return line(x, y1, x, y2, C.td, 1.8); }
    var yAB = B - 26, xAB = (lx[0] + lx[1]) / 2;
    s += Vb(lx[0], B, yAB) + Vb(lx[1], B, yAB) + Hb(lx[0], lx[1], yAB);
    var yDE = B - 22, xDE = (lx[3] + lx[4]) / 2;
    s += Vb(lx[3], B, yDE) + Vb(lx[4], B, yDE) + Hb(lx[3], lx[4], yDE);
    var yABC = B - 58, xABC = (xAB + lx[2]) / 2;
    s += Vb(xAB, yAB, yABC) + Vb(lx[2], B, yABC) + Hb(xAB, lx[2], yABC);
    var yTop = B - 90, xTop = (xABC + xDE) / 2;
    s += Vb(xABC, yABC, yTop) + Vb(xDE, yDE, yTop) + Hb(xABC, xDE, yTop);
    s += txt(w / 2, T - 8, "계층적 군집 — 가까운 것부터 차례로 병합", { a: "middle", s: 9.5, w: 600, f: C.soft });
    s += txt(16, (T + B) / 2, "↑ 거리", { a: "middle", s: 8, f: C.faint, mono: 1, rot: -90 });
    return s + "</svg>";
  };

  R.spread = function () {
    // 같은 평균 · 다른 표준편차 — 좁은 분포(SD 작음) vs 넓은 분포(SD 큼)
    var w = 310, h = 182, s = svg(w, h), pw = 128, gap = 22, ox0 = 14, T = 24, B = 132, PH = B - T;
    function panel(ox, sig, ampf, col, tc, title, sub) {
      var xc = ox + pw / 2, amp = ampf * PH, out = line(ox, B, ox + pw, B, C.line, 1.4);
      out += line(xc, T - 4, xc, B, C.faint, 1.3, "4 3") + txt(xc, T - 8, "평균", { a: "middle", s: 9, w: 700, f: C.soft });
      var d = "M" + ox.toFixed(1) + " " + B + " ", N = 56;
      for (var i = 0; i <= N; i++) {
        var x = ox + i / N * pw, yv = amp * Math.exp(-((x - xc) * (x - xc)) / (2 * sig * sig));
        d += "L" + x.toFixed(1) + " " + (B - yv).toFixed(1) + " ";
      }
      d += "L" + (ox + pw).toFixed(1) + " " + B + " Z";
      out += '<path d="' + d + '" fill="' + col + '" fill-opacity="0.13" stroke="' + col + '" stroke-width="2.4"/>';
      out += txt(xc, B + 18, title, { a: "middle", s: 11, w: 700, f: tc });
      out += txt(xc, B + 32, sub, { a: "middle", s: 9, f: C.faint });
      return out;
    }
    s += panel(ox0, 15, 0.82, C.teal, C.td, "표준편차 작음", "평균 근처에 촘촘");
    s += panel(ox0 + pw + gap, 37, 0.52, C.amber, C.warm, "표준편차 큼", "넓게 퍼짐");
    return s + "</svg>";
  };

  function render() {
    var figs = document.querySelectorAll(".chart-fig[data-chart]");
    for (var i = 0; i < figs.length; i++) {
      var f = figs[i], type = f.getAttribute("data-chart");
      if (f.getAttribute("data-rendered") === "1") continue;
      if (R[type]) { f.insertAdjacentHTML("afterbegin", R[type]()); f.setAttribute("data-rendered", "1"); }
    }
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", render);
  else render();
})();
