/* Alle Termos — Tela: termos */
/* ---------- Termos salvos ---------- */
function pTermos(){
 const q=FILTER.q.toLowerCase();
 const list=TERMS.filter(t=>(FILTER.st==='todos'||t.situacao===FILTER.st)&&(!q||JSON.stringify([t.codigo,t.values,t.criadoPor]).toLowerCase().includes(q)));
 const c=s=>TERMS.filter(t=>s==='todos'||t.situacao===s).length;
 $('#main').innerHTML=`<div class="head"><div><h1>Termos salvos</h1><p>Todos os termos gerados neste aplicativo</p></div>
  <div class="row"><button class="btn" onclick="exportCSV()">${IC.dl} Planilha (CSV)</button><button class="btn pri" onclick="go('novo')">${IC.plus} Novo termo</button></div></div>
 <div class="card"><div class="row mb" style="justify-content:space-between">
  <div class="chips">${['todos','pendente','completo'].map(s=>`<button class="chip ${FILTER.st===s?'on':''}" onclick="FILTER.st='${s}';pTermos()">${{todos:'Todos',pendente:'Pendentes',completo:'Completos'}[s]} · ${c(s)}</button>`).join('')}</div>
  <div class="search">${IC.search}<input class="inp" id="q" placeholder="Buscar cliente, CPF, UC, código…" value="${esc(FILTER.q)}"></div></div>
  ${termTable(list)}</div>`;
 const qi=$('#q');qi.oninput=()=>{FILTER.q=qi.value;const p=qi.selectionStart;pTermos();const n=$('#q');n.focus();n.setSelectionRange(p,p)};
}
function exportCSV(){
 const ks=['codigo',...FIELDS.map(f=>f.k),...EXTRAS.map(e=>e[0]),'situacao','criadoPor','criadoEm'];
 const rows=[ks.join(';')].concat(TERMS.map(t=>ks.map(k=>{let v=k in t.values?t.values[k]:(t.extras||{})[k]??t[k];if(k==='criadoEm')v=fmtHora(v);return '"'+String(v??'').replace(/"/g,'""')+'"'}).join(';')));
 download('termos_alle_energia.csv',new Blob(['﻿'+rows.join('\n')],{type:'text/csv'}));
}
function abrirTermo(id){closeModal();const t=TERMS.find(x=>x.id===id);if(!t)return;
 DRAFT=Object.assign(newDraft(),JSON.parse(JSON.stringify({id:t.id,values:t.values,status:t.status,obs:t.obs||{},extras:t.extras||{},avisos:t.avisos||[],empresa:!!t.empresa,src:t.src||{}})),{step:2,editing:true,files:{cnh:[],fatura:[]}});
 PAGE='novo';render();window.scrollTo(0,0)}
async function excluirTermo(id){const t=TERMS.find(x=>x.id===id);if(!t||!confirm('Excluir o termo '+t.codigo+' de '+(t.values.nome_cliente||'')+'? Isso não pode ser desfeito.'))return;
 try{await rest('termos?id=eq.'+id,{method:'DELETE'});TERMS=TERMS.filter(x=>x.id!==id);log('Excluiu termo',t.codigo+' · '+(t.values.nome_cliente||''));render();toast('Termo excluído')}catch(e){toast(e.message)}}
async function baixar(id,k){const t=TERMS.find(x=>x.id===id);if(!t)return;
 try{download(fileName(k,t.values),await buildDocx(k,t.values,t.status||{}));log('Baixou '+TPL_NAMES[k],t.codigo)}catch(e){toast(e.message)}}
const fileName=(k,v)=>(k==='termo'?'Termo_de_Adesao_':'Procuracao_Anexo_I_')+slug(v.nome_cliente)+'.docx';
