/* ==========================================================================
   funding.js — Funding Hub: instrumentos, funding intelligence (fichas +
   filtros + modal), análise de aderência, pipeline e estruturação FINEP.
   O pipeline salva posições apenas no navegador do visitante (localStorage).
   ========================================================================== */
(function () {
  "use strict";
  const { esc, json, tags, loadError, $, $$, store, phaseExplorer } = window.PF;

  const fitDots = (n) => '<span class="mono" aria-label="Aderência ' + n + ' de 5" title="Aderência simulada">' + "●".repeat(n) + '<span style="opacity:.25">' + "●".repeat(5 - n) + "</span></span>";

  async function init() {
    let data, fw;
    try { [data, fw] = await Promise.all([json("funding-opportunities"), json("frameworks")]); }
    catch (e) { loadError($("#instruments"), e); return; }
    const typeLabel = Object.fromEntries(data.instrumentTypes.map((t) => [t.id, t.label]));

    /* 10.1 Instrumentos */
    $("#instrument-types").innerHTML = data.instrumentTypes.map((t) => '<article class="card"><span class="eyebrow">' + esc(t.id) + "</span><h3>" + esc(t.label) + "</h3><p>" + esc(t.desc) + "</p></article>").join("");
    $("#instruments").innerHTML =
      '<table class="data"><caption class="sr-only">Fontes e mecanismos de financiamento</caption><thead><tr><th scope="col">Fonte</th><th scope="col">Mecanismo principal</th><th scope="col">Também opera</th><th scope="col">Descrição</th><th scope="col">Oficial</th></tr></thead><tbody>' +
      data.sources.map((s) => "<tr><td><strong style=\"color:var(--ink)\">" + esc(s.name) + '</strong></td><td><span class="tag">' + esc(typeLabel[s.type]) + "</span></td><td>" + (s.also.map((a) => esc(typeLabel[a])).join(", ") || "—") + "</td><td>" + esc(s.desc) + "</td><td>" + (s.url ? '<a href="' + esc(s.url) + '" target="_blank" rel="noopener">Site</a>' : "—") + "</td></tr>").join("") +
      "</tbody></table>";

    /* 10.2 Funding intelligence */
    const grid = $("#opps");
    const modal = $("#opp-modal");
    const card = (o) =>
      '<article class="card"><div class="row" style="justify-content:space-between"><span class="eyebrow">' + esc(o.institution) + '</span><span class="tag">' + esc(o.modality) + "</span></div>" +
      "<h3>" + esc(o.program) + "</h3><p>" + esc(o.objective) + "</p>" +
      '<dl class="stack" style="gap:6px;margin:0;font-size:var(--fs-sm)"><div class="row" style="justify-content:space-between"><dt class="muted">Prazo</dt><dd style="margin:0">' + esc(o.deadline) + '</dd></div><div class="row" style="justify-content:space-between"><dt class="muted">Status</dt><dd style="margin:0"><span class="status status--info">' + esc(o.status) + '</span></dd></div><div class="row" style="justify-content:space-between"><dt class="muted">Aderência (simulada)</dt><dd style="margin:0">' + fitDots(o.fit) + "</dd></div></dl>" +
      '<button class="btn btn--ghost btn--sm" type="button" data-opp="' + o.id + '">Ver ficha completa</button></article>';
    PF.filters.mount($("#opp-filters"), {
      storeKey: "funding", items: data.items,
      groups: [
        { key: "inst", label: "Instituição", values: [...new Set(data.items.map((o) => o.institution))], get: (o) => [o.institution] },
        { key: "type", label: "Modalidade", values: data.instrumentTypes.map((t) => t.label), get: (o) => [typeLabel[o.type]] }
      ],
      search: (o) => [o.program, o.institution, o.objective, o.audience, o.sectors.join(" ")].join(" "),
      render: (f) => { grid.innerHTML = f.length ? f.map(card).join("") : '<div class="empty-state">Nenhuma oportunidade para este filtro.</div>'; }
    });
    grid.addEventListener("click", (e) => {
      const b = e.target.closest("[data-opp]"); if (!b) return;
      const o = data.items.find((x) => x.id === b.dataset.opp);
      const row = (k, v) => "<tr><th scope=\"row\" style=\"width:34%\">" + k + "</th><td>" + v + "</td></tr>";
      $("#opp-modal-body").innerHTML =
        '<span class="badge-proto">Ficha de referência</span><h2 id="opp-modal-title" style="font-size:var(--fs-xl)">' + esc(o.program) + '</h2><p class="muted">' + esc(o.institution) + " · " + esc(o.modality) + "</p>" +
        '<div class="table-wrap"><table class="data"><tbody>' +
        row("Programa", esc(o.program)) + row("Instituição", esc(o.institution)) + row("Modalidade", esc(o.modality)) + row("Público", esc(o.audience)) + row("Objetivo", esc(o.objective)) +
        row("Elegibilidade", esc(o.eligibility)) + row("Setores", esc(o.sectors.join(", "))) + row("Requisitos", "<ul>" + o.requirements.map((r) => "<li>" + esc(r) + "</li>").join("") + "</ul>") +
        row("Prazo", esc(o.deadline)) + row("Valores", esc(o.values)) + row("Contrapartidas", esc(o.counterpart)) + row("Documentação", esc(o.documents.join("; "))) +
        row("Link oficial", '<a href="' + esc(o.url) + '" target="_blank" rel="noopener">' + esc(o.url) + "</a>") + row("Status", esc(o.status)) + row("Grau de aderência", fitDots(o.fit) + ' <small class="muted">simulado</small>') +
        row("Projetos relacionados", o.relatedProjects.length ? o.relatedProjects.map((r) => '<a href="' + PF.P("case.html") + "#" + r + '">' + esc(r) + "</a>").join(", ") : "—") +
        "</tbody></table></div>" +
        '<p class="source-note">Regras mudam a cada chamada. Consulte sempre o edital ou a página oficial antes de qualquer decisão.</p>';
      if (modal.showModal) modal.showModal(); else modal.setAttribute("open", "");
    });
    $("#opp-modal-close").addEventListener("click", () => modal.close ? modal.close() : modal.removeAttribute("open"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.close(); });

    /* Análise de aderência (triagem) */
    const fitForm = $("#fit-form");
    const sel = $("#fit-instrument");
    sel.innerHTML = data.items.map((o) => '<option value="' + o.id + '">' + esc(o.institution + " · " + o.program) + "</option>").join("");
    const renderQs = () => {
      const o = data.items.find((x) => x.id === sel.value);
      const qs = data.fitQuestions.filter((q) => !q.only || q.only === o.type);
      $("#fit-questions").innerHTML = qs.map((q) => '<label class="check"><input type="checkbox" id="fit-' + q.id + '" data-w="' + q.w + '"> <span>' + esc(q.q) + ' <small class="muted">(peso ' + q.w + ")</small></span></label>").join("");
      scoreFit();
    };
    const scoreFit = () => {
      const boxes = $$("#fit-questions input");
      const total = boxes.reduce((s, b) => s + +b.dataset.w, 0);
      const got = boxes.filter((b) => b.checked).reduce((s, b) => s + +b.dataset.w, 0);
      const pct = total ? Math.round((got / total) * 100) : 0;
      const tone = pct >= 75 ? "ok" : pct >= 45 ? "warn" : "risk";
      const msg = pct >= 75 ? "Boa base para avançar à análise detalhada do edital." : pct >= 45 ? "Há lacunas a resolver antes de redigir a proposta." : "Baixa aderência na triagem. Reavalie o instrumento ou estruture o projeto antes.";
      const missing = boxes.filter((b) => !b.checked).map((b) => b.nextElementSibling.firstChild.textContent.trim());
      $("#fit-result").innerHTML =
        '<div class="kpi"><span class="kpi-label">Triagem de aderência</span><span class="kpi-value">' + pct + '%</span><div class="progress progress--' + tone + '"><span style="width:' + pct + '%"></span></div><span class="status status--' + tone + '" style="justify-self:start">' + msg + "</span></div>" +
        (missing.length ? '<div class="stack" style="gap:6px"><span class="eyebrow">Pontos a resolver</span><ul style="font-size:var(--fs-sm);color:var(--ink-2)">' + missing.map((m) => "<li>" + esc(m) + "</li>").join("") + "</ul></div>" : "") +
        '<p class="source-note">Triagem genérica. Não substitui a leitura das regras específicas de cada edital, instrumento e modalidade.</p>';
    };
    sel.addEventListener("change", renderQs);
    fitForm.addEventListener("change", (e) => { if (e.target.type === "checkbox") scoreFit(); });
    fitForm.addEventListener("submit", (e) => e.preventDefault());
    renderQs();

    /* 10.3 Pipeline */
    const stages = data.pipelineStages;
    const saved = store.get("pipeline", {});
    const pos = Object.fromEntries(data.items.map((o) => [o.id, stages.includes(saved[o.id]) ? saved[o.id] : o.stage]));
    const board = $("#pipeline");
    const renderBoard = () => {
      board.innerHTML = stages.map((st, si) => {
        const its = data.items.filter((o) => pos[o.id] === st);
        return '<section class="kanban-col" data-stage="' + esc(st) + '" aria-label="' + esc(st) + '"><h3><span>' + String(si + 1).padStart(2, "0") + " " + esc(st) + "</span><span>" + its.length + "</span></h3>" +
          its.map((o) => '<article class="kanban-card" draggable="true" data-id="' + o.id + '"><strong>' + esc(o.program) + '</strong><div class="meta"><span>' + esc(o.institution) + "</span>" + fitDots(o.fit) + '</div><label class="sr-only" for="mv-' + o.id + '">Mover etapa</label><select id="mv-' + o.id + '" data-move="' + o.id + '">' + stages.map((s) => "<option" + (s === st ? " selected" : "") + ">" + esc(s) + "</option>").join("") + "</select></article>").join("") +
          "</section>";
      }).join("");
      const count = (from) => data.items.filter((o) => stages.indexOf(pos[o.id]) >= from).length;
      $("#pipeline-summary").innerHTML =
        '<div class="kpi"><span class="kpi-label">Oportunidades</span><span class="kpi-value">' + data.items.length + '</span><span class="kpi-note">no pipeline demonstrativo</span></div>' +
        '<div class="kpi"><span class="kpi-label">Em estruturação ou além</span><span class="kpi-value">' + count(3) + '</span><span class="kpi-note">etapa 4 em diante</span></div>' +
        '<div class="kpi"><span class="kpi-label">Submetidas ou além</span><span class="kpi-value">' + count(5) + '</span><span class="kpi-note">etapa 6 em diante</span></div>' +
        '<div class="kpi"><span class="kpi-label">Aderência média</span><span class="kpi-value">' + (data.items.reduce((s, o) => s + o.fit, 0) / data.items.length).toFixed(1).replace(".", ",") + '</span><span class="kpi-note">escala 1 a 5, simulada</span></div>';
    };
    const move = (id, st) => { pos[id] = st; store.set("pipeline", pos); renderBoard(); };
    board.addEventListener("change", (e) => { if (e.target.dataset.move) move(e.target.dataset.move, e.target.value); });
    let dragId = null;
    board.addEventListener("dragstart", (e) => { const c = e.target.closest(".kanban-card"); if (!c) return; dragId = c.dataset.id; c.classList.add("is-dragging"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", dragId); } catch (_) {} });
    board.addEventListener("dragend", () => { dragId = null; $$(".kanban-col", board).forEach((c) => c.classList.remove("is-over")); });
    board.addEventListener("dragover", (e) => { const col = e.target.closest(".kanban-col"); if (!col || !dragId) return; e.preventDefault(); $$(".kanban-col", board).forEach((c) => c.classList.toggle("is-over", c === col)); });
    board.addEventListener("drop", (e) => { const col = e.target.closest(".kanban-col"); if (!col || !dragId) return; e.preventDefault(); move(dragId, col.dataset.stage); });
    $("#pipeline-reset").addEventListener("click", () => { data.items.forEach((o) => { pos[o.id] = o.stage; }); store.del("pipeline"); renderBoard(); });
    renderBoard();

    /* 10.4 FINEP */
    phaseExplorer($("#finep-explorer"), fw.finep.map((f) => ({ title: f.title, items: f.items, note: f.note, color: "var(--p3)" })), { label: "Processo de estruturação para instrumentos FINEP", prefix: "Bloco" });
  }

  if (window.PF.page === "funding") init();
})();
