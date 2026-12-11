import type { Transaction } from "../hooks/useTransactions";

export interface ReceiptPostponement {
  id: string;
  transacao_id: string;
  mes_origem: string;
  mes_destino: string;
  nova_data: string;
  criado_em: string;
  registro_original: Transaction;
}

export type ReceiptRow = Transaction & { historicoId?: string; adiadaAnteriormente: boolean };

export function receiptRows(transactions: Transaction[], history: ReceiptPostponement[], month: string): ReceiptRow[] {
  const active = transactions.filter(t => t.tipo === "receita");
  const activeIds = new Set(active.map(t => t.id));
  const latestDepartures = new Map<string, ReceiptPostponement>();

  history.forEach(h => {
    if (h.mes_origem !== month || activeIds.has(h.transacao_id)) return;
    const previous = latestDepartures.get(h.transacao_id);
    if (!previous || previous.criado_em <= h.criado_em) latestDepartures.set(h.transacao_id, h);
  });

  return [
    ...active.map(t => {
      const changes = history.filter(h => h.transacao_id === t.id);
      const firstChange = changes.reduce<ReceiptPostponement | undefined>((earliest, h) =>
        !earliest || h.criado_em < earliest.criado_em ? h : earliest, undefined);
      return {
        ...t,
        adiadaAnteriormente: !!firstChange && firstChange.registro_original.mes_referencia !== t.mes_referencia,
      };
    }),
    ...Array.from(latestDepartures.values()).map(h => ({
      ...h.registro_original, historicoId: h.id, adiadaAnteriormente: false,
    })),
  ];
}

export function receiptTotals(rows: ReceiptRow[]) {
  const active = rows.filter(r => !r.historicoId);
  return {
    total: active.reduce((sum, r) => sum + Number(r.valor), 0),
    received: active.filter(r => r.status === "Recebido").reduce((sum, r) => sum + Number(r.valor), 0),
  };
}