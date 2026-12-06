-- Only resolve one known public link. No listing, writes or access to panel tables.
create or replace function public.cifrasde_resolve_link(link_slug text)
returns table(target_url text, utm jsonb)
language sql stable security definer
set search_path = ''
as $$
  select r.target_url, r.utm
  from public.panelrs_cifrasde_redirects as r
  where length(link_slug) between 1 and 160
    and link_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'
    and r.slug = link_slug
  limit 1
$$;
revoke all on function public.cifrasde_resolve_link(text) from public, anon, authenticated;
grant execute on function public.cifrasde_resolve_link(text) to anon;
notify pgrst, 'reload schema';
