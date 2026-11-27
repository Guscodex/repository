# Portfólio · Gustavo Vilela Santos

Plataforma profissional estática que reúne quatro dimensões:

1. **Professional Portfolio**: trajetória, experiência, competências e cases.
2. **Innovation Consulting**: diagnóstico, estratégia, inovação aberta, digital e IA, negócios e 7 serviços.
3. **Project & Funding Hub**: framework de estruturação em 6 fases, instrumentos de fomento, aderência, pipeline e estruturação FINEP; CPSI e inovação pública.
4. **Innovation Lab**: experimentos, protótipos e um dashboard demonstrativo de gestão de portfólio.

HTML5, CSS3 e JavaScript puro, com conteúdo em JSON. Sem build, sem backend e sem chaves de API. Compatível com GitHub Pages.

---

## Estrutura

```
/portfolio
├── index.html                    Home
├── /pages
│   ├── about.html                Perfil e trajetória
│   ├── experience.html           Timeline interativa
│   ├── projects.html             Cases com filtros
│   ├── case.html                 Case completo (case.html#id-do-case)
│   ├── consulting.html           Innovation Consulting (8.1 a 8.5)
│   ├── project-structuring.html  Framework em 6 fases
│   ├── funding.html              Funding Hub (10.1 a 10.4)
│   ├── cpsi.html                 CPSI & Public Innovation + dashboard demo
│   ├── innovation-lab.html       Experimentos e protótipos
│   ├── project-management.html   Dashboard demonstrativo de portfólio
│   ├── services.html             7 serviços de consultoria
│   ├── insights.html             Artigos (insights.html#id-do-artigo)
│   └── contact.html              Contato
├── /assets
│   ├── /images                   profile.jpg
│   ├── /icons                    favicon.svg
│   └── /documents                CV_Gustavo_Vilela.pdf
├── /css
│   ├── design-system.css         Tokens (cor, tipo, espaço), tema claro/escuro, base
│   ├── components.css            Botões, cards, tags, filtros, tabs, accordion, modal,
│   │                             timeline, kanban, gantt, tabelas, KPIs, gráficos
│   ├── styles.css                Layout, header, footer, hero, seções
│   └── responsive.css            Tablet (≤1024px) e mobile (≤720px, ≤480px)
├── /js
│   ├── main.js                   Shell: header, footer, tema, acessibilidade, utilitários (window.PF)
│   ├── filters.js                Filtro genérico por chips + busca
│   ├── projects.js               Home, listagem e case completo
│   ├── consulting.js             Diagnóstico (radar), roadmap, inovação aberta, serviços
│   ├── funding.js                Instrumentos, fichas, aderência, pipeline, FINEP
│   ├── project-management.js     Dashboard de portfólio
│   └── pages.js                  About, Experience, Structuring, CPSI, Lab, Insights, Contact
└── /data
    ├── profile.json              Headline, indicadores, pilares, áreas, formação, competências
    ├── experience.json           Experiências (fonte: CV)
    ├── projects.json             Cases (fonte: CV)
    ├── services.json             Serviços
    ├── frameworks.json           Diagnóstico, roadmap, inovação aberta, estruturação, FINEP, CPSI, base legal
    ├── funding-opportunities.json Instrumentos e fichas (demonstrativo)
    ├── cpsi-demo.json            Desafios públicos fictícios
    ├── pm-demo.json              Portfólio fictício do dashboard
    ├── lab.json                  Experimentos
    └── insights.json             Artigos
```

## Regras de conteúdo

- **O currículo é a fonte de verdade.** Cargos, períodos, resultados e números vêm do `CV_Gustavo_Vilela.pdf`. Todo indicador da Home mostra a fonte.
- **Nada inventado.** Campos sem evidência aparecem como "em documentação" (por exemplo, *Lessons Learned* dos cases).
- **Sínteses a validar.** Nos cases, *Context, Challenge, Problem Statement, Objectives* e *Approach* são sínteses estruturadas a partir dos fatos do CV. Revise e ajuste em `data/projects.json`.
- **Protótipos e demos identificados.** Funding pipeline, aderência, dashboard de portfólio e dashboard CPSI usam dados fictícios e exibem aviso.
- **Sem promessas.** Serviços não prometem aprovação de funding nem resultados financeiros.
- **Base legal informativa.** A página CPSI resume a LC 182/2021, a Lei 14.133/2021 e a Lei 10.973/2004 e não substitui parecer jurídico.

