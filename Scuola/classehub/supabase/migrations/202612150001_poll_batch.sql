-- Mantiene la visibilità dell'utente e riusa il controllo anonimo esistente.
create or replace function public.open_unvoted_polls(target_posts uuid[])
returns setof uuid language sql stable security invoker
set search_path = public, pg_temp as $$
  select p.post_id from public.polls p
  where p.post_id = any(target_posts)
    and not p.closed_manually and p.closes_at > now()
    and public.has_voted(p.post_id) is false
$$;
revoke execute on function public.open_unvoted_polls(uuid[]) from public;
grant execute on function public.open_unvoted_polls(uuid[]) to authenticated;
