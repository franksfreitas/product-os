# Design System & Padrões de UI (`design-system.md`)

> Guia canônico de tokens visuais e componentes para uso obrigatório
> pelos agentes `jigglypuff_designer` e `machamp_frontend`.

## 1. Paleta de Cores (Tokens Semânticos)

* **Brand Primary:** `#2563EB` (Hover: `#1D4ED8`)
* **Background / Surface:** `#FFFFFF` (primário), `#F8FAFC` (cards)
* **Text Hierarchy:** `#0F172A` (títulos), `#475569` (corpo),
  `#94A3B8` (muted/placeholders)
* **Feedback Semântico:**
  * Success: `#16A34A` (Fundo: `#DCFCE7`)
  * Warning: `#D97706` (Fundo: `#FEF3C7`)
  * Danger / Error: `#DC2626` (Fundo: `#FEE2E2`)

## 2. Tipografia e Grid

* **Fonte Principal:** `Inter, system-ui, sans-serif`
* **Escala Tipográfica:** H1 (`24px/Bold`), H2 (`20px/SemiBold`),
  Body (`14px/Regular`), Caption (`12px/Medium`).
* **Espaçamento e Borda:** Grid múltiplo de `4px` (`8px`, `12px`,
  `16px`, `24px`); `border-radius: 8px` para cards e botões.

## 3. Regras de Componentes e Anti-Patterns

* **Hierarquia de Botões:** Apenas **1 botão primário** por tela/modal.
  Ações secundárias devem usar variante `outline` ou `ghost`.
* **Tabelas e Números:** Colunas de valores monetários (`R$`) e
  percentuais (`%`) devem ser alinhadas à direita com `tabular-nums`.
