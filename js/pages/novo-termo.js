/* Alle Termos — Tela: novo-termo */
/* ---------- Novo termo ---------- */
async function pNovo(){
 if(!DRAFT)DRAFT=newDraft();
 const D=DRAFT;
 const steps=`<div class="steps"><div class="s ${D.step===1?'on':'done'}"><i>${D.step===1?1:'✓'}</i>Documentos</div><div class="s ${D.step===2?'on':''}"><i>2</i>Revisar e baixar</div></div>`;
 if(D.step===1){
  const slot=(k,t,sub,ic,bg,col)=>`<div class="card docslot"><h3>${t} ${D.files[k].length?'<span class="pill p-ok ok-badge">'+D.files[k].length+' arquivo(s)</span>':''}</h3><div class="cap mb">${sub}</div>
   <div class="drop" data-k="${k}" onclick="pick('${k}')"><div class="ico" style="background:${bg};color:${col}">${ic}</div><b>Arraste aqui ou clique para enviar</b><small>Foto (JPG/PNG) ou PDF · pode mandar frente e verso</small>
   <div class="files" onclick="event.stopPropagation()">${D.files[k].map((f,i)=>`<div class="file"><div class="th" style="${f.url?`background-image:url(${f.url})`:''}">${f.url?'':'PDF'}</div><div class="nm">${esc(f.file.name)}</div><button class="x" onclick="rmFile('${k}',${i})">×</button></div>`).join('')}</div></div></div>`;
  const pct=['10%','11%','12%','13%','14%','15%'];
  $('#main').innerHTML=`<div class="head"><div><h1>Novo termo</h1><p>Envie a CNH e a fatura. A IA lê os documentos e preenche o termo e a procuração.</p></div>${steps}</div>
  <div class="grid g2">
   ${slot('cnh','1. CNH do cliente','Nome e CPF saem daqui',IC.id,'#F4EAFB','#7B00AD')}
   ${slot('fatura','2. Fatura de energia','Distribuidora, UC, endereço e consumo',IC.bolt,'#FFF1E4','#E06A00')}
  </div>
  <div class="card mt"><h3>3. Dados de contato e proposta</h3><div class="cap mb">Esses dados não estão nos documentos — preencha aqui</div>
   <div class="grid g2">
    <div><label class="f">WhatsApp do cliente</label><input class="inp" data-v="whatsapp" placeholder="(11) 90000-0000" value="${esc(D.values.whatsapp||'')}"></div>
    <div><label class="f">E-mail do cliente</label><input class="inp" data-v="email" placeholder="cliente@email.com" value="${esc(D.values.email||'')}"></div>
    <div><label class="f">Percentual de benefício da proposta</label><div class="chips" id="pct">${pct.map(p=>`<button class="chip ${D.values.percentual_beneficio===p?'on':''}" data-p="${p}">${p}</button>`).join('')}<input class="inp" style="width:90px;padding:7px 10px" data-v="percentual_beneficio" placeholder="Outro" value="${pct.includes(D.values.percentual_beneficio)?'':esc(D.values.percentual_beneficio||'')}"></div></div>
    <div><label class="f">Contato para cobrança <span style="font-weight:400;color:var(--mut)">(opcional, se diferente)</span></label><input class="inp" data-v="contato_cobranca" placeholder="Deixe em branco se for o mesmo" value="${esc(D.values.contato_cobranca||'')}"></div>
   </div>
   <div class="mt"><label class="switch"><input type="checkbox" id="emp" ${D.empresa?'checked':''}> Cliente é empresa (CNPJ)</label>
    <div id="repbox" class="${D.empresa?'':'hidden'} mt" style="max-width:520px"><label class="f">Representante legal (nome e CPF)</label><input class="inp" data-v="representante_legal" placeholder="Nome completo · CPF" value="${esc(D.values.representante_legal||'')}"></div></div>
  </div>
  <div class="row mt" style="justify-content:flex-end">
   <button class="btn" onclick="manual()">Preencher manualmente</button>
   <button class="btn org big" onclick="ler()">${IC.bolt} Ler documentos e preencher</button>
  </div>`;
  document.querySelectorAll('[data-v]').forEach(i=>i.oninput=()=>{D.values[i.dataset.v]=i.value;if(i.dataset.v==='percentual_beneficio')document.querySelectorAll('#pct .chip').forEach(c=>c.classList.remove('on'))});
  document.querySelectorAll('#pct .chip').forEach(c=>c.onclick=()=>{D.values.percentual_beneficio=c.dataset.p;pNovo()});
  $('#emp').onchange=e=>{D.empresa=e.target.checked;$('#repbox').classList.toggle('hidden',!D.empresa)};
  document.querySelectorAll('.drop').forEach(d=>{
   d.ondragover=e=>{e.preventDefault();d.classList.add('over')};d.ondragleave=()=>d.classList.remove('over');
   d.ondrop=e=>{e.preventDefault();d.classList.remove('over');addFiles(d.dataset.k,e.dataTransfer.files)}});
  return;
 }
 /* ---- passo 2: revisão ---- */
 const fields=await allFields();D._fields=fields;
 const nRev=fields.filter(f=>D.status[f.k]==='revisar').length,nFal=fields.filter(f=>D.status[f.k]==='faltando').length;
 const src={CNH:'p-pur',Fatura:'p-pur',Manual:'p-gray',Auto:'p-gray'};
 $('#main').innerHTML=`<div class="head"><div><h1>${(D.editing?'Editar termo ':'Revisar termo ')+esc((TERMS.find(t=>t.id===D.id)||{}).codigo||'')}</h1><p>Confira os campos destacados. O que você corrigir aqui vai direto para o documento.</p></div>${steps}</div>
 <div id="bn"></div>
 <div class="review">
  <div>
   <div class="card"><h3>Dados do termo</h3><div class="cap">Amarelo = conferir · Vermelho = faltando (preencher à mão)</div>
    <div id="flds">${fields.map(f=>`<div class="fld" id="fld_${f.k}"><div class="top"><label for="in_${f.k}">${esc(f.label)}</label><span class="tag">${((D.src||{})[f.k]||f.src).toUpperCase()}</span><span class="stp"></span></div>
     ${f.k==='endereco_completo'?`<textarea class="inp" rows="2" id="in_${f.k}" data-k="${f.k}">${esc(D.values[f.k]||'')}</textarea>`:`<input class="inp" id="in_${f.k}" data-k="${f.k}" value="${esc(D.values[f.k]||'')}">`}
     <div class="obs">${esc(D.obs[f.k]||'')}</div></div>`).join('')}</div></div>
   <div class="card mt"><h3>Informações extras da fatura</h3><div class="cap mb">Não entram no termo, mas ficam salvas no histórico</div>
    <div class="extras">${EXTRAS.map(([k,l])=>`<div><small>${l}</small><b>${esc(D.extras[k]||'—')}</b>${k==='conta_contrato'&&D.extras[k]&&D.extras[k]!==D.values.numero_uc?` <button class="btn sm ghost" style="padding:2px 6px" onclick="usarCC()">usar como UC</button>`:''}</div>`).join('')}</div>
    ${D.avisos.length?`<div class="mt"><b style="font-size:13px">Avisos da leitura</b><ul class="avisos">${D.avisos.map(a=>`<li>${esc(a)}</li>`).join('')}</ul></div>`:''}
   </div>
  </div>
  <div class="prevwrap"><div class="tabs">${['termo','procuracao'].map(k=>`<button class="chip ${D.tab===k?'on':''}" onclick="DRAFT.tab='${k}';pNovo()">${TPL_NAMES[k]}</button>`).join('')}</div>
   <div class="paper" id="paper">Carregando modelo…</div></div>
 </div>
 <div class="actionbar"><div class="info" id="abinfo"></div>
  ${D.editing?`<button class="btn" onclick="go('termos')">${IC.back} Termos</button>`:`<button class="btn" onclick="DRAFT.step=1;pNovo()">${IC.back} Voltar</button>`}
  <button class="btn" onclick="salvar()">${IC.save} Salvar</button>
  <button class="btn" onclick="imprimir()">${IC.printer} PDF</button>
  <button class="btn" onclick="baixarDraft('procuracao')">${IC.dl} Procuração .docx</button>
  <button class="btn" onclick="baixarDraft('termo')">${IC.dl} Termo .docx</button>
  <button class="btn org" onclick="clicksign()">${IC.check} Pronto p/ ClickSign</button>
 </div>`;
 document.querySelectorAll('#flds [data-k]').forEach(i=>i.oninput=()=>{const k=i.dataset.k;D.values[k]=i.value;D.status[k]=i.value.trim()?'ok':(isOpt(k)?'ok':'faltando');D.obs[k]='';$('#fld_'+k+' .obs').textContent='';refresh()});
 await drawPaper();refresh();
}
const isOpt=k=>{const f=FIELDS.find(x=>x.k===k);return f&&f.opt};
function refresh(){
 const D=DRAFT,fields=D._fields||[];
 fields.forEach(f=>{const st=D.status[f.k]||(D.values[f.k]?'ok':'faltando');D.status[f.k]=st;const el=$('#fld_'+f.k);if(!el)return;
  el.className='fld '+st;el.querySelector('.stp').innerHTML=st==='ok'?'<span class="pill p-ok">OK</span>':st==='revisar'?`<span class="pill p-warn">Conferir</span> <button class="btn sm" onclick="conferi('${f.k}')">${IC.check} Conferi</button>`:'<span class="pill p-bad">Faltando</span>'});
 const nRev=fields.filter(f=>D.status[f.k]==='revisar').length,nFal=fields.filter(f=>D.status[f.k]==='faltando').length;
 $('#bn').innerHTML=(nRev+nFal)?`<div class="banner warn">${IC.alert}<div>${nFal?nFal+' campo(s) faltando':''}${nFal&&nRev?' · ':''}${nRev?nRev+' campo(s) para conferir':''}<small>${nFal?'Faltando: '+fields.filter(f=>D.status[f.k]==='faltando').map(f=>f.label).join(', ')+'. Preencha à mão ou baixe assim — vai marcado em amarelo no Word.':'Confira com o documento original e clique em “Conferi”.'}</small></div></div>`
  :`<div class="banner ok">${IC.check}<div>Tudo preenchido e conferido<small>Pode baixar o Termo e a Procuração.</small></div></div>`;
 $('#abinfo').innerHTML=(nRev+nFal)?`<b>${nRev+nFal}</b> pendência(s) — sairão destacadas em amarelo`:`<b>Pronto</b> para baixar`;
 const FV=fullVals(D.values),FS=fullSt(D.status);document.querySelectorAll('#paper .ph').forEach(s=>{const k=s.dataset.f,v=(FV[k]||'').trim(),st=FS[k]||'faltando';
  s.className='ph '+(v?st:'faltando');s.textContent=v||('[PREENCHER: '+fieldLabel(k)+']');s.onclick=()=>{const i=$('#in_'+k);if(i){i.focus();i.scrollIntoView({block:'center',behavior:'smooth'})}}});
}
async function drawPaper(){try{const t=await getTpl(DRAFT.tab);$('#paper').innerHTML=`<img class="dlogo" src="${LOGO_COLOR}">`+t.html.replace(/^<table>[\s\S]*?<\/table>/,m=>/Logo|Versão|Vers/.test(m)||!/ph/.test(m)?`<div style="color:#6f6880;font-family:Inter,Arial;font-size:12px;margin-bottom:14px">${m.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}</div>`:m)}catch(e){$('#paper').innerHTML='<div class="err">'+esc(e.message)+'</div>'}}
function conferi(k){DRAFT.status[k]='ok';DRAFT.obs[k]='';const o=$('#fld_'+k+' .obs');if(o)o.textContent='';refresh()}
function usarCC(){DRAFT.values.numero_uc=DRAFT.extras.conta_contrato;DRAFT.status.numero_uc='ok';pNovo()}
function pick(k){const p=$('#filepick');p.accept='image/*,application/pdf';p.value='';p.onchange=()=>addFiles(k,p.files);p.click()}
function addFiles(k,list){for(const f of list){if(!/^image\/|pdf/.test(f.type)&&!/\.(pdf|jpe?g|png|webp|heic)$/i.test(f.name)){toast('Formato não suportado: '+f.name);continue}
 DRAFT.files[k].push({file:f,url:f.type.startsWith('image/')?URL.createObjectURL(f):''})}pNovo()}
