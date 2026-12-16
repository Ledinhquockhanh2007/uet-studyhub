/* ==========================================================================
   UET StudyHub — CSDL (UET.IS2099) Engine & Interactive Simulators
   100% file:// & Offline Safe, Zero Dependencies, Node-Testable
   ========================================================================== */
(function (global) {
  "use strict";

  /* ========================================================================
     1. FD, Closure, Keys, Minimal Cover & Normalization Engine (Stage 6)
     ======================================================================== */
  function uniqSorted(arr) {
    var seen = {};
    var out = [];
    for (var i = 0; i < arr.length; i++) {
      var v = String(arr[i]).trim();
      if (v && !seen[v]) {
        seen[v] = true;
        out.push(v);
      }
    }
    return out.sort();
  }

  function tokenizeAttrs(str) {
    var raw = String(str || "").trim();
    if (!raw) return [];
    if (/[,;\s]+/.test(raw)) {
      var parts = raw.split(/[,;\s]+/).filter(Boolean);
      var splitSingle = [];
      for (var i = 0; i < parts.length; i++) {
        if (parts[i].length > 1 && /^[A-Za-z0-9]+$/.test(parts[i]) && !/^R\d+$/i.test(parts[i]) && parts.length <= 2 && /^[A-Z]+$/.test(parts[i])) {
          // Wait: if someone writes "AB, C" -> split uppercase letters if compact multi-letter attribute string
          for (var k = 0; k < parts[i].length; k++) splitSingle.push(parts[i][k]);
        } else {
          splitSingle.push(parts[i]);
        }
      }
      return uniqSorted(splitSingle);
    }
    // No spaces/commas: assume single-character attributes like "ABCDEFGH"
    if (/^[A-Za-z0-9]+$/.test(raw)) {
      return uniqSorted(raw.split(""));
    }
    return uniqSorted([raw]);
  }

  function parseSchema(str) {
    var clean = String(str || "").trim();
    var m = clean.match(/^[A-Za-z0-9_]+\s*\((.+)\)$/);
    if (m) clean = m[1];
    return tokenizeAttrs(clean);
  }

  function parseFDs(str, schemaAttrs) {
    var lines = String(str || "")
      .replace(/→|->|=>/g, "->")
      .split(/[,;\n\r]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);

    var useSingleChar = !schemaAttrs || schemaAttrs.every(function (a) { return a.length === 1; });
    function parseSide(sideStr) {
      var s = sideStr.trim();
      if (!s) return [];
      if (/\s+/.test(s)) return uniqSorted(s.split(/\s+/));
      if (useSingleChar && /^[A-Za-z0-9]+$/.test(s)) return uniqSorted(s.split(""));
      return uniqSorted([s]);
    }

    var fds = [];
    for (var i = 0; i < lines.length; i++) {
      var idx = lines[i].indexOf("->");
      if (idx === -1) continue;
      var lhs = parseSide(lines[i].slice(0, idx));
      var rhs = parseSide(lines[i].slice(idx + 2));
      if (lhs.length && rhs.length) {
        fds.push({ lhs: lhs, rhs: rhs });
      }
    }
    return fds;
  }

  function isSubset(sub, supSet) {
    for (var i = 0; i < sub.length; i++) {
      if (!supSet[sub[i]]) return false;
    }
    return true;
  }

  function setToSorted(setObj) {
    return Object.keys(setObj).sort();
  }

  function cloneFDs(fds) {
    return fds.map(function (f) {
      return { lhs: f.lhs.slice(), rhs: f.rhs.slice() };
    });
  }

  function formatFD(fd) {
    return fd.lhs.join("") + " → " + fd.rhs.join("");
  }

  function computeClosure(attrs, fds) {
    var init = uniqSorted(Array.isArray(attrs) ? attrs : tokenizeAttrs(attrs));
    var closure = {};
    for (var i = 0; i < init.length; i++) closure[init[i]] = true;

    var rounds = [];
    var changed = true;
    var step = 0;
    while (changed) {
      changed = false;
      step += 1;
      var used = [];
      for (var j = 0; j < fds.length; j++) {
        var fd = fds[j];
        if (isSubset(fd.lhs, closure)) {
          var added = [];
          for (var k = 0; k < fd.rhs.length; k++) {
            if (!closure[fd.rhs[k]]) {
              closure[fd.rhs[k]] = true;
              added.push(fd.rhs[k]);
              changed = true;
            }
          }
          if (added.length) used.push(formatFD(fd) + " (+" + added.join(",") + ")");
        }
      }
      if (used.length) {
        rounds.push("Vòng " + step + ": dùng " + used.join("; ") + " ⇒ {" + setToSorted(closure).join(",") + "}");
      }
    }
    return {
      closure: setToSorted(closure),
      rounds: rounds
    };
  }

  function isSuperkey(candAttrs, schemaAttrs, fds) {
    var cl = computeClosure(candAttrs, fds).closure;
    var clSet = {};
    for (var i = 0; i < cl.length; i++) clSet[cl[i]] = true;
    return isSubset(schemaAttrs, clSet);
  }

  function findAllCandidateKeys(schemaAttrs, fds) {
    var attrs = uniqSorted(schemaAttrs);
    var inL = {};
    var inR = {};
    for (var i = 0; i < fds.length; i++) {
      fds[i].lhs.forEach(function (a) { inL[a] = true; });
      fds[i].rhs.forEach(function (a) { inR[a] = true; });
    }
    var L = []; // Must appear in every candidate key (never on RHS)
    var M = []; // Appear in both LHS and RHS
    var R = []; // Only on RHS (never needed in any minimal key)
    for (var j = 0; j < attrs.length; j++) {
      var a = attrs[j];
      if (!inR[a]) L.push(a);
      else if (inL[a] && inR[a]) M.push(a);
      else R.push(a);
    }

    var keys = [];
    if (isSuperkey(L, attrs, fds)) {
      return { L: L, M: M, R: R, keys: [L] };
    }

    function containsExistingKey(candSet) {
      for (var k = 0; k < keys.length; k++) {
        if (isSubset(keys[k], candSet)) return true;
      }
      return false;
    }

    // BFS over subsets of M by increasing size guarantees minimality before checking larger sets
    var queue = [[]];
    for (var idx = 0; idx < M.length; idx++) {
      // iterative deepening by size
    }
    function searchBySize(targetSize, startIdx, chosen) {
      if (chosen.length === targetSize) {
        var fullCand = uniqSorted(L.concat(chosen));
        var candSet = {};
        fullCand.forEach(function (x) { candSet[x] = true; });
        if (!containsExistingKey(candSet) && isSuperkey(fullCand, attrs, fds)) {
          keys.push(fullCand);
        }
        return;
      }
      for (var p = startIdx; p <= M.length - (targetSize - chosen.length); p++) {
        chosen.push(M[p]);
        searchBySize(targetSize, p + 1, chosen);
        chosen.pop();
      }
    }

    for (var sz = 1; sz <= M.length; sz++) {
      searchBySize(sz, 0, []);
    }

    return { L: L, M: M, R: R, keys: keys };
  }

  function areFDsEquivalent(f1, f2) {
    function entails(src, target) {
      for (var i = 0; i < target.length; i++) {
        var cl = computeClosure(target[i].lhs, src).closure;
        var clSet = {};
        cl.forEach(function (a) { clSet[a] = true; });
        if (!isSubset(target[i].rhs, clSet)) return false;
      }
      return true;
    }
    return entails(f1, f2) && entails(f2, f1);
  }

  function computeMinimalCover(fds) {
    var logs = [];
    // Step 1: Singleton RHS
    var g = [];
    var seen1 = {};
    for (var i = 0; i < fds.length; i++) {
      var lhs = uniqSorted(fds[i].lhs);
      var rhs = uniqSorted(fds[i].rhs);
      for (var j = 0; j < rhs.length; j++) {
        if (lhs.indexOf(rhs[j]) !== -1) continue; // drop trivial X -> A where A in X
        var sig = lhs.join(",") + "->" + rhs[j];
        if (!seen1[sig]) {
          seen1[sig] = true;
          g.push({ lhs: lhs, rhs: [rhs[j]] });
        }
      }
    }
    logs.push("Bước 1 (Tách vế phải đơn & bỏ tầm thường): { " + g.map(formatFD).join(", ") + " }");

    // Step 2: Remove extraneous attributes on LHS
    var step2Notes = [];
    for (var idx = 0; idx < g.length; idx++) {
      var fd = g[idx];
      if (fd.lhs.length <= 1) continue;
      var k = 0;
      while (k < fd.lhs.length && fd.lhs.length > 1) {
        var attrOut = fd.lhs[k];
        var reducedLhs = fd.lhs.slice(0, k).concat(fd.lhs.slice(k + 1));
        var cl = computeClosure(reducedLhs, g).closure;
        if (cl.indexOf(fd.rhs[0]) !== -1) {
          step2Notes.push("Trong " + formatFD(fd) + ": " + reducedLhs.join("") + "⁺ chứa " + fd.rhs[0] + " ⇒ bỏ " + attrOut);
          fd.lhs = reducedLhs;
        } else {
          k += 1;
        }
      }
    }
    // Deduplicate after LHS reduction
    var dedup2 = [];
    var seen2 = {};
    for (var d = 0; d < g.length; d++) {
      var sig2 = g[d].lhs.join(",") + "->" + g[d].rhs[0];
      if (!seen2[sig2]) {
        seen2[sig2] = true;
        dedup2.push(g[d]);
      }
    }
    g = dedup2;
    logs.push("Bước 2 (Loại thuộc tính thừa ở vế trái): " + (step2Notes.length ? step2Notes.join("; ") : "Không thuộc tính nào thừa") + " ⇒ { " + g.map(formatFD).join(", ") + " }");

    // Step 3: Remove redundant FDs
    var step3Notes = [];
    var m = 0;
    while (m < g.length) {
      var candidate = g[m];
      var without = g.slice(0, m).concat(g.slice(m + 1));
      var clWithout = computeClosure(candidate.lhs, without).closure;
      if (clWithout.indexOf(candidate.rhs[0]) !== -1) {
        step3Notes.push("Bỏ " + formatFD(candidate) + " vì suy ra được từ phần còn lại");
        g = without;
      } else {
        m += 1;
      }
    }
    logs.push("Bước 3 (Loại FD dư thừa): " + (step3Notes.length ? step3Notes.join("; ") : "Không có FD thừa") + " ⇒ Phủ tối thiểu G = { " + g.map(formatFD).join(", ") + " }");

    return { cover: g, logs: logs };
  }

  function analyzeNormalForms(schemaAttrs, fds) {
    var attrs = uniqSorted(schemaAttrs);
    var keyInfo = findAllCandidateKeys(attrs, fds);
    var primeSet = {};
    keyInfo.keys.forEach(function (k) {
      k.forEach(function (a) { primeSet[a] = true; });
    });
    var primeAttrs = setToSorted(primeSet);
    var nonPrimeAttrs = attrs.filter(function (a) { return !primeSet[a]; });

    // Check against singleton minimal-style violations on original (or split RHS) FDs
    var expanded = [];
    fds.forEach(function (fd) {
      fd.rhs.forEach(function (b) {
        if (fd.lhs.indexOf(b) === -1) expanded.push({ lhs: fd.lhs.slice(), rhs: [b] });
      });
    });

    var violations2NF = [];
    var violations3NF = [];
    var violationsBCNF = [];

    expanded.forEach(function (fd) {
      var target = fd.rhs[0];
      var lhsSuper = isSuperkey(fd.lhs, attrs, fds);
      var targetPrime = Boolean(primeSet[target]);

      if (!lhsSuper) {
        violationsBCNF.push(formatFD(fd) + " (vế trái " + fd.lhs.join("") + " không là siêu khóa)");
        if (!targetPrime) {
          violations3NF.push(formatFD(fd) + " (" + fd.lhs.join("") + " không là siêu khóa & " + target + " không là thuộc tính khóa)");
          // Check partial dependency on ANY candidate key
          var isPartial = false;
          var partialOf = null;
          for (var ki = 0; ki < keyInfo.keys.length; ki++) {
            var ck = keyInfo.keys[ki];
            var ckSet = {};
            ck.forEach(function (x) { ckSet[x] = true; });
            if (fd.lhs.length < ck.length && isSubset(fd.lhs, ckSet)) {
              isPartial = true;
              partialOf = ck.join("");
              break;
            }
          }
          if (isPartial) {
            violations2NF.push(formatFD(fd) + " (phụ thuộc bộ phận vào khóa " + partialOf + ")");
          }
        }
      }
    });

    var highest = "BCNF";
    if (violations2NF.length) highest = "1NF";
    else if (violations3NF.length) highest = "2NF";
    else if (violationsBCNF.length) highest = "3NF";

    return {
      schema: attrs,
      keyInfo: keyInfo,
      primeAttrs: primeAttrs,
      nonPrimeAttrs: nonPrimeAttrs,
      highestNF: highest,
      violations2NF: violations2NF,
      violations3NF: violations3NF,
      violationsBCNF: violationsBCNF
    };
  }

  function projectFDs(subAttrs, allFDs) {
    var subSet = {};
    subAttrs.forEach(function (a) { subSet[a] = true; });
    var projected = [];
    // Enumerate non-empty subsets of subAttrs (for reasonable schema sizes <= 12)
    var n = subAttrs.length;
    if (n <= 12) {
      var maxMask = (1 << n) - 1;
      for (var mask = 1; mask <= maxMask; mask++) {
        var lhs = [];
        for (var bit = 0; bit < n; bit++) {
          if (mask & (1 << bit)) lhs.push(subAttrs[bit]);
        }
        var cl = computeClosure(lhs, allFDs).closure;
        var rhs = cl.filter(function (a) { return subSet[a] && lhs.indexOf(a) === -1; });
        if (rhs.length) projected.push({ lhs: lhs, rhs: rhs });
      }
      return computeMinimalCover(projected).cover;
    }
    // Fallback for large schemas: keep FDs entirely inside subAttrs
    allFDs.forEach(function (fd) {
      if (isSubset(fd.lhs, subSet)) {
        var insideRhs = fd.rhs.filter(function (a) { return subSet[a]; });
        if (insideRhs.length) projected.push({ lhs: fd.lhs.slice(), rhs: insideRhs });
      }
    });
    return projected;
  }

  function synthesize3NF(schemaAttrs, fds) {
    var attrs = uniqSorted(schemaAttrs);
    var mc = computeMinimalCover(fds);
    var grouped = {};
    var order = [];
    mc.cover.forEach(function (fd) {
      var key = fd.lhs.join(",");
      if (!grouped[key]) {
        grouped[key] = { lhs: fd.lhs.slice(), rhs: [] };
        order.push(key);
      }
      fd.rhs.forEach(function (b) {
        if (grouped[key].rhs.indexOf(b) === -1) grouped[key].rhs.push(b);
      });
    });

    var relations = order.map(function (k) {
      return uniqSorted(grouped[k].lhs.concat(grouped[k].rhs));
    });

    // Remove relations that are subsets of another relation
    relations = relations.filter(function (r, idx) {
      for (var j = 0; j < relations.length; j++) {
        if (j === idx) continue;
        var sup = {};
        relations[j].forEach(function (x) { sup[x] = true; });
        if (r.length < relations[j].length && isSubset(r, sup)) return false;
        if (r.length === relations[j].length && isSubset(r, sup) && j < idx) return false;
      }
      return true;
    });

    // Ensure at least one relation contains a candidate key of the original schema
    var keyInfo = findAllCandidateKeys(attrs, fds);
    var hasKey = relations.some(function (r) {
      var rSet = {};
      r.forEach(function (x) { rSet[x] = true; });
      return keyInfo.keys.some(function (ck) { return isSubset(ck, rSet); });
    });
    var addedKeyRel = false;
    if (!hasKey && keyInfo.keys.length) {
      relations.push(keyInfo.keys[0].slice());
      addedKeyRel = true;
    }

    return {
      minimalCover: mc.cover,
      relations: relations,
      addedKeyRel: addedKeyRel,
      candidateKeys: keyInfo.keys
    };
  }

  function decomposeBCNF(schemaAttrs, fds) {
    var attrs = uniqSorted(schemaAttrs);
    var result = [];
    var steps = [];

    function split(curAttrs) {
      var localFDs = projectFDs(curAttrs, fds);
      var violating = null;
      for (var i = 0; i < localFDs.length; i++) {
        var fd = localFDs[i];
        var nonTrivial = fd.rhs.some(function (b) { return fd.lhs.indexOf(b) === -1; });
        if (nonTrivial && !isSuperkey(fd.lhs, curAttrs, localFDs)) {
          violating = fd;
          break;
        }
      }
      if (!violating) {
        result.push(curAttrs);
        return;
      }
      // Take full closure inside curAttrs for clean BCNF split
      var cl = computeClosure(violating.lhs, localFDs).closure.filter(function (a) {
        return curAttrs.indexOf(a) !== -1;
      });
      var r1 = uniqSorted(cl);
      var yMinusX = cl.filter(function (a) { return violating.lhs.indexOf(a) === -1; });
      var r2 = curAttrs.filter(function (a) { return yMinusX.indexOf(a) === -1; });
      steps.push("Tách R(" + curAttrs.join("") + ") theo " + formatFD(violating) + " ⇒ R1(" + r1.join("") + ") & R2(" + r2.join("") + ")");
      split(r1);
      split(r2);
    }

    split(attrs);

    // Check dependency preservation
    var unionProjectedFDs = [];
    result.forEach(function (rel) {
      unionProjectedFDs = unionProjectedFDs.concat(projectFDs(rel, fds));
    });
    var preservesDeps = areFDsEquivalent(fds, unionProjectedFDs);

    return {
      relations: result,
      steps: steps,
      preservesDeps: preservesDeps
    };
  }

  /* ========================================================================
     2. UI Mount: Stage 6 FD & Normalization Workbench (#fdWorkbench)
     ======================================================================== */
  var FD_PRESETS = [
    { label: "BT 2a Ch.4: R(A..J)", schema: "A B C D E F G H I J", fds: "AB->C, A->DE, B->F, F->GH, D->IJ" },
    { label: "BT 3 Ch.4: R(A..E)", schema: "A B C D E", fds: "AB->C, CD->E, DE->B" },
    { label: "Bẫy 3NF ≠ BCNF: R(A,B,C)", schema: "A B C", fds: "AB->C, C->B" },
    { label: "EMP_PROJ (A..F)", schema: "S P H E N L", fds: "SP->H, S->E, P->NL" }
  ];

  function initFDWorkbench() {
    var root = document.getElementById("fdWorkbench");
    if (!root) return;

    var schemaIn = document.getElementById("fdSchemaInput");
    var fdsIn = document.getElementById("fdListInput");
    var closureIn = document.getElementById("fdClosureInput");
    var presetsEl = document.getElementById("fdPresets");
    var outEl = document.getElementById("fdOutput");

    function runAnalysis() {
      var schema = parseSchema(schemaIn.value);
      var fds = parseFDs(fdsIn.value, schema);
      if (!schema.length) {
        outEl.innerHTML = '<div class="callout callout-trap"><div class="callout-title">Chưa có thuộc tính lược đồ R</div></div>';
        return;
      }

      var targetX = closureIn.value.trim() ? tokenizeAttrs(closureIn.value) : (fds.length ? fds[0].lhs : [schema[0]]);
      var clRes = computeClosure(targetX, fds);
      var nf = analyzeNormalForms(schema, fds);
      var mc = computeMinimalCover(fds);
      var s3 = synthesize3NF(schema, fds);
      var bc = decomposeBCNF(schema, fds);

      outEl.innerHTML =
        '<div class="grid-2">' +
          '<div class="callout callout-def" style="margin:0;">' +
            '<div class="callout-title">1. Bao đóng X⁺ &amp; Khóa dự tuyển</div>' +
            '<p style="margin:0 0 0.4rem;"><strong>{' + targetX.join(",") + '}⁺</strong> = <code>{' + clRes.closure.join(", ") + '}</code>' +
              (clRes.closure.length === schema.length ? ' <span class="badge badge-ok">Là siêu khóa!</span>' : ' <span class="badge">Chưa phủ hết R</span>') +
            "</p>" +
            (clRes.rounds.length ? '<ul style="margin:0 0 0.5rem; padding-left:1.1rem; font-size:0.84rem;"><li>' + clRes.rounds.join("</li><li>") + "</li></ul>" : "") +
            '<p style="margin:0; font-size:0.86rem;"><strong>Phân hoạch:</strong> L = <code>{' + (nf.keyInfo.L.join(",") || "∅") + '}</code> · M = <code>{' + (nf.keyInfo.M.join(",") || "∅") + '}</code> · R = <code>{' + (nf.keyInfo.R.join(",") || "∅") + '}</code><br/>' +
            '<strong>Mọi khóa dự tuyển:</strong> ' + nf.keyInfo.keys.map(function (k) { return '<span class="badge badge-accent">' + k.join("") + "</span>"; }).join(" ") + '<br/>' +
            '<strong>Thuộc tính khóa (Prime):</strong> <code>{' + nf.primeAttrs.join(",") + '}</code> · <strong>Không khóa:</strong> <code>{' + (nf.nonPrimeAttrs.join(",") || "∅") + '}</code></p>' +
          "</div>" +

          '<div class="callout ' + (nf.highestNF === "BCNF" ? "callout-formula" : "callout-trap") + '" style="margin:0;">' +
            '<div class="callout-title">2. Kết luận Dạng chuẩn (Định nghĩa tổng quát 4.4.1)</div>' +
            '<p style="margin:0 0 0.4rem;">Dạng chuẩn cao nhất hiện tại: <span class="badge badge-warn">' + nf.highestNF + "</span></p>" +
            '<ul style="margin:0; padding-left:1.1rem; font-size:0.84rem;">' +
              "<li><strong>Vi phạm 2NF:</strong> " + (nf.violations2NF.length ? nf.violations2NF.join("; ") : "Không có") + "</li>" +
              "<li><strong>Vi phạm 3NF:</strong> " + (nf.violations3NF.length ? nf.violations3NF.join("; ") : "Không có") + "</li>" +
              "<li><strong>Vi phạm BCNF:</strong> " + (nf.violationsBCNF.length ? nf.violationsBCNF.join("; ") : "Không có") + "</li>" +
            "</ul>" +
          "</div>" +
        "</div>" +

        '<div class="callout callout-intuition">' +
          '<div class="callout-title">3. Phủ tối thiểu (3 bước chuẩn giáo trình)</div>' +
          '<ol style="margin:0; padding-left:1.25rem; font-size:0.86rem;"><li>' + mc.logs.join("</li><li>") + "</li></ol>" +
        "</div>" +

        '<div class="grid-2">' +
          '<div class="callout callout-formula" style="margin:0;">' +
            '<div class="callout-title">4A. Tách 3NF (Tổng hợp — Bảo toàn FD &amp; Lossless)</div>' +
            '<p style="margin:0; font-size:0.88rem;">' + s3.relations.map(function (r, idx) {
              return "<strong>R" + (idx + 1) + "</strong>(" + r.join(", ") + ")";
            }).join(" &nbsp;|&nbsp; ") + "</p>" +
            (s3.addedKeyRel ? '<p style="margin:0.35rem 0 0; font-size:0.82rem;">(Đã tự bổ sung quan hệ chứa khóa để đảm bảo kết nối không mất thông tin.)</p>' : "") +
          "</div>" +
          '<div class="callout callout-def" style="margin:0;">' +
            '<div class="callout-title">4B. Tách BCNF (Lossless)</div>' +
            (bc.steps.length ? '<ul style="margin:0 0 0.35rem; padding-left:1.1rem; font-size:0.83rem;"><li>' + bc.steps.join("</li><li>") + "</li></ul>" : "") +
            '<p style="margin:0; font-size:0.88rem;"><strong>Kết quả:</strong> ' + bc.relations.map(function (r, idx) {
              return "<strong>R" + (idx + 1) + "</strong>(" + r.join(", ") + ")";
            }).join(" &nbsp;|&nbsp; ") + "</p>" +
            '<p style="margin:0.35rem 0 0; font-size:0.82rem;">' + (bc.preservesDeps ? '<span class="badge badge-ok">✓ Bảo toàn phụ thuộc hàm</span>' : '<span class="badge badge-warn">⚠ Mất bảo toàn FD (đánh đổi chuẩn BCNF!)</span>') + "</p>" +
          "</div>" +
        "</div>";
    }

    if (presetsEl) {
      presetsEl.innerHTML = FD_PRESETS.map(function (p, i) {
        return '<button type="button" class="preset-chip" data-fd-preset="' + i + '">' + p.label + "</button>";
      }).join("");
      presetsEl.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-fd-preset]");
        if (!btn) return;
        var p = FD_PRESETS[parseInt(btn.getAttribute("data-fd-preset"), 10)];
        if (!p) return;
        schemaIn.value = p.schema;
        fdsIn.value = p.fds;
        closureIn.value = "";
        runAnalysis();
      });
    }

    document.getElementById("fdRunBtn").addEventListener("click", runAnalysis);
    schemaIn.addEventListener("keydown", function (e) { if (e.key === "Enter") runAnalysis(); });
    fdsIn.addEventListener("keydown", function (e) { if (e.key === "Enter") runAnalysis(); });
    closureIn.addEventListener("keydown", function (e) { if (e.key === "Enter") runAnalysis(); });

    runAnalysis();
  }

  /* ========================================================================
     3. UI Mount: Stage 2 Constraint & ON DELETE Simulator (#constraintSim)
     ======================================================================== */
  function initConstraintSim() {
    var root = document.getElementById("constraintSim");
    if (!root) return;

    var baseDV = [
      { maDV: 5, tenDV: "Nghiên cứu" },
      { maDV: 4, tenDV: "Điều hành" }
    ];
    var baseNV = [
      { maNV: 101, ten: "Tùng", maDV: 5 },
      { maNV: 102, ten: "Hương", maDV: 5 },
      { maNV: 103, ten: "Tuấn", maDV: 4 }
    ];

    var dv = JSON.parse(JSON.stringify(baseDV));
    var nv = JSON.parse(JSON.stringify(baseNV));
    var statusEl = document.getElementById("csSimStatus");
    var tablesEl = document.getElementById("csSimTables");

    function render(msg, kind) {
      statusEl.innerHTML = '<div class="callout callout-' + (kind || "def") + '" style="margin:0.5rem 0;"><strong>' + msg + "</strong></div>";
      tablesEl.innerHTML =
        '<div class="grid-2">' +
          '<div class="table-wrap"><table><thead><tr><th colspan="2">DONVI (<u>maDV</u>, tenDV)</th></tr><tr><th><u>maDV</u> (PK)</th><th>tenDV</th></tr></thead><tbody>' +
            (dv.length ? dv.map(function (r) { return "<tr><td><code>" + r.maDV + "</code></td><td>" + r.tenDV + "</td></tr>"; }).join("") : '<tr><td colspan="2">(Rỗng)</td></tr>') +
          "</tbody></table></div>" +
          '<div class="table-wrap"><table><thead><tr><th colspan="3">NHANVIEN (<u>maNV</u>, ten, maDV→DONVI)</th></tr><tr><th><u>maNV</u> (PK)</th><th>ten</th><th>maDV (FK)</th></tr></thead><tbody>' +
            nv.map(function (r) {
              return "<tr><td><code>" + r.maNV + "</code></td><td>" + r.ten + "</td><td><code>" + (r.maDV === null ? "NULL" : r.maDV) + "</code></td></tr>";
            }).join("") +
          "</tbody></table></div>" +
        "</div>";
    }

    root.addEventListener("click", function (e) {
      var btn = e.target.closest("[data-cs-action]");
      if (!btn) return;
      var act = btn.getAttribute("data-cs-action");
      dv = JSON.parse(JSON.stringify(baseDV));
      nv = JSON.parse(JSON.stringify(baseNV));

      if (act === "reset") {
        render("Đã khôi phục dữ liệu mẫu hợp lệ.", "def");
      } else if (act === "pk-dup") {
        render("❌ LỖI Ràng buộc Khóa (Entity/Key): INSERT (101, 'Lan', 4) bị TỪ CHỐI vì maNV=101 đã tồn tại (Error 1062: Duplicate entry '101').", "trap");
      } else if (act === "pk-null") {
        render("❌ LỖI Toàn vẹn thực thể: INSERT (NULL, 'Lan', 4) bị TỪ CHỐI vì khóa chính maNV không được NULL (Error 1048: Column 'maNV' cannot be null).", "trap");
      } else if (act === "fk-bad") {
        render("❌ LỖI Toàn vẹn tham chiếu: INSERT (104, 'An', 99) bị TỪ CHỐI vì DONVI không có maDV=99 (Error 1452: Cannot add or update a child row).", "trap");
      } else if (act === "del-restrict") {
        render("❌ LỖI ON DELETE RESTRICT (mặc định): Không thể DELETE DONVI(5) vì nhân viên 101, 102 đang tham chiếu maDV=5.", "trap");
      } else if (act === "del-cascade") {
        dv = dv.filter(function (r) { return r.maDV !== 5; });
        nv = nv.filter(function (r) { return r.maDV !== 5; });
        render("✅ ON DELETE CASCADE: Xóa DONVI(5) và tự động XÓA dây chuyền nhân viên 101, 102.", "formula");
      } else if (act === "del-setnull") {
        dv = dv.filter(function (r) { return r.maDV !== 5; });
        nv.forEach(function (r) { if (r.maDV === 5) r.maDV = null; });
        render("✅ ON DELETE SET NULL: Xóa DONVI(5) và đặt maDV = NULL cho nhân viên 101, 102 (chỉ hợp lệ khi cột FK không bị NOT NULL và không nằm trong PK!).", "formula");
      }
    });

    render("Trạng thái ban đầu hợp lệ. Hãy bấm các nút bên trên để thử từng thao tác gây lỗi hoặc ON DELETE.", "def");
  }

  /* ========================================================================
     4. UI Mount: Stage 3 RA <-> MySQL 8 Translator (#raSqlTranslator)
     ======================================================================== */
  var RA_ITEMS = [
    {
      label: "σ Chọn + π Chiếu",
      ra: "π HọTên, Lương ( σ MãĐV=5 ∧ Lương>30000 (NHANVIEN) )",
      sql: "SELECT HoTen, Luong\nFROM NHANVIEN\nWHERE MaDV = 5 AND Luong > 30000;",
      note: "ĐSQH <code>π</code> tự khử trùng; SQL <code>SELECT</code> giữ trùng nếu không ghi <code>SELECT DISTINCT</code>!"
    },
    {
      label: "⋈ Inner Join",
      ra: "π TênĐV, TênDA ( DONVI ⋈_{MãĐV=MãĐV} DUAN )",
      sql: "SELECT d.TenDV, p.TenDA\nFROM DONVI d\nJOIN DUAN p ON d.MaDV = p.MaDV;",
      note: "Tránh viết <code>NATURAL JOIN</code> trong thi thực hành vì dễ khớp nhầm cột trùng tên ngoài ý muốn; luôn dùng <code>JOIN ... ON</code>. Dòng có FK = <code>NULL</code> không bao giờ ghép được."
    },
    {
      label: "⟕ Left Join tìm 'không có'",
      ra: "NV_KOCON ← NHANVIEN − π_{all NV} (NHANVIEN ⋈ PHUTHUOC)\n(hoặc kiểm tra NULL sau ⟕)",
      sql: "SELECT nv.MaNV, nv.Ten\nFROM NHANVIEN nv\nLEFT JOIN PHUTHUOC pt ON nv.MaNV = pt.MaNV\nWHERE pt.MaNV IS NULL;",
      note: "Bẫy kinh điển: Dùng <code>WHERE pt.MaNV IS NULL</code> chứ tuyệt đối không viết <code>= NULL</code>."
    },
    {
      label: "∪ / ∩ / − Tập hợp",
      ra: "R ∪ S  |  R ∩ S  |  R − S  (phải cùng bậc & tương thích miền)",
      sql: "-- MySQL 8.0.31+ hỗ trợ đủ UNION, INTERSECT, EXCEPT\n(SELECT MaNV FROM A) EXCEPT (SELECT MaNV FROM B);",
      note: "Trên MySQL cũ (&lt; 8.0.31) chưa có <code>EXCEPT / INTERSECT</code> phải thay bằng <code>NOT IN / NOT EXISTS</code> hoặc <code>IN / INNER JOIN</code>."
    },
    {
      label: "ℱ Gom nhóm & Having",
      ra: "MãĐV ℱ COUNT(MaNV), AVG(Luong) (NHANVIEN)",
      sql: "SELECT MaDV, COUNT(*) AS SoNV, AVG(Luong) AS LuongTB\nFROM NHANVIEN\nGROUP BY MaDV\nHAVING COUNT(*) >= 2;",
      note: "MySQL 8 bật <code>ONLY_FULL_GROUP_BY</code>: cột không nằm trong hàm gộp ở <code>SELECT</code> bắt buộc phải có trong <code>GROUP BY</code>, và <code>GROUP BY</code> không còn tự động sort nên phải thêm <code>ORDER BY</code>!"
    },
    {
      label: "÷ Phép chia ('với mọi')",
      ra: "Q ← π_{MaNV,MaDA}(NHANVIEN_DUAN) ÷ π_{MaDA}(σ_{MaDV=5}(DUAN))\nTương đương: T ← π_X(R); S ← π_Y(B); T − π_X((T × S) − R)",
      sql: "SELECT nv.MaNV, nv.Ten\nFROM NHANVIEN nv\nWHERE NOT EXISTS (\n  SELECT p.MaDA FROM DUAN p WHERE p.MaDV = 5\n  AND NOT EXISTS (\n    SELECT 1 FROM NHANVIEN_DUAN pc\n    WHERE pc.MaNV = nv.MaNV AND pc.MaDA = p.MaDA\n  )\n);",
      note: "Đọc bằng tiếng Việt cực dễ: <em>\"Tìm nhân viên KHÔNG tồn tại dự án nào của phòng 5 mà nhân viên đó KHÔNG làm\"</em> (NOT EXISTS kép)."
    }
  ];

  function initRASQLTranslator() {
    var root = document.getElementById("raSqlTranslator");
    if (!root) return;
    var chips = document.getElementById("raSqlChips");
    var view = document.getElementById("raSqlView");

    function show(idx) {
      var item = RA_ITEMS[idx] || RA_ITEMS[0];
      var btns = chips.querySelectorAll(".preset-chip");
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("active", i === idx);
      view.innerHTML =
        '<div class="grid-2">' +
          '<div class="callout callout-intuition" style="margin:0;"><div class="callout-title">Đại số Quan hệ (Slide chuẩn)</div><div class="math-block" style="margin:0;">' + item.ra.replace(/\n/g, "<br/>") + "</div></div>" +
          '<div class="callout callout-formula" style="margin:0;"><div class="callout-title">SQL chuẩn MySQL 8.0+</div><pre style="margin:0;">' + item.sql + "</pre></div>" +
        "</div>" +
        '<div class="callout callout-trap" style="margin:0.65rem 0 0;"><div class="callout-title">Điểm ăn tiền &amp; Bẫy chấm điểm</div><p style="margin:0; font-size:0.89rem;">' + item.note + "</p></div>";
    }

    chips.innerHTML = RA_ITEMS.map(function (it, idx) {
      return '<button type="button" class="preset-chip" data-ra-idx="' + idx + '">' + it.label + "</button>";
    }).join("");
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-ra-idx]");
      if (b) show(parseInt(b.getAttribute("data-ra-idx"), 10));
    });
    show(0);
  }

  /* ========================================================================
     5. UI Mount: Stage 5 ER/EER -> Relational Mapper (#eerMapperTool)
     ======================================================================== */
  var EER_CASES = [
    {
      label: "1:1 (Tùy tham gia)",
      rule: "Bước 3: Gom 2 bảng nếu cả hai toàn phần; hoặc đặt FK của bên còn lại vào bên tham gia toàn phần (total). Ví dụ: DONVI (toàn phần với QUAN_LY) giữ FK MaNQL → NHANVIEN.",
      sql: "ALTER TABLE DONVI ADD MaNQL INT NOT NULL UNIQUE,\n  ADD CONSTRAINT fk_nql FOREIGN KEY (MaNQL) REFERENCES NHANVIEN(MaNV);"
    },
    {
      label: "1:N (Chuyển FK bên N)",
      rule: "Bước 4: Không tạo bảng mới. Lấy PK của bên 1 bỏ sang làm FK ở bên N (kèm mọi thuộc tính của liên kết nếu có). Ví dụ: NHANVIEN giữ MaDV → DONVI.",
      sql: "ALTER TABLE NHANVIEN ADD MaDV INT NOT NULL,\n  ADD FOREIGN KEY (MaDV) REFERENCES DONVI(MaDV);"
    },
    {
      label: "M:N (Bắt buộc bảng mới)",
      rule: "Bước 5: Bắt buộc tách thành bảng mới có PK = cặp (PK_A, PK_B) đóng vai trò đồng thời 2 FK + thuộc tính của liên kết.",
      sql: "CREATE TABLE NHANVIEN_DUAN (\n  MaNV INT, MaDA INT, SoGio DECIMAL(5,1),\n  PRIMARY KEY (MaNV, MaDA),\n  FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV),\n  FOREIGN KEY (MaDA) REFERENCES DUAN(MaDA)\n);"
    },
    {
      label: "Thực thể yếu",
      rule: "Bước 2: Tạo bảng mới. PK của bảng mới = PK(Thực thể chủ) + Khóa bộ phận; đồng thời FK → Thực thể chủ thường đi kèm ON DELETE CASCADE.",
      sql: "CREATE TABLE PHUTHUOC (\n  MaNV INT, TenPT VARCHAR(50), QuanHe VARCHAR(30),\n  PRIMARY KEY (MaNV, TenPT),\n  FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV) ON DELETE CASCADE\n);"
    },
    {
      label: "EER 8A (Tổng quát: nhiều bảng)",
      rule: "8A (Dùng được cho mọi d/o, total/partial — nhưng hợp lý nhất với Total + Disjoint/Overlap): 1 bảng L(cha) + k bảng con chứa (PK_cha là PK kiêm FK) + thuộc tính riêng của lớp con.",
      sql: "CREATE TABLE KY_SU (MaNV INT PRIMARY KEY, ChuyenNganh VARCHAR(60),\n  FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV));"
    },
    {
      label: "EER 8B (Chỉ các bảng con — d & total)",
      rule: "8B (Chỉ hợp lệ khi rời rạc Disjoint + Toàn phần Total): Không tạo bảng cha! Mỗi lớp con ôm toàn bộ thuộc tính chung của cha + thuộc tính riêng của nó.",
      sql: "CREATE TABLE XE_HOI (BienSo VARCHAR(15) PRIMARY KEY, Gia DECIMAL(12,0), SoCho INT);\nCREATE TABLE XE_TAI (BienSo VARCHAR(15) PRIMARY KEY, Gia DECIMAL(12,0), TrongTai INT);"
    },
    {
      label: "EER 8C (1 bảng gộp + Type — Disjoint)",
      rule: "8C (Chỉ nên dùng khi Disjoint 'd' và lớp con ít thuộc tính riêng): Gộp tất cả vào 1 bảng cha, thêm 1 cột phân loại (LoaiNV) và cho các cột riêng phép NULL.",
      sql: "CREATE TABLE NHANVIEN_ALL (MaNV INT PRIMARY KEY, Ten VARCHAR(80), LoaiNV ENUM('THUKY','KYSU'), TocDoGo INT NULL, ChuyenNganh VARCHAR(60) NULL);"
    },
    {
      label: "EER 8D (1 bảng + cờ Boolean — Overlap)",
      rule: "8D (Dùng cho Overlap 'o' và ít thuộc tính riêng): Gộp 1 bảng cha, thêm k cờ BOOLEAN (LaKySu, LaQuanLy...) để một thực thể thuộc nhiều lớp con cùng lúc.",
      sql: "CREATE TABLE MAT_HANG (MaMH INT PRIMARY KEY, LaSPCongNghiep BOOLEAN, LaLinhKien BOOLEAN, NgaySX DATE NULL, NhaCC VARCHAR(60) NULL);"
    },
    {
      label: "Category (Union Type ∪)",
      rule: "Khi các lớp cha có PK khác kiểu/tên (VD: CaNhan[CMND], CongTy[MaSoThue], NganHang[MaNH] → CHUSOHUU): Tạo Khóa thay thế (Surrogate Key như MaChuSoHuu) làm PK ở bảng Category rồi gắn FK về ngược các bảng cha!",
      sql: "CREATE TABLE CHUSOHUU (MaCSH INT AUTO_INCREMENT PRIMARY KEY);\nALTER TABLE CA_NHAN ADD MaCSH INT UNIQUE REFERENCES CHUSOHUU(MaCSH);"
    }
  ];

  function initEERMapper() {
    var root = document.getElementById("eerMapperTool");
    if (!root) return;
    var chips = document.getElementById("eerMapperChips");
    var view = document.getElementById("eerMapperView");

    function show(idx) {
      var item = EER_CASES[idx] || EER_CASES[0];
      var btns = chips.querySelectorAll(".preset-chip");
      for (var i = 0; i < btns.length; i++) btns[i].classList.toggle("active", i === idx);
      view.innerHTML =
        '<div class="callout callout-formula" style="margin:0 0 0.65rem;"><div class="callout-title">Quy tắc ánh xạ chuẩn</div><p style="margin:0; font-size:0.9rem;">' + item.rule + "</p></div>" +
        '<pre style="margin:0;">' + item.sql + "</pre>";
    }

    chips.innerHTML = EER_CASES.map(function (it, idx) {
      return '<button type="button" class="preset-chip" data-eer-idx="' + idx + '">' + it.label + "</button>";
    }).join("");
    chips.addEventListener("click", function (e) {
      var b = e.target.closest("[data-eer-idx]");
      if (b) show(parseInt(b.getAttribute("data-eer-idx"), 10));
    });
    show(0);
  }

  var API = {
    parseSchema: parseSchema,
    parseFDs: parseFDs,
    computeClosure: computeClosure,
    findAllCandidateKeys: findAllCandidateKeys,
    computeMinimalCover: computeMinimalCover,
    areFDsEquivalent: areFDsEquivalent,
    analyzeNormalForms: analyzeNormalForms,
    synthesize3NF: synthesize3NF,
    decomposeBCNF: decomposeBCNF
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  } else {
    global.CSDLEngine = API;
    document.addEventListener("DOMContentLoaded", function () {
      initFDWorkbench();
      initConstraintSim();
      initRASQLTranslator();
      initEERMapper();
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
