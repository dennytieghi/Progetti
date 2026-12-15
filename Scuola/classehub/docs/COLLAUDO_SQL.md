# Collaudo locale dei sondaggi · 15 dicembre 2026

Eseguito sul commit bfc66ce con PGlite 0.6.3, pgcrypto e identità simulate. Nessuna connessione esterna. Le nove migrazioni precedenti e la nuova funzione open_unvoted_polls sono state applicate in sequenza su un database vuoto.

| Caso | Utente u | Utente v |
| --- | --- | --- |
| abc1 aperto senza voti | visibile | visibile |
| abc2 scaduto | escluso | escluso |
| abc3 chiuso manualmente | escluso | escluso |
| abc4 già votato da u | escluso | visibile |

Tutti gli esiti attesi sono confermati. Restano da verificare la configurazione Supabase di staging, il passaggio via API e le pagine autenticate nella preview Vercel.

## Riproduzione

In una cartella temporanea vuota copiare i file SQL di supabase/migrations, installare con `npm install @electric-sql/pglite@0.6.3`, salvare il codice come test.mjs ed eseguire `node test.mjs`. Atteso PASS.

```js
import { PGlite } from '@electric-sql/pglite'
import { pgcrypto } from '@electric-sql/pglite/contrib/pgcrypto'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db = new PGlite({extensions:{pgcrypto}})
try {
await db.exec(`create schema extensions; create schema auth; create role authenticated; create role anon; create role service_role;
create table auth.users(id uuid primary key);
create function auth.uid() returns uuid language sql stable as $$ select current_setting('test.uid')::uuid $$;
grant usage on schema auth to authenticated;
alter default privileges in schema public grant select on tables to authenticated;`)
for(const f of fs.readdirSync('.').filter(f=>f.endsWith('.sql')).sort()){
 await db.exec(fs.readFileSync(f,'utf8')); console.log(f)
}
await db.exec(`insert into auth.users values(md5('u')::uuid),(md5('v')::uuid);
insert into classes(id,class_code,name,emergency_code_hash) values(md5('c')::uuid,'ABCDEF','Test','demo');
insert into memberships(user_id,class_id,role,status) select id,md5('c')::uuid,'parent','active' from auth.users;
insert into posts(id,class_id,author_id,type,slug,title) select md5(i::text)::uuid,md5('c')::uuid,md5('u')::uuid,'poll','abc'||i,'Test' from generate_series(1,4) i;
insert into polls(post_id,closes_at,closed_manually) select id,now()+case when slug='abc2' then interval '-1 day' else interval '1 day' end, slug='abc3' from posts;
insert into poll_options(id,post_id,label,ord) values(md5('o')::uuid,md5('4')::uuid,'ok',1);
insert into poll_votes(post_id,option_id,voter_hash) select post_id,md5('o')::uuid,encode(extensions.digest(md5('u')::uuid::text||':'||salt,'sha256'),'hex') from polls where post_id=md5('4')::uuid;
set role authenticated;`)
for (const [user,n] of [['u',1],['v',2]]) {
 await db.query("select set_config('test.uid',md5($1),false)",[user])
 const {rows}=await db.query("select slug from posts where id in (select public.open_unvoted_polls(array(select id from posts))) order by slug")
 console.log(rows);assert.deepEqual(rows.map(x=>x.slug),['abc1','abc4'].slice(0,n))
}
console.log('PASS')
} catch(e){console.error(e.message,e.detail,e.position);process.exitCode=1}
await db.close()
```
