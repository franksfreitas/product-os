# Dicionário e Taxonomia de Eventos (`tracking-events.md`)

> Especificação oficial do funil de eventos do produto para uso dos
> agentes `slowking_tracking` e `alakazam_analytics`.

## 1. Propriedades Globais (Super Properties)

Enviadas em todos os eventos:

* `user_id` (string | null)
* `session_id` (string)
* `is_internal_user` (boolean — obrigatório para filtro de expurgo)
* `platform` (`web` | `ios` | `android`)

## 2. Eventos Core do Funil de Conversão

| Etapa | Evento | Gatilho | Propriedades (`payload`) |
| :--- | :--- | :--- | :--- |
| 1. Topo | `landing_page_viewed` | Abre LP | `utm_source`, `utm_medium` |
| 2. Meio | `signup_completed` | HTTP 201 | `signup_method` |
| 3. Meio | `plan_selected` | Clique plano | `plan_id`, `quoted_price` |
| 4. Fundo | `checkout_started` | Abre pagamento | `cart_value` |
| 5. Conv. | `order_completed` | Pago aprovado | `order_id`, `net_revenue` |
