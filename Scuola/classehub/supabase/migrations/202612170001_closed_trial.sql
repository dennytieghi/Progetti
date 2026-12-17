-- Isolated, single-cohort acceptance test. No grants to browser roles.
create schema ch_trial;
revoke all on schema ch_trial from public, anon, authenticated;
grant usage on schema ch_trial to service_role;
create table ch_trial.room (
 id boolean primary key default true check(id),
 owner_hash text unique not null check(owner_hash ~ '^[0-9a-f]{64}$'),
 expires timestamptz not null default (now()+interval '7 days'),
 notice text not null default 'meeting' check(notice in ('meeting','materials','trip')),
 poll_open boolean not null default true,
 members_enabled boolean not null default false
);
create table ch_trial.family(
 id uuid primary key default gen_random_uuid(),
 room boolean not null default true references ch_trial.room(id) on delete cascade,
 vote smallint check(vote in (1,2)),
 payment text not null default 'open' check(payment in ('open','pending','confirmed'))
);
create table ch_trial.device(
 fingerprint text primary key check(fingerprint ~ '^[0-9a-f]{64}$'),
 family uuid not null references ch_trial.family(id) on delete cascade,
 seen boolean not null default false
);
alter table ch_trial.room enable row level security;
alter table ch_trial.family enable row level security;
alter table ch_trial.device enable row level security;
revoke all on all tables in schema ch_trial from anon, authenticated, public;
grant select,insert,update,delete on all tables in schema ch_trial to service_role;
create function public.ch_trial_action(actor text, op text, arg text default '', target text default '')
returns jsonb language plpgsql security invoker set search_path='' as $$
declare
 c ch_trial.room%rowtype;
 leader boolean;
 fid uuid;
 f ch_trial.family%rowtype;
 who text;
 result jsonb;
begin
 if actor is null or actor !~ '^[0-9a-f]{64}$' or op is null or arg is null or target is null then raise exception 'invalid'; end if;
 select * into c from ch_trial.room where id for update;
 if not found or c.expires <= clock_timestamp() then return '{"role":"guest"}'; end if;
 leader:=actor=c.owner_hash;
 select family into fid from ch_trial.device where fingerprint=actor;
 if not leader and fid is null then return '{"role":"guest"}'; end if;
 if op='status' then null;
 elsif leader then
   case op
   when 'notice' then
     update ch_trial.room set notice=arg where id;
     update ch_trial.device set seen=false;
   when 'toggle' then update ch_trial.room set poll_open=not poll_open where id;
   when 'add','link' then
     if not c.members_enabled or arg=actor or arg !~ '^[0-9a-f]{64}$' then raise exception 'blocked'; end if;
     if op='add' then
       if (select count(*) from ch_trial.family)>=12 then raise exception 'full'; end if;
       insert into ch_trial.family default values returning id into fid;
     else
       select id into strict fid from ch_trial.family where id=target::uuid;
       if (select count(*) from ch_trial.device where family=fid)>=2 then raise exception 'full'; end if;
     end if;
     insert into ch_trial.device(fingerprint,family) values(arg,fid);
   when 'remove' then
     delete from ch_trial.family where id=arg::uuid;
   when 'unlink' then
     delete from ch_trial.device where family=target::uuid and left(fingerprint,16)=arg returning family into strict fid;
     delete from ch_trial.family where id=fid and not exists(select 1 from ch_trial.device where family=fid);
   when 'confirm','reject' then
     update ch_trial.family set payment=case when op='confirm' then 'confirmed' else 'open' end where id=arg::uuid and payment='pending';
     if not found then raise exception 'payment'; end if;
   when 'close' then delete from ch_trial.room where id;return '{"role":"closed"}';
   else raise exception 'blocked';end case;
 else
   case op
   when 'read' then update ch_trial.device set seen=true where fingerprint=actor;
   when 'vote' then
     if not c.poll_open or arg not in ('1','2') then raise exception 'closed';end if;
     update ch_trial.family set vote=arg::smallint where id=fid and vote is null;
     if not found then raise exception 'voted';end if;
   when 'pay' then
     update ch_trial.family set payment='pending' where id=fid and payment='open';
     if not found then raise exception 'payment';end if;
   when 'leave' then
     delete from ch_trial.device where fingerprint=actor;
     delete from ch_trial.family where id=fid and not exists(select 1 from ch_trial.device where family=fid);
     return '{"role":"closed"}';
   else raise exception 'blocked';end case;
 end if;
 select * into c from ch_trial.room where id;
 result:=jsonb_build_object('role',case when leader then 'rep' else 'family' end,'notice',c.notice,'open',c.poll_open,'expires',c.expires);
 if leader then
   return result||jsonb_build_object('enabled',c.members_enabled,
    'votes',jsonb_build_array((select count(*) from ch_trial.family where vote=1),(select count(*) from ch_trial.family where vote=2)),
    'seen',(select count(*) from ch_trial.device where seen),
    'families',coalesce((select jsonb_agg(jsonb_build_object('id',id,'payment',payment,'devices',
      (select jsonb_agg(left(fingerprint,16) order by fingerprint) from ch_trial.device where family=x.id)) order by id)
      from ch_trial.family x),'[]'::jsonb));
 end if;
 select * into strict f from ch_trial.family where id=fid;
 return result||jsonb_build_object('family',left(fid::text,8),'vote',f.vote,'payment',f.payment,
   'seen',(select seen from ch_trial.device where fingerprint=actor));
end $$;
revoke all on function public.ch_trial_action(text,text,text,text) from public,anon,authenticated;
grant execute on function public.ch_trial_action(text,text,text,text) to service_role;
