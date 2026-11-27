/* ==========================================================================
   pages.js — módulos das páginas About, Experience, Project Structuring,
   CPSI, Innovation Lab, Insights e Contact.
   ========================================================================== */
(function () {
  "use strict";
  const { esc, json, tags, P, loadError, $, $$, store, phaseExplorer, protoBadge } = window.PF;
  const page = window.PF.page;

  /* ---------- About ---------- */
  async function about() {
    try {
      const pr = await json("profile"); const a = pr.about;
      $("#narrative").innerHTML = a.narrative.map((n, i) =>
        '<li' + (i === a.narrative.length - 1 ? ' class="is-current"' : "") + '><div class="stack" style="gap:6px"><span class="tl-period">' + esc(n.phase) + '</span><h3 style="font-size:var(--fs-lg)">' + esc(n.title) + '</h3><p style="color:var(--ink-2)">' + esc(n.text) + "</p></div></li>").join("");
      $("#vision").textContent = a.vision;
      $("#interests").innerHTML = tags(a.interests, "tag--accent");
      $("#education").innerHTML = a.education.map((e) => '<li class="row" style="justify-content:space-between;align-items:baseline;padding:12px 0;border-bottom:1px solid var(--line);margin:0"><span><strong>' + esc(e.title) + "</strong>" + (e.org ? '<br><span class="muted" style="font-size:var(--fs-sm)">' + esc(e.org) + "</span>" : "") + '</span><span class="mono muted" style="font-size:var(--fs-xs)">' + esc(e.period) + "</span></li>").join("");
      $("#certs").innerHTML = a.certifications.map((c) => '<li class="row" style="justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line);margin:0"><span>' + esc(c.title) + (c.org ? ' <span class="muted">· ' + esc(c.org) + "</span>" : "") + '</span><span class="mono muted" style="font-size:var(--fs-xs)">' + esc(c.year) + "</span></li>").join("");
      $("#recognitions").innerHTML = a.recognitions.map((c) => '<li class="row" style="justify-content:space-between;padding:10px 0;border-bottom:1px solid var(--line);margin:0"><span><strong>' + esc(c.title) + '</strong> <span class="muted">· ' + esc(c.context) + '</span></span><span class="mono muted" style="font-size:var(--fs-xs)">' + esc(c.year) + "</span></li>").join("");
      $("#competencies").innerHTML = a.competencies.map((g) => '<details><summary>' + esc(g.group) + '</summary><div class="acc-body">' + tags(g.items) + "</div></details>").join("");
      $("#methodologies").innerHTML = tags(a.methodologies, "tag--accent");
      $("#technologies").innerHTML = tags(a.technologies);
      $("#languages").innerHTML = a.languages.map((l) => "<li><strong>" + esc(l.name) + "</strong> · " + esc(l.level) + "</li>").join("");
    } catch (e) { loadError($("#narrative"), e); }
  }

  /* ---------- Experience ---------- */
  async function experience() {
    const host = $("#timeline");
    try {
      const [ex, pj] = await Promise.all([json("experience"), json("projects")]);
      const open = new Set(store.get("exp:open", [ex.items[0].id]));
      const block = (t, html) => html ? '<div class="tl-block"><h4>' + t + "</h4>" + html + "</div>" : "";
      const ul = (a) => a && a.length ? "<ul>" + a.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : "";
      host.innerHTML = ex.items.map((it, i) => {
        const isOpen = open.has(it.id);
        const projects = (it.projects || []).map((id) => pj.items.find((p) => p.id === id)).filter(Boolean);
        return '<li' + (!it.end ? ' class="is-current"' : "") + '><article class="tl-item">' +
          '<button class="tl-head" type="button" aria-expanded="' + isOpen + '" aria-controls="exp-' + it.id + '" data-id="' + it.id + '">' +
          '<span class="tl-period">' + esc(it.period) + (it.end ? "" : " · atual") + '</span><span class="tl-role">' + esc(it.role) + '</span><span class="tl-org">' + esc(it.org) + " · " + esc(it.sector) + '</span><span class="tl-toggle" aria-hidden="true">' + (isOpen ? "Recolher −" : "Detalhes +") + "</span></button>" +
          '<div class="tl-body" id="exp-' + it.id + '"' + (isOpen ? "" : " hidden") + ">" +
          block("Contexto", "<p>" + esc(it.context) + "</p>") +
          '<div class="tl-grid">' + block("Responsabilidades", ul(it.responsibilities)) +
          block("Resultados", it.results.length ? '<ul class="result-list">' + it.results.map((r) => "<li>" + esc(r) + "</li>").join("") + "</ul>" : '<p class="muted">Sem resultado quantificado no currículo para este período.</p>') + "</div>" +
          (projects.length ? block("Projetos", '<div class="row">' + projects.map((p) => '<a class="tag tag--accent" href="' + P("case.html") + "#" + p.id + '">' + esc(p.code) + " · " + esc(p.title) + "</a>").join("") + "</div>") : "") +
          '<div class="tl-grid">' + block("Competências", tags(it.competencies)) + block("Metodologias", it.methodologies.length ? tags(it.methodologies) : "") + "</div>" +
          block("Tecnologias", it.technologies.length ? tags(it.technologies) : "") +
          "</div></article></li>";
      }).join("");
      host.addEventListener("click", (e) => {
        const b = e.target.closest(".tl-head"); if (!b) return;
        const body = document.getElementById(b.getAttribute("aria-controls"));
        const now = body.hidden; body.hidden = !now; b.setAttribute("aria-expanded", String(now));
        b.querySelector(".tl-toggle").textContent = now ? "Recolher −" : "Detalhes +";
        if (now) open.add(b.dataset.id); else open.delete(b.dataset.id);
        store.set("exp:open", [...open]);
      });
      $("#exp-expand").addEventListener("click", () => { $$(".tl-head", host).forEach((b) => { if (b.getAttribute("aria-expanded") === "false") b.click(); }); });
      $("#exp-collapse").addEventListener("click", () => { $$(".tl-head", host).forEach((b) => { if (b.getAttribute("aria-expanded") === "true") b.click(); }); });
    } catch (e) { loadError(host, e); }
  }

  /* ---------- Project Structuring ---------- */
  async function structuring() {
    try {
      const fw = await json("frameworks");
      phaseExplorer($("#structuring-explorer"), fw.structuring, { label: "Fases do framework de estruturação", prefix: "Fase" });
      // Visual circular (SVG) do ciclo
      const n = fw.structuring.length, R = 120, cx = 160, cy = 160;
      let g = '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="none" stroke="var(--line-strong)" stroke-dasharray="3 5"/>';
      fw.structuring.forEach((f, i) => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n; const x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        g += '<g class="cycle-node" data-i="' + i + '" style="cursor:pointer"><circle cx="' + x + '" cy="' + y + '" r="30" fill="var(--surface)" stroke="' + f.color + '" stroke-width="2"/><text x="' + x + '" y="' + (y - 2) + '" text-anchor="middle" style="fill:var(--ink);font-weight:600">' + f.code + '</text><text x="' + x + '" y="' + (y + 12) + '" text-anchor="middle" style="font-size:8px">' + esc(f.title.split(" ")[0]) + "</text></g>";
      });
      g += '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="axis-label" style="font-family:var(--font-display);font-size:15px;fill:var(--ink)">Ideia</text><text x="' + cx + '" y="' + (cy + 14) + '" text-anchor="middle">→ projeto executável</text>';
      $("#structuring-cycle").innerHTML = '<svg class="chart" viewBox="0 0 320 320" style="max-width:340px;margin-inline:auto" role="img" aria-label="Ciclo das 6 fases de estruturação">' + g + "</svg>";
      $("#structuring-cycle").addEventListener("click", (e) => { const nd = e.target.closest(".cycle-node"); if (nd) { const b = $$("#structuring-explorer .phase-btn")[+nd.dataset.i]; b.click(); b.scrollIntoView({ block: "nearest" }); } });
    } catch (e) { loadError($("#structuring-explorer"), e); }
  }

  /* ---------- CPSI ---------- */
  async function cpsi() {
    try {
      const [fw, demo] = await Promise.all([json("frameworks"), json("cpsi-demo")]);
      phaseExplorer($("#cpsi-explorer"), fw.cpsi.map((c) => Object.assign({ color: "var(--p3)" }, c)), { label: "Etapas do framework CPSI" });
      $("#legal").innerHTML = fw.legal.map((l) => '<article class="card"><h3>' + esc(l.t) + "</h3><p>" + esc(l.d) + '</p><a class="link-arrow" href="' + esc(l.url) + '" target="_blank" rel="noopener">Texto da lei</a></article>').join("");
      const stages = fw.cpsi;
      const C = demo.challenges;
      $("#cpsi-kpis").innerHTML =
        '<div class="kpi"><span class="kpi-label">Desafios no portfólio</span><span class="kpi-value">' + C.length + '</span><span class="kpi-note">' + esc(demo.org) + "</span></div>" +
        '<div class="kpi"><span class="kpi-label">Em experimentação</span><span class="kpi-value">' + C.filter((c) => c.stage === 6).length + '</span><span class="kpi-note">PoC em andamento</span></div>' +
        '<div class="kpi"><span class="kpi-label">Propostas recebidas</span><span class="kpi-value">' + C.reduce((s, c) => s + (c.proposals || 0), 0) + '</span><span class="kpi-note">desafios com seleção concluída</span></div>' +
        '<div class="kpi"><span class="kpi-label">Em avaliação de escala</span><span class="kpi-value">' + C.filter((c) => c.stage === 7).length + '</span><span class="kpi-note">decisão de continuidade</span></div>';
      // Funil por etapa
      const max = Math.max(1, ...stages.map((_, i) => C.filter((c) => c.stage === i + 1).length));
      $("#cpsi-funnel").innerHTML = stages.map((s, i) => {
        const n = C.filter((c) => c.stage === i + 1).length;
        return '<div class="row" style="gap:var(--s3);flex-wrap:nowrap"><span class="mono muted" style="width:28px;font-size:var(--fs-xs)">' + s.code + '</span><span style="width:170px;font-size:var(--fs-sm);flex:none">' + esc(s.title) + '</span><div class="progress" style="flex:1;height:12px"><span style="width:' + (n / max) * 100 + '%;background:var(--p3)"></span></div><span class="num mono" style="width:16px;text-align:right">' + n + "</span></div>";
      }).join("");
      $("#cpsi-table").innerHTML = '<table class="data"><caption class="sr-only">Desafios de inovação pública (dados fictícios)</caption><thead><tr><th>ID</th><th>Desafio</th><th>Área</th><th>Etapa</th><th>Progresso</th><th>Status</th><th class="num">Propostas</th><th>Indicador</th><th>Linha de base</th><th>Vigência</th></tr></thead><tbody>' +
        C.map((c) => '<tr><td class="mono">' + c.id + '</td><td><strong style="color:var(--ink)">' + esc(c.title) + "</strong></td><td>" + esc(c.area) + '</td><td class="mono" style="white-space:nowrap">E' + c.stage + " · " + esc(c.stageLabel) + '</td><td style="min-width:110px"><div class="progress"><span style="width:' + (c.stage / 7) * 100 + '%;background:var(--p3)"></span></div><small class="num">' + c.stage + '/7</small></td><td><span class="status status--' + c.status + '">' + esc(c.statusLabel) + '</span></td><td class="num">' + (c.proposals ?? "—") + "</td><td>" + esc(c.kpi) + "</td><td>" + esc(c.baseline) + "</td><td>" + esc(c.months) + "</td></tr>").join("") + "</tbody></table>";
    } catch (e) { loadError($("#cpsi-explorer"), e); }
  }

  /* ---------- Innovation Lab ---------- */
  async function lab() {
    const grid = $("#lab-grid");
    try {
      const d = await json("lab");
      const card = (x) => '<article class="card" id="' + x.id + '">' +
        '<div class="row" style="justify-content:space-between">' + (x.kind === "protótipo" ? protoBadge("Protótipo") : '<span class="status status--ok">Realizado</span>') + '<span class="mono muted" style="font-size:var(--fs-xs)">' + esc(x.categories.join(" · ")) + "</span></div>" +
        "<h3>" + esc(x.title) + "</h3>" +
        '<div class="accordion">' +
        [["Problema", x.problem], ["Hipótese", x.hypothesis], ["Solução", x.solution]].map(([k, v], i) => "<details" + (i === 0 ? " open" : "") + "><summary>" + k + '</summary><div class="acc-body"><p>' + esc(v) + "</p></div></details>").join("") +
        '<details><summary>Processo</summary><div class="acc-body"><ol>' + x.process.map((p) => "<li>" + esc(p) + "</li>").join("") + "</ol></div></details>" +
        '<details><summary>Resultados e aprendizados</summary><div class="acc-body"><p><strong>Resultados:</strong> ' + esc(x.results) + "</p><p><strong>Aprendizados:</strong> " + esc(x.learnings) + "</p></div></details>" +
        "</div>" +
        '<div class="stack" style="gap:6px"><span class="eyebrow">Tecnologias</span>' + tags(x.tech) + "</div>" +
        (x.prototype ? '<a class="link-arrow" href="' + (x.prototype.href.startsWith("http") ? esc(x.prototype.href) + '" target="_blank" rel="noopener' : P(x.prototype.href)) + '">' + esc(x.prototype.label) + "</a>" : "") +
        "</article>";
      PF.filters.mount($("#lab-filters"), {
        storeKey: "lab", items: d.items,
        groups: [{ key: "cat", label: "Categoria", values: d.categories, get: (x) => x.categories }, { key: "kind", label: "Tipo", values: ["realizado", "protótipo"], get: (x) => [x.kind] }],
        search: (x) => [x.title, x.problem, x.solution, x.tech.join(" ")].join(" "),
        render: (f) => { grid.innerHTML = f.length ? f.map(card).join("") : '<div class="empty-state">Nenhum experimento para este filtro.</div>'; }
      });
    } catch (e) { loadError(grid, e); }
  }

  /* ---------- Insights ---------- */
  async function insights() {
    const list = $("#insights-list");
    try {
      const d = await json("insights");
      const fmt = (x) => x.date ? new Date(x.date + "T12:00:00").toLocaleDateString("pt-BR", { day: "2-digit", month: "short", year: "numeric" }) : "Rascunho";
      const card = (x) => '<article class="card"><div class="row" style="justify-content:space-between"><span class="eyebrow">' + esc(x.category) + " · " + x.readMin + " min</span>" + (x.status === "rascunho" ? '<span class="status status--warn">Rascunho para revisão</span>' : '<span class="mono muted" style="font-size:var(--fs-xs)">' + fmt(x) + "</span>") + "</div>" +
        '<h3><a href="#' + x.id + '" style="color:var(--ink);text-decoration:none">' + esc(x.title) + "</a></h3><p>" + esc(x.excerpt) + "</p>" + tags(x.themes) + '<a class="link-arrow" href="#' + x.id + '">Ler</a></article>';
      const sorted = d.items.slice().sort((a, b) => (b.date || "9999").localeCompare(a.date || "9999"));
      PF.filters.mount($("#insights-filters"), {
        storeKey: "insights", items: sorted,
        groups: [{ key: "theme", label: "Tema", values: d.themes, get: (x) => x.themes }, { key: "cat", label: "Categoria", values: [...new Set(d.items.map((x) => x.category))], get: (x) => [x.category] }],
        search: (x) => [x.title, x.excerpt, x.body.map((b) => b.p).join(" ")].join(" "),
        render: (f) => { list.innerHTML = f.length ? f.map(card).join("") : '<div class="empty-state">Nenhum texto para este filtro.</div>'; }
      });
      const reader = $("#insight-reader"), index = $("#insights-index");
      const route = () => {
        const id = location.hash.slice(1); const x = d.items.find((i) => i.id === id);
        if (!x) { reader.hidden = true; index.hidden = false; return; }
        index.hidden = true; reader.hidden = false;
        reader.innerHTML = '<div class="container section"><article class="article stack">' +
          '<a class="link-arrow" href="#" data-back style="justify-self:start">← Todos os insights</a>' +
          '<span class="eyebrow">' + esc(x.category) + " · " + x.readMin + " min · " + fmt(x) + "</span>" +
          (x.status === "rascunho" ? '<div class="demo-banner"><strong>Rascunho</strong><span>Texto-base para revisão do autor antes da publicação.</span></div>' : "") +
          '<h1 style="font-size:var(--fs-2xl)">' + esc(x.title) + '</h1><p class="lead">' + esc(x.excerpt) + "</p>" + tags(x.themes) +
          x.body.map((b) => "<h2>" + esc(b.h) + "</h2><p>" + esc(b.p) + "</p>").join("") + "</article></div>";
        reader.querySelector("[data-back]").addEventListener("click", (e) => { e.preventDefault(); history.replaceState(null, "", location.pathname); route(); });
        window.scrollTo(0, 0);
      };
      window.addEventListener("hashchange", route); route();
    } catch (e) { loadError(list, e); }
  }

  /* ---------- Contact ---------- */
  async function contact() {
    const form = $("#contact-form");
    const m = location.hash.match(/^#assunto-(.+)$/);
    if (m) {
      try { const s = await json("services"); const sv = s.items.find((x) => x.id === m[1]); if (sv) { $("#c-type").value = "Consultoria"; $("#c-subject").value = sv.title; } } catch (e) { /* noop */ }
    }
    const email = "gustavovilela58@gmail.com";
    $("#copy-email").addEventListener("click", async (e) => {
      const btn = e.currentTarget;
      try { await navigator.clipboard.writeText(email); btn.textContent = "E-mail copiado"; }
      catch (err) { const r = document.createRange(); r.selectNodeContents($("#email-text")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); btn.textContent = "Selecionado: use Ctrl+C"; }
      setTimeout(() => { btn.textContent = "Copiar e-mail"; }, 2500);
    });
    const draft = store.get("contact:draft", null);
    if (draft && !m) Object.entries(draft).forEach(([k, v]) => { const el = document.getElementById(k); if (el && !el.value) el.value = v; });
    form.addEventListener("input", () => store.set("contact:draft", Object.fromEntries($$("input, select, textarea", form).map((el) => [el.id, el.value]))));
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const out = $("#c-result");
      if (!form.checkValidity()) { form.reportValidity(); return; }
      const v = (id) => $("#" + id).value.trim();
      const subject = "[" + v("c-type") + "] " + (v("c-subject") || "Contato pelo portfólio");
      const bodyTxt = v("c-message") + "\n\n— " + v("c-name") + (v("c-org") ? " (" + v("c-org") + ")" : "") + "\n" + v("c-email");
      const href = "mailto:" + email + "?subject=" + encodeURIComponent(subject) + "&body=" + encodeURIComponent(bodyTxt);
      out.hidden = false;
      out.innerHTML = '<p><strong>Mensagem pronta.</strong> Este site é estático e não envia e-mails sozinho. Abra no seu aplicativo de e-mail ou copie o texto abaixo e envie para <span class="mono">' + email + "</span>.</p>" +
        '<div class="row"><a class="btn btn--accent" href="' + href + '">Abrir no app de e-mail</a><button class="btn btn--ghost" type="button" id="copy-msg">Copiar mensagem</button></div>' +
        '<pre class="mono" style="white-space:pre-wrap;background:var(--surface-2);padding:var(--s4);border-radius:var(--radius-sm);font-size:var(--fs-xs);margin:0" id="msg-preview">Assunto: ' + esc(subject) + "\n\n" + esc(bodyTxt) + "</pre>";
      $("#copy-msg").addEventListener("click", async (ev) => {
        try { await navigator.clipboard.writeText("Assunto: " + subject + "\n\n" + bodyTxt); ev.currentTarget.textContent = "Copiada"; }
        catch (err) { const r = document.createRange(); r.selectNodeContents($("#msg-preview")); const s = getSelection(); s.removeAllRanges(); s.addRange(r); }
      });
    });
  }

  ({ about, experience, "project-structuring": structuring, cpsi, "innovation-lab": lab, insights, contact }[page] || (() => {}))();
})();
