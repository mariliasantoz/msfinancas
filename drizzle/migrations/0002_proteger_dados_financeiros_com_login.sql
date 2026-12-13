REVOKE ALL ON public.cartoes FROM PUBLIC, anon;
REVOKE ALL ON public.categorias FROM PUBLIC, anon;
REVOKE ALL ON public.categorias_receita FROM PUBLIC, anon;
REVOKE ALL ON public.configuracoes FROM PUBLIC, anon;
REVOKE ALL ON public.transacoes FROM PUBLIC, anon;
REVOKE ALL ON public.receita_adiamentos FROM PUBLIC, anon;

GRANT SELECT, INSERT, UPDATE, DELETE ON public.cartoes TO authenticated;
GRANT ALL ON public.cartoes TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categorias TO authenticated;
GRANT ALL ON public.categorias TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.categorias_receita TO authenticated;
GRANT ALL ON public.categorias_receita TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.configuracoes TO authenticated;
GRANT ALL ON public.configuracoes TO service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.transacoes TO authenticated;
GRANT ALL ON public.transacoes TO service_role;
GRANT SELECT ON public.receita_adiamentos TO authenticated;
GRANT ALL ON public.receita_adiamentos TO service_role;

DROP POLICY "Permitir acesso público para cartões" ON public.cartoes;
CREATE POLICY "Usuários conectados podem ver cartões" ON public.cartoes FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem criar cartões" ON public.cartoes FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem editar cartões" ON public.cartoes FOR UPDATE TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem excluir cartões" ON public.cartoes FOR DELETE TO authenticated USING ((select auth.uid()) IS NOT NULL);

DROP POLICY "Permitir acesso público para categorias" ON public.categorias;
CREATE POLICY "Usuários conectados podem ver categorias" ON public.categorias FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem criar categorias" ON public.categorias FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem editar categorias" ON public.categorias FOR UPDATE TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem excluir categorias" ON public.categorias FOR DELETE TO authenticated USING ((select auth.uid()) IS NOT NULL);

DROP POLICY "Permitir acesso público para categorias de receita" ON public.categorias_receita;
CREATE POLICY "Usuários conectados podem ver categorias de receita" ON public.categorias_receita FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem criar categorias de receita" ON public.categorias_receita FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem editar categorias de receita" ON public.categorias_receita FOR UPDATE TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem excluir categorias de receita" ON public.categorias_receita FOR DELETE TO authenticated USING ((select auth.uid()) IS NOT NULL);

DROP POLICY "Permitir acesso público para configurações" ON public.configuracoes;
CREATE POLICY "Usuários conectados podem ver configurações" ON public.configuracoes FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem criar configurações" ON public.configuracoes FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem editar configurações" ON public.configuracoes FOR UPDATE TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem excluir configurações" ON public.configuracoes FOR DELETE TO authenticated USING ((select auth.uid()) IS NOT NULL);

DROP POLICY "Permitir acesso público para transações" ON public.transacoes;
CREATE POLICY "Usuários conectados podem ver transações" ON public.transacoes FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem criar transações" ON public.transacoes FOR INSERT TO authenticated WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem editar transações" ON public.transacoes FOR UPDATE TO authenticated USING ((select auth.uid()) IS NOT NULL) WITH CHECK ((select auth.uid()) IS NOT NULL);
CREATE POLICY "Usuários conectados podem excluir transações" ON public.transacoes FOR DELETE TO authenticated USING ((select auth.uid()) IS NOT NULL);

DROP POLICY "Leitura de histórico de receitas" ON public.receita_adiamentos;
CREATE POLICY "Usuários conectados podem ver histórico de receitas" ON public.receita_adiamentos FOR SELECT TO authenticated USING ((select auth.uid()) IS NOT NULL);

REVOKE EXECUTE ON FUNCTION public.adiar_recebimento(uuid, date, text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.adiar_recebimento(uuid, date, text) TO authenticated, service_role;