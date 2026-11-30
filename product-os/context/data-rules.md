# Regras Canônicas de Dados e Analytics (`data-rules.md`)

> **Camada Semântica Obrigatória:** Todo script ou query SQL deve
> aplicar estas regras silenciosamente antes de gerar qualquer número.

## 1. Filtros Globais de Limpeza (Expurgo)

1. **Exclusão de Tráfego Interno e Testes:** Sempre aplicar o filtro
   `is_internal_user = false` e excluir e-mails com domínio interno
   (`@suaempresa.com` ou `@teste.com`).
2. **Piso Histórico Confiável:** Eventos comportamentais só devem ser
   analisados a partir de `2026-01-01` (estabilização da taxonomia).
3. **Fuso Horário Padrão:** Converter todos os timestamps UTC para
   `America/Sao_Paulo` (UTC-3).

## 2. Regras de Consolidação Financeira e de Pedidos

* **Deduplicação Obrigatória:** A tabela bruta pode conter múltiplos
  registros por pedido (itens ou webhooks). Deduplique sempre pela
  chave primária `order_id`.
* **Filtro de Status Pago:** Considerar apenas transações com
  `status IN ('paid', 'completed', 'approved')`. Pedidos `pending`,
  `canceled` ou `refunded` nunca entram em Receita Líquida.
* **Data de Competência:** Usar sempre a coluna `order_created_at`
  (data da compra efetiva) e nunca `updated_at`.

## 3. Guardrails Anti-Alucinação Analítica

* **Proibição de Inferência Causal Sem Dados:** Se uma métrica cair ou
  subir e a variável explicativa não estiver nos dados consultados,
  declare explicitamente: *"A causa desta variação não pode ser isolada
  apenas com os dados atuais"*.
