/* ==========================================================================
   filters.js — filtro genérico por chips (multi-grupo) + busca textual.
   Uso:
     PF.filters.mount(el, {
       groups: [{ key: "cat", label: "Categoria", values: [...], get: (item) => [...] }],
       search: (item) => "texto pesquisável",
       items, render: (filtered) => {}, storeKey: "projects"
     })
   ========================================================================== */
(function () {
  "use strict";
  const { esc, store } = window.PF;
  const norm = (s) => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

  function mount(el, cfg) {
    const state = Object.assign({ q: "" }, cfg.storeKey ? store.get("filters:" + cfg.storeKey, {}) : {});
    cfg.groups.forEach((g) => { if (!state[g.key] || !g.values.includes(state[g.key])) state[g.key] = "all"; });

    const count = (g, v) => cfg.items.filter((it) => g.get(it).includes(v)).length;
    el.innerHTML =
      '<div class="filters" role="search">' +
      (cfg.search ? '<div class="search"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7" fill="none" stroke="currentColor" stroke-width="2"/><path d="M20 20l-4-4" stroke="currentColor" stroke-width="2"/></svg><label class="sr-only" for="' + cfg.storeKey + '-q">Buscar</label><input type="search" id="' + cfg.storeKey + '-q" placeholder="Buscar" value="' + esc(state.q) + '"></div>' : "") +
      cfg.groups.map((g) =>
        '<div class="filter-row" role="group" aria-label="' + esc(g.label) + '">' +
        '<button type="button" class="chip" data-g="' + g.key + '" data-v="all" aria-pressed="' + (state[g.key] === "all") + '">Todos<span class="count">' + cfg.items.length + "</span></button>" +
        g.values.filter((v) => count(g, v) > 0).map((v) =>
          '<button type="button" class="chip" data-g="' + g.key + '" data-v="' + esc(v) + '" aria-pressed="' + (state[g.key] === v) + '">' + esc(v) + '<span class="count">' + count(g, v) + "</span></button>"
        ).join("") + "</div>"
      ).join("") +
      '<p class="results-count" aria-live="polite"></p></div>';

    const out = el.querySelector(".results-count");
    function apply() {
      const q = norm(state.q);
      const filtered = cfg.items.filter((it) =>
        cfg.groups.every((g) => state[g.key] === "all" || g.get(it).includes(state[g.key])) &&
        (!q || norm(cfg.search(it)).includes(q))
      );
      out.textContent = filtered.length + (filtered.length === 1 ? " resultado" : " resultados");
      cfg.render(filtered);
      if (cfg.storeKey) store.set("filters:" + cfg.storeKey, state);
    }
    el.addEventListener("click", (e) => {
      const b = e.target.closest(".chip"); if (!b) return;
      state[b.dataset.g] = b.dataset.v;
      el.querySelectorAll('.chip[data-g="' + b.dataset.g + '"]').forEach((c) => c.setAttribute("aria-pressed", String(c === b)));
      apply();
    });
    const input = el.querySelector('input[type="search"]');
    if (input) input.addEventListener("input", () => { state.q = input.value; apply(); });
    apply();
  }

  window.PF.filters = { mount, norm };
})();
