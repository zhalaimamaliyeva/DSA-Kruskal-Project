/* =====================================================================
   script.js: Union-Find and Kruskal's MST (frontend only)
   AI-ASSISTED CODE: written with the help of Claude (Anthropic).
   Sections: 1 helpers, 2 navigation, 3 Kruskal engine, 4 graph drawing,
   5 simulator, 6 Union-Find lab, 7 worked example, 8 quiz, 9 editable areas.
   ===================================================================== */
const $ = id => document.getElementById(id);
const NAMES = "ABCDEFGH";
const COL = { pending: "#64748b", current: "#facc15", accepted: "#22c55e", rejected: "#ef4444" };

/* ---------- 2. Navigation ---------- */
const secs = [...document.querySelectorAll(".sec")];
let si = 0;
secs.forEach((s, k) => {
  const a = document.createElement("a");
  a.textContent = (k + 1) + ". " + s.dataset.title;
  a.onclick = () => go(k);
  $("nav").appendChild(a);
});
function go(i) {
  si = Math.max(0, Math.min(secs.length - 1, i));
  secs.forEach((s, k) => s.classList.toggle("active", k === si));
  [...$("nav").children].forEach((a, k) => a.classList.toggle("on", k === si));
  $("bar").style.width = ((si + 1) / secs.length * 100) + "%";
  $("pg").textContent = "Section " + (si + 1) + " of " + secs.length;
  $("fPrev").disabled = si === 0;
  $("fNext").disabled = si === secs.length - 1;
  document.querySelector("main").scrollTo(0, 0);
}
$("fPrev").onclick = () => go(si - 1);
$("fNext").onclick = () => go(si + 1);
$("fFull").onclick = () => {
  if (document.fullscreenElement) document.exitFullscreen();
  else document.documentElement.requestFullscreen().catch(() => {});
};

/* ---------- 3. Kruskal engine ----------
   Runs the real algorithm once and records a snapshot after every
   sub-step. Next/Previous simply move through the snapshots, so every
   state (parents, ranks, totals, edge statuses) is restored exactly. */
function kruskalSteps(n, edges) {
  // Stable sort: by weight, ties keep original order.
  const order = edges.map((e, i) => ({ u: e.u, v: e.v, w: e.w, i }))
    .sort((a, b) => a.w - b.w || a.i - b.i);
  const parent = [...Array(n).keys()], rank = Array(n).fill(0);
  const st = order.map(() => "pending");
  let total = 0, acc = 0, comps = n;
  const steps = [];
  const E = e => NAMES[e.u] + "–" + NAMES[e.v];

  function find(x) {                       // find with path compression
    if (parent[x] !== x) parent[x] = find(parent[x]);
    return parent[x];
  }
  function union(ra, rb) {                 // union by rank (ra, rb are roots)
    if (rank[ra] < rank[rb]) parent[ra] = rb;
    else if (rank[ra] > rank[rb]) parent[rb] = ra;
    else { parent[rb] = ra; rank[ra]++; }
  }
  const snap = (kind, msg, extra) => steps.push(Object.assign({
    kind, msg, st: [...st], parent: [...parent], rank: [...rank], total, acc, comps }, extra));

  snap("init", n + " villages, " + edges.length + " possible roads. Edges are sorted by weight. Every village starts in its own set.");
  for (let k = 0; k < order.length && acc < n - 1; k++) {
    const e = order[k];
    st[k] = "current";
    const ru = find(e.u), rv = find(e.v);
    snap("exam", "Examine " + E(e) + " (weight " + e.w + "). find(" + NAMES[e.u] + ") = " + NAMES[ru] +
      ", find(" + NAMES[e.v] + ") = " + NAMES[rv] + ".", { ru, rv });
    if (ru !== rv) {
      union(ru, rv); st[k] = "accepted"; total += e.w; acc++; comps--;
      snap("dec", "Different roots, so no cycle. Accept " + E(e) + " and union the two sets. Total cost = " + total + ".", { ru, rv });
    } else {
      st[k] = "rejected";
      snap("dec", "Same root (" + NAMES[ru] + "): both villages are already connected, so " + E(e) + " would create a cycle. Reject.", { ru, rv });
    }
  }
  const msg = acc === n - 1
    ? "Done: " + acc + " = V−1 edges accepted. The minimum spanning tree costs " + total + ". Remaining edges are not needed."
    : "All edges processed but only " + acc + " of " + (n - 1) + " edges were accepted. The graph is disconnected, so no spanning tree exists. The result is a minimum spanning forest with " + comps + " components and total cost " + total + ".";
  snap("end", msg);
  return { order, steps };
}
// Find root without changing anything (used for drawing only).
function rootOf(parent, x) { while (parent[x] !== x) x = parent[x]; return x; }

