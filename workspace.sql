create table public.workspace_data(owner uuid default auth.uid() references auth.users on delete cascade, slot text check(slot in ('saved-plans.v1','work.v1','finish.v1','studio.v1','sprint','park.v1','language','railClosed')), value text check(octet_length(value)<=1500000), rev uuid not null, primary key(owner,slot));
alter table public.workspace_data enable row level security;
revoke all on public.workspace_data from public,anon,authenticated;
grant select,insert(slot,value,rev),update(value,rev) on public.workspace_data to authenticated;
create policy own_workspace on public.workspace_data for all to authenticated using(owner=auth.uid()) with check(owner=auth.uid());
create function public.sync_slot(account uuid,field text,content text,previous uuid,stamp uuid) returns boolean language plpgsql security invoker set search_path='' as $$
begin
if auth.uid() is distinct from account then return false; end if;
insert into public.workspace_data as w(slot,value,rev) values(field,content,stamp) on conflict(owner,slot) do update set value=excluded.value, rev=excluded.rev where w.rev=previous;
return found;
end; $$;
revoke all on function public.sync_slot(uuid,text,text,uuid,uuid) from public,anon;
grant execute on function public.sync_slot(uuid,text,text,uuid,uuid) to authenticated;
