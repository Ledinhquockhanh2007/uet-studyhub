/* ==========================================================================
   UET StudyHub — CSDL (UET.IS2099) Engine & Interactive Simulators
   100% file:// & Offline Safe, Zero Dependencies, Node-Testable
   ========================================================================== */
(function (global) {
  "use strict";

  /* ========================================================================
     1. FD, Closure, Keys, Minimal Cover, Normal Forms & Chase Lossless Engine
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

  function tokenizeAttrs(str, singleCharHint) {
    var raw = String(str || "").trim();
    if (!raw) return [];
    if (/[,;\s]+/.test(raw)) {
      var parts = raw.split(/[,;\s]+/).filter(Boolean);
      var splitSingle = [];
      for (var i = 0; i < parts.length; i++) {
        var tok = parts[i];
        if (singleCharHint && tok.length > 1 && /^[A-Za-z0-9]+$/.test(tok)) {
          for (var k = 0; k < tok.length; k++) splitSingle.push(tok[k]);
        } else {
          splitSingle.push(tok);
        }
      }
      return uniqSorted(splitSingle);
    }
    if (/^[A-Za-z0-9]+$/.test(raw)) {
      return uniqSorted(raw.split(""));
    }
    return uniqSorted([raw]);
  }

  function parseSchema(str) {
    var clean = String(str || "").trim();
    var m = clean.match(/^[A-Za-z0-9_]+\s*\((.+)\)$/);
    if (m) clean = m[1];
    return tokenizeAttrs(clean, false);
  }

  function parseFDs(str, schemaAttrs) {
    var lines = String(str || "")
      .replace(/→|->|=>/g, "->")
      .split(/[,;\n\r]+/)
      .map(function (s) { return s.trim(); })
      .filter(Boolean);

    var useSingleChar = !schemaAttrs || schemaAttrs.every(function (a) { return a.length === 1; });
    function parseSide(sideStr) {
      return tokenizeAttrs(sideStr, useSingleChar);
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

  function formatFD(fd) {
    return fd.lhs.join("") + " → " + fd.rhs.join("");
  }

  function computeClosure(attrs, fds, schemaAttrs) {
    var singleChar = !schemaAttrs || schemaAttrs.every(function (a) { return a.length === 1; });
    var init = uniqSorted(Array.isArray(attrs) ? attrs : tokenizeAttrs(attrs, singleChar));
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
    var cl = computeClosure(candAttrs, fds, schemaAttrs).closure;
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
    var L = [];
    var M = [];
    var R = [];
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

  function areFDsEquivalent(f1, f2, schemaAttrs) {
    function entails(src, target) {
      for (var i = 0; i < target.length; i++) {
        var cl = computeClosure(target[i].lhs, src, schemaAttrs).closure;
        var clSet = {};
        cl.forEach(function (a) { clSet[a] = true; });
        if (!isSubset(target[i].rhs, clSet)) return false;
      }
      return true;
    }
    return entails(f1, f2) && entails(f2, f1);
  }

  function computeMinimalCover(fds, schemaAttrs) {
    var logs = [];
    var g = [];
    var seen1 = {};
    for (var i = 0; i < fds.length; i++) {
      var lhs = uniqSorted(fds[i].lhs);
      var rhs = uniqSorted(fds[i].rhs);
      for (var j = 0; j < rhs.length; j++) {
        if (lhs.indexOf(rhs[j]) !== -1) continue;
        var sig = lhs.join(",") + "->" + rhs[j];
        if (!seen1[sig]) {
          seen1[sig] = true;
          g.push({ lhs: lhs, rhs: [rhs[j]] });
        }
      }
    }
    logs.push("Bước 1 (Tách vế phải đơn & bỏ tầm thường): { " + g.map(formatFD).join(", ") + " }");

    var step2Notes = [];
    for (var idx = 0; idx < g.length; idx++) {
      var fd = g[idx];
      if (fd.lhs.length <= 1) continue;
      var k = 0;
      while (k < fd.lhs.length && fd.lhs.length > 1) {
        var attrOut = fd.lhs[k];
        var reducedLhs = fd.lhs.slice(0, k).concat(fd.lhs.slice(k + 1));
        var cl = computeClosure(reducedLhs, g, schemaAttrs).closure;
        if (cl.indexOf(fd.rhs[0]) !== -1) {
          step2Notes.push("Trong " + formatFD(fd) + ": " + reducedLhs.join("") + "⁺ chứa " + fd.rhs[0] + " ⇒ bỏ " + attrOut);
          fd.lhs = reducedLhs;
        } else {
          k += 1;
        }
      }
    }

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

    var step3Notes = [];
    var m = 0;
    while (m < g.length) {
      var candidate = g[m];
      var without = g.slice(0, m).concat(g.slice(m + 1));
      var clWithout = computeClosure(candidate.lhs, without, schemaAttrs).closure;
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

    var violations2NF = [];
    var seen2NF = {};
    var violations3NF = [];
    var seen3NF = {};
    var violationsBCNF = [];
    var seenBCNF = {};

    function add2NF(msg, sig) {
      if (!seen2NF[sig]) { seen2NF[sig] = true; violations2NF.push(msg); }
    }
    function add3NF(msg, sig) {
      if (!seen3NF[sig]) { seen3NF[sig] = true; violations3NF.push(msg); }
    }
    function addBCNF(msg, sig) {
      if (!seenBCNF[sig]) { seenBCNF[sig] = true; violationsBCNF.push(msg); }
    }

    // 1. Check direct and minimal-cover FDs for BCNF / 3NF (general 4.4.1 definitions)
    var mc = computeMinimalCover(fds, attrs);
    var candidateFDs = [];
    fds.forEach(function (fd) {
      fd.rhs.forEach(function (b) {
        if (fd.lhs.indexOf(b) === -1) candidateFDs.push({ lhs: uniqSorted(fd.lhs), rhs: [b] });
      });
    });
    mc.cover.forEach(function (fd) {
      candidateFDs.push({ lhs: uniqSorted(fd.lhs), rhs: [fd.rhs[0]] });
    });

    candidateFDs.forEach(function (fd) {
      var target = fd.rhs[0];
      var lhsStr = fd.lhs.join("");
      var fdSig = lhsStr + "->" + target;
      var lhsSuper = isSuperkey(fd.lhs, attrs, fds);
      var targetPrime = Boolean(primeSet[target]);

      if (!lhsSuper) {
        addBCNF(formatFD(fd) + " (vế trái " + lhsStr + " không là siêu khóa)", fdSig);
        if (!targetPrime) {
          add3NF(formatFD(fd) + " (" + lhsStr + " không là siêu khóa & " + target + " không là thuộc tính khóa)", fdSig);
        }
      }
    });

    // 2. TRUE 2NF check: compute closure S+ of EVERY non-empty proper subset S ⊂ K of EVERY candidate key K!
    // Catches hidden partial dependencies inferred via F+ (e.g. R(A,B,C,D), F={A->C, C->A, AC->D} -> A+ contains D!).
    keyInfo.keys.forEach(function (ck) {
      if (ck.length <= 1) return;
      var ckName = ck.join("");
      var kLen = ck.length;
      var maxMask = (1 << kLen) - 1;
      for (var mask = 1; mask < maxMask; mask++) {
        var sub = [];
        for (var bit = 0; bit < kLen; bit++) {
          if (mask & (1 << bit)) sub.push(ck[bit]);
        }
        var subCl = computeClosure(sub, fds, attrs).closure;
        for (var ci = 0; ci < subCl.length; ci++) {
          var attrB = subCl[ci];
          if (sub.indexOf(attrB) !== -1) continue;
          if (!primeSet[attrB]) {
            var pSig = sub.join("") + "->" + attrB + "|of:" + ckName;
            add2NF(
              sub.join("") + " → " + attrB + " (vì {" + sub.join(",") + "}⁺ = {" + subCl.join(",") + "}, phụ thuộc bộ phận vào khóa " + ckName + ")",
              pSig
            );
            add3NF(
              sub.join("") + " → " + attrB + " (suy diễn từ F⁺; " + sub.join("") + " không là siêu khóa & " + attrB + " không khóa)",
              sub.join("") + "->" + attrB
            );
            addBCNF(
              sub.join("") + " → " + attrB + " (vế trái " + sub.join("") + " không là siêu khóa)",
              sub.join("") + "->" + attrB
            );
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
    var sub = uniqSorted(subAttrs);
    var subSet = {};
    sub.forEach(function (a) { subSet[a] = true; });
    var n = sub.length;

    if (n <= 12) {
      var projected = [];
      var maxMask = (1 << n) - 1;
      for (var mask = 1; mask <= maxMask; mask++) {
        var lhs = [];
        for (var bit = 0; bit < n; bit++) {
          if (mask & (1 << bit)) lhs.push(sub[bit]);
        }
        var cl = computeClosure(lhs, allFDs, sub).closure;
        var rhs = cl.filter(function (a) { return subSet[a] && lhs.indexOf(a) === -1; });
        if (rhs.length) projected.push({ lhs: lhs, rhs: rhs });
      }
      return computeMinimalCover(projected, sub).cover;
    }

    // Fallback for very wide schemas (>12 cols): transitive elimination of attributes outside subSet
    var cur = [];
    allFDs.forEach(function (fd) {
      fd.rhs.forEach(function (b) {
        if (fd.lhs.indexOf(b) === -1) cur.push({ lhs: fd.lhs.slice(), rhs: [b] });
      });
    });
    var allSet = {};
    cur.forEach(function (fd) {
      fd.lhs.concat(fd.rhs).forEach(function (a) { allSet[a] = true; });
    });
    Object.keys(allSet).forEach(function (x) {
      if (subSet[x]) return;
      var intoX = cur.filter(function (fd) { return fd.rhs[0] === x; });
      var fromX = cur.filter(function (fd) { return fd.lhs.indexOf(x) !== -1 && fd.rhs[0] !== x; });
      cur = cur.filter(function (fd) { return fd.rhs[0] !== x && fd.lhs.indexOf(x) === -1; });
      intoX.forEach(function (f1) {
        fromX.forEach(function (f2) {
          var newLhs = uniqSorted(f1.lhs.concat(f2.lhs.filter(function (a) { return a !== x; })));
          if (newLhs.indexOf(f2.rhs[0]) === -1) {
            cur.push({ lhs: newLhs, rhs: [f2.rhs[0]] });
          }
        });
      });
    });
    var filtered = cur.filter(function (fd) {
      return isSubset(fd.lhs, subSet) && subSet[fd.rhs[0]];
    });
    return computeMinimalCover(filtered, sub).cover;
  }

  function checkDependencyPreservation(fds, relations, schemaAttrs) {
    var unionProjectedFDs = [];
    relations.forEach(function (rel) {
      unionProjectedFDs = unionProjectedFDs.concat(projectFDs(rel, fds));
    });
    var lost = [];
    fds.forEach(function (fd) {
      var cl = computeClosure(fd.lhs, unionProjectedFDs, schemaAttrs).closure;
      var clSet = {};
      cl.forEach(function (a) { clSet[a] = true; });
      if (!isSubset(fd.rhs, clSet)) {
        lost.push(formatFD(fd));
      }
    });
    return {
      preserved: lost.length === 0,
      lostFDs: lost,
      projectedFDs: unionProjectedFDs
    };
  }

  function checkLosslessJoin(schemaAttrs, fds, relations) {
    var attrs = uniqSorted(schemaAttrs);
    var rels = relations.map(function (r) { return uniqSorted(r); });
    if (!rels.length) return { isLossless: false, reason: "Danh sách lược đồ con rỗng.", steps: [] };

    // 1. Attribute preservation check
    var covered = {};
    rels.forEach(function (r) { r.forEach(function (a) { covered[a] = true; }); });
    var missing = attrs.filter(function (a) { return !covered[a]; });
    if (missing.length) {
      return {
        isLossless: false,
        reason: "Mất thuộc tính " + missing.join(", ") + " khỏi phép phân rã.",
        steps: []
      };
    }

    // 2. Fast binary theorem path for 2 relations
    if (rels.length === 2) {
      var r1Set = {}, r2Set = {};
      rels[0].forEach(function (a) { r1Set[a] = true; });
      rels[1].forEach(function (a) { r2Set[a] = true; });
      var inter = rels[0].filter(function (a) { return r2Set[a]; });
      if (!inter.length) {
        return {
          isLossless: false,
          reason: "R1 ∩ R2 = ∅ (tích Đề-các trực tiếp ⇒ Lossy).",
          steps: []
        };
      }
      var cl = computeClosure(inter, fds, attrs).closure;
      var clSet = {};
      cl.forEach(function (a) { clSet[a] = true; });
      var coversR1 = isSubset(rels[0], clSet);
      var coversR2 = isSubset(rels[1], clSet);
      if (coversR1 || coversR2) {
        return {
          isLossless: true,
          reason: "Giao {" + inter.join(",") + "}⁺ = {" + cl.join(",") + "} chứa trọn " + (coversR1 ? "R1(" + rels[0].join("") + ")" : "R2(" + rels[1].join("") + ")"),
          steps: []
        };
      }
      return {
        isLossless: false,
        reason: "Giao {" + inter.join(",") + "}⁺ = {" + cl.join(",") + "} không chứa trọn R1 lẫn R2 ⇒ Lossy.",
        steps: []
      };
    }

    // 3. General Tableau Chase Algorithm (Elmasri Algorithm 15.3) for k >= 2 relations
    var colIdx = {};
    attrs.forEach(function (a, j) { colIdx[a] = j; });
    var table = rels.map(function (r, i) {
      var rSet = {};
      r.forEach(function (a) { rSet[a] = true; });
      return attrs.map(function (a, j) {
        return rSet[a] ? "a_" + a : "b_" + i + "_" + j;
      });
    });

    function hasFullARow() {
      for (var i = 0; i < table.length; i++) {
        var ok = true;
        for (var j = 0; j < attrs.length; j++) {
          if (table[i][j] !== "a_" + attrs[j]) { ok = false; break; }
        }
        if (ok) return i;
      }
      return -1;
    }

    var singletonFDs = [];
    fds.forEach(function (fd) {
      fd.rhs.forEach(function (b) {
        if (fd.lhs.indexOf(b) === -1) singletonFDs.push({ lhs: fd.lhs, rhs: [b] });
      });
    });

    var steps = [];
    var changed = true;
    while (changed) {
      changed = false;
      for (var fi = 0; fi < singletonFDs.length; fi++) {
        var fd = singletonFDs[fi];
        var targetCol = colIdx[fd.rhs[0]];
        if (targetCol === undefined) continue;

        // Group rows sharing identical values across ALL LHS columns
        var groups = {};
        for (var r = 0; r < table.length; r++) {
          var sig = fd.lhs.map(function (a) { return table[r][colIdx[a]]; }).join("|");
          if (!groups[sig]) groups[sig] = [];
          groups[sig].push(r);
        }

        Object.keys(groups).forEach(function (sig) {
          var rows = groups[sig];
          if (rows.length < 2) return;
          // Choose canonical symbol: prefer "a_*" if present, else smallest existing "b_*"
          var chosen = table[rows[0]][targetCol];
          for (var k = 1; k < rows.length; k++) {
            var val = table[rows[k]][targetCol];
            if (val.indexOf("a_") === 0) { chosen = val; break; }
            if (chosen.indexOf("a_") !== 0 && val < chosen) chosen = val;
          }
          var mergedAny = false;
          for (var k2 = 0; k2 < rows.length; k2++) {
            if (table[rows[k2]][targetCol] !== chosen) {
              table[rows[k2]][targetCol] = chosen;
              changed = true;
              mergedAny = true;
            }
          }
          if (mergedAny) {
            steps.push("Áp " + formatFD(fd) + " trên các hàng [" + rows.map(function (x) { return "R" + (x + 1); }).join(", ") + "] ⇒ đồng nhất cột " + fd.rhs[0] + " = " + (chosen.indexOf("a_") === 0 ? "a(" + fd.rhs[0] + ")" : chosen));
          }
        });

        var winRow = hasFullARow();
        if (winRow !== -1) {
          return {
            isLossless: true,
            reason: "Thuật toán Chase: Hàng R" + (winRow + 1) + " đã phủ toàn ký hiệu a ⇒ Bảo toàn kết nối (Lossless Join).",
            steps: steps
          };
        }
      }
    }

    var finalWin = hasFullARow();
    if (finalWin !== -1) {
      return {
        isLossless: true,
        reason: "Thuật toán Chase: Hàng R" + (finalWin + 1) + " đã phủ toàn ký hiệu a ⇒ Lossless Join.",
        steps: steps
      };
    }
    return {
      isLossless: false,
      reason: "Thuật toán Chase dừng mà không có hàng nào phủ toàn ký hiệu a ⇒ Phân rã làm mất thông tin (Lossy Join).",
      steps: steps
    };
  }

  function synthesize3NF(schemaAttrs, fds) {
    var attrs = uniqSorted(schemaAttrs);
    var mc = computeMinimalCover(fds, attrs);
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

    var losslessInfo = checkLosslessJoin(attrs, fds, relations);
    var depInfo = checkDependencyPreservation(fds, relations, attrs);

    return {
      minimalCover: mc.cover,
      relations: relations,
      addedKeyRel: addedKeyRel,
      candidateKeys: keyInfo.keys,
      isLossless: losslessInfo.isLossless,
      preservesDeps: depInfo.preserved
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
      var cl = computeClosure(violating.lhs, localFDs, curAttrs).closure.filter(function (a) {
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

    var depInfo = checkDependencyPreservation(fds, result, attrs);
    var losslessInfo = checkLosslessJoin(attrs, fds, result);

    return {
      relations: result,
      steps: steps,
      preservesDeps: depInfo.preserved,
      lostFDs: depInfo.lostFDs,
      isLossless: losslessInfo.isLossless
    };
  }

  /* ========================================================================
     2. UI Mount: Stage 6 FD & Normalization Workbench (#fdWorkbench)
     ======================================================================== */
  var FD_PRESETS = [
    { label: "Test P0 (2NF ẩn): R(A,B,C,D) {A→C, C→A, AC→D}", schema: "A B C D", fds: "A->C, C->A, AC->D", x: "A", decomp: "ACD, AB" },
    { label: "BT 2a Ch.4: R(A..J)", schema: "A B C D E F G H I J", fds: "AB->C, A->DE, B->F, F->GH, D->IJ", x: "A B", decomp: "ABC, ADE, BF, FGH, DIJ" },
    { label: "BT 3 Ch.4: R(A..E)", schema: "A B C D E", fds: "AB->C, CD->E, DE->B", x: "A B", decomp: "" },
    { label: "Bẫy 3NF ≠ BCNF: R(A,B,C)", schema: "A B C", fds: "AB->C, C->B", x: "C", decomp: "CB, AC" },
    { label: "EMP_PROJ (S,P,H,E,N,L)", schema: "S P H E N L", fds: "SP->H, S->E, P->NL", x: "S P", decomp: "SPH, SE, PNL" }
  ];

  function initFDWorkbench() {
    var root = document.getElementById("fdWorkbench");
    if (!root) return;

    var schemaIn = document.getElementById("fdSchemaInput");
    var fdsIn = document.getElementById("fdListInput");
    var closureIn = document.getElementById("fdClosureInput");
    var decompIn = document.getElementById("fdDecompInput");
    var presetsEl = document.getElementById("fdPresets");
    var outEl = document.getElementById("fdOutput");

    function runAnalysis() {
      var schema = parseSchema(schemaIn.value);
      var fds = parseFDs(fdsIn.value, schema);
      if (!schema.length) {
        outEl.innerHTML = '<div class="callout callout-trap"><div class="callout-title">Chưa có thuộc tính lược đồ R</div></div>';
        return;
      }

      var singleChar = schema.every(function (a) { return a.length === 1; });
      var targetX = closureIn.value.trim() ? tokenizeAttrs(closureIn.value, singleChar) : (fds.length ? fds[0].lhs : [schema[0]]);
      var clRes = computeClosure(targetX, fds, schema);
      var targetIsSuper = isSuperkey(targetX, schema, fds);
      var nf = analyzeNormalForms(schema, fds);
      var mc = computeMinimalCover(fds, schema);
      var s3 = synthesize3NF(schema, fds);
      var bc = decomposeBCNF(schema, fds);

      // Custom decomposition verification (Chase Lossless + Dependency Preservation)
      var customDecompHTML = "";
      if (decompIn && decompIn.value.trim()) {
        var relParts = decompIn.value.split(/[;,\n]+/).map(function (p) { return parseSchema(p); }).filter(function (a) { return a.length > 0; });
        if (relParts.length) {
          var lRes = checkLosslessJoin(schema, fds, relParts);
          var dRes = checkDependencyPreservation(fds, relParts, schema);
          customDecompHTML =
            '<div class="callout ' + (lRes.isLossless ? "callout-formula" : "callout-trap") + '" style="margin-top:0.75rem;">' +
              '<div class="callout-title">5. Kiểm định Phân rã của bạn: ' + relParts.map(function (r, idx) { return "R" + (idx + 1) + "(" + r.join(",") + ")"; }).join(" | ") + "</div>" +
              '<p style="margin:0 0 0.35rem; font-size:0.87rem;"><strong>Kết nối (Lossless Join):</strong> ' + (lRes.isLossless ? '<span class="badge badge-ok">✓ Bảo toàn thông tin</span> ' : '<span class="badge badge-danger">✗ Mất thông tin (Lossy)</span> ') + lRes.reason + "</p>" +
              (lRes.steps.length ? '<ol style="margin:0 0 0.45rem; padding-left:1.15rem; font-size:0.82rem;"><li>' + lRes.steps.join("</li><li>") + "</li></ol>" : "") +
              '<p style="margin:0; font-size:0.87rem;"><strong>Bảo toàn phụ thuộc hàm:</strong> ' + (dRes.preserved ? '<span class="badge badge-ok">✓ Bảo toàn 100% F</span>' : '<span class="badge badge-warn">⚠ Mất: ' + dRes.lostFDs.join(", ") + "</span>") + "</p>" +
            "</div>";
        }
      }

      outEl.innerHTML =
        '<div class="grid-2">' +
          '<div class="callout callout-def" style="margin:0;">' +
            '<div class="callout-title">1. Bao đóng X⁺ &amp; Khóa dự tuyển</div>' +
            '<p style="margin:0 0 0.4rem;"><strong>{' + targetX.join(",") + '}⁺</strong> = <code>{' + clRes.closure.join(", ") + '}</code>' +
              (targetIsSuper ? ' <span class="badge badge-ok">Là siêu khóa!</span>' : ' <span class="badge">Chưa phủ hết R</span>') +
            "</p>" +
            (clRes.rounds.length ? '<ul style="margin:0 0 0.5rem; padding-left:1.1rem; font-size:0.84rem;"><li>' + clRes.rounds.join("</li><li>") + "</li></ul>" : "") +
            '<p style="margin:0; font-size:0.86rem;"><strong>Phân hoạch:</strong> L = <code>{' + (nf.keyInfo.L.join(",") || "∅") + '}</code> · M = <code>{' + (nf.keyInfo.M.join(",") || "∅") + '}</code> · R = <code>{' + (nf.keyInfo.R.join(",") || "∅") + '}</code><br/>' +
            '<strong>Mọi khóa dự tuyển:</strong> ' + nf.keyInfo.keys.map(function (k) { return '<span class="badge badge-accent">' + k.join("") + "</span>"; }).join(" ") + '<br/>' +
            '<strong>Thuộc tính khóa (Prime):</strong> <code>{' + nf.primeAttrs.join(",") + '}</code> · <strong>Không khóa:</strong> <code>{' + (nf.nonPrimeAttrs.join(",") || "∅") + '}</code></p>' +
          "</div>" +

          '<div class="callout ' + (nf.highestNF === "BCNF" ? "callout-formula" : "callout-trap") + '" style="margin:0;">' +
            '<div class="callout-title">2. Kết luận Dạng chuẩn (Định nghĩa tổng quát 4.4.1)</div>' +
            '<p style="margin:0 0 0.4rem;">Dạng chuẩn cao nhất hiện tại (giả sử đã đạt 1NF nguyên tố): <span class="badge badge-warn">' + nf.highestNF + "</span></p>" +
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
            '<p style="margin:0.35rem 0 0; font-size:0.82rem;">' +
              (s3.isLossless ? '<span class="badge badge-ok">✓ Lossless Join</span> ' : '<span class="badge badge-danger">✗ Lossy</span> ') +
              (s3.preservesDeps ? '<span class="badge badge-ok">✓ Bảo toàn FD</span>' : "") +
              (s3.addedKeyRel ? " (Đã bổ sung 1 quan hệ chứa khóa để giữ Lossless)" : "") +
            "</p>" +
          "</div>" +
          '<div class="callout callout-def" style="margin:0;">' +
            '<div class="callout-title">4B. Tách BCNF (Lossless)</div>' +
            (bc.steps.length ? '<ul style="margin:0 0 0.35rem; padding-left:1.1rem; font-size:0.83rem;"><li>' + bc.steps.join("</li><li>") + "</li></ul>" : "") +
            '<p style="margin:0; font-size:0.88rem;"><strong>Kết quả:</strong> ' + bc.relations.map(function (r, idx) {
              return "<strong>R" + (idx + 1) + "</strong>(" + r.join(", ") + ")";
            }).join(" &nbsp;|&nbsp; ") + "</p>" +
            '<p style="margin:0.35rem 0 0; font-size:0.82rem;">' +
              (bc.isLossless ? '<span class="badge badge-ok">✓ Lossless Join</span> ' : "") +
              (bc.preservesDeps ? '<span class="badge badge-ok">✓ Bảo toàn FD</span>' : '<span class="badge badge-warn">⚠ Mất bảo toàn FD (' + bc.lostFDs.join(", ") + ')</span>') +
            "</p>" +
          "</div>" +
        "</div>" +
        customDecompHTML;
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
        closureIn.value = p.x || "";
        if (decompIn) decompIn.value = p.decomp || "";
        runAnalysis();
      });
    }

    document.getElementById("fdRunBtn").addEventListener("click", runAnalysis);
    [schemaIn, fdsIn, closureIn, decompIn].forEach(function (el) {
      if (el) el.addEventListener("keydown", function (e) { if (e.key === "Enter") runAnalysis(); });
    });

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
      sql: "-- Bắt buộc dùng DISTINCT để giữ đúng ngữ nghĩa tập hợp của phép chiếu π!\nSELECT DISTINCT HoTen, Luong\nFROM NHANVIEN\nWHERE MaDV = 5 AND Luong > 30000;",
      note: "<strong>Khác biệt cốt lõi:</strong> Phép chiếu <code>π</code> trong ĐSQH trả về <em>tập hợp (không trùng)</em>, nên để tương đương chính xác phải dùng <code>SELECT DISTINCT</code>! Nếu đề SQL hỏi thực tế giữ cả dòng trùng thì mới bỏ <code>DISTINCT</code>."
    },
    {
      label: "⋈ Inner Join",
      ra: "π TênĐV, TênDA ( DONVI ⋈_{MãĐV=MãĐV} DUAN )",
      sql: "SELECT DISTINCT d.TenDV, p.TenDA\nFROM DONVI d\nJOIN DUAN p ON d.MaDV = p.MaDV;",
      note: "Tránh viết <code>NATURAL JOIN</code> trong thi thực hành vì dễ khớp nhầm cột trùng tên ngoài ý muốn; luôn dùng <code>JOIN ... ON</code>. Dòng có FK = <code>NULL</code> không bao giờ ghép được."
    },
    {
      label: "⟕ Left Join tìm 'không có'",
      ra: "NV_KOCON ← π_{MaNV,Ten}(NHANVIEN) − π_{MaNV,Ten}(NHANVIEN ⋈ PHUTHUOC)",
      sql: "SELECT nv.MaNV, nv.Ten\nFROM NHANVIEN nv\nLEFT JOIN PHUTHUOC pt ON nv.MaNV = pt.MaNV\nWHERE pt.MaNV IS NULL;",
      note: "Bẫy kinh điển: Dùng <code>WHERE pt.MaNV IS NULL</code> chứ tuyệt đối không viết <code>= NULL</code>."
    },
    {
      label: "⟗ Full Outer Join (MySQL 8)",
      ra: "R ⟗_{R.A = S.A} S",
      sql: "-- Mô phỏng CHUẨN (không làm mất dòng trùng hợp lệ ở R):\nSELECT r.*, s.*\nFROM R r LEFT JOIN S s ON r.A = s.A\nUNION ALL\nSELECT r.*, s.*\nFROM R r RIGHT JOIN S s ON r.A = s.A\nWHERE r.A IS NULL;",
      note: "<strong>Bẫy hay mất điểm:</strong> Dùng <code>LEFT JOIN UNION RIGHT JOIN</code> (không có <code>ALL</code> + không lọc <code>WHERE r.pk IS NULL</code>) sẽ <em>vô tình gộp mất các dòng trùng hợp lệ</em> của kết quả JOIN! Dùng <code>UNION ALL</code> + giữ lại các dòng mồ côi bên phải (<code>WHERE r.A IS NULL</code>) mới bảo toàn 100% bội số dòng."
    },
    {
      label: "∪ / ∩ / − Tập hợp",
      ra: "R ∪ S  |  R ∩ S  |  R − S  (cùng bậc & tương thích miền)",
      sql: "-- MySQL 8.0.31+ hỗ trợ đủ UNION, INTERSECT, EXCEPT\n(SELECT MaNV FROM A) EXCEPT (SELECT MaNV FROM B);",
      note: "Mặc định <code>UNION / INTERSECT / EXCEPT</code> khử trùng theo ngữ nghĩa tập hợp (muốn giữ trùng dùng hậu tố <code>ALL</code>). Trên MySQL &lt; 8.0.31 chưa có <code>EXCEPT</code> thì thay bằng <code>NOT EXISTS</code> / <code>LEFT JOIN ... IS NULL</code>."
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
      label: "EER 8A (Tổng quát: Cha + k Con)",
      rule: "8A (Dùng được cho MỌI d/o, total/partial): 1 bảng cha L(PK, chung) + k bảng con S_i(PK_cha là PK kiêm FK, riêng_i). Không sinh NULL, truy vấn chi tiết lớp con phải JOIN cha.",
      sql: "CREATE TABLE KY_SU (MaNV INT PRIMARY KEY, ChuyenNganh VARCHAR(60),\n  FOREIGN KEY (MaNV) REFERENCES NHANVIEN(MaNV));"
    },
    {
      label: "EER 8B (Chỉ các bảng con — bắt buộc Total)",
      rule: "8B (Điều kiện BẮT BUỘC không mất dữ liệu: Toàn phần Total — nếu Partial sẽ làm rơi mất các thực thể cha không thuộc lớp con nào! Khuyến nghị dùng kèm Disjoint 'd' vì nếu Overlap 'o' sẽ bị dư thừa lặp thuộc tính chung ở nhiều bảng con).",
      sql: "CREATE TABLE XE_HOI (BienSo VARCHAR(15) PRIMARY KEY, Gia DECIMAL(12,0), SoCho INT);\nCREATE TABLE XE_TAI (BienSo VARCHAR(15) PRIMARY KEY, Gia DECIMAL(12,0), TrongTai INT);"
    },
    {
      label: "EER 8C (1 bảng gộp + 1 cột Type — Disjoint)",
      rule: "8C (Chỉ dùng được cho Rời rạc Disjoint 'd', cả total lẫn partial): Gộp tất cả vào 1 bảng cha, thêm 1 cột phân loại (LoaiNV) và cho các cột riêng phép NULL.",
      sql: "CREATE TABLE NHANVIEN_ALL (MaNV INT PRIMARY KEY, Ten VARCHAR(80), LoaiNV ENUM('THUKY','KYSU'), TocDoGo INT NULL, ChuyenNganh VARCHAR(60) NULL);"
    },
    {
      label: "EER 8D (1 bảng + k cờ Boolean — Overlap)",
      rule: "8D (Thiết kế cho Chồng lấn Overlap 'o', cũng dùng được cho 'd', cả total lẫn partial): Gộp 1 bảng cha, thêm k cờ BOOLEAN (LaSPCongNghiep, LaLinhKien...) để một thực thể có thể thuộc nhiều lớp con cùng lúc.",
      sql: "CREATE TABLE MAT_HANG (MaMH INT PRIMARY KEY, LaSPCongNghiep BOOLEAN, LaLinhKien BOOLEAN, NgaySX DATE NULL, NhaCC VARCHAR(60) NULL);"
    },
    {
      label: "Category (Tập con của Hợp T ⊆ C1 ∪ ... ∪ Cn)",
      rule: "Category T là tập con của HỢP các lớp cha (partial: thực sự nhỏ hơn hợp; total: bằng hợp). Khi các lớp cha có PK khác kiểu/tên (VD: CaNhan[CMND], CongTy[MaSoThue], NganHang[MaNH] → CHUSOHUU): Tạo Khóa thay thế (Surrogate Key như MaChuSoHuu) làm PK ở bảng Category rồi đẩy làm FK về các bảng cha!",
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
    isSuperkey: isSuperkey,
    findAllCandidateKeys: findAllCandidateKeys,
    computeMinimalCover: computeMinimalCover,
    areFDsEquivalent: areFDsEquivalent,
    analyzeNormalForms: analyzeNormalForms,
    projectFDs: projectFDs,
    checkDependencyPreservation: checkDependencyPreservation,
    checkLosslessJoin: checkLosslessJoin,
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