/* ---------- 4. Graph drawing ---------- */
function drawGraph(svg, g, edgeStatus, nodeColors) {
  let h = "";
  g.edges.forEach((e, i) => {
    const a = g.nodes[e.u], b = g.nodes[e.v], s = edgeStatus ? edgeStatus[i] : "pending";
    const c = edgeStatus ? COL[s] : "#7c8bb0";
    h += `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${c}" stroke-width="${s === "pending" ? 2 : 5}" ${s === "rejected" ? 'stroke-dasharray="7 5"' : ""} opacity="${s === "pending" && edgeStatus ? .6 : 1}"/>`;
  });
  g.edges.forEach((e, i) => {
    const a = g.nodes[e.u], b = g.nodes[e.v], x = (a.x + b.x) / 2, y = (a.y + b.y) / 2;
    h += `<rect x="${x - 14}" y="${y - 11}" width="28" height="22" rx="7" fill="#0b1220" stroke="#334155"/><text x="${x}" y="${y + 5}" text-anchor="middle" fill="#e6ecf8" font-size="13">${e.w}</text>`;
  });
  g.nodes.forEach((p, i) => {
    h += `<circle cx="${p.x}" cy="${p.y}" r="21" fill="${nodeColors ? nodeColors[i] : "#1e3a8a"}" stroke="#22d3ee" stroke-width="2"/><text x="${p.x}" y="${p.y + 6}" text-anchor="middle" fill="#fff" font-weight="700" font-size="17">${NAMES[i]}</text>`;
  });
  svg.innerHTML = h;
}

/* ---------- 5. Simulator ---------- */
// Preset graph used at start and in the worked example. A–F = 6 villages, 9 roads.
const PRESET = {
  nodes: [{x:70,y:190},{x:200,y:60},{x:230,y:250},{x:400,y:120},{x:420,y:310},{x:540,y:200}],
  edges: [[0,1,4],[0,2,2],[1,2,5],[1,3,10],[2,3,3],[2,4,8],[3,4,7],[3,5,6],[4,5,1]].map(a => ({u:a[0],v:a[1],w:a[2]}))
};
const copyGraph = g => ({ nodes: g.nodes.map(n => ({...n})), edges: g.edges.map(e => ({...e})) });
const PALETTE = ["#2563eb", "#7c3aed", "#0891b2", "#be185d", "#b45309", "#047857", "#4338ca", "#9d174d"];
let G = copyGraph(PRESET), run, cur = 0, timer = null;


async function compute() {
  stop();
  cur = 0;

  $("sMsg").textContent = "Python is calculating...";

  try {
    const response = await fetch(
      "https://dsa-kruskal-api.onrender.com/api/kruskal",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          vertices: G.nodes.map((_, i) => NAMES[i]),
          edges: G.edges.map(e => [
            NAMES[e.u],
            NAMES[e.v],
            e.w
          ])
        })
      }
    );

    if (!response.ok) {
      throw new Error("Python API request failed");
    }

    const result = await response.json();

    run = {
      order: result.order,
      steps: result.steps
    };

    show();

  } catch (error) {
    console.error(error);
    $("sMsg").textContent =
      "Python API error: " + error.message;
  }
}

