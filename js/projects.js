/* ==========================================================================
   projects.js — Home (indicadores, pilares, áreas, cases em destaque),
   listagem de cases com filtros e página de case completo (case.html#id).
   ========================================================================== */
(function () {
  "use strict";
  const { esc, json, tags, P, loadError, $ } = window.PF;

  const caseHref = (id) => P("case.html") + "#" + id;

  function projectCard(p) {
    const outcome = (p.outcomes || [])[0] || "";
    return '<article class="project-card">' +
      '<div class="project-card__head"><span class="project-card__code">' + esc(p.code) + " · " + esc(p.period) + "</span>" +
      '<span class="tag tag--accent">' + esc(p.categories[0]) + "</span></div>" +
      '<div class="project-card__body"><h3><a href="' + caseHref(p.id) + '">' + esc(p.title) + "</a></h3>" +
      "<p>" + esc(p.summary) + "</p>" +
      "<dl>" +
      "<div><dt>Contexto</dt><dd>" + esc(p.org) + "</dd></div>" +
      "<div><dt>Atuação</dt><dd>" + esc(p.role) + "</dd></div>" +
      (outcome ? "<div><dt>Resultado</dt><dd>" + esc(outcome) + "</dd></div>" : "") +
      "</dl></div>" +
      '<div class="project-card__foot"><span class="muted mono" style="font-size:var(--fs-xs)">' + esc(p.categories.slice(1).join(" · ")) + '</span><a class="link-arrow" href="' + caseHref(p.id) + '" aria-label="Ver case completo: ' + esc(p.title) + '">Case</a></div>' +
      "</article>";
  }

  /* ---------- Home ---------- */
  async function home() {
    try {
      const [profile, projects] = await Promise.all([json("profile"), json("projects")]);
      const m = $("#metrics");
      if (m) m.innerHTML = profile.metrics.map((x) =>
        '<div class="metric"><span class="metric-value">' + esc(x.value) + '</span><span class="metric-label">' + esc(x.label) + '</span><span class="metric-source">Fonte: ' + esc(x.source) + "</span></div>").join("");
      const pil = $("#pillars");
      if (pil) pil.innerHTML = profile.pillars.map((x) =>
        '<article class="pillar" style="--pc:' + x.color + '"><span class="eyebrow">' + esc(x.code) + "</span><h3>" + esc(x.title) + "</h3><p>" + esc(x.text) + '</p><a class="link-arrow" href="' + P(x.href) + '">Explorar</a></article>').join("");
      const ar = $("#areas");
      if (ar) ar.innerHTML = profile.areas.map((x) =>
        '<a class="area" href="' + P(x.href) + '"><span class="area-code">' + esc(x.code) + "</span><h3>" + esc(x.title) + "</h3><p>" + esc(x.text) + "</p></a>").join("");
      const fe = $("#featured");
      if (fe) fe.innerHTML = projects.items.filter((p) => p.featured).slice(0, 6).map(projectCard).join("");
    } catch (e) { loadError($("#featured") || $("#metrics"), e); }
  }

  /* ---------- Listagem ---------- */
  async function list() {
    const grid = $("#projects-grid");
    try {
      const data = await json("projects");
      const items = data.items;
      PF.filters.mount($("#projects-filters"), {
        storeKey: "projects",
        items,
        groups: [{ key: "cat", label: "Categoria", values: data._meta.categories, get: (p) => p.categories }],
        search: (p) => [p.title, p.summary, p.org, p.role, p.categories.join(" "), (p.methodology || []).join(" ")].join(" "),
        render: (f) => { grid.innerHTML = f.length ? f.map(projectCard).join("") : '<div class="empty-state">Nenhum case para este filtro.</div>'; }
      });
    } catch (e) { loadError(grid, e); }
  }

  /* ---------- Case completo ---------- */
  async function detail() {
    const host = $("#case");
    try {
      const data = await json("projects");
      const render = () => {
        const id = decodeURIComponent(location.hash.replace("#", "")) || data.items[0].id;
        const p = data.items.find((x) => x.id === id) || data.items[0];
        const idx = data.items.indexOf(p);
        const next = data.items[(idx + 1) % data.items.length];
        document.title = p.title + " · Gustavo Vilela Santos";
        const pending = "Em documentação.";
        const list = (arr) => arr && arr.length ? "<ul>" + arr.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : '<p class="muted">' + pending + "</p>";
        const sec = (id, title, html) => '<section class="case-section" id="' + id + '" aria-labelledby="' + id + '-h"><h2 id="' + id + '-h">' + title + "</h2>" + html + "</section>";
        const sections = [
          ["overview", "Project Overview", "<p>" + esc(p.summary) + "</p>"],
          ["context", "Context", "<p>" + esc(p.context) + "</p>"],
          ["challenge", "Challenge", "<p>" + esc(p.challenge) + "</p>"],
          ["problem", "Problem Statement", '<p style="font-family:var(--font-display);font-size:var(--fs-lg);color:var(--ink);line-height:1.35">“' + esc(p.problem) + "”</p>"],
          ["objectives", "Strategic Objectives", list(p.objectives)],
          ["approach", "Approach", "<p>" + esc(p.approach) + "</p>"],
          ["methodology", "Methodology", tags(p.methodology)],
          ["stakeholders", "Stakeholders", tags(p.stakeholders)],
          ["role", "My Role", "<p>" + esc(p.role) + "</p>"],
          ["deliverables", "Deliverables", list(p.deliverables)],
          ["outcomes", "Outcomes", p.outcomes && p.outcomes.length ? '<ul class="result-list">' + p.outcomes.map((x) => "<li>" + esc(x) + "</li>").join("") + "</ul>" : '<p class="muted">' + pending + "</p>"],
          ["metrics", "Metrics", p.metrics && p.metrics.length ? '<div class="row" style="gap:var(--s6)">' + p.metrics.map((x) => '<div class="stack" style="gap:2px"><span class="metric-value">' + esc(x.value) + '</span><span class="muted" style="font-size:var(--fs-sm)">' + esc(x.label) + "</span></div>").join("") + "</div>" : '<p class="muted">Sem métrica quantitativa documentada no currículo. Este campo não é preenchido com estimativas.</p>'],
          ["lessons", "Lessons Learned", p.lessons ? "<p>" + esc(p.lessons) + "</p>" : '<p class="muted">' + pending + "</p>"],
          ["related", "Related Projects", '<div class="grid-2">' + (p.related || []).map((r) => data.items.find((x) => x.id === r)).filter(Boolean).map((r) => '<a class="card card--link" href="' + caseHref(r.id) + '"><span class="eyebrow">' + esc(r.code) + "</span><h3>" + esc(r.title) + "</h3></a>").join("") + "</div>"]
        ];
        host.innerHTML =
          '<section class="page-hero"><div class="container">' +
          '<nav class="breadcrumb" aria-label="Trilha"><a href="' + P("index.html") + '">Início</a><span aria-hidden="true">/</span><a href="' + P("projects.html") + '">Projetos</a><span aria-hidden="true">/</span><span>' + esc(p.code) + "</span></nav>" +
          tags(p.categories, "tag--accent") +
          "<h1>" + esc(p.title) + '</h1><p class="lead">' + esc(p.summary) + "</p>" +
          '<dl class="facts"><div class="fact"><dt>Organização</dt><dd>' + esc(p.org) + '</dd></div><div class="fact"><dt>Período</dt><dd>' + esc(p.period) + '</dd></div><div class="fact"><dt>Papel</dt><dd>' + esc(p.role) + '</dd></div><div class="fact"><dt>Fonte</dt><dd>' + esc((p.sources || []).join("; ")) + "</dd></div></dl>" +
          (p.link ? '<p><a class="link-arrow" href="' + esc(p.link) + '" target="_blank" rel="noopener">Ver projeto publicado</a></p>' : "") +
          "</div></section>" +
          '<div class="container section"><div class="case-layout">' +
          '<nav class="case-toc" aria-label="Seções do case">' + sections.map((s) => '<a href="#' + p.id + '" data-jump="' + s[0] + '">' + s[1] + "</a>").join("") + "</nav>" +
          '<div class="case-body"><p class="source-note">Fatos, números e resultados: currículo. Contexto, desafio, problema e abordagem: síntese estruturada a partir desses fatos.</p>' +
          sections.map((s) => sec(s[0], s[1], s[2])).join("") +
          '<div class="row" style="justify-content:space-between"><a class="btn btn--ghost" href="' + P("projects.html") + '">← Todos os cases</a><a class="btn" href="' + caseHref(next.id) + '">Próximo: ' + esc(next.code) + " →</a></div>" +
          "</div></div></div>";
        // Âncoras internas sem alterar o hash (o hash identifica o case)
        host.querySelectorAll("[data-jump]").forEach((a) => a.addEventListener("click", (e) => {
          e.preventDefault(); const t = document.getElementById(a.dataset.jump); if (t) { t.scrollIntoView(); t.setAttribute("tabindex", "-1"); t.focus({ preventScroll: true }); }
        }));
        window.scrollTo(0, 0);
      };
      render();
      window.addEventListener("hashchange", render);
    } catch (e) { loadError(host, e); }
  }

  const page = window.PF.page;
  if (page === "home") home();
  if (page === "projects") list();
  if (page === "case") detail();
  window.PF.projectCard = projectCard;
})();
