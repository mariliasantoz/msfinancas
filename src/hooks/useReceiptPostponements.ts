import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Transaction } from "@/hooks/useTransactions";
import type { ReceiptPostponement } from "@/lib/receiptPostponement";
import { getMonthReference } from "@/lib/formatters";

export function useReceiptPostponements(currentDate: Date, transactions: Transaction[]) {
  const queryClient = useQueryClient();
  const month = getMonthReference(currentDate);
  const ids = transactions.filter(t => t.tipo === "receita").map(t => t.id).sort();
  const historyQuery = useQuery({
    queryKey: ["receipt-postponements", month, ids],
    queryFn: async () => {
      const filter = [`mes_origem.eq.${month}`, ...(ids.length ? [`transacao_id.in.(${ids.join(",")})`] : [])].join(",");
      const { data, error } = await supabase.from("receita_adiamentos").select("*")
        .or(filter).order("criado_em", { ascending: true });
      if (error) throw error;
      return (data ?? []) as unknown as ReceiptPostponement[];
    },
  });
  const postpone = useMutation({
    mutationFn: async ({ transaction, date }: { transaction: Transaction; date: string }) => {
      const { error } = await supabase.rpc("adiar_recebimento", {
        p_transacao_id: transaction.id, p_nova_data: date, p_mes_atual: transaction.mes_referencia,
      });
      if (error) throw new Error(error.message);
    },
    onSuccess: async () => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: ["transactions"] }),
        queryClient.invalidateQueries({ queryKey: ["receipt-postponements"] }),
      ]);
    },
  });
  return { history: historyQuery.data ?? [], isLoading: historyQuery.isLoading, error: historyQuery.error, postpone };
}