function show() {
  const s = run.steps[cur], n = G.nodes.length;
  const byEdge = Array(G.edges.length).fill("pending");
  run.order.forEach((e, k) => byEdge[e.i] = s.st[k]);
  const roots = s.parent.map((_, i) => rootOf(s.parent, i));
  drawGraph($("svgSim"), G, byEdge, roots.map(r => PALETTE[r % PALETTE.length]));
  $("sTotal").textContent = s.total; $("sComp").textContent = s.comps;
  $("sAcc").textContent = s.acc + " / " + (n - 1);
  $("sStep").textContent = cur + " / " + (run.steps.length - 1);
  $("sMsg").textContent = s.msg;
  const lab = (e) => NAMES[e.u] + "–" + NAMES[e.v] + " (" + e.w + ")";
  $("lSorted").innerHTML = run.order.map((e, k) => `<li class="s-${s.st[k]}">${lab(e)}</li>`).join("");
  $("lAcc").innerHTML = run.order.filter((e, k) => s.st[k] === "accepted").map(e => `<li class="s-accepted">${lab(e)}</li>`).join("") || "<li class='s-pending'>none yet</li>";
  $("lRej").innerHTML = run.order.filter((e, k) => s.st[k] === "rejected").map(e => `<li class="s-rejected">${lab(e)}</li>`).join("") || "<li class='s-pending'>none yet</li>";
  let t = "<tr><th>vertex</th>" + NAMES.slice(0, n).split("").map(c => `<th>${c}</th>`).join("") + "</tr>";
  t += "<tr><td>parent</td>" + s.parent.map(p => `<td>${NAMES[p]}</td>`).join("") + "</tr>";
  t += "<tr><td>rank</td>" + s.rank.map(r => `<td>${r}</td>`).join("") + "</tr>";
  $("sUF").innerHTML = t;
  const groups = {};
  roots.forEach((r, i) => (groups[r] = groups[r] || []).push(NAMES[i]));
  $("sSets").innerHTML = Object.keys(groups).map(r => `<span class="set" style="border-color:${PALETTE[r % PALETTE.length]}">{ ${groups[r].join(", ")} } root ${NAMES[r]}</span>`).join("");
  $("bPrev").disabled = cur === 0; $("bNext").disabled = cur === run.steps.length - 1;
  $("bPlay").textContent = timer ? "Pause" : "Play";
}
function buildEditor() {
  $("wEdit").innerHTML = G.edges.map((e, i) => `<label>${NAMES[e.u]}–${NAMES[e.v]} <input type="number" min="1" max="99" value="${e.w}" data-i="${i}"></label>`).join("");
  $("wEdit").querySelectorAll("input").forEach(inp => inp.onchange = () => {
    let w = Math.round(Number(inp.value));
    if (!(w >= 1)) w = 1; if (w > 99) w = 99;
    inp.value = w; G.edges[inp.dataset.i].w = w; compute();   // edit, reset, recompute
  });
}
function stop() { clearInterval(timer); timer = null; }
function delay() { return 2200 - 200 * Number($("speed").value); }
function play() {
  stop();
  if (cur === run.steps.length - 1) cur = 0;
  timer = setInterval(() => { if (cur < run.steps.length - 1) { cur++; show(); } else { stop(); show(); } }, delay());
  show();
}
$("bNext").onclick = () => { stop(); cur = Math.min(cur + 1, run.steps.length - 1); show(); };
$("bPrev").onclick = () => { stop(); cur = Math.max(cur - 1, 0); show(); };
$("bPlay").onclick = () => { if (timer) { stop(); show(); } else play(); };
$("bStart").onclick = () => { cur = 0; play(); };

$("bPython").onclick = () => {
  compute();
};

$("bReset").onclick = () => { stop(); cur = 0; show(); };
$("speed").oninput = () => { if (timer) play(); };

