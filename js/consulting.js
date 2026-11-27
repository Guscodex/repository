/* ==========================================================================
   consulting.js — Innovation Consulting (diagnóstico interativo, roadmap,
   inovação aberta, digital & IA, negócios) e página de Serviços.
   ========================================================================== */
(function () {
  "use strict";
  const { esc, json, tags, P, loadError, $, store, phaseExplorer } = window.PF;

  /* ---------- Radar SVG ---------- */
  function radarSVG(dims, values, max) {
    const W = 460, H = 420, cx = W / 2, cy = H / 2 + 4, R = 140, n = dims.length;
    const pt = (i, v) => {
      const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
      return [cx + Math.cos(a) * R * (v / max), cy + Math.sin(a) * R * (v / max)];
    };
    let g = "";
    for (let l = 1; l <= max; l++) {
      g += '<polygon class="grid-line" fill="none" points="' + dims.map((_, i) => pt(i, l).join(",")).join(" ") + '"/>';
    }
    dims.forEach((d, i) => {
      const [x, y] = pt(i, max);
      g += '<line class="grid-line" x1="' + cx + '" y1="' + cy + '" x2="' + x + '" y2="' + y + '"/>';
      const [lx, ly] = pt(i, max + 0.62);
      const anchor = Math.abs(lx - cx) < 8 ? "middle" : lx > cx ? "start" : "end";
      const words = d.label.split(" ");
      const lines = d.label.length > 16 && words.length > 1 ? [words.slice(0, Math.ceil(words.length / 2)).join(" "), words.slice(Math.ceil(words.length / 2)).join(" ")] : [d.label];
      g += '<text class="axis-label" text-anchor="' + anchor + '" x="' + lx.toFixed(1) + '" y="' + (ly - (lines.length - 1) * 7 + 4).toFixed(1) + '">' + lines.map((t, k) => '<tspan x="' + lx.toFixed(1) + '" dy="' + (k ? 14 : 0) + '">' + esc(t) + "</tspan>").join("") + "</text>";
    });
    const poly = dims.map((d, i) => pt(i, values[d.id] || 0).join(",")).join(" ");
    g += '<polygon points="' + poly + '" fill="var(--accent)" fill-opacity="0.16" stroke="var(--accent)" stroke-width="2"/>';
    dims.forEach((d, i) => { const [x, y] = pt(i, values[d.id] || 0); g += '<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="4" fill="var(--accent)"/>'; });
    for (let l = 1; l <= max; l++) { const [x, y] = pt(0, l); g += '<text x="' + (x + 5) + '" y="' + (y + 4) + '">' + l + "</text>"; }
    return '<svg class="chart" viewBox="-40 -10 ' + (W + 80) + " " + (H + 20) + '" role="img" aria-label="Radar de maturidade em inovação">' + g + "</svg>";
  }

  async function consulting() {
    try {
      const fw = await json("frameworks");
      /* Diagnóstico */
      const D = fw.diagnostic;
      const vals = Object.assign({}, D.sample, store.get("diag", {}));
      const sliders = $("#diag-sliders"), radar = $("#diag-radar"), recs = $("#diag-recs");
      sliders.innerHTML = D.dimensions.map((d) =>
        '<div class="slider-row"><label for="dim-' + d.id + '"><span>' + esc(d.label) + '</span><span class="muted" style="font-size:var(--fs-xs)" id="lvl-' + d.id + '"></span></label>' +
        '<input type="range" id="dim-' + d.id + '" min="1" max="5" step="1" value="' + vals[d.id] + '" aria-describedby="q-' + d.id + '">' +
        '<output for="dim-' + d.id + '" id="out-' + d.id + '">' + vals[d.id] + '</output><span class="sr-only" id="q-' + d.id + '">' + esc(d.question) + "</span></div>"
      ).join("");
      const update = () => {
        D.dimensions.forEach((d) => {
          vals[d.id] = +$("#dim-" + d.id).value;
          $("#out-" + d.id).textContent = vals[d.id];
          $("#lvl-" + d.id).textContent = D.levels[vals[d.id] - 1];
        });
        radar.innerHTML = radarSVG(D.dimensions, vals, 5);
        const avg = D.dimensions.reduce((s, d) => s + vals[d.id], 0) / D.dimensions.length;
        const gaps = D.dimensions.slice().sort((a, b) => vals[a.id] - vals[b.id]).slice(0, 3);
        const strong = D.dimensions.slice().sort((a, b) => vals[b.id] - vals[a.id]).slice(0, 2);
        recs.innerHTML =
          '<div class="kpis" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="kpi"><span class="kpi-label">Maturidade média</span><span class="kpi-value">' + avg.toFixed(1).replace(".", ",") + ' <small class="muted" style="font-size:var(--fs-sm)">/ 5</small></span><span class="kpi-note">' + D.levels[Math.round(avg) - 1] + '</span></div>' +
          '<div class="kpi"><span class="kpi-label">Pontos fortes</span><span class="kpi-note" style="font-size:var(--fs-sm)">' + strong.map((s) => esc(s.label)).join("<br>") + "</span></div></div>" +
          '<div class="stack" style="gap:var(--s2)"><span class="eyebrow">Gaps prioritários e recomendações</span><ol class="stack" style="gap:var(--s3);padding-left:1.2em">' +
          gaps.map((g) => "<li><strong>" + esc(g.label) + "</strong> <span class=\"status status--" + (vals[g.id] <= 2 ? "risk" : "warn") + '">nível ' + vals[g.id] + '</span><br><span style="color:var(--ink-2);font-size:var(--fs-sm)">' + esc(D.recommendations[g.id]) + "</span></li>").join("") +
          "</ol></div>";
        store.set("diag", vals);
      };
      sliders.addEventListener("input", update);
      $("#diag-reset").addEventListener("click", () => { D.dimensions.forEach((d) => { $("#dim-" + d.id).value = D.sample[d.id]; }); update(); });
      update();
      $("#diag-deliverables").innerHTML = tags(D.deliverables, "tag--accent");

      /* Estratégia & roadmap */
      phaseExplorer($("#strategy-explorer"), fw.strategy.map((s, i) => ({ title: s.title, items: s.items, outputs: s.outputs, color: "var(--p1)" })), { label: "Etapas do planejamento de inovação" });

      /* Inovação aberta */
      $("#oi-flow").innerHTML = fw.openInnovation.flow.map((f) => "<li><strong>" + esc(f.t) + "</strong><span>" + esc(f.d) + "</span></li>").join("");
      $("#oi-services").innerHTML = tags(fw.openInnovation.services);

      /* Digital & IA */
      $("#ai-principles").innerHTML = fw.digitalAI.principles.map((p, i) => '<article class="card"><span class="eyebrow">Princípio ' + (i + 1) + "</span><h3>" + esc(p.t) + "</h3><p>" + esc(p.d) + "</p></article>").join("");
      $("#ai-offer").innerHTML = tags(fw.digitalAI.offer);

      /* Negócios */
      $("#biz-offer").innerHTML = tags(fw.business.offer);
      $("#biz-deliverables").innerHTML = tags(fw.business.deliverables, "tag--accent");
    } catch (e) { loadError($("#diag-radar"), e); }
  }

  /* ---------- Serviços ---------- */
  async function services() {
    const host = $("#services-list");
    try {
      const s = await json("services");
      $("#services-disclaimer").textContent = s.disclaimer;
      $("#services-index").innerHTML = s.items.map((x) => '<a class="card card--link" href="#' + x.id + '" style="border-top:3px solid ' + x.pillar + '"><span class="eyebrow">' + esc(x.n) + "</span><h3>" + esc(x.title) + "</h3><p>" + esc(x.short) + "</p></a>").join("");
      host.innerHTML = s.items.map((x) =>
        '<article class="section--tight" id="' + x.id + '" style="border-top:1px solid var(--line)">' +
        '<div class="split"><div class="stack sticky-col"><span class="eyebrow" style="color:' + x.pillar + '">Serviço ' + esc(x.n.slice(1)) + "</span><h2 style=\"font-size:var(--fs-xl)\">" + esc(x.title) + '</h2><p class="lead">' + esc(x.short) + '</p><div class="row"><a class="btn btn--accent" href="' + P("contact.html") + "#assunto-" + x.id + '">Falar sobre este serviço</a><a class="link-arrow" href="' + P(x.link) + '">Ver método</a></div></div>' +
        '<div class="stack-lg">' +
        '<div class="grid-2"><div class="stack" style="gap:var(--s2)"><span class="eyebrow">Problema que resolve</span><p>' + esc(x.problem) + '</p></div><div class="stack" style="gap:var(--s2)"><span class="eyebrow">Objetivo</span><p>' + esc(x.objective) + "</p></div></div>" +
        '<div class="stack" style="gap:var(--s2)"><span class="eyebrow">Público-alvo</span>' + tags(x.audience) + "</div>" +
        '<div class="stack" style="gap:var(--s2)"><span class="eyebrow">Abordagem</span><p style="color:var(--ink-2)">' + esc(x.approach) + "</p></div>" +
        '<div class="stack" style="gap:var(--s2)"><span class="eyebrow">Etapas</span><ol class="flow">' + x.steps.map((st) => "<li><strong style=\"font-size:var(--fs-sm)\">" + esc(st) + "</strong></li>").join("") + "</ol></div>" +
        '<div class="grid-2"><div class="stack" style="gap:var(--s2)"><span class="eyebrow">Entregáveis</span>' + tags(x.deliverables, "tag--accent") + '</div><div class="stack" style="gap:var(--s2)"><span class="eyebrow">Benefícios</span><ul style="color:var(--ink-2);font-size:var(--fs-sm)">' + x.benefits.map((b) => "<li>" + esc(b) + "</li>").join("") + "</ul></div></div>" +
        "</div></div></article>"
      ).join("");
    } catch (e) { loadError(host, e); }
  }

  if (window.PF.page === "consulting") consulting();
  if (window.PF.page === "services") services();
})();
