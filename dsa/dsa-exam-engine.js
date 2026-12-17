/* ==========================================================================
   UET StudyHub — DSA Exam Engine (Hash, Graph DFS/BFS/Topo/Cycle, Prim/Kruskal/Dijkstra)
   100% file:// & Offline Safe, Zero Dependencies, Node-Testable
   ========================================================================== */
(function (global) {
  "use strict";

  function parseTokens(str) {
    return String(str || "")
      .replace(/[,;|]+/g, " ")
      .trim()
      .split(/\s+/)
      .filter(Boolean);
  }

  /* ========================================================================
     1. Hash Table Engine (Separate Chaining & Linear Probing + Dynamic Resize)
     ======================================================================== */
  function letterPos(tok) {
    var s = String(tok).trim();
    if (/^-?\d+$/.test(s)) return Math.abs(parseInt(s, 10));
    var c = s.toUpperCase().charCodeAt(0);
    if (c >= 65 && c <= 90) return c - 64; // A=1 .. Z=26
    return c;
  }

  function hashKey(tok, M, formula) {
    var s = String(tok).trim();
    if (/^-?\d+$/.test(s) && formula === "mod") {
      return ((parseInt(s, 10) % M) + M) % M;
    }
    var k = letterPos(s);
    if (formula === "11k") return (11 * k) % M;
    return k % M;
  }

  function runSeparateChaining(keys, M, formula) {
    var list = Array.isArray(keys) ? keys : parseTokens(keys);
    var buckets = Array.from({ length: M }, function () { return []; });
    var logs = [];
    list.forEach(function (k) {
      var idx = hashKey(k, M, formula);
      var b = buckets[idx];
      var isDup = b.indexOf(k) !== -1;
      if (!isDup) b.unshift(k); // head insert (Sedgewick SequentialSearchST style)
      logs.push({
        key: k,
        hash: idx,
        probes: b.length,
        note: "h(" + k + ") = " + idx + (isDup ? " (trùng, cập nhật)" : " → thêm vào đầu danh sách [" + idx + "]")
      });
    });
    return { M: M, buckets: buckets, logs: logs };
  }

  function runLinearProbing(keys, initM, formula, dynamicResize) {
    var list = Array.isArray(keys) ? keys : parseTokens(keys);
    var M = initM;
    var table = new Array(M).fill(null);
    var n = 0;
    var logs = [];

    function insertInto(arr, cap, key) {
      var h = hashKey(key, cap, formula);
      var i = h;
      var probes = [i];
      while (arr[i] !== null) {
        if (String(arr[i]) === String(key)) {
          return { slot: i, probes: probes, existed: true, hash: h };
        }
        i = (i + 1) % cap;
        probes.push(i);
      }
      arr[i] = key;
      return { slot: i, probes: probes, existed: false, hash: h };
    }

    function resize(newCap) {
      var nextArr = new Array(newCap).fill(null);
      for (var i = 0; i < M; i++) {
        if (table[i] !== null) insertInto(nextArr, newCap, table[i]);
      }
      table = nextArr;
      M = newCap;
    }

    list.forEach(function (k) {
      var resizedTo = null;
      if (dynamicResize && n >= M / 2) {
        resize(M * 2);
        resizedTo = M;
      }
      var res = insertInto(table, M, k);
      if (!res.existed) n += 1;
      logs.push({
        key: k,
        M: M,
        resizedTo: resizedTo,
        hash: res.hash,
        slot: res.slot,
        probes: res.probes,
        note: (resizedTo ? "Đầy >= 50% → Resize M=" + resizedTo + "; " : "") +
          "h(" + k + ")=" + res.hash + " → thăm " + res.probes.join("→") + " (đặt vào ô " + res.slot + ")"
      });
    });

    return { M: M, n: n, table: table, logs: logs };
  }

  function searchLinearProbing(table, key, formula) {
    var M = table.length;
    var h = hashKey(key, M, formula);
    var i = h;
    var visited = [];
    while (table[i] !== null) {
      visited.push(i);
      if (String(table[i]) === String(key)) {
        return { found: true, slot: i, probes: visited };
      }
      i = (i + 1) % M;
      if (i === h) break;
    }
    if (table[i] === null) visited.push(i + " (rỗng→dừng)");
    return { found: false, slot: -1, probes: visited };
  }

  /* ========================================================================
     2. Graph Traversal Engine (DFS, BFS, CC, Directed Cycle, Topo Sort)
     ======================================================================== */
  function buildGraph(V, edgeStr, directed) {
    var adj = Array.from({ length: V }, function () { return []; });
    var tokens = String(edgeStr || "").trim().split(/[\s,;]+/).filter(Boolean);
    var edges = [];
    tokens.forEach(function (t) {
      var parts = t.split(/[-–>]+/).filter(Boolean);
      if (parts.length < 2) return;
      var u = parseInt(parts[0], 10);
      var v = parseInt(parts[1], 10);
      if (isNaN(u) || isNaN(v) || u < 0 || u >= V || v < 0 || v >= V) return;
      edges.push([u, v]);
      if (adj[u].indexOf(v) === -1) adj[u].push(v);
      if (!directed && adj[v].indexOf(u) === -1) adj[v].push(u);
    });
    for (var i = 0; i < V; i++) adj[i].sort(function (a, b) { return a - b; });
    return { V: V, directed: Boolean(directed), adj: adj, edges: edges };
  }

  function runDFS(g, start) {
    var V = g.V;
    var marked = new Array(V).fill(false);
    var edgeTo = new Array(V).fill(-1);
    var visitOrder = [];
    var postOrder = [];
    var treeEdges = [];

    function dfs(v) {
      marked[v] = true;
      visitOrder.push(v);
      g.adj[v].forEach(function (w) {
        if (!marked[w]) {
          edgeTo[w] = v;
          treeEdges.push([v, w]);
          dfs(w);
        }
      });
      postOrder.push(v);
    }
    dfs(start);
    return { visitOrder: visitOrder, postOrder: postOrder, edgeTo: edgeTo, treeEdges: treeEdges };
  }

  function runBFS(g, start) {
    var V = g.V;
    var marked = new Array(V).fill(false);
    var edgeTo = new Array(V).fill(-1);
    var distTo = new Array(V).fill(Infinity);
    var visitOrder = [];
    var treeEdges = [];
    var q = [start];
    marked[start] = true;
    distTo[start] = 0;

    while (q.length) {
      var v = q.shift();
      visitOrder.push(v);
      g.adj[v].forEach(function (w) {
        if (!marked[w]) {
          marked[w] = true;
          edgeTo[w] = v;
          distTo[w] = distTo[v] + 1;
          treeEdges.push([v, w]);
          q.push(w);
        }
      });
    }
    return { visitOrder: visitOrder, edgeTo: edgeTo, distTo: distTo, treeEdges: treeEdges };
  }

  function findCC(g) {
    var V = g.V;
    var marked = new Array(V).fill(false);
    var id = new Array(V).fill(-1);
    var comps = [];
    function dfs(v, cid, bucket) {
      marked[v] = true;
      id[v] = cid;
      bucket.push(v);
      g.adj[v].forEach(function (w) {
        if (!marked[w]) dfs(w, cid, bucket);
      });
    }
    for (var v = 0; v < V; v++) {
      if (!marked[v]) {
        var bucket = [];
        dfs(v, comps.length, bucket);
        comps.push(bucket);
      }
    }
    return { count: comps.length, id: id, components: comps };
  }

  function findDirectedCycle(g) {
    var V = g.V;
    var marked = new Array(V).fill(false);
    var onStack = new Array(V).fill(false);
    var edgeTo = new Array(V).fill(-1);
    var cycle = null;

    function dfs(v) {
      onStack[v] = true;
      marked[v] = true;
      var nbrs = g.adj[v];
      for (var i = 0; i < nbrs.length; i++) {
        if (cycle) return;
        var w = nbrs[i];
        if (!marked[w]) {
          edgeTo[w] = v;
          dfs(w);
        } else if (onStack[w]) {
          var c = [w];
          for (var x = v; x !== w; x = edgeTo[x]) c.push(x);
          c.push(w);
          c.reverse();
          cycle = c;
        }
      }
      onStack[v] = false;
    }

    for (var v = 0; v < V; v++) {
      if (!marked[v] && !cycle) dfs(v);
    }
    return { hasCycle: Boolean(cycle), cycle: cycle };
  }

  function topologicalSort(g) {
    var cyc = findDirectedCycle(g);
    if (cyc.hasCycle) return { isDAG: false, cycle: cyc.cycle, dfsTopo: null, kahnTopo: null };

    // 1. DFS reverse postorder
    var V = g.V;
    var marked = new Array(V).fill(false);
    var post = [];
    function dfs(v) {
      marked[v] = true;
      g.adj[v].forEach(function (w) { if (!marked[w]) dfs(w); });
      post.push(v);
    }
    for (var v = 0; v < V; v++) if (!marked[v]) dfs(v);
    var dfsTopo = post.slice().reverse();

    // 2. Kahn's in-degree queue
    var indeg = new Array(V).fill(0);
    for (var u = 0; u < V; u++) g.adj[u].forEach(function (w) { indeg[w] += 1; });
    var q = [];
    for (var i = 0; i < V; i++) if (indeg[i] === 0) q.push(i);
    var kahnTopo = [];
    while (q.length) {
      var cur = q.shift();
      kahnTopo.push(cur);
      g.adj[cur].forEach(function (w) {
        indeg[w] -= 1;
        if (indeg[w] === 0) q.push(w);
      });
    }

    return { isDAG: true, cycle: null, dfsTopo: dfsTopo, kahnTopo: kahnTopo };
  }

  function renderGraphSVG(g, opts) {
    var cfg = opts || {};
    var V = g.V;
    var W = 380;
    var H = 260;
    var cx = W / 2;
    var cy = H / 2;
    var rad = Math.min(cx, cy) - 38;
    var pos = [];
    for (var i = 0; i < V; i++) {
      var ang = -Math.PI / 2 + (2 * Math.PI * i) / V;
      pos.push({
        x: Math.round(cx + rad * Math.cos(ang)),
        y: Math.round(cy + rad * Math.sin(ang))
      });
    }

    var hlSet = {};
    (cfg.highlightEdges || []).forEach(function (e) {
      hlSet[e[0] + "-" + e[1]] = true;
      if (!g.directed) hlSet[e[1] + "-" + e[0]] = true;
    });

    var out = ['<svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Sơ đồ đồ thị">'];
    if (g.directed) {
      out.push('<defs><marker id="gArrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--text-soft)" /></marker>' +
        '<marker id="gArrowHL" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1 L 10 5 L 0 9 z" fill="var(--dsa)" /></marker></defs>');
    }

    g.edges.forEach(function (e) {
      var u = e[0], v = e[1];
      var isHL = hlSet[u + "-" + v];
      var x1 = pos[u].x, y1 = pos[u].y, x2 = pos[v].x, y2 = pos[v].y;
      if (g.directed) {
        var dx = x2 - x1, dy = y2 - y1, len = Math.hypot(dx, dy) || 1;
        x1 += (dx / len) * 16; y1 += (dy / len) * 16;
        x2 -= (dx / len) * 18; y2 -= (dy / len) * 18;
      }
      out.push('<line class="' + (isHL ? "svg-edge red" : "svg-edge") + '" x1="' + x1 + '" y1="' + y1 + '" x2="' + x2 + '" y2="' + y2 + '"' +
        (g.directed ? ' marker-end="url(#' + (isHL ? "gArrowHL" : "gArrow") + ')"' : "") + " />");
    });

    for (var vIdx = 0; vIdx < V; vIdx++) {
      var p = pos[vIdx];
      var isStart = cfg.start === vIdx;
      out.push('<circle class="svg-node-circle' + (isStart ? " hl" : "") + '" cx="' + p.x + '" cy="' + p.y + '" r="15" />');
      out.push('<text class="svg-label" x="' + p.x + '" y="' + p.y + '">' + (cfg.labels ? cfg.labels[vIdx] : vIdx) + "</text>");
    }
    out.push("</svg>");
    return out.join("");
  }

  /* ========================================================================
     3. Weighted Graph: Prim MST, Kruskal MST & Dijkstra Shortest Path
     ======================================================================== */
  function parseWeightedEdges(vertices, edgeStr) {
    var tokens = String(edgeStr || "").trim().split(/[\s,;]+/).filter(Boolean);
    var edges = [];
    tokens.forEach(function (t) {
      // Supports formats: "AB7", "A-B:7", "0-1:4"
      var m = t.match(/^([A-Za-z0-9]+)-([A-Za-z0-9]+)[:=](-?\d+(?:\.\d+)?)$/);
      if (m) {
        edges.push({ u: m[1], v: m[2], w: Number(m[3]) });
        return;
      }
      var m2 = t.match(/^([A-Za-z])([A-Za-z])(-?\d+(?:\.\d+)?)$/);
      if (m2) {
        edges.push({ u: m2[1], v: m2[2], w: Number(m2[3]) });
      }
    });
    return edges;
  }

  function runPrim(vertices, edges, start) {
    var inTree = {};
    inTree[start] = true;
    var mstEdges = [];
    var steps = ["Khởi tạo: chọn đỉnh gốc " + start];
    var total = 0;

    while (Object.keys(inTree).length < vertices.length) {
      var best = null;
      edges.forEach(function (e) {
        var uIn = Boolean(inTree[e.u]);
        var vIn = Boolean(inTree[e.v]);
        if (uIn !== vIn) {
          var from = uIn ? e.u : e.v;
          var to = uIn ? e.v : e.u;
          if (!best || e.w < best.w || (e.w === best.w && to < best.to)) {
            best = { u: e.u, v: e.v, from: from, to: to, w: e.w };
          }
        }
      });
      if (!best) break;
      inTree[best.to] = true;
      mstEdges.push(best);
      total += best.w;
      steps.push("Nạp " + best.to + " qua cạnh " + best.from + "–" + best.to + " (w=" + best.w + ") → Tổng = " + total);
    }
    return { mstEdges: mstEdges, totalWeight: total, steps: steps };
  }

  function runKruskal(vertices, edges) {
    var parent = {};
    vertices.forEach(function (v) { parent[v] = v; });
    function find(x) {
      while (parent[x] !== x) { parent[x] = parent[parent[x]]; x = parent[x]; }
      return x;
    }
    function unite(a, b) {
      var ra = find(a), rb = find(b);
      if (ra === rb) return false;
      parent[ra] = rb;
      return true;
    }

    var sorted = edges.slice().sort(function (a, b) {
      if (a.w !== b.w) return a.w - b.w;
      return (a.u + a.v) < (b.u + b.v) ? -1 : 1;
    });
    var mstEdges = [];
    var total = 0;
    var steps = [];
    for (var i = 0; i < sorted.length; i++) {
      var e = sorted[i];
      if (unite(e.u, e.v)) {
        mstEdges.push(e);
        total += e.w;
        steps.push("✓ Chọn " + e.u + "–" + e.v + " (" + e.w + ") → Tổng = " + total);
        if (mstEdges.length === vertices.length - 1) break;
      } else {
        steps.push("✗ Bỏ " + e.u + "–" + e.v + " (" + e.w + ") vì tạo chu trình");
      }
    }
    return { mstEdges: mstEdges, totalWeight: total, steps: steps };
  }

  function runDijkstra(vertices, edges, start, directed) {
    var dist = {};
    var prev = {};
    var settled = {};
    vertices.forEach(function (v) { dist[v] = Infinity; prev[v] = null; });
    dist[start] = 0;
    var steps = ["Khởi tạo dist[" + start + "] = 0, các đỉnh khác = ∞"];

    function getNeighbors(u) {
      var out = [];
      edges.forEach(function (e) {
        if (e.u === u) out.push({ to: e.v, w: e.w });
        else if (!directed && e.v === u) out.push({ to: e.u, w: e.w });
      });
      return out;
    }

    for (var iter = 0; iter < vertices.length; iter++) {
      var u = null;
      vertices.forEach(function (cand) {
        if (!settled[cand] && dist[cand] < Infinity) {
          if (u === null || dist[cand] < dist[u] || (dist[cand] === dist[u] && cand < u)) u = cand;
        }
      });
      if (u === null) break;
      settled[u] = true;
      var relaxedNotes = [];
      getNeighbors(u).forEach(function (nb) {
        if (dist[u] + nb.w < dist[nb.to]) {
          dist[nb.to] = dist[u] + nb.w;
          prev[nb.to] = u;
          relaxedNotes.push("dist[" + nb.to + "]=" + dist[nb.to] + " (qua " + u + ")");
        }
      });
      steps.push("Chốt đỉnh <strong>" + u + "</strong> (d=" + dist[u] + ")" + (relaxedNotes.length ? " → relax: " + relaxedNotes.join(", ") : ""));
    }

    function pathTo(target) {
      if (dist[target] === Infinity) return [];
      var path = [];
      var cur = target;
      while (cur !== null) {
        path.push(cur);
        cur = prev[cur];
      }
      return path.reverse();
    }

    return { dist: dist, prev: prev, steps: steps, pathTo: pathTo };
  }

  function renderWeightedGraphSVG(vertices, edges, hlEdges) {
    var W = 440, H = 300;
    var cx = W / 2, cy = H / 2, rad = 112;
    var pos = {};
    for (var i = 0; i < vertices.length; i++) {
      var ang = -Math.PI / 2 + (2 * Math.PI * i) / vertices.length;
      pos[vertices[i]] = {
        x: Math.round(cx + rad * Math.cos(ang)),
        y: Math.round(cy + rad * Math.sin(ang))
      };
    }
    var hlMap = {};
    (hlEdges || []).forEach(function (e) {
      hlMap[e.u + "-" + e.v] = true;
      hlMap[e.v + "-" + e.u] = true;
    });

    var out = ['<svg viewBox="0 0 ' + W + " " + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="Đồ thị có trọng số">'];
    edges.forEach(function (e) {
      var p1 = pos[e.u], p2 = pos[e.v];
      if (!p1 || !p2) return;
      var isHL = hlMap[e.u + "-" + e.v];
      out.push('<line class="' + (isHL ? "svg-edge red" : "svg-edge") + '" x1="' + p1.x + '" y1="' + p1.y + '" x2="' + p2.x + '" y2="' + p2.y + '" />');
      var mx = Math.round((p1.x + p2.x) / 2);
      var my = Math.round((p1.y + p2.y) / 2);
      out.push('<rect x="' + (mx - 10) + '" y="' + (my - 9) + '" width="20" height="16" rx="4" fill="var(--bg-elevated)" opacity="0.92" />');
      out.push('<text class="svg-sublabel" x="' + mx + '" y="' + (my + 2) + '" text-anchor="middle">' + e.w + "</text>");
    });
    vertices.forEach(function (v) {
      var p = pos[v];
      out.push('<circle class="svg-node-circle" cx="' + p.x + '" cy="' + p.y + '" r="15" />');
      out.push('<text class="svg-label" x="' + p.x + '" y="' + p.y + '">' + v + "</text>");
    });
    out.push("</svg>");
    return out.join("");
  }

  /* ========================================================================
     4. UI Mounts (Hash, Graph, MST+Dijkstra) & Computed Exercise Solutions
     ======================================================================== */
  var HASH_PRESETS = [
    { label: "Bài 3a (LP, M=17): 3 13 6 7 23 16 33", mode: "lp", formula: "mod", M: 17, resize: false, keys: "3 13 6 7 23 16 33", search: "6 33 40" },
    { label: "Bài 3b (SC, M=17): 3 13 6 7 23 16 33", mode: "sc", formula: "mod", M: 17, resize: false, keys: "3 13 6 7 23 16 33", search: "6 33 40" },
    { label: "3.4.1 (SC, M=5): E A S Y Q U T I O N", mode: "sc", formula: "11k", M: 5, resize: false, keys: "E A S Y Q U T I O N", search: "" },
    { label: "3.4.10a (LP, M=16): E A S Y Q U T I O N", mode: "lp", formula: "11k", M: 16, resize: false, keys: "E A S Y Q U T I O N", search: "" },
    { label: "3.4.10b (LP, M=10): E A S Y Q U T I O N", mode: "lp", formula: "11k", M: 10, resize: false, keys: "E A S Y Q U T I O N", search: "" },
    { label: "3.4.11 (LP Resize M=4): E A S Y Q U T I O N", mode: "lp", formula: "11k", M: 4, resize: true, keys: "E A S Y Q U T I O N", search: "" }
  ];

  function renderHashTableHTML(res, mode, searchResults) {
    var html = "";
    if (mode === "sc") {
      html += '<div class="table-wrap"><table><thead><tr><th>Bucket</th><th>Chuỗi khóa (đầu → cuối)</th></tr></thead><tbody>';
      res.buckets.forEach(function (b, idx) {
        if (b.length || res.M <= 17) {
          html += "<tr><td><code>[" + idx + "]</code></td><td>" + (b.length ? b.map(function (x) { return "<code>" + x + "</code>"; }).join(" → ") : '<span style="color:var(--text-soft);">∅</span>') + "</td></tr>";
        }
      });
      html += "</tbody></table></div>";
    } else {
      html += '<div class="table-wrap"><table><thead><tr><th>Index</th>';
      for (var i = 0; i < res.M; i++) html += "<th>" + i + "</th>";
      html += "</tr></thead><tbody><tr><td><strong>Key</strong></td>";
      for (var j = 0; j < res.M; j++) {
        html += "<td>" + (res.table[j] !== null ? "<code>" + res.table[j] + "</code>" : "·") + "</td>";
      }
      html += "</tr></tbody></table></div>";
    }
    html += '<ol style="font-size:0.84rem; margin:0.5rem 0 0; padding-left:1.25rem;">' +
      res.logs.map(function (l) { return "<li>" + l.note + "</li>"; }).join("") + "</ol>";
    if (searchResults && searchResults.length) {
      html += '<p style="margin:0.5rem 0 0; font-size:0.86rem;"><strong>Vết tìm kiếm:</strong> ' + searchResults.join(" · ") + "</p>";
    }
    return html;
  }

  function initHashWorkbench() {
    var root = document.getElementById("hashWorkbench");
    if (!root) return;
    var modeSel = document.getElementById("hwMode");
    var mIn = document.getElementById("hwM");
    var formulaSel = document.getElementById("hwFormula");
    var resizeCb = document.getElementById("hwResize");
    var keysIn = document.getElementById("hwKeys");
    var presetsEl = document.getElementById("hwPresets");
    var outEl = document.getElementById("hwOut");

    function run() {
      var mode = modeSel.value;
      var M = Math.max(2, parseInt(mIn.value, 10) || 17);
      var formula = formulaSel.value;
      var resize = resizeCb.checked;
      var keys = keysIn.value;
      var res = mode === "sc" ? runSeparateChaining(keys, M, formula) : runLinearProbing(keys, M, formula, resize);
      outEl.innerHTML = renderHashTableHTML(res, mode, []);
    }

    presetsEl.innerHTML = HASH_PRESETS.map(function (p, i) {
      return '<button type="button" class="preset-chip" data-hw-p="' + i + '">' + p.label + "</button>";
    }).join("");
    presetsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-hw-p]");
      if (!b) return;
      var p = HASH_PRESETS[parseInt(b.getAttribute("data-hw-p"), 10)];
      modeSel.value = p.mode; mIn.value = p.M; formulaSel.value = p.formula;
      resizeCb.checked = p.resize; keysIn.value = p.keys;
      run();
    });
    document.getElementById("hwRunBtn").addEventListener("click", run);
    run();
  }

  var GRAPH_PRESETS = [
    { label: "Đồ thị vô hướng mẫu (0..7)", V: 8, dir: false, start: 0, edges: "0-5 4-3 0-1 9-12 6-4 5-4 0-2 0-6 5-3 7-7".replace("9-12 ", "") },
    { label: "tinyGex2-style (6 đỉnh 0..5)", V: 6, dir: false, start: 0, edges: "0-2 0-1 0-5 1-2 2-3 2-4 3-4 3-5" },
    { label: "DAG 7 đỉnh (0..6 — Tô-pô)", V: 7, dir: true, start: 0, edges: "0-1 0-2 0-5 1-4 3-2 3-4 3-5 3-6 5-2 6-0 6-4" },
    { label: "Đồ thị có hướng CÓ CHU TRÌNH", V: 6, dir: true, start: 0, edges: "0-1 1-2 2-3 3-1 0-5 5-4" }
  ];

  function initGraphWorkbench() {
    var root = document.getElementById("graphWorkbench");
    if (!root) return;
    var presetsEl = document.getElementById("gwPresets");
    var vIn = document.getElementById("gwV");
    var dirCb = document.getElementById("gwDir");
    var startIn = document.getElementById("gwStart");
    var edgesIn = document.getElementById("gwEdges");
    var svgEl = document.getElementById("gwSvg");
    var outEl = document.getElementById("gwOut");

    function run() {
      var V = Math.min(12, Math.max(2, parseInt(vIn.value, 10) || 6));
      var dir = dirCb.checked;
      var s = Math.max(0, Math.min(V - 1, parseInt(startIn.value, 10) || 0));
      var g = buildGraph(V, edgesIn.value, dir);
      var dfs = runDFS(g, s);
      var bfs = runBFS(g, s);

      var extra = "";
      if (!dir) {
        var cc = findCC(g);
        extra = "<p style='margin:0.4rem 0 0;'><strong>Thành phần liên thông (CC):</strong> " + cc.count + " cụm → " +
          cc.components.map(function (c, i) { return "Cụm " + i + ": {" + c.join(", ") + "}"; }).join(" | ") + "</p>";
      } else {
        var cyc = findDirectedCycle(g);
        var topo = topologicalSort(g);
        extra = "<p style='margin:0.4rem 0 0;'><strong>Chu trình có hướng:</strong> " + (cyc.hasCycle ? "❌ Có chu trình: <code>" + cyc.cycle.join(" → ") + "</code>" : "✓ Không có chu trình (là DAG)") + "</p>" +
          (topo.isDAG ? "<p style='margin:0.35rem 0 0;'><strong>Thứ tự Tô-pô (DFS Reverse Post):</strong> <code>" + topo.dfsTopo.join(" → ") + "</code><br/><strong>Kahn (In-degree=0):</strong> <code>" + topo.kahnTopo.join(" → ") + "</code></p>" : "");
      }

      svgEl.innerHTML = renderGraphSVG(g, { start: s, highlightEdges: dfs.treeEdges });
      outEl.innerHTML =
        "<p style='margin:0;'><strong>DFS(" + s + ") thăm:</strong> <code>" + dfs.visitOrder.join(" → ") + "</code> · <code>edgeTo</code>: <code>[" + dfs.edgeTo.join(", ") + "]</code></p>" +
        "<p style='margin:0.35rem 0 0;'><strong>BFS(" + s + ") thăm:</strong> <code>" + bfs.visitOrder.join(" → ") + "</code> · <code>distTo</code>: <code>[" + bfs.distTo.map(function (d) { return d === Infinity ? "∞" : d; }).join(", ") + "]</code></p>" +
        extra;
    }

    presetsEl.innerHTML = GRAPH_PRESETS.map(function (p, i) {
      return '<button type="button" class="preset-chip" data-gw-p="' + i + '">' + p.label + "</button>";
    }).join("");
    presetsEl.addEventListener("click", function (e) {
      var b = e.target.closest("[data-gw-p]");
      if (!b) return;
      var p = GRAPH_PRESETS[parseInt(b.getAttribute("data-gw-p"), 10)];
      vIn.value = p.V; dirCb.checked = p.dir; startIn.value = p.start; edgesIn.value = p.edges;
      run();
    });
    document.getElementById("gwRunBtn").addEventListener("click", run);
    run();
  }

  function initMSTWorkbench() {
    var root = document.getElementById("mstDijkstraWorkbench");
    if (!root) return;
    var vertsIn = document.getElementById("mwVerts");
    var startIn = document.getElementById("mwStart");
    var targetIn = document.getElementById("mwTarget");
    var edgesIn = document.getElementById("mwEdges");
    var outEl = document.getElementById("mwOut");

    function run() {
      var verts = parseTokens(vertsIn.value);
      var edges = parseWeightedEdges(verts, edgesIn.value);
      var s = startIn.value.trim() || verts[0];
      var t = targetIn.value.trim() || verts[verts.length - 1];
      var prim = runPrim(verts, edges, s);
      var kruskal = runKruskal(verts, edges);
      var dijk = runDijkstra(verts, edges, s, false);
      var path = dijk.pathTo(t);

      outEl.innerHTML =
        '<div class="tree-split">' +
          '<div class="svg-inline-wrap" style="margin:0;"><div class="tree-pane-label">Cây MST (tô đỏ ' + prim.mstEdges.length + ' cạnh, Tổng = ' + prim.totalWeight + ')</div>' +
            renderWeightedGraphSVG(verts, edges, prim.mstEdges) + "</div>" +
          '<div>' +
            '<div class="callout callout-formula" style="margin:0 0 0.65rem;"><div class="callout-title">Đường đi ngắn nhất Dijkstra (' + s + ' → ' + t + ')</div>' +
              '<p style="margin:0;">Độ dài = <strong>' + (dijk.dist[t] === Infinity ? "∞" : dijk.dist[t]) + "</strong> · Đường đi: <code>" + (path.length ? path.join(" → ") : "Không tới được") + "</code></p>" +
              '<p style="margin:0.35rem 0 0; font-size:0.83rem;"><strong>distTo từ ' + s + ':</strong> ' + verts.map(function (v) { return v + ":" + (dijk.dist[v] === Infinity ? "∞" : dijk.dist[v]); }).join(" | ") + "</p>" +
            "</div>" +
            '<div class="callout callout-def" style="margin:0;"><div class="callout-title">Đối chiếu Prim vs Kruskal</div><p style="margin:0; font-size:0.86rem;">Prim tổng = <strong>' + prim.totalWeight + "</strong> · Kruskal tổng = <strong>" + kruskal.totalWeight + "</strong></p></div>" +
          "</div>" +
        "</div>" +
        '<div class="grid-3" style="margin-top:0.75rem;">' +
          '<div class="callout callout-intuition" style="margin:0;"><div class="callout-title">Vết Prim (gốc ' + s + ')</div><ol style="margin:0; padding-left:1.1rem; font-size:0.82rem;"><li>' + prim.steps.join("</li><li>") + "</li></ol></div>" +
          '<div class="callout callout-def" style="margin:0;"><div class="callout-title">Vết Kruskal</div><ol style="margin:0; padding-left:1.1rem; font-size:0.82rem;"><li>' + kruskal.steps.join("</li><li>") + "</li></ol></div>" +
          '<div class="callout callout-formula" style="margin:0;"><div class="callout-title">Vết Dijkstra (từ ' + s + ')</div><ol style="margin:0; padding-left:1.1rem; font-size:0.82rem;"><li>' + dijk.steps.join("</li><li>") + "</li></ol></div>" +
        "</div>";
    }

    document.getElementById("mwRunBtn").addEventListener("click", run);
    run();
  }

  function mountComputedSolutions() {
    var el;
    // Hash solutions
    if ((el = document.getElementById("sol-hash-b3-mount"))) {
      var lp = runLinearProbing("3 13 6 7 23 16 33", 17, "mod", false);
      var lpSearches = ["6", "33", "40"].map(function (k) {
        var r = searchLinearProbing(lp.table, k, "mod");
        return k + ": " + r.probes.join("→") + (r.found ? " ✓" : " ✗");
      });
      var sc = runSeparateChaining("3 13 6 7 23 16 33", 17, "mod");
      el.innerHTML =
        "<p><strong>a) Linear Probing (M = 17):</strong></p>" + renderHashTableHTML(lp, "lp", lpSearches) +
        "<p style='margin-top:0.8rem;'><strong>b) Separate Chaining (M = 17):</strong> Chỉ cần nhìn bảng bucket; <code>40 % 17 = 6</code> thăm danh sách <code>[6]</code> rồi báo không thấy.</p>" +
        renderHashTableHTML(sc, "sc", []);
    }

    if ((el = document.getElementById("sol-hash-341-mount"))) {
      el.innerHTML = renderHashTableHTML(runSeparateChaining("E A S Y Q U T I O N", 5, "11k"), "sc", []);
    }

    if ((el = document.getElementById("sol-hash-3410-mount"))) {
      el.innerHTML =
        "<p><strong>M = 16:</strong></p>" + renderHashTableHTML(runLinearProbing("E A S Y Q U T I O N", 16, "11k", false), "lp", []) +
        "<p style='margin-top:0.7rem;'><strong>M = 10:</strong></p>" + renderHashTableHTML(runLinearProbing("E A S Y Q U T I O N", 10, "11k", false), "lp", []);
    }

    if ((el = document.getElementById("sol-hash-3411-mount"))) {
      el.innerHTML = renderHashTableHTML(runLinearProbing("E A S Y Q U T I O N", 4, "11k", true), "lp", []);
    }

    // MST & Dijkstra Bài 1 tr. 15 solution
    if ((el = document.getElementById("sol-mst-b1-mount"))) {
      var verts = "A B C D E F G H".split(" ");
      var edges = parseWeightedEdges(verts, "AB7 AC6 AD9 BC2 BE5 BF10 CD12 CG1 DG14 DH20 EF4 EH13 FG3 FH8 GH16");
      var prim = runPrim(verts, edges, "A");
      var kruskal = runKruskal(verts, edges);
      var dijk = runDijkstra(verts, edges, "A", false);
      el.innerHTML =
        '<div class="svg-inline-wrap">' + renderWeightedGraphSVG(verts, edges, prim.mstEdges) + "</div>" +
        "<p><strong>Tổng trọng số MST = " + prim.totalWeight + "</strong> (Kruskal = " + kruskal.totalWeight + ")</p>" +
        "<p><strong>b) Prim từ A:</strong> " + prim.mstEdges.map(function (e) { return e.from + "–" + e.to + "(" + e.w + ")"; }).join(" → ") + "</p>" +
        "<p><strong>c) Kruskal:</strong> " + kruskal.mstEdges.map(function (e) { return e.u + "–" + e.v + "(" + e.w + ")"; }).join(", ") + "</p>" +
        "<p><strong>d) Dijkstra từ A đến H:</strong> Độ dài = <strong>" + dijk.dist["H"] + "</strong> · Đường đi: <code>" + dijk.pathTo("H").join(" → ") + "</code><br/>" +
        "<small>Toàn bộ <code>distTo[]</code> từ A: " + verts.map(function (v) { return v + "=" + dijk.dist[v]; }).join(", ") + "</small></p>";
    }
  }

  var API = {
    parseTokens: parseTokens,
    letterPos: letterPos,
    hashKey: hashKey,
    runSeparateChaining: runSeparateChaining,
    runLinearProbing: runLinearProbing,
    searchLinearProbing: searchLinearProbing,
    buildGraph: buildGraph,
    runDFS: runDFS,
    runBFS: runBFS,
    findCC: findCC,
    findDirectedCycle: findDirectedCycle,
    topologicalSort: topologicalSort,
    parseWeightedEdges: parseWeightedEdges,
    runPrim: runPrim,
    runKruskal: runKruskal,
    runDijkstra: runDijkstra
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = API;
  } else {
    global.DSAExam = API;
    document.addEventListener("DOMContentLoaded", function () {
      initHashWorkbench();
      initGraphWorkbench();
      initMSTWorkbench();
      mountComputedSolutions();
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
