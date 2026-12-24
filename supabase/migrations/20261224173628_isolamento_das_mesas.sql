-- A API das campanhas é o único caminho autorizado. Mesmo um GRANT futuro
-- não pode permitir que o navegador consulte notas ou convites diretamente.
create policy bloquear_acesso_direto on agentes_mesas.campanhas
  as restrictive for all to public using (false) with check (false);
create policy bloquear_acesso_direto on agentes_mesas.membros
  as restrictive for all to public using (false) with check (false);
