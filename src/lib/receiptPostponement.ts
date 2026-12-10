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
  return [
    ...transactions.filter(t => t.tipo === "receita").map(t => ({
      ...t, adiadaAnteriormente: history.some(h => h.transacao_id === t.id),
    })),
    ...history.filter(h => h.mes_origem === month).map(h => ({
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

export function firstPostponementDate(currentDate: Date) {
  return new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1);
}