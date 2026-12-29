create extension if not exists pg_cron;
create extension if not exists pg_net;
create table public.phone_reminders (
 id uuid primary key default gen_random_uuid(),
 owner uuid not null default auth.uid() references auth.users(id) on delete cascade,
 due timestamptz not null,
 label text not null check(char_length(label) between 1 and 100),
 device jsonb not null check(jsonb_typeof(device)='object' and octet_length(device::text)<4096),
 ticket uuid, attempted timestamptz, attempts integer not null default 0,
 unique(owner,due,label)
);
alter table public.phone_reminders enable row level security;
revoke all on public.phone_reminders from anon, authenticated;
grant select(id,due,label),insert(due,label,device),delete on public.phone_reminders to authenticated;
create policy own_alerts on public.phone_reminders for all to authenticated
 using(owner=auth.uid()) with check(owner=auth.uid() and due>now() and due<now()+interval '366 days');
create index on public.phone_reminders(due);
create function public.take_alert(code uuid) returns jsonb language sql security definer set search_path='' as $$
 delete from public.phone_reminders where ticket=code and due<=now()
 returning jsonb_build_object('label',label,'device',device,'id',id);
$$;
revoke all on function public.take_alert(uuid) from public;
grant execute on function public.take_alert(uuid) to anon;
select cron.schedule('suvadu-alerts','* * * * *',$job$
 delete from public.phone_reminders where due<now()-interval '1 hour';
 with batch as (
 update public.phone_reminders set ticket=gen_random_uuid(),attempted=now(),attempts=attempts+1
 where id in (select id from public.phone_reminders where due<=now() and attempts<4
 and (attempted is null or attempted<now()-interval '2 minutes') order by due limit 30 for update skip locked)
 returning ticket
 )
 select net.http_post(url:='https://suvadu-kuralcraft.onrender.com/alerts/deliver',
 body:=jsonb_build_object('code',ticket),timeout_milliseconds:=90000) from batch;
$job$);
