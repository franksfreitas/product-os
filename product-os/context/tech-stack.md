# Tech Stack, Repositórios e Ambientes (`tech-stack.md`)

## 1. Stack Tecnológica do Produto

* **Front-end:** [Vue 3 / React 18 / Next.js] + TypeScript + Tailwind
* **Back-end / APIs:** [Node.js / Go / Python]
* **Analytics & Flags:** [Mixpanel, GTM, GrowthBook / LaunchDarkly]

## 2. Estrutura de Código Local e Git Worktrees

* **Código de Produção (Read-Only):** `codebase/app-production/`
  (usado apenas para leitura e inspeção de componentes/eventos reais).
* **Criação de Protótipo / Feature Isolada:**

  ```bash
  cd codebase/app-production
  git worktree add ../worktrees/<slug> -b feat/<slug>
  ```

* **Comandos de Validação Local:**
  * Instalar dependências: `npm install`
  * Rodar servidor de desenvolvimento: `npm run dev`
  * Validar build e tipagem: `npm run build`
