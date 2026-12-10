import { useState, useMemo, useCallback } from "react";
import { MonthNavigator } from "@/components/MonthNavigator";
import { useTransactions, type Transaction } from "@/hooks/useTransactions";
import { formatCurrency, getMonthReference } from "@/lib/formatters";
import { useReceiptPostponements } from "@/hooks/useReceiptPostponements";
import { receiptRows, receiptTotals } from "@/lib/receiptPostponement";
import { AdiarRecebimentoDialog } from "@/components/AdiarRecebimentoDialog";
import { useMonth } from "@/contexts/MonthContext";
import { useView } from "@/contexts/ViewContext";
import { Button } from "@/components/ui/button";
import { Plus, Pencil, Trash2, CalendarClock, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { ReceitaDialog } from "@/components/ReceitaDialog";
import { FilterBar } from "@/components/FilterBar";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { toast } from "sonner";

function EditableDateCell({ value, onSave }: { value: string; onSave: (val: string) => void }) {
  const [localValue, setLocalValue] = useState(value);
  const [editing, setEditing] = useState(false);

  const handleBlur = useCallback(() => {
    setEditing(false);
    if (localValue !== value) {
      onSave(localValue);
    }
  }, [localValue, value, onSave]);

  const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  }, []);

  return (
    <input
      type="text"
      className="block w-24 text-sm bg-transparent border-b border-dashed border-muted-foreground/30 focus:border-primary focus:outline-none py-0.5"
      placeholder="dd/mm/aaaa"
      value={editing ? localValue : value}
      onFocus={() => { setLocalValue(value); setEditing(true); }}
      onChange={(e) => setLocalValue(e.target.value)}
      onBlur={handleBlur}
      onKeyDown={handleKeyDown}
    />
  );
}

