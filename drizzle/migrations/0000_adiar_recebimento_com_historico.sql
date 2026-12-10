CREATE TABLE public.receita_adiamentos (
 id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
 transacao_id uuid NOT NULL REFERENCES public.transacoes(id) ON DELETE CASCADE,
 mes_origem text NOT NULL,
 mes_destino text NOT NULL,
 nova_data date NOT NULL,
 registro_original jsonb NOT NULL,
 criado_em timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.receita_adiamentos TO anon, authenticated;
GRANT ALL ON public.receita_adiamentos TO service_role;
ALTER TABLE public.receita_adiamentos ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Leitura de histórico de receitas" ON public.receita_adiamentos FOR SELECT TO anon, authenticated USING (true);
CREATE INDEX receita_adiamentos_mes_origem_idx ON public.receita_adiamentos(mes_origem);
CREATE INDEX receita_adiamentos_transacao_idx ON public.receita_adiamentos(transacao_id, criado_em);
CREATE OR REPLACE FUNCTION public.adiar_recebimento(p_transacao_id uuid, p_nova_data date, p_mes_atual text)
RETURNS uuid LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE
 receita public.transacoes%ROWTYPE;
 referencia text;
 mes_num integer;
 ano_num integer;
 origem date;
 destino text;
 meses text[] := ARRAY['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
 meses_en text[] := ARRAY['january','february','march','april','may','june','july','august','september','october','november','december'];
BEGIN
 SELECT * INTO receita FROM public.transacoes WHERE id=p_transacao_id FOR UPDATE;
 IF NOT FOUND OR receita.tipo <> 'receita' THEN RAISE EXCEPTION 'Receita não encontrada'; END IF;
 IF receita.status <> 'A Receber' THEN RAISE EXCEPTION 'Somente receitas a receber podem ser adiadas'; END IF;
 IF receita.mes_referencia IS DISTINCT FROM p_mes_atual THEN RAISE EXCEPTION 'Esta receita já foi alterada. Atualize a página'; END IF;
 referencia := replace(translate(lower(receita.mes_referencia), 'ç', 'c'), ' de ', '/');
 IF split_part(referencia,'/',1) ~ '^[0-9]{1,2}$' THEN
  mes_num := split_part(referencia,'/',1)::integer;
 ELSE
  mes_num := coalesce(array_position(ARRAY['janeiro','fevereiro','marco','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'],split_part(referencia,'/',1)), array_position(meses_en,split_part(referencia,'/',1)));
 END IF;
 ano_num := split_part(referencia,'/',2)::integer;
 IF mes_num IS NULL THEN RAISE EXCEPTION 'Mês de origem inválido'; END IF;
 origem := make_date(ano_num,mes_num,1);
 IF p_nova_data IS NULL OR date_trunc('month',p_nova_data)::date <= origem THEN RAISE EXCEPTION 'Selecione um mês posterior ao atual da receita'; END IF;
 destino := (ARRAY['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'])[extract(month from p_nova_data)::integer] || ' de ' || extract(year from p_nova_data)::integer;
 INSERT INTO public.receita_adiamentos(transacao_id,mes_origem,mes_destino,nova_data,registro_original)
 VALUES(receita.id,receita.mes_referencia,destino,p_nova_data,to_jsonb(receita));
 UPDATE public.transacoes SET mes_referencia=destino, data_recebimento=to_char(p_nova_data,'DD/MM/YYYY'), status='A Receber' WHERE id=receita.id;
 RETURN receita.id;
END;
$$;
REVOKE ALL ON FUNCTION public.adiar_recebimento(uuid,date,text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.adiar_recebimento(uuid,date,text) TO anon, authenticated, service_role;