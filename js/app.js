/* Alle Termos — Estado do app, menu lateral e navegação entre as telas. */
/* ======================= ESTADO ======================= */
let ME=null,PAGE='painel',DRAFT=null,FILTER={q:'',st:'todos'},BOOTING=true;
function newDraft(){return{id:null,step:1,files:{cnh:[],fatura:[]},empresa:false,
 values:{percentual_beneficio:CONFIG.percentual_padrao||'15%',data_assinatura:hojeExtenso()},status:{},obs:{},extras:{},avisos:[],src:{},tab:'termo'}}
const isAdmin=()=>ME&&ME.perfil==='admin'&&ME.status==='ativo';
/* ======================= RENDER ======================= */
function render(){
 if(BOOTING&&SES){$('#app').innerHTML=`<div class="auth"><div class="loading" style="position:static;background:none"><img src="${BOLT}" style="width:54px;animation:pulse 1s infinite"></div></div>`;return}
 if(!ME||ME.status!=='ativo')return renderAuth();
 const pend=TERMS.filter(t=>t.situacao==='pendente').length,upend=PROFILES.filter(u=>u.status==='pendente').length;
 const nav=(id,ic,txt,badge)=>`<button class="${PAGE===id?'on':''}" onclick="go('${id}')">${IC[ic]}<span>${txt}</span>${badge?`<span class="badge">${badge}</span>`:''}</button>`;
 $('#app').innerHTML=`<div class="shell">
 <aside class="side">
  <div class="brand"><img src="${LOGO_WHITE}" alt="Alle Energia"><small>GERADOR DE TERMOS DE ADESÃO</small></div>
  <nav class="nav">
   ${nav('painel','home','Painel')}
   ${nav('novo','plus','Novo termo')}
   ${nav('termos','doc','Termos salvos',pend?pend+' pend.':'')}
   ${isAdmin()?`<div class="sec">Administração</div>${nav('usuarios','users','Usuários',upend?upend+' novo':'')}${nav('config','gear','Configurações')}${nav('log','clock','Atividades')}`:''}
  </nav>
  <div class="usercard"><div class="band"></div>
   <div class="in"><div class="avatar">${esc(ini(ME.nome))}</div><div class="nm">Logado como<b>${esc(ME.nome)}</b>${ME.perfil==='admin'?'Administrador':'Funcionário'}</div></div>
   <button class="out" onclick="logout()">Sair</button></div>
 </aside>
 <main class="main" id="main"></main></div>`;
 ({painel:pPainel,novo:pNovo,termos:pTermos,usuarios:pUsuarios,config:pConfig,log:pLog}[PAGE]||pPainel)();
}
const ini=n=>String(n||'?').trim().split(/\s+/).map(s=>s[0]).slice(0,2).join('').toUpperCase();
const SYNCS={painel:['terms','config'],termos:['terms'],usuarios:['profiles','terms'],log:['logs','profiles'],config:['config'],novo:[]};
async function go(p){if(p==='novo'&&(!DRAFT||DRAFT.id))DRAFT=newDraft();PAGE=p;render();window.scrollTo(0,0);
 const w=SYNCS[p]||[];if(w.length){try{await sync(w);if(PAGE===p)render()}catch(e){toast(e.message)}}}
async function refreshPage(){try{await sync(SYNCS[PAGE]||['terms']);render();toast('Atualizado')}catch(e){toast(e.message)}}