// Random graph: first build a spanning tree (so it is connected),
// then add extra edges. "Allow disconnected" builds two separate trees.
function randomGraph(disc) {
  const n = disc ? 7 : 6 + Math.floor(Math.random() * 2), r = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const nodes = [...Array(n).keys()].map(i => { const t = i / n * 2 * Math.PI - 1.2;
    return { x: Math.round(300 + 230 * Math.cos(t) + r(-15, 15)), y: Math.round(180 + 130 * Math.sin(t) + r(-12, 12)) }; });
  const has = {}, edges = [];
  const add = (a, b) => { const k = Math.min(a, b) + "-" + Math.max(a, b); if (a === b || has[k]) return false; has[k] = 1; edges.push({ u: Math.min(a, b), v: Math.max(a, b), w: r(1, 15) }); return true; };
  const cut = disc ? 4 : n;                       // vertices 0..cut-1 form group 1
  for (let i = 1; i < n; i++) { if (i === cut) continue; add(i, i < cut ? r(0, i - 1) : r(cut, i - 1)); }
  for (let t = 0, extra = r(2, 4); t < 60 && extra > 0; t++) {
    const a = r(0, n - 1), b = r(0, n - 1);
    if (disc && (a < cut) !== (b < cut)) continue;
    if (add(a, b)) extra--;
  }
  return { nodes, edges };
}
$("bRand").onclick = () => { G = randomGraph($("chkDisc").checked); buildEditor(); compute(); };

/* ---------- 6. Union-Find lab ---------- */
let uf = { p: [], r: [] };
function ufReset() { uf = { p: [0, 1, 2, 3, 4, 5], r: [0, 0, 0, 0, 0, 0] }; ufDraw("All sets are separate. Choose a and b, then press Union."); }
function ufFind(x) {
  const path = [x];
  while (uf.p[x] !== x) { x = uf.p[x]; path.push(x); }
  if ($("ufComp").checked) path.forEach(v => uf.p[v] = x);   // path compression
  return { root: x, path };
}
function ufDraw(msg) {
  const depth = i => { let d = 0; while (uf.p[i] !== i) { i = uf.p[i]; d++; } return d; };
  const ord = [0, 1, 2, 3, 4, 5].sort((a, b) => rootOf(uf.p, a) - rootOf(uf.p, b) || depth(a) - depth(b) || a - b);
  const pos = {}; ord.forEach((v, k) => pos[v] = { x: 50 + k * 100, y: 28 + depth(v) * 31 });
  let h = "";
  uf.p.forEach((p, v) => { if (p !== v) h += `<line x1="${pos[v].x}" y1="${pos[v].y}" x2="${pos[p].x}" y2="${pos[p].y}" stroke="#22d3ee" stroke-width="2"/>`; });
  uf.p.forEach((p, v) => h += `<circle cx="${pos[v].x}" cy="${pos[v].y}" r="15" fill="${p === v ? "#7c3aed" : "#1e3a8a"}" stroke="#22d3ee"/><text x="${pos[v].x}" y="${pos[v].y + 5}" text-anchor="middle" fill="#fff" font-size="14">${NAMES[v]}</text>`);
  $("ufSvg").innerHTML = h;
  $("ufInfo").innerHTML = "parent: [" + uf.p.map(p => NAMES[p]).join(", ") + "] &nbsp; rank: [" + uf.r.join(", ") + "]<br>" + msg;
}
$("ufA").innerHTML = $("ufB").innerHTML = [0, 1, 2, 3, 4, 5].map(i => `<option value="${i}">${NAMES[i]}</option>`).join("");
$("ufB").value = 1;
$("ufFind").onclick = () => { const a = +$("ufA").value, f = ufFind(a);
  ufDraw("find(" + NAMES[a] + ") visited " + f.path.map(v => NAMES[v]).join(" → ") + ", root = " + NAMES[f.root] + ($("ufComp").checked ? ". Visited nodes now point to the root." : ". Compression is off, so nothing changed.")); };
$("ufUnion").onclick = () => {
  const a = +$("ufA").value, b = +$("ufB").value, ra = ufFind(a).root, rb = ufFind(b).root;
  if (ra === rb) return ufDraw(NAMES[a] + " and " + NAMES[b] + " already share root " + NAMES[ra] + ": a cycle would form.");
  if (!$("ufRank").checked) { uf.p[ra] = rb; return ufDraw("Linked root " + NAMES[ra] + " under " + NAMES[rb] + " (no rank used, so trees can grow tall)."); }
  if (uf.r[ra] < uf.r[rb]) uf.p[ra] = rb;
  else if (uf.r[ra] > uf.r[rb]) uf.p[rb] = ra;
  else { uf.p[rb] = ra; uf.r[ra]++; }
  ufDraw("Union by rank: the lower-rank root goes under the higher-rank root (equal ranks: the second goes under the first and the rank grows by 1).");
};
$("ufChain").onclick = () => { uf = { p: [0, 0, 1, 2, 3, 4], r: [5, 0, 0, 0, 0, 0] }; ufDraw("A chain of height 5. Run Find(a) with a = F."); $("ufA").value = 5; };
$("ufReset").onclick = ufReset;