export default function Receitas() {
  const { currentDate, setCurrentDate } = useMonth();
  const { transactions, isLoading, addTransaction, updateTransaction, updateTransactionStatus, deleteTransaction } = useTransactions(currentDate);
  const { history, isLoading: historyLoading, error: historyError, postpone } = useReceiptPostponements(currentDate, transactions);
  const { showValues } = useView();
  const [postponingTransaction, setPostponingTransaction] = useState<Transaction | null>(null);
  
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingTransaction, setEditingTransaction] = useState<any>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const [searchValue, setSearchValue] = useState("");
  const [responsavelFilter, setResponsavelFilter] = useState("Todos");
  const [cartaoFilter, setCartaoFilter] = useState("Todos");
  const [categoriaFilter, setCategoriaFilter] = useState("Todas");
  const [categoriaReceitaFilter, setCategoriaReceitaFilter] = useState("Todas");
  const [statusFilter, setStatusFilter] = useState("Todos");

  const receitas = useMemo(() => {
    return receiptRows(transactions, history, getMonthReference(currentDate))
      .filter((t) => {
        const normalizedSearch = searchValue.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const normalizedDesc = t.descricao.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const normalizedData = (t.data_recebimento || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
        const matchesSearch = searchValue === "" || 
          normalizedDesc.includes(normalizedSearch) ||
          t.valor.toString().includes(searchValue) ||
          normalizedData.includes(normalizedSearch);
        const matchesResponsavel = responsavelFilter === "Todos" || t.responsavel === responsavelFilter;
        const matchesCategoriaReceita = categoriaReceitaFilter === "Todas" || t.categoria === categoriaReceitaFilter;
        const matchesStatus = statusFilter === "Todos" || t.status === statusFilter;
        return matchesSearch && matchesResponsavel && matchesCategoriaReceita && matchesStatus;
      });
  }, [transactions, history, currentDate, searchValue, responsavelFilter, categoriaReceitaFilter, statusFilter]);

  const { total: totalReceitas, received: totalRecebidas } = receiptTotals(receitas);

  const handleSave = async (transaction: any) => {
    try {
      if (editingTransaction) {
        const preservedMonth = history.some(h => h.transacao_id === editingTransaction.id)
          ? { mes_referencia: editingTransaction.mes_referencia } : {};
        await updateTransaction.mutateAsync({ id: editingTransaction.id, ...transaction, ...preservedMonth });
        toast.success("Receita atualizada com sucesso!");
      } else {
        await addTransaction.mutateAsync(transaction);
        toast.success("Receita adicionada com sucesso!");
      }
      setEditingTransaction(null);
    } catch (error) {
      toast.error("Erro ao salvar receita");
    }
  };

  const handleEdit = (transaction: any) => {
    setEditingTransaction(transaction);
    setDialogOpen(true);
  };

  const handleDeleteClick = (id: string) => {
    setDeletingId(id);
    setDeleteDialogOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (deletingId) {
      try {
        await deleteTransaction.mutateAsync(deletingId);
        toast.success("Receita excluída com sucesso!");
      } catch (error) {
        toast.error("Erro ao excluir receita");
      }
      setDeletingId(null);
      setDeleteDialogOpen(false);
    }
  };

  const handleAddNew = () => {
    setEditingTransaction(null);
    setDialogOpen(true);
  };

  if (isLoading || historyLoading) {
    return <div className="flex items-center justify-center h-full"><p>Carregando...</p></div>;
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Receitas 📈</h1>
        <MonthNavigator currentDate={currentDate} onDateChange={setCurrentDate} />
      </div>

      <Card className="bg-liana/10 border-liana/20 border-2 shadow-lg">
        <CardContent className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-muted-foreground">Total de Receitas</p>
              <p className="text-4xl font-bold text-liana-foreground">{formatCurrency(totalReceitas, showValues)}</p>
              <p className="text-sm text-muted-foreground mt-1">
                Recebidas: <span className="font-medium text-liana-foreground/70">{formatCurrency(totalRecebidas, showValues)}</span>
              </p>
            </div>
            <Button size="lg" className="gap-2" onClick={handleAddNew}>
              <Plus className="h-5 w-5" />
              Nova Receita
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg">
        <CardHeader>
          <CardTitle>Lista de Receitas</CardTitle>
        </CardHeader>
        <CardContent>
          <FilterBar
            searchValue={searchValue}
            responsavelFilter={responsavelFilter}
            cartaoFilter={cartaoFilter}
            categoriaFilter={categoriaFilter}
            statusFilter={statusFilter}
            categoriaReceitaFilter={categoriaReceitaFilter}
            onSearchChange={setSearchValue}
            onResponsavelChange={setResponsavelFilter}
            onCartaoChange={setCartaoFilter}
            onCategoriaChange={setCategoriaFilter}
            onStatusChange={setStatusFilter}
            onCategoriaReceitaChange={setCategoriaReceitaFilter}
            showCartao={false}
            showCategoria={false}
            showCategoriaReceita={true}
          />

          {historyError && <p role="alert" className="text-sm text-destructive mb-4">Não foi possível carregar o histórico de adiamentos. Atualize a página.</p>}

          {receitas.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="w-[120px]">Data</TableHead>
                  <TableHead>Descrição</TableHead>
                  <TableHead>Responsável</TableHead>
                  <TableHead>Categoria</TableHead>
                  <TableHead className="text-right">Valor</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {receitas.map((receita) => (
                  <TableRow key={receita.historicoId || receita.id}>
                    <TableCell>
                      <div>
                        <span className="text-xs text-muted-foreground">Receber Em:</span>
                        {receita.historicoId ? <p className="text-sm">{receita.data_recebimento || "—"}</p> : <EditableDateCell
                          value={receita.data_recebimento || ""}
                          onSave={async (val) => {
                            try {
                              await updateTransaction.mutateAsync({ id: receita.id, data_recebimento: val || null });
                              toast.success("Data de recebimento atualizada");
                            } catch {
                              toast.error("Erro ao atualizar data");
                            }
                          }}
                        />}
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">
                      {receita.historicoId ? <p className="text-xs font-semibold text-destructive mb-1">NÃO PAGA</p>
                        : receita.adiadaAnteriormente && <p className="text-xs font-semibold text-muted-foreground mb-1">DO MÊS ANTERIOR</p>}
                      <span className={receita.historicoId ? "line-through text-muted-foreground" : undefined}>{receita.descricao}</span>
                      {receita.historicoId && <p className="text-xs text-muted-foreground mt-1">
                        Adiada para {history.find(h => h.id === receita.historicoId)?.mes_destino}
                      </p>}
                    </TableCell>
                    <TableCell>{receita.responsavel}</TableCell>
                    <TableCell>
                      {receita.categoria && receita.categoria !== "Receita" ? (
                        <Badge variant="secondary">{receita.categoria}</Badge>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-right font-bold text-liana-foreground">
                      <span className={receita.historicoId ? "line-through text-muted-foreground" : undefined}>{formatCurrency(Number(receita.valor), showValues)}</span>
                    </TableCell>
                    <TableCell>
                      {receita.historicoId ? <span className="text-xs text-muted-foreground">Adiada</span> : <Badge
                        variant={receita.status === "Recebido" ? "default" : "outline"}
                        className="cursor-pointer hover:opacity-80"
                        onClick={async () => {
                          const novoStatus = receita.status === "Recebido" ? "A Receber" : "Recebido";
                          try {
                            await updateTransactionStatus.mutateAsync({ id: receita.id, status: novoStatus });
                            toast.success(`Status alterado para ${novoStatus}`);
                          } catch (error) {
                            toast.error("Erro ao alterar status");
                          }
                        }}
                      >
                        {receita.status}
                      </Badge>}
                    </TableCell>
                    <TableCell className="text-right">
                      {!receita.historicoId && <div className="flex gap-2 justify-end">
                        {receita.status === "A Receber" && <Button
                          size="icon" variant="ghost" aria-label={`Adiar recebimento de ${receita.descricao}`}
                          title="Adiar Recebimento" disabled={postpone.isPending || !!historyError}
                          onClick={() => setPostponingTransaction(receita)}
                        >
                          <span className="relative h-5 w-5">
                            <CalendarClock className="h-4 w-4" />
                            <ArrowRight className="absolute -right-1 -bottom-0.5 h-3 w-3 bg-background" />
                          </span>
                        </Button>}
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleEdit(receita)}
                        >
                          <Pencil className="h-4 w-4" />
                        </Button>
                        <Button
                          size="icon"
                          variant="ghost"
                          onClick={() => handleDeleteClick(receita.id)}
                        >
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </div>}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <p className="text-center text-muted-foreground py-12">
              Nenhuma receita registrada neste mês.
            </p>
          )}
        </CardContent>
      </Card>

      <ReceitaDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        transaction={editingTransaction}
        onSave={handleSave}
        currentDate={currentDate}
      />

      {postponingTransaction && <AdiarRecebimentoDialog
        key={postponingTransaction.id} transaction={postponingTransaction} currentDate={currentDate}
        history={history} pending={postpone.isPending} onClose={() => setPostponingTransaction(null)}
        onSave={async date => {
          try {
            await postpone.mutateAsync({ transaction: postponingTransaction, date });
            setPostponingTransaction(null);
            toast.success("Recebimento adiado com histórico preservado!");
          } catch (error) {
            toast.error(error instanceof Error ? error.message : "Erro ao adiar recebimento");
          }
        }}
      />}

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              {receitas.find(r => r.id === deletingId)?.grupo_parcelas
                ? "Esta receita possui parcelas em outros meses. Excluir irá remover TODAS as parcelas. Deseja continuar?"
                : "Tem certeza que deseja excluir esta receita? Esta ação não pode ser desfeita."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteConfirm}>Excluir</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