function rmFile(k,i){DRAFT.files[k].splice(i,1);pNovo()}
function baseValues(){const v=DRAFT.values;if(!DRAFT.empresa)v.representante_legal='Não se aplica (pessoa física)';
 if(!(v.contato_cobranca||'').trim())v.contato_cobranca='Mesmo WhatsApp e e-mail acima';if(!v.data_assinatura)v.data_assinatura=hojeExtenso();
 FIELDS.forEach(f=>{if(!DRAFT.status[f.k]||DRAFT.status[f.k]!=='revisar')DRAFT.status[f.k]=(v[f.k]||'').trim()?'ok':'faltando'})}
async function manual(){baseValues();DRAFT.step=2;await pNovo();await salvar(true);pNovo()}
async function ler(){
 const D=DRAFT;if(!D.files.cnh.length&&!D.files.fatura.length)return toast('Envie pelo menos a CNH ou a fatura.');
 const ov=document.createElement('div');ov.className='loading';ov.innerHTML=`<div class="box"><img src="${BOLT}"><b>Lendo os documentos…</b><small>CNH e fatura · leva uns 10 a 30 segundos</small></div>`;document.body.appendChild(ov);
 try{
  const r=await extrair(D.files.cnh.map(f=>f.file),D.files.fatura.map(f=>f.file));const c=r.campos||{};
  D.empresa=r.tipo_cliente==='PJ';D.src=D.empresa?{nome_cliente:'Fatura',cpf_cnpj:'Fatura',representante_legal:'CNH'}:{};
  const map={nome_cliente:'nome_cliente',cpf_cnpj:'cpf_cnpj',endereco_completo:'endereco_completo',numero_uc:'numero_uc',distribuidora:'distribuidora',cidade:'cidade'};
  if(D.empresa)map.representante_legal='representante_legal';
  for(const [k,src] of Object.entries(map)){const x=c[src]||{};const v=x.valor==null?'':String(x.valor).trim();
   D.values[k]=v;D.status[k]=!v?'faltando':(x.confianca==='alta'?'ok':'revisar');D.obs[k]=!v?(x.obs||'Não encontrado/ilegível no documento — preencha à mão.'):(x.obs||(x.confianca!=='alta'?'Leitura com baixa certeza — confira.':''))}
  if(!D.values.numero_uc&&c.conta_contrato&&c.conta_contrato.valor){D.values.numero_uc=String(c.conta_contrato.valor);D.status.numero_uc='revisar';D.obs.numero_uc='Usei a conta contrato (nº da instalação não encontrado). Confira.'}
  EXTRAS.forEach(([k])=>{const x=c[k];D.extras[k]=x&&x.valor!=null?String(x.valor):''});
  D.avisos=r.avisos||[];
  if(!D.files.cnh.length)D.avisos.unshift('CNH não enviada: nome e CPF vieram da fatura.');
  baseValues();
  Object.keys(map).forEach(k=>{const x=c[map[k]]||{};if(D.values[k]&&x.confianca&&x.confianca!=='alta')D.status[k]='revisar';if(!D.values[k]&&!isOpt(k))D.status[k]='faltando'});
  if(D.empresa)D.avisos.unshift('Cliente é pessoa jurídica: razão social e CNPJ vêm da fatura; a pessoa da CNH entra como representante legal.');
  D.step=2;log('Leu documentos com IA',D.values.nome_cliente||'');
  await salvar(true);
 }catch(e){console.error(e);if(IA_OK!==false)toast(e.message);else{ov.remove();showModal(`<h3 style="margin:0 0 6px">Leitura automática desligada</h3><p style="color:var(--mut)">${esc(e.message)}</p><div class="row" style="justify-content:flex-end"><button class="btn" onclick="closeModal()">Fechar</button><button class="btn pri" onclick="closeModal();manual()">Preencher manualmente</button></div>`)}}finally{ov.remove()}
 pNovo();
}
function situacao(){return (DRAFT._fields||FIELDS).some(f=>['revisar','faltando'].includes(DRAFT.status[f.k]))?'pendente':'completo'}
async function salvar(silent){
 const D=DRAFT;const dados={values:{...D.values},status:{...D.status},obs:{...D.obs},extras:{...D.extras},avisos:[...D.avisos],empresa:D.empresa,src:{...(D.src||{})}};
 const sit=situacao();let row;
 try{
  if(!D.id){row=(await rest('termos',{method:'POST',prefer:'return=representation',body:{dados,situacao:sit,criado_por:ME.id,criado_por_nome:ME.nome,atualizado_por_nome:ME.nome}}))[0];
   D.id=row.id;TERMS.unshift(rowToTerm(row));log('Criou termo',row.codigo+' · '+(D.values.nome_cliente||''))}
  else{row=(await rest('termos?id=eq.'+D.id,{method:'PATCH',prefer:'return=representation',body:{dados,situacao:sit,atualizado_por_nome:ME.nome}}))[0];
   const k=TERMS.findIndex(t=>t.id===D.id);if(row){if(k>=0)TERMS[k]=rowToTerm(row);else TERMS.unshift(rowToTerm(row))}if(!silent)log('Editou termo',(row&&row.codigo)+' · '+(D.values.nome_cliente||''))}
  if(!silent){toast('Termo '+row.codigo+' salvo na nuvem');render()}
  return true;
 }catch(e){toast('Não salvou: '+e.message);return false}
}
async function clicksign(){
 if(!(await salvar(true)))return;
 try{await sync(['config'])}catch(e){}
 const fields=DRAFT._fields||FIELDS;const pend=fields.filter(f=>['revisar','faltando'].includes(DRAFT.status[f.k]));
 if(!CONFIG.alle_whatsapp||!CONFIG.alle_email){toast(isAdmin()?'Falta o WhatsApp/e-mail de atendimento da Alle em Configurações.':'O administrador precisa preencher o WhatsApp/e-mail de atendimento da Alle em Configurações.');return}
 if(pend.length){toast('Antes de enviar, resolva: '+pend.map(f=>f.label).join(', '));const i=$('#in_'+pend[0].k);if(i){i.focus();i.scrollIntoView({block:'center',behavior:'smooth'})}return}
 try{for(const k of ['termo','procuracao']){download((k==='termo'?'1_':'2_')+fileName(k,DRAFT.values),await buildDocx(k,DRAFT.values,DRAFT.status));await new Promise(r=>setTimeout(r,500))}
  const t=TERMS.find(x=>x.id===DRAFT.id);log('Gerou pacote ClickSign',t&&t.codigo);
  showModal(`<h3 style="margin:0 0 6px">Pronto para a ClickSign ✅</h3><p style="color:var(--mut);margin:0 0 14px">Baixei os 2 arquivos, já preenchidos e conferidos:</p>
   <div class="note mb"><b>1_${esc(fileName('termo',DRAFT.values))}</b><br><b>2_${esc(fileName('procuracao',DRAFT.values))}</b></div>
   <ol style="margin:0 0 16px;padding-left:20px;line-height:1.8"><li>Na ClickSign, clique em <b>Novo envelope</b>.</li><li>Arraste os <b>2 arquivos</b> (a ClickSign aceita Word).</li><li>Adicione o signatário: <b>${esc(DRAFT.values.nome_cliente||'cliente')}</b>${DRAFT.values.email?' · '+esc(DRAFT.values.email):''}${DRAFT.values.whatsapp?' · '+esc(DRAFT.values.whatsapp):''}${DRAFT.empresa&&DRAFT.values.representante_legal?'<br><small>Quem assina pela empresa: '+esc(DRAFT.values.representante_legal)+'</small>':''}</li><li>Envie. Uma assinatura vale para os dois documentos.</li></ol>
   <div class="row" style="justify-content:flex-end"><a class="btn" href="https://app.clicksign.com" target="_blank" rel="noopener">Abrir ClickSign</a><button class="btn pri" onclick="closeModal()">Ok</button></div>`);
 }catch(e){toast(e.message)}
}
function showModal(h){closeModal();const d=document.createElement('div');d.id='modal';d.className='modal';d.innerHTML=`<div class="box" style="width:min(520px,92vw);text-align:left">${h}</div>`;d.onclick=e=>{if(e.target===d)closeModal()};document.body.appendChild(d)}
function closeModal(){const m=$('#modal');if(m)m.remove()}
async function baixarDraft(k){if(!(await salvar(true)))return;try{download(fileName(k,DRAFT.values),await buildDocx(k,DRAFT.values,DRAFT.status));toast(TPL_NAMES[k]+' baixado');log('Baixou '+TPL_NAMES[k],(TERMS.find(t=>t.id===DRAFT.id)||{}).codigo)}catch(e){toast(e.message)}}
async function imprimir(){
 if(!(await salvar(true)))return;
 const docs=[];for(const k of ['termo','procuracao']){const t=await getTpl(k);docs.push(t.html)}
 const FV=fullVals(DRAFT.values),FS=fullSt(DRAFT.status);const fill=h=>h.replace(/<span class="ph" data-f="(\w+)"><\/span>/g,(m,k)=>{const v=(FV[k]||'').trim(),st=FS[k];return v?(st==='revisar'?`<mark>${esc(v)}</mark>`:esc(v)):`<mark>[PREENCHER: ${esc(fieldLabel(k))}]</mark>`});
 const head=h=>h.replace(/^<table>[\s\S]*?<\/table>/,m=>!/ph/.test(m)?`<div class="hd"><img src="${LOGO_COLOR}"><span>${m.replace(/<[^>]+>/g,' ').replace(/\s+/g,' ').trim()}</span></div>`:m);
 const html=`<!DOCTYPE html><html><head><meta charset="utf-8"><title>${esc(fileName('termo',DRAFT.values).replace('.docx',''))}</title><style>
 @page{size:A4;margin:18mm 18mm}body{font-family:Arial,Helvetica,sans-serif;font-size:10.5pt;line-height:1.45;color:#1b1524}
 .hd{display:flex;justify-content:space-between;align-items:center;border-bottom:2px solid #7B00AD;padding-bottom:8px;margin-bottom:14px}.hd img{height:44px}.hd span{font-size:9pt;color:#6f6880;text-align:right}
 h2{color:#7B00AD;font-size:12pt;margin:16px 0 6px}.title{font-weight:800;font-size:15pt}p{margin:0 0 7px}
 table{width:100%;border-collapse:collapse;margin:6px 0 10px;font-size:9.5pt}td{border:1px solid #CFC6D6;padding:4px 7px;vertical-align:top}
 mark{background:#FFE14D}.pb{page-break-before:always}</style></head><body>${head(fill(docs[0]))}<div class="pb"></div>${head(fill(docs[1]))}</body></html>`;
 const f=document.createElement('iframe');f.style.cssText='position:fixed;right:0;bottom:0;width:0;height:0;border:0';document.body.appendChild(f);
 f.contentDocument.open();f.contentDocument.write(html);f.contentDocument.close();
 setTimeout(()=>{f.contentWindow.focus();f.contentWindow.print();setTimeout(()=>f.remove(),2000)},400);
 toast('Na janela de impressão, escolha “Salvar como PDF”');
}
