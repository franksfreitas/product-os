#!/usr/bin/env node
/**
 * eval_golden.js
 * Suíte de Offline Eval (Golden Dataset) para testar regras de dados.
 * Uso: node product-os/scripts/eval_golden.js
 */
const assert = require('assert');

function consolidateSales(rawRows) {
  const validStatuses = new Set(['paid', 'completed', 'approved']);
  const dedupedOrders = new Map();

  for (const row of rawRows) {
    // 1. Expurgo de usuários internos e e-mails de teste
    if (row.is_internal_user === true) continue;
    if (/@(suaempresa|teste)\.com$/i.test(row.user_email || '')) {
      continue;
    }
    // 2. Filtro de piso histórico confiável (>= 2026-01-01)
    if (row.order_created_at < '2026-01-01') continue;
    // 3. Filtro de status financeiro pago
    const status = String(row.status).toLowerCase();
    if (!validStatuses.has(status)) continue;
    // 4. Deduplicação obrigatória pela chave primária order_id
    if (!dedupedOrders.has(row.order_id)) {
      dedupedOrders.set(row.order_id, Number(row.net_revenue) || 0);
    }
  }

  const paidOrders = dedupedOrders.size;
  const values = Array.from(dedupedOrders.values());
  const netRevenue = values.reduce((acc, v) => acc + v, 0);
  const avgTicket =
    paidOrders > 0 ? Number((netRevenue / paidOrders).toFixed(2)) : 0;

  return { paidOrders, netRevenue, avgTicket };
}

const GOLDEN_FIXTURE = [
  {
    order_id: 'ORD-101',
    user_email: 'cliente1@gmail.com',
    is_internal_user: false,
    status: 'paid',
    net_revenue: 2000,
    order_created_at: '2026-01-10',
  },
  {
    // Webhook duplicado (deve ser deduplicado)
    order_id: 'ORD-101',
    user_email: 'cliente1@gmail.com',
    is_internal_user: false,
    status: 'paid',
    net_revenue: 2000,
    order_created_at: '2026-01-10',
  },
  {
    order_id: 'ORD-102',
    user_email: 'cliente2@empresa.com',
    is_internal_user: false,
    status: 'approved',
    net_revenue: 3000,
    order_created_at: '2026-01-15',
  },
  {
    // Usuário interno (deve ser expurgado)
    order_id: 'ORD-103',
    user_email: 'pm@suaempresa.com',
    is_internal_user: true,
    status: 'paid',
    net_revenue: 9999,
    order_created_at: '2026-01-16',
  },
  {
    // Domínio de teste (deve ser expurgado)
    order_id: 'ORD-104',
    user_email: 'qa@teste.com',
    is_internal_user: false,
    status: 'paid',
    net_revenue: 5000,
    order_created_at: '2026-01-18',
  },
  {
    // Pedido cancelado (deve ser ignorado)
    order_id: 'ORD-105',
    user_email: 'cliente3@gmail.com',
    is_internal_user: false,
    status: 'canceled',
    net_revenue: 1500,
    order_created_at: '2026-01-20',
  },
  {
    // Antes do piso histórico 2026-01-01 (deve ser ignorado)
    order_id: 'ORD-099',
    user_email: 'antigo@gmail.com',
    is_internal_user: false,
    status: 'paid',
    net_revenue: 4000,
    order_created_at: '2025-11-01',
  },
];

console.log('🧪 Executando Golden Dataset Eval (alakazam_analytics)...\n');

const result = consolidateSales(GOLDEN_FIXTURE);

assert.strictEqual(
  result.paidOrders,
  2,
  `Esperado 2 pedidos pagos, retornou ${result.paidOrders}`
);
assert.strictEqual(
  result.netRevenue,
  5000,
  `Esperado R$ 5.000 de receita, retornou ${result.netRevenue}`
);
assert.strictEqual(
  result.avgTicket,
  2500,
  `Esperado R$ 2.500 de ticket médio, retornou ${result.avgTicket}`
);

console.log('✅ [PASS] Deduplicação por order_id validada.');
console.log('✅ [PASS] Expurgo de tráfego interno validado.');
console.log('✅ [PASS] Filtro de status pagos e piso 2026-01-01 OK.');
console.log(
  `\n📊 Consolidado: ${result.paidOrders} pedidos | ` +
    `Receita: R$ ${result.netRevenue} | Ticket: R$ ${result.avgTicket}`
);