/* ---------- 7. Worked example ---------- */
function buildWorked() {
  const w = kruskalSteps(PRESET.nodes.length, PRESET.edges), last = w.steps[w.steps.length - 1];
  const stat = Array(PRESET.edges.length).fill("pending");
  w.order.forEach((e, k) => stat[e.i] = last.st[k]);
  drawGraph($("svgW1"), PRESET, null, null);
  drawGraph($("svgW2"), PRESET, stat, null);
  let rows = "<tr><th>#</th><th>Edge</th><th>Weight</th><th>find(u)</th><th>find(v)</th><th>Decision</th><th>Total</th></tr>";
  w.order.forEach((e, k) => {
    const d = w.steps.find(s => s.kind === "dec" && s.st[k] !== "pending" && s.st[k] !== "current" && w.steps.indexOf(s) > 0 && !w.steps.some(p => p.kind === "dec" && p.st[k] !== "pending" && w.steps.indexOf(p) < w.steps.indexOf(s)));
    rows += d ? `<tr><td>${k + 1}</td><td>${NAMES[e.u]}–${NAMES[e.v]}</td><td>${e.w}</td><td>${NAMES[d.ru]}</td><td>${NAMES[d.rv]}</td><td style="color:${COL[d.st[k]]}">${d.st[k] === "accepted" ? "accept" : "reject (cycle)"}</td><td>${d.total}</td></tr>`
      : `<tr><td>${k + 1}</td><td>${NAMES[e.u]}–${NAMES[e.v]}</td><td>${e.w}</td><td colspan="4">not needed: V−1 = ${PRESET.nodes.length - 1} edges already accepted</td></tr>`;
  });
  $("wTable").innerHTML = rows;
  const sel = w.order.filter((e, k) => last.st[k] === "accepted");
  $("wTotal").textContent = "MST edges: " + sel.map(e => NAMES[e.u] + NAMES[e.v] + "(" + e.w + ")").join(", ") + ". Total cost = " + last.total;
}

/* ---------- 8. Quiz (edit this array to change the questions) ---------- */
const QUIZ = [
  { q: "What does a minimum spanning tree minimise?", o: ["The distance between two chosen vertices", "The total weight of the edges that connect all vertices", "The number of vertices", "The weight of the heaviest cycle"], a: 1, why: "An MST connects all vertices with the least total edge weight. Minimising the distance between two vertices is the shortest-path problem." },
  { q: "During Kruskal, find(u) equals find(v) for the current edge (u, v). What should happen?", o: ["Accept it and union the sets", "Reject it because it would create a cycle", "Accept it only if it is the cheapest", "Restart the algorithm"], a: 1, why: "The same root means u and v are already connected, so adding the edge would close a cycle." },
  { q: "Why does path compression make later find calls faster?", o: ["It sorts the edges", "It re-attaches visited nodes directly to the root, flattening the tree", "It removes the rank array", "It deletes rejected edges"], a: 1, why: "After compression, nodes on the path point straight to the root, so future finds follow fewer links." },
  { q: "A connected graph has 6 vertices. How many edges does its spanning tree have?", o: ["4", "5", "6", "Depends on the weights"], a: 1, why: "A tree on V vertices always has V−1 edges, so 5. That is also when Kruskal can stop." },
  { q: "Kruskal's algorithm finishes processing all edges but has accepted fewer than V−1 edges. What does this tell you?", o: ["The weights contain a mistake", "The graph is disconnected, so the result is a minimum spanning forest", "The graph contains a negative cycle", "Union by rank failed"], a: 1, why: "If no spanning tree exists, Kruskal ends with one minimum spanning tree per connected component." }
];
let qi = 0, score = 0, answered = false;
function quiz() {
  const box = $("quiz");
  if (qi >= QUIZ.length) {
    box.innerHTML = `<h3>Final score: ${score} / ${QUIZ.length}</h3><div class="qbar"><div style="width:100%"></div></div><button id="qRetry">Retry quiz</button>`;
    $("qRetry").onclick = () => { qi = 0; score = 0; quiz(); };
    return;
  }
  const q = QUIZ[qi]; answered = false;
  box.innerHTML = `<div class="qbar"><div style="width:${qi / QUIZ.length * 100}%"></div></div><p class="hint">Question ${qi + 1} of ${QUIZ.length}</p><h3>${q.q}</h3>` +
    q.o.map((t, i) => `<button class="opt" data-i="${i}">${t}</button>`).join("") + `<p id="qFb"></p><button id="qNext" hidden>${qi === QUIZ.length - 1 ? "See score" : "Next question"}</button>`;
  box.querySelectorAll(".opt").forEach(b => b.onclick = () => {
    if (answered) return; answered = true;
    const i = +b.dataset.i, ok = i === q.a; if (ok) score++;
    box.querySelectorAll(".opt").forEach((o, k) => { if (k === q.a) o.classList.add("ok"); else if (k === i) o.classList.add("no"); });
    $("qFb").textContent = (ok ? "Correct. " : "Not quite. ") + q.why;
    $("qNext").hidden = false;
  });
  $("qNext").onclick = () => { qi++; quiz(); };
}

