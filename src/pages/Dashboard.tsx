import { useMemo } from "react";
import { MonthNavigator } from "@/components/MonthNavigator";
import { StatsCard } from "@/components/StatsCard";
import { PaymentProgressCard } from "@/components/PaymentProgressCard";
import { useTransactions } from "@/hooks/useTransactions";
import { formatCurrency } from "@/lib/formatters";
import { useMonth } from "@/contexts/MonthContext";
import { useView } from "@/contexts/ViewContext";
import { TrendingUp, TrendingDown, Wallet, Clock } from "lucide-react";
import { useCartoes } from "@/hooks/useCartoes";
import { useCategoriasReceita } from "@/hooks/useCategoriasReceita";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PieChart, Pie, Cell, ResponsiveContainer, Legend, BarChart, Bar, XAxis, YAxis, Tooltip } from "recharts";

export default function Dashboard() {
  const { currentDate, setCurrentDate } = useMonth();
  const { transactions, isLoading } = useTransactions(currentDate);
  const { showValues } = useView();
  const { cartoes } = useCartoes();
  const { categoriasReceita } = useCategoriasReceita();

  const receitasPorCategoria = useMemo(() => {
    const receitas = transactions.filter((t) => t.tipo === "receita");
    return categoriasReceita.map((cat) => ({
      name: cat.nome,
      value: receitas
        .filter((t) => t.categoria === cat.nome)
        .reduce((sum, t) => sum + Number(t.valor), 0),
    }));
  }, [transactions, categoriasReceita]);

  const stats = useMemo(() => {
    const receitas = transactions
      .filter((t) => t.tipo === "receita")
      .reduce((sum, t) => sum + Number(t.valor), 0);

    const despesas = transactions
      .filter((t) => t.tipo !== "receita")
      .reduce((sum, t) => sum + Number(t.valor), 0);

    const saldo = receitas - despesas;

    return { receitas, despesas, saldo };
  }, [transactions]);

  const despesasPorCategoria = useMemo(() => {
    const categorias = transactions
      .filter((t) => t.tipo !== "receita")
      .reduce((acc, t) => {
        acc[t.categoria] = (acc[t.categoria] || 0) + Number(t.valor);
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(categorias).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const gastosPorResponsavel = useMemo(() => {
    const responsaveis = transactions
      .filter((t) => t.tipo !== "receita")
      .reduce((acc, t) => {
        acc[t.responsavel] = (acc[t.responsavel] || 0) + Number(t.valor);
        return acc;
      }, {} as Record<string, number>);

    return Object.entries(responsaveis).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  const contasAPagar = useMemo(() => {
    const pendentes = transactions.filter((t) => t.tipo !== "receita" && t.status === "A Pagar");
    
    // Contas fixas e variáveis (listadas individualmente)
    const individuais = pendentes
      .filter((t) => t.tipo === "conta" || t.tipo === "despesa")
      .map((t) => ({ descricao: t.descricao, valor: Number(t.valor) }));
    
    // Compras de cartão agrupadas por cartão
    const cartaoMap: Record<string, number> = {};
    pendentes
      .filter((t) => t.tipo === "compra")
      .forEach((t) => {
        const key = t.cartao || "sem-cartao";
        cartaoMap[key] = (cartaoMap[key] || 0) + Number(t.valor);
      });
    
    const cartoesAgrupados = Object.entries(cartaoMap).map(([cartaoId, valor]) => {
      const cartao = cartoes.find((c) => c.id === cartaoId);
      return { descricao: cartao?.nome || "Cartão", valor };
    });
    
    return [...cartoesAgrupados, ...individuais];
  }, [transactions, cartoes]);

  const totalAPagar = useMemo(() => contasAPagar.reduce((sum, item) => sum + item.valor, 0), [contasAPagar]);
  const receitasAReceber = useMemo(() => {
    return transactions.filter((t) => t.tipo === "receita" && t.status === "A Receber");
  }, [transactions]);

  const totalAReceber = useMemo(() => receitasAReceber.reduce((sum, t) => sum + Number(t.valor), 0), [receitasAReceber]);

  const COLORS = ["hsl(var(--liana))", "hsl(var(--stefany))", "hsl(var(--marilia))", "hsl(var(--nosso))", "hsl(var(--primary))"];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full">
        <p className="text-muted-foreground">Carregando...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6 p-6">
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold">Visão Geral 💰</h1>
        <MonthNavigator currentDate={currentDate} onDateChange={setCurrentDate} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <StatsCard
          title="Total de Receitas"
          value={formatCurrency(stats.receitas, showValues)}
          icon={TrendingUp}
          variant="liana"
        />
        <StatsCard
          title="Total de Despesas"
          value={formatCurrency(stats.despesas, showValues)}
          icon={TrendingDown}
          variant="stefany"
        />
        <StatsCard
          title="Saldo do Mês"
          value={formatCurrency(stats.saldo, showValues)}
          icon={Wallet}
          variant={stats.saldo >= 0 ? "positive" : "negative"}
        />
      </div>

      <PaymentProgressCard transactions={transactions} showValues={showValues} />

      <Card className="shadow-lg border-2 border-liana/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-liana-foreground" />
            Receitas por Categoria
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {receitasPorCategoria.map((cat) => (
              <div key={cat.name} className="p-4 rounded-lg bg-liana/10 border border-liana/20">
                <p className="text-sm font-medium text-muted-foreground truncate" title={cat.name}>
                  Total de {cat.name}
                </p>
                <p className="text-xl font-bold text-liana-foreground mt-1">
                  {formatCurrency(cat.value, showValues)}
                </p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-2 border-stefany/20">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingDown className="h-5 w-5 text-stefany-foreground" />
            Despesas por Grupo
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {(() => {
              const desp = transactions.filter((t) => t.tipo !== "receita");
              const sum = (list: typeof desp) => list.reduce((s, t) => s + Number(t.valor), 0);
              const itens = [
                { name: "Contas (Fixas/Variáveis)", value: sum(desp.filter((t) => t.tipo === "conta" || t.tipo === "despesa")) },
                { name: "Cartões", value: sum(desp.filter((t) => t.tipo === "compra")) },
                { name: "Transporte", value: sum(desp.filter((t) => t.categoria === "Transporte")) },
                { name: "Rebuceteio", value: sum(desp.filter((t) => t.categoria === "Rebuceteio")) },
                { name: "Vendas", value: sum(desp.filter((t) => t.categoria === "Vendas")) },
              ];
              return itens.map((cat) => (
                <div key={cat.name} className="p-4 rounded-lg bg-stefany/10 border border-stefany/20">
                  <p className="text-sm font-medium text-muted-foreground truncate" title={cat.name}>
                    Total de {cat.name}
                  </p>
                  <p className="text-xl font-bold text-stefany-foreground mt-1">
                    {formatCurrency(cat.value, showValues)}
                  </p>
                </div>
              ));
            })()}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-lg border-2 border-liana/20">
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2">
            <Clock className="h-5 w-5 text-liana-foreground" />
            Vencimentos dos Cartões
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(() => {
            const comLancamento = [...cartoes]
              .filter((c) =>
                transactions.some((t) => t.tipo === "compra" && t.cartao === c.id)
              )
              .sort((a, b) => (a.vencimento ?? 99) - (b.vencimento ?? 99));

            if (comLancamento.length === 0) {
              return (
                <p className="text-center text-muted-foreground py-4 text-sm">
                  Nenhum cartão com lançamentos neste mês
                </p>
              );
            }

            return (
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 xl:grid-cols-8 gap-3">
                {comLancamento.map((c) => {
                  const n = c.nome.toLowerCase();
                  const cor =
                    n.includes("nubank") ? "#820AD1" :
                    n.includes("santander") ? "#CC0000" :
                    n.includes("caixa") ? "#005CA9" :
                    n.includes("signature") ? "#000B40" :
                    n.includes("uniclass") || n.includes("itaú") || n.includes("itau") ? "#0520B7" :
                    n.includes("amazon") ? "#232F3E" :
                    n.includes("bradesco") || n.includes("grafite") ? "#4A4A4A" :
                    n.includes("mercado") ? "#00A6FF" : "#475569";
                  const compras = transactions.filter((t) => t.tipo === "compra" && t.cartao === c.id);
                  const total = compras.reduce((s, t) => s + Number(t.valor), 0);
                  const pago = compras.length > 0 && compras.every((t) => t.status === "Pago");
                  return (
                    <div
                      key={c.id}
                      className="px-3 py-2 rounded-lg shadow-sm border border-white/10"
                      style={{ backgroundColor: cor, color: "#FFFFFF" }}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <p className="text-[15px] font-semibold truncate" title={c.nome}>{c.nome}</p>
                        {pago && (
                          <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded-full bg-white/20 whitespace-nowrap">
                            ✓ Pago
                          </span>
                        )}
                      </div>
                      <p className="leading-tight mt-0.5">
                        <span className="text-[11px] font-medium opacity-80 mr-1">DIA</span>
                        <span className="text-2xl font-extrabold">
                          {c.vencimento ? String(c.vencimento).padStart(2, "0") : "--"}
                        </span>
                      </p>
                      <p className="text-xs opacity-90">{formatCurrency(total, showValues)}</p>
                    </div>
                  );
                })}
              </div>
            );
          })()}
        </CardContent>
      </Card>



      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Despesas por Categoria</CardTitle>
          </CardHeader>
          <CardContent>
            {despesasPorCategoria.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={despesasPorCategoria}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {despesasPorCategoria.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => formatCurrency(Number(value), showValues)} />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-muted-foreground py-12">Nenhuma despesa registrada</p>
            )}
          </CardContent>
        </Card>

        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Gastos por Responsável</CardTitle>
          </CardHeader>
          <CardContent>
            {gastosPorResponsavel.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={gastosPorResponsavel}>
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value) => formatCurrency(Number(value), showValues)} />
                  <Bar dataKey="value" fill="hsl(var(--primary))" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <p className="text-center text-muted-foreground py-12">Nenhum gasto registrado</p>
            )}
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="shadow-lg border-2 border-stefany/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <Clock className="h-5 w-5 text-stefany-foreground" />
              Contas a Pagar
            </CardTitle>
          </CardHeader>
          <CardContent>
            {contasAPagar.length > 0 ? (
              <div className="max-h-48 overflow-y-auto space-y-2">
                {contasAPagar.map((item, index) => (
                  <div key={index} className="flex items-center justify-between py-1 border-b border-border/50 last:border-0">
                    <span className="text-sm truncate mr-2">{item.descricao}</span>
                    <span className="text-sm font-semibold text-stefany-foreground whitespace-nowrap">{formatCurrency(item.valor, showValues)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4 text-sm">Tudo pago! 🎉</p>
            )}
          </CardContent>
          {contasAPagar.length > 0 && (
            <div className="flex items-center justify-between px-6 pb-4 pt-0">
              <span className="text-sm text-muted-foreground">Total pendente</span>
              <span className="font-bold text-stefany-foreground">{formatCurrency(totalAPagar, showValues)}</span>
            </div>
          )}
        </Card>

        <Card className="shadow-lg border-2 border-liana/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-lg">
              <TrendingUp className="h-5 w-5 text-liana-foreground" />
              Receitas a Receber
            </CardTitle>
          </CardHeader>
          <CardContent>
            {receitasAReceber.length > 0 ? (
              <div className="max-h-48 overflow-y-auto space-y-2">
                {receitasAReceber.map((t) => (
                  <div key={t.id} className="flex items-center justify-between py-1 border-b border-border/50 last:border-0">
                    <span className="text-sm truncate mr-2">{t.descricao}</span>
                    <span className="text-sm font-semibold text-liana-foreground whitespace-nowrap">{formatCurrency(Number(t.valor), showValues)}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-center text-muted-foreground py-4 text-sm">Tudo recebido! 🎉</p>
            )}
          </CardContent>
          {receitasAReceber.length > 0 && (
            <div className="flex items-center justify-between px-6 pb-4 pt-0">
              <span className="text-sm text-muted-foreground">Total a receber</span>
              <span className="font-bold text-liana-foreground">{formatCurrency(totalAReceber, showValues)}</span>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
