/* Alle Termos — Tela: usuarios */
/* ---------- Usuários ---------- */
function pUsuarios(){
 if(!isAdmin())return go('painel');
 const pend=PROFILES.filter(u=>u.status==='pendente');
 const st=u=>u.status==='ativo'?'<span class="pill p-ok">Ativo</span>':u.status==='pendente'?'<span class="pill p-warn">Aguardando</span>':'<span class="pill p-bad">Bloqueado</span>';
 $('#main').innerHTML=`<div class="head"><div><h1>Usuários</h1><p>Libere quem criou conta ou crie o acesso você mesmo</p></div><button class="btn" onclick="refreshPage()">Atualizar</button></div>
 ${pend.length?`<div class="card mb" style="border-color:#F2C94C;background:#FFFCF0"><h3>${pend.length} pedido(s) de acesso</h3><div class="cap mb">Funcionários que criaram conta e esperam liberação</div>
  ${pend.map(u=>`<div class="row" style="justify-content:space-between;padding:10px 0;border-top:1px solid #F5E6B3"><div><b>${esc(u.nome)}</b> <span style="color:var(--mut)">· ${esc(u.email)} · ${fmtData(u.created_at)}</span></div><div class="row"><button class="btn sm pri" onclick="setU('${u.id}',{status:'ativo'},'Liberou acesso')">${IC.check} Liberar</button><button class="btn sm danger" onclick="delU('${u.id}')">Recusar</button></div></div>`).join('')}</div>`:''}
 <div class="grid g32">
  <div class="card"><h3>Equipe</h3><div class="cap mb">${PROFILES.length} usuário(s)</div><div style="overflow:auto">
   <table class="t"><thead><tr><th>Nome</th><th>E-mail</th><th>Perfil</th><th>Situação</th><th>Termos</th><th></th></tr></thead><tbody>
   ${PROFILES.map(u=>`<tr><td><div class="row" style="flex-wrap:nowrap"><div class="avatar" style="width:32px;height:32px;border:0;background:var(--pl);font-size:12px">${esc(ini(u.nome))}</div><b>${esc(u.nome)}</b></div></td><td>${esc(u.email)}</td>
   <td>${u.id===ME.id?'<span class="pill p-pur">Admin</span>':`<select class="inp" style="padding:5px 8px;width:auto" onchange="setU('${u.id}',{perfil:this.value},'Mudou perfil')"><option value="func" ${u.perfil==='func'?'selected':''}>Funcionário</option><option value="admin" ${u.perfil==='admin'?'selected':''}>Admin</option></select>`}</td>
   <td>${st(u)}</td><td>${TERMS.filter(t=>t.criadoPor===u.nome).length}</td>
   <td style="white-space:nowrap"><button class="btn sm" onclick="resetPw('${u.id}')">Nova senha</button>${u.id!==ME.id?(u.status==='bloqueado'||u.status==='pendente'?` <button class="btn sm" onclick="setU('${u.id}',{status:'ativo'},'Liberou acesso')">Liberar</button>`:` <button class="btn sm" onclick="setU('${u.id}',{status:'bloqueado'},'Bloqueou')">Bloquear</button>`)+` <button class="btn sm ghost danger" onclick="delU('${u.id}')">${IC.trash}</button>`:''}</td></tr>`).join('')}
   </tbody></table></div></div>
  <div class="card"><h3>Criar usuário</h3><div class="cap mb">Já entra liberado, com o e-mail e a senha que você definir</div><div id="uerr"></div>
   <div class="mb"><label class="f">Nome</label><input class="inp" id="u_nome" placeholder="Nome do funcionário"></div>
   <div class="mb"><label class="f">E-mail</label><input class="inp" id="u_email" type="email" placeholder="nome@alleenergia.com.br"></div>
   <div class="mb"><label class="f">Senha</label><input class="inp" id="u_pw" placeholder="Mínimo 6 caracteres"></div>
   <div class="mb"><label class="f">Perfil</label><div class="chips" id="u_pf"><button class="chip on" data-p="func">Funcionário</button><button class="chip" data-p="admin">Administrador</button></div></div>
   <button class="btn pri" style="width:100%" id="u_go">${IC.plus} Criar usuário</button>
   <div class="note mt">Os funcionários também podem clicar em <b>Criar conta</b> na tela de entrada. O pedido aparece aqui para você liberar.<br><br>Funcionário: gera, edita e baixa termos. Administrador: também libera usuários, troca modelos e exclui termos.</div></div>
 </div>`;
 let pf='func';document.querySelectorAll('#u_pf .chip').forEach(c=>c.onclick=()=>{pf=c.dataset.p;document.querySelectorAll('#u_pf .chip').forEach(x=>x.classList.toggle('on',x===c))});
 $('#u_go').onclick=async()=>{const nm=$('#u_nome').value.trim(),em=$('#u_email').value.trim().toLowerCase(),pw=$('#u_pw').value;const er=m=>$('#uerr').innerHTML=`<div class="err">${esc(m)}</div>`;
  if(!nm||!/^\S+@\S+\.\S+$/.test(em)||pw.length<6)return er('Preencha nome, e-mail válido e senha com 6+ caracteres.');
  $('#u_go').disabled=true;try{await fn('admin-usuarios',{acao:'criar',nome:nm,email:em,senha:pw,perfil:pf});log('Criou usuário',nm+' ('+em+')');toast('Usuário criado: '+nm);await sync(['profiles']);pUsuarios()}catch(e){er(e.message);$('#u_go').disabled=false}};
}
async function setU(id,patch,acao){try{await rest('profiles?id=eq.'+id,{method:'PATCH',body:patch});const u=PROFILES.find(x=>x.id===id);log(acao,u&&u.nome);await sync(['profiles']);render();toast('Feito')}catch(e){toast(e.message)}}
async function resetPw(id){const u=PROFILES.find(x=>x.id===id);const pw=prompt('Nova senha para '+u.nome+' (mín. 6 caracteres):');if(!pw)return;if(pw.length<6)return toast('Senha curta demais');
 try{await fn('admin-usuarios',{acao:'senha',id,senha:pw});log('Trocou senha',u.nome);toast('Senha alterada. Passe a nova senha para '+u.nome.split(' ')[0])}catch(e){toast(e.message)}}
async function delU(id){const u=PROFILES.find(x=>x.id===id);if(!confirm('Excluir o acesso de '+u.nome+'? Os termos criados por ele continuam salvos.'))return;
 try{await fn('admin-usuarios',{acao:'excluir',id});log('Excluiu usuário',u.nome);await sync(['profiles']);render();toast('Usuário excluído')}catch(e){toast(e.message)}}