/* ---------- 9. Editable areas, code panels, comparison tabs ---------- */
const store = {
  get: k => { try { return localStorage.getItem("uf_" + k) || ""; } catch (e) { return ""; } },
  set: (k, v) => { try { localStorage.setItem("uf_" + k, v); } catch (e) {} }
};
document.querySelectorAll("[contenteditable]").forEach(el => {
  const k = el.dataset.key; if (el.dataset.ph) el.setAttribute("data-ph", el.dataset.ph);
  el.textContent = store.get(k); el.oninput = () => store.set(k, el.textContent);
});
["pyCode", "pyIn", "pyOut"].forEach(id => {
  const t = $(id);
  const saved = store.get(id);

  if (saved) {
    t.value = saved;
  }

  t.oninput = () => store.set(id, t.value);
});
// Small syntax highlighter for Python (comments, strings, keywords, numbers).
function highlight(src) {
  const esc = src.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
  return esc.replace(/(#.*)|("[^"\n]*"|'[^'\n]*')|\b(def|class|return|if|else|elif|for|in|while|import|from|self|True|False|None|and|or|not|print|range|len|sorted|lambda)\b|\b(\d+)\b/g,
    (m, c, s, k, n) => c ? `<span class="tk-c">${c}</span>` : s ? `<span class="tk-s">${s}</span>` : k ? `<span class="tk-k">${k}</span>` : `<span class="tk-n">${n}</span>`);
}
document.querySelectorAll("[data-hl]").forEach(b => b.onclick = () => {
  const t = $(b.dataset.hl), v = $(b.dataset.hl + "_v"), show = v.hidden;
  v.hidden = !show; t.hidden = show; b.textContent = show ? "Edit" : "Highlight";
  if (show) v.innerHTML = highlight(t.value);
});
document.querySelectorAll("[data-copy]").forEach(b => b.onclick = () => {
  const t = $(b.dataset.copy);
  const done = () => { b.textContent = "Copied"; setTimeout(() => b.textContent = "Copy code", 1500); };
  if (navigator.clipboard) navigator.clipboard.writeText(t.value).then(done, () => { t.select(); document.execCommand("copy"); done(); });
  else { t.select(); document.execCommand("copy"); done(); }
});
document.querySelectorAll(".tab").forEach(b => b.onclick = () => {
  document.querySelectorAll(".tab").forEach(x => x.classList.toggle("on", x === b));
  $("cmp").className = "cmp " + b.dataset.t;
});

/* ---------- Start ---------- */
drawGraph($("svgIntro"), PRESET, null, null);
buildWorked(); buildEditor(); compute(); ufReset(); quiz(); go(0);

