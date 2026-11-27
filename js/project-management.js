/* ==========================================================================
   project-management.js — Dashboard demonstrativo de portfólio:
   overview, status, timeline/Gantt, Kanban, entregáveis, riscos, orçamento,
   funding, stakeholders, indicadores e marcos. Dados: data/pm-demo.json.
   ========================================================================== */
(function () {
  "use strict";
  const { esc, json, loadError, $, $$, store } = window.PF;
  const brl = (n) => "R$ " + Math.round(n / 1000).toLocaleString("pt-BR") + " mil";

  async function init() {
    let d;
    try { d = await json("pm-demo"); } catch (e) { loadError($("#pm-kpis"), e); return; }
    const P = d.projects;
    let filter = store.get("pm:filter", "all");

    const kpis = () => {
      const budget = P.reduce((s, p) => s + p.budget, 0), spent = P.reduce((s, p) => s + p.spent, 0);
      const risk = P.filter((p) => p.status === "risk" || p.status === "warn").length;
      const avg = Math.round(P.reduce((s, p) => s + p.progress, 0) / P.length);
      $("#pm-kpis").innerHTML =
        '<div class="kpi"><span class="kpi-label">Projetos ativos</span><span class="kpi-value">' + P.length + '</span><span class="kpi-note">' + P.filter((p) => p.status === "ok").length + " no prazo</span></div>" +
        '<div class="kpi"><span class="kpi-label">Progresso médio</span><span class="kpi-value">' + avg + '%</span><div class="progress"><span style="width:' + avg + '%"></span></div></div>' +
        '<div class="kpi"><span class="kpi-label">Orçamento executado</span><span class="kpi-value">' + Math.round((spent / budget) * 100) + '%</span><span class="kpi-note">' + brl(spent) + " de " + brl(budget) + "</span></div>" +
        '<div class="kpi"><span class="kpi-label">Exigem atenção</span><span class="kpi-value" style="color:var(--risk)">' + risk + '</span><span class="kpi-note">em risco ou atenção</span></div>';
    };

    const overview = () => {
      const rows = P.filter((p) => filter === "all" || p.status === filter);
      $("#pm-table").innerHTML =
        '<table class="data"><caption class="sr-only">Visão geral do portfólio (dados de demonstração)</caption><thead><tr><th scope="col">ID</th><th scope="col">Projeto</th><th scope="col">Eixo</th><th scope="col">Status</th><th scope="col">Progresso</th><th scope="col" class="num">Orçamento</th><th scope="col" class="num">Executado</th><th scope="col">Funding</th><th scope="col">Indicador</th></tr></thead><tbody>' +
        rows.map((p) => '<tr><td class="mono">' + p.id + '</td><td><strong style="color:var(--ink)">' + esc(p.name) + '</strong><br><small class="muted">' + esc(p.owner) + "</small></td><td>" + esc(p.pillar) + '</td><td><span class="status status--' + p.status + '">' + esc(p.statusLabel) + '</span></td><td style="min-width:120px"><div class="progress progress--' + p.status + '"><span style="width:' + p.progress + '%"></span></div><small class="num">' + p.progress + '%</small></td><td class="num">' + brl(p.budget) + '</td><td class="num">' + brl(p.spent) + "</td><td>" + esc(p.funding) + "</td><td>" + esc(p.indicator) + "</td></tr>").join("") +
        "</tbody></table>";
    };
    $("#pm-filter").addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      filter = b.dataset.v; store.set("pm:filter", filter);
      $$("#pm-filter .chip").forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      overview();
    });
    $$("#pm-filter .chip").forEach((c) => c.setAttribute("aria-pressed", String(c.dataset.v === filter)));

    /* Status donut */
    const donut = () => {
      const groups = [["ok", "No prazo", "var(--ok)"], ["warn", "Atenção", "var(--warn)"], ["risk", "Em risco", "var(--risk)"], ["info", "Em estruturação", "var(--info)"], ["idle", "Planejado", "var(--idle)"]];
      const total = P.length; let acc = 0; const r = 52, C = 2 * Math.PI * r;
      const arcs = groups.map(([k, , c]) => {
        const n = P.filter((p) => p.status === k).length; if (!n) return "";
        const len = (n / total) * C; const s = '<circle r="' + r + '" cx="70" cy="70" fill="none" stroke="' + c + '" stroke-width="20" stroke-dasharray="' + (len - 2) + " " + (C - len + 2) + '" stroke-dashoffset="' + -acc + '" transform="rotate(-90 70 70)"/>';
        acc += len; return s;
      }).join("");
      $("#pm-donut").innerHTML = '<svg class="chart" viewBox="0 0 140 140" style="max-width:180px" role="img" aria-label="Distribuição de status">' + arcs + '<text x="70" y="68" text-anchor="middle" style="font-size:24px;fill:var(--ink);font-family:var(--font-display)">' + total + '</text><text x="70" y="86" text-anchor="middle">projetos</text></svg>' +
        '<div class="legend" style="flex-direction:column;gap:6px">' + groups.map(([k, l, c]) => { const n = P.filter((p) => p.status === k).length; return n ? "<span><i style=\"background:" + c + '"></i>' + l + ' <strong class="num">' + n + "</strong></span>" : ""; }).join("") + "</div>";
    };

    /* Orçamento: barras horizontais (planejado x executado) */
    const budget = () => {
      const max = Math.max(...P.map((p) => p.budget));
      const W = 520, rowH = 34, left = 150, H = P.length * rowH + 30;
      const x = (v) => left + (v / max) * (W - left - 60);
      let g = "";
      [0, 0.25, 0.5, 0.75, 1].forEach((t) => { const xv = x(max * t); g += '<line class="grid-line" x1="' + xv + '" x2="' + xv + '" y1="0" y2="' + (H - 22) + '"/><text x="' + xv + '" y="' + (H - 6) + '" text-anchor="middle">' + Math.round((max * t) / 1000) + "k</text>"; });
      P.forEach((p, i) => {
        const y = i * rowH + 6;
        g += '<text class="axis-label" x="' + (left - 10) + '" y="' + (y + 15) + '" text-anchor="end">' + esc(p.id) + "</text>";
        g += '<rect x="' + left + '" y="' + y + '" width="' + (x(p.budget) - left) + '" height="20" rx="3" fill="var(--surface-2)" stroke="var(--line-strong)"/>';
        g += '<rect x="' + left + '" y="' + (y + 5) + '" width="' + Math.max(0, x(p.spent) - left) + '" height="10" rx="2" fill="var(--accent)"/>';
        g += '<text x="' + (x(p.budget) + 6) + '" y="' + (y + 15) + '">' + Math.round((p.spent / p.budget) * 100) + "%</text>";
      });
      $("#pm-budget").innerHTML = '<svg class="chart" viewBox="0 0 ' + W + " " + H + '" role="img" aria-label="Orçamento planejado e executado por projeto">' + g + "</svg>" +
        '<div class="legend"><span><i style="background:var(--surface-2);border:1px solid var(--line-strong)"></i>Planejado</span><span><i style="background:var(--accent)"></i>Executado</span></div>';
    };

    /* Gantt */
    const gantt = () => {
      const m = d.period.months;
      let html = '<div class="gantt" style="--cols:' + m.length + '" role="table" aria-label="Cronograma simplificado"><div class="g-head" role="columnheader" style="text-align:left;border-left:0">Projeto</div>' + m.map((x) => '<div class="g-head" role="columnheader">' + x + "</div>").join("");
      P.forEach((p) => {
        html += '<div class="g-label" role="rowheader" style="grid-column:1" title="' + esc(p.name) + '">' + esc(p.id) + " · " + esc(p.name) + "</div>";
        html += '<div class="g-bar" style="grid-column:' + (p.start + 1) + " / " + (p.end + 2) + '" role="cell"><span data-status="' + p.status + '" data-tip="' + esc(p.name + " · " + m[p.start - 1] + "–" + m[p.end - 1] + " · " + p.progress + "%") + '" tabindex="0"></span></div>';
        if (p.end < m.length) html += '<div style="grid-column:' + (p.end + 2) + " / " + (m.length + 2) + '"></div>';
      });
      html += "</div>";
      $("#pm-gantt").innerHTML = html;
      $("#pm-milestones").innerHTML = P.flatMap((p) => p.milestones.map((ms) => ({ p, ms }))).sort((a, b) => a.ms.m - b.ms.m).map(({ p, ms }) =>
        '<li><span class="mono" style="color:var(--muted);font-size:var(--fs-xs)">' + d.period.months[ms.m - 1] + "</span> <strong>" + esc(ms.t) + '</strong> <span class="muted">· ' + esc(p.id) + " " + esc(p.name) + "</span></li>").join("");
    };

    /* Kanban */
    const kstate = Object.assign(Object.fromEntries(d.kanban.cards.map((c) => [c.id, c.col])), store.get("pm:kanban", {}));
    const kanban = () => {
      $("#pm-kanban").innerHTML = d.kanban.columns.map((col) => {
        const cs = d.kanban.cards.filter((c) => kstate[c.id] === col);
        return '<section class="kanban-col" data-col="' + esc(col) + '" aria-label="' + esc(col) + '"><h3><span>' + esc(col) + "</span><span>" + cs.length + "</span></h3>" +
          cs.map((c) => '<article class="kanban-card" draggable="true" data-id="' + c.id + '"><span>' + esc(c.t) + '</span><div class="meta"><span class="mono">' + c.p + "</span><span>Prazo: " + c.due + '</span></div><label class="sr-only" for="k-' + c.id + '">Mover para</label><select id="k-' + c.id + '" data-k="' + c.id + '">' + d.kanban.columns.map((x) => "<option" + (x === col ? " selected" : "") + ">" + esc(x) + "</option>").join("") + "</select></article>").join("") + "</section>";
      }).join("");
    };
    const kb = $("#pm-kanban");
    const kmove = (id, col) => { kstate[id] = col; store.set("pm:kanban", kstate); kanban(); };
    kb.addEventListener("change", (e) => { if (e.target.dataset.k) kmove(e.target.dataset.k, e.target.value); });
    let drag = null;
    kb.addEventListener("dragstart", (e) => { const c = e.target.closest(".kanban-card"); if (c) { drag = c.dataset.id; c.classList.add("is-dragging"); try { e.dataTransfer.setData("text/plain", drag); } catch (_) {} } });
    kb.addEventListener("dragend", () => { drag = null; $$(".kanban-col", kb).forEach((c) => c.classList.remove("is-over")); });
    kb.addEventListener("dragover", (e) => { const col = e.target.closest(".kanban-col"); if (col && drag) { e.preventDefault(); $$(".kanban-col", kb).forEach((c) => c.classList.toggle("is-over", c === col)); } });
    kb.addEventListener("drop", (e) => { const col = e.target.closest(".kanban-col"); if (col && drag) { e.preventDefault(); kmove(drag, col.dataset.col); } });

    /* Riscos: matriz probabilidade x impacto */
    const risks = () => {
      const cell = 56, pad = 34, N = 5;
      let g = "";
      for (let pr = 1; pr <= N; pr++) for (let im = 1; im <= N; im++) {
        const sc = pr * im; const fill = sc >= 15 ? "var(--risk-soft)" : sc >= 8 ? "var(--warn-soft)" : "var(--ok-soft)";
        g += '<rect x="' + (pad + (im - 1) * cell) + '" y="' + ((N - pr) * cell) + '" width="' + (cell - 2) + '" height="' + (cell - 2) + '" rx="4" fill="' + fill + '"/>';
      }
      d.risks.forEach((r, i) => {
        const same = d.risks.filter((x, j) => j < i && x.prob === r.prob && x.impact === r.impact).length;
        const cx = pad + (r.impact - 1) * cell + cell / 2 - 1 + same * 14 - 0, cy = (N - r.prob) * cell + cell / 2 - 1;
        g += '<circle cx="' + cx + '" cy="' + cy + '" r="13" fill="var(--ink)"/><text x="' + cx + '" y="' + (cy + 4) + '" text-anchor="middle" style="fill:var(--paper);font-size:10px">' + r.id + "</text>";
      });
      for (let k = 1; k <= N; k++) { g += '<text x="' + (pad + (k - 1) * cell + cell / 2) + '" y="' + (N * cell + 14) + '" text-anchor="middle">' + k + '</text><text x="' + (pad - 10) + '" y="' + ((N - k) * cell + cell / 2 + 4) + '" text-anchor="end">' + k + "</text>"; }
      g += '<text x="' + (pad + (N * cell) / 2) + '" y="' + (N * cell + 32) + '" text-anchor="middle" class="axis-label">Impacto</text>';
      g += '<text x="8" y="' + (N * cell) / 2 + '" text-anchor="middle" class="axis-label" transform="rotate(-90 8 ' + (N * cell) / 2 + ')">Probabilidade</text>';
      $("#pm-risk-matrix").innerHTML = '<svg class="chart" viewBox="-6 -4 ' + (pad + N * cell + 10) + " " + (N * cell + 42) + '" style="max-width:360px" role="img" aria-label="Matriz de riscos">' + g + "</svg>";
      $("#pm-risks").innerHTML = '<table class="data"><thead><tr><th>ID</th><th>Risco</th><th>Projeto</th><th class="num">P×I</th><th>Resposta</th></tr></thead><tbody>' +
        d.risks.slice().sort((a, b) => b.prob * b.impact - a.prob * a.impact).map((r) => { const s = r.prob * r.impact; return '<tr><td class="mono">' + r.id + "</td><td>" + esc(r.risk) + '</td><td class="mono">' + r.p + '</td><td class="num"><span class="status status--' + (s >= 15 ? "risk" : s >= 8 ? "warn" : "ok") + '">' + s + "</span></td><td>" + esc(r.response) + "</td></tr>"; }).join("") + "</tbody></table>";
    };

    /* Entregáveis, funding, stakeholders */
    const extras = () => {
      $("#pm-deliverables").innerHTML = d.deliverables.map((x) => '<li class="row" style="justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line);margin:0"><span><span class="mono muted" style="font-size:var(--fs-xs)">' + x.p + "</span> " + esc(x.d) + '</span><span class="status status--' + x.status + '">' + esc(x.label) + "</span></li>").join("");
      const fund = {}; P.forEach((p) => { fund[p.funding] = (fund[p.funding] || 0) + p.budget; });
      const tot = Object.values(fund).reduce((a, b) => a + b, 0);
      const colors = ["var(--p1)", "var(--p2)", "var(--p3)", "var(--p4)", "var(--idle)"];
      $("#pm-funding").innerHTML = '<div style="display:flex;height:14px;border-radius:999px;overflow:hidden;gap:2px">' + Object.entries(fund).map(([k, v], i) => '<span style="width:' + (v / tot) * 100 + "%;background:" + colors[i % colors.length] + '" title="' + esc(k) + '"></span>').join("") + "</div>" +
        '<div class="legend" style="flex-direction:column;gap:6px;margin-top:var(--s3)">' + Object.entries(fund).map(([k, v], i) => '<span><i style="background:' + colors[i % colors.length] + '"></i>' + esc(k) + ' <strong class="num">' + brl(v) + "</strong> <span class=\"muted num\">(" + Math.round((v / tot) * 100) + "%)</span></span>").join("") + "</div>";
      const st = {}; P.forEach((p) => p.stakeholders.forEach((s) => { st[s] = (st[s] || []).concat(p.id); }));
      $("#pm-stakeholders").innerHTML = Object.entries(st).sort((a, b) => b[1].length - a[1].length).map(([k, v]) => '<li class="row" style="justify-content:space-between;margin:0;padding:6px 0;border-bottom:1px solid var(--line)"><span>' + esc(k) + '</span><span class="mono muted" style="font-size:var(--fs-xs)">' + v.join(" ") + "</span></li>").join("");
      $("#pm-indicators").innerHTML = P.map((p) => '<li class="row" style="justify-content:space-between;margin:0;padding:6px 0;border-bottom:1px solid var(--line)"><span>' + esc(p.indicator) + '</span><span class="mono muted" style="font-size:var(--fs-xs)">' + p.id + "</span></li>").join("");
    };

    $("#pm-reset").addEventListener("click", () => { d.kanban.cards.forEach((c) => { kstate[c.id] = c.col; }); store.del("pm:kanban"); kanban(); });
    kpis(); overview(); donut(); budget(); gantt(); kanban(); risks(); extras();
  }

  if (window.PF.page === "project-management") init();
})();
