/* Alle Termos — Conexão com o Supabase (login, banco de dados e funções do servidor). Sem bibliotecas externas. */
/* ======================= NUVEM (Supabase) ======================= */
const SB_URL='https://qxxmugkuenukbhgisnig.supabase.co';
const SB_KEY='sb_publishable_qczevnFDQNqTTFLqymRn-w_7oddDpWt';
const SKEY='alle_sb_sessao';
let SES=null;try{SES=JSON.parse(localStorage.getItem(SKEY))}catch(e){}
let TERMS=[],PROFILES=[],LOGS=[],CONFIG={percentual_padrao:'15%',templates:{}},IA_OK=null;
function setSes(s){SES=s;try{s?localStorage.setItem(SKEY,JSON.stringify(s)):localStorage.removeItem(SKEY)}catch(e){}}
async function authApi(path,body){
 let r;try{r=await fetch(SB_URL+'/auth/v1/'+path,{method:'POST',headers:{apikey:SB_KEY,'content-type':'application/json'},body:JSON.stringify(body)})}catch(e){throw new Error('Sem conexão com a internet.')}
 const j=await r.json().catch(()=>({}));
 if(!r.ok)throw new Error(/invalid login|invalid_credentials|invalid_grant/i.test(JSON.stringify(j))?'E-mail ou senha incorretos.':(j.error_description||j.msg||j.message||'Erro de login'));
 return {access_token:j.access_token,refresh_token:j.refresh_token,expires_at:Date.now()/1000+(j.expires_in||3600),user:j.user};
}
async function token(){
 if(!SES)throw new Error('Sessão expirada. Entre de novo.');
 if(SES.expires_at-60<Date.now()/1000){try{setSes(await authApi('token?grant_type=refresh_token',{refresh_token:SES.refresh_token}))}catch(e){setSes(null);ME=null;render();throw new Error('Sessão expirada. Entre de novo.')}}
 return SES.access_token;
}
async function rest(path,{method='GET',body,prefer}={}){
 const h={apikey:SB_KEY,Authorization:'Bearer '+await token(),'content-type':'application/json'};if(prefer)h.Prefer=prefer;
 let r;try{r=await fetch(SB_URL+'/rest/v1/'+path,{method,headers:h,body:body?JSON.stringify(body):undefined})}catch(e){throw new Error('Sem conexão com a internet.')}
 if(!r.ok){const j=await r.json().catch(()=>({}));throw new Error(j.message||('Erro '+r.status))}
 return r.status===204?null:r.json().catch(()=>null);
}
async function fn(name,body,anon){
 const h={apikey:SB_KEY,'content-type':'application/json'};h.Authorization='Bearer '+(anon?SB_KEY:await token());
 let r;try{r=await fetch(SB_URL+'/functions/v1/'+name,{method:'POST',headers:h,body:JSON.stringify(body||{})})}catch(e){throw new Error('Sem conexão com o servidor.')}
 const j=await r.json().catch(()=>({}));if(!r.ok){const e=new Error(j.error||j.message||('Erro '+r.status));e.code=j.error;e.status=r.status;throw e}return j;
}
const rowToTerm=r=>Object.assign({values:{},status:{},obs:{},extras:{},avisos:[],src:{},empresa:false},r.dados||{},{id:r.id,codigo:r.codigo,situacao:r.situacao,criadoPor:r.criado_por_nome||'—',criadoEm:Date.parse(r.created_at),atualizadoEm:Date.parse(r.updated_at),atualizadoPor:r.atualizado_por_nome});
async function loadMe(){
 const uidv=SES&&SES.user&&SES.user.id;if(!uidv){ME=null;return}
 const p=await rest('profiles?id=eq.'+uidv+'&select=*');ME=p&&p[0]?p[0]:null;
}
async function sync(what=['terms']){
 const jobs=[];
 if(what.includes('terms'))jobs.push(rest('termos?select=id,codigo,dados,situacao,criado_por_nome,atualizado_por_nome,created_at,updated_at&order=created_at.desc&limit=2000').then(r=>TERMS=(r||[]).map(rowToTerm)));
 if(what.includes('profiles'))jobs.push(rest('profiles?select=*&order=created_at.asc').then(r=>PROFILES=r||[]));
 if(what.includes('config'))jobs.push(rest('config?id=eq.1&select=*').then(r=>{if(r&&r[0])CONFIG=r[0];Object.keys(TPLCACHE).forEach(k=>delete TPLCACHE[k])}));
 if(what.includes('logs'))jobs.push(rest('atividades?select=*&order=at.desc&limit=300').then(r=>LOGS=r||[]));
 await Promise.all(jobs);
}
function log(acao,detalhe=''){if(!ME)return;rest('atividades',{method:'POST',body:{user_id:ME.id,user_nome:ME.nome,acao,detalhe:String(detalhe||'')}}).catch(()=>{})}
