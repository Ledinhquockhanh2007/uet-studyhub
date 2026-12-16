/* ==========================================================================
   UET StudyHub — DSA Tuần 10: BST, 2-3 Tree, LLRB & AVL Engine + Workbench
   100% file:// Compatible, Zero Dependencies, Node-Testable
   ========================================================================== */
(function (global) {
  "use strict";

  var RED = true;
  var BLACK = false;

  function cmpKey(a, b) {
    if (typeof a === "number" && typeof b === "number") return a - b;
    var sa = String(a);
    var sb = String(b);
    return sa < sb ? -1 : (sa > sb ? 1 : 0);
  }

  function parseKeys(input) {
    if (Array.isArray(input)) return input.slice();
    var tokens = String(input || "")
      .replace(/[,;|]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
    if (!tokens.length) return [];
    var allNumbers = tokens.every(function (t) {
      return /^-?\d+(\.\d+)?$/.test(t);
    });
    return allNumbers ? tokens.map(Number) : tokens;
  }

  function cloneTree(node) {
    return node ? JSON.parse(JSON.stringify(node)) : null;
  }

  function escapeXml(val) {
    return String(val)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  /* ========================================================================
     1. Binary Search Tree (BST)
     ======================================================================== */
  function bstSize(x) {
    return x ? x.size : 0;
  }

  function bstHeight(x) {
    if (!x) return -1;
    return 1 + Math.max(bstHeight(x.left), bstHeight(x.right));
  }

  function bstMin(x) {
    if (!x) return null;
    while (x.left) x = x.left;
    return x;
  }

  function bstMax(x) {
    if (!x) return null;
    while (x.right) x = x.right;
    return x;
  }

  function bstInsertNode(x, key, meta) {
    if (!x) {
      meta.inserted = true;
      return { key: key, left: null, right: null, size: 1 };
    }
    meta.comparisons += 1;
    var c = cmpKey(key, x.key);
    if (c < 0) x.left = bstInsertNode(x.left, key, meta);
    else if (c > 0) x.right = bstInsertNode(x.right, key, meta);
    else meta.duplicate = true;
    x.size = 1 + bstSize(x.left) + bstSize(x.right);
    return x;
  }

  function bstDeleteMin(x) {
    if (!x.left) return x.right;
    x.left = bstDeleteMin(x.left);
    x.size = 1 + bstSize(x.left) + bstSize(x.right);
    return x;
  }

  function bstDeleteNode(x, key, meta) {
    if (!x) return null;
    var c = cmpKey(key, x.key);
    if (c < 0) {
      x.left = bstDeleteNode(x.left, key, meta);
    } else if (c > 0) {
      x.right = bstDeleteNode(x.right, key, meta);
    } else {
      meta.deleted = true;
      if (!x.right) {
        meta.caseName = x.left ? "1 con trái" : "Nút lá (0 con)";
        return x.left;
      }
      if (!x.left) {
        meta.caseName = "1 con phải";
        return x.right;
      }
      var t = x;
      x = cloneTree(bstMin(t.right));
      meta.caseName = "2 con (Hibbard → thay bằng successor " + x.key + ")";
      meta.successor = x.key;
      x.right = bstDeleteMin(t.right);
      x.left = t.left;
    }
    x.size = 1 + bstSize(x.left) + bstSize(x.right);
    return x;
  }

  function bstPreorder(x, out) {
    if (!x) return out;
    out.push(x.key);
    bstPreorder(x.left, out);
    bstPreorder(x.right, out);
    return out;
  }

  function bstInorder(x, out) {
    if (!x) return out;
    bstInorder(x.left, out);
    out.push(x.key);
    bstInorder(x.right, out);
    return out;
  }

  function bstPostorder(x, out) {
    if (!x) return out;
    bstPostorder(x.left, out);
    bstPostorder(x.right, out);
    out.push(x.key);
    return out;
  }

  function bstFloor(x, key, visited) {
    if (!x) return null;
    if (visited) visited.push(x.key);
    var c = cmpKey(key, x.key);
    if (c === 0) return x.key;
    if (c < 0) return bstFloor(x.left, key, visited);
    var t = bstFloor(x.right, key, visited);
    return t !== null ? t : x.key;
  }

  function bstCeiling(x, key, visited) {
    if (!x) return null;
    if (visited) visited.push(x.key);
    var c = cmpKey(key, x.key);
    if (c === 0) return x.key;
    if (c > 0) return bstCeiling(x.right, key, visited);
    var t = bstCeiling(x.left, key, visited);
    return t !== null ? t : x.key;
  }

  function bstRank(x, key, visited) {
    if (!x) return 0;
    if (visited) visited.push(x.key);
    var c = cmpKey(key, x.key);
    if (c < 0) return bstRank(x.left, key, visited);
    if (c > 0) return 1 + bstSize(x.left) + bstRank(x.right, key, visited);
    return bstSize(x.left);
  }

  function bstSelect(x, k, visited) {
    if (!x) return null;
    if (visited) visited.push(x.key);
    var t = bstSize(x.left);
    if (t > k) return bstSelect(x.left, k, visited);
    if (t < k) return bstSelect(x.right, k - t - 1, visited);
    return x.key;
  }

  function bstLCA(x, a, b) {
    var lo = cmpKey(a, b) <= 0 ? a : b;
    var hi = cmpKey(a, b) <= 0 ? b : a;
    while (x) {
      if (cmpKey(hi, x.key) < 0) x = x.left;
      else if (cmpKey(lo, x.key) > 0) x = x.right;
      else return x.key;
    }
    return null;
  }

  function bstKeysRange(x, lo, hi, out, visited) {
    if (!x) return out;
    if (visited) visited.push(x.key);
    var cmplo = cmpKey(lo, x.key);
    var cmphi = cmpKey(hi, x.key);
    if (cmplo < 0) bstKeysRange(x.left, lo, hi, out, visited);
    if (cmplo <= 0 && cmphi >= 0) out.push(x.key);
    if (cmphi > 0) bstKeysRange(x.right, lo, hi, out, visited);
    return out;
  }

  function bstSizeRange(x, lo, hi, visited) {
    if (!x) return 0;
    var rLo = bstRank(x, lo, visited);
    var rHi = bstRank(x, hi, visited);
    var containsHi = bstSearch(x, hi, visited).found ? 1 : 0;
    return Math.max(0, rHi - rLo + containsHi);
  }

  function bstSearch(x, key, visited) {
    while (x) {
      if (visited) visited.push(x.key);
      var c = cmpKey(key, x.key);
      if (c < 0) x = x.left;
      else if (c > 0) x = x.right;
      else return { found: true, node: x };
    }
    return { found: false, node: null };
  }

  function isValidBST(x, minBound, maxBound) {
    if (!x) return true;
    if (minBound !== null && cmpKey(x.key, minBound) <= 0) return false;
    if (maxBound !== null && cmpKey(x.key, maxBound) >= 0) return false;
    return isValidBST(x.left, minBound, x.key) && isValidBST(x.right, x.key, maxBound);
  }

  function bstInternalPathLength(x, depth) {
    if (!x) return 0;
    return depth + bstInternalPathLength(x.left, depth + 1) + bstInternalPathLength(x.right, depth + 1);
  }

  function bstAvgCompares(x) {
    var n = bstSize(x);
    if (!n) return 0;
    return bstInternalPathLength(x, 0) / n + 1;
  }

  function validateSearchSequence(seq, target) {
    if (!seq || !seq.length) return { valid: false, reason: "Chuỗi rỗng" };
    var lo = null;
    var hi = null;
    for (var i = 0; i < seq.length; i++) {
      var v = seq[i];
      if (lo !== null && cmpKey(v, lo) <= 0) {
        return { valid: false, reason: "Vi phạm cận dưới tại " + v + " (phải > " + lo + ")" };
      }
      if (hi !== null && cmpKey(v, hi) >= 0) {
        return { valid: false, reason: "Vi phạm cận trên tại " + v + " (phải < " + hi + ")" };
      }
      var c = cmpKey(target, v);
      if (c === 0) {
        if (i < seq.length - 1) {
          return { valid: false, reason: "Đã tìm thấy " + target + " ở bước " + (i + 1) + ", thuật toán phải dừng ngay" };
        }
        return { valid: true, reason: "Mọi bước đều nằm trong khoảng tổ tiên hợp lệ" };
      }
      if (c < 0) hi = v;
      else lo = v;
    }
    return { valid: false, reason: "Kết thúc tại " + seq[seq.length - 1] + " nhưng không gặp " + target };
  }

  function buildBSTTrace(keys) {
    var list = parseKeys(keys);
    var root = null;
    var totalCmp = 0;
    var steps = [{
      tree: null,
      highlight: [],
      label: "Bắt đầu: cây BST rỗng",
      height: -1,
      size: 0,
      totalComparisons: 0
    }];
    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      var meta = { comparisons: 0, inserted: false, duplicate: false };
      root = bstInsertNode(root, k, meta);
      totalCmp += meta.comparisons;
      steps.push({
        tree: cloneTree(root),
        highlight: [k],
        label: "Bước " + (i + 1) + ": chèn " + k + (meta.duplicate ? " (trùng khóa → cập nhật, " : " (") + meta.comparisons + " phép so sánh)",
        height: bstHeight(root),
        size: bstSize(root),
        totalComparisons: totalCmp
      });
    }
    return { root: root, steps: steps, totalComparisons: totalCmp };
  }

  function buildBSTDeleteTrace(initialKeys, deleteKeys) {
    var initList = parseKeys(initialKeys);
    var delList = parseKeys(deleteKeys);
    var root = null;
    for (var i = 0; i < initList.length; i++) {
      root = bstInsertNode(root, initList[i], { comparisons: 0 });
    }
    var steps = [{
      tree: cloneTree(root),
      highlight: [],
      label: "Cây BST ban đầu (" + bstSize(root) + " nút, chiều cao h = " + bstHeight(root) + ")",
      height: bstHeight(root),
      size: bstSize(root)
    }];
    for (var j = 0; j < delList.length; j++) {
      var k = delList[j];
      var meta = { deleted: false, caseName: "Không có trong cây", successor: null };
      root = bstDeleteNode(root, k, meta);
      steps.push({
        tree: cloneTree(root),
        highlight: meta.successor !== null ? [meta.successor] : [],
        label: "Xóa " + k + ": " + meta.caseName,
        height: bstHeight(root),
        size: bstSize(root)
      });
    }
    return { root: root, steps: steps };
  }

  /* ========================================================================
     2. 2-3 Search Tree (Bottom-Up Exact Implementation)
     ======================================================================== */
  function insert23Rec(node, key, logObj) {
    if (!node) {
      return { split: false, node: { keys: [key], children: [] } };
    }
    for (var i = 0; i < node.keys.length; i++) {
      if (cmpKey(key, node.keys[i]) === 0) {
        logObj.notes.push("trùng khóa " + key);
        return { split: false, node: node };
      }
    }
    var pos = 0;
    while (pos < node.keys.length && cmpKey(key, node.keys[pos]) > 0) pos++;

    if (node.children.length === 0) {
      node.keys.splice(pos, 0, key);
      if (node.keys.length <= 2) {
        if (node.keys.length === 2) logObj.notes.push("gộp thành nút 3 [" + node.keys.join(" | ") + "]");
        return { split: false, node: node };
      }
      logObj.splits += 1;
      logObj.notes.push("tách lá 4-node [" + node.keys.join(",") + "] đẩy " + node.keys[1] + " lên");
      return {
        split: true,
        mid: node.keys[1],
        left: { keys: [node.keys[0]], children: [] },
        right: { keys: [node.keys[2]], children: [] }
      };
    }

    var childRes = insert23Rec(node.children[pos], key, logObj);
    if (!childRes.split) return { split: false, node: node };

    node.keys.splice(pos, 0, childRes.mid);
    node.children.splice(pos, 1, childRes.left, childRes.right);
    if (node.keys.length <= 2) {
      if (node.keys.length === 2) logObj.notes.push("cha nhận " + childRes.mid + " thành nút 3 [" + node.keys.join(" | ") + "]");
      return { split: false, node: node };
    }
    logObj.splits += 1;
    logObj.notes.push("tách nút trong 4-node [" + node.keys.join(",") + "] đẩy " + node.keys[1] + " lên");
    return {
      split: true,
      mid: node.keys[1],
      left: { keys: [node.keys[0]], children: [node.children[0], node.children[1]] },
      right: { keys: [node.keys[2]], children: [node.children[2], node.children[3]] }
    };
  }

  function insert23(root, key, logObj) {
    var info = logObj || { splits: 0, notes: [] };
    var res = insert23Rec(root, key, info);
    if (!res.split) return res.node;
    info.notes.push("tạo gốc mới [" + res.mid + "] (cây cao thêm 1 ở gốc)");
    return {
      keys: [res.mid],
      children: [res.left, res.right]
    };
  }

  function height23(node) {
    if (!node) return -1;
    var h = 0;
    var cur = node;
    while (cur.children && cur.children.length > 0) {
      h += 1;
      cur = cur.children[0];
    }
    return h;
  }

  function nodeCount23(node) {
    if (!node) return 0;
    var c = 1;
    for (var i = 0; i < node.children.length; i++) c += nodeCount23(node.children[i]);
    return c;
  }

  function keyCount23(node) {
    if (!node) return 0;
    var c = node.keys.length;
    for (var i = 0; i < node.children.length; i++) c += keyCount23(node.children[i]);
    return c;
  }

  function inorder23(node, out) {
    if (!node) return out;
    for (var i = 0; i < node.keys.length; i++) {
      if (node.children[i]) inorder23(node.children[i], out);
      out.push(node.keys[i]);
    }
    if (node.children[node.keys.length]) inorder23(node.children[node.keys.length], out);
    return out;
  }

  function isValid23(root) {
    if (!root) return true;
    var leafDepth = -1;
    function check(node, depth, minB, maxB) {
      if (!node || !node.keys || node.keys.length < 1 || node.keys.length > 2) return false;
      if (node.keys.length === 2 && cmpKey(node.keys[0], node.keys[1]) >= 0) return false;
      for (var i = 0; i < node.keys.length; i++) {
        if (minB !== null && cmpKey(node.keys[i], minB) <= 0) return false;
        if (maxB !== null && cmpKey(node.keys[i], maxB) >= 0) return false;
      }
      if (!node.children || node.children.length === 0) {
        if (leafDepth === -1) leafDepth = depth;
        return depth === leafDepth;
      }
      if (node.children.length !== node.keys.length + 1) return false;
      for (var c = 0; c < node.children.length; c++) {
        var lo = c === 0 ? minB : node.keys[c - 1];
        var hi = c === node.keys.length ? maxB : node.keys[c];
        if (!check(node.children[c], depth + 1, lo, hi)) return false;
      }
      return true;
    }
    return check(root, 0, null, null);
  }

  function toCanonical23(node) {
    if (!node) return null;
    return {
      keys: node.keys.slice(),
      children: (node.children || []).map(toCanonical23)
    };
  }

  function build23Trace(keys) {
    var list = parseKeys(keys);
    var root = null;
    var steps = [{
      tree: null,
      highlight: [],
      label: "Bắt đầu: cây 2-3 rỗng",
      height: -1,
      nodeCount: 0,
      keyCount: 0
    }];
    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      var logObj = { splits: 0, notes: [] };
      root = insert23(root, k, logObj);
      steps.push({
        tree: cloneTree(root),
        highlight: [k],
        label: "Bước " + (i + 1) + ": chèn " + k + (logObj.notes.length ? " — " + logObj.notes.join("; ") : ""),
        height: height23(root),
        nodeCount: nodeCount23(root),
        keyCount: keyCount23(root)
      });
    }
    return { root: root, steps: steps };
  }

  /* ========================================================================
     3. Left-Leaning Red-Black BST (LLRB — Sedgewick 4th Ed.)
     ======================================================================== */
  function isRed(x) {
    return Boolean(x && x.color === RED);
  }

  function llrbRotateLeft(h) {
    var x = h.right;
    h.right = x.left;
    x.left = h;
    x.color = h.color;
    h.color = RED;
    x.size = h.size;
    h.size = 1 + bstSize(h.left) + bstSize(h.right);
    return x;
  }

  function llrbRotateRight(h) {
    var x = h.left;
    h.left = x.right;
    x.right = h;
    x.color = h.color;
    h.color = RED;
    x.size = h.size;
    h.size = 1 + bstSize(h.left) + bstSize(h.right);
    return x;
  }

  function llrbFlipColors(h) {
    h.color = !h.color;
    h.left.color = !h.left.color;
    h.right.color = !h.right.color;
  }

  function llrbInsertRec(h, key, ops) {
    if (!h) {
      return { key: key, left: null, right: null, color: RED, size: 1 };
    }
    var c = cmpKey(key, h.key);
    if (c < 0) h.left = llrbInsertRec(h.left, key, ops);
    else if (c > 0) h.right = llrbInsertRec(h.right, key, ops);
    else ops.push("trùng khóa " + key);

    if (isRed(h.right) && !isRed(h.left)) {
      ops.push("rotateLeft(" + h.key + ")");
      h = llrbRotateLeft(h);
    }
    if (isRed(h.left) && isRed(h.left.left)) {
      ops.push("rotateRight(" + h.key + ")");
      h = llrbRotateRight(h);
    }
    if (isRed(h.left) && isRed(h.right)) {
      ops.push("flipColors(" + h.key + ")");
      llrbFlipColors(h);
    }

    h.size = 1 + bstSize(h.left) + bstSize(h.right);
    return h;
  }

  function llrbInsert(root, key, ops) {
    var list = ops || [];
    root = llrbInsertRec(root, key, list);
    root.color = BLACK;
    return root;
  }

  function llrbBlackHeight(root) {
    var b = 0;
    var x = root;
    while (x) {
      if (!isRed(x)) b += 1;
      x = x.left;
    }
    return b;
  }

  function isValidLLRB(root) {
    if (!root) return true;
    if (isRed(root)) return false;
    if (!isValidBST(root, null, null)) return false;
    function is23Shape(x) {
      if (!x) return true;
      if (isRed(x.right)) return false;
      if (x !== root && isRed(x) && isRed(x.left)) return false;
      return is23Shape(x.left) && is23Shape(x.right);
    }
    if (!is23Shape(root)) return false;

    var expectedBlack = llrbBlackHeight(root);
    function isBalanced(x, blackCount) {
      if (!x) return blackCount === expectedBlack;
      var nextBlack = blackCount + (isRed(x) ? 0 : 1);
      return isBalanced(x.left, nextBlack) && isBalanced(x.right, nextBlack);
    }
    return isBalanced(root, 0);
  }

  function llrbTo23Structure(node) {
    if (!node) return null;
    if (isRed(node.left)) {
      var children = [
        llrbTo23Structure(node.left.left),
        llrbTo23Structure(node.left.right),
        llrbTo23Structure(node.right)
      ].filter(Boolean);
      return {
        keys: [node.left.key, node.key],
        children: children
      };
    }
    var ch = [
      llrbTo23Structure(node.left),
      llrbTo23Structure(node.right)
    ].filter(Boolean);
    return {
      keys: [node.key],
      children: ch
    };
  }

  function buildLLRBTrace(keys) {
    var list = parseKeys(keys);
    var root = null;
    var steps = [{
      tree: null,
      highlight: [],
      label: "Bắt đầu: cây LLRB rỗng",
      height: -1,
      blackHeight: 0,
      size: 0
    }];
    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      var ops = [];
      root = llrbInsert(root, k, ops);
      steps.push({
        tree: cloneTree(root),
        highlight: [k],
        label: "Bước " + (i + 1) + ": chèn " + k + (ops.length ? " → " + ops.join(", ") : " (không cần xoay)"),
        height: bstHeight(root),
        blackHeight: llrbBlackHeight(root),
        size: bstSize(root)
      });
    }
    return { root: root, steps: steps };
  }

  /* ========================================================================
     4. AVL Tree (Exact LL / RR / LR / RL Rotations)
     ======================================================================== */
  function avlH(x) {
    return x ? x.height : -1;
  }

  function avlBF(x) {
    return x ? avlH(x.left) - avlH(x.right) : 0;
  }

  function avlUpdate(x) {
    x.height = 1 + Math.max(avlH(x.left), avlH(x.right));
    x.size = 1 + (x.left ? x.left.size : 0) + (x.right ? x.right.size : 0);
    return x;
  }

  function avlRotateRight(y) {
    var x = y.left;
    var T2 = x.right;
    x.right = y;
    y.left = T2;
    avlUpdate(y);
    avlUpdate(x);
    return x;
  }

  function avlRotateLeft(x) {
    var y = x.right;
    var T2 = y.left;
    y.left = x;
    x.right = T2;
    avlUpdate(x);
    avlUpdate(y);
    return y;
  }

  function avlInsertRec(node, key, logs) {
    if (!node) return { key: key, left: null, right: null, height: 0, size: 1 };
    var c = cmpKey(key, node.key);
    if (c < 0) node.left = avlInsertRec(node.left, key, logs);
    else if (c > 0) node.right = avlInsertRec(node.right, key, logs);
    else {
      logs.push("trùng khóa " + key);
      return node;
    }

    avlUpdate(node);
    var bf = avlBF(node);

    if (bf > 1) {
      if (avlBF(node.left) >= 0) {
        logs.push("Ca LL tại " + node.key + " (bf=" + bf + ") → Xoay Phải");
        return avlRotateRight(node);
      } else {
        logs.push("Ca LR tại " + node.key + " (bf=" + bf + ") → Xoay Trái(" + node.left.key + ") + Xoay Phải(" + node.key + ")");
        node.left = avlRotateLeft(node.left);
        return avlRotateRight(node);
      }
    }
    if (bf < -1) {
      if (avlBF(node.right) <= 0) {
        logs.push("Ca RR tại " + node.key + " (bf=" + bf + ") → Xoay Trái");
        return avlRotateLeft(node);
      } else {
        logs.push("Ca RL tại " + node.key + " (bf=" + bf + ") → Xoay Phải(" + node.right.key + ") + Xoay Trái(" + node.key + ")");
        node.right = avlRotateRight(node.right);
        return avlRotateLeft(node);
      }
    }
    return node;
  }

  function isValidAVL(root) {
    if (!root) return true;
    if (!isValidBST(root, null, null)) return false;
    function check(x) {
      if (!x) return true;
      var expH = 1 + Math.max(avlH(x.left), avlH(x.right));
      if (x.height !== expH) return false;
      if (Math.abs(avlBF(x)) > 1) return false;
      return check(x.left) && check(x.right);
    }
    return check(root);
  }

  function buildAVLTrace(keys) {
    var list = parseKeys(keys);
    var root = null;
    var steps = [{
      tree: null,
      highlight: [],
      label: "Bắt đầu: cây AVL rỗng",
      height: -1,
      size: 0
    }];
    for (var i = 0; i < list.length; i++) {
      var k = list[i];
      var logs = [];
      root = avlInsertRec(root, k, logs);
      steps.push({
        tree: cloneTree(root),
        highlight: [k],
        label: "Bước " + (i + 1) + ": chèn " + k + (logs.length ? " → " + logs.join("; ") : " (vẫn cân bằng |bf| ≤ 1)"),
        height: avlH(root),
        size: bstSize(root)
      });
    }
    return { root: root, steps: steps };
  }

  /* ========================================================================
     5. SVG Renderers (Collision-Free Inorder / Subtree Width Layout)
     ======================================================================== */
  function renderBinarySVG(root, opts) {
    var cfg = opts || {};
    if (!root) {
      return '<svg viewBox="0 0 280 90" width="280" height="90"><text x="140" y="48" class="svg-label" opacity="0.55">(Cây rỗng)</text></svg>';
    }
    var hlMap = {};
    var badMap = {};
    (cfg.highlightKeys || []).forEach(function (k) { hlMap[String(k)] = true; });
    (cfg.badKeys || []).forEach(function (k) { badMap[String(k)] = true; });

    var nodes = [];
    var xStep = cfg.mode === "avl" ? 54 : 42;
    var yStep = cfg.yStep || 58;
    var padX = cfg.mode === "avl" ? 42 : 30;
    var padY = 30;
    var r = cfg.radius || 16;
    var col = 0;
    var maxDepth = 0;

    function layout(node, depth, parentObj, isLeftChild) {
      if (!node) return null;
      if (depth > maxDepth) maxDepth = depth;
      var item = {
        node: node,
        depth: depth,
        parent: parentObj,
        isLeftChild: isLeftChild,
        isRedLink: Boolean(cfg.mode === "llrb" && node.color === RED)
      };
      var leftItem = layout(node.left, depth + 1, item, true);
      item.x = padX + col * xStep;
      item.y = padY + depth * yStep;
      col += 1;
      nodes.push(item);
      var rightItem = layout(node.right, depth + 1, item, false);
      item.leftItem = leftItem;
      item.rightItem = rightItem;
      return item;
    }

    layout(root, 0, null, false);

    var width = Math.max(240, padX * 2 + Math.max(0, col - 1) * xStep + 14);
    var height = padY * 2 + maxDepth * yStep + 14;
    var out = ['<svg viewBox="0 0 ' + width + " " + height + '" width="' + width + '" height="' + height + '" role="img" aria-label="Sơ đồ cây nhị phân">'];

    for (var i = 0; i < nodes.length; i++) {
      var cur = nodes[i];
      if (cur.parent) {
        var edgeCls = cur.isRedLink ? "svg-edge red" : "svg-edge";
        out.push('<line class="' + edgeCls + '" x1="' + cur.parent.x + '" y1="' + cur.parent.y + '" x2="' + cur.x + '" y2="' + cur.y + '" />');
      }
    }

    for (var j = 0; j < nodes.length; j++) {
      var nd = nodes[j];
      var keyStr = String(nd.node.key);
      var cls = "svg-node-circle";
      if (badMap[keyStr]) cls += " bad";
      else if (hlMap[keyStr]) cls += " hl";
      else if (nd.isRedLink) cls += " red-node";

      out.push('<circle class="' + cls + '" cx="' + nd.x + '" cy="' + nd.y + '" r="' + r + '" />');
      out.push('<text class="svg-label" x="' + nd.x + '" y="' + nd.y + '">' + escapeXml(keyStr) + "</text>");
      if (cfg.mode === "avl") {
        var bf = avlBF(nd.node);
        out.push('<text class="svg-sublabel" x="' + (nd.x + r + 3) + '" y="' + (nd.y + 3) + '">(' + (bf >= 0 ? "+" + bf : bf) + ")</text>");
      }
    }
    out.push("</svg>");
    return out.join("");
  }

  function render23SVG(root, opts) {
    var cfg = opts || {};
    if (!root) {
      return '<svg viewBox="0 0 280 90" width="280" height="90"><text x="140" y="48" class="svg-label" opacity="0.55">(Cây 2-3 rỗng)</text></svg>';
    }
    var hlMap = {};
    (cfg.highlightKeys || []).forEach(function (k) { hlMap[String(k)] = true; });

    var gapX = 16;
    var yStep = 64;
    var padX = 24;
    var padY = 30;
    var hBox = 30;

    function nodeWidth(node) {
      var chars = node.keys.join(" ").length;
      return node.keys.length === 2 ? Math.max(66, chars * 9 + 24) : Math.max(36, chars * 9 + 20);
    }

    function measure(node, depth) {
      var nw = nodeWidth(node);
      if (!node.children || node.children.length === 0) {
        return { node: node, depth: depth, nw: nw, sw: nw, children: [] };
      }
      var ch = node.children.map(function (c) { return measure(c, depth + 1); });
      var sumCh = ch.reduce(function (acc, c) { return acc + c.sw; }, 0) + gapX * (ch.length - 1);
      return { node: node, depth: depth, nw: nw, sw: Math.max(nw, sumCh), children: ch };
    }

    var measured = measure(root, 0);
    var maxDepth = 0;

    function assign(m, leftX) {
      if (m.depth > maxDepth) maxDepth = m.depth;
      m.y = padY + m.depth * yStep;
      if (!m.children.length) {
        m.x = leftX + m.sw / 2;
        return;
      }
      var sumCh = m.children.reduce(function (acc, c) { return acc + c.sw; }, 0) + gapX * (m.children.length - 1);
      var curX = leftX + (m.sw - sumCh) / 2;
      for (var i = 0; i < m.children.length; i++) {
        assign(m.children[i], curX);
        curX += m.children[i].sw + gapX;
      }
      m.x = (m.children[0].x + m.children[m.children.length - 1].x) / 2;
    }

    assign(measured, padX);
    var totalW = Math.max(260, measured.sw + padX * 2);
    var totalH = padY * 2 + maxDepth * yStep + 14;
    var out = ['<svg viewBox="0 0 ' + totalW + " " + totalH + '" width="' + totalW + '" height="' + totalH + '" role="img" aria-label="Sơ đồ cây 2-3">'];

    function drawEdges(m) {
      for (var i = 0; i < m.children.length; i++) {
        var ch = m.children[i];
        var anchorX = m.x;
        if (m.node.keys.length === 2) {
          if (i === 0) anchorX = m.x - m.nw * 0.28;
          else if (i === 2) anchorX = m.x + m.nw * 0.28;
        }
        out.push('<line class="svg-edge" x1="' + anchorX + '" y1="' + (m.y + hBox / 2) + '" x2="' + ch.x + '" y2="' + (ch.y - hBox / 2) + '" />');
        drawEdges(ch);
      }
    }

    function drawNodes(m) {
      var keys = m.node.keys;
      var hasHL = keys.some(function (k) { return hlMap[String(k)]; });
      var x0 = m.x - m.nw / 2;
      var y0 = m.y - hBox / 2;
      out.push('<rect class="svg-node-pill' + (hasHL ? " hl" : "") + '" x="' + x0 + '" y="' + y0 + '" width="' + m.nw + '" height="' + hBox + '" rx="15" />');
      if (keys.length === 1) {
        out.push('<text class="svg-label" x="' + m.x + '" y="' + m.y + '">' + escapeXml(keys[0]) + "</text>");
      } else {
        out.push('<line x1="' + m.x + '" y1="' + (y0 + 4) + '" x2="' + m.x + '" y2="' + (y0 + hBox - 4) + '" stroke="var(--border-strong)" stroke-width="1.4" />');
        out.push('<text class="svg-label" x="' + (m.x - m.nw * 0.25) + '" y="' + m.y + '">' + escapeXml(keys[0]) + "</text>");
        out.push('<text class="svg-label" x="' + (m.x + m.nw * 0.25) + '" y="' + m.y + '">' + escapeXml(keys[1]) + "</text>");
      }
      for (var i = 0; i < m.children.length; i++) drawNodes(m.children[i]);
    }

    drawEdges(measured);
    drawNodes(measured);
    out.push("</svg>");
    return out.join("");
  }

  /* ========================================================================
     6. Exercise Helpers (For Exact Computed Answers)
     ======================================================================== */
  function buildTree3215() {
    /* Exact tree in Sedgewick 3.2.15 (BaiTapTuan9_10_11.pdf p. 12) */
    var nA = { key: "A", left: null, right: null, size: 1 };
    var nD = { key: "D", left: nA, right: null, size: 2 };
    var nM = { key: "M", left: null, right: null, size: 1 };
    var nJ = { key: "J", left: null, right: nM, size: 2 };
    var nS = { key: "S", left: null, right: null, size: 1 };
    var nT = { key: "T", left: nS, right: null, size: 2 };
    var nQ = { key: "Q", left: nJ, right: nT, size: 5 };
    return { key: "E", left: nD, right: nQ, size: 8 };
  }

  function buildInvalidCOS226_4c() {
    var n5 = { key: 5, left: null, right: null, size: 1 };
    var n12 = { key: 12, left: n5, right: null, size: 2 };
    var n18 = { key: 18, left: null, right: null, size: 1 };
    var n28 = { key: 28, left: null, right: null, size: 1 };
    var n22 = { key: 22, left: n18, right: n28, size: 3 };
    var n17 = { key: 17, left: n12, right: n22, size: 6 };
    var n20 = { key: 20, left: null, right: null, size: 1 };
    var n42 = { key: 42, left: n20, right: null, size: 2 };
    return { key: 25, left: n17, right: n42, size: 9 };
  }

  function buildCOS226_5() {
    var n9 = { key: 9, left: null, right: null, color: RED, size: 1 };
    var n10 = { key: 10, left: n9, right: null, color: BLACK, size: 2 };
    var n14 = { key: 14, left: null, right: null, color: RED, size: 1 };
    var n17 = { key: 17, left: n14, right: null, color: BLACK, size: 2 };
    var n13 = { key: 13, left: n10, right: n17, color: RED, size: 5 };
    var n25 = { key: 25, left: null, right: null, color: BLACK, size: 1 };
    var n20 = { key: 20, left: n13, right: n25, color: BLACK, size: 7 };
    var n45 = { key: 45, left: null, right: null, color: BLACK, size: 1 };
    var n52 = { key: 52, left: null, right: null, color: RED, size: 1 };
    var n57 = { key: 57, left: n52, right: null, color: BLACK, size: 2 };
    var n50 = { key: 50, left: n45, right: n57, color: BLACK, size: 4 };
    return { key: 30, left: n20, right: n50, color: BLACK, size: 12 };
  }

  function buildG7MinNodes() {
    /* 15 keys {1..15}, minimum nodes in a 2-3 tree: 9 nodes (1 root 2-node + 2 internal 3-nodes + 6 leaves [4 three-nodes + 2 two-nodes]) */
    return {
      keys: [6],
      children: [
        {
          keys: [2, 4],
          children: [
            { keys: [1], children: [] },
            { keys: [3], children: [] },
            { keys: [5], children: [] }
          ]
        },
        {
          keys: [9, 12],
          children: [
            { keys: [7, 8], children: [] },
            { keys: [10, 11], children: [] },
            { keys: [13, 14, 15].slice(0, 2), children: [] }
          ]
        }
      ]
    };
  }

  /* Corrected 9-node valid 2-3 tree holding exact {1..15}: 15 keys = 9 nodes -> 6 three-nodes (12 keys) + 3 two-nodes (3 keys) */
  function buildG7MinNodesExact() {
    return {
      keys: [7],
      children: [
        {
          keys: [3, 5],
          children: [
            { keys: [1, 2], children: [] },
            { keys: [4], children: [] },
            { keys: [6], children: [] }
          ]
        },
        {
          keys: [10, 13],
          children: [
            { keys: [8, 9], children: [] },
            { keys: [11, 12], children: [] },
            { keys: [14, 15], children: [] }
          ]
        }
      ]
    };
  }

  function buildG7MaxNodesExact() {
    /* 15 keys in a 2-3 tree, max nodes = 15 (all 2-nodes, perfect binary tree of height 3) */
    function mk(k, l, r) {
      return { keys: [k], children: l ? [l, r] : [] };
    }
    return mk(8,
      mk(4, mk(2, mk(1), mk(3)), mk(6, mk(5), mk(7))),
      mk(12, mk(10, mk(9), mk(11)), mk(14, mk(13), mk(15)))
    );
  }

  /* ========================================================================
     7. Browser Workbench + Dynamic Exercise Answers
     ======================================================================== */
  var PRESETS = [
    { id: "g8", label: "G8: 5 16 22 45 2 10 18 30 50 12 1", mode: "dual", keys: "5 16 22 45 2 10 18 30 50 12 1" },
    { id: "g2", label: "G2: 30 40 24 58 48 26 11 13", mode: "bst", keys: "30 40 24 58 48 26 11 13" },
    { id: "321", label: "3.2.1: E A S Y Q U E S T I O N", mode: "bst", keys: "E A S Y Q U E S T I O N" },
    { id: "322", label: "3.2.2: A X C S E R H", mode: "bst", keys: "A X C S E R H" },
    { id: "331", label: "3.3.1/3.3.10: E A S Y Q U T I O N", mode: "dual", keys: "E A S Y Q U T I O N" },
    { id: "332", label: "3.3.2/3.3.11: Y L P M X H C R A E S", mode: "dual", keys: "Y L P M X H C R A E S" },
    { id: "3313", label: "3.3.13 (Giảm dần h tụt 3→2!): 7 6 5 4 3 2 1", mode: "llrb-only", keys: "7 6 5 4 3 2 1" },
    { id: "3314", label: "3.3.14: A..K", mode: "dual", keys: "A B C D E F G H I J K" },
    { id: "3315", label: "3.3.15: K..A", mode: "dual", keys: "K J I H G F E D C B A" },
    { id: "avl-demo", label: "AVL (LL+RR+LR+RL): 10 20 30 15 25 5 12", mode: "avl", keys: "10 20 30 15 25 5 12" },
    { id: "3217", label: "3.2.17 (Xóa Hibbard theo thứ tự thêm)", mode: "delete", keys: "E A S Y Q U E S T I O N", del: "E A S Y Q U T I O N" },
    { id: "3218", label: "3.2.18 (Xóa Hibbard theo A→Z)", mode: "delete", keys: "E A S Y Q U E S T I O N", del: "A E I N O Q S T U Y" }
  ];

  function initWorkbench() {
    var rootEl = document.getElementById("treeWorkbench");
    if (!rootEl) return;

    var state = {
      mode: "dual", // "bst" | "dual" | "avl" | "delete"
      keys: "5 16 22 45 2 10 18 30 50 12 1",
      delKeys: "E A S Y Q U T I O N",
      stepIdx: 0,
      masked: false,
      timer: null,
      traces: null
    };

    var modeTabs = rootEl.querySelectorAll("[data-wb-mode]");
    var keysInput = document.getElementById("wbKeysInput");
    var delWrap = document.getElementById("wbDelWrap");
    var delInput = document.getElementById("wbDelInput");
    var presetWrap = document.getElementById("wbPresets");
    var stageWrap = document.getElementById("wbStageWrap");
    var stageEl = document.getElementById("wbStage");
    var logEl = document.getElementById("wbLog");
    var stepCountEl = document.getElementById("wbStepCounter");
    var statsEl = document.getElementById("wbStats");
    var maskBtn = document.getElementById("wbMaskToggle");
    var unmaskInlineBtn = document.getElementById("wbUnmaskBtn");
    var playBtn = document.getElementById("wbPlayBtn");

    function stopAuto() {
      if (state.timer) {
        clearInterval(state.timer);
        state.timer = null;
      }
      if (playBtn) playBtn.textContent = "▶ Tự chạy";
    }

    function recompute(goToEnd) {
      stopAuto();
      var kStr = keysInput ? keysInput.value : state.keys;
      state.keys = kStr;
      state.delKeys = delInput ? delInput.value : state.delKeys;

      if (state.mode === "bst") {
        state.traces = { primary: buildBSTTrace(kStr) };
      } else if (state.mode === "avl") {
        state.traces = { primary: buildAVLTrace(kStr) };
      } else if (state.mode === "delete") {
        state.traces = { primary: buildBSTDeleteTrace(kStr, state.delKeys) };
      } else {
        state.traces = {
          t23: build23Trace(kStr),
          llrb: buildLLRBTrace(kStr)
        };
      }
      var maxIdx = maxStepIndex();
      state.stepIdx = goToEnd ? maxIdx : Math.min(state.stepIdx, maxIdx);
      if (goToEnd) state.stepIdx = maxIdx;
      renderFrame();
    }

    function maxStepIndex() {
      if (!state.traces) return 0;
      return state.mode === "dual"
        ? state.traces.llrb.steps.length - 1
        : state.traces.primary.steps.length - 1;
    }

    function renderFrame() {
      var maxIdx = maxStepIndex();
      if (state.stepIdx < 0) state.stepIdx = 0;
      if (state.stepIdx > maxIdx) state.stepIdx = maxIdx;

      if (delWrap) delWrap.style.display = state.mode === "delete" ? "flex" : "none";
      for (var t = 0; t < modeTabs.length; t++) {
        modeTabs[t].classList.toggle("active", modeTabs[t].getAttribute("data-wb-mode") === state.mode);
      }

      if (stageWrap) stageWrap.classList.toggle("is-masked", state.masked);
      if (maskBtn) maskBtn.textContent = state.masked ? "👁 Hiện kết quả để đối chiếu" : "🫣 Tự vẽ tay (Ẩn kết quả)";
      if (stepCountEl) stepCountEl.textContent = "Bước " + state.stepIdx + " / " + maxIdx;

      if (state.mode === "dual") {
        var s23 = state.traces.t23.steps[state.stepIdx];
        var sRB = state.traces.llrb.steps[state.stepIdx];
        stageEl.innerHTML =
          '<div class="tree-split" style="width:100%;">' +
            '<div><div class="tree-pane-label">Cây 2-3 (h = ' + s23.height + ', ' + s23.nodeCount + ' nút)</div>' +
            '<div class="tree-stage">' + render23SVG(s23.tree, { highlightKeys: s23.highlight }) + '</div></div>' +
            '<div><div class="tree-pane-label">Cây LLRB tương ứng (h = ' + sRB.height + ', h_đen = ' + sRB.blackHeight + ')</div>' +
            '<div class="tree-stage">' + renderBinarySVG(sRB.tree, { mode: "llrb", highlightKeys: sRB.highlight }) + '</div></div>' +
          "</div>";
        logEl.textContent = sRB.label + " | 2-3: " + s23.label;
        var validRB = isValidLLRB(sRB.tree);
        var valid23 = isValid23(s23.tree);
        var inOrder = bstInorder(sRB.tree, []).join(" → ");
        statsEl.innerHTML =
          '<span class="badge ' + (validRB && valid23 ? "badge-ok" : "badge-danger") + '">' + (validRB && valid23 ? "✓ Chuẩn bất biến 2-3 & LLRB" : "✗ Lỗi") + "</span>" +
          '<span class="badge">Khóa N = ' + sRB.size + "</span>" +
          '<span class="badge">h(2-3) = ' + s23.height + " · h(LLRB) = " + sRB.height + "</span>" +
          '<span class="badge">Inorder: ' + (inOrder || "∅") + "</span>";
      } else {
        var fr = state.traces.primary.steps[state.stepIdx];
        var svgMode = state.mode === "avl" ? "avl" : "bst";
        stageEl.innerHTML = '<div class="tree-stage" style="width:100%;">' + renderBinarySVG(fr.tree, { mode: svgMode, highlightKeys: fr.highlight }) + "</div>";
        logEl.textContent = fr.label;
        var okFlag = state.mode === "avl" ? isValidAVL(fr.tree) : isValidBST(fr.tree, null, null);
        var inOrd = bstInorder(fr.tree, []).join(" → ");
        statsEl.innerHTML =
          '<span class="badge ' + (okFlag ? "badge-ok" : "badge-danger") + '">' + (okFlag ? "✓ Hợp lệ (" + svgMode.toUpperCase() + ")" : "✗ Vi phạm") + "</span>" +
          '<span class="badge">N = ' + fr.size + "</span>" +
          '<span class="badge">h = ' + fr.height + "</span>" +
          (typeof fr.totalComparisons === "number" ? '<span class="badge badge-info">Tổng so sánh = ' + fr.totalComparisons + "</span>" : "") +
          '<span class="badge">Inorder: ' + (inOrd || "∅") + "</span>";
      }
    }

    if (presetWrap) {
      presetWrap.innerHTML = PRESETS.map(function (p) {
        return '<button type="button" class="preset-chip" data-preset-id="' + p.id + '">' + p.label + "</button>";
      }).join("");
      presetWrap.addEventListener("click", function (e) {
        var btn = e.target.closest("[data-preset-id]");
        if (!btn) return;
        var id = btn.getAttribute("data-preset-id");
        var p = PRESETS.find(function (x) { return x.id === id; });
        if (!p) return;
        state.mode = p.mode === "llrb-only" ? "dual" : p.mode;
        if (keysInput) keysInput.value = p.keys;
        if (delInput && p.del) delInput.value = p.del;
        recompute(true);
      });
    }

    for (var i = 0; i < modeTabs.length; i++) {
      modeTabs[i].addEventListener("click", function (e) {
        state.mode = e.currentTarget.getAttribute("data-wb-mode");
        recompute(true);
      });
    }

    var buildBtn = document.getElementById("wbBuildBtn");
    if (buildBtn) buildBtn.addEventListener("click", function () { recompute(true); });
    if (keysInput) keysInput.addEventListener("keydown", function (e) { if (e.key === "Enter") recompute(true); });
    if (delInput) delInput.addEventListener("keydown", function (e) { if (e.key === "Enter") recompute(true); });

    document.getElementById("wbFirstBtn").addEventListener("click", function () { stopAuto(); state.stepIdx = 0; renderFrame(); });
    document.getElementById("wbPrevBtn").addEventListener("click", function () { stopAuto(); state.stepIdx -= 1; renderFrame(); });
    document.getElementById("wbNextBtn").addEventListener("click", function () { stopAuto(); state.stepIdx += 1; renderFrame(); });
    document.getElementById("wbLastBtn").addEventListener("click", function () { stopAuto(); state.stepIdx = maxStepIndex(); renderFrame(); });

    if (playBtn) {
      playBtn.addEventListener("click", function () {
        if (state.timer) {
          stopAuto();
          return;
        }
        if (state.stepIdx >= maxStepIndex()) state.stepIdx = 0;
        renderFrame();
        playBtn.textContent = "⏸ Dừng";
        state.timer = setInterval(function () {
          if (state.stepIdx >= maxStepIndex()) {
            stopAuto();
            return;
          }
          state.stepIdx += 1;
          renderFrame();
        }, 850);
      });
    }

    function toggleMask() {
      state.masked = !state.masked;
      renderFrame();
    }
    if (maskBtn) maskBtn.addEventListener("click", toggleMask);
    if (unmaskInlineBtn) unmaskInlineBtn.addEventListener("click", toggleMask);

    /* Global helper so exercise cards can jump to Workbench with 1 click */
    document.addEventListener("click", function (e) {
      var jump = e.target.closest("[data-load-wb]");
      if (!jump) return;
      state.mode = jump.getAttribute("data-wb-target-mode") || "dual";
      if (keysInput) keysInput.value = jump.getAttribute("data-load-wb");
      if (delInput && jump.getAttribute("data-wb-del")) delInput.value = jump.getAttribute("data-wb-del");
      recompute(jump.getAttribute("data-wb-start") === "1" ? false : true);
      if (jump.getAttribute("data-wb-start") === "1") {
        state.stepIdx = 1;
        renderFrame();
      }
      rootEl.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    recompute(true);
  }

  /* ========================================================================
     8. Populate Verified Engine Trees & Traces into Week 10 Solutions
     ======================================================================== */
  function mountSVG(id, svgHtml) {
    var el = document.getElementById(id);
    if (el) el.innerHTML = svgHtml;
  }

  function renderExerciseSolutions() {
    if (typeof document === "undefined") return;

    /* COS226 4c */
    mountSVG("svg-cos-4c", renderBinarySVG(buildInvalidCOS226_4c(), { mode: "bst", badKeys: [28, 20] }));

    /* COS226 5 */
    var rb5 = buildCOS226_5();
    mountSVG("svg-cos-5",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">Cây LLRB đề bài</div>' + renderBinarySVG(rb5, { mode: "llrb" }) + "</div>" +
        '<div><div class="tree-pane-label">Cây 2-3 tương ứng (Đáp án B)</div>' + render23SVG(llrbTo23Structure(rb5)) + "</div>" +
      "</div>"
    );

    /* Goodrich G1, G2, G3 */
    mountSVG("svg-g1", renderBinarySVG(buildBSTTrace("A B C D E").root, { mode: "bst" }));
    mountSVG("svg-g2", renderBinarySVG(buildBSTTrace("30 40 24 58 48 26 11 13").root, { mode: "bst" }));

    var perms123 = [
      "1 2 3", "1 3 2", "2 1 3", "3 1 2", "3 2 1"
    ];
    mountSVG("svg-g3",
      '<div style="display:flex; flex-wrap:wrap; gap:0.65rem; justify-content:center;">' +
        perms123.map(function (seq, idx) {
          return '<div style="border:1px solid var(--border); border-radius:8px; padding:0.4rem;">' +
            '<div style="font-size:0.75rem; font-weight:700; color:var(--text-soft);">#' + (idx + 1) + ": " + seq + "</div>" +
            renderBinarySVG(buildBSTTrace(seq).root, { mode: "bst", radius: 13, yStep: 42 }) +
          "</div>";
        }).join("") +
      "</div>"
    );

    /* G4, G5, G6 counterexamples */
    mountSVG("svg-g456",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">G5/G6 (1 2 3 4 trên 2-3 &amp; LLRB)</div>' +
          render23SVG(build23Trace("1 2 3 4").root) +
          renderBinarySVG(buildLLRBTrace("1 2 3 4").root, { mode: "llrb" }) +
        "</div>" +
        '<div><div class="tree-pane-label">G5/G6 (4 1 3 2 trên 2-3 &amp; LLRB)</div>' +
          render23SVG(build23Trace("4 1 3 2").root) +
          renderBinarySVG(buildLLRBTrace("4 1 3 2").root, { mode: "llrb" }) +
        "</div>" +
      "</div>"
    );

    /* G8 */
    var g8Keys = "5 16 22 45 2 10 18 30 50 12 1";
    mountSVG("svg-g8",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">Cây 2-3 kết quả (G8)</div>' + render23SVG(build23Trace(g8Keys).root) + "</div>" +
        '<div><div class="tree-pane-label">Cây LLRB kết quả (G8)</div>' + renderBinarySVG(buildLLRBTrace(g8Keys).root, { mode: "llrb" }) + "</div>" +
      "</div>"
    );

    /* 3.2.1 */
    var tr321 = buildBSTTrace("E A S Y Q U E S T I O N");
    mountSVG("svg-321",
      '<div class="badge badge-info" style="margin-bottom:0.5rem;">Tổng số phép so sánh khi chèn 12 khóa: ' + tr321.totalComparisons + " phép (tính cả 2 lần gặp lại E, S)</div>" +
      renderBinarySVG(tr321.root, { mode: "bst" })
    );

    /* 3.2.2 */
    var tr322 = buildBSTTrace("A X C S E R H");
    mountSVG("svg-322", renderBinarySVG(tr322.root, { mode: "bst" }));

    /* 3.2.15 */
    var t3215 = buildTree3215();
    var vA = [], vB = [], vC = [], vD = [], vE = [], vF = [], outF = [];
    var rA = bstFloor(t3215, "Q", vA);
    var rB = bstSelect(t3215, 5, vB);
    var rC = bstCeiling(t3215, "Q", vC);
    var rD = bstRank(t3215, "J", vD);
    var rE = bstSizeRange(t3215, "D", "T", vE);
    bstKeysRange(t3215, "D", "T", outF, vF);
    mountSVG("svg-3215",
      renderBinarySVG(t3215, { mode: "bst" }) +
      '<div class="table-wrap"><table><thead><tr><th>Ý</th><th>Lời gọi hàm</th><th>Kết quả</th><th>Chuỗi nút được thăm</th></tr></thead><tbody>' +
      "<tr><td>a</td><td><code>floor(\"Q\")</code></td><td><strong>" + rA + "</strong></td><td><code>" + vA.join(" → ") + "</code></td></tr>" +
      "<tr><td>b</td><td><code>select(5)</code> (0-based)</td><td><strong>" + rB + "</strong></td><td><code>" + vB.join(" → ") + "</code></td></tr>" +
      "<tr><td>c</td><td><code>ceiling(\"Q\")</code></td><td><strong>" + rC + "</strong></td><td><code>" + vC.join(" → ") + "</code></td></tr>" +
      "<tr><td>d</td><td><code>rank(\"J\")</code></td><td><strong>" + rD + "</strong></td><td><code>" + vD.join(" → ") + "</code></td></tr>" +
      "<tr><td>e</td><td><code>size(\"D\", \"T\")</code></td><td><strong>" + rE + "</strong></td><td><code>" + vE.join(" → ") + "</code> (từ <code>rank(\"D\"), rank(\"T\"), get(\"T\")</code>)</td></tr>" +
      "<tr><td>f</td><td><code>keys(\"D\", \"T\")</code></td><td><strong>[" + outF.join(", ") + "]</strong></td><td><code>" + vF.join(" → ") + "</code> (cắt tỉa tại D, không xuống A!)</td></tr>" +
      "</tbody></table></div>"
    );

    /* 3.2.23 non-commutative delete counterexample (minimal 4-node tree {2, 1, 4, 3}) */
    var pairA = buildBSTDeleteTrace("2 1 4 3", "2 1");
    var pairB = buildBSTDeleteTrace("2 1 4 3", "1 2");
    mountSVG("svg-3223",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">Cây {2, 1, 4, 3}: Xóa 2 trước → rồi xóa 1 (Gốc = 3, phải 4)</div>' + renderBinarySVG(pairA.root, { mode: "bst" }) + "</div>" +
        '<div><div class="tree-pane-label">Cây {2, 1, 4, 3}: Xóa 1 trước → rồi xóa 2 (Gốc = 4, trái 3)</div>' + renderBinarySVG(pairB.root, { mode: "bst" }) + "</div>" +
      "</div>"
    );

    /* 3.3.1 & 3.3.10 */
    var seq331 = "E A S Y Q U T I O N";
    mountSVG("svg-331",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">3.3.1 Cây 2-3 (E A S Y Q U T I O N)</div>' + render23SVG(build23Trace(seq331).root) + "</div>" +
        '<div><div class="tree-pane-label">3.3.10 Cây LLRB tương ứng</div>' + renderBinarySVG(buildLLRBTrace(seq331).root, { mode: "llrb" }) + "</div>" +
      "</div>"
    );

    /* 3.3.2 & 3.3.11 */
    var seq332 = "Y L P M X H C R A E S";
    mountSVG("svg-332",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">3.3.2 Cây 2-3 (Y L P M X H C R A E S)</div>' + render23SVG(build23Trace(seq332).root) + "</div>" +
        '<div><div class="tree-pane-label">3.3.11 Cây LLRB tương ứng</div>' + renderBinarySVG(buildLLRBTrace(seq332).root, { mode: "llrb" }) + "</div>" +
      "</div>"
    );

    /* 3.3.13 height behavior: ascending is monotonic floor(lg N), while descending drops 3 -> 2 at N=7 */
    var tr3313 = buildLLRBTrace("7 6 5 4 3 2 1");
    mountSVG("svg-3313",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">Chèn giảm dần 7..2 (N=6): h = ' + tr3313.steps[6].height + " (link đỏ nghiêng trái nối nhau)</div>" +
          renderBinarySVG(tr3313.steps[6].tree, { mode: "llrb" }) + "</div>" +
        '<div><div class="tree-pane-label">Chèn thêm 1 (N=7): h GIẢM xuống ' + tr3313.steps[7].height + " (xoay phải + flipColors!)</div>" +
          renderBinarySVG(tr3313.steps[7].tree, { mode: "llrb" }) + "</div>" +
      "</div>"
    );

    /* 3.3.14 & 3.3.15 */
    mountSVG("svg-3314", renderBinarySVG(buildLLRBTrace("A B C D E F G H I J K").root, { mode: "llrb" }));
    mountSVG("svg-3315", renderBinarySVG(buildLLRBTrace("K J I H G F E D C B A").root, { mode: "llrb" }));

    /* Tier 2: G7 */
    var g7Min = buildG7MinNodesExact();
    var g7Max = buildG7MaxNodesExact();
    mountSVG("svg-g7",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">Ít nút nhất: ' + nodeCount23(g7Min) + ' nút (' + keyCount23(g7Min) + ' khóa, cao 2)</div>' + render23SVG(g7Min) + "</div>" +
        '<div><div class="tree-pane-label">Nhiều nút nhất: ' + nodeCount23(g7Max) + ' nút (' + keyCount23(g7Max) + ' khóa, toàn 2-node)</div>' + render23SVG(g7Max) + "</div>" +
      "</div>"
    );

    /* Tier 2: 3.3.3 (height 1 2-3 tree for S E A R C H X M — max 8 keys in height-1 2-3 tree!) */
    var seq333 = "S E A R C H X M";
    var tr333 = build23Trace(seq333);
    mountSVG("svg-333",
      '<div class="badge badge-ok" style="margin-bottom:0.4rem;">Chính thứ tự đề bài "' + seq333 + '" → Chiều cao h = ' + height23(tr333.root) + "</div>" +
      render23SVG(tr333.root)
    );

    /* Tier 2: 3.3.22 (BST shorter than LLRB: verified shortest 6-key sequence) */
    var best3322 = "3 1 2 5 6 4";
    var bst3322 = buildBSTTrace(best3322).root;
    var llrb3322 = buildLLRBTrace(best3322).root;
    mountSVG("svg-3322",
      '<div class="tree-split">' +
        '<div><div class="tree-pane-label">Chuỗi "' + best3322 + '" — BST thường: h = ' + bstHeight(bst3322) + "</div>" + renderBinarySVG(bst3322, { mode: "bst" }) + "</div>" +
        '<div><div class="tree-pane-label">Cùng chuỗi — LLRB: h = ' + bstHeight(llrb3322) + " (cao hơn vì link đỏ nghiêng trái!)</div>" + renderBinarySVG(llrb3322, { mode: "llrb" }) + "</div>" +
      "</div>"
    );
  }

  var API = {
    cmpKey: cmpKey,
    parseKeys: parseKeys,
    bstSize: bstSize,
    bstHeight: bstHeight,
    bstMin: bstMin,
    bstMax: bstMax,
    bstInsertNode: bstInsertNode,
    bstDeleteNode: bstDeleteNode,
    bstPreorder: bstPreorder,
    bstInorder: bstInorder,
    bstPostorder: bstPostorder,
    bstFloor: bstFloor,
    bstCeiling: bstCeiling,
    bstRank: bstRank,
    bstSelect: bstSelect,
    bstLCA: bstLCA,
    bstKeysRange: bstKeysRange,
    bstSizeRange: bstSizeRange,
    bstSearch: bstSearch,
    bstAvgCompares: bstAvgCompares,
    isValidBST: isValidBST,
    validateSearchSequence: validateSearchSequence,
    buildBSTTrace: buildBSTTrace,
    buildBSTDeleteTrace: buildBSTDeleteTrace,
    insert23: insert23,
    height23: height23,
    nodeCount23: nodeCount23,
    keyCount23: keyCount23,
    inorder23: inorder23,
    isValid23: isValid23,
    toCanonical23: toCanonical23,
    build23Trace: build23Trace,
    llrbInsert: llrbInsert,
    llrbBlackHeight: llrbBlackHeight,
    isValidLLRB: isValidLLRB,
    llrbTo23Structure: llrbTo23Structure,
    buildLLRBTrace: buildLLRBTrace,
    avlBF: avlBF,
    isValidAVL: isValidAVL,
    buildAVLTrace: buildAVLTrace,
    renderBinarySVG: renderBinarySVG,
    render23SVG: render23SVG,
    buildTree3215: buildTree3215,
    buildInvalidCOS226_4c: buildInvalidCOS226_4c,
    buildCOS226_5: buildCOS226_5,
    buildG7MinNodesExact: buildG7MinNodesExact,
    buildG7MaxNodesExact: buildG7MaxNodesExact
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  } else {
    global.DSAW10 = API;
    document.addEventListener("DOMContentLoaded", function () {
      initWorkbench();
      renderExerciseSolutions();
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
