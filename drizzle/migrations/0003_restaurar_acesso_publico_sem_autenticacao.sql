GRANT SELECT, INSERT, UPDATE, DELETE ON public.cartoes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categorias TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categorias_receita TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.configuracoes TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transacoes TO anon, authenticated;
GRANT SELECT ON public.receita_adiamentos TO anon, authenticated;

DROP POLICY "Usuários conectados podem ver cartões" ON public.cartoes;
DROP POLICY "Usuários conectados podem criar cartões" ON public.cartoes;
DROP POLICY "Usuários conectados podem editar cartões" ON public.cartoes;
DROP POLICY "Usuários conectados podem excluir cartões" ON public.cartoes;
CREATE POLICY "Permitir acesso público para cartões" ON public.cartoes FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY "Usuários conectados podem ver categorias" ON public.categorias;
DROP POLICY "Usuários conectados podem criar categorias" ON public.categorias;
DROP POLICY "Usuários conectados podem editar categorias" ON public.categorias;
DROP POLICY "Usuários conectados podem excluir categorias" ON public.categorias;
CREATE POLICY "Permitir acesso público para categorias" ON public.categorias FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY "Usuários conectados podem ver categorias de receita" ON public.categorias_receita;
DROP POLICY "Usuários conectados podem criar categorias de receita" ON public.categorias_receita;
DROP POLICY "Usuários conectados podem editar categorias de receita" ON public.categorias_receita;
DROP POLICY "Usuários conectados podem excluir categorias de receita" ON public.categorias_receita;
CREATE POLICY "Permitir acesso público para categorias de receita" ON public.categorias_receita FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY "Usuários conectados podem ver configurações" ON public.configuracoes;
DROP POLICY "Usuários conectados podem criar configurações" ON public.configuracoes;
DROP POLICY "Usuários conectados podem editar configurações" ON public.configuracoes;
DROP POLICY "Usuários conectados podem excluir configurações" ON public.configuracoes;
CREATE POLICY "Permitir acesso público para configurações" ON public.configuracoes FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY "Usuários conectados podem ver transações" ON public.transacoes;
DROP POLICY "Usuários conectados podem criar transações" ON public.transacoes;
DROP POLICY "Usuários conectados podem editar transações" ON public.transacoes;
DROP POLICY "Usuários conectados podem excluir transações" ON public.transacoes;
CREATE POLICY "Permitir acesso público para transações" ON public.transacoes FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY "Usuários conectados podem ver histórico de receitas" ON public.receita_adiamentos;
CREATE POLICY "Leitura de histórico de receitas" ON public.receita_adiamentos FOR SELECT TO anon, authenticated USING (true);

GRANT EXECUTE ON FUNCTION public.adiar_recebimento(uuid, date, text) TO anon, authenticated, service_role;