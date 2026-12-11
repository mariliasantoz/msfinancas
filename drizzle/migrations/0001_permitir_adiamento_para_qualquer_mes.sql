CREATE OR REPLACE FUNCTION public.adiar_recebimento(p_transacao_id uuid, p_nova_data date, p_mes_atual text)
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  receita public.transacoes%ROWTYPE;
  destino text;
BEGIN
  SELECT * INTO receita FROM public.transacoes WHERE id = p_transacao_id FOR UPDATE;
  IF NOT FOUND OR receita.tipo <> 'receita' THEN
    RAISE EXCEPTION 'Receita não encontrada';
  END IF;
  IF receita.status <> 'A Receber' THEN
    RAISE EXCEPTION 'Somente receitas a receber podem ser adiadas';
  END IF;
  IF receita.mes_referencia IS DISTINCT FROM p_mes_atual THEN
    RAISE EXCEPTION 'Esta receita já foi alterada. Atualize a página';
  END IF;
  IF p_nova_data IS NULL THEN
    RAISE EXCEPTION 'Selecione uma data de recebimento';
  END IF;

  destino := (ARRAY['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'])[extract(month from p_nova_data)::integer] || ' de ' || extract(year from p_nova_data)::integer;

  IF destino = receita.mes_referencia THEN
    UPDATE public.transacoes
    SET data_recebimento = to_char(p_nova_data, 'DD/MM/YYYY'), status = 'A Receber'
    WHERE id = receita.id;
    RETURN receita.id;
  END IF;

  INSERT INTO public.receita_adiamentos(transacao_id, mes_origem, mes_destino, nova_data, registro_original)
  VALUES(receita.id, receita.mes_referencia, destino, p_nova_data, to_jsonb(receita));

  UPDATE public.transacoes
  SET mes_referencia = destino, data_recebimento = to_char(p_nova_data, 'DD/MM/YYYY'), status = 'A Receber'
  WHERE id = receita.id;
  RETURN receita.id;
END;
$function$;