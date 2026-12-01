/* Alle Termos — Tela: painel */
/* ---------- Painel ---------- */
function pPainel(){
 const T=TERMS,now=new Date(),mes=T.filter(t=>{const d=new Date(t.criadoEm);return d.getMonth()===now.getMonth()&&d.getFullYear()===now.getFullYear()});
 const pend=T.filter(t=>t.situacao==='pendente');
 const kwh=T.reduce((a,t)=>a+(parseFloat(String((t.extras||{}).consumo_medio_kwh||(t.extras||{}).consumo_kwh||0).replace(/\./g,'').replace(',','.'))||0),0);
 const days=[...Array(14)].map((_,i)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()-13+i);return d});
 const cnt=days.map(d=>T.filter(t=>{const x=new Date(t.criadoEm);x.setHours(0,0,0,0);return +x===+d}).length);const mx=Math.max(1,...cnt);
 const dist={};T.forEach(t=>{const k=t.values.distribuidora||'Não informada';dist[k]=(dist[k]||0)+1});
 const dl=Object.entries(dist).sort((a,b)=>b[1]-a[1]).slice(0,6);const dm=Math.max(1,...dl.map(x=>x[1]));
 const hr=now.getHours();const saud=hr<12?'Bom dia':hr<18?'Boa tarde':'Boa noite';
 $('#main').innerHTML=`
 <div class="head"><div><h1>Painel</h1><p>${saud}, <b>${esc(ME.nome.split(' ')[0])}</b>${pend.length?` · <span class="pill p-warn">${pend.length} termo(s) aguardando revisão</span>`:''}</p></div>
  <button class="btn pri big" onclick="go('novo')">${IC.plus} Novo termo</button></div>
 ${isAdmin()&&(!CONFIG.alle_whatsapp||!CONFIG.alle_email)?`<div class="banner warn" style="cursor:pointer" onclick="go('config')">${IC.alert}<div>Falta configurar o WhatsApp e o e-mail de atendimento da Alle<small>Eles aparecem no quadro-resumo de todos os termos. Clique para preencher em Configurações.</small></div></div>`:''}
 <div class="grid g4">
  ${kpi('k1','Termos gerados',num(T.length),'desde o início',IC.doc)}
  ${kpi('k2','Neste mês',num(mes.length),MESES[now.getMonth()]+' de '+now.getFullYear(),IC.bolt)}
  ${kpi('k3','Pendentes de revisão',num(pend.length),'campos ilegíveis ou faltando',IC.alert)}
  ${kpi('k4','Consumo da carteira',num(Math.round(kwh))+' <small style="font-size:15px">kWh</small>','média mensal somada',IC.kwh)}
 </div>
 <div class="grid g32 mt">
  <div class="card"><h3>Termos por dia</h3><div class="cap">Últimos 14 dias</div>
   <div class="bars">${cnt.map((c,i)=>`<div class="b ${c?'':'z'}" style="height:${c?Math.max(8,c/mx*100):3}%" title="${c} termo(s)"><span>${i%2?'':days[i].toLocaleDateString('pt-BR',{day:'2-digit',month:'2-digit'})}</span></div>`).join('')}</div></div>
  <div class="card"><h3>Por distribuidora</h3><div class="cap">Onde estão os clientes</div>
   ${dl.length?dl.map(([k,v])=>`<div class="hbar"><span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(k)}</span><div class="tr"><i style="width:${v/dm*100}%"></i></div><b style="text-align:right">${v}</b></div>`).join(''):`<div class="empty">Ainda sem dados</div>`}</div>
 </div>
 <div class="card mt"><div class="row" style="justify-content:space-between"><div><h3>Últimos termos</h3><div class="cap">Clique para abrir, revisar ou baixar de novo</div></div><button class="btn sm" onclick="go('termos')">Ver todos</button></div>
  ${termTable(T.slice(0,6))}</div>`;
}
const kpi=(c,l,v,f,ic)=>`<div class="card kpi ${c}"><div class="ic">${ic}</div><div class="lbl">${l}</div><div class="val">${v}</div><div class="foot">${f}</div></div>`;
const stPill=t=>t.situacao==='completo'?'<span class="pill p-ok">Completo</span>':'<span class="pill p-warn">Pendente</span>';
function termTable(list){
 if(!list.length)return `<div class="empty">${IC.doc}<div>Nenhum termo ainda. Clique em <b>Novo termo</b> para começar.</div></div>`;
 return `<div style="overflow:auto"><table class="t"><thead><tr><th>Código</th><th>Cliente</th><th>CPF/CNPJ</th><th>Distribuidora</th><th>UC</th><th>Benefício</th><th>Criado por</th><th>Data</th><th>Status</th><th></th></tr></thead><tbody>
 ${list.map(t=>`<tr style="cursor:pointer" onclick="abrirTermo('${t.id}')"><td><span class="tag">${esc(t.codigo)}</span></td><td><b>${esc(t.values.nome_cliente||'—')}</b></td><td>${esc(t.values.cpf_cnpj||'—')}</td><td>${esc(t.values.distribuidora||'—')}</td><td>${esc(t.values.numero_uc||'—')}</td><td>${esc(t.values.percentual_beneficio||'—')}</td><td>${esc(t.criadoPor)}</td><td>${fmtData(t.criadoEm)}</td><td>${stPill(t)}</td>
 <td onclick="event.stopPropagation()" style="white-space:nowrap"><button class="btn sm" title="Baixar Termo" onclick="baixar('${t.id}','termo')">${IC.dl} Termo</button> <button class="btn sm" title="Baixar Procuração" onclick="baixar('${t.id}','procuracao')">${IC.dl} Proc.</button>${isAdmin()?` <button class="btn sm ghost danger" title="Excluir" onclick="excluirTermo('${t.id}')">${IC.trash}</button>`:''}</td></tr>`).join('')}
 </tbody></table></div>`;
}
