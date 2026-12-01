/* Alle Termos — Tela: configuracoes */
/* ---------- Configurações ---------- */
async function pConfig(){
 if(!isAdmin())return go('painel');
 const tplRow=async k=>{const c=(CONFIG.templates||{})[k];let keys=[];try{keys=(await getTpl(k)).keys}catch(e){}
  return `<div class="fld"><div class="top"><label>${TPL_NAMES[k]}</label>${c?'<span class="pill p-pur">Personalizado</span>':'<span class="pill p-gray">Padrão</span>'}</div>
  <div class="cap">${c?esc(c.nome)+' · enviado em '+fmtData(c.em):'Modelo original enviado pelo Flávio'} · <b>${keys.length}</b> campos: ${keys.map(x=>'<span class="tag">{{'+esc(x)+'}}</span>').join(' ')}</div>
  <div class="row mt"><button class="btn sm" onclick="trocarTpl('${k}')">${IC.up} Trocar modelo (.docx)</button><button class="btn sm" onclick="baixarTpl('${k}')">${IC.dl} Baixar atual</button>${c?`<button class="btn sm ghost danger" onclick="restaurarTpl('${k}')">Restaurar padrão</button>`:''}</div></div>`};
 $('#main').innerHTML=`<div class="head"><div><h1>Configurações</h1><p>Valem para toda a equipe, em qualquer computador</p></div></div>
 <div class="grid g2">
  <div class="card"><h3>Leitura automática (IA)</h3><div class="cap mb">Lê a CNH e a fatura e preenche o termo</div>
   <div id="iast" class="mb"><span class="pill p-gray">Verificando…</span></div>
   <div class="mb"><label class="f">Percentual de benefício padrão</label><div class="row" style="flex-wrap:nowrap"><input class="inp" id="c_pct" value="${esc(CONFIG.percentual_padrao||'15%')}" style="max-width:140px"></div></div>
   <div class="note" id="ianote"></div>
   <h3 class="mt" style="margin-top:22px">Atendimento da Alle</h3><div class="cap mb">Vai no quadro-resumo de todos os termos</div>
   <div class="grid g2"><div><label class="f">WhatsApp de atendimento</label><input class="inp" id="c_wa" placeholder="(11) 00000-0000" value="${esc(CONFIG.alle_whatsapp||'')}"></div><div><label class="f">E-mail de atendimento</label><input class="inp" id="c_em" placeholder="atendimento@alleenergia.com.br" value="${esc(CONFIG.alle_email||'')}"></div></div>
   <button class="btn pri mt" onclick="salvarCfg()">${IC.save} Salvar</button></div>
  <div class="card"><h3>Modelos de documento</h3><div class="cap">Para mudar o texto, edite o Word e envie de novo. Use <b>{{nome_do_campo}}</b> onde a informação deve entrar: campos novos aparecem sozinhos no formulário.</div>
   ${await tplRow('termo')}${await tplRow('procuracao')}</div>
 </div>`;
 checkIA();
}
async function checkIA(){
 const set=(ok)=>{IA_OK=ok;const s=$('#iast'),n=$('#ianote');if(!s)return;
  s.innerHTML=ok?'<span class="pill p-ok">Ativa: lendo documentos</span>':'<span class="pill p-warn">Desativada: falta a chave</span>';
  n.innerHTML=ok?'A chave fica guardada no servidor; os funcionários não têm acesso a ela. Cada leitura custa centavos na conta da Anthropic.':
  'Enquanto a chave não é colocada, a equipe usa <b>Preencher manualmente</b>. Para ativar:<br>1. Crie a chave em <b>console.anthropic.com</b> → API Keys (e adicione crédito).<br>2. No Supabase, projeto <b>alle-termos</b> → Edge Functions → Secrets, crie <b>ANTHROPIC_API_KEY</b> com a chave.<br>Pronto: a leitura liga sozinha, sem trocar o app.'};
 try{await fn('extrair',{content:[]});set(true)}catch(e){set(e.code!=='SEM_CHAVE'&&e.status===400)}
}
async function salvarCfg(){try{const b={percentual_padrao:$('#c_pct').value.trim()||'15%',alle_whatsapp:$('#c_wa').value.trim(),alle_email:$('#c_em').value.trim()};await rest('config?id=eq.1',{method:'PATCH',body:b});Object.assign(CONFIG,b);log('Alterou configurações',b.percentual_padrao+' · '+b.alle_whatsapp+' · '+b.alle_email);toast('Configurações salvas para toda a equipe')}catch(e){toast(e.message)}}
function trocarTpl(k){const p=$('#filepick');p.accept='.docx';p.value='';p.onchange=async()=>{const f=p.files[0];if(!f)return;
 try{const b=bytesToB64(new Uint8Array(await f.arrayBuffer()));const files=await unzip(b64ToBytes(b));if(!files.some(x=>x.name==='word/document.xml'))throw new Error('Esse arquivo não é um Word (.docx) válido.');
  const tp=Object.assign({},CONFIG.templates||{},{[k]:{b64:b,nome:f.name,em:Date.now()}});
  await rest('config?id=eq.1',{method:'PATCH',body:{templates:tp}});CONFIG.templates=tp;delete TPLCACHE[k];const t=await getTpl(k);log('Trocou modelo',TPL_NAMES[k]+' · '+f.name);
  toast(`Modelo atualizado para toda a equipe · ${t.keys.length} campos`);if(!t.keys.length)alert('Atenção: não encontrei nenhum {{campo}} nesse modelo. Se o Word dividiu o campo em partes, redigite o {{campo}} de uma vez só.');pConfig()}catch(e){toast(e.message)}};p.click()}
async function restaurarTpl(k){if(!confirm('Voltar para o modelo padrão do '+TPL_NAMES[k]+'?'))return;const tp=Object.assign({},CONFIG.templates);delete tp[k];
 try{await rest('config?id=eq.1',{method:'PATCH',body:{templates:tp}});CONFIG.templates=tp;delete TPLCACHE[k];log('Restaurou modelo padrão',TPL_NAMES[k]);pConfig()}catch(e){toast(e.message)}}
function baixarTpl(k){download((k==='termo'?'Modelo_Termo_de_Adesao':'Modelo_Procuracao')+'.docx',new Blob([b64ToBytes(tplB64(k))]))}
