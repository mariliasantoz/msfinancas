import { useState } from "react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";
import { CalendarClock } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { Transaction } from "@/hooks/useTransactions";
import type { ReceiptPostponement } from "@/lib/receiptPostponement";
import { firstPostponementDate } from "@/lib/receiptPostponement";

interface Props {
  transaction: Transaction;
  currentDate: Date;
  history: ReceiptPostponement[];
  pending: boolean;
  onClose: () => void;
  onSave: (date: string) => Promise<void>;
}

export function AdiarRecebimentoDialog({ transaction, currentDate, history, pending, onClose, onSave }: Props) {
  const minimum = firstPostponementDate(currentDate);
  const [date, setDate] = useState<Date>(minimum);
  const [calendarOpen, setCalendarOpen] = useState(false);
  const changes = history.filter(h => h.transacao_id === transaction.id);
  return (
    <Dialog open onOpenChange={open => { if (!open && !pending) onClose(); }}>
      <DialogContent className="max-w-sm max-h-[90dvh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Adiar Recebimento</DialogTitle>
          <DialogDescription>{transaction.descricao}</DialogDescription>
        </DialogHeader>
        <div className="space-y-2">
          <Label>Nova data de recebimento</Label>
          <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
            <PopoverTrigger asChild>
              <Button variant="outline" className="w-full justify-start gap-2" aria-label="Selecionar nova data de recebimento">
                <CalendarClock className="h-4 w-4" />{format(date, "PPP", { locale: ptBR })}
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-auto p-0 pointer-events-auto" align="start">
              <Calendar mode="single" locale={ptBR} selected={date} defaultMonth={date}
                disabled={{ before: minimum }} fromMonth={minimum} initialFocus
                className="p-3 pointer-events-auto" onSelect={value => {
                  if (value) { setDate(value); setCalendarOpen(false); }
                }} />
            </PopoverContent>
          </Popover>
        </div>
        <div className="space-y-2">
          <Label htmlFor="mes-adiamento">Mês de recebimento</Label>
          <Input id="mes-adiamento" type="month" min={format(minimum, "yyyy-MM")}
            value={format(date, "yyyy-MM")} onChange={e => {
              const [year, month] = e.target.value.split("-").map(Number);
              if (year && month) setDate(new Date(year, month - 1, 1));
            }} />
        </div>
        {changes.length > 0 && <div className="space-y-2">
          <h3 className="text-sm font-medium">Histórico de adiamentos</h3>
          <ul className="space-y-1 text-xs text-muted-foreground">
            {changes.map(change => <li key={change.id}>
              {change.mes_origem} → {change.mes_destino} · {format(new Date(`${change.nova_data}T12:00:00`), "dd/MM/yyyy")}
            </li>)}
          </ul>
        </div>}
        <DialogFooter className="gap-2">
          <Button variant="outline" disabled={pending} onClick={onClose}>Cancelar</Button>
          <Button disabled={pending || date < minimum} onClick={() => onSave(format(date, "yyyy-MM-dd"))}>
            {pending ? "Adiando..." : "Adiar recebimento"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}