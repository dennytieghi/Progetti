export const page = String.raw`<!doctype html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>ClasseHub · Prova privata</title>
<style nonce="NONCE_VALUE">
*{box-sizing:border-box}body{margin:0;background:#f6f6fc;color:#202043;font:16px/1.5 system-ui,sans-serif}
main{width:min(100% - 32px,560px);margin:0 auto 50px}header{display:flex;align-items:center;gap:10px;padding:24px 0;font-size:21px;letter-spacing:-.7px}
header span{margin-left:auto;background:#e6e4ff;color:#4437af;font-size:13px;font-weight:650;letter-spacing:0;border-radius:20px;padding:6px 12px}
section,details{background:white;border:1px solid #e4e3ef;padding:clamp(18px,5vw,28px);border-radius:24px;margin-bottom:16px;box-shadow:0 6px 24px #24225306}
h1,h2{line-height:1.16;letter-spacing:-.04em;margin:8px 0 14px}h1{font-size:clamp(27px,6vw,36px)}h2{font-size:22px}
p{color:#515270;margin:10px 0 16px}small{font-weight:750;color:#5045be;text-transform:uppercase;letter-spacing:1px}
button,input,textarea,a{font:inherit;width:100%;padding:13px;margin:5px 0;border-radius:14px;border:1px solid #d6d5e7}
textarea{font:15px/1.5 monospace;resize:none;overflow-wrap:anywhere}button,a{cursor:pointer;background:#f2f1ff;color:#4438b8;border-color:transparent;font-weight:650;text-align:center;display:block;text-decoration:none}
button:hover,a:hover{filter:brightness(.95)}.primary{background:#5444d9;color:white}.danger,#error{background:#fff1f0;color:#a32936}
#error:not(:empty),.hint{padding:14px;border-radius:14px}.hint{background:#e3f7ef;color:#185949;font-size:15px}
summary{cursor:pointer;font-weight:650}details{font-size:14px}button:disabled{opacity:.6}svg{display:block}.hero{background:#eeedff;border-radius:18px;margin-bottom:22px;width:100%;height:130px}
</style></head>
<body><main><header><svg width="38" height="38" viewBox="0 0 40 40" aria-hidden="true"><rect width="40" height="40" rx="13" fill="#5546da"/><path d="M10 10h20v16H18l-7 6v-6h-1z" fill="white"/><path d="m15 18 4 4 7-8" stroke="#5546da" stroke-width="3" fill="none"/></svg><strong>ClasseHub</strong><span>Prova privata</span></header>
<p id="error" role="alert"></p><div id="view" aria-live="polite">Verifico l’accesso…</div>
<details><summary>Dati e durata della prova</summary>
<p>Solo adulti. Usa un dispositivo personale. Non inserire dati reali di alunni o famiglie. Gli avvisi sono predefiniti e le quote simulate.</p>
<p>Quando richiedi il codice, un cookie tecnico conserva la chiave di accesso per 7 giorni su questo browser. Se cancelli il cookie perdi l’accesso. Il codice pubblico è un identificativo pseudonimo.</p>
<p>La stanza scade 7 giorni dopo l’attivazione. I codici associati, le letture, i voti e le quote vengono eliminati dal database attivo entro il successivo ciclo orario. Il rappresentante può chiudere la stanza prima.</p>
<p>Vercel e Supabase possono trattare dati tecnici come l’indirizzo IP. I tempi indicati per la stanza non riguardano log e backup.</p></details>
<noscript>Attiva JavaScript per accedere.</noscript></main>
<script nonce="NONCE_VALUE">
const view=document.querySelector('#view'),error=document.querySelector('#error');
const notices={meeting:'Riunione di prova venerdì alle 18',materials:'Per il laboratorio servono fogli e matite',trip:'Uscita di prova • ritrovo alle 9'};
const pay={open:'Da simulare',pending:'In attesa di conferma',confirmed:'Simulazione confermata'};
const options=['Martedì','Giovedì'];
let busy=false,box;
function el(tag,text,cls,parent=box){
 const n=document.createElement(tag);n.textContent=text;if(cls)n.className=cls;parent.append(n);return n
}
function card(label,title,first=false){
 box=el('section','','',view);el('small',label);el(first?'h1':'h2',title)
}
function btn(label,fn,cls){const b=el('button',label,cls);b.onclick=fn;return b}
function act(label,op,arg='',target='',cls='',ask=''){
 btn(label,()=>{if(!ask||confirm(ask))run(op,arg,target)},cls)
}
function fail(msg){error.textContent=msg;error.scrollIntoView()}
async function run(op='status',arg='',target=''){
 if(busy)return;busy=true;error.textContent='';
 view.querySelectorAll('button').forEach(b=>b.disabled=true);
 try{
 const r=await fetch('/pilota',{method:'POST',headers:{'Content-Type':'application/json','X-CH':'test'},body:JSON.stringify({op,arg,target})});
 if(!r.ok)throw Error(r.status);
 const data=await r.json();render(data);
 }catch(e){
 if(!view.querySelector('button')){view.replaceChildren();card('Accesso','Connessione interrotta',true);act('Riprova','status')}
 fail(e.message==='409'?'Operazione non disponibile. Aggiorna lo stato e verifica il codice.':'Servizio non raggiungibile. Verifica lo stato prima di riprovare.')
 }finally{busy=false;view.querySelectorAll('button').forEach(b=>b.disabled=false)}
}
function render(s){
 view.replaceChildren();
 if(s.role==='start'||s.role==='closed'){
 card('Collaudo personale','La tua classe di prova',true);
 box.insertAdjacentHTML('afterbegin','<svg class="hero" viewBox="0 0 330 140" aria-hidden="true"><circle cx="185" cy="68" r="61" fill="#d9d5ff"/><g transform="rotate(-9 160 70)"><rect x="85" y="23" width="147" height="96" rx="14" fill="#5546da"/><rect x="95" y="20" width="137" height="92" rx="12" fill="white"/><path d="M118 45h84M118 62h65M118 79h42" stroke="#b3aaff" stroke-width="7" stroke-linecap="round"/></g><circle cx="225" cy="87" r="31" fill="#98edc8"/><path d="m211 86 10 10 18-21M62 47l-11-6M69 34l-4-10M262 45l9-10" fill="none" stroke="#232148" stroke-width="5" stroke-linecap="round"/></svg>');
 if(s.role==='closed')el('p','Accesso terminato.','hint');
 el('p','Prova avvisi, sondaggi e quote simulate. Per ora il collaudo è riservato al gestore adulto. Non invitare famiglie o minori.');
 el('p','Il codice identifica questo browser. Per accedere serve l’approvazione. La chiave resta in un cookie tecnico per 7 giorni.','hint');
 act('Genera codice di abbinamento','pair','','','primary');
 const a=el('a','Esplora la demo con dati fittizi');a.href='/prova.html';return
 }
 if(s.role==='guest'){
 card('In attesa di approvazione','Codice pubblico',true);
 el('p','Comunica solo questo codice a chi attiva la prova. Poi torna qui nello stesso browser e verifica l’accesso.');
 const t=el('textarea','');t.value=s.pair;t.readOnly=true;t.rows=4;t.setAttribute('aria-label','Codice pubblico');
 const copy=btn('Copia codice',async()=>{try{await navigator.clipboard.writeText(s.pair);copy.textContent='Codice copiato'}catch{t.select();copy.textContent='Usa Copia sul testo selezionato'}});
 act('Verifica accesso','status','','','primary');act('Dimentica questo browser','forget','','','danger','Perderai il codice e ogni accesso associato. Continuare?');return
 }
 const rep=s.role==='rep';
 card(rep?'Rappresentante':'Famiglia '+s.family,'Classe di prova',true);
 el('p','Scadenza '+new Date(s.expires).toLocaleString('it-IT'));
 if(rep&&!s.enabled)el('p','Collaudo personale. Gli abbinamenti con altri adulti sono disattivati.','hint');
 act('Aggiorna','status');
 card('Bacheca',notices[s.notice]);
 if(rep){
 el('p','Dispositivi che hanno letto • '+s.seen);
 for(const k in notices)if(k!==s.notice)act('Pubblica • '+notices[k],'notice',k,'','','Sostituire l’avviso e azzerare le letture?');
 }else if(!s.seen)act('Segna come letto','read','','','primary');else el('p','Hai letto questo avviso.');
 if(navigator.share)btn('Condividi avviso',async()=>{try{await navigator.share({text:'[Simulazione ClasseHub] '+notices[s.notice]})}catch(e){if(e.name!=='AbortError')fail('Condivisione non disponibile.')}});
 card(s.open?'Sondaggio aperto':'Sondaggio chiuso','Quando facciamo il laboratorio?');
 if(rep){options.forEach((v,i)=>el('p',v+' • '+s.votes[i]));act(s.open?'Chiudi sondaggio':'Riapri sondaggio','toggle')}
 else if(s.vote)el('p','Scelta della famiglia • '+options[s.vote-1]);
 else if(s.open)options.forEach((v,i)=>act(v,'vote',String(i+1),'','','Un voto per famiglia. Confermi '+v+'?'));
 if(!rep){
 card('Quota simulata',pay[s.payment]);if(s.payment==='open')act('Simula versamento','pay');
 act('Scollega dispositivo','leave','','','danger','Se è l’ultimo dispositivo saranno eliminati anche i dati della famiglia. Procedere?');return
 }
 if(s.enabled){
 card('Solo adulti','Abbina un dispositivo');
 el('p','Verifica di persona a chi appartiene il codice prima di approvarlo.');
 const field=el('input','');field.placeholder='Codice pubblico di 64 caratteri';field.maxLength=64;
 function add(id=''){const code=field.value.trim();if(!/^[a-f0-9]{64}$/.test(code))return fail('Controlla il codice pubblico.');if(confirm('Hai verificato l’identità dell’adulto?'))run(id?'link':'add',code,id)}
 if(s.families.length<12)btn('Crea famiglia di prova',()=>add(),'primary');
 for(const f of s.families){
 card('Famiglia '+f.id.slice(0,8),pay[f.payment]);
 if(f.payment==='pending'){act('Conferma quota simulata','confirm',f.id);act('Rifiuta','reject',f.id)}
 if(f.devices.length<2)btn('Abbina secondo dispositivo',()=>add(f.id));
 for(const d of f.devices)act('Revoca '+d,'unlink',d,f.id,'danger','Revocare il dispositivo? L’ultimo rimuove anche la famiglia.');
 act('Elimina famiglia','remove',f.id,'','danger','Eliminare tutti i dati e gli accessi della famiglia?')
 }
 }
 card('Gestione','Fine della prova');act('Chiudi ed elimina la stanza','close','','','danger','Eliminare la stanza e tutti i suoi dati? Questa azione è definitiva.')
}
run()
</script></body></html>`;
