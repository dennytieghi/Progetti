import {PGlite} from '@electric-sql/pglite'
import fs from 'node:fs'
import assert from 'node:assert/strict'
const db=new PGlite(),a='a'.repeat(64),b='b'.repeat(64),c='c'.repeat(64),d='d'.repeat(64)
const rpc=async(actor,op='status',arg='',target='')=>(await db.query('select public.ch_trial_action($1,$2,$3,$4) as x',[actor,op,arg,target])).rows[0].x
try{
await db.exec('create role anon;create role authenticated;create role service_role bypassrls;')
await db.exec(fs.readFileSync('Scuola/classehub/supabase/migrations/202612170001_closed_trial.sql','utf8'))
await db.query('insert into ch_trial.room(owner_hash) values($1)',[a])
for(const role of ['anon','authenticated']){await db.exec('set role '+role);await assert.rejects(rpc(a));await db.exec('reset role')}
await db.exec('set role service_role')
assert.equal((await rpc(a)).role,'rep');assert.equal((await rpc(b)).role,'guest');await assert.rejects(rpc(a,'add',b))
await db.exec('update ch_trial.room set members_enabled=true')
const fid=(await rpc(a,'add',b)).families[0].id
await rpc(a,'link',c,fid);await rpc(a,'add',d)
await assert.rejects(rpc(a,'add',d));await assert.rejects(rpc(a,'link',d,fid));await assert.rejects(rpc(b,'notice','trip'))
assert.equal((await rpc(b,'read')).seen,true);assert.equal((await rpc(c)).seen,false)
await rpc(a,'notice','trip');assert.equal((await rpc(b)).seen,false);await assert.rejects(rpc(a,'notice','other'))
await rpc(b,'vote','1');await assert.rejects(rpc(c,'vote','2'));assert.equal((await rpc(c)).vote,1);assert.equal((await rpc(d)).vote,null)
await rpc(a,'toggle');await assert.rejects(rpc(d,'vote','2'));await rpc(a,'toggle');await rpc(d,'vote','2');assert.deepEqual((await rpc(a)).votes,[1,1])
await rpc(c,'pay');await assert.rejects(rpc(b,'pay'));await rpc(a,'confirm',fid);assert.equal((await rpc(b)).payment,'confirmed');assert.equal((await rpc(d)).payment,'open')
assert.equal('families' in await rpc(d),false)
await rpc(a,'unlink',b.slice(0,16),fid);assert.equal((await rpc(b)).role,'guest');await rpc(c,'leave');assert.equal((await rpc(a)).families.length,1)
await db.exec("update ch_trial.room set expires=now()-interval '1 hour'");assert.equal((await rpc(d)).role,'guest')
await db.exec("update ch_trial.room set expires=now()+interval '1 hour'");await rpc(a,'close')
assert.equal((await db.query('select count(*)::int as n from ch_trial.device')).rows[0].n,0)
console.log('PASS roles, pairing, invite gate, link, family separation, individual reads, vote, close poll, fees, device revocation, exit, expiry and purge')
}catch(e){console.error(e.message,e.position,e.where);process.exitCode=1}finally{await db.close()}
