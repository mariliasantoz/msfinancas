/// <reference types="node" />
import { describe, it } from "node:test";
import assert from "node:assert/strict";
import { receiptRows, receiptTotals } from "./receiptPostponement";
import type { ReceiptPostponement } from "./receiptPostponement";
import type { Transaction } from "../hooks/useTransactions";

const original: Transaction = {
  id: "parcela-1", data: "2026-12-10", descricao: "Venda - Parcela 1/2", valor: 100,
  tipo: "receita", categoria: "Vendas", responsavel: "Liana", status: "A Receber",
  mes_referencia: "dezembro de 2026", grupo_parcelas: "venda", parcelas: 2,
};
const change = (id: string, record: Transaction, destination: string, criadoEm = "2026-12-10T17:00:00Z"): ReceiptPostponement => ({
  id, transacao_id: record.id, mes_origem: record.mes_referencia, mes_destino: destination,
  nova_data: "2027-01-10", criado_em: criadoEm, registro_original: record,
});

describe("Adiar Recebimento", () => {
  it("preserva a parcela original visível e exclui seus R$ 100 do orçamento", () => {
    const rows = receiptRows([], [change("h1", original, "janeiro de 2027")], original.mes_referencia);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].descricao, "Venda - Parcela 1/2");
    assert.equal(rows[0].valor, 100);
    assert.equal(rows[0].historicoId, "h1");
    assert.equal(receiptTotals(rows).total, 0);
  });
  it("conta a mesma parcela uma única vez no destino, com A Receber e origem anterior", () => {
    const moved = { ...original, mes_referencia: "janeiro de 2027" };
    const rows = receiptRows([moved], [change("h1", original, moved.mes_referencia)], moved.mes_referencia);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].id, original.id);
    assert.equal(rows[0].adiadaAnteriormente, true);
    assert.equal(rows[0].status, "A Receber");
    assert.deepEqual(receiptTotals(rows), { total: 100, received: 0 });
  });
  it("permite transferir para um mês anterior e move os R$ 100 para esse mês", () => {
    const moved = { ...original, mes_referencia: "outubro de 2026" };
    const history = [change("h1", original, moved.mes_referencia)];
    const destinationRows = receiptRows([moved], history, moved.mes_referencia);
    assert.equal(destinationRows.length, 1);
    assert.equal(destinationRows[0].adiadaAnteriormente, true);
    assert.equal(receiptTotals(destinationRows).total, 100);
    assert.equal(receiptTotals(receiptRows([], history, original.mes_referencia)).total, 0);
  });
  it("ao retornar à origem remove NÃO PAGA e DO MÊS ANTERIOR e restaura A Receber", () => {
    const january = { ...original, mes_referencia: "janeiro de 2027" };
    const history = [
      change("h1", original, january.mes_referencia, "2026-12-10T17:00:00Z"),
      change("h2", january, original.mes_referencia, "2026-12-10T18:00:00Z"),
    ];
    const rows = receiptRows([original], history, original.mes_referencia);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].historicoId, undefined);
    assert.equal(rows[0].adiadaAnteriormente, false);
    assert.equal(rows[0].status, "A Receber");
    assert.deepEqual(receiptTotals(rows), { total: 100, received: 0 });
    const januaryRows = receiptRows([], history, january.mes_referencia);
    assert.equal(januaryRows.length, 1);
    assert.equal(januaryRows[0].historicoId, "h2");
    assert.equal(receiptTotals(januaryRows).total, 0);
  });
  it("não duplica o aviso ao sair mais de uma vez do mesmo mês", () => {
    const january = { ...original, mes_referencia: "janeiro de 2027" };
    const february = { ...original, mes_referencia: "fevereiro de 2027" };
    const history = [
      change("h1", original, january.mes_referencia, "2026-12-10T17:00:00Z"),
      change("h2", january, original.mes_referencia, "2026-12-10T18:00:00Z"),
      change("h3", original, february.mes_referencia, "2026-12-10T19:00:00Z"),
    ];
    const rows = receiptRows([], history, original.mes_referencia);
    assert.equal(rows.length, 1);
    assert.equal(rows[0].historicoId, "h3");
    assert.equal(receiptTotals(rows).total, 0);
  });
  it("preserva cada mês anterior após adiar a mesma parcela novamente", () => {
    const january = { ...original, mes_referencia: "janeiro de 2027" };
    const history = [change("h1", original, january.mes_referencia), change("h2", january, "fevereiro de 2027")];
    for (const month of [original.mes_referencia, january.mes_referencia]) {
      const rows = receiptRows([], history, month);
      assert.equal(rows.length, 1);
      assert.equal(receiptTotals(rows).total, 0);
    }
    assert.equal(receiptTotals(receiptRows([{ ...january, mes_referencia: "fevereiro de 2027" }], history, "fevereiro de 2027")).total, 100);
  });
  it("contabiliza R$ 100 recebidos somente no mês efetivo", () => {
    const paid = { ...original, status: "Recebido" as const, mes_referencia: "fevereiro de 2027" };
    assert.deepEqual(receiptTotals(receiptRows([paid], [], paid.mes_referencia)), { total: 100, received: 100 });
    assert.equal(receiptTotals(receiptRows([], [change("h1", original, paid.mes_referencia)], original.mes_referencia)).received, 0);
  });
  it("mantém a outra parcela da mesma venda incluída e sem marca de adiamento", () => {
    const sibling = { ...original, id: "parcela-2", descricao: "Venda - Parcela 2/2" };
    const rows = receiptRows([sibling], [change("h1", original, "janeiro de 2027")], original.mes_referencia);
    assert.equal(receiptTotals(rows).total, 100);
    assert.equal(rows.find(r => r.id === sibling.id)?.adiadaAnteriormente, false);
  });
});