## Como atualizar

| Quero… | Edite |
|---|---|
| Adicionar um case | `data/projects.json` (copie um item; `featured: true` leva à Home) |
| Atualizar uma experiência | `data/experience.json` |
| Publicar um artigo | `data/insights.json`: `status: "publicado"` e `date: "AAAA-MM-DD"` |
| Atualizar instrumentos de fomento | `data/funding-opportunities.json` (e o campo `_meta.reviewed`) |
| Trocar o currículo | substitua `assets/documents/CV_Gustavo_Vilela.pdf` (mesmo nome) |
| Mudar cores ou fontes | tokens em `css/design-system.css` |

## Rodar localmente

Os dados são carregados com `fetch`, que não funciona abrindo o arquivo direto do disco (`file://`). Use um servidor local:

```bash
cd portfolio
python3 -m http.server 8000
# abra http://localhost:8000
```

Ou, com Node: `npx serve .`

## Publicar no GitHub Pages

1. Crie um repositório no GitHub (por exemplo `portfolio` ou `Guscodex.github.io`).
2. Envie o conteúdo desta pasta para a raiz do repositório:
   ```bash
   git init
   git add .
   git commit -m "Portfólio estático"
   git branch -M main
   git remote add origin https://github.com/Guscodex/portfolio.git
   git push -u origin main
   ```
3. No GitHub: **Settings → Pages → Build and deployment → Source: Deploy from a branch**, branch `main`, pasta `/ (root)`. Salve.
4. Em 1 a 2 minutos o site estará em `https://guscodex.github.io/portfolio/` (ou `https://guscodex.github.io/` se o repositório se chamar `Guscodex.github.io`).
5. Domínio próprio (opcional): em **Settings → Pages → Custom domain**, informe o domínio e crie o registro DNS indicado pelo GitHub.

Todos os caminhos são relativos, então o site funciona tanto na raiz quanto em subpasta.

> **Privacidade:** o PDF do currículo em `assets/documents` contém telefones. Se não quiser publicá-los, gere uma versão sem telefone antes de enviar para o repositório público.

## Acessibilidade

HTML semântico, link "pular para o conteúdo", foco visível, navegação por teclado em menus, tabs e explorador de fases, `aria-*` em componentes interativos, respeito a `prefers-reduced-motion`, tema claro/escuro, widget com ajuste de fonte e alto contraste, e integração com VLibras (carregado apenas quando publicado).

## Limitações (sem backend)

- O formulário de contato **não envia** mensagens: ele monta o texto e abre o app de e-mail do visitante.
- Posições do pipeline e do Kanban ficam salvas **apenas no navegador** do visitante (`localStorage`).
- Não há autenticação, banco de dados ou atualização automática de editais.

## Evolução sugerida

- **Next.js / React:** cada função de renderização em `js/*.js` corresponde a um componente; `data/*.json` vira a camada de dados (ou CMS).
- **Supabase:** tabelas `projects`, `experiences`, `opportunities`, `pipeline_items`, `challenges`, `insights`; autenticação para o painel; formulário de contato com Edge Function.
- **IA com segurança:** recursos de IA (como o antigo editor com Gemini) devem chamar uma função serverless, nunca expor a chave no navegador.
- **i18n:** a versão anterior tinha PT/EN/ES. Os textos estão concentrados em `data/` e nos HTMLs, o que facilita criar `data/en/`.

## Mudanças em relação à versão anterior

A versão anterior era uma SPA React + Vite + Tailwind gerada no AI Studio, com uma chave do Gemini no front-end e algumas informações divergentes do currículo (por exemplo, SENAI-RR "2023 – Present"). Esta versão:

- corrige datas e cargos conforme o CV;
- remove depoimentos sem autoria verificável e a galeria do Instagram;
- remove o editor de imagens com IA (chave exposta) e o registra como experimento no Lab;
- mantém a foto, o VLibras e o widget de acessibilidade;
- adiciona consultoria, estruturação, funding, CPSI, Lab, dashboard, serviços e insights.
