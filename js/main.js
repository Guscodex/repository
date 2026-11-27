/* ==========================================================================
   main.js — shell compartilhado (header, footer, tema, acessibilidade)
   e utilitários usados pelos módulos de página.
   Sem dependências. Cada página define <body data-root="" | "../" data-page="...">.
   Para migração futura (React/Next.js), os dados vivem em /data/*.json e cada
   módulo de página é uma função de renderização isolada.
   ========================================================================== */
(function () {
  "use strict";

  const body = document.body;
  const root = body.dataset.root || "";
  const page = body.dataset.page || "home";

  /* ---------- Utilitários ---------- */
  const esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const cache = {};
  async function json(name) {
    if (!cache[name]) {
      cache[name] = fetch(root + "data/" + name + ".json", { cache: "no-cache" }).then((r) => {
        if (!r.ok) throw new Error("Falha ao carregar " + name + ".json (" + r.status + ")");
        return r.json();
      });
    }
    return cache[name];
  }
  const store = {
    get(key, fallback) { try { const v = localStorage.getItem("gvs:" + key); return v === null ? fallback : JSON.parse(v); } catch (e) { return fallback; } },
    set(key, value) { try { localStorage.setItem("gvs:" + key, JSON.stringify(value)); } catch (e) { /* armazenamento indisponível */ } },
    del(key) { try { localStorage.removeItem("gvs:" + key); } catch (e) { /* noop */ } }
  };
  const $ = (sel, ctx) => (ctx || document).querySelector(sel);
  const $$ = (sel, ctx) => Array.from((ctx || document).querySelectorAll(sel));
  const statusTone = { ok: "ok", warn: "warn", risk: "risk", info: "info", idle: "idle" };
  const tags = (list, cls) => '<ul class="tag-list">' + (list || []).map((t) => '<li><span class="tag ' + (cls || "") + '">' + esc(t) + "</span></li>").join("") + "</ul>";
  const protoBadge = (label) => '<span class="badge-proto">' + esc(label || "Protótipo") + "</span>";
  const loadError = (el, err) => {
    if (!el) return;
    el.innerHTML = '<div class="empty-state">Não foi possível carregar os dados. Se você abriu o arquivo direto do disco, rode um servidor local (veja o README).<br><small class="mono">' + esc(err && err.message) + "</small></div>";
  };

  /* Tabs acessíveis (WAI-ARIA): [data-tabs] > [role=tablist] > [role=tab][aria-controls] */
  function initTabs(container) {
    $$("[data-tabs]", container).forEach((wrap) => {
      if (wrap.dataset.ready) return; wrap.dataset.ready = "1";
      const tabsEls = $$('[role="tab"]', wrap);
      const select = (tab, focus) => {
        tabsEls.forEach((t) => {
          const on = t === tab;
          t.setAttribute("aria-selected", on); t.tabIndex = on ? 0 : -1;
          const panel = document.getElementById(t.getAttribute("aria-controls"));
          if (panel) panel.hidden = !on;
        });
        if (focus) tab.focus();
        if (wrap.dataset.tabs) store.set("tab:" + wrap.dataset.tabs, tab.id);
      };
      tabsEls.forEach((t, i) => {
        t.addEventListener("click", () => select(t));
        t.addEventListener("keydown", (e) => {
          const k = e.key; let n = null;
          if (k === "ArrowRight") n = tabsEls[(i + 1) % tabsEls.length];
          if (k === "ArrowLeft") n = tabsEls[(i - 1 + tabsEls.length) % tabsEls.length];
          if (k === "Home") n = tabsEls[0];
          if (k === "End") n = tabsEls[tabsEls.length - 1];
          if (n) { e.preventDefault(); select(n, true); }
        });
      });
      const saved = wrap.dataset.tabs && store.get("tab:" + wrap.dataset.tabs);
      const start = (saved && document.getElementById(saved)) || tabsEls.find((t) => t.getAttribute("aria-selected") === "true") || tabsEls[0];
      if (start) select(start);
    });
  }

  /* Explorador de fases (frameworks) — usado em Consulting, Structuring, Funding e CPSI */
  function phaseExplorer(el, phases, opts) {
    opts = opts || {};
    const id = el.id || "fx" + Math.random().toString(36).slice(2, 7);
    el.innerHTML =
      '<div class="phases" role="tablist" aria-label="' + esc(opts.label || "Etapas") + '" style="--n:' + phases.length + '">' +
      phases.map((p, i) =>
        '<button class="phase-btn" role="tab" id="' + id + "-t" + i + '" aria-controls="' + id + '-panel" aria-selected="' + (i === 0) + '" tabindex="' + (i === 0 ? 0 : -1) + '"' + (p.color ? ' style="--pc:' + p.color + '"' : "") + ">" +
        '<span class="phase-n">' + esc(p.code || String(i + 1).padStart(2, "0")) + "</span><span class=\"phase-t\">" + esc(p.title) + "</span></button>"
      ).join("") +
      '</div><div class="phase-panel" id="' + id + '-panel" role="tabpanel" tabindex="0"></div>';
    const panel = $("#" + id + "-panel", el);
    const btns = $$(".phase-btn", el);
    const show = (i, focus) => {
      const p = phases[i];
      btns.forEach((b, j) => { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; });
      panel.setAttribute("aria-labelledby", id + "-t" + i);
      panel.innerHTML =
        '<div class="stack"><span class="eyebrow">' + esc(opts.prefix || "Etapa") + " " + (i + 1) + " de " + phases.length + "</span><h3>" + esc(p.title) + "</h3>" +
        (p.subtitle ? '<p class="muted">' + esc(p.subtitle) + "</p>" : "") +
        (p.summary ? "<p>" + esc(p.summary) + "</p>" : "") +
        (p.outputs && p.outputs.length ? '<div class="stack" style="gap:8px"><span class="eyebrow">Entregáveis</span>' + tags(p.outputs, "tag--accent") + "</div>" : "") +
        (p.note ? '<p class="source-note">' + esc(p.note) + "</p>" : "") +
        "</div>" +
        '<ul class="checklist">' + (p.items || []).map((it) => "<li>" + esc(it) + "</li>").join("") + "</ul>";
      if (focus) btns[i].focus();
    };
    btns.forEach((b, i) => {
      b.addEventListener("click", () => show(i));
      b.addEventListener("keydown", (e) => {
        let n = null;
        if (e.key === "ArrowRight") n = (i + 1) % btns.length;
        if (e.key === "ArrowLeft") n = (i - 1 + btns.length) % btns.length;
        if (n !== null) { e.preventDefault(); show(n, true); }
      });
    });
    show(0);
  }

  /* ---------- Navegação ---------- */
  const P = (f) => (f === "index.html" ? root + "index.html" : root + "pages/" + f);
  const NAV = [
    { label: "Início", href: "index.html", page: "home" },
    { label: "Perfil", children: [
      { label: "Sobre", desc: "Trajetória, formação e visão", href: "about.html", page: "about" },
      { label: "Experiência", desc: "Timeline de cargos e entregas", href: "experience.html", page: "experience" }
    ]},
    { label: "Projetos", href: "projects.html", page: "projects" },
    { label: "Consultoria", children: [
      { label: "Innovation Consulting", desc: "Diagnóstico, estratégia, inovação aberta, IA", href: "consulting.html", page: "consulting" },
      { label: "Project Structuring", desc: "Framework em 6 fases", href: "project-structuring.html", page: "project-structuring" },
      { label: "Serviços", desc: "7 ofertas estruturadas", href: "services.html", page: "services" }
    ]},
    { label: "Funding & Público", children: [
      { label: "Funding Hub", desc: "Instrumentos, aderência e pipeline", href: "funding.html", page: "funding" },
      { label: "CPSI & Public Innovation", desc: "LC 182/2021 e Lei 14.133/2021", href: "cpsi.html", page: "cpsi" }
    ]},
    { label: "Lab", children: [
      { label: "Innovation Lab", desc: "Experimentos e protótipos", href: "innovation-lab.html", page: "innovation-lab" },
      { label: "Project Management", desc: "Dashboard demonstrativo de portfólio", href: "project-management.html", page: "project-management" }
    ]},
    { label: "Insights", href: "insights.html", page: "insights" },
    { label: "Contato", href: "contact.html", page: "contact" }
  ];

  const ICON = {
    chevron: '<svg viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    menu: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>',
    close: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18" stroke="currentColor" stroke-width="1.8" fill="none"/></svg>',
    sun: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" stroke="currentColor" stroke-width="1.6"/></svg>',
    moon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8 8 0 019.5 4a8 8 0 1010.5 10.5z" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    a11y: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.5" r="2" fill="currentColor"/><path d="M4 8.5l8 1.5 8-1.5M12 10v5l-3 6M12 15l3 6" stroke="currentColor" stroke-width="1.8" fill="none" stroke-linecap="round"/></svg>'
  };
  const MARK = '<svg class="brand-mark" viewBox="0 0 32 32" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="var(--p1)" stroke-width="2"/><circle cx="20" cy="12" r="8.5" fill="none" stroke="var(--p4)" stroke-width="2"/><circle cx="12" cy="20" r="8.5" fill="none" stroke="var(--p2)" stroke-width="2"/><circle cx="20" cy="20" r="8.5" fill="none" stroke="var(--p3)" stroke-width="2"/><circle cx="16" cy="16" r="2.2" fill="var(--ink)"/></svg>';

  function renderHeader() {
    const host = document.getElementById("site-header");
    if (!host) return;
    const items = NAV.map((item, i) => {
      if (!item.children) {
        const cur = item.page === page ? ' aria-current="page"' : "";
        return '<li><a class="nav-link" href="' + P(item.href) + '"' + cur + ">" + esc(item.label) + "</a></li>";
      }
      const active = item.children.some((c) => c.page === page);
      return '<li class="nav-group"><button class="nav-trigger" aria-expanded="false" aria-controls="nav-m' + i + '"' + (active ? ' data-active="true"' : "") + ">" + esc(item.label) + ICON.chevron + "</button>" +
        '<ul class="nav-menu" id="nav-m' + i + '" hidden>' +
        item.children.map((c) => '<li><a href="' + P(c.href) + '"' + (c.page === page ? ' aria-current="page"' : "") + ">" + esc(c.label) + "<span>" + esc(c.desc) + "</span></a></li>").join("") +
        "</ul></li>";
    }).join("");
    host.className = "site-header";
    host.innerHTML =
      '<div class="container">' +
      '<a class="brand" href="' + P("index.html") + '" aria-label="Gustavo Vilela Santos, página inicial">' + MARK + "<span>Gustavo Vilela<small>Inovação · Projetos · Funding</small></span></a>" +
      '<nav class="nav" id="site-nav" aria-label="Navegação principal"><ul class="nav-list">' + items + "</ul></nav>" +
      '<div class="header-tools">' +
      '<button class="icon-btn" id="theme-toggle" type="button" aria-label="Alternar tema claro/escuro">' + ICON.moon + "</button>" +
      '<button class="icon-btn menu-toggle" id="menu-toggle" type="button" aria-expanded="false" aria-controls="site-nav" aria-label="Abrir menu">' + ICON.menu + "</button>" +
      "</div></div>";

    // Dropdowns
    $$(".nav-trigger", host).forEach((btn) => {
      const menu = document.getElementById(btn.getAttribute("aria-controls"));
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const open = btn.getAttribute("aria-expanded") === "true";
        $$(".nav-trigger", host).forEach((b) => { b.setAttribute("aria-expanded", "false"); document.getElementById(b.getAttribute("aria-controls")).hidden = true; });
        btn.setAttribute("aria-expanded", String(!open)); menu.hidden = open;
      });
    });
    document.addEventListener("click", (e) => {
      if (!e.target.closest(".nav-group")) $$(".nav-trigger", host).forEach((b) => { b.setAttribute("aria-expanded", "false"); document.getElementById(b.getAttribute("aria-controls")).hidden = true; });
    });
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      const openBtn = $$(".nav-trigger", host).find((b) => b.getAttribute("aria-expanded") === "true");
      if (openBtn) { openBtn.click(); openBtn.focus(); }
      if ($("#site-nav").classList.contains("is-open")) toggleMenu(false);
    });

    // Menu mobile
    const mt = $("#menu-toggle");
    function toggleMenu(force) {
      const nav = $("#site-nav");
      const open = typeof force === "boolean" ? force : !nav.classList.contains("is-open");
      nav.classList.toggle("is-open", open); body.classList.toggle("nav-open", open);
      mt.setAttribute("aria-expanded", String(open)); mt.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
      mt.innerHTML = open ? ICON.close : ICON.menu;
    }
    mt.addEventListener("click", () => toggleMenu());

    // Tema
    const tt = $("#theme-toggle");
    const applyTheme = (t) => {
      if (t) document.documentElement.setAttribute("data-theme", t); else document.documentElement.removeAttribute("data-theme");
      const dark = t ? t === "dark" : window.matchMedia("(prefers-color-scheme: dark)").matches;
      tt.innerHTML = dark ? ICON.sun : ICON.moon;
      tt.setAttribute("aria-label", dark ? "Usar tema claro" : "Usar tema escuro");
    };
    applyTheme(store.get("theme", null));
    tt.addEventListener("click", () => {
      const cur = document.documentElement.getAttribute("data-theme") || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light");
      const next = cur === "dark" ? "light" : "dark";
      store.set("theme", next); applyTheme(next);
    });
  }

  function renderFooter() {
    const host = document.getElementById("site-footer");
    if (!host) return;
    host.className = "site-footer";
    host.innerHTML =
      '<div class="container"><div class="footer-grid">' +
      '<div class="stack"><a class="brand" href="' + P("index.html") + '">' + MARK + "<span>Gustavo Vilela Santos</span></a>" +
      '<p class="muted" style="max-width:40ch;font-size:var(--fs-sm)">Conecto estratégia, tecnologia e inovação para estruturar projetos, desenvolver oportunidades e transformar desafios em soluções.</p></div>' +
      '<div><h2>Trajetória</h2><ul><li><a href="' + P("about.html") + '">Sobre</a></li><li><a href="' + P("experience.html") + '">Experiência</a></li><li><a href="' + P("projects.html") + '">Projetos</a></li><li><a href="' + P("insights.html") + '">Insights</a></li></ul></div>' +
      '<div><h2>Soluções</h2><ul><li><a href="' + P("consulting.html") + '">Innovation Consulting</a></li><li><a href="' + P("project-structuring.html") + '">Project Structuring</a></li><li><a href="' + P("funding.html") + '">Funding Hub</a></li><li><a href="' + P("cpsi.html") + '">CPSI & Public Innovation</a></li><li><a href="' + P("innovation-lab.html") + '">Innovation Lab</a></li><li><a href="' + P("services.html") + '">Serviços</a></li></ul></div>' +
      '<div><h2>Contato</h2><ul><li><a href="https://www.linkedin.com/in/gustavovsantos/" target="_blank" rel="noopener">LinkedIn</a></li><li><a href="https://github.com/Guscodex" target="_blank" rel="noopener">GitHub</a></li><li><a href="' + root + 'assets/documents/CV_Gustavo_Vilela.pdf" target="_blank" rel="noopener">Currículo (PDF)</a></li><li><a href="' + P("contact.html") + '">Fale comigo</a></li></ul></div>' +
      "</div>" +
      '<div class="footer-note"><span>© ' + new Date().getFullYear() + " Gustavo Vilela Santos. Conteúdo profissional baseado no currículo; protótipos e simulações estão identificados.</span><span class=\"mono\">São Paulo, SP · Brasil</span></div></div>";
  }

  /* ---------- Acessibilidade: tamanho de fonte, contraste, VLibras ---------- */
  function renderA11y() {
    const fab = document.createElement("button");
    fab.className = "a11y-fab"; fab.type = "button";
    fab.setAttribute("aria-label", "Opções de acessibilidade"); fab.setAttribute("aria-expanded", "false"); fab.setAttribute("aria-controls", "a11y-panel");
    fab.innerHTML = ICON.a11y;
    const panel = document.createElement("div");
    panel.className = "a11y-panel"; panel.id = "a11y-panel"; panel.hidden = true;
    panel.setAttribute("role", "dialog"); panel.setAttribute("aria-label", "Acessibilidade");
    panel.innerHTML = '<h2>Acessibilidade</h2>' +
      '<div class="row"><button class="btn btn--ghost btn--sm" data-a="font-up" type="button">A+ Fonte</button><button class="btn btn--ghost btn--sm" data-a="font-down" type="button">A− Fonte</button></div>' +
      '<label class="check"><input type="checkbox" id="a11y-contrast"> Alto contraste</label>' +
      '<button class="btn btn--ghost btn--sm" data-a="reset" type="button">Restaurar padrão</button>';
    document.body.append(fab, panel);
    const html = document.documentElement;
    const sizes = [null, "lg", "xl"];
    let fi = Math.max(0, sizes.indexOf(store.get("font", null)));
    const apply = () => {
      if (sizes[fi]) html.setAttribute("data-font", sizes[fi]); else html.removeAttribute("data-font");
      const hc = store.get("contrast", false);
      if (hc) html.setAttribute("data-contrast", "high"); else html.removeAttribute("data-contrast");
      $("#a11y-contrast").checked = hc;
    };
    apply();
    fab.addEventListener("click", () => { panel.hidden = !panel.hidden; fab.setAttribute("aria-expanded", String(!panel.hidden)); });
    panel.addEventListener("click", (e) => {
      const a = e.target.closest("[data-a]"); if (!a) return;
      if (a.dataset.a === "font-up") fi = Math.min(2, fi + 1);
      if (a.dataset.a === "font-down") fi = Math.max(0, fi - 1);
      if (a.dataset.a === "reset") { fi = 0; store.set("contrast", false); }
      store.set("font", sizes[fi]); apply();
    });
    $("#a11y-contrast").addEventListener("change", (e) => { store.set("contrast", e.target.checked); apply(); });
  }

  // VLibras (governo federal) — carregado apenas em GitHub Pages/servidor próprio.
  function loadVLibras() {
    if (location.protocol === "file:" || document.querySelector('script[src*="vlibras"]')) return;
    const wrap = document.createElement("div");
    wrap.setAttribute("vw", ""); wrap.className = "enabled";
    wrap.innerHTML = '<div vw-access-button class="active"></div><div vw-plugin-wrapper><div class="vw-plugin-top-wrapper"></div></div>';
    document.body.appendChild(wrap);
    const s = document.createElement("script");
    s.src = "https://vlibras.gov.br/app/vlibras-plugin.js"; s.async = true;
    s.onload = () => { try { new window.VLibras.Widget("https://vlibras.gov.br/app"); } catch (e) { /* indisponível */ } };
    s.onerror = () => wrap.remove();
    document.body.appendChild(s);
  }

  /* ---------- Boot ---------- */
  window.PF = { root, page, esc, json, store, $, $$, tags, protoBadge, loadError, initTabs, phaseExplorer, statusTone, P };
  renderHeader();
  renderFooter();
  renderA11y();
  initTabs(document);
  if (body.dataset.vlibras !== "off") window.addEventListener("load", loadVLibras);
})();